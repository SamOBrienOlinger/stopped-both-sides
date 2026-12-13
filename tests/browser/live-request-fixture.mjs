import {test as base} from '@playwright/test';
import {setTimeout as delay} from 'node:timers/promises';
import {isProductionRequest,isProductionRateLimit,caseCooldownMs} from './live-request-policy.mjs';

export * from '@playwright/test';

// All release browser suites use this fixture. It observes native network
// traffic without routing, caching, replacing responses, or changing assertions.
// Contexts created outside Playwright's default fixture explicitly call observe.
export const test=base.extend({
 liveRequestEvidence:[async({},use,testInfo)=>{
  const baseURL=process.env.TEST_BASE_URL;
  const observed=new Set();
  const rateLimits=[];
  let requests=0;
  let responses=0;
  const onRequest=request=>{
   if(isProductionRequest(request.url(),baseURL))requests++;
  };
  const onResponse=response=>{
   if(isProductionRequest(response.url(),baseURL))responses++;
   if(isProductionRateLimit(response.status(),response.url(),baseURL)){
    const entry={url:response.url(),status:response.status(),retryAfter:response.headers()['retry-after']??null};
    rateLimits.push(entry);
    console.error('PRODUCTION_HTTP_429 '+JSON.stringify(entry));
   }
  };
  const observe=context=>{
   if(!baseURL||observed.has(context))return;
   observed.add(context);
   context.on('request',onRequest);
   context.on('response',onResponse);
  };
  try{await use({observe});}finally{
   if(baseURL){
    for(const context of observed){
     context.off('request',onRequest);
     context.off('response',onResponse);
    }
    const pauseMs=caseCooldownMs(rateLimits.map(entry=>entry.retryAfter));
    console.log('PRODUCTION_REQUEST_COUNT '+JSON.stringify({test:testInfo.title,requests,responses,rateLimits:rateLimits.length,pauseMs}));
    if(rateLimits.length)await testInfo.attach('production-http-429',{body:JSON.stringify(rateLimits,null,2),contentType:'application/json'});
    // The delay is outside the functional test and never changes its timeout.
    // Back off after any observed 429, without retrying the affected test.
    await delay(pauseMs);
    if(rateLimits.length)throw Error('Production infrastructure returned HTTP 429; see production-http-429 attachment');
   }
  }
 },{auto:true,timeout:600000}],
 context:async({context,liveRequestEvidence},use)=>{
  liveRequestEvidence.observe(context);
  await use(context);
 }
});
