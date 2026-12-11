import {test as base,expect} from '@playwright/test';
import {setTimeout as delay} from 'node:timers/promises';
import {isProductionRateLimit,liveCasePauseMs} from './live-request-policy.mjs';

export {expect};
// The two suites affected by the documented 429 incident use this fixture.
// Pacing happens after the browser context closes, outside functional assertions.
export const test=base.extend({
 liveRequestEvidence:[async({context},use,testInfo)=>{
  const baseURL=process.env.TEST_BASE_URL;
  const responses=[];
  const onResponse=response=>{
   if(isProductionRateLimit(response.status(),response.url(),baseURL)){
    const entry={url:response.url(),status:response.status(),retryAfter:response.headers()['retry-after']??null};
    responses.push(entry);
    console.error('PRODUCTION_HTTP_429 '+JSON.stringify(entry));
   }
  };
  if(baseURL)context.on('response',onResponse);
  try{await use();}finally{
   if(baseURL){
    context.off('response',onResponse);
    if(responses.length)await testInfo.attach('production-http-429',{body:JSON.stringify(responses,null,2),contentType:'application/json'});
    // No additional navigation, retry or substitution of an HTTP response.
    await delay(liveCasePauseMs);
    if(responses.length)throw Error('Production infrastructure returned HTTP 429; see production-http-429 attachment');
   }
  }
 },{auto:true,timeout:30000}]
});
