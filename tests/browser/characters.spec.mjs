import {rosterSize} from '../character-fixture.mjs';
import {openNavigation,openCharacterPicker} from './navigation.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {decodeState} from '../../encounters/engine.mjs?v=site-repairs-20261125';
const current=page=>decodeState(new URL(page.url()).hash.slice(11).split('~')[0]);
for(const role of ['public','garda'])test(`${role} character choice, changes and counterpart survive the full encounter`,async({page})=>{
 const other=role==='public'?'garda':'public',errors=[],selectedId=role==='garda'?'garda-5':'public-6';
 page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto((role==='public'?'./':'garda/')+'#encounters/'+role);
 await page.locator('[data-action="paired-setup-characters"]').click();
 await expect(page.locator('.character-option')).toHaveCount(rosterSize[role]);
 if(role==='public')await expect(page.locator('.character-option').filter({hasText:'Harjit'})).toHaveCount(0);
 await expect.poll(()=>page.locator('.character-image img').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0))).toBe(true);
 const chosen=page.locator(`[data-character="${selectedId}"]`);
 if(role==='garda')await expect(chosen.locator('img')).toHaveAttribute('src',/characters\/garda-uniforms\/garda-5\.webp$/);
 await chosen.focus();await page.keyboard.press('Space');
 await expect(page.locator(`[data-character="${selectedId}"]`)).toHaveAttribute('aria-pressed','true');
 await expect(page.locator(`[data-character="${selectedId}"]`)).toBeFocused();
 await page.reload();
 // Fresh reader input precedes Playwright's implicit scroll to character setup.
 await page.keyboard.press('Escape');
 await page.locator('[data-action="paired-setup-characters"]').click();await expect(page.locator(`[data-character="${selectedId}"]`)).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-action="paired-setup-done"]').click();
 await page.locator('[data-action="paired-quick-start"]').click();
 await expect(page.locator('.paired-game')).toBeVisible();
 const initial=current(page);expect(initial.cast[role]).toBe(selectedId);
 const actor=page.locator(`.paired-scene-lead [data-scene-role="${role}"]`);
 await expect(actor).toHaveAttribute('data-scene-character',selectedId);
 await expect(page.locator('.turn-avatar')).toHaveAttribute('data-character-id',selectedId);
 if(role==='garda'){
  await expect(actor.locator('img')).toHaveAttribute('src',/garda-uniforms\/garda-5\.webp$/);
  await expect(page.locator('.paired-scene-lead [data-scene-label-role="garda"]')).toContainText('Garda Aisling');
 }
 const eligible=Array.from({length:rosterSize[other]},(_,index)=>other+'-'+(index+1));
 expect(eligible).toContain(initial.cast[other]);
 await expect(page.locator('.cast-character.is-you')).toHaveAttribute('data-character-id',selectedId);
 await page.locator('[data-action="paired-answer"]').first().click();await expect(page.locator('#feedback')).toBeVisible();
 const answered=current(page);
 const caption=await openCharacterPicker(page,role);await expect(page.locator('#character-picker-title')).toBeFocused();
 const changedId=role==='garda'?'garda-8':'public-9';
 await expect(page.locator('.character-option')).toHaveCount(rosterSize[role]);
 await page.locator(`[data-character="${changedId}"]`).click();
 await expect(actor).toHaveAttribute('data-scene-character',changedId);
 expect(current(page).answers).toEqual(answered.answers);expect(current(page).nodeId).toBe(answered.nodeId);
 expect(current(page).cast).toEqual({...initial.cast,[role]:changedId});
 await page.locator('[data-action="paired-character-close"]').click();await expect(caption).toBeFocused();
 await openCharacterPicker(page,other);await page.locator(`[data-character="${other}-4"]`).click();
 const cast={[role]:changedId,[other]:other+'-4'};expect(current(page).cast).toEqual(cast);
 expect(current(page).role).toBe(role);expect(current(page).answers).toEqual(answered.answers);
 await page.locator('[data-action="paired-character-close"]').click();
 await page.locator('.flow-role-bar + [data-action="paired-switch"]').click();
 await expect(page.locator('.cast-character.is-you')).toHaveAttribute('data-character-id',cast[other]);
 const saved=current(page);await page.reload();await expect(page.locator('.paired-game')).toBeVisible();expect(current(page)).toEqual(saved);
 await openNavigation(page);await page.locator('[data-site-switch]').click();await expect(page.locator('.content-page h1')).toContainText('sources');await page.locator('.session-return a').click();await expect(page.locator('.paired-game')).toBeVisible();expect(current(page).cast).toEqual(cast);expect(current(page).answers).toEqual(saved.answers);
 await openNavigation(page);await page.locator('.header [data-reading-open]').click();await page.locator('#reading-language').selectOption('ga');await page.locator('#reading-form [type="submit"]').click();
 await page.locator(`button[data-scene-label-role="${current(page).role}"]`).first().click();
 await expect(page.locator('#scene-character-dialog').getByRole('button',{name:'Athraigh carachtar',exact:true})).toBeVisible();
 await page.keyboard.press('Escape');expect(current(page).cast).toEqual(cast);
 for(let i=0;i<10&&!current(page).complete;i++){
  if(current(page).answers[current(page).role]===null)await page.locator('[data-action="paired-answer"]').first().click();
  await page.locator('[data-action="paired-next"]').click();
  await expect.poll(()=>current(page).complete||current(page).answers[current(page).role]===null).toBe(true);
  expect(current(page).cast).toEqual(cast);
 }
 expect(current(page).complete).toBe(true);await expect(page.locator('.paired-recap')).toBeVisible();
 await openCharacterPicker(page);
 await page.locator(`[data-character="${current(page).role}-2"]`).click();
 expect(current(page).complete).toBe(true);expect(current(page).cast[current(page).role]).toBe(current(page).role+'-2');
 await page.locator('[data-action="paired-character-close"]').click();
 await page.locator('[data-action="paired-revisit"]').first().click();await expect(page.locator('.paired-game')).toBeVisible();
 expect(current(page).cast[current(page).role]).toBe(current(page).role+'-2');expect(errors).toEqual([]);
});

test('Harjit is available only as a Garda and stays in uniform through quick start, role changes and reload',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('garda/?lang=en#encounters/garda');
 await page.locator('[data-action="paired-setup-characters"]').click();
 const choice=page.locator('[data-character="garda-10"]');
 await expect(choice).toHaveAccessibleName('Choose character: Garda Harjit');
 await choice.press('Enter');
 await expect(choice).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-action="paired-setup-done"]').click();
 await page.reload();
 await expect(page.locator('.setup-character strong')).toHaveText('Garda Harjit');
 await page.keyboard.press('Escape');
 const start=page.locator('[data-action="paired-quick-start"]');
 await expect(start).toHaveAttribute('data-id','garda-search');
 await start.click();
 const scene=page.locator('.paired-scene-lead>.encounter-scene');
 const garda=scene.locator('[data-scene-character="garda-10"]');
 await expect(garda).toHaveCount(1);
 await expect(page.locator('.turn-avatar')).toHaveAccessibleName('Your avatar · Garda Harjit · Garda');
 await page.locator('[data-action="paired-answer"]').first().click();
 await expect(page.locator('#feedback')).toBeVisible();
 const answered=current(page);
 expect(answered.id).toBe('garda-search');
 expect(answered.cast.garda).toBe('garda-10');
 const switchRole=page.locator('.flow-role-bar + [data-action="paired-switch"]');
 await switchRole.click();
 await expect(page.locator('.turn-avatar')).toHaveAttribute('data-character-id',answered.cast.public);
 await openCharacterPicker(page,'public');
 await expect(page.locator('#character-picker .character-option')).toHaveCount(rosterSize.public);
 await expect(page.locator('#character-picker')).not.toContainText('Harjit');
 await expect(page.locator('#character-picker [data-character="public-11"]')).toHaveCount(0);
 const replacement=answered.cast.public==='public-1'?'public-2':'public-1';
 await page.locator(`#character-picker [data-character="${replacement}"]`).click();
 await page.locator('[data-action="paired-character-close"]').click();
 await switchRole.click();
 await expect(page.locator('#feedback')).toBeVisible();
 const saved={...answered,cast:{public:replacement,garda:'garda-10'}};
 expect(current(page)).toEqual(saved);
 await page.reload();
 await expect(page.locator('#feedback')).toBeVisible();
 expect(current(page)).toEqual(saved);
 await expect(garda).toHaveCount(1);
 await expect(scene.locator('[data-scene-label-role="garda"]')).toContainText('Garda Harjit');
});

test('restricted situations ask for a temporary Garda before play and leave the preference intact',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('garda/?lang=en#encounters/garda');
 await page.locator('[data-action="paired-setup-characters"]').click();
 await page.locator('[data-character="garda-5"]').click();
 await page.locator('[data-action="paired-setup-done"]').click();
 const dialog=page.locator('#situation-garda-picker');
 for(const [id,topic,choices,reason] of [
  ['garda-street','street',['garda-2','garda-3','garda-8'],'Your chosen Garda is unavailable'],
  ['garda-supervision','fairness',['garda-1','garda-6','garda-9'],'requires a supervising sergeant']
 ]){
  await page.goto('garda/?lang=en#encounters/garda/'+topic);
  const start=page.locator(`[data-action="paired-start"][data-id="${id}"]`);
  await start.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(reason);
  await expect(page.locator('.paired-game')).toHaveCount(0);
  expect(await dialog.locator('[data-character]').evaluateAll(items=>items.map(item=>item.dataset.character))).toEqual(choices);
  await page.keyboard.press('Escape');
  await expect(start).toBeFocused();
  await start.click();
  await dialog.locator(`[data-character="${choices[1]}"]`).click();
  await expect(page.locator('.paired-scene-lead [data-scene-role="garda"]')).toHaveAttribute('data-scene-character',choices[1]);
  await expect(page.locator('.turn-avatar')).toHaveAttribute('data-character-id',choices[1]);
  expect(current(page).id).toBe(id);
  expect(current(page).cast.garda).toBe(choices[1]);
 }
 await page.goto('garda/?lang=en');
 await page.locator('.poster-hero [data-action="paired-quick-start"]').click();
 await expect(page.locator('.paired-scene-lead [data-scene-role="garda"]')).toHaveAttribute('data-scene-character','garda-5');
});

test('a fresh practice uses the chosen Garda in its preview and scene even after earlier practice',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const id of ['garda-5','garda-10']){
  await page.goto('garda/?lang=en#encounters/garda');
  await page.locator('[data-action="paired-setup-characters"]').click();
  await page.locator(`[data-character="${id}"]`).click();
  await page.locator('[data-action="paired-setup-done"]').click();
  await page.goto('garda/?lang=en#practice/garda/search');
  const card=page.locator('article.scenario').filter({has:page.locator('[data-action="start"][data-id="search"]')});
  await expect(card.locator('[data-scene-role="garda"]')).toHaveAttribute('data-scene-character',id);
  await card.locator('[data-action="start"]').click();
  await expect(page.locator('.legacy-illustration [data-scene-role="garda"]')).toHaveAttribute('data-scene-character',id);
  await expect(page.locator('.cast-character.is-you')).toHaveAttribute('data-character-id',id);
 }
});
