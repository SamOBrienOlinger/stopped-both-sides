import test from 'node:test';
import assert from 'node:assert/strict';
import {verificationMatrix,landingRepeatCaseCount} from './browser/verification-matrix.mjs';
import {selectPublicationFiles,retryDelayMs,entrypointFiles,publicationBatchSize,publicationPauseMs} from './browser/publication-policy.mjs';

test('Local and live matrices preserve every browser and special regression group',()=>{
 const local=verificationMatrix().include,live=verificationMatrix({live:true}).include;
 assert.equal(local.length,18);
 assert.equal(live.length,27);
 for(const [jobs,total] of [[local,3],[live,6]]){
  assert.equal(new Set(jobs.map(j=>j.artifact)).size,jobs.length);
  for(const browser of ['chromium','firefox','webkit']){
   assert.deepEqual(jobs.filter(j=>j.browser===browser&&j.kind==='general').map(j=>j.shard),Array.from({length:total},(_,i)=>(i+1)+'/'+total));
   for(const kind of ['mobile','scene'])assert.equal(jobs.filter(j=>j.browser===browser&&j.kind===kind).length,1);
  }
  assert.deepEqual(jobs.filter(j=>j.kind==='recovery').map(j=>j.browser),['chromium','firefox']);
  assert.deepEqual(jobs.filter(j=>j.kind==='landing').map(j=>j.browser),['webkit']);
 }
 assert.deepEqual(live.filter(j=>j.kind!=='general'),local.filter(j=>j.kind!=='general').map(job=>job.kind==='landing'?{...job,minutes:34}:job));
});
test('Only the live WebKit landing budget adds the required pauses to its original execution allowance',()=>{
 const local=verificationMatrix().include,live=verificationMatrix({live:true}).include;
 const candidate=local.find(job=>job.kind==='landing'),production=live.find(job=>job.kind==='landing');
 assert.equal(candidate.minutes,20);
 assert.equal(landingRepeatCaseCount,141);
 const requiredPauseMs=landingRepeatCaseCount*liveCasePauseMs+liveJobCooldownSeconds*1000;
 const addedMinutes=production.minutes-candidate.minutes;
 assert.equal(production.minutes,34);
 assert.ok(addedMinutes*60000>=requiredPauseMs,'the job can complete every mandated case and job pause');
 assert.ok((addedMinutes-1)*60000<requiredPauseMs,'the allowance adds only the whole minutes needed for those pauses');
 for(const job of live.filter(job=>job.kind!=='landing')){
  assert.equal(job.minutes,local.find(other=>other.kind===job.kind&&other.browser===job.browser).minutes,job.name+' keeps its existing budget');
 }
 assert.deepEqual(verificationMatrix({live:true,mobileOnly:true}),verificationMatrix({mobileOnly:true}));
});
test('A failed main code check still runs all three mobile verification jobs',()=>{
 const jobs=verificationMatrix({live:true,mobileOnly:true}).include;
 assert.deepEqual(jobs.map(j=>[j.kind,j.browser]),[['mobile','chromium'],['mobile','firefox'],['mobile','webkit']]);
});
test('Publication checks retain all client bytes, with a restricted HTML-only recheck',()=>{
 const files=[...entrypointFiles,'app.mjs','assets/logo.svg','style.css','tests/browser/wait-for-pages.mjs','docs/x.html','.github/x.js','notes.txt',''];
 assert.deepEqual(selectPublicationFiles(files).sort(),[...entrypointFiles,'app.mjs','assets/logo.svg','style.css'].sort());
 assert.deepEqual(selectPublicationFiles(files,'entrypoints').sort(),[...entrypointFiles].sort());
 assert.throws(()=>selectPublicationFiles(['index.html','garda/index.html']),/entrypoints/);
 assert.throws(()=>selectPublicationFiles(files,'typo'),/Unknown publication scope/);
 assert.ok(publicationBatchSize<=3&&publicationPauseMs>=250);
});
test('Publication verification respects rate-limit backoff without retrying too soon',()=>{
 const now=Date.parse('2026-12-11T00:00:00Z');
 assert.equal(retryDelayMs(null,now),120000);
 assert.equal(retryDelayMs('garbage',now),120000);
 assert.equal(retryDelayMs('180',now),180000);
 assert.equal(retryDelayMs('5',now),60000);
 assert.equal(retryDelayMs('Fri, 11 Dec 2026 00:03:00 GMT',now),180000);
});

import {isProductionRequest,isProductionRateLimit,caseCooldownMs,liveJobCooldownSeconds,liveCasePauseMs,liveParallelJobs} from './browser/live-request-policy.mjs';
import {readdirSync,readFileSync} from 'node:fs';

test('Live rate limiting is attributed only to the actual production origin',()=>{
 const url='https://stopped-both-sides.socialfabricsoftware.com/';
 assert.equal(isProductionRateLimit(429,url+'garda/',url),true);
 assert.equal(isProductionRateLimit(200,url,url),false);
 assert.equal(isProductionRateLimit(429,'https://example.org/',url),false);
 assert.equal(isProductionRateLimit(429,url,undefined),false);
 assert.equal(isProductionRateLimit(429,'invalid',url),false);
 assert.equal(liveParallelJobs,1);
 assert.ok(liveJobCooldownSeconds>=120&&liveCasePauseMs>=5000);
});

test('Every release browser spec uses the shared live request policy',()=>{
 const directory=new URL('./browser/',import.meta.url);
 const specs=readdirSync(directory).filter(name=>name.endsWith('.spec.mjs')&&name!=='redesign-evidence.spec.mjs');
 assert.ok(specs.length>=65);
 for(const name of specs){
  const source=readFileSync(new URL(name,directory),'utf8');
  assert.match(source,/from ['"]\.\/live-request-fixture\.mjs['"]/,name+' bypasses the common fixture');
  assert.doesNotMatch(source,/from ['"]@playwright\/test['"]/,name+' imports an unpaced test instance');
 }
});
test('Live case cooldown applies uniformly and honors server backoff',()=>{
 const url='https://stopped-both-sides.socialfabricsoftware.com/';
 assert.equal(isProductionRequest(url+'garda/',url),true);
 assert.equal(isProductionRequest('https://example.org/',url),false);
 assert.equal(isProductionRequest(url,undefined),false);
 assert.equal(caseCooldownMs([]),5000);
 assert.equal(caseCooldownMs(['0']),120000);
 assert.equal(caseCooldownMs([null]),120000);
 assert.equal(caseCooldownMs(['10','180']),180000);
});
