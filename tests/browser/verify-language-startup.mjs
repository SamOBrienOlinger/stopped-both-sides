// Deterministic local-only proof for the production language-loading failure.
// The original assertions run unchanged against a delayed real dependency.
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {readFile,mkdir,writeFile,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,basename} from 'node:path';
import {parseArgs} from 'node:util';
import {randomBytes} from 'node:crypto';
import base from './playwright.config.mjs';

const {values}=parseArgs({options:{project:{type:'string'}},strict:true});
const project=values.project;
assert(['chromium','firefox','webkit'].includes(project),'Use --project=chromium, firefox or webkit');
assert(!process.env.TEST_BASE_URL,'This proof refuses TEST_BASE_URL: it must never target production');
assert.equal(base.timeout,60000,'Keep the existing 60-second test limit');
assert.equal(base.expect.timeout,10000,'Keep the existing ten-second assertions');
assert.equal(base.retries,0,'Do not retry proof cases');
assert.equal(base.workers,1,'Run proof cases serially');

const here=fileURLToPath(new URL('.',import.meta.url));
const root=resolve(here,'../..');
const baselineSHA='cd2ee99fb0e924ed8bb925bf019b5c54fa8f436f';
const baseline=execFileSync('git',['show',baselineSHA+':tests/browser/support.spec.mjs'],{cwd:root,encoding:'utf8'});
const corrected=await readFile(resolve(here,'support.spec.mjs'),'utf8');
const assertionLines=source=>source.split('\n').filter(line=>/\bexpect(?:\(|\.poll\()/.test(line)).map(line=>line.trim());
assert.deepEqual(assertionLines(corrected),assertionLines(baseline),'Every original support assertion must remain unchanged');
const heldAssertion='await expect.poll(()=>held).toBe(true);';
assert(baseline.includes(heldAssertion)&&corrected.includes(heldAssertion),'The original held-request assertion is required');

const localURL='http://127.0.0.1:4173/stopped-both-sides/';
const evidenceRoot=resolve(root,'language-startup-evidence',project);
await mkdir(evidenceRoot,{recursive:true});
const token=process.pid+'-'+randomBytes(4).toString('hex');
const fixtureName='language-startup-'+token+'.fixture.mjs';
const fixturePath=resolve(here,fixtureName);
const temporary=[fixturePath];
const summary={project,baselineSHA,delayMs:11000,testTimeoutMs:60000,assertionTimeoutMs:10000,retries:0,phases:[]};

// Only the first messages response is delayed; the destination document must
// obtain its own dependency. Teardown releases pending work even on the red run.
const fixtureSource=`
import {test as base} from './live-request-fixture.mjs';
export {expect} from './live-request-fixture.mjs';
import {writeFile} from 'node:fs/promises';
export const test=base.extend({
 page:async({page},use,testInfo)=>{
  const phase=process.env.LANGUAGE_STARTUP_PROOF_PHASE;
  const started=performance.now();
  const record={phase,plannedDelayMs:11000,delayed:[],frenchRequests:[],modifiedModuleResponses:0,externalRequests:[]};
  const tasks=new Set();let first=true,releaseDelay,closing=false;
  const onRequest=request=>{
   if(new URL(request.url()).pathname.endsWith('/locales/fr-content.mjs'))record.frenchRequests.push({url:request.url(),atMs:performance.now()-started});
  };
  page.on('request',onRequest);
  const handle=async route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='http://127.0.0.1:4173'){
    record.externalRequests.push(url.href);await route.abort('blockedbyclient');return;
   }
   if(phase==='negative-control'&&url.pathname.endsWith('/locales/active-language.mjs')){
    const response=await route.fetch();
    const source=await response.text();
    const needle='await translator.loadLanguage(language);';
    if(source.split(needle).length!==2)throw Error('Negative control could not isolate the real application language-load call');
    record.modifiedModuleResponses++;
    await route.fulfill({response,body:source.replace(needle,'/* Negative control: the application never requests its language pack. */')});
    return;
   }
   if(first&&url.pathname.endsWith('/locales/messages.mjs')){
    first=false;
    const evidence={url:url.href,atMs:performance.now()-started};record.delayed.push(evidence);
    await new Promise(resolve=>{
     const timer=setTimeout(()=>releaseDelay('elapsed'),11000);
     let released=false;
     releaseDelay=reason=>{
      if(released)return;released=true;clearTimeout(timer);
      evidence.releasedAtMs=performance.now()-started;evidence.releaseReason=reason;resolve();
     };
    });
   }
   try{await route.continue();}catch(error){if(!closing&&!page.isClosed())throw error;}
  };
  const handler=route=>{
   const task=handle(route);tasks.add(task);
   void task.finally(()=>tasks.delete(task)).catch(()=>{});
   return task;
  };
  await page.route('**/*',handler);
  try{await use(page);}finally{
   // The red case releases its delayed prerequisite during cleanup. Requests
   // caused by that release are not evidence of what the failed test observed.
   record.testFinishedAtMs=performance.now()-started;page.off('request',onRequest);
   closing=true;releaseDelay?.('teardown');
   await Promise.allSettled([...tasks]);
   await page.unroute('**/*',handler);
   const path=testInfo.outputPath('language-startup-control.json');
   await writeFile(path,JSON.stringify(record,null,2));
   await testInfo.attach('language-startup-control',{path,contentType:'application/json'});
   if(record.externalRequests.length)throw Error('Proof attempted a non-local request: '+record.externalRequests.join(', '));
  }
 }
});
`;

function collectTests(suites){
 return suites.flatMap(suite=>[
  ...(suite.specs||[]).flatMap(spec=>spec.tests.map(test=>({...test,title:spec.title,location:{file:spec.file,line:spec.line,column:spec.column}}))),
  ...collectTests(suite.suites||[])
 ]);
}
function stripANSI(text){return text.replace(/\u001b\[[0-9;]*m/g,'');}

async function runPhase(phase,source,shouldPass){
 const specName='language-startup-'+token+'-'+phase+'.proof.mjs';
 const specPath=resolve(here,specName);
 const configPath=resolve(here,'language-startup-'+token+'-'+phase+'.config.mjs');
 temporary.push(specPath,configPath);
 const originalImport="import {test,expect} from './live-request-fixture.mjs';";
 assert.equal(source.split(originalImport).length,2,'Only the test fixture import may be replaced');
 const instrumented=source.replace(originalImport,`import {test,expect} from './${fixtureName}';`);
 const heldLine=instrumented.split('\n').findIndex(line=>line.trim()===heldAssertion)+1;
 assert(heldLine>0);
 const outputDir=resolve(evidenceRoot,phase);
 await mkdir(outputDir,{recursive:true});
 const reportFile=resolve(outputDir,'report.json');
 const config=`import base from './playwright.config.mjs';
export default {...base,testDir:${JSON.stringify(here)},testMatch:${JSON.stringify(specName)},testIgnore:[],
 grep:/garda: pending initial language from (query|saved) survives a footer handoff/,
 use:{...base.use,baseURL:${JSON.stringify(localURL)}},
 outputDir:${JSON.stringify(resolve(outputDir,'test-results'))},
 reporter:[['json',{outputFile:${JSON.stringify(reportFile)}}]],
 webServer:{...base.webServer,reuseExistingServer:false}};\n`;
 await writeFile(specPath,instrumented,{flag:'wx'});
 await writeFile(configPath,config,{flag:'wx'});
 console.log('LANGUAGE_STARTUP_PROOF_START '+JSON.stringify({project,phase,expected:shouldPass?'passed':'failed-at-original-held-assertion'}));
 const child=spawn(process.execPath,[resolve(root,'node_modules/@playwright/test/cli.js'),'test','--config',configPath,'--project',project],{
  cwd:root,env:{...process.env,LANGUAGE_STARTUP_PROOF_PHASE:phase,TEST_BASE_URL:''},stdio:['ignore','pipe','pipe']
 });
 let stdout='',stderr='';child.stdout.on('data',data=>{stdout+=data;});child.stderr.on('data',data=>{stderr+=data;});
 const status=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',(code,signal)=>resolve({code,signal}));});
 await writeFile(resolve(outputDir,'stdout.log'),stdout);await writeFile(resolve(outputDir,'stderr.log'),stderr);
 assert.equal(status.signal,null,`${phase}: test process was terminated`);
 assert.equal(status.code,shouldPass?0:1,`${phase}: unexpected test process exit; inspect ${outputDir}`);
 const report=JSON.parse(await readFile(reportFile,'utf8'));
 assert.deepEqual(report.errors,[],`${phase}: global runner error is not an expected test failure`);
 const tests=collectTests(report.suites);
 assert.equal(tests.length,2,`${phase}: must execute exactly query and saved cases`);
 assert.deepEqual(tests.map(test=>test.title).sort(),['query','saved'].map(source=>`garda: pending initial language from ${source} survives a footer handoff`).sort());
 const cases=[];
 for(const test of tests){
  assert.equal(test.projectName,project);
  assert.equal(test.expectedStatus,'passed','Do not mark diagnostic failures as expected in the test itself');
  assert.equal(test.results.length,1,`${phase}: no retries or skipped results`);
  const result=test.results[0];assert.equal(result.retry,0);
  assert.equal(result.status,shouldPass?'passed':'failed',`${phase}: wrong case result for ${test.title}`);
  if(shouldPass)assert.equal((result.errors||[]).length,0);
  else{
   const errors=result.errors||[];assert.equal(errors.length,1,`${phase}: require the one intended assertion failure`);
   const error=errors[0],message=stripANSI(error.message||'');
   assert(message.includes('Expected: true')&&message.includes('Received: false')&&message.includes('Timeout 10000ms exceeded while waiting on the predicate'),`${phase}: failure was not the original ten-second held assertion`);
   const correctLocation=error.location?.line===heldLine&&basename(error.location.file)===specName;
   const correctStack=(error.stack||'').includes(specName+':'+heldLine+':');
   assert(correctLocation||correctStack,`${phase}: failure location is not the unchanged held assertion`);
  }
  const attachment=result.attachments.find(item=>item.name==='language-startup-control');
  assert(attachment?.path,`${phase}: missing controlled-delay evidence`);
  const record=JSON.parse(await readFile(attachment.path,'utf8'));
  assert.equal(record.phase,phase);assert.equal(record.plannedDelayMs,11000);
  assert.equal(record.delayed.length,1,`${phase}: must delay exactly one real messages response`);
  assert.deepEqual(record.externalRequests,[],`${phase}: only local requests are permitted`);
  if(shouldPass){
   assert.equal(record.delayed[0].releaseReason,'elapsed');
   assert(record.delayed[0].releasedAtMs-record.delayed[0].atMs>=10900,'Corrected test must experience the full eleven-second delay');
   assert(record.frenchRequests.length>=2,'Both source and destination must request their French pack');
  }else assert.equal(record.frenchRequests.length,0,`${phase}: an expected failure must not have requested French`);
  assert.equal(record.modifiedModuleResponses,phase==='negative-control'?1:0,`${phase}: negative control must suppress the real application call exactly once`);
  cases.push({title:test.title,status:result.status,retry:result.retry,durationMs:result.duration,heldAssertionLine:heldLine,control:record});
 }
 const proof={phase,expected:shouldPass?'passed':'failed-at-original-held-assertion',exitCode:status.code,verified:true,cases};
 summary.phases.push(proof);
 await writeFile(resolve(outputDir,'verified.json'),JSON.stringify(proof,null,2));
 console.log('LANGUAGE_STARTUP_PROOF_RESULT '+JSON.stringify({project,phase,verified:true,cases:cases.map(({title,status,retry})=>({title,status,retry}))}));
}

try{
 await writeFile(fixturePath,fixtureSource,{flag:'wx'});
 await runPhase('original-delayed',baseline,false);
 await runPhase('corrected-delayed',corrected,true);
 await runPhase('negative-control',corrected,false);
 summary.verified=true;
}catch(error){
 summary.verified=false;summary.error={name:error.name,message:error.message,stack:error.stack};
 process.exitCode=1;console.error(error);
}finally{
 await Promise.all(temporary.map(file=>rm(file,{force:true})));
 await writeFile(resolve(evidenceRoot,'summary.json'),JSON.stringify(summary,null,2));
 console.log('LANGUAGE_STARTUP_PROOF_SUMMARY '+JSON.stringify({project,verified:summary.verified,phases:summary.phases.map(({phase,verified})=>({phase,verified}))}));
}
