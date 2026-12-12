import {test,expect} from './live-request-fixture.mjs';
import {decodeState} from '../../encounters/engine.mjs';
import {pathways} from '../../learning/pathways-data.mjs?v=civic-redesign-20261129-1';
import {openNavigation,expectSettingsFocusReturn} from './navigation.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

const ready=async page=>{
 await expect(page.locator('#loading')).toHaveCount(0);
 await expect(page.locator('main')).not.toContainText('The resource could not load.');
};
const state=page=>decodeState(new URL(page.url()).hash.slice(11));
const records=page=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([key])=>/progress|preferences|characters/.test(key))));

for(const siteRole of ['public','garda']){
 const base=siteRole==='garda'?'garda/':'';
 test(`${siteRole}: compact learning resources keep a visible hint and open by keyboard`,async({page})=>{
  await page.setViewportSize({width:390,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const language of ['en','fr','ar']){
   await loadLanguage(language);
   await page.goto(`${base}?lang=${language}#play`);await ready(page);
   const disclosure=page.locator('details.home-learning-resources'),summary=disclosure.locator(':scope > summary');
   await expect(disclosure).not.toHaveAttribute('open','');
   await expect(summary.locator('#home-learning-title')).toHaveText(translateText('Learning resources',language));
   const hint=summary.locator('.home-learning-hint');
   await expect(hint).toHaveText(translateText('Pathways, evidence and key terms',language));
   await expect(hint).toBeVisible();
   if(language!=='en')for(const label of ['Learning resources','Pathways, evidence and key terms'])expect(translateText(label,language)).not.toBe(label);
   if(language==='en'){
    expect(await disclosure.evaluate(element=>element.getBoundingClientRect().height)).toBeLessThan(120);
    expect(await disclosure.evaluate(element=>{const style=getComputedStyle(element);return parseFloat(style.marginBlockStart)+parseFloat(style.marginBlockEnd);})).toBeLessThanOrEqual(24);
   }
   await page.setViewportSize({width:320,height:900});
   await expect(disclosure.locator('.home-learning-links a:visible')).toHaveCount(0);
   await summary.focus();await page.keyboard.press('Enter');
   await expect(disclosure).toHaveAttribute('open','');await expect(summary).toBeFocused();
   const links=disclosure.locator('.home-learning-links a');
   await expect(links).toHaveCount(3);
   expect(await links.evaluateAll(elements=>elements.map(link=>link.getAttribute('href')))).toEqual(['#pathways','#research','#terms']);
   await expect(links.first()).toBeVisible();
   await page.evaluate(()=>{document.documentElement.style.setProperty('--reading-size','200%');document.documentElement.classList.add('reading-spacious','contrast-high');});
   expect(await disclosure.evaluate(element=>{
    const root=document.documentElement,elements=[element,element.querySelector('summary'),element.querySelector('.home-learning-hint'),...element.querySelectorAll('.home-learning-links a')];
    return root.scrollWidth<=root.clientWidth+2&&elements.every(node=>{
     const bounds=node.getBoundingClientRect();return bounds.left>=-1&&bounds.right<=root.clientWidth+1&&node.scrollWidth<=node.clientWidth+2;
    });
   })).toBe(true);
   await summary.press('Space');await expect(disclosure).not.toHaveAttribute('open','');await expect(summary).toBeFocused();
   await expect(hint).toBeVisible();
   await expect(links.first()).toBeHidden();
  }
  for(const route of ['pathways','research','terms']){
   await page.goto(`${base}?lang=en#play`);await ready(page);
   await page.locator('.home-learning-resources > summary').press('Enter');
   await page.locator('.home-learning-links a[href="#'+route+'"]').press('Enter');
   await expect(page).toHaveURL(new RegExp('#'+route+'$'));await ready(page);
   await expect(page.locator('.learning-page h1')).toBeFocused();
  }
 });

 test(`${siteRole}: pathways resume an existing decision and preserve their return route`,async({page})=>{
  await page.setViewportSize({width:390,height:844});
  for(const pathway of pathways){
   await page.goto(`${base}?lang=en#pathways/${pathway.id}/${siteRole}`);await ready(page);
   await expect(page.locator('.pathway-steps > li')).toHaveCount(4);
   await page.locator('.pathway-introduction [data-action="paired-pathway-start"]').click();
   await expect(page.locator('#choice-title')).toBeVisible();
   expect(state(page).id).toBe(pathway.encounters[0]);
   const choice=page.locator('[data-action="paired-answer"]').first();
   if(await choice.isEnabled())await choice.click();
   await expect(page.locator('#feedback')).toBeVisible();
   const answered=state(page);
   await page.reload();await ready(page);
   await page.getByRole('link',{name:'Back to your pathway',exact:true}).click();
   await expect(page).toHaveURL(new RegExp(`#pathways/${pathway.id}/${siteRole}$`));
   await page.locator('.pathway-steps [data-action="paired-pathway-start"]').first().click();
   await expect(page.locator('#feedback')).toBeVisible();
   expect(state(page).answers).toEqual(answered.answers);
   expect(state(page).nodeId).toBe(answered.nodeId);
  }
 });

 test(`${siteRole}: evidence controls work by keyboard without changing learning records`,async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${base}?lang=en#pathways/rights/public`);await ready(page);
  await page.locator('.pathway-introduction [data-action="paired-pathway-start"]').click();
  await page.locator('[data-action="paired-answer"]').first().click();
  const before=await records(page);
  await page.goto(`${base}?lang=en#research`);await ready(page);
  await expect(page.locator('[data-result="0-rate"]')).toHaveText('20%');
  await expect(page.locator('[data-result="1-rate"]')).toHaveText('20%');
  await page.locator('#figure-0-finds').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-result="0-finds"]')).toHaveText('13');
  await expect(page.locator('[data-rate-conclusion]')).toHaveText('The find rates are different.');
  await page.locator('#figure-0-searches').focus();await page.keyboard.press('Home');
  await expect(page.locator('[data-result="0-searches"]')).toHaveText('1');
  await expect(page.locator('[data-result="0-finds"]')).toHaveText('1');
  await page.getByRole('button',{name:'Reset example',exact:true}).click();
  await expect(page.locator('[data-result="0-rate"]')).toHaveText('20%');
  await expect(page.locator('[data-rate-announcement]')).toContainText('12 / 60');
  expect(await records(page)).toEqual(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });

 test(`${siteRole}: reading changes preserve the fictional example and learning answers`,async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${base}?lang=en#research`);await ready(page);
  await page.locator('#figure-0-finds').focus();await page.keyboard.press('ArrowRight');
  for(const [language,size] of [['en','150'],['ar','100']]){
   await openNavigation(page);await page.locator('#language-settings-trigger').click();
   await page.locator('#reading-language').selectOption(language);
   await page.locator('#reading-size').selectOption(size);
   await page.locator('#reading-form [type="submit"]').click();
   await expect(page.locator('#reading-dialog')).not.toBeVisible();
   await expectSettingsFocusReturn(page);
   await expect(page.locator('#figure-0-finds')).toHaveValue('13');
   await expect(page.locator('[data-result="0-finds"]')).toHaveText('13');
   const bar=await page.locator('[data-rate-bar="0"]').evaluate(element=>({bar:element.getBoundingClientRect().width,track:element.parentElement.getBoundingClientRect().width}));
   expect(bar.bar/bar.track).toBeCloseTo(13/60,2);
  }
 });

 test(`${siteRole}: About privacy link preserves a language chosen through the URL`,async({page})=>{
  await page.goto(`${base}?lang=ar#about`);await ready(page);
  const disclosure=page.locator('.privacy-disclosure');
  await disclosure.locator('summary').click();
  const link=disclosure.locator('[data-privacy-link]');
  await expect(link).toHaveAttribute('href',/lang=ar/);
  await link.click();
  await expect(page.locator('html')).toHaveAttribute('lang','ar');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await expect(page.locator('html')).toHaveAttribute('data-perspective',siteRole);
 });

 test(`${siteRole}: new pages retain language, direction and keyboard-sized controls`,async({page})=>{
  await page.setViewportSize({width:360,height:800});
  for(const language of ['en','ga','pt','ar','pl','ro','fr','es','zh-Hans']){
   await page.goto(`${base}?lang=${language}#research`);await ready(page);
   await expect(page.locator('html')).toHaveAttribute('lang',new RegExp('^'+(language==='en'?'en':language)+'(?:-|$)'));
   await expect(page.locator('html')).toHaveAttribute('dir',language==='ar'?'rtl':'ltr');
   await expect(page.locator('[data-figure-input]')).toHaveCount(4);
   await page.locator('#figure-1-finds').focus();await page.keyboard.press('End');
   await expect(page.locator('[data-result="1-finds"]')).toHaveText('15');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const sizes=await page.locator('[data-figure-input]').evaluateAll(inputs=>inputs.map(input=>input.getBoundingClientRect().height));
   expect(sizes.every(height=>height>=44)).toBe(true);
  }
 });
}
