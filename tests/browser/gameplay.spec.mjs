import {openNavigation,openCharacterPicker} from './navigation.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {encounters,roles} from '../../encounters/catalog.mjs?v=site-repairs-20261125';
import {startEncounter,stateHash,decodeState} from '../../encounters/engine.mjs?v=site-repairs-20261125';
import {storyCharacter,fixedStoryCharacter} from '../../encounters/story-cast.mjs';
import {storyIdentity} from '../../encounters/narrative.mjs?v=nia-public-20261123';

const current=page=>decodeState(new URL(page.url()).hash.slice(11).split('~')[0]);
const cast={public:'public-2',garda:'garda-5'};

for(const entry of ['public','garda'])for(const e of Object.values(encounters))test(`${entry} site: ${e.id} completes with consistent characters and both perspectives`,async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const initial=startEncounter(e.id,entry,{cast}),selectedCast=initial.cast;
 await page.goto((entry==='garda'?'garda/':'./')+stateHash(initial));
 for(let step=0;step<10&&!current(page).complete;step++){
  await expect(page.locator('.paired-game')).toBeVisible();
  const base=current(page),node=e.nodes[base.nodeId],identity=storyIdentity(e);
  const publicName=storyCharacter(base,'public').name;
  expect(base.cast).toEqual(selectedCast);
  await expect(page.locator('[data-cast-role="public"] strong')).toHaveText(publicName);
  await expect(page.locator('[data-cast-role="garda"] strong')).toHaveText(storyCharacter(base,'garda').name);
  await expect.poll(()=>page.locator('.paired-scene-lead img').evaluateAll(images=>images.length>0&&images.every(img=>img.complete&&img.naturalWidth>0))).toBe(true);
  if(identity&&node.scene.includes(identity.name)){
   await expect.poll(async()=>(await page.locator('.story-text').allTextContents()).join(' ')).toContain(publicName);
   if(identity.name!==publicName)expect((await page.locator('.story-text').allTextContents()).join(' ')).not.toContain(identity.name);
  }
  for(const role of [base.role,base.role==='public'?'garda':'public']){
   if(current(page).role!==role)await page.locator('[data-action="paired-switch"]').click();
   const index=node.views[role].choices.findIndex(choice=>choice.points===1);
   await page.locator('[data-action="paired-answer"]').nth(index).click();
   await expect(page.locator('#feedback')).toBeVisible();
   if(identity&&!fixedStoryCharacter(e.id,'public',node.id))await expect(page.locator('.decision-choices')).not.toContainText(identity.name);
   expect(current(page).answers[role]).toBe(index);
  }
  const answered=current(page),next=node.views[answered.role].choices[answered.answers[answered.role]].next;
  await page.locator('[data-action="paired-next"]').click();
  await expect.poll(()=>current(page).nodeId).toBe(next);expect(current(page).cast).toEqual(selectedCast);
 }
 const complete=current(page);expect(complete.complete).toBe(true);
 await expect(page.locator('.paired-recap .encounter-scene')).toHaveCount(complete.history.length);
 for(const role of roles)expect(complete.history.every(step=>step.answers[role]!==null)).toBe(true);
 const narrativeIdentity=storyIdentity(e);
 if(narrativeIdentity){
  for(const {nodeId} of complete.history){
   const description=page.locator(`.summary-item[data-narrative-node="${nodeId}"] .recap-detail > p`).first();
   const displayed=storyCharacter(complete,'public',nodeId).name;
   if(e.nodes[nodeId].scene.includes(narrativeIdentity.name))await expect(description).toContainText(displayed);
   if(displayed!==narrativeIdentity.name)await expect(description).not.toContainText(narrativeIdentity.name);
  }
 }
 await page.reload();await expect(page.locator('.paired-recap')).toBeVisible();expect(current(page)).toEqual(complete);
 // Fresh reader input precedes Playwright's implicit scroll to the recap action.
 await page.keyboard.press('Escape');
 await page.locator('[data-action="paired-revisit"]').first().click();
 await expect(page.locator('.paired-game')).toBeVisible();expect(current(page).nodeId).toBe(e.start);expect(current(page).cast).toEqual(selectedCast);
 expect(current(page).answers).toEqual({public:null,garda:null});expect(errors).toEqual([]);
});

for(const entry of ['public','garda'])test(`${entry}: reported Noor/Aisling mismatch stays fixed after renaming, Irish, resume and recap`,async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto((entry==='garda'?'garda/':'./')+stateHash(startEncounter('garda-street','garda',{cast})));
 await expect.poll(async()=>(await page.locator('.story-text').allTextContents()).join(' ')).toContain('Noor stands beside a closed shop');
 await expect(page.locator('[data-cast-role="public"] .scenario-person')).toHaveCount(0);
 await expect.poll(()=>page.locator('.paired-scene-lead img').evaluateAll(images=>images.length>0&&images.every(img=>img.complete&&img.naturalWidth>0))).toBe(true);
 // Full-page captures can precede async decoding of off-screen artwork. Also
 // inspect the actual scene in the viewport, as a player sees it after scrolling.
 await page.locator('.paired-scene-lead>.encounter-scene').scrollIntoViewIfNeeded();
 await page.locator('.paired-scene-lead img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
 await page.locator('.paired-scene-lead>.encounter-scene').screenshot({path:testInfo.outputPath(`${entry}-visible-character-scene.png`)});
 await page.screenshot({path:testInfo.outputPath(`${entry}-consistent-names.png`),fullPage:true});
 await page.locator('[data-action="paired-answer"]').first().click();const saved=current(page);
 await page.locator('[data-action="paired-switch"]').click();
 await openCharacterPicker(page);
 await expect(page.locator('[data-character="public-1"]')).toHaveAttribute('aria-label','Choose character: Alex');
 await page.locator('[data-character="public-3"]').click();
 await page.locator('[data-action="paired-character-close"]').click();
 expect(current(page).answers).toEqual(saved.answers);expect(current(page).history).toEqual(saved.history);
 await expect.poll(async()=>(await page.locator('.story-text').allTextContents()).join(' ')).toContain('Robin stands beside a closed shop');await expect.poll(async()=>(await page.locator('.story-text').allTextContents()).join(' ')).not.toContain('Noor');
 await openNavigation(page);await page.locator('.header [data-reading-open]').click();await page.locator('#reading-language').selectOption('ga');await page.locator('#reading-form [type="submit"]').click();
 await expect.poll(async()=>(await page.locator('.story-text').allTextContents()).join(' ')).toContain('Robin');await expect.poll(async()=>(await page.locator('.story-text').allTextContents()).join(' ')).not.toContain('Alex');
 await expect(page.locator('[data-cast-role="public"] .scenario-person')).toHaveCount(0);
 await openNavigation(page);await page.locator('[data-site-switch]').click();await page.locator('.session-return a').click();
 await expect.poll(async()=>(await page.locator('.story-text').allTextContents()).join(' ')).toContain('Robin');expect(current(page).answers).toEqual(saved.answers);
 while(!current(page).complete){
  if(current(page).answers[current(page).role]===null)await page.locator('[data-action="paired-answer"]').first().click();
  await page.locator('[data-action="paired-next"]').click();
 }
 const opening=page.locator('.summary-item[data-narrative-node="street-start"] .recap-detail > p').first();
 const comparison=page.locator('.summary-item[data-narrative-node="street-identity"] .recap-detail > p').first();
 await expect(opening).toContainText('Robin');await expect(opening).not.toContainText('Alex');
 await expect(comparison).toContainText('Alex');await expect(comparison).not.toContainText('Robin');
 await openCharacterPicker(page);await page.locator('[data-character="public-4"]').click();await page.locator('[data-action="paired-character-close"]').click();
 await expect(opening).toContainText('Maya');await expect(page.locator('.paired-recap')).not.toContainText('Robin');
 await expect(comparison).toContainText('Alex');
 expect(current(page).complete).toBe(true);await page.reload();await expect(page.locator('.paired-recap')).toContainText('Maya');
});
