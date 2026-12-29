import {rosterSize} from '../character-fixture.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {startEncounter,stateHash,decodeState,answer,continueEncounter} from '../../encounters/engine.mjs?v=site-repairs-20261125';

const current=page=>decodeState(new URL(page.url()).hash.slice(11).split('~')[0]);
const cast={public:'public-6',garda:'garda-9'};
async function loaded(scene){
 await expect.poll(()=>scene.locator('img').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
}
for(const role of ['public','garda'])test(`${role}: illustrated decisions remain usable from phone to desktop`,async({page},testInfo)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((role==='garda'?'garda/':'./')+stateHash(startEncounter('public-search',role,{cast})));
 for(const width of [320,390,768,1366,1920]){
  await page.setViewportSize({width,height:900});
  const scene=page.locator('.paired-scene-lead>.encounter-scene');await scene.scrollIntoViewIfNeeded();await loaded(scene);
  await expect(scene.locator('[data-story-prop="travel-bag"][data-prop-owner="public"]')).toHaveCount(1);
  await expect(scene.locator('[data-scene-character="public-6"]')).toHaveCount(1);
  await expect(scene.locator('[data-scene-character="garda-9"]')).toHaveCount(1);
  const layout=await scene.evaluate(el=>{
   const stage=el.querySelector('.scene-stage').getBoundingClientRect();
   const setting=el.querySelector('.scene-setting').getBoundingClientRect();
   const actors=[...el.querySelectorAll('.scene-actor')].map(a=>{
    const r=a.getBoundingClientRect();
    return {character:a.dataset.sceneCharacter,left:stage.left-r.left,right:r.right-stage.right,top:stage.top-r.top,bottom:r.bottom-stage.bottom};
   });
   return {overflow:document.documentElement.scrollWidth>innerWidth+1,settingClear:setting.bottom<=stage.top+1,actors};
  });
  expect(layout.overflow,`${role} page fits at ${width}px`).toBe(false);
  expect(layout.settingClear,`${role} setting clears the portraits at ${width}px`).toBe(true);
  for(const actor of layout.actors){
   const overflow=Math.max(0,actor.left,actor.right,actor.top,actor.bottom);
   // DOMRect edges in Firefox may differ by a fractional layout unit even
   // for contained grid children. Keep the tolerance below a visible pixel.
   if(overflow>0)console.info('Portrait edge measurement',JSON.stringify({role,width,...actor,overflow}));
   expect(overflow,`${role} portrait bounds at ${width}px: ${JSON.stringify(actor)}`).toBeLessThanOrEqual(.05);
  }
  if(width===390||width===1366)await scene.screenshot({path:testInfo.outputPath(`${role}-scene-${width}.png`)});
 }
 await page.setViewportSize({width:390,height:844});
 const before=await page.locator('.paired-scene-lead .scene-sprite img').evaluateAll(nodes=>nodes.map(n=>({src:n.src,style:n.getAttribute('style')})));
 await page.locator('[data-action="paired-answer"]').first().click();
 await expect(page.locator('#feedback')).toBeFocused();
 await expect(page.locator('#feedback .encounter-scene')).toHaveCount(0);
 expect(await page.locator('.paired-scene-lead .scene-sprite img').evaluateAll(nodes=>nodes.map(n=>({src:n.src,style:n.getAttribute('style')})))).toEqual(before);
 await page.locator('#feedback').screenshot({path:testInfo.outputPath(`${role}-feedback-phone.png`)});
 await page.locator('[data-action="paired-switch"]').click();expect(current(page).cast).toEqual(cast);
 if(current(page).answers[current(page).role]===null)await page.locator('[data-action="paired-answer"]').first().click();
 await page.locator('[data-action="paired-next"]').click();
 await expect(page.locator('.paired-scene-lead>.encounter-scene')).toBeVisible();expect(current(page).cast).toEqual(cast);
 await page.reload();await expect(page.locator('.paired-game')).toBeVisible();expect(current(page).cast).toEqual(cast);
 // Fresh reader input precedes Playwright's implicit scroll to the choices.
 await page.keyboard.press('Escape');
 for(let i=0;i<8&&!current(page).complete;i++){
  await page.locator('[data-action="paired-answer"]').first().click();await page.locator('[data-action="paired-next"]').click();
 }
 expect(current(page).complete).toBe(true);
 await expect(page.locator('.paired-recap .encounter-scene')).toHaveCount(current(page).history.length);
 await page.locator('[data-action="paired-replay-role"]').first().click();
 await expect(page.locator('.paired-game')).toBeVisible();expect(current(page).cast).toEqual(cast);
 expect(errors).toEqual([]);
});

test('Private legal advice illustrates separate locations, with both selected characters',async({page},testInfo)=>{
 let state=startEncounter('public-arrest','public',{cast});
 // This route reaches the private-advice node through validated choices.
 for(let i=0;i<8&&state.nodeId!=='arrest-silence'&&!state.complete;i++)state=continueEncounter(answer(state,0));
 expect(state.nodeId).toBe('arrest-silence');
 await page.goto('./'+stateHash(state));
 const scene=page.locator('.paired-scene-lead>.encounter-scene');await scene.scrollIntoViewIfNeeded();await loaded(scene);
 await expect(scene).toHaveAttribute('data-scene-mode','private');
 await expect(scene.locator('.scene-location--public')).toBeVisible();
 await expect(scene.locator('.scene-location--garda')).toBeVisible();
 await expect(scene.locator('.scene-location--public [data-scene-role="public"]')).toHaveCount(1);
 await expect(scene.locator('.scene-location--public [data-scene-role="garda"]')).toHaveCount(0);
 await expect(scene.locator('.scene-location--garda [data-scene-role="garda"]')).toHaveCount(1);
 await scene.screenshot({path:testInfo.outputPath('private-advice.png')});
});

// Real rendered examples: all selectable public characters, every location and each
// composition mode. These screenshots support human visual review, separately
// from the geometry and game-state assertions.
const reviewCases=[
 ['public-street','street-start'],['public-search','search-start'],
 ['public-custody','custody-health'],['public-arrest','arrest-silence'],
 ['garda-supervision','supervision-start'],['public-fair-treatment','fair-start'],
 ['public-fair-treatment','fair-record'],['garda-street','street-identity'],
 ['garda-communication','communication-review'],
 ['public-street','street-status'],['public-search','search-power']
];
function reachStage(id,nodeId,cast){
 const queue=[startEncounter(id,id.startsWith('garda-')?'garda':'public',{cast})],seen=new Set();
 while(queue.length){
  const state=queue.shift();
  if(state.nodeId===nodeId)return state;
  if(state.complete||seen.has(state.nodeId))continue;seen.add(state.nodeId);
  for(let index=0;index<3;index++){
   const answered=answer(state,index);if(answered===state)continue;
   const next=continueEncounter(answered);if(!next.complete)queue.push(next);
  }
 }
 throw Error('Unreachable visual-review stage: '+id+'/'+nodeId);
}
async function characterGeometry(scene){
 const result=await scene.locator('.scene-sprite').evaluateAll(frames=>frames.map(frame=>{
  const image=frame.querySelector('img'),bounds=frame.getBoundingClientRect(),art=image.getBoundingClientRect();
  const name=new URL(image.src).pathname.split('/').pop();
  const calibration={
   'contextual-cast-1774.webp':1774/320,
   'nia-public-20261123.webp':1254/1300,
   'harjit-public-20261229.webp':1254/1300,
   'discrimination-support-20261122.webp':2
  };
  const columns=image.src.includes('/garda-uniforms/')?418/426:
   image.src.includes('/public-gestures/')||name.startsWith('story-')?1:calibration[name];
  return {scale:art.width/bounds.width,columns,distortion:Math.abs(art.width/art.height-image.naturalWidth/image.naturalHeight)};
 }));
 for(const portrait of result){
  expect(portrait.scale,'the sprite sheet retains the calibrated scale inside the crop').toBeCloseTo(portrait.columns,1);
  expect(portrait.distortion,'portraits retain their source proportions').toBeLessThan(.01);
 }
 const actors=await scene.locator('.scene-actor').evaluateAll(nodes=>nodes.map(actor=>{
  const pane=actor.closest('.scene-location'),bounds=pane.getBoundingClientRect(),box=actor.getBoundingClientRect();
  return {role:actor.dataset.sceneRole,character:actor.dataset.sceneCharacter,overflow:Math.max(bounds.left-box.left,box.right-bounds.right,bounds.top-box.top,box.bottom-bounds.bottom),floorGap:(bounds.bottom-box.bottom)/bounds.height,height:box.height/bounds.height};
 }));
 for(const actor of actors){
  expect(actor.overflow,`${actor.character} stays inside its background`).toBeLessThanOrEqual(.05);
  // Per-background perspective uses different depths and scale; the detailed
  // all-situation test also checks viewport and preview/stage consistency.
  expect(actor.floorGap,'feet retain a visible foreground margin').toBeGreaterThan(.005);
  expect(actor.floorGap,'figures stand on the visible foreground floor').toBeLessThan(.35);
  const backgroundPerson=['passerby','customer','friendA','friendB','colleague','cleaner'].includes(actor.role);
  expect(actor.height,'the whole figure is legible within the scene').toBeGreaterThan(backgroundPerson?.24:.35);
  expect(actor.height,'the figure remains proportionate to doors and furniture').toBeLessThan(.6);
 }
 await expect(scene).not.toContainText('Separate reflections');
}
test('Visual review: all characters, locations and separate perspectives',async({page},testInfo)=>{
 test.setTimeout(120000);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1366,height:900});
 expect(reviewCases).toHaveLength(rosterSize.public);
 for(let i=0;i<reviewCases.length;i++){
  const [id,nodeId]=reviewCases[i],cast={public:'public-'+(i+1),garda:'garda-'+((i+1)%rosterSize.garda+1)};
  await page.goto('./'+stateHash(reachStage(id,nodeId,cast)));
  const scene=page.locator('.paired-scene-lead>.encounter-scene');
  await scene.scrollIntoViewIfNeeded();await loaded(scene);await characterGeometry(scene);
  await expect(scene.locator('[data-scene-role="public"] .scene-sprite img')).toHaveCount(1);
  await expect(scene.locator('[data-scene-role="garda"] .scene-sprite img')).toHaveCount(1);
  await scene.screenshot({path:testInfo.outputPath(`review-${String(i+1).padStart(2,'0')}-${nodeId}.png`)});
  await page.setViewportSize({width:320,height:900});
  await scene.scrollIntoViewIfNeeded();await characterGeometry(scene);
  await scene.screenshot({path:testInfo.outputPath(`review-${String(i+1).padStart(2,'0')}-${nodeId}-phone.png`)});
  await page.setViewportSize({width:1366,height:900});
 }
});
for(const path of ['./','garda/'])test(`${path} medication scene keeps the story, artwork and response controls in mobile reading order`,async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const state=reachStage('public-custody','custody-health',{public:'public-3',garda:'garda-4'});
 for(const width of [320,430]){
  await page.setViewportSize({width,height:932});
  await page.goto(path+stateHash(state));
  await expect(page.locator('.story-text')).toHaveText('Robin is due prescribed medication and is beginning to feel unwell. Robin has not yet told custody staff.');
  await expect(page.locator('#main')).not.toContainText('The learner knows this');
  const art=await page.locator('.paired-scene-lead').boundingBox(),context=await page.locator('.decision-context').boundingBox(),choices=await page.locator('.decision-choices').boundingBox();
  expect(context.y+context.height,'the illustration follows the situation text').toBeLessThanOrEqual(art.y+1);
  expect(art.y+art.height,'the response controls follow the illustration').toBeLessThanOrEqual(choices.y+1);
  await page.locator('.decision-context').scrollIntoViewIfNeeded();
  await page.screenshot({path:testInfo.outputPath(`medication-decision-${width}.png`)});
  const scene=page.locator('.paired-scene-lead>.encounter-scene');await scene.scrollIntoViewIfNeeded();await loaded(scene);await characterGeometry(scene);
  await scene.screenshot({path:testInfo.outputPath(`medication-portraits-${width}.png`)});
 }
 await page.locator('[data-action="paired-answer"]').first().click();
 await expect(page.locator('#feedback')).toBeFocused();
 await expect(page.locator('#feedback .encounter-scene')).toHaveCount(0);
 await expect(page.locator('[data-action="paired-next"]')).toBeVisible();
});
