import {test,expect} from '@playwright/test';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';
const order=['.about-opening','.about-purpose-actions','.about-section-nav','.about-current','.learning-section','.about-partnership','.about-using','.about-resource-section','.about-creator','.privacy-disclosure'];
for(const path of ['./','garda/']){
 test(path+' About presents an accessible partnership invitation and section navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(path+'?lang=en#about');
  await expect(page.locator('.about-section-nav')).toBeVisible();
  expect(await page.locator('.about-redesign').evaluate((root,selectors)=>selectors.map(selector=>[...root.children].indexOf(root.querySelector(selector))),order)).toEqual(expect.arrayContaining(order.map((_,i)=>expect.any(Number))));
  const indexes=await page.locator('.about-redesign').evaluate((root,selectors)=>selectors.map(selector=>[...root.children].indexOf(root.querySelector(selector))),order);
  expect(indexes.every((n,i)=>n>=0&&(!i||n>indexes[i-1]))).toBe(true);
  await expect(page.locator('.about-purpose-actions a[href="#play"]')).toHaveText('Explore the resource');
  await page.getByRole('link',{name:'Work with us',exact:true}).press('Enter');
  await expect(page).toHaveURL(/#about\/collaboration$/);
  await expect(page.locator('#partnership-heading')).toBeFocused();
  await expect(page.locator('#partnership-heading')).toBeInViewport();
  await expect(page.locator('.about-contribution-options article')).toHaveCount(4);
  await expect(page.locator('.about-funding-deliverables li')).toHaveCount(8);
  await expect(page.locator('.about-funding')).toContainText('leading or jointly developing funding applications');
  await expect(page.locator('.input-disclosure')).not.toHaveAttribute('open','');
  await page.locator('.input-disclosure>summary').click();
  await expect(page.locator('#partnership-funding')).toBeVisible();
  await page.locator('.about-section-nav a[href="#about/learning"]').click();
  await expect(page.locator('#learning-heading')).toBeFocused();
  await expect(page.locator('.input-disclosure')).toHaveAttribute('open','');
  await page.locator('.about-section-nav a[href="#about/creator"]').click();
  await expect(page.locator('#about-creator-heading')).toBeFocused();
  await page.goto(path+'?lang=en#about/collaboration');
  await expect(page.locator('#partnership-heading')).toBeInViewport();
  await expect(page.locator('.about-section-nav a[href="#about/collaboration"]')).toHaveAttribute('aria-current','location');
 });
 test(path+' visible collaboration content fits enlarged Arabic and French layouts',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const language of ['ar','fr']){
   await loadLanguage(language);
   await page.goto(path+'?lang='+language+'#about/collaboration');
   await expect(page.locator('#partnership-heading')).toHaveText(translateText('Collaboration & funding',language));
   await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
   for(const width of [280,320,768,1366]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
    await expect.poll(()=>page.locator('.about-purpose-actions a,.about-section-nav a,.about-funding-deliverables li').evaluateAll(elements=>elements.every(e=>{
     const rect=e.getBoundingClientRect();return rect.left>=-1&&rect.right<=document.documentElement.clientWidth+1&&e.scrollWidth<=e.clientWidth+2;
    }))).toBe(true);
   }
  }
 });
}
