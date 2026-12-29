import {castPairCount} from '../character-fixture.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {encounters,roles} from '../../encounters/catalog.mjs?v=site-repairs-20261125';
import {characters} from '../../encounters/characters.mjs?v=nia-public-20261123';
import {startEncounter,answer,continueEncounter,switchRole,stateHash} from '../../encounters/engine.mjs?v=site-repairs-20261125';
import {expectControlsFit} from './control-layout.mjs';
import {openCharacterPicker} from './navigation.mjs';

// Reach every node through the real engine, rather than fabricating history.
function reachable(id){
 const queue=[startEncounter(id)],seen=new Map();
 while(queue.length){
  const state=queue.shift();if(state.complete||seen.has(state.nodeId))continue;
  seen.set(state.nodeId,state);
  for(const role of roles)for(let i=0;i<encounters[id].nodes[state.nodeId].views[role].choices.length;i++){
   queue.push(continueEncounter(answer(switchRole(state,role),i)));
  }
 }
 if(seen.size!==Object.keys(encounters[id].nodes).length)throw Error('Unreachable caption test stage: '+id);
 return [...seen.values()];
}
const cases=Object.keys(encounters).flatMap(reachable);
const pairs=characters.public.flatMap(p=>characters.garda.map(g=>({public:p.id,garda:g.id})));

// Measure rectangles independently of the anchor values being tested.
function geometry(){
 const errors=[],panels=[...document.querySelectorAll('#main .scene-panel')];
 let labels=0,maxError=0;
 const intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5;
 for(const panel of panels){
  const location=panel.querySelector('.scene-location'),bounds=location.getBoundingClientRect();
  const captions=[...panel.querySelectorAll('[data-scene-label-role]')],boxes=[];
  for(const label of captions){
   const role=label.dataset.sceneLabelRole,actor=location.querySelector('[data-scene-role="'+role+'"]');
   const box=label.getBoundingClientRect(),frame=actor?.getBoundingClientRect();labels++;boxes.push(box);
   const context={scene:panel.closest('[data-scene-id]').dataset.sceneId,character:actor?.dataset.sceneCharacter,role};
   if(!frame){errors.push({...context,issue:'missing actor'});continue;}
   const grouped=panel.closest('[data-cast-layout="group"]');
   // Group scenes use a numbered roster, keeping five people's labels readable
   // on phones. Pair scenes retain captions directly under their figures.
   const drift=grouped?0:Math.abs(box.left+box.width/2-frame.left-frame.width/2);maxError=Math.max(maxError,drift);
   if(drift>1)errors.push({...context,issue:'caption drift',drift});
   if(grouped&&label.querySelector('.scene-roster-number')?.textContent!==actor.querySelector('.scene-person-number')?.textContent)errors.push({...context,issue:'roster number mismatch'});
   if(box.top<bounds.bottom-.5||box.left<bounds.left-.5||box.right>bounds.right+.5)errors.push({...context,issue:'caption outside its panel'});
   if(label.scrollWidth>label.clientWidth+1||label.scrollHeight>label.clientHeight+1)errors.push({...context,issue:'caption text overflow'});
   if(label.closest('[aria-hidden="true"]'))errors.push({...context,issue:'caption hidden from assistive technology'});
   if(frame.left<bounds.left-.1||frame.right>bounds.right+.1||frame.top<bounds.top-.1||frame.bottom>bounds.bottom+.1)errors.push({...context,issue:'actor outside panel'});
  }
  if(boxes.some((a,i)=>boxes.slice(i+1).some(b=>intersects(a,b))))errors.push({issue:'overlapping captions',scene:panel.closest('[data-scene-id]').dataset.sceneId});
 }
 return {errors:errors.slice(0,20),labels,panels:panels.length,maxError};
}
async function settle(page){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
}
async function aligned(page){
 await expect.poll(async()=>{await settle(page);return (await page.evaluate(geometry)).errors;}).toEqual([]);
 const result=await page.evaluate(geometry);expect(result.labels).toBeGreaterThan(0);return result;
}

// All reachable stage models x all casts, on both CSS entry points at both widths.
for(const path of ['./','garda/'])for(const width of [390,1366]){
 test(`${path} ${width}px: every stage and all ${castPairCount} character pairings keep names anchored`,async({page},info)=>{
  test.setTimeout(300000);
  await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height:900});
  await page.goto(path+'?lang=en'+stateHash({...cases[0],role:path==='garda/'?'garda':'public'}));
  await expect(page.locator('.paired-scene-lead>.encounter-scene[data-caption-anchors]')).toBeVisible();
  const sceneWidth=await page.locator('.paired-scene-lead>.encounter-scene').evaluate(e=>e.getBoundingClientRect().width);
  const siteRoot=new URL(path==='garda/'?'../':'./',page.url()).href;
  await page.evaluate(async root=>{window.captionRenderer=await import(new URL('encounters/scenes.mjs?v=nia-public-20261123',root).href);},siteRoot);
  let rendered=0,maxError=0;
  for(const item of cases){
   const state={...item,role:path==='garda/'?'garda':'public'};
   await page.evaluate(({state,pairs,sceneWidth})=>{
    const root=document.querySelector('#main');
    root.innerHTML=pairs.map(cast=>'<div style="width:'+sceneWidth+'px;max-width:100%;margin:0 auto">'+window.captionRenderer.renderScene({...state,cast})+'</div>').join('');
    root.querySelectorAll('img').forEach(i=>i.loading='eager');
   },{state,pairs,sceneWidth});
   await expect.poll(()=>page.locator('#main img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
   const result=await aligned(page);expect(result.labels).toBe(roles.length*pairs.length);maxError=Math.max(maxError,result.maxError);rendered+=pairs.length;
  }
  expect(cases).toHaveLength(99);expect(pairs).toHaveLength(castPairCount);expect(rendered).toBe(cases.length*pairs.length);
  await info.attach('caption-matrix.json',{body:JSON.stringify({browser:info.project.name,path,width,stages:cases.length,pairings:pairs.length,rendered,maxCentreErrorCssPx:maxError,mode:'real renderer with site CSS; not end-to-end gameplay sessions'},null,2),contentType:'application/json'});
 });
}

// Actual full app routes: every stage, enlarged/translated/RTL text and all breakpoints.
// A completed DOM and explicitly loaded scene images are the meaningful readiness
// criteria here. WebKit can leave the window 'load' event pending on a long sequence
// of image-heavy navigations even when the playable scene is ready.
async function openCaptionScene(page,url){
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 const scene=page.locator('.paired-scene-lead>.encounter-scene[data-caption-anchors]');
 await expect(scene).toBeVisible();
 await expect.poll(()=>scene.locator('img').evaluateAll(images=>
  images.length>0&&images.every(image=>image.complete&&image.naturalWidth>0)
 ),{message:'Active scene and character images must load'}).toBe(true);
}

// Keep every reachable stage, every original language/cast and
// every viewport. Divide the long WebKit sequence into independently reported
// tests so a stalled navigation cannot exhaust the time budget for all stages.
const stageBatchSize=12;
for(const path of ['./','garda/']){
 for(let start=0;start<cases.length;start+=stageBatchSize){
  const end=Math.min(start+stageBatchSize,cases.length);
  test(`${path} stages ${start+1}-${end}: rotation, 200% text, RTL and recaps`,async({page})=>{
   test.setTimeout(180000);
   await page.emulateMedia({reducedMotion:'reduce'});
   for(let i=start;i<end;i++){
    const state={...cases[i],role:path==='garda/'?'garda':'public',cast:pairs[(i*17)%pairs.length]};
    await openCaptionScene(page,path+'?lang='+(i%3===0?'ar':i%3===1?'ga':'en')+stateHash(state));
    for(const [width,height] of [[320,900],[568,320],[768,1024],[1366,768]]){
     await page.setViewportSize({width,height});
     await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
     await aligned(page);
    }
   }
  });
 }
 test(`${path} nine languages and long labels across all breakpoints`,async({page})=>{
  test.setTimeout(180000);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const lang of ['en','ga','pt','ar','pl','ro','fr','es','zh-Hans']){
   await openCaptionScene(page,path+'?lang='+lang+stateHash({...cases[0],cast:{public:'public-3',garda:'garda-9'}}));
   await page.evaluate(()=>{
    document.documentElement.style.setProperty('--reading-size','200%');
    document.documentElement.classList.add('contrast-high','reading-spacious');
    document.querySelectorAll('.scene-character-label [data-no-translate]').forEach(e=>e.textContent='Alexandria O’Brien-McDonnell-Smythe');
   });
   for(const width of [320,375,390,430,660,768,1024,1366,1920]){
    await page.setViewportSize({width,height:900});
    await aligned(page);
   }
  }
 });
}

for(const path of ['./','garda/'])test(`${path} original Robin/Charlie report and separate panels have aligned captions`,async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const [id,node] of [['public-street','street-start'],['public-search','search-start'],['public-fair-treatment','fair-start'],['public-arrest','arrest-silence'],['public-street','street-end']]){
  const state={...cases.find(s=>s.id===id&&s.nodeId===node),cast:{public:'public-3',garda:'garda-9'}};
  for(const width of [390,1366]){
   await page.setViewportSize({width,height:900});await page.goto(path+'?lang=en'+stateHash(state));
   const scene=page.locator('.paired-scene-lead>.encounter-scene');await scene.scrollIntoViewIfNeeded();
   await expect.poll(()=>scene.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
   await aligned(page);await scene.screenshot({path:info.outputPath(node+'-'+width+'.png')});
  }
 }
});

test('caption fallback remains readable without the enhancement script',async({page})=>{
 await page.route('**/encounters/scene-labels.mjs*',route=>route.abort());
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:320,height:900});
 await page.goto('./?lang=ar'+stateHash({...cases[0],cast:{public:'public-3',garda:'garda-9'}}));
 await expect(page.locator('.paired-scene-lead>.encounter-scene')).toBeVisible();
 await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
 await aligned(page);
});

test('edge captions retain enlarged text and their actor alignment at 280px',async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:280,height:900});
 for(const [path,role] of [['./','public'],['garda/','garda']]){
  // This bus-stop officer sits near the right edge. A fixed rem inset used to
  // consume the caption's available width at 200%, clipping Garda Jamie.
  const state=startEncounter('public-search',role,{cast:{public:'public-1',garda:'garda-3'}});
  await openCaptionScene(page,path+'?lang=ar'+stateHash(state));
  await page.evaluate(()=>{
   document.documentElement.style.setProperty('--reading-size','200%');
   document.documentElement.classList.add('reading-spacious');
  });
  await aligned(page);
  await expectControlsFit(page,role+' enlarged edge captions at 280px');
  const caption=page.locator('button[data-scene-label-role="garda"]').first();
  const marker=await caption.locator('.scene-character-info').boundingBox();
  const name=await caption.locator('strong').boundingBox();
  expect(marker).not.toBeNull();expect(name).not.toBeNull();
  expect(marker.y+marker.height).toBeLessThanOrEqual(name.y+1);
  await page.locator('.paired-scene-lead>.encounter-scene').screenshot({path:info.outputPath(role+'-enlarged-edge-caption.png')});
  await openCharacterPicker(page,role);
  await aligned(page);
  await expectControlsFit(page,role+' enlarged edge captions with character choices');
 }
});

for(const [path,role] of [['./','public'],['garda/','garda']])test(`${role} narrow recap captions keep the information marker clear in wide viewports`,async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 let state=startEncounter('public-street',role,{cast:{public:'public-1',garda:'garda-9'}});
 for(let step=0;step<12&&!state.complete;step++)state=continueEncounter(answer(state,0));
 expect(state.complete).toBe(true);
 for(const profile of [{width:768,language:'en',size:100},{width:1440,language:'en',size:100},{width:768,language:'ar',size:200}]){
  await page.setViewportSize({width:profile.width,height:1024});
  await page.goto(path+'?lang='+profile.language+stateHash(state));
  await expect(page.locator('#loading')).toHaveCount(0);
  await expect(page.locator('.paired-recap')).toBeVisible();
  await page.evaluate(async size=>{
   document.documentElement.style.setProperty('--reading-size',size+'%');
   await document.fonts.ready;
  },profile.size);
  await aligned(page);
  const captions=page.locator('.paired-recap .scene-cast-names > .scene-character-label');
  expect(await captions.count()).toBeGreaterThan(0);
  await expect.poll(()=>captions.evaluateAll(labels=>labels.every(label=>{
   const marker=label.querySelector('.scene-character-info')?.getBoundingClientRect();
   const name=label.querySelector('strong')?.getBoundingClientRect();
   const box=label.getBoundingClientRect();
   return marker&&name&&marker.width>0&&name.width>0&&marker.bottom<=name.top+1&&
    marker.left>=box.left-1&&marker.right<=box.right+1;
  })),{message:`${role} ${profile.width}px ${profile.language} ${profile.size}%: information markers occupy their own row above the names`}).toBe(true);
  if(profile.width===768&&profile.language==='en'){
   const first=page.locator('.paired-recap .encounter-scene').first();
   await first.scrollIntoViewIfNeeded();
   await expect.poll(()=>first.locator('img').evaluateAll(images=>images.every(image=>image.complete&&image.naturalWidth>0))).toBe(true);
   await first.screenshot({path:info.outputPath(role+'-tablet-recap-caption.png')});
  }
 }
});

test('landing role links keep their text inside during hover, focus and reduced motion',async({page})=>{
 for(const path of ['./','garda/']){
  await page.setViewportSize({width:320,height:900});
  await page.goto(path+'?lang=ga#play');
  const buttons=page.locator('.single-mode .perspective-card-link');await expect(buttons).toHaveCount(2);
  await page.evaluate(()=>{document.documentElement.style.setProperty('--reading-size','200%');return document.fonts.ready;});
  for(const width of [320,390,1366]){
   await page.setViewportSize({width,height:900});
   for(const reduce of ['no-preference','reduce']){
    await page.emulateMedia({reducedMotion:reduce});
    const disclosure=page.locator('.single-mode');
    if(!await disclosure.evaluate(details=>details.open))await disclosure.locator('summary').press('Enter');
    await expect(buttons.first()).toBeVisible();
    for(const button of await buttons.all()){
     await button.hover();await button.focus();await expect(button).toBeFocused();
     const overflow=await button.evaluate(e=>({x:e.scrollWidth-e.clientWidth,y:e.scrollHeight-e.clientHeight}));
     expect(overflow.x).toBeLessThanOrEqual(1);expect(overflow.y).toBeLessThanOrEqual(1);
    }
   }
  }
 }
});


// A representative Hassan/Charlie encounter: button positions are independently
// checked by aligned() at every width; activation must not change game state.
for(const path of ['./','garda/'])test(path+' character buttons open profiles and return keyboard focus',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const role=path==='garda/'?'garda':'public';
 const state=startEncounter('public-street',role,{cast:{public:'public-8',garda:'garda-9'}});
 await page.goto(path+'?lang=ar'+stateHash(state));
 const scene=page.locator('.paired-scene-lead>.encounter-scene[data-caption-anchors]');
 await expect(scene).toBeVisible();
 const originalUrl=page.url();
 for(const width of [320,390,768,1366]){
  await page.setViewportSize({width,height:900});
  await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
  await aligned(page);
  for(const [role,name] of [['public','Hassan'],['garda',characters.garda.find(c=>c.id===state.cast.garda).name]]){
   const button=scene.locator('button[data-scene-label-role="'+role+'"]');
   await expect(button).toHaveAttribute('aria-haspopup','dialog');
   await expect(button).toHaveAttribute('aria-controls','scene-character-dialog');
   await button.click();
   const dialog=page.locator('#scene-character-dialog');
   await expect(dialog).toBeVisible();
   await expect(dialog).toHaveAttribute('data-role-tone',role);
   await expect(dialog).not.toContainText(/fictional learning character/i);
   const actions=dialog.locator('.scene-profile-actions');
   await expect(actions.getByRole('button')).toHaveCount(2);
   const change=await actions.locator('.scene-profile-change').boundingBox();
   const close=await actions.locator('.scene-profile-close').boundingBox();
   expect(change).not.toBeNull();expect(close).not.toBeNull();
   if(Math.abs(change.y-close.y)<2){
    expect(change.x+change.width<=close.x+1||close.x+close.width<=change.x+1).toBe(true);
   }else{
    // Narrow/enlarged layouts stack the actions instead of clipping labels.
    expect(change.y+change.height).toBeLessThanOrEqual(close.y+1);
    expect(Math.abs(change.x-close.x)).toBeLessThan(2);
    expect(Math.abs(change.width-close.width)).toBeLessThan(2);
   }
   for(const control of [actions.locator('.scene-profile-change'),actions.locator('.scene-profile-close')]){
    expect(await control.evaluate(element=>element.scrollWidth-element.clientWidth)).toBeLessThanOrEqual(1);
   }
   await expect(dialog.getByRole('heading',{name,exact:true})).toBeVisible();
   await expect(dialog).toHaveAttribute('lang','ar');
   await expect(dialog.locator('.scene-profile-role')).toHaveText(role==='public'?'فرد من الجمهور':'Garda');
   await expect(dialog.locator('.scene-profile-body')).toHaveText(role==='public'
    ?'هذا هو الفرد من الجمهور في هذا الموقف. استكشف الأسئلة التي يمكنه طرحها والخيارات المتاحة له والحقوق التي تنطبق عليه.'
    :'هذا هو عنصر الغاردا في هذا الموقف. استكشف كيف ينبغي للصلاحيات القانونية والأدلة والتواصل والإنصاف أن توجّه قراراته.');
   await expect(dialog.locator('.scene-profile-portrait img')).toHaveJSProperty('complete',true);
   if(role==='public')await page.keyboard.press('Escape');
   else await dialog.getByRole('button',{name:'إغلاق تفاصيل الشخصية'}).click();
   await expect(dialog).toBeHidden();
   await expect(button).toBeFocused();
  }
 }
 expect(page.url()).toBe(originalUrl);
 await expect(scene.locator('button.scene-character-label')).toHaveCount(2);
});
