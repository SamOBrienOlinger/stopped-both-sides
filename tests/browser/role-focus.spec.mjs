import {expect,test} from './live-request-fixture.mjs';
import {decodeState} from '../../encounters/engine.mjs';

const read=page=>decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);
const settled=page=>page.evaluate(async()=>{
 await document.fonts.ready;
 // Captions are positioned on a frame after the scene is replaced. Allow
 // that layout, native scroll anchoring and the following paint to finish.
 for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
});
async function checkQuestion(page){
 await settled(page);
 const title=page.locator('#choice-title');
 await expect(title).toBeFocused();
 const bounds=await title.evaluate(el=>{
  const header=document.querySelector('.header'),box=el.getBoundingClientRect();
  const edge=['sticky','fixed'].includes(getComputedStyle(header).position)?header.getBoundingClientRect().bottom:0;
  return {role:document.querySelector('#decision-role').getBoundingClientRect().top,top:box.top,bottom:box.bottom,edge,viewport:innerHeight,scrollY};
 });
 expect(bounds.role,JSON.stringify(bounds)).toBeGreaterThanOrEqual(bounds.edge);
 expect(bounds.top,JSON.stringify(bounds)).toBeGreaterThanOrEqual(bounds.edge);
 expect(bounds.bottom,JSON.stringify(bounds)).toBeLessThanOrEqual(bounds.viewport);
}

test.use({hasTouch:true,reducedMotion:'reduce'});
for(const [width,height] of [[390,844],[320,640],[768,1024],[1024,768],[1366,768]]){
 test('role change keeps the question clear of navigation at '+width+'px',async({page})=>{
  await page.setViewportSize({width,height});
  await page.goto('./?lang=en');
  const activate=locator=>width<1000?locator.tap():locator.click();
  await activate(page.locator('.poster-first-step'));
  await page.locator('#choice-title').waitFor();
  const jump=page.locator('[data-decision-jump]');
  if(await jump.isVisible())await activate(jump);
  const choices=page.locator('[data-action="paired-answer"]');
  await activate(choices.nth(1));
  const first=read(page);
  expect(first.answers).toEqual({public:1,garda:null});
  const story=await page.locator('.decision-context .story-text').allTextContents();
  await page.evaluate(()=>{
   document.querySelector('[data-action="paired-guide-switch"]').addEventListener('click',()=>{
    // Register before the delegated handler so a later repair cannot hide
    // an intermediate frame behind the sticky header.
    window.questionFrames=[];
    requestAnimationFrame(function sample(){
     const q=document.querySelector('#choice-title').getBoundingClientRect();
     const edge=document.querySelector('.header').getBoundingClientRect().bottom;
     window.questionFrames.push(q.top-edge);
     if(window.questionFrames.length<3)requestAnimationFrame(sample);
    });
   },{once:true});
  });
  await activate(page.locator('[data-action="paired-guide-switch"]'));
  await checkQuestion(page);
  const frames=await page.evaluate(()=>window.questionFrames);
  expect(frames).toHaveLength(3);
  expect(Math.min(...frames)).toBeGreaterThanOrEqual(0);
  await page.keyboard.press('Tab');
  await expect(choices.first()).toBeFocused();
  await expect(choices.first()).toBeInViewport();
  const toggle=page.locator('[data-action="paired-switch"]');
  expect(read(page)).toEqual({...first,role:'garda'});
  for(const role of ['public','garda']){
   if(role==='public')await activate(toggle);
   else await toggle.press('Enter');
   await checkQuestion(page);
   expect(read(page)).toEqual({...first,role});
   expect(await page.locator('.decision-context .story-text').allTextContents()).toEqual(story);
  }
  await activate(choices.first());
  await page.locator('[data-action="paired-change"]').press('Enter');
  await checkQuestion(page);
  expect(read(page)).toEqual({...first,role:'garda'});
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await settled(page);
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  await activate(choices.first());
  const saved=read(page);
  await activate(page.locator('[data-action="paired-next"]'));
  await expect(page.locator('[data-action="paired-back"]')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#scene-title')).toBeFocused();
  expect(read(page)).toEqual(saved);
 });
}
