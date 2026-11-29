import {expect,test} from '@playwright/test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {startEncounter,answer,switchRole,continueEncounter,decodeState,encodeState,stateHash} from '../../encounters/engine.mjs';

const BASELINE_SHA='5dfeffa5df776659e8eb8c4584d99a93258d5adc';
const CAST=Object.freeze({public:'public-1',garda:'garda-9'});
const VIEWPORTS=[{width:360,height:800},{width:390,height:844},{width:768,height:1024},{width:1440,height:900}];
const NAVIGATION_DWELL_MS=500,INTERACTION_DWELL_MS=350;
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const git=(root,...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();

function states(){
 const decision=startEncounter('public-street','public',{cast:CAST});
 const feedback=answer(decision,0);
 const comparison=switchRole(answer(switchRole(feedback,'garda'),0),'public');
 let recap=decision;
 for(let step=0;!recap.complete&&step<20;step++){
  recap=answer(switchRole(recap,'public'),0);
  recap=answer(switchRole(recap,'garda'),0);
  recap=continueEncounter(switchRole(recap,'public'));
 }
 assert.equal(recap.complete,true,'The fixed answer-zero route must reach its recap');
 for(const state of [decision,feedback,comparison,recap])assert.deepEqual(state.cast,CAST);
 return {decision,feedback,comparison,recap};
}

const screenDefinitions=[
 {id:'home',hash:'#play',ready:'.reference-landing .perspective-grid',target:'.reference-landing',
  action:'.reference-landing .perspective-card[data-role-tone="public"]'},
 {id:'decision',state:'decision',ready:'#choice-title',target:'.paired-game',
  action:'button[data-action="paired-answer"][data-index="0"]'},
 {id:'feedback',state:'feedback',ready:'#feedback-title',target:'#feedback',
  action:'button[data-action="paired-change"]'},
 {id:'comparison',state:'comparison',ready:'.decision-comparison',target:'.decision-comparison',
  action:'.decision-comparison > summary'},
 {id:'recap',state:'recap',ready:'.summary-heading',target:'.summary-heading',
  action:'.recap-detail > summary'},
 {id:'about',hash:'#about',ready:'#main h1',target:'#main',action:'.privacy-disclosure > summary'},
 {id:'research',hash:'#research',ready:'.research-page',target:'.research-page',
  action:'input[data-figure-input][data-group="0"][data-measure="searches"]'}
];

function routeFor(version,screen,routeStates){
 const researchBaseline=version.id==='baseline'&&screen.id==='research';
 const entry=researchBaseline?'garda/':'';
 const hash=researchBaseline?'#evidence':screen.state?stateHash(routeStates[screen.state]):screen.hash;
 return {url:new URL(entry+'?lang=en'+hash,version.baseURL).href,entry,hash,
  ready:researchBaseline?'.evidence-page':screen.ready,
  target:researchBaseline?'.evidence-page':screen.target,
  action:researchBaseline?'.evidence-page details.source-topic > summary':screen.action,
  comparability:screen.id==='research'
   ?'New research experience compared with the earlier evidence library; not identical page content or interaction.'
   :'The same route or encoded fictional learning state at the same viewport.'};
}

async function provenance(root,expected){
 const commit=git(root,'rev-parse','HEAD');
 if(expected)assert.equal(commit,expected,'Checkout must match the recorded evidence commit');
 const status=git(root,'status','--porcelain');
 if(process.env.CI)assert.equal(status,'','CI evidence requires a clean source checkout');
 const files=['index.html','garda/index.html','landing/poster-hero.mjs','landing/poster-landing.mjs',
  'landing/poster-landing.css','encounters/ui.mjs','learning/play.mjs','assets/brand/design-system.css',
  'learning/evidence-explorer.mjs','tests/browser/server.mjs'];
 const fingerprints={};
 for(const file of files){
  try{fingerprints[file]=sha256(await readFile(resolve(root,file)));}
  catch(error){if(error.code==='ENOENT')fingerprints[file]=null;else throw error;}
 }
 return {commit,tree:git(root,'rev-parse','HEAD^{tree}'),dirty:!!status,workingTreeStatus:status,
  sourceFingerprints:fingerprints};
}

// Observe browser entries from document start. Screenshot preparation happens
// in different contexts, so its scrolling/lazy image work cannot affect these.
function installLabObservers(){
 const supported=globalThis.PerformanceObserver?.supportedEntryTypes||[];
 const entries={lcp:[],shifts:[],events:[]},observers=[],support={},observerErrors=[];
 const nodeLabel=node=>node?node.tagName?.toLowerCase()+(node.id?'#'+node.id:''):null;
 const record=(type,records)=>{
  for(const entry of records){
   if(type==='largest-contentful-paint')entries.lcp.push({startTime:entry.startTime,renderTime:entry.renderTime,
    loadTime:entry.loadTime,size:entry.size,url:entry.url||null,element:nodeLabel(entry.element)});
   else if(type==='layout-shift')entries.shifts.push({startTime:entry.startTime,value:entry.value,
    hadRecentInput:entry.hadRecentInput,sources:(entry.sources||[]).map(source=>nodeLabel(source.node))});
   else entries.events.push({name:entry.name,startTime:entry.startTime,duration:entry.duration,
    processingStart:entry.processingStart,processingEnd:entry.processingEnd,
    inputDelayMs:entry.processingStart-entry.startTime,
    processingDurationMs:entry.processingEnd-entry.processingStart,
    interactionId:typeof entry.interactionId==='number'?entry.interactionId:null,target:nodeLabel(entry.target)});
  }
 };
 for(const type of ['largest-contentful-paint','layout-shift','event']){
  support[type]=supported.includes(type);
  if(!support[type])continue;
  try{
   const observer=new PerformanceObserver(list=>record(type,list.getEntries()));
   observer.observe({type,buffered:true,...(type==='event'?{durationThreshold:16}:{})});
   observers.push({type,observer});
  }catch(error){support[type]=false;observerErrors.push({type,message:error.message});}
 }
 window.__redesignLabSnapshot=()=>{
  for(const {type,observer} of observers)record(type,observer.takeRecords());
  let maximum=0,value=0,first=null,last=null;
  for(const shift of entries.shifts.filter(entry=>!entry.hadRecentInput).sort((a,b)=>a.startTime-b.startTime)){
   if(last!==null&&shift.startTime-last<1000&&shift.startTime-first<5000)value+=shift.value;
   else{first=shift.startTime;value=shift.value;}
   last=shift.startTime;maximum=Math.max(maximum,value);
  }
  const navigation=performance.getEntriesByType('navigation')[0];
  const lcp=entries.lcp.at(-1);
  return {observedAtMs:performance.now(),timeOrigin:performance.timeOrigin,visibility:document.visibilityState,
   support,observerErrors,lcpMs:support['largest-contentful-paint']?(lcp?.startTime??null):null,
   lcpCandidate:lcp||null,cls:support['layout-shift']?maximum:null,
   clsDefinition:'Largest session window of unexpected shifts: <1s gaps, <5s from the first shift; hadRecentInput excluded.',
   layoutShifts:entries.shifts,eventTiming:entries.events,
   interactionIdSupported:typeof PerformanceEventTiming!=='undefined'&&'interactionId' in PerformanceEventTiming.prototype,
   navigation:navigation?{type:navigation.type,responseStart:navigation.responseStart,responseEnd:navigation.responseEnd,
    domContentLoadedEventEnd:navigation.domContentLoadedEventEnd,loadEventEnd:navigation.loadEventEnd,
    transferSize:navigation.transferSize,encodedBodySize:navigation.encodedBodySize}:null,
   environment:{userAgent:navigator.userAgent,hardwareConcurrency:navigator.hardwareConcurrency,
    deviceMemoryGiB:navigator.deviceMemory??null,language:navigator.language,
    timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,dpr:devicePixelRatio,
    viewport:{width:innerWidth,height:innerHeight},scroll:{x:scrollX,y:scrollY},
    reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches}};
 };
}

async function contextFor(browser,viewport,{lab=false}={}){
 const context=await browser.newContext({viewport,deviceScaleFactor:1,locale:'en-IE',timezoneId:'Europe/Dublin',
  colorScheme:'light',reducedMotion:'reduce',isMobile:false,hasTouch:false,serviceWorkers:'block'});
 // This is the only seeded browser record. The approved homepage artwork is
 // still Alex/Aisling; encoded encounter states use the fixed route cast.
 await context.addInitScript(cast=>localStorage.setItem('stopped-both-sides:characters:v1',JSON.stringify(cast)),CAST);
 if(lab)await context.addInitScript(installLabObservers);
 return context;
}

function monitor(page,baseURL){
 const origin=new URL(baseURL).origin;
 const diagnostics={pageErrors:[],failedAssets:[],httpErrors:[]};
 const relevant=request=>['document','script','stylesheet','image','font'].includes(request.resourceType())&&
  new URL(request.url()).origin===origin;
 page.on('pageerror',error=>diagnostics.pageErrors.push(error.message));
 page.on('requestfailed',request=>{
  const error=request.failure()?.errorText||'Unknown request failure';
  if(relevant(request)&&!error.includes('ERR_ABORTED'))diagnostics.failedAssets.push({url:request.url(),type:request.resourceType(),error});
 });
 page.on('response',response=>{
  const request=response.request();
  if(relevant(request)&&response.status()>=400)diagnostics.httpErrors.push({url:response.url(),type:request.resourceType(),status:response.status()});
 });
 return diagnostics;
}

function assertDiagnostics(diagnostics){
 assert.deepEqual(diagnostics,{pageErrors:[],failedAssets:[],httpErrors:[]},'The rendered page must not have relevant script or asset failures');
}

async function waitForViewportImages(page){
 await expect.poll(()=>page.evaluate(()=>[...document.querySelectorAll('img')].filter(image=>{
  const box=image.getBoundingClientRect();
  return box.width>0&&box.height>0&&box.bottom>0&&box.top<innerHeight&&box.right>0&&box.left<innerWidth;
 }).filter(image=>!image.complete||image.naturalWidth===0).map(image=>({src:image.currentSrc||image.src,complete:image.complete}))),
 {message:'Images visible in this actual viewport must load successfully'}).toEqual([]);
 await page.evaluate(async()=>{
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 });
}

async function ready(page,route,screen,routeStates){
 const response=await page.goto(route.url,{waitUntil:'domcontentloaded'});
 assert.ok(response?.ok(),'The requested document must load successfully');
 await expect(page.locator('#loading')).toHaveCount(0);
 await expect(page.locator('#main .error')).toHaveCount(0);
 await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
 await expect(page.locator(route.ready).first()).toBeVisible();
 if(screen.state){
  const token=new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0];
  assert.deepEqual(decodeState(token),routeStates[screen.state],'The displayed route must retain the exact cast and answers');
 }else if(screen.id==='research')await expect(page.locator('#main h1')).toContainText(/evidence/i);
 await page.evaluate(async()=>{await document.fonts.ready;});
 await waitForViewportImages(page);
}

async function openComparison(page){
 const comparison=page.locator('.decision-comparison');
 if(!await comparison.evaluate(element=>element.open))await comparison.locator(':scope > summary').click();
 await expect(comparison).toHaveAttribute('open','');
 await expect(comparison.locator('.comparison-roles')).toBeVisible();
}

async function walkPage(page){
 await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));
 for(let step=0;step<100;step++){
  await waitForViewportImages(page);
  const position=await page.evaluate(()=>({y:scrollY,height:innerHeight,total:document.documentElement.scrollHeight}));
  if(position.y+position.height>=position.total-2)return step+1;
  await page.evaluate(top=>window.scrollTo({top,left:0,behavior:'instant'}),position.y+Math.max(200,position.height*.75));
 }
 throw Error('The page did not finish its bounded lazy-image walkthrough');
}

async function pageContext(page){
 return page.evaluate(()=>({url:location.href,title:document.title,language:document.documentElement.lang,
  direction:document.documentElement.dir||getComputedStyle(document.documentElement).direction,
  scroll:{x:scrollX,y:scrollY},viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},
  document:{width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,
   height:document.documentElement.scrollHeight},
  headings:[...document.querySelectorAll('#main h1,#main h2')].map(element=>element.textContent.trim()),
  images:[...document.querySelectorAll('#main img')].filter(image=>{
   const box=image.getBoundingClientRect();return box.width>0&&box.height>0;
  }).map(image=>({src:image.currentSrc||image.src,complete:image.complete,naturalWidth:image.naturalWidth,
   naturalHeight:image.naturalHeight,alt:image.alt})),
  storageKeys:Object.keys(localStorage).sort()}));
}

async function capture(browser,version,screen,viewport,routeStates,testInfo){
 const context=await contextFor(browser,viewport);
 const page=await context.newPage(),route=routeFor(version,screen,routeStates);
 const diagnostics=monitor(page,version.baseURL);
 try{
  await ready(page,route,screen,routeStates);
  if(screen.id==='comparison')await openComparison(page);
  const scrollSteps=await walkPage(page);
  await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));
  await waitForViewportImages(page);
  const fullContext=await pageContext(page);
  assert.ok(fullContext.document.scrollWidth<=fullContext.document.width+2,'The page must not overflow horizontally');
  const stem=`${version.id}-${screen.id}-${viewport.width}`;
  const fullPath=testInfo.outputPath(stem+'-full.png');
  await page.screenshot({path:fullPath,fullPage:true,animations:'disabled',caret:'hide'});
  await testInfo.attach(stem+' full page',{path:fullPath,contentType:'image/png'});
  await page.locator(route.target).first().evaluate(element=>element.scrollIntoView({block:'start',behavior:'instant'}));
  await waitForViewportImages(page);
  const viewportContext=await pageContext(page),viewportPath=testInfo.outputPath(stem+'-viewport.png');
  await page.screenshot({path:viewportPath,fullPage:false,animations:'disabled',caret:'hide'});
  await testInfo.attach(stem+' focused viewport',{path:viewportPath,contentType:'image/png'});
  assertDiagnostics(diagnostics);
  return {status:'complete',route,scrollSteps,fullPage:fullContext,focusedViewport:viewportContext,
   files:{fullPage:stem+'-full.png',viewport:stem+'-viewport.png'},diagnostics};
 }catch(error){
  const failurePath=testInfo.outputPath(`${version.id}-${screen.id}-${viewport.width}-failure.png`);
  try{await page.screenshot({path:failurePath,fullPage:false,animations:'disabled'});
   await testInfo.attach(version.id+' failure viewport',{path:failurePath,contentType:'image/png'});}catch{}
  return {status:'failed',route,error:error.stack||error.message,diagnostics};
 }finally{await context.close();}
}

async function interaction(page,route,screen,version){
 const action=page.locator(route.action).first();
 if(!await action.count()||!await action.isVisible())return {performed:false,reason:'No visible internal control matches the recorded screen action.',selector:route.action};
 const description=(await action.innerText().catch(()=>''))||await action.getAttribute('aria-labelledby')||route.action;
 const startMs=await page.evaluate(()=>performance.now());
 const keyboard=screen.id==='research'&&version.id==='redesign';
 if(keyboard){await action.focus();await action.press('ArrowRight');}
 else await action.click();
 if(screen.id==='decision')await expect(page.locator('#feedback')).toBeVisible();
 if(screen.id==='feedback')await expect(page.locator('#feedback')).toHaveCount(0);
 if(screen.id==='comparison')await expect(page.locator('.decision-comparison')).toHaveAttribute('open','');
 if(screen.id==='home')await expect(page.locator('.paired-picker')).toBeVisible();
 await page.waitForTimeout(INTERACTION_DWELL_MS);
 return {performed:true,selector:route.action,description:description.trim().slice(0,200),
  input:keyboard?'keyboard ArrowRight':'pointer click',startMs,urlAfter:page.url()};
}

async function labRun(browser,version,screen,viewport,routeStates,repeat){
 const context=await contextFor(browser,viewport,{lab:true});
 const page=await context.newPage(),route=routeFor(version,screen,routeStates);
 const diagnostics=monitor(page,version.baseURL);
 try{
  await ready(page,route,screen,routeStates);
  // No capture scrolling or eager-loading occurs in a measurement context.
  await page.waitForTimeout(NAVIGATION_DWELL_MS);
  const navigation=await page.evaluate(()=>window.__redesignLabSnapshot());
  const action=await interaction(page,route,screen,version);
  const after=await page.evaluate(()=>window.__redesignLabSnapshot());
  const samples=action.performed?after.eventTiming.filter(entry=>entry.startTime>=action.startMs):[];
  const grouped=new Map();
  for(const sample of samples){
   if(!sample.interactionId)continue;
   const group=grouped.get(sample.interactionId)||{interactionId:sample.interactionId,eventNames:[],maxDurationMs:0};
   group.eventNames.push(sample.name);group.maxDurationMs=Math.max(group.maxDurationMs,sample.duration);
   grouped.set(sample.interactionId,group);
  }
  assertDiagnostics(diagnostics);
  return {status:'complete',repeat,route,navigation,interaction:{...action,
   eventTimingSupported:after.support.event,interactionIdSupported:after.interactionIdSupported,
   durationThresholdMs:16,samples,groups:[...grouped.values()],
   maxReportedEventDurationMs:samples.length?Math.max(...samples.map(entry=>entry.duration)):null,
   interpretation:'Single scripted interaction samples; not field INP. No reported entry is not a zero-duration measurement.'},
   afterInteraction:{observedAtMs:after.observedAtMs,cls:after.cls,layoutShifts:after.layoutShifts},diagnostics};
 }catch(error){return {status:'failed',repeat,route,error:error.stack||error.message,diagnostics};}
 finally{await context.close();}
}

function summary(runs){
 const describe=key=>{
  const values=runs.filter(run=>run.status==='complete').map(run=>run.navigation[key]).filter(value=>Number.isFinite(value)).sort((a,b)=>a-b);
  return {samples:values.length,values,median:values.length?values[Math.floor(values.length/2)]:null,
   min:values.length?values[0]:null,max:values.length?values.at(-1):null};
 };
 return {navigationLcpMs:describe('lcpMs'),navigationCls:describe('cls'),
  note:'Descriptive results for these local, unthrottled, reduced-motion lab loads only. No field percentile or release rating is inferred.'};
}

// Opt in only via the dedicated configuration; ordinary compatibility runs
// must not acquire a second checkout/server or extra profiling workload.
if(process.env.REDESIGN_EVIDENCE==='1'){
 const selectedWidth=process.env.EVIDENCE_WIDTH?Number(process.env.EVIDENCE_WIDTH):null;
 if(selectedWidth!==null&&!VIEWPORTS.some(viewport=>viewport.width===selectedWidth))throw Error('Unknown EVIDENCE_WIDTH');
 const repeats=Number(process.env.EVIDENCE_LAB_RUNS||3);
 if(![1,3,5].includes(repeats))throw Error('EVIDENCE_LAB_RUNS must be 1, 3 or 5');
 let versions,routeStates;
 test.beforeAll(async({request})=>{
  routeStates=states();
  const candidateRoot=process.env.EVIDENCE_CANDIDATE_ROOT,baselineRoot=process.env.EVIDENCE_BASELINE_ROOT;
  assert.ok(candidateRoot&&baselineRoot,'Use redesign-evidence.config.mjs to identify both source directories');
  versions=[
   {id:'baseline',root:baselineRoot,baseURL:'http://127.0.0.1:4174/stopped-both-sides/',
    source:await provenance(baselineRoot,BASELINE_SHA)},
   {id:'redesign',root:candidateRoot,baseURL:'http://127.0.0.1:4173/stopped-both-sides/',
    source:await provenance(candidateRoot,process.env.EVIDENCE_CANDIDATE_SHA)}
  ];
  const baselineEngine=await import(pathToFileURL(resolve(baselineRoot,'encounters/engine.mjs')).href);
  for(const [name,state] of Object.entries(routeStates))assert.deepEqual(baselineEngine.decodeState(encodeState(state)),state,
   name+' must decode to exactly the same facts, roles, cast and decisions on the baseline');
  for(const version of versions)for(const entry of ['index.html','garda/index.html']){
   const response=await request.get(new URL(entry,version.baseURL).href);
   assert.equal(response.status(),200);
   assert.equal(sha256(await response.body()),sha256(await readFile(resolve(version.root,entry))),
    version.id+' server must return the checked-out '+entry+' bytes');
  }
 });

 for(const viewport of VIEWPORTS.filter(item=>!selectedWidth||item.width===selectedWidth))for(const screen of screenDefinitions){
  test(`${viewport.width}px matched ${screen.id} evidence`,async({browser},testInfo)=>{
   const report={schemaVersion:1,capturedAt:new Date().toISOString(),screen:screen.id,viewport,
    browser:{project:testInfo.project.name,version:browser.version()},
    runner:{node:process.version,platform:process.platform,architecture:process.arch,
     githubRunId:process.env.GITHUB_RUN_ID||null,githubRunAttempt:process.env.GITHUB_RUN_ATTEMPT||null,
     githubJob:process.env.GITHUB_JOB||null},
    conditions:{network:'Two local loopback HTTP servers; no network throttling; server Cache-Control: no-store.',
     cpu:'No CPU throttling; shared CI runner hardware is not a reference phone.',
     contexts:'Fresh browser context for each screenshot pair member and every lab repetition; no context reused across screens.',
     dpr:1,deviceEmulation:false,touch:false,locale:'en-IE',language:'en',timeZone:'Europe/Dublin',colorScheme:'light',
     reducedMotion:'reduce',seededStorage:{'stopped-both-sides:characters:v1':CAST},progress:'empty',
     navigationDwellAfterReadyMs:NAVIGATION_DWELL_MS,interactionDwellMs:INTERACTION_DWELL_MS,labRepeats:repeats,
     screenshotPreparation:'Walk the actual page in viewport steps to load visible lazy images, then return to top; no image loading attributes changed.',
     labPreparation:'No screenshot walkthrough, forced eager images or multi-screen navigation in measurement contexts.'},
    expectedState:screen.state?routeStates[screen.state]:null,
    homepageArtwork:'The approved Alex/Garda Aisling GPO illustration remains unchanged; fixed public-1/garda-9 applies to the encoded encounter states.',
    comparison:screen.id==='research'?'New research page versus the earlier evidence library; not identical content.':'Matched route/state.',
    versions:{},measurementOrder:[]};
   for(const version of versions){
    report.versions[version.id]={source:version.source,capture:await capture(browser,version,screen,viewport,routeStates,testInfo),labRuns:[]};
   }
   // Alternate the pair order to avoid always measuring one revision first.
   for(let repeat=1;repeat<=repeats;repeat++)for(const version of repeat%2?versions:[...versions].reverse()){
    report.measurementOrder.push({repeat,version:version.id});
    report.versions[version.id].labRuns.push(await labRun(browser,version,screen,viewport,routeStates,repeat));
   }
   for(const result of Object.values(report.versions))result.labSummary=summary(result.labRuns);
   const jsonPath=testInfo.outputPath(`${screen.id}-${viewport.width}-evidence.json`);
   await writeFile(jsonPath,JSON.stringify(report,null,2)+'\n');
   await testInfo.attach(`${screen.id} matched context and lab observations`,{path:jsonPath,contentType:'application/json'});
   const failures=[];
   for(const [version,result] of Object.entries(report.versions)){
    if(result.capture.status!=='complete')failures.push({version,phase:'capture',error:result.capture.error});
    for(const run of result.labRuns)if(run.status!=='complete')failures.push({version,phase:'lab',repeat:run.repeat,error:run.error});
   }
   expect(failures,'Both revisions must produce genuine loaded pages and recorded observations').toEqual([]);
  });
 }
}
