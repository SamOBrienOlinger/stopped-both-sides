import {test,expect} from './live-request-fixture.mjs';
import {encounters} from '../../encounters/catalog.mjs?v=site-repairs-20261125';
import {startEncounter,stateHash} from '../../encounters/engine.mjs?v=site-repairs-20261125';

const cast={public:'public-8',garda:'garda-9'};
const sceneSelector='.paired-scene-lead>.encounter-scene';

async function expectReadingOrder(page){
 await expect.poll(()=>page.evaluate(()=>{
  const main=document.querySelector('#main');
  const lead=main?.querySelector('.scene-explorer .paired-scene-lead');
  const context=main?.querySelector(':scope>.paired-game .decision-context');
  const choices=main?.querySelector(':scope>.paired-game .decision-choices');
  if(!lead||!context||!choices)return {present:false,order:false,contained:false,oneScene:false,fullWidth:false};
  const rect=node=>node.getBoundingClientRect();
  const art=rect(lead),story=rect(context),responses=rect(choices),root=rect(main);
  const oneScene=lead.querySelectorAll(':scope>.encounter-scene').length===1&&
    main.querySelectorAll(':scope>.paired-game .encounter-scene').length===1;
  const columns=story.right<=responses.left+1||responses.right<=story.left+1;
  return {
   present:true,
   order:Boolean(context.compareDocumentPosition(lead)&Node.DOCUMENT_POSITION_FOLLOWING)&&
    Boolean(lead.compareDocumentPosition(choices)&Node.DOCUMENT_POSITION_FOLLOWING)&&
    story.bottom<=art.top+1&&
    (columns?Math.abs(story.top-responses.top)<=2:art.bottom<=responses.top+1),
   contained:art.left>=root.left-2&&art.right<=root.right+2,
   oneScene,
   fullWidth:document.documentElement.scrollWidth<=document.documentElement.clientWidth+2
  };
 }),{message:'context and its scene precede responses in reading order and sit beside them on desktop, without overflow'}).toEqual({
  present:true,order:true,contained:true,oneScene:true,fullWidth:true
 });
}

for(const path of ['./','garda/']){
 const role=path==='garda/'?'garda':'public';
 test(path+' all shared situations pair their scene with context beside or before the response panel',async({page})=>{
  test.setTimeout(240000);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const id of Object.keys(encounters)){
   await page.setViewportSize({width:320,height:900});
   await page.goto(path+stateHash(startEncounter(id,role,{cast})),{waitUntil:'domcontentloaded'});
   await expect(page.locator(sceneSelector)).toBeVisible();
   await expectReadingOrder(page);
   await page.setViewportSize({width:1366,height:900});
   await expectReadingOrder(page);
  }
  await page.locator('[data-action="paired-switch"]').click();
  await expectReadingOrder(page);
  await page.locator('[data-action="paired-answer"]').first().click();
  await expectReadingOrder(page);
 });
 test(path+' responsive scene order across breakpoints, 200% reading text and RTL',async({page})=>{
  test.setTimeout(180000);
  await page.emulateMedia({reducedMotion:'reduce'});
  const sizes=[[320,900],[375,812],[390,844],[430,932],[568,320],[660,900],[768,1024],[1024,768],[1366,900],[1920,1080],[2560,1440]];
  for(const language of ['en','ar']){
   await page.goto(path+'?lang='+language+stateHash(startEncounter('public-search',role,{cast})),{waitUntil:'domcontentloaded'});
   await expect(page.locator(sceneSelector)).toBeVisible();
   await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    await expectReadingOrder(page);
    await expect(page.locator(sceneSelector+' .scene-character-label')).toHaveCount(2);
   }
   const button=page.locator(sceneSelector+' button[data-scene-label-role="public"]');
   await button.click();
   await expect(page.locator('#scene-character-dialog')).toBeVisible();
   await page.keyboard.press('Escape');
   await expect(page.locator('#scene-character-dialog')).toBeHidden();
   await expect(button).toBeFocused();
  }
 });
}
