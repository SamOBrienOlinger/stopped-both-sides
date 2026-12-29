import {rosterSize,dedicatedPortraits} from '../character-fixture.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {decodeState} from '../../encounters/engine.mjs?v=site-repairs-20261125';
import {openNavigation} from './navigation.mjs';

const sceneSelector='.paired-scene-lead>.encounter-scene';
const current=page=>decodeState(new URL(page.url()).hash.slice(11).split('~')[0]);

async function fits(page){
 await expect.poll(()=>page.evaluate(()=>{
  const root=document.documentElement;
  const clipped=[...document.querySelectorAll('.character-option,.setup-character,.cast-character,.scene-character-label,.scene-profile-info')]
   .filter(element=>element.getClientRects().length&&element.scrollWidth>element.clientWidth+2)
   .map(element=>element.className);
  return {pageFits:root.scrollWidth<=root.clientWidth+2,clipped};
 })).toEqual({pageFits:true,clipped:[]});
}

async function checkPortrait(image,file){
 await expect.poll(()=>image.evaluate(node=>new URL(node.src).pathname.split('/').slice(-3).join('/'))).toBe('assets/characters/'+file);
 await expect.poll(()=>image.evaluate(node=>node.complete&&node.naturalWidth===1254&&node.naturalHeight===1254)).toBe(true);
}

async function checkScene(page,id){
 const {name,file}=dedicatedPortraits[id];
 const scene=page.locator(sceneSelector),actor=scene.locator(`[data-scene-character="${id}"]`);
 await expect(actor).toHaveCount(1);
 await checkPortrait(actor.locator('img'),file);
 await expect(scene.locator('[data-scene-label-role="public"]')).toContainText(name);
 const card=page.locator('.cast-character[data-cast-role="public"]');
 await expect(card).toHaveAttribute('data-character-id',id);
 await checkPortrait(card.locator('img'),file);
 await fits(page);
}

for(const [id,{name,file}] of Object.entries(dedicatedPortraits))
for(const [path,entrypoint] of [['./','public'],['garda/','Garda']]){
 test(`${entrypoint} entrypoint: ${name} keeps the same artwork and identity through selection, reload, stage and companion transfer`,async({page},info)=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(path+'?lang=en#encounters/public');

  await openNavigation(page);
  await page.locator('.header [data-reading-open]').click();
  await page.locator('#reading-size').selectOption('150');
  await page.locator('#reading-form [type="submit"]').click();
  await expect(page.locator('html')).toHaveCSS('--reading-size','150%');
  await page.locator('[data-action="paired-setup-characters"]').click();
  await expect(page.locator('.character-option')).toHaveCount(rosterSize.public);
  const choice=page.locator(`[data-character="${id}"]`);
  await expect(choice).toHaveAccessibleName('Choose character: '+name);
  await checkPortrait(choice.locator('img'),file);
  await choice.press('Enter');
  await expect(choice).toHaveAttribute('aria-pressed','true');
  await fits(page);
  await info.attach(name.toLowerCase()+'-character-picker-'+entrypoint,{
   body:await choice.screenshot({animations:'disabled'}),contentType:'image/png'
  });

  await page.reload();
  await expect(page.locator('[data-action="paired-setup-characters"]')).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('--reading-size','150%');
  // Release initial reload ownership before scrolling to the selected choice.
  await page.keyboard.press('Escape');
  await page.locator('[data-action="paired-setup-characters"]').click();
  await expect(choice).toHaveAttribute('aria-pressed','true');
  await page.locator('[data-action="paired-setup-done"]').click();
  await expect(page.locator('.setup-character strong')).toHaveText(name);
  await checkPortrait(page.locator('.setup-character img'),file);
  await page.locator('[data-action="paired-quick-start"]').click();
  await expect(page.locator('.paired-game')).toBeVisible();
  const initial=current(page);
  expect(initial.cast.public).toBe(id);
  await checkScene(page,id);
  await expect(page.locator('.turn-avatar')).toHaveAccessibleName('Your avatar · '+name+' · Member of the public');
  await checkPortrait(page.locator('.turn-avatar img'),file);

  const label=page.locator(sceneSelector+' [data-scene-label-role="public"]');
  await label.click();
  const profile=page.locator('#scene-character-dialog');
  await expect(profile).toBeVisible();
  await expect(profile.locator('#scene-character-dialog-name')).toHaveText(name);
  await expect(profile.locator('.scene-profile-role')).toHaveText('Member of the public');
  await checkPortrait(profile.locator('.scene-profile-portrait img'),file);
  await fits(page);
  await page.keyboard.press('Escape');await expect(label).toBeFocused();
  await info.attach(name.toLowerCase()+'-scene-'+entrypoint,{
   body:await page.locator(sceneSelector).screenshot({animations:'disabled'}),contentType:'image/png'
  });

  await page.locator('[data-action="paired-answer"]').first().click();
  await expect(page.locator('#feedback')).toBeVisible();
  await page.locator('[data-action="paired-next"]').click();
  await expect.poll(()=>current(page).history.length).toBe(initial.history.length+1);
  expect(current(page).cast).toEqual(initial.cast);
  await checkScene(page,id);
  const continued=current(page);
  await page.reload();
  await expect(page.locator('.paired-game')).toBeVisible();
  expect(current(page)).toEqual(continued);
  await page.keyboard.press('Escape');
  await page.locator('.flow-role-bar + [data-action="paired-switch"]').click();
  await expect.poll(()=>current(page).role).toBe('garda');
  expect(current(page).cast).toEqual(initial.cast);
  await checkScene(page,id);
  const switched=current(page);

  await openNavigation(page);
  await page.locator('[data-site-switch]').click();
  await expect(page.locator('.content-page h1')).toContainText('sources');
  await page.locator('.session-return a').click();
  await expect(page.locator('.paired-game')).toBeVisible();
  expect(current(page)).toEqual(switched);
  await checkScene(page,id);
  expect(errors).toEqual([]);
 });
}
