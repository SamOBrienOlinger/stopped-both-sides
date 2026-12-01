import {test,expect} from '@playwright/test';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

const sections=['about-purpose','learning-section','about-partnership','about-resource-section','about-creator','privacy-disclosure'];
const routes=[['purpose','game-title'],['learning','learning-heading'],['collaboration','partnership-heading'],['research','about-resource-heading'],['creator','about-creator-heading'],['privacy','about-review-heading']];

for(const path of ['./','garda/']){
 test(path+' About has six sections, independent disclosures and persistent keyboard navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(path+'?lang=en#about');
  const top=page.locator('.about-redesign > section, .about-redesign > details');
  expect(await top.evaluateAll((elements,names)=>elements.map(element=>names.find(name=>element.classList.contains(name))),sections)).toEqual(sections);
  await expect(page.locator('.about-opening .about-overview p')).toHaveCount(2);
  await expect(page.locator('.about-purpose .about-catalogue')).toBeVisible();
  await expect(page.locator('.learning-section .learning-goal')).toHaveCount(4);
  await expect(page.locator('.learning-section .first-time-guide')).toBeVisible();
  await expect(page.locator('.about-section-nav a')).toHaveCount(6);
  // Firefox reports no client box for an inline heading inside summary.
  // Keep the native disclosure's heading bounded at every reading size.
  expect(await page.locator('#about-review-heading').evaluate(heading=>heading.clientWidth>0&&heading.scrollWidth<=heading.clientWidth+2)).toBe(true);
  await page.getByRole('link',{name:'Work with us',exact:true}).press('Enter');
  await expect(page).toHaveURL(/#about\/collaboration$/);
  await expect(page.locator('#partnership-heading')).toBeFocused();
  await expect(page.locator('#partnership-heading')).toBeInViewport();
  await expect(page.locator('.about-contribution-options article')).toHaveCount(4);
  await expect(page.locator('.about-contribution-options')).toContainText('leading or jointly developing funding applications');
  await expect(page.locator('.about-funding-deliverables,.contribution-status,#contribution-help,.learning-cycle,.about-using,.about-current')).toHaveCount(0);

  const disclosures=page.locator('.about-partnership-disclosures > details');
  await expect(disclosures).toHaveCount(3);
  for(const panel of await disclosures.all()){
   await expect(panel).not.toHaveAttribute('open','');
   const summary=panel.locator(':scope > summary');
   await summary.focus();await page.keyboard.press('Enter');
   await expect(panel).toHaveAttribute('open','');
   await expect(summary).toBeFocused();
  }
  await expect(page.locator('.partnership-funding-list')).toBeVisible();
  await expect(page.locator('.contribution-organisations')).toBeVisible();
  for(const [slug,id] of routes){
   await page.locator('.about-section-nav a[href="#about/'+slug+'"]').click();
   await expect(page.locator('#'+id)).toBeFocused();
   await expect(page.locator('#'+id)).toBeInViewport();
   await expect(page.locator('.about-section-nav a[href="#about/'+slug+'"]')).toHaveAttribute('aria-current','location');
   await expect(page.locator('.about-partnership-disclosures > details[open]')).toHaveCount(3);
  }
  for(const [slug,id] of routes){
   await page.goto(path+'?lang=en#about/'+slug);
   await expect(page.locator('#'+id)).toBeInViewport();
  }
 });

 test(path+' visible content fits enlarged Arabic and French layouts',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const language of ['ar','fr']){
   await loadLanguage(language);
   await page.goto(path+'?lang='+language+'#about/collaboration');
   await expect(page.locator('#partnership-heading')).toHaveText(translateText('Collaboration & funding',language));
   await page.evaluate(()=>{
    document.documentElement.style.setProperty('--reading-size','200%');
    document.documentElement.classList.add('reading-spacious','contrast-high');
   });
   for(const width of [280,320,768,1366]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
    await expect.poll(()=>page.locator('.about-purpose-actions a,.about-section-nav a,.about-contribution-options article,.about-partnership-disclosures > details > summary').evaluateAll(elements=>elements.every(element=>{
     const box=element.getBoundingClientRect();return box.left>=-1&&box.right<=document.documentElement.clientWidth+1&&element.scrollWidth<=element.clientWidth+2;
    }))).toBe(true);
   }
  }
 });
}
