import {test,expect} from './live-request-fixture.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

await loadLanguage('fr');
const supportTitle=translateText('Advice, complaints and policing oversight','fr');
const footerSelector='.footer a[href*="#rights/support"]';

async function pendingFrench(page,baseURL,entry,run,{fail=false}={}){
 let release,heldURL,finishRoute;
 const gate=new Promise(resolve=>{release=resolve;});
 const routeDone=new Promise(resolve=>{finishRoute=resolve;});
 const holdFirstPack=async route=>{
  if(heldURL){await route.continue();return;}
  heldURL=route.request().url();
  await gate;
  try{await (fail?route.abort('failed'):route.continue());}catch{}finally{finishRoute();}
 };
 await page.route('**/fr-content.mjs*',holdFirstPack);
 try{
  await page.goto((entry==='garda'?'garda/':'./')+'?lang=fr',{waitUntil:'commit'});
  await expect.poll(()=>Boolean(heldURL)).toBe(true);
  await expect(page.locator('#main .initial')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
  const link=page.locator(footerSelector);
  await link.scrollIntoViewIfNeeded();
  await page.evaluate(()=>document.fonts.ready);
  const target=new URL(await link.getAttribute('href'),page.url());
  // The Garda cross-site link must carry the requested language before it loads.
  if(entry==='garda')expect(target.searchParams.get('lang')).toBe('fr');
  expect(target.hash).toBe('#rights/support');
  const releaseAndLoad=async()=>{
   const requestFinished=page.waitForEvent(fail?'requestfailed':'requestfinished',{predicate:request=>request.url()===heldURL});
   release();
   await requestFinished;
   // Use the application's exact module instance, not a second cache-busted
   // import. A finished request alone does not establish module evaluation.
   const loaded=await page.evaluate(async({url,fail})=>{
    const language=await import(url);
    if(!fail)await language.loadLanguage('fr');
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    return language.languageLoaded('fr');
   },{url:new URL('locales/active-language.mjs?v=journey-maps-2',baseURL).href,fail});
   expect(loaded).toBe(!fail);
  };
  await run({link,target,release,releaseAndLoad,releaseAndFail:releaseAndLoad});
 }finally{
  release();
  if(heldURL)await routeDone;
  await page.unroute('**/fr-content.mjs*',holdFirstPack);
 }
}

// The synthetic pointercancel/blur has already ended the application's gesture.
// A held-button move after that render can enter Chromium's native drag path
// and fail to return (run 48883483486, test trace call@2479). Release directly
// at an outside point through Chromium's native input protocol instead.
// The page/context is disposable and no subsequent Playwright mouse commands
// are issued in this case; its client-side pressed-button bookkeeping is not reused.
async function releaseCancelledMouse(page,browserName){
 if(browserName!=='chromium'){
  await page.mouse.move(1,1);
  await page.mouse.up();
  return;
 }
 await page.evaluate(()=>{
  window.__footerCleanupRelease=null;
  document.addEventListener('pointerup',event=>{
   window.__footerCleanupRelease={
    trusted:event.isTrusted,buttons:event.buttons,
    supportLink:Boolean(event.target instanceof Element&&event.target.closest('.footer a[href*="#rights/support"]'))
   };
  },{capture:true,once:true});
 });
 const session=await page.context().newCDPSession(page);
 try{
  await session.send('Input.dispatchMouseEvent',{
   type:'mouseReleased',x:1,y:1,button:'left',buttons:0,clickCount:1
  });
 }finally{
  await session.detach();
 }
 await expect.poll(()=>page.evaluate(()=>window.__footerCleanupRelease)).toEqual({
  trusted:true,buttons:0,supportLink:false
 });
}

async function expectFrenchSupport(page,target){
 await expect(page).toHaveURL(target.href);
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await expect(page.locator('#main')).toHaveAttribute('lang','fr');
 await expect(page.locator('#rights-support')).toBeFocused();
 await expect(page.locator('#support-heading')).toHaveText(supportTitle);
}

for(const entry of ['public','garda']){
 test(`${entry}: initial French resolves between footer pointer-down and pointer-up`,async({page,baseURL})=>{
  await pendingFrench(page,baseURL,entry,async({link,target,releaseAndLoad})=>{
   // Blurring a previously focused control must not resemble a window blur.
   await page.locator('#language-settings-footer').focus();
   const original=await link.elementHandle(),before=await link.boundingBox();
   const point={x:before.x+before.width/2,y:before.y+before.height/2};
   await page.mouse.move(point.x,point.y);
   await page.mouse.down();
   try{
    await releaseAndLoad();
    // Both the node and its hit target must survive the completed download.
    // Merely retrying a locator click would conceal the user's lost activation.
    expect(await original.evaluate(element=>element.isConnected)).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
    const after=await link.boundingBox();
    for(const dimension of ['x','y','width','height'])expect(after[dimension]).toBeCloseTo(before[dimension],1);
    expect(await original.evaluate((element,point)=>document.elementFromPoint(point.x,point.y)?.closest('a')===element,point)).toBe(true);
   }finally{await page.mouse.up();}
   await expectFrenchSupport(page,target);
  });
 });

 test(`${entry}: initial French resolves during a held Space activation of footer reading settings`,async({page,baseURL})=>{
  await pendingFrench(page,baseURL,entry,async({releaseAndLoad})=>{
   const button=page.locator('#language-settings-footer');
   await button.focus();
   const original=await button.elementHandle(),before=await button.boundingBox();
   await page.evaluate(()=>{
    // Seed an unsubmitted draft at the native opening focus boundary, before
    // the queued initial render. This avoids depending on driver command speed.
    document.querySelector('#reading-dialog').addEventListener('focusin',()=>{
     window.__initialDialogDraftForm=document.querySelector('#reading-form');
     document.querySelector('#reading-language').value='es';
     document.querySelector('#reading-size').value='150';
    },{once:true});
   });
   await page.keyboard.down('Space');
   try{
    await releaseAndLoad();
    expect(await original.evaluate(element=>element.isConnected)).toBe(true);
    await expect(button).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
    const after=await button.boundingBox();
    for(const dimension of ['x','y','width','height'])expect(after[dimension]).toBeCloseTo(before[dimension],1);
   }finally{await page.keyboard.up('Space');}
   const dialog=page.locator('#reading-dialog');
   await expect(dialog).toBeVisible();
   await expect(page.locator('html')).toHaveAttribute('lang','fr');
   await expect(page.locator('#main')).toHaveAttribute('lang','fr');
   await expect(dialog).toHaveAttribute('lang','en-IE');
   await expect(dialog.locator('#reading-title')).toHaveText('Language & reading');
   await expect(dialog.locator('#reading-language')).toHaveValue('es');
   await expect(dialog.locator('#reading-size')).toHaveValue('150');
   expect(await page.evaluate(()=>window.__initialDialogDraftForm===document.querySelector('#reading-form'))).toBe(true);
   expect(await dialog.evaluate(element=>element.contains(document.activeElement))).toBe(true);
   expect(await page.locator('html').evaluate(element=>element.style.getPropertyValue('--reading-size'))).toBe('100%');
  });
 });

 test(`${entry}: a failed initial French pack waits for footer pointer activation`,async({page,baseURL})=>{
  await pendingFrench(page,baseURL,entry,async({link,target,releaseAndFail})=>{
   const original=await link.elementHandle(),before=await link.boundingBox();
   const point={x:before.x+before.width/2,y:before.y+before.height/2};
   await page.mouse.move(point.x,point.y);
   await page.mouse.down();
   try{
    await releaseAndFail();
    expect(await original.evaluate(element=>element.isConnected)).toBe(true);
    await expect(page.locator('#main .initial')).toBeVisible();
    const after=await link.boundingBox();
    for(const dimension of ['x','y','width','height'])expect(after[dimension]).toBeCloseTo(before[dimension],1);
    expect(await original.evaluate((element,point)=>document.elementFromPoint(point.x,point.y)?.closest('a')===element,point)).toBe(true);
   }finally{await page.mouse.up();}
   if(entry==='garda')await expectFrenchSupport(page,target);
   else{
    await expect(page).toHaveURL(target.href);
    await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
    await expect(page.locator('#rights-support')).toBeFocused();
    await expect(page.locator('#support-heading')).toHaveText('Advice, complaints and policing oversight');
    await expect(page.locator('.translation-note')).toContainText('The language could not be loaded.');
   }
  },{fail:true});
 });

 test(`${entry}: keyboard footer activation works while the first French pack is pending`,async({page,baseURL})=>{
  await pendingFrench(page,baseURL,entry,async({link,target,release})=>{
   await link.focus();
   await page.keyboard.press('Enter');
   await expect(page).toHaveURL(target.href);
   release();
   await expectFrenchSupport(page,target);
  });
 });

 for(const cancellation of ['pointer-up outside','pointercancel','blur'])test(`${entry}: ${cancellation} releases a pending initial French render`,async({page,baseURL,browserName})=>{
  await pendingFrench(page,baseURL,entry,async({link,releaseAndLoad})=>{
   const box=await link.boundingBox();
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.evaluate(()=>document.addEventListener('pointerdown',event=>{window.__footerPointerId=event.pointerId;},{once:true}));
   const originalURL=page.url();
   await page.mouse.down();
   let pressed=true;
   try{
    await releaseAndLoad();
    await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
    if(cancellation==='pointer-up outside'){
     await page.mouse.move(1,1);
     await page.mouse.up();
     pressed=false;
    }else if(cancellation==='pointercancel'){
     await link.dispatchEvent('pointercancel',{pointerId:await page.evaluate(()=>window.__footerPointerId),pointerType:'mouse',isPrimary:true,button:0,buttons:0});
    }else await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await expect(page.locator('html')).toHaveAttribute('lang','fr');
    await expect(page.locator('#main')).toHaveAttribute('lang','fr');
    await expect(page.locator('#main .initial')).toHaveCount(0);
    expect(new URL(page.url()).hash).toBe('');
   }finally{
    // The pointer-up-outside case still exercises a genuine move/up gesture.
    // Only the already-cancelled gesture uses a direct native release.
    if(pressed){
     if(cancellation==='pointer-up outside'){await page.mouse.move(1,1);await page.mouse.up();}
     else await releaseCancelledMouse(page,browserName);
    }
   }
   // The original assertions run before cleanup; also prove that the real
   // release did not activate a stale footer link or navigate afterwards.
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await expect(page).toHaveURL(originalURL);
   await expect(page.locator('html')).toHaveAttribute('lang','fr');
   await expect(page.locator('#main')).toHaveAttribute('lang','fr');
   await expect(page.locator('#main .initial')).toHaveCount(0);
  });
 });

 test(`${entry}: footer support works after the initial French render has settled`,async({page,baseURL})=>{
  await pendingFrench(page,baseURL,entry,async({link,target,releaseAndLoad})=>{
   await releaseAndLoad();
   await expect(page.locator('html')).toHaveAttribute('lang','fr');
   await link.click();
   await expectFrenchSupport(page,target);
  });
 });
}
