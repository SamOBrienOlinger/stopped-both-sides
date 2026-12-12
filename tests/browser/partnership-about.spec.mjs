import {test,expect} from './live-request-fixture.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

for(const path of ['./','garda/'])for(const language of ['en','ar','ga','zh-Hans']){
 test(`About partnership invitation: ${path} ${language}`,async({page})=>{
  await loadLanguage(language);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:320,height:844});
  await page.goto(path+'?lang='+language+'#about');
  const overview=page.locator('.partnership-overview');
  await expect(overview.getByRole('heading',{name:translateText('Collaboration & funding',language)})).toBeVisible();
  const contact=page.locator('.about-contact-menu'),toggle=contact.locator(':scope > summary');
  const email=contact.locator('.about-contact-email'),linkedin=contact.locator('.about-contact-linkedin');
  await expect(toggle).toHaveText(translateText('Discuss partnership or funding',language));
  await expect(contact).not.toHaveAttribute('open','');
  await expect(email).toBeHidden();
  await expect(linkedin).toBeHidden();
  await toggle.press('Enter');
  await expect(contact).toHaveAttribute('open','');
  await expect(email).toBeVisible();
  await expect(linkedin).toBeVisible();
  await expect(contact.locator('.about-contact-links a')).toHaveCount(2);
  await expect(email).toHaveText(translateText('Send me an email',language));
  await expect(email).toHaveAttribute('href','mailto:samobrienolinger@gmail.com');
  await expect(linkedin).toHaveAccessibleName(translateText('Find me on LinkedIn',language));
  await expect(linkedin).toHaveAttribute('href','https://www.linkedin.com/in/sam-o-brien-olinger-b658283a/');
  for(const link of [email,linkedin])await expect(link).not.toHaveAttribute('target','_blank');
  await email.focus();
  await page.keyboard.press('Escape');
  await expect(contact).not.toHaveAttribute('open','');
  await expect(toggle).toBeFocused();
  await expect(email).toBeHidden();
  await expect(linkedin).toBeHidden();
  await toggle.press('Space');
  await expect(contact).toHaveAttribute('open','');
  await expect(email).toBeVisible();
  const pilot=page.locator('.pilot-disclosure'),funding=page.locator('.funding-disclosure'),partners=page.locator('.contributors-disclosure');
  for(const panel of [pilot,funding,partners])await expect(panel).not.toHaveAttribute('open','');
  await pilot.locator(':scope > summary').click();
  await expect(contact).not.toHaveAttribute('open','');
  await expect(pilot.locator('.partnership-deliverables')).toBeVisible();
  await expect(funding).not.toHaveAttribute('open','');
  await expect(partners).not.toHaveAttribute('open','');
  await funding.locator(':scope > summary').click();
  await partners.locator(':scope > summary').click();
  await expect(funding.locator('.partnership-detail > p')).toContainText('not confirmed funding');
  await expect(partners.locator('.contribution-organisations > li')).toHaveCount(9);
  await expect(page.locator('.about-contribution-options article')).toHaveCount(4);
  await expect(page.locator('.about-resource-section .partnership-evidence')).not.toHaveAttribute('open','');
  await page.locator('.partnership-evidence > summary').click();
  await expect(page.locator('.partnership-evidence .partnership-sources a')).toHaveCount(2);
  await toggle.press('Enter');
  await email.focus();
  await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
  const links=page.locator('.about-contact-links a,.partnership-funding-list a,.partnership-evidence .partnership-sources a');
  await expect(links).toHaveCount(8);
  for(const width of [280,320,1366]){
   await page.setViewportSize({width,height:900});
   await expect(email).toBeVisible();
   await expect(linkedin).toBeVisible();
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
   await expect.poll(()=>links.evaluateAll(elements=>elements.every(link=>{
    const box=link.getBoundingClientRect();
    return link.clientWidth>0&&link.scrollWidth<=link.clientWidth+2&&box.height>=44&&
     box.left>=-1&&box.right<=document.documentElement.clientWidth+1;
   })),{message:'all eight contact, research and funding links have unclipped, usable link boxes at '+width+'px'}).toBe(true);
  }
  expect(errors).toEqual([]);
 });
}
