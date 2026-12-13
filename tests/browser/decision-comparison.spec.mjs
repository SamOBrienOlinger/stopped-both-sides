import {expect,test} from './live-request-fixture.mjs';
import {decodeState,startEncounter,stateHash} from '../../encounters/engine.mjs?v=casting-logos-20261127';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

const cast={public:'public-9',garda:'garda-5'};
const stateFrom=page=>decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);
const comparison=page=>page.locator('.decision-comparison');
const roleCard=(page,role)=>comparison(page).locator('.decision-comparison-role[data-role-tone="'+role+'"]');

async function openComparison(page){
 const panel=comparison(page);
 if(await panel.getAttribute('open')===null)await panel.locator(':scope > summary').press('Enter');
 await expect(panel.locator('.comparison-roles')).toBeVisible();
}

async function expectSceneIdentities(page){
 for(const role of ['public','garda']){
  const caption=page.locator('.paired-scene-lead .scene-character-label[data-scene-label-role="'+role+'"]');
  const id=await caption.getAttribute('data-scene-character-id');
  const portrait=roleCard(page,role).locator('.comparison-portrait');
  await expect(portrait).toHaveAttribute('data-comparison-character',id);
  await expect(roleCard(page,role).locator('.comparison-name')).toHaveText(await caption.locator('strong').innerText());
  await portrait.scrollIntoViewIfNeeded();
  await expect.poll(()=>portrait.locator('img').evaluate(image=>image.complete&&image.naturalWidth>0)).toBe(true);
 }
}

for(const [path,role] of [['./','public'],['garda/','garda']]){
 test(role+' can compare the current people and retained answers without changing perspective',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto(path+'?lang=en'+stateHash(startEncounter('public-search',role,{cast})));
  await openComparison(page);
  await expectSceneIdentities(page);
  await expect(comparison(page).locator('[data-current-role]')).toHaveCount(1);
  await expect(roleCard(page,role).locator('.comparison-current')).toHaveText('Current perspective');

  await page.locator('[data-action="paired-answer"]').first().click();
  const answered=stateFrom(page);
  await page.locator('[data-action="paired-compare"]').click();
  await expect(comparison(page).locator(':scope > summary')).toBeFocused();
  expect(stateFrom(page)).toEqual(answered);
  await expect(roleCard(page,role).locator('.comparison-answer')).not.toContainText('No answer yet');

  const other=role==='public'?'garda':'public';
  const indexButtons=comparison(page).locator('.comparison-index-button');
  await expect(indexButtons).toHaveCount(2);
  for(const target of ['public','garda']){
   const button=comparison(page).locator('[data-compare-role="'+target+'"]');
   await expect(button).toBeVisible();
   await button.press('Enter');
   await expect(page.locator('#comparison-role-'+target)).toBeFocused();
   expect(stateFrom(page)).toEqual(answered);
  }
  await page.locator('[data-action="paired-switch"]').click();
  await expect(page.locator('#choice-title')).toBeFocused();
  expect(stateFrom(page).answers).toEqual(answered.answers);
  expect(stateFrom(page).role).toBe(other);
  await expect(roleCard(page,other).locator('.comparison-current')).toHaveText('Current perspective');
  await expect(roleCard(page,role).locator('.comparison-current')).toHaveCount(0);
  await expectSceneIdentities(page);
 });
}

test('comparison follows the authored person when the description changes, rather than the saved avatar',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('garda/?lang=en'+stateHash(startEncounter('garda-description','public',{cast})));
 const stages=[
  ['description-start','story-amina'],
  ['description-detail','story-amina'],
  ['description-power','story-other-person']
 ];
 for(const [index,[nodeId,id]] of stages.entries()){
  // Next decision renders on hashchange. Wait for that stage before reading
  // its disclosure, since consecutive stages can show the same person.
  await expect(comparison(page)).toHaveAttribute('data-decision','garda-description/'+nodeId);
  await expect(comparison(page)).toHaveJSProperty('open',false);
  await openComparison(page);
  await expect(roleCard(page,'public').locator('.comparison-portrait')).toHaveAttribute('data-comparison-character',id);
  await expect(roleCard(page,'public').locator('img')).toHaveAttribute('src',new RegExp(id+'\\.webp$'));
  await expect(page.locator('.turn-avatar')).toHaveAttribute('data-character-id','public-9');
  await expectSceneIdentities(page);
  if(index<stages.length-1){
   await page.locator('[data-action="paired-answer"]').first().click();
   await page.locator('[data-action="paired-next"]').click();
  }
 }
});

test('comparison identifies the supervising sergeant when the learner has a different Garda avatar',async({page})=>{
 await page.goto('garda/?lang=en'+stateHash(startEncounter('garda-supervision','garda',{cast:{public:'public-9',garda:'garda-2'}})));
 await openComparison(page);
 await expect(roleCard(page,'garda').locator('.comparison-name')).toHaveText('Garda Sergeant Ciara');
 await expect(roleCard(page,'garda').locator('.comparison-portrait')).toHaveAttribute('data-comparison-character','garda-1');
 await expect(page.locator('.turn-avatar')).toHaveAttribute('data-character-id','garda-2');
 await expectSceneIdentities(page);
});

test('comparison labels and portraits fit every language at enlarged phone size and desktop',async({page})=>{
 test.setTimeout(120000);
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const language of ['en','ga','pt','ar','pl','ro','fr','es','zh-Hans']){
  await loadLanguage(language);
  await page.setViewportSize({width:320,height:900});
  await page.goto('./?lang='+language+stateHash(startEncounter('public-search','garda',{cast})));
  await openComparison(page);
  await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','150%'));
  await expect(comparison(page).locator(':scope > summary')).toHaveText(translateText('Compare this decision',language));
  await expect(roleCard(page,'garda').locator('.comparison-current')).toHaveText(translateText('Current perspective',language));
  await expect(roleCard(page,'public').locator('.comparison-name')).toHaveText('Pat');
  await expect(roleCard(page,'garda').locator('.comparison-name')).toHaveText('Garda Aisling');
  for(const width of [280,320,1366]){
   await page.setViewportSize({width,height:900});
   await page.evaluate(size=>document.documentElement.style.setProperty('--reading-size',size),width===280?'200%':'150%');
   await expect.poll(()=>comparison(page).evaluate(panel=>{
    const bounds=element=>element.getBoundingClientRect();
    const cards=[...panel.querySelectorAll('.decision-comparison-role')];
    return cards.every(card=>{
     const box=bounds(card),portrait=bounds(card.querySelector('.comparison-portrait'));
     const copy=card.querySelector('.comparison-person-copy'),text=bounds(copy);
     return portrait.left>=box.left-1&&portrait.right<=box.right+1&&
      text.left>=box.left-1&&text.right<=box.right+1&&
      (portrait.right<=text.left+1||text.right<=portrait.left+1||portrait.bottom<=text.top+1||text.bottom<=portrait.top+1)&&
      copy.scrollWidth<=copy.clientWidth+1;
    })&&[...panel.querySelectorAll('.comparison-index-button')].every(button=>{
     if(!button.getClientRects().length)return true;
     const box=bounds(button),container=bounds(panel);
     return box.left>=container.left-1&&box.right<=container.right+1&&
      button.scrollWidth<=button.clientWidth+1;
    })&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+2;
   }),{message:language+' comparison remains contained at '+width+'px'}).toBe(true);
  }
 }
});
