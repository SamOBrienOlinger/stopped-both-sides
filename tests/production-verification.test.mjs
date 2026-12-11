import test from 'node:test';
import assert from 'node:assert/strict';
import {verificationMatrix} from './browser/verification-matrix.mjs';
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
 assert.deepEqual(live.filter(j=>j.kind!=='general'),local.filter(j=>j.kind!=='general'));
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
