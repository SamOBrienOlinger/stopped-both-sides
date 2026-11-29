import {expect,test} from '@playwright/test';
import {startEncounter,answer,stateHash,decodeState} from '../../encounters/engine.mjs?v=site-repairs-20261125';
import {expectControlsFit} from './control-layout.mjs';

// Includes phone, tablet, simulated foldable, laptop and ultrawide CSS viewports.
// Browser viewport emulation is not a physical-device or native-zoom test.
const viewports=[
 [320,568],[360,780],[390,844],[430,932],[540,720],[600,900],
 [673,841],[768,1024],[820,1180],[1024,768],[1280,800],
 [1440,900],[1920,1080],[2560,1440],[3440,1440],
 [568,320],[844,390],[932,430],[1024,600]
];
const roles=[['./','public'],['garda/','garda']];
const current=page=>decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);

async function expectNoPageOverflow(page,description){
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),
  {message:description+' has no document-wide horizontal overflow',timeout:10000}).toBe(true);
 const geometry=await page.evaluate(()=>({
  content:document.documentElement.scrollWidth,
  viewport:document.documentElement.clientWidth,
  clipped:[...document.querySelectorAll('#main h1,#main h2,#main h3,#main p,#main summary')]
   .filter(element=>element.getClientRects().length && element.scrollWidth>element.clientWidth+2)
   .map(element=>({tag:element.tagName,text:(element.textContent||'').trim().slice(0,70)}))
 }));
 expect(geometry.content,description+': document has horizontal overflow').toBeLessThanOrEqual(geometry.viewport+2);
 expect(geometry.clipped,description+': important text is clipped').toEqual([]);
}

for(const [entry,role] of roles){
 for(const lang of ['en','ar']){
  test(role+' '+lang+': phone-to-ultrawide, foldable-like and rotated layouts',async({page})=>{
   test.setTimeout(180000);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.goto(entry+'?lang='+lang+'#play');
   await expect(page.locator('html')).toHaveAttribute('lang',lang==='ar'?'ar':'en-IE');
   if(lang==='ar')await expect(page.locator('html')).toHaveAttribute('dir','rtl');
   await page.evaluate(()=>document.fonts.ready);
   for(const [width,height] of viewports){
    await page.setViewportSize({width,height});
    await expect(page.locator('#main h1').first()).toBeVisible();
    await expectNoPageOverflow(page,role+' '+lang+' homepage '+width+'x'+height);
   }
   const saved=answer(startEncounter('public-search',role),0);
   await page.goto(entry+'?lang='+lang+stateHash(saved));
   await expect(page.locator('#feedback')).toBeVisible();
   for(const [width,height] of viewports){
    await page.setViewportSize({width,height});
    await expect(page.locator('#scene-title')).toBeVisible();
    await expectNoPageOverflow(page,role+' '+lang+' decision '+width+'x'+height);
    expect(current(page),role+' '+lang+' retains the answer on '+width+'x'+height).toEqual(saved);
    if([320,540,673,820,1920].includes(width) && height>500)
     await expectControlsFit(page,role+' '+lang+' decision controls '+width+'x'+height);
   }
   // Comparison is independently scrollable on short/wide and narrow/tall viewports.
   await page.setViewportSize({width:390,height:844});
   await page.locator('[data-action="paired-compare"]').click();
   const comparison=page.locator('.decision-comparison');
   await expect(comparison).toHaveAttribute('open','');
   for(const [width,height] of [[320,568],[540,720],[673,841],[844,390]]){
    await page.setViewportSize({width,height});
    await expectNoPageOverflow(page,role+' '+lang+' comparison '+width+'x'+height);
    expect(current(page)).toEqual(saved);
   }
  });
 }

 test(role+': extreme reflow and repeated portrait-landscape rotation preserve progress',async({page})=>{
  test.setTimeout(120000);
  await page.emulateMedia({reducedMotion:'reduce'});
  const saved=answer(startEncounter('public-search',role),0);
  await page.goto(entry+'?lang=en'+stateHash(saved));
  await expect(page.locator('#feedback')).toBeVisible();
  // 320 CSS px approximates the *reflow width* at 400% browser zoom on a
  // 1280 CSS px desktop. It does not emulate browser zoom itself.
  // Increase root and application reading text as an additional stress test.
  await page.evaluate(()=>{
   document.documentElement.style.fontSize='200%';
   document.documentElement.style.setProperty('--reading-size','200%');
   document.documentElement.classList.add('reading-spacious');
  });
  for(const [width,height] of [[320,900],[568,320],[320,900],[844,390],[390,844],[540,720]]){
   await page.setViewportSize({width,height});
   await expect(page.locator('#scene-title')).toBeVisible();
   await expectNoPageOverflow(page,role+' enlarged text '+width+'x'+height);
   expect(current(page)).toEqual(saved);
  }
  await page.setViewportSize({width:390,height:844});
  const switchGeometry=await page.locator('.role-switch-button').evaluate(button=>{
   const label=button.querySelector('span'),buttonBox=button.getBoundingClientRect(),labelBox=label?.getBoundingClientRect();
   const range=document.createRange();range.selectNodeContents(label);
   const rect=box=>({top:box.top,bottom:box.bottom,left:box.left,right:box.right,height:box.height,width:box.width});
   const describe=element=>{const style=getComputedStyle(element);return {display:style.display,fontSize:style.fontSize,lineHeight:style.lineHeight,paddingTop:style.paddingTop,paddingBottom:style.paddingBottom,boxSizing:style.boxSizing,overflowY:style.overflowY,minHeight:style.minHeight,height:style.height}};
   return {button:rect(buttonBox),label:rect(labelBox),ranges:[...range.getClientRects()].map(rect),buttonStyle:describe(button),labelStyle:describe(label),scrollHeight:button.scrollHeight,clientHeight:button.clientHeight,rootFont:getComputedStyle(document.documentElement).fontSize};
  });
  console.log('RESPONSIVE_SWITCH_GEOMETRY '+role+' '+JSON.stringify(switchGeometry));
  await expectControlsFit(page,role+' enlarged text after repeated rotation');
 });
}
