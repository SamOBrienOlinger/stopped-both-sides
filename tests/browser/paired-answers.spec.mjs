import {test,expect} from './live-request-fixture.mjs';
import {answer,continueEncounter,decodeState,otherRole} from '../../encounters/engine.mjs';
import {languages} from '../../locales/languages.mjs';
import {loadLanguage,translateText} from '../../locales/active-language.mjs';

const read=page=>decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);
const action=(page,key)=>page.locator('[data-action="paired-'+key+'"]');
const card=(page,role)=>page.locator('.decision-comparison-role[data-role-tone="'+role+'"]');
const normal=value=>value.replace(/\s+/g,' ').trim();
const text=async locator=>normal((await locator.allTextContents()).join(' '));

test.use({hasTouch:true});
for(const entry of ['./','garda/'])for(const first of ['public','garda']){
 test(entry+' compare, edit, restore and finish starting as '+first,async({page})=>{
  const mobile=entry==='garda/';
  await page.setViewportSize(mobile?{width:412,height:915}:{width:1366,height:768});
  await page.emulateMedia({reducedMotion:mobile?'reduce':'no-preference'});
  const activate=el=>mobile?el.tap():el.press('Enter');
  await page.goto(entry+'?lang=en');
  await activate(page.locator('.hero-start button[data-role="'+first+'"]'));
  await expect(page.locator('#scene-title')).toBeFocused();
  const original=read(page),second=otherRole(first);
  expect(original.role).toBe(first);
  expect(original.id).toBe(first+'-street');
  const facts=await text(page.locator('.decision-context .story-text'));
  const recorded={};
  for(const role of [first,second]){
   const choices=action(page,'answer');
   recorded[role]={question:await text(page.locator('#choice-title')),response:await text(choices.nth(1).locator(':scope>span:last-child'))};
   await activate(choices.nth(1));
   await expect(page.locator('#feedback')).toBeFocused();
   const primary=page.locator('.flow-feedback-actions>.primary:not(.secondary)');
   await expect(primary).toHaveAttribute('data-action',role===first?'paired-guide-switch':'paired-compare');
   await expect(action(page,'next')).toBeEnabled();
   if(role===first){
    await activate(primary);
    await expect(page.locator('#choice-title')).toBeFocused();
    expect(read(page).role).toBe(second);
   }
  }
  const both=read(page);
  await expect(action(page,'compare')).toHaveText('Compare both answers');
  await activate(action(page,'compare'));
  await expect(page.locator('.decision-comparison>summary')).toBeFocused();
  expect(await text(page.locator('.comparison-context'))).toBe(facts);
  for(const side of [first,second]){
   await expect(card(page,side).locator('.comparison-prompt')).toHaveText(recorded[side].question);
   await expect(card(page,side).locator('.comparison-answer p')).toHaveText(recorded[side].response);
   const contrast=page.locator('.comparison-difference [data-role-tone="'+side+'"]');
   await expect(contrast.locator('.comparison-principle')).toBeVisible();
   await activate(contrast.locator('summary'));
   await expect(contrast.locator('a').first()).toHaveAttribute('href',/^https?:/);
  }
  expect(read(page)).toEqual(both);
  await activate(card(page,first).locator('.comparison-edit'));
  await expect(page.locator('#choice-title')).toBeFocused();
  expect(read(page)).toEqual({...both,role:first,answers:{...both.answers,[first]:null}});
  const replacement=action(page,'answer').first();
  const revised=await text(replacement.locator(':scope>span:last-child'));
  await activate(replacement);
  await expect(page.locator('#feedback')).toBeFocused();
  const edited=read(page);
  expect(edited.answers).toEqual({[first]:0,[second]:1});
  await page.reload();
  await expect(page.locator('#feedback')).toBeVisible();
  expect(read(page)).toEqual(edited);
  if(mobile){
   // Reload holds the viewport at the start until the first trusted gesture.
   // Use the visible shortcut before tapping a control lower down the page.
   const jump=page.locator('[data-decision-jump]');
   await expect(jump).toBeInViewport();
   await jump.tap();
   await expect(page.locator('#choice-title')).toBeFocused();
  }
  await activate(action(page,'compare'));
  await expect(card(page,first).locator('.comparison-answer p')).toHaveText(revised);
  await expect(card(page,second).locator('.comparison-answer p')).toHaveText(recorded[second].response);
  await activate(action(page,'comparison-next'));
  let expected=continueEncounter(edited);
  while(!expected.complete){
   await expect.poll(()=>read(page)).toEqual(expected);
   // The URL changes before hashchange replaces the previous disabled answers.
   // Keyboard activation must target an enabled choice in the new scene.
   await expect(page.locator('#scene-title')).toBeFocused();
   const nextChoice=action(page,'answer').first();
   await expect(nextChoice).toBeEnabled();
   await activate(nextChoice);
   const answered=answer(expected,0);
   await expect(page.locator('#feedback')).toBeFocused();
   expect(read(page)).toEqual(answered);
   await expect(action(page,'guide-switch')).toBeVisible();
   await activate(action(page,'next'));
   expected=continueEncounter(answered);
  }
  await expect(page.getByRole('heading',{name:'One situation. What did each side reveal?',level:1})).toBeVisible();
  expect(read(page)).toEqual(expected);
 });
}

for(const {id,tag,dir} of languages){
 test(id+' shows both localised decisions on a narrow phone at 200% text',async({page})=>{
  await loadLanguage(id);
  const t=value=>translateText(value,id);
  await page.setViewportSize({width:320,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./?lang='+id);
  await expect(page.locator('html')).toHaveAttribute('lang',tag);
  await expect(page.locator('html')).toHaveAttribute('dir',dir);
  await expect(page.locator('.hero-start button[data-role="public"]')).toHaveAccessibleName(t('Start as a member of the public'));
  await page.locator('.poster-first-step').tap();
  await expect(page.locator('.jump-cue')).toHaveText(t('Go to the choices'));
  await page.evaluate(()=>{
   document.documentElement.style.setProperty('--reading-size','200%');
   document.documentElement.classList.add('contrast-high');
  });
  await expect(page.locator('html')).toHaveCSS('font-size','32px');
  for(const role of ['public','garda']){
   const label=page.locator('[data-scene-label-role="'+role+'"]');
   const name=await text(label.locator('strong'));
   const caption=await text(label.locator('.scene-character-role'));
   await expect(label).toHaveAccessibleName(name+' '+caption);
   await expect(label).toHaveAccessibleDescription(t('Character information'));
   await expect(page.locator('.turn-avatar')).toHaveAttribute('data-role',role);
   await expect(page.locator('#decision-role')).toContainText(t(role==='public'?'Public perspective':'Garda perspective'));
   await action(page,'answer').first().press('Enter');
   if(role==='public')await action(page,'guide-switch').press('Enter');
  }
  await expect(action(page,'compare')).toHaveText(t('Compare both answers'));
  await action(page,'compare').press('Enter');
  await expect(page.locator('.comparison-shared')).toHaveText(t('What stays the same?'));
  await expect(page.locator('#difference-heading')).toHaveText(t('What changes with the role?'));
  await expect(page.locator('.comparison-answer.is-answered')).toHaveCount(2);
  const first=await card(page,'public').boundingBox(),second=await card(page,'garda').boundingBox();
  expect(first.y+first.height).toBeLessThanOrEqual(second.y);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
 });
}
