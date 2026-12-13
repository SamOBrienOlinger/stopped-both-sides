import {test,expect} from './live-request-fixture.mjs';
import {openNavigation} from './navigation.mjs';
import {decodeState} from '../../encounters/engine.mjs?v=site-repairs-20261125';

const phoneTest=test.extend({
 hasTouch:true,deviceScaleFactor:2,
 isMobile:async({browserName},use)=>use(browserName!=='firefox')
});

async function loadingPrivacySearchPoint(page){
 // WebKit can suspend animation-frame actionability and fonts.ready while
 // a deferred module is held. Poll the actual styled hit target with a timer.
 const point=await page.waitForFunction(()=>{
  const parsed=sheet=>{
   try{
    const rules=sheet?.cssRules;
    return !!rules?.length&&[...rules].every(rule=>rule.type!==CSSRule.IMPORT_RULE||parsed(rule.styleSheet));
   }catch{return false;}
  };
  const button=document.querySelector('html.privacy-page #site-search-trigger');
  const links=[...document.querySelectorAll('link[rel~="stylesheet"]')];
  if(!button||button.disabled||!links.length||!links.every(link=>parsed(link.sheet)))return false;
  const style=getComputedStyle(button),box=button.getBoundingClientRect();
  const font=`${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if(style.visibility!=='visible'||Number(style.opacity)===0||box.width<=0||box.height<=0||
   !document.fonts.check(font))return false;
  const x=box.left+box.width/2,y=box.top+box.height/2;
  return button.contains(document.elementFromPoint(x,y))?{x,y}:false;
 },undefined,{polling:50,timeout:10000});
 return point.jsonValue();
}

for(const [path,role] of [['./','public'],['garda/','garda']]){
 phoneTest(`${role}: enlarged navigation leaves reading space and Search keeps its focused field visible on resize`,async({page})=>{
  await page.setViewportSize({width:280,height:653});
  await page.goto(path+'?lang=ar#'+(role==='public'?'rights':'evidence'));
  await expect(page.locator('html')).toHaveAttribute('lang','ar');
  await page.evaluate(async()=>{
   document.documentElement.style.setProperty('--reading-size','200%');
   await document.fonts.ready;
  });
  await expect.poll(()=>page.locator('.header').evaluate(header=>header.getBoundingClientRect().height/innerHeight)).toBeLessThan(.25);
  await page.setViewportSize({width:568,height:320});
  await page.evaluate(()=>{
   document.documentElement.style.setProperty('--reading-size','150%');
   document.documentElement.classList.add('reading-spacious');
  });
  await openNavigation(page);await page.locator('#site-search-trigger').click();
  const input=page.locator('#site-search-input');
  await expect(input).toBeFocused();
  for(const [height,query] of [[240,'Garda'],[126,'Gardaí']]){
   await page.setViewportSize({width:568,height});
   await input.fill(query);
   await expect(page.locator('.site-search-result').first()).toBeAttached();
   await expect.poll(()=>input.evaluate(field=>{
    const box=field.getBoundingClientRect(),dialog=field.closest('dialog').getBoundingClientRect();
    const {offsetTop,height}=window.visualViewport;
    return field===document.activeElement&&box.top>=Math.max(dialog.top,offsetTop)-1&&
     box.bottom<=Math.min(dialog.bottom,offsetTop+height)+1&&
     document.elementFromPoint(box.left+box.width/2,box.top+box.height/2)===field;
   })).toBe(true);
  }
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.site-search-result').first()).toBeFocused();
 });
 phoneTest(`${role}: Search keeps the untyped field visible when iOS pans its keyboard viewport`,async({page})=>{
  await page.setViewportSize({width:874,height:402});
  await page.goto(path+'?lang=ar#play');
  await expect(page.locator('html')).toHaveAttribute('lang','ar');
  await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','150%'));
  await openNavigation(page);
  await page.locator('#site-search-trigger').click();
  const input=page.locator('#site-search-input');
  await expect(input).toBeFocused();
  // WKWebView reports the panned visual viewport's layout offset (206px)
  // while its top-layer panel and hit-test coordinates start at the screen top.
  await page.addStyleTag({content:'.site-search[open]{inset-block:0 auto!important;margin-block:0!important}'});
  await page.evaluate(()=>{
   const viewport=window.visualViewport;
   Object.defineProperties(viewport,{height:{configurable:true,value:126},offsetTop:{configurable:true,value:206}});
   document.querySelector('#site-search-dialog').scrollTop=0;
   viewport.dispatchEvent(new Event('resize'));
  });
  const insidePanel=()=>input.evaluate(field=>{
   const box=field.getBoundingClientRect(),panel=field.closest('dialog').getBoundingClientRect();
   return field===document.activeElement&&box.top>=Math.max(0,panel.top)-1&&
    box.bottom<=Math.min(126,panel.bottom)+1&&
    document.elementFromPoint(box.left+box.width/2,box.top+box.height/2)===field;
  });
  await expect.poll(insidePanel).toBe(true);
  await input.pressSequentially('Garda');
  await expect(page.locator('.site-search-result').first()).toBeAttached();
  await expect.poll(insidePanel).toBe(true);
 });
 test(`${role}: keyword search opens from the requested navbar position, handles no results and preserves an answered game`,async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(path+'?lang=en#practice/'+role+'/all');
  const group=page.locator('[data-situation-topic="discrimination"]');
  await expect(group).toBeVisible();
  await expect(group).not.toHaveAttribute('open','');
  await group.locator(':scope>summary').click();
  await expect(group.locator('.discrimination-ground')).toHaveCount(10);
  const ground=group.locator('[data-ground="race"]');
  await ground.locator(':scope>summary').click();
  await ground.locator('[data-id="discrimination-colleague-race"]').click();
  await expect(page.locator('.paired-game')).toBeVisible();
  expect(decodeState(new URL(page.url()).hash.slice(11)).role).toBe(role);
  await expect(page.locator('[data-return-to-play]').first()).toHaveAttribute('href','#practice/'+role+'/all');
  await page.locator('[data-action="paired-answer"]').first().click();
  const token=new URL(page.url()).hash;
  const storage=await page.evaluate(()=>JSON.stringify(localStorage));
  await openNavigation(page);
  expect(await page.locator('#site-search-trigger').evaluate(button=>({before:button.previousElementSibling.dataset.nav,after:button.nextElementSibling.id}))).toEqual({before:'about',after:'language-settings-trigger'});
  await page.locator('#site-search-trigger').click();
  await expect(page.locator('#site-search-input')).toBeFocused();
  await expect(page.locator('[data-nav-toggle]')).toHaveAttribute('aria-expanded','false');
  await page.locator('#site-search-input').fill('no_result_791882');
  await expect(page.locator('#site-search-status')).toHaveText('No results. Try another keyword.');
  await page.locator('#site-search-input').fill('Traveller');
  await expect(page.locator('.site-search-result')).not.toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('#site-search-dialog')).not.toBeVisible();
  await expect(page.locator('[data-nav-toggle]')).toBeFocused();
  expect(new URL(page.url()).hash).toBe(token);
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).toBe(storage);
  await openNavigation(page);await page.locator('#site-search-trigger').click();
  await page.locator('#site-search-input').fill('AONTAS');
  await page.locator('.site-search-result[href="#about"]').click();
  await expect(page.locator('.contributors-disclosure')).toBeVisible();
  await expect(page.locator('#site-search-dialog')).not.toBeVisible();
  await openNavigation(page);await page.locator('#site-search-trigger').click();
  await page.locator('#site-search-input').fill('colleague race');
  await page.locator('[data-search-situation="discrimination-colleague-race"]').click();
  await expect(page.locator('.paired-game')).toBeVisible();
  expect(decodeState(new URL(page.url()).hash.slice(11)).role).toBe(role);
 });

 test(`${role}: contribution lists and search fit enlarged text, all site languages and narrow or wide screens`,async({page})=>{
  test.setTimeout(150000);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const lang of ['en','ga','pt','ar','pl','ro','fr','es','zh-Hans']){
   await page.goto(path+'?lang='+lang+'#about');
   const contribution=page.locator('.contributors-disclosure');
   await contribution.locator(':scope>summary').click();
   await expect(contribution.locator('.contribution-organisations>li')).toHaveCount(9);
   await expect(page.locator('.about-contribution-options article')).toHaveCount(4);
   await expect(contribution.locator('.contribution-organisations a')).toHaveCount(40);
   await page.evaluate(()=>{document.documentElement.style.setProperty('--reading-size','200%');document.documentElement.classList.add('reading-spacious');});
   for(const width of [280,390,768,1366,2560]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+2,clipped:[...document.querySelectorAll('.contribution-content :is(h3,h4,p,li,a)')].filter(element=>element.scrollWidth>element.clientWidth+2).map(element=>({tag:element.tagName,text:element.textContent.slice(0,80),width:element.clientWidth,scroll:element.scrollWidth}))})),{message:`${role}: contribution list in ${lang} at ${width}px`}).toEqual({overflow:false,clipped:[]});
   }
   await page.setViewportSize({width:390,height:844});
   await expect(page.locator('#main-navigation')).toBeHidden();
   await openNavigation(page);await page.locator('#site-search-trigger').click();
   await page.locator('#site-search-input').fill(lang==='zh-Hans'?'歧视':lang==='ar'?'التمييز':'discrimination');
   await expect(page.locator('.site-search-result')).not.toHaveCount(0);
   for(const [width,height] of [[280,900],[568,320],[1366,900]]){
    await page.setViewportSize({width,height});
    // A single-line search field may scroll its value; its box must fit.
    await expect.poll(()=>page.locator('#site-search-dialog').evaluate(dialog=>{
     const field=dialog.querySelector('input'),box=field.getBoundingClientRect(),bounds=dialog.getBoundingClientRect();
     return {fits:dialog.scrollWidth<=dialog.clientWidth+2&&box.left>=bounds.left&&box.right<=bounds.right,clipped:[...dialog.querySelectorAll('h2,p,button,a')].some(element=>element.scrollWidth>element.clientWidth+2)};
    })).toEqual({fits:true,clipped:false});
   }
   await page.keyboard.press('Escape');
  }
 });
}

for(const role of ['public','garda']){
 test(`${role}: a search activated before startup opens once and works on the privacy notice`,async({page})=>{
  const path=role==='garda'?'garda/':'./';
  await page.setViewportSize({width:1440,height:900});
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  await page.route(/\/app\.mjs(?:\?|$)/,async route=>{await hold;await route.continue();});
  await page.goto(path+'?lang=fr#play',{waitUntil:'commit'});
  const trigger=page.locator('#site-search-trigger');
  try{
   await trigger.click();
   await expect(page.locator('html')).toHaveAttribute('data-search-pending','');
  }finally{release();}
  const input=page.locator('#site-search-input');
  await expect(input).toBeFocused();
  await input.fill('Privacy & local storage');
  const privacyURL=new RegExp('privacy\\.html\\?perspective='+role+'&lang=fr');
  await Promise.all([
   page.waitForURL(privacyURL,{waitUntil:'commit'}),
   page.locator('.site-search-result[href*="privacy.html"]').click()
  ]);
  // The URL can change before the new document is installed, particularly
  // in Firefox. The old app and privacy document both have this button ID.
  const privacy=page.locator('html.privacy-page');
  await expect(privacy).toBeAttached();
  await privacy.locator('#site-search-trigger').click();
  const privacyInput=privacy.locator('#site-search-input');
  await expect(privacyInput).toBeFocused();
  await expect(privacy.locator('#site-search-dialog')).toHaveAttribute('lang','fr');
  await privacyInput.fill('legitimate interest in responding');
  await expect(page.locator('.site-search-result[href*="privacy.html"]')).toBeVisible();
  await privacyInput.fill('Am I attending voluntarily, and can I leave?');
  await page.locator('.site-search-result[href*="#scenario/street"]').first().click();
  await expect(page).toHaveURL(/\?lang=fr#scenario\/street$/);
  await expect(page.locator('html')).toHaveAttribute('lang','fr');
 });
 test(`${role}: privacy Search retains a click before its module starts`,async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:1440,height:900});
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  await page.route(url=>url.pathname.endsWith('/search/privacy-search.mjs'),async route=>{
   await hold;await route.continue();
  });
  try{
   await page.goto('privacy.html?perspective='+role+'&lang=fr',{waitUntil:'commit'});
   const privacy=page.locator('html.privacy-page');
   const point=await loadingPrivacySearchPoint(page);
   await page.mouse.click(point.x,point.y);
   await expect(privacy).toHaveAttribute('data-search-pending','');
   await expect(privacy.locator('#site-search-input')).toHaveCount(0);
  }finally{release();}
  const dialog=page.locator('#site-search-dialog');
  const input=dialog.locator('#site-search-input');
  await expect(dialog).toHaveAttribute('lang','fr');
  await expect(dialog).toHaveAttribute('open','');
  await expect(input).toHaveCount(1);
  await expect(input).toBeFocused();
  await expect(page.locator('html')).not.toHaveAttribute('data-search-pending','');
  await input.fill('legitimate interest in responding');
  await expect(dialog.locator('.site-search-result[href*="privacy.html"]')).toBeVisible();
  expect(errors).toEqual([]);
 });
 test(`${role}: privacy Search retains a pointer click while navigation is translated`,async({page},testInfo)=>{
  await page.setViewportSize({width:1440,height:900});
  // Let the document finish loading before splitting the native pointer
  // sequence. A held head-module response can suspend WebKit's mouse.move.
  // The later import still executes the unmodified production translation.
  await page.route(url=>url.pathname.endsWith('/search/privacy-search.mjs')&&
   !url.searchParams.has('pointer-transition'),async route=>{
   const url=new URL(route.request().url());url.searchParams.set('pointer-transition','1');
   await route.fulfill({contentType:'text/javascript',
    body:`window.__startPrivacyTranslation=()=>import(${JSON.stringify(url.href)});`});
  });
  await page.goto('privacy.html?perspective='+role+'&lang=fr');
  await page.evaluate(()=>document.fonts.ready);
  const privacy=page.locator('html.privacy-page'),trigger=privacy.locator('#site-search-trigger');
  const point=await loadingPrivacySearchPoint(page);
  const pressedLabel=await trigger.evaluateHandle(button=>button.firstChild);
  const sample=()=>page.evaluate(({point,label})=>{
   const button=document.querySelector('#site-search-trigger'),box=button.getBoundingClientRect();
   const hit=document.elementFromPoint(point.x,point.y);
   return {language:document.documentElement.lang,text:button.textContent,box:box.toJSON(),
    containsPoint:point.x>=box.left&&point.x<=box.right&&point.y>=box.top&&point.y<=box.bottom,
    hitTarget:hit?.id||hit?.nodeName,labelConnected:label.isConnected,labelUnchanged:button.firstChild===label};
  },{point,label:pressedLabel});
  await page.evaluate(()=>{
   window.__privacyPointerEvents=[];
   for(const type of ['pointerdown','mousedown','pointerup','mouseup','click'])
    document.addEventListener(type,event=>window.__privacyPointerEvents.push({
     type:event.type,target:event.target.id||event.target.nodeName,isTrusted:event.isTrusted,
     x:event.clientX,y:event.clientY,language:document.documentElement.lang
    }),true);
  });
  const samples={point};let pointerDown=false;
  try{
   await expect(privacy).toHaveAttribute('lang','en-IE');
   await expect(trigger).toHaveText('Search');
   samples.english=await sample();
   expect(samples.english).toMatchObject({containsPoint:true,hitTarget:'site-search-trigger',
    labelConnected:true,labelUnchanged:true});
   await page.mouse.move(point.x,point.y);
   await page.mouse.down();pointerDown=true;
   expect(await page.evaluate(()=>window.__privacyPointerEvents.find(event=>event.type==='mousedown')))
    .toMatchObject({target:'site-search-trigger',isTrusted:true});
   await page.evaluate(async()=>{await window.__startPrivacyTranslation();});
   await expect(privacy).toHaveAttribute('lang','fr');
   samples.translated=await sample();
   expect(samples.translated).toMatchObject({containsPoint:true,hitTarget:'site-search-trigger',
    labelConnected:true,labelUnchanged:true});
   // Release at the original English target, without following its new label.
   await page.mouse.up();pointerDown=false;
   expect(await page.evaluate(()=>window.__privacyPointerEvents.find(event=>event.type==='click')))
    .toMatchObject({target:'site-search-trigger',isTrusted:true,language:'fr'});
   await expect(privacy.locator('#site-search-input')).toBeFocused();
   await expect(privacy.locator('#site-search-dialog')).toHaveAttribute('lang','fr');
  }finally{
   if(pointerDown&&!page.isClosed())await page.mouse.up();
   samples.events=await page.evaluate(()=>window.__privacyPointerEvents).catch(error=>({error:error.message}));
   await testInfo.attach('privacy-pointer-translation.json',{
    body:Buffer.from(JSON.stringify(samples)),contentType:'application/json'
   });
   await pressedLabel.dispose();
  }
 });
}

test('Search exposes all results and opens the matching support card across perspectives',async({page})=>{
 await page.goto('garda/?lang=en#play');
 await openNavigation(page);
 await page.locator('#site-search-trigger').click();
 const input=page.locator('#site-search-input');
 await input.fill('Garda');
 const list=page.locator('#site-search-results');
 await expect(list.locator('li')).toHaveCount(20);
 const more=page.locator('#site-search-more');
 await more.click();
 await expect(list.locator('li')).toHaveCount(40);
 await expect(list.locator('.site-search-result').nth(20)).toBeFocused();
 await input.fill('FLAC');
 await expect(more).toBeHidden();
 await list.locator('a[href*="#rights/support/advice"]').click();
 const card=page.locator('.support-card[data-support="advice"]');
 await expect(card).toBeInViewport();
 await expect(card).toBeFocused();
});

test('The complete privacy notice, links and site search follow all nine languages from both perspectives',async({page})=>{
 test.setTimeout(150000);
 const {privacyNotices}=await import('../../locales/privacy-notice.mjs');
 await page.setViewportSize({width:390,height:844});
 for(const role of ['public','garda'])for(const language of ['en',...Object.keys(privacyNotices)]){
  await page.goto('privacy.html?perspective='+role+'&lang='+language);
  await expect(page.locator('#site-search-trigger')).not.toHaveAttribute('onclick',/./);
  await expect(page.locator('html')).toHaveAttribute('lang',language==='en'?'en-IE':language);
  await expect(page.locator('html')).toHaveAttribute('dir',language==='ar'?'rtl':'ltr');
  const copy=await page.locator('[data-privacy-copy]').evaluateAll(elements=>Object.fromEntries(elements.map(el=>[el.dataset.privacyCopy,el.textContent])));
  expect(Object.keys(copy)).toHaveLength(17);
  const notice=privacyNotices[language];
  if(notice){
   for(const [key,text] of Object.entries(copy))expect(text).toBe(notice[key].replaceAll('[[','').replaceAll(']]',''));
   await expect(page.locator('[data-back-to-top]')).toHaveText(notice.top);
   await expect(page).toHaveTitle(notice.privacy+' | Stopped: Both Sides');
  }
  const fits=await page.evaluate(()=>{
   document.documentElement.style.fontSize='200%';
   const fits=document.documentElement.scrollWidth<=document.documentElement.clientWidth+2;
   document.documentElement.style.removeProperty('font-size');
   return fits;
  });
  expect(fits,role+' '+language+' privacy at 200%').toBe(true);
  const destinations=await page.locator('main a').evaluateAll(links=>links.map(link=>link.href));
  expect(destinations.filter(href=>new URL(href).searchParams.get('lang')===language)).toHaveLength(6);
  expect(destinations).toContain('mailto:samobrienolinger@gmail.com');
  expect(destinations).toContain('https://www.dataprotection.ie/');
  expect(destinations).toContain('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement');
  await page.locator('#site-search-trigger').click();
  await page.locator('#site-search-input').fill(copy.transfer.slice(0,70));
  await expect(page.locator('.site-search-result[href*="privacy.html"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('[data-privacy-copy="returnLinks"] a').nth(role==='public'?0:1).click();
  await expect(page.locator('html')).toHaveAttribute('data-perspective',role);
  await expect(page).toHaveURL(new RegExp('lang='+language));
  if(notice)await expect(page.locator('[data-privacy-link]')).toHaveText(notice.linkTitle);
 }
});

test('A first click on the loading privacy notice opens search after the requested language is ready',async({page})=>{
 let release;
 const hold=new Promise(resolve=>{release=resolve;});
 await page.route(/\/privacy-search\.mjs(?:\?|$)/,async route=>{await hold;await route.continue();});
 await page.goto('privacy.html?lang=ar&perspective=garda',{waitUntil:'commit'});
 try{
  const point=await loadingPrivacySearchPoint(page);
  await page.mouse.click(point.x,point.y);
  await expect(page.locator('html')).toHaveAttribute('data-search-pending','');
 }finally{release();}
 await expect(page.locator('#site-search-input')).toBeFocused();
 await expect(page.locator('#site-search-dialog')).toHaveAttribute('dir','rtl');
 await expect(page.locator('main h1')).toHaveText('تعلّمك ومعلوماتك');
});

test.describe('Privacy without JavaScript',()=>{
 test.use({javaScriptEnabled:false});
 test('the original English notice and its contact, progress and regulator links remain available',async({page})=>{
  await page.goto('privacy.html?lang=ar&perspective=garda');
  await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
  await expect(page.locator('main h1')).toHaveText('Your learning and your information');
  await expect(page.locator('main h2')).toHaveCount(4);
  await expect(page.locator('main a[href="garda/#progress"]')).toBeVisible();
  await expect(page.locator('main a[href="https://www.dataprotection.ie/"]')).toBeVisible();
 });
});

test('Changing the reading language keeps the rebuilt search button and privacy link usable',async({page})=>{
 await page.goto('?lang=en#play');
 await openNavigation(page);
 await page.locator('#language-settings-trigger').click();
 await page.locator('#reading-language').selectOption('fr');
 await page.locator('#reading-form [type="submit"]').click();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await openNavigation(page);
 await page.locator('#site-search-trigger').click();
 await expect(page.locator('#site-search-input')).toBeFocused();
 await page.locator('#site-search-input').fill('Confidentialité et stockage local');
 await page.locator('.site-search-result[href*="privacy.html"]').click();
 await expect(page.locator('main h1')).toHaveText('Votre apprentissage et vos informations');
});
