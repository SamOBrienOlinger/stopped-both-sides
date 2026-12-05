import {test,expect} from '@playwright/test';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';
import {startEncounter,answer,continueEncounter} from '../../encounters/engine.mjs?v=redesign-20261128';
import {emptyProgress,recordProgress,packProgress,unpackProgress,progressStorageKey} from '../../encounters/progress.mjs?v=civic-redesign-20261129-1';

const sections=['about-purpose','learning-section','about-partnership','about-resource-section','about-creator','privacy-disclosure'];
const routes=[['purpose','game-title'],['learning','learning-heading'],['collaboration','partnership-heading'],['research','about-resource-heading'],['creator','about-creator-heading'],['privacy','about-review-heading']];
function contrast([foreground,background]){
 const linear=channel=>channel<=.04045?channel/12.92:((channel+.055)/1.055)**2.4;
 const luminance=colour=>colour.match(/\d+/g).slice(0,3).map(value=>linear(Number(value)/255))
  .reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
 const values=[luminance(foreground),luminance(background)].sort((a,b)=>b-a);
 return (values[0]+.05)/(values[1]+.05);
}
function resumeAndRecap(role){
 let completed=startEncounter('public-street',role==='public'?'garda':'public');
 for(let step=0;!completed.complete&&step<20;step++)completed=continueEncounter(answer(completed,0));
 expect(completed.complete).toBe(true);
 return packProgress(recordProgress(recordProgress(emptyProgress(),completed),startEncounter('public-street',role)));
}

for(const path of ['./','garda/']){
 test(path+' mobile About keeps shortcuts compact and contact near its invitation',async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   // Each viewport starts a fresh visit; hash-only About jumps preserve panels.
   await page.goto('about:blank');
   await page.goto(path+'?lang=en#about');
   const navigation=page.locator('.about-section-nav');
   await expect(navigation.getByText('On this page',{exact:true})).toBeVisible();
   await expect(navigation.locator('a')).toHaveText(['Purpose','Learning','Collaboration','Research','Creator','Review & privacy']);
   expect(await navigation.evaluate(nav=>{
    const catalogue=document.querySelector('.about-catalogue');
    return !!(nav.compareDocumentPosition(catalogue)&Node.DOCUMENT_POSITION_FOLLOWING);
   })).toBe(true);
   // Six shortcuts should remain easier to scan than the previous 300px list,
   // without shrinking their touch targets or clipping their labels.
   expect(await navigation.evaluate(nav=>nav.getBoundingClientRect().height)).toBeLessThan(260);
   expect(await navigation.locator('a').evaluateAll(links=>links.every(link=>{
    const rect=link.getBoundingClientRect();return rect.height>=44&&link.scrollWidth<=link.clientWidth+2;
   }))).toBe(true);
   if(width===390)expect(await page.locator('.learning-goals').evaluate(goals=>goals.getBoundingClientRect().height)).toBeLessThan(850);
   expect(await page.locator('.about-first-guide .first-time-guide').evaluate(guide=>guide.getBoundingClientRect().height)).toBeLessThan(200);
   if(testInfo.project.name==='chromium'){
    await navigation.scrollIntoViewIfNeeded();
    await testInfo.attach('mobile-'+width+'-section-shortcuts',{body:await page.screenshot(),contentType:'image/png'});
   }
   await page.getByRole('link',{name:'Collaboration & funding',exact:true}).press('Enter');
   await expect(page.locator('#partnership-heading')).toBeFocused();
   await expect(page.locator('.partnership-overview > p')).toHaveCount(1);
   const contact=page.locator('.about-collaboration-action .about-contact-menu > summary');
   await expect(contact).toHaveCount(1);
   expect(await contact.evaluate(link=>{
    const heading=document.getElementById('partnership-heading'),cards=document.querySelector('.about-contribution-options');
    return {distance:link.getBoundingClientRect().top-heading.getBoundingClientRect().top,beforeCards:!!(link.compareDocumentPosition(cards)&Node.DOCUMENT_POSITION_FOLLOWING)};
   })).toEqual({distance:expect.any(Number),beforeCards:true});
   expect(await contact.evaluate(link=>link.getBoundingClientRect().top-document.getElementById('partnership-heading').getBoundingClientRect().top)).toBeLessThan(500);
   if(testInfo.project.name==='chromium')await testInfo.attach('mobile-'+width+'-collaboration',{body:await page.screenshot(),contentType:'image/png'});
   const pilot=page.locator('.pilot-disclosure'),summary=pilot.locator(':scope > summary');
   await summary.focus();await page.keyboard.press('Enter');
   await expect(pilot).toHaveAttribute('open','');
   await expect(summary).toBeFocused();
   expect(await pilot.evaluate(panel=>panel.querySelector('.contribution-content > p').getBoundingClientRect().top-panel.querySelector(':scope > summary').getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(8);
   await expect(pilot).toContainText('This work has not been commissioned.');
   await expect(page.locator('.about-section-heading > p')).toContainText('This prototype has not yet been evaluated with participants.');
   await expect(page.locator('.about-research-link')).toHaveText('Explore the evidence');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
   if(testInfo.project.name==='chromium')await testInfo.attach('mobile-'+width+'-opened-pilot',{body:await page.screenshot(),contentType:'image/png'});
  }
 });

 test(path+' About has six sections, independent disclosures and persistent keyboard navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  const role=path==='garda/'?'garda':'public';
  await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:progressStorageKey(role),value:resumeAndRecap(role)});
  await page.goto(path+'?lang=en#about');
  const top=page.locator('.about-redesign > section, .about-redesign > details');
  expect(await top.evaluateAll((elements,names)=>elements.map(element=>names.find(name=>element.classList.contains(name))),sections)).toEqual(sections);
  await expect(page.locator('.about-opening .about-overview p')).toHaveCount(2);
  await expect(page.locator('.about-purpose .about-catalogue')).toBeVisible();
  await expect(page.locator('.learning-section .learning-goal')).toHaveCount(4);
  await expect(page.locator('.learning-section .flow-save')).toHaveCount(2);
  await expect(page.locator('.learning-section .first-time-guide')).toHaveCount(0);
  await expect(page.locator('.first-time-guide')).toHaveCount(1);
  const guide=page.locator('.about-purpose > .about-first-guide');
  await expect(guide).toBeVisible();
  await expect(guide.getByRole('heading',{name:'First-time user guide',level:2})).toBeVisible();
  expect(await guide.evaluate(element=>element.nextElementSibling?.matches('nav.about-section-nav'))).toBe(true);
  await expect(page.locator('.about-section-nav a')).toHaveCount(6);
  // Firefox reports no client box for an inline heading inside summary.
  // Keep the native disclosure's heading bounded at every reading size.
  expect(await page.locator('#about-review-heading').evaluate(heading=>heading.clientWidth>0&&heading.scrollWidth<=heading.clientWidth+2)).toBe(true);
  await page.getByRole('link',{name:'Collaboration & funding',exact:true}).press('Enter');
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

 test(path+' workshop links reveal their native summary and retain About state through history',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(path+'?lang=en#about/learning');
  const original=await page.locator('.about-redesign').elementHandle();
  await page.locator('.pilot-disclosure > summary').press('Enter');
  const workshop=page.locator('#about-workshop-summary');
  const expectWorkshop=async()=>{
   await expect(page).toHaveURL(/#about\/workshop$/);
   await expect(workshop).toBeFocused();
   await expect(workshop.locator('..')).toHaveAttribute('open','');
   await expect(page.locator('.learning-disclosure')).toHaveAttribute('open','');
   await expect(workshop).toBeInViewport();
   expect(await workshop.evaluate(summary=>{
    const header=document.querySelector('.header'),position=header&&getComputedStyle(header).position;
    const bottom=header&&['sticky','-webkit-sticky','fixed'].includes(position)?Math.max(0,header.getBoundingClientRect().bottom):0;
    return summary.getBoundingClientRect().top>=bottom+8;
   })).toBe(true);
   await expect(page.locator('.about-section-nav a')).toHaveCount(6);
   await expect(page.locator('.about-section-nav a[href="#about/research"]')).toHaveAttribute('aria-current','location');
  };
  {
   const companion=page.locator('.about-learning-companion');
   await companion.locator(':scope > summary').press('Enter');
   await expect(companion.locator('.discussion-steps > li')).toHaveCount(3);
   const citations=companion.locator('.source-details a');
   await expect(citations).toHaveCount(5);
   expect(await citations.evaluateAll(links=>links.map(link=>({path:new URL(link.href).pathname,hash:new URL(link.href).hash.split('~')[0]})))).toEqual(
    ['miller','wouters','merla','model','ethics'].map(id=>({path:new URL(path==='garda/'?'./':'garda/',page.url()).pathname,hash:'#evidence/'+id})));
   await expect(companion).not.toContainText('fictional or appropriately anonymised examples');
   await expect(companion).not.toContainText('staff appraisal');
   await companion.locator('a[href="#about/workshop"]').press('Enter');
  }
  await expectWorkshop();
  expect(await original.evaluate(element=>element.isConnected)).toBe(true);
  await expect(page.locator('.pilot-disclosure')).toHaveAttribute('open','');
  await expect(page.locator('.learning-principles')).toContainText('This activity should not be used as a staff appraisal.');
  await expect(page.getByText('Members should use the current official model, policy and training in their work.',{exact:true})).toHaveCount(1);
  await page.goBack();
  await expect(page).toHaveURL(/#about\/learning$/);
  await expect(page.locator('#learning-heading')).toBeFocused();
  await expect(page.locator('.pilot-disclosure')).toHaveAttribute('open','');
  await expect(workshop.locator('..')).toHaveAttribute('open','');
  expect(await original.evaluate(element=>element.isConnected)).toBe(true);
  await page.goForward();
  await expectWorkshop();
  {
   await workshop.press('Space');
   await expect(workshop.locator('..')).not.toHaveAttribute('open','');
   await page.locator('.about-learning-companion a[href="#about/workshop"]').press('Enter');
   await expectWorkshop();
  }
  await page.goto('about:blank');
  await page.goto(path+'?lang=en#about/workshop');
  await expectWorkshop();
  await expect(page.locator('.pilot-disclosure')).not.toHaveAttribute('open','');
  await page.reload();
  await expect(workshop).toBeVisible();
  await expect(workshop.locator('..')).toHaveAttribute('open','');
  await expect(page.locator('.learning-disclosure')).toHaveAttribute('open','');
 });

 test(path+' visible content fits enlarged Arabic and French layouts',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const language of ['ar','fr']){
   await loadLanguage(language);
   await page.goto(path+'?lang='+language+'#about/collaboration');
   await expect(page.locator('#partnership-heading')).toHaveText(translateText('Collaboration & funding',language));
   await expect(page.locator('#about-navigation-label')).toHaveText(translateText('On this page',language));
   await expect(page.locator('.about-purpose-actions a[href="#about/collaboration"]')).toHaveText(translateText('Collaboration & funding',language));
   await expect(page.locator('.contribution-link a')).toHaveAccessibleName(translateText('Visit Social Fabric Software',language)+' ('+translateText('opens in a new tab',language)+')');
   await expect(page.locator('.about-section-nav a')).toHaveText(['Purpose','Learning','Collaboration','Research','Creator','Review & privacy'].map(label=>translateText(label,language)));
   await expect(page.locator('.partnership-overview > p')).toHaveText(translateText('Community organisations, researchers, specialists and eligible institutions are welcome to independently review and support further development of this resource.',language));
   await expect(page.locator('.about-research-link')).toHaveText(translateText('Explore the evidence',language));
   const companionURL=await page.locator('[data-site-switch]').getAttribute('href');
   expect(new URL(companionURL,page.url()).searchParams.get('lang')).toBe(language);
   await page.locator('.about-section-nav a[href="#about/research"]').press('Enter');
   await expect(page.locator('#about-resource-heading')).toBeFocused();
   await expect(page.locator('[data-site-switch]')).toHaveAttribute('href',companionURL);
   await page.evaluate(()=>{
    document.documentElement.style.setProperty('--reading-size','200%');
    document.documentElement.classList.add('reading-spacious','contrast-high');
   });
   const primaryColours=await page.locator('.about-purpose-actions a.primary:not(.secondary)').evaluate(button=>{
    const style=getComputedStyle(button);return [style.color,style.backgroundColor];
   });
   expect(contrast(primaryColours),`${language} primary action contrast: ${primaryColours.join(' on ')}`).toBeGreaterThanOrEqual(4.5);
   for(const width of [280,320,390,768,1366]){
    await page.setViewportSize({width,height:900});
    if(width<=390){
     // Enlarged text needs the full row, so translated words do not fragment
     // inside the compact default layout even when there is no overflow.
     expect(await page.locator('.about-section-links').evaluate(navigation=>[...navigation.querySelectorAll('a')].every(link=>link.getBoundingClientRect().width>=navigation.clientWidth*.9))).toBe(true);
    }
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
    await expect.poll(()=>page.locator('.about-purpose-actions a,.about-section-nav a,.about-contribution-options article,.about-partnership-disclosures > details > summary').evaluateAll(elements=>elements.every(element=>{
     const box=element.getBoundingClientRect();return box.left>=-1&&box.right<=document.documentElement.clientWidth+1&&element.scrollWidth<=element.clientWidth+2;
    }))).toBe(true);
   }
  }
 });
}

// Both entrypoints render identical static About copy; role-local destinations
// and saved activity deliberately remain tied to the entrypoint.
test('public and Garda About pages present the same shared content',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const copies=[];
 for(const path of ['./','garda/']){
  await page.goto(path+'?lang=en#about');
  await expect(page.locator('.about-tagline')).toHaveText('Engage in the roleplay, explore your options, examine decisions, experience the difference.');
  await expect(page.locator('#game-title')).toHaveText('ABOUT THE PROJECT');
  await expect(page.locator('.about-learning-companion')).toHaveCount(1);
  copies.push(await page.locator('.about-redesign').textContent());
 }
 expect(copies[1].replace(/\s+/g,' ').trim()).toBe(copies[0].replace(/\s+/g,' ').trim());
});

test('public learning companion opens the Garda evidence record and carries language and saved progress',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const value=resumeAndRecap('public');
 await page.addInitScript(({key,value})=>{if(!location.pathname.endsWith('/garda/'))localStorage.setItem(key,value);},{key:progressStorageKey('public'),value});
 await page.goto('./?lang=ar#about');
 await expect(page.locator('html')).toHaveAttribute('lang','ar');
 const companion=page.locator('.about-learning-companion');
 await companion.locator(':scope > summary').click();
 await companion.locator('.source-details > summary').click();
 const link=companion.locator('.source-details a').nth(3);
 const url=new URL(await link.getAttribute('href'),page.url());
 expect(url.pathname.endsWith('/garda/')).toBe(true);
 expect(url.searchParams.get('lang')).toBe('ar');
 expect(url.hash.split('~')[0]).toBe('#evidence/model');
 expect(unpackProgress(url.hash.split('~')[1])).toEqual(unpackProgress(value));
 await link.click();
 await expect(page).toHaveURL(/\/garda\/\?lang=ar#evidence\/model$/);
 await expect(page.locator('#source-model')).toHaveAttribute('open','');
 await expect(page.locator('html')).toHaveAttribute('lang','ar');
 const imported=await page.evaluate(key=>localStorage.getItem(key),progressStorageKey('garda'));
 expect(Object.keys(unpackProgress(imported).records).sort()).toEqual(Object.keys(unpackProgress(value).records).sort());
});
