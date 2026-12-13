import {openNavigation} from './navigation.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

await Promise.all(['ar','fr','zh-Hans'].map(loadLanguage));
const variants=[
 {language:'en',width:1280,large:false},
 {language:'en',width:320,large:false},
 {language:'ar',width:320,large:true},
 {language:'zh-Hans',width:320,large:true},
 {language:'ar',width:390,large:true},
 {language:'fr',width:390,large:true}
];

for(const path of ['./','garda/'])for(const {language,width,large} of variants){
 test(`${path} About learning section: ${language}, ${width}px${large?', enlarged reading':''}`,async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width,height:900});
  await page.goto(path+'?lang='+language+'#about');
  const section=page.locator('.learning-section');
  await expect(section.locator('#learning-heading')).toHaveText(translateText('Learning through choices',language));
  await expect(section.locator('.learning-intro > p')).toHaveText(translateText('Make a choice, read the explanation and reconsider your response. Compare perspectives while recognising their different powers and responsibilities.',language));
  await expect(page.locator('.about-redesign .learning-context,.about-redesign .learning-safeguards')).toHaveCount(0);
  await expect(section.locator('.learning-goal')).toHaveCount(4);
  await expect(page.locator('.guide-thumbnail')).toHaveAccessibleName(
   translateText('Open the full PDF',language)+' '+translateText('First-time user guide',language));
  const research=page.locator('.about-resource-section');
  const disclosure=research.locator('.learning-disclosure');
  const trigger=disclosure.locator(':scope > summary');
  const panels=disclosure.locator('.learning-panel');
  await expect(trigger).toHaveText(translateText('Methodology, outcomes and evaluation',language));
  await expect(disclosure).not.toHaveAttribute('open','');
  await expect(panels).toHaveCount(5);
  await expect(panels.first()).not.toBeVisible();
  await trigger.focus();await page.keyboard.press('Enter');
  await expect(disclosure).toHaveAttribute('open','');
  await expect(panels.first()).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Space');
  await expect(disclosure).not.toHaveAttribute('open','');
  await expect(panels.first()).not.toBeVisible();
  await page.keyboard.press('Enter');
  const first=panels.first().locator('summary');
  await first.focus();await page.keyboard.press('Enter');
  await expect(panels.first()).toHaveAttribute('open','');
  await expect(first).toBeFocused();
  await page.keyboard.press('Space');
  await expect(panels.first()).not.toHaveAttribute('open','');
  for(const summary of await panels.locator('summary').all())await summary.click();
  await expect(disclosure.locator('.learning-panel[open]')).toHaveCount(5);
  await trigger.click();await expect(disclosure).not.toHaveAttribute('open','');
  await trigger.click();await expect(disclosure).toHaveAttribute('open','');
  await expect(disclosure.locator('.learning-panel[open]')).toHaveCount(5);
  if(large){
   await openNavigation(page);await page.locator('#language-settings-trigger').click();
   await page.locator('#reading-size').selectOption('150');
   await page.locator('#reading-contrast').selectOption('high');
   await page.locator('[name="spacing"]').check();
   await page.locator('[name="motion"]').check();
   await page.locator('#reading-form [type="submit"]').click();
   await expect(page.locator('#reading-dialog')).not.toBeVisible();
   await expect(disclosure).toHaveAttribute('open','');
   await expect(disclosure.locator('.learning-panel[open]')).toHaveCount(5);
  }
  await expect(research.locator('.learning-examples article')).toHaveCount(6);
  await expect(research.locator('.learning-stages>li')).toHaveCount(6);
  await expect(research.locator('.learning-outcomes>li')).toHaveCount(8);
  await expect(research.locator('.learning-references>li')).toHaveCount(8);
  expect(new URL(page.url()).hash).toBe('#about');
  const layout=await page.evaluate(()=>({
   width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,
   clipped:[...document.querySelectorAll('.learning-section :is(p,h2,h3,summary,li,dd),.about-first-guide :is(p,h2,h3,summary,li,dd),.about-resource-section :is(p,h2,h3,summary,li,dd)')]
    .filter(element=>element.getClientRects().length&&element.scrollWidth>element.clientWidth+2)
    .map(element=>element.textContent.slice(0,80)),
   targets:[...document.querySelectorAll('.learning-disclosure>summary,.learning-panel>summary')].map(element=>element.getBoundingClientRect().height)
  }));
  expect(layout.scroll).toBeLessThanOrEqual(layout.width+2);
  expect(layout.clipped).toEqual([]);
  expect(layout.targets.every(height=>height>=44)).toBe(true);
  if(language==='ar'){
   await expect(page.locator('#main')).toHaveAttribute('dir','rtl');
   await expect(research.locator('.learning-references [data-no-translate]').first()).toHaveCSS('direction','ltr');
  }
  expect(errors).toEqual([]);
 });
}
