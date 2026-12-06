import {test,expect} from '@playwright/test';
import {startEncounter,answer,continueEncounter,stateHash} from '../../encounters/engine.mjs';
for(const path of ['./','garda/'])test(path+' decision journey grows, compares and revisits',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const hash=stateHash(startEncounter('discrimination-colleague-race','garda'));
 await page.goto(path+'?lang=en'+hash);
 const map=page.locator('.decision-journey');
 await expect(map.locator('.journey-stage')).toHaveCount(1);
 await expect(map.locator('.journey-response')).toHaveCount(0);
 await map.locator(':scope>summary').click();
 await page.locator('.choices .choice').first().click();
 await expect(map.locator('.journey-selected')).toHaveCount(1);
 await page.locator('[data-action="paired-next"]').click();
 await expect(map.locator('.journey-stage')).toHaveCount(2);
 await expect(map.locator('.journey-taken')).toHaveCount(1);
 await page.locator('.choices .choice').last().click();
 await page.locator('[data-action="paired-next"]').click();
 await expect(page.locator('.journey-recap .journey-stage')).toHaveCount(3);
 await expect(map.locator('.journey-taken')).toHaveCount(2);
 await expect(map.locator('.journey-alternative').first()).toBeVisible();
 await map.locator('.journey-revisit summary').first().click();
 await map.locator('[data-action="paired-journey-revisit"]').first().click();
 await expect(map.locator('.journey-stage')).toHaveCount(1);
 await expect(map.locator('.journey-response')).toHaveCount(0);
});

for(const path of ['./','garda/'])test(path+' Arabic journey starts at the first decision with enlarged text',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 let state=startEncounter('public-street','public');
 for(let step=0;step<12&&!state.complete;step++)state=continueEncounter(answer(state,0));
 expect(state.complete).toBe(true);
 await page.goto(path+'?lang=ar'+stateHash(state));
 await expect(page.locator('html')).toHaveAttribute('dir','rtl');
 const scroll=page.locator('.journey-recap .journey-scroll');
 await expect(scroll).toBeVisible();
 await page.evaluate(async()=>{await document.fonts.ready;document.documentElement.style.setProperty('--reading-size','200%');});
 const layout=await scroll.evaluate(element=>{
  const first=element.querySelector('.journey-stage-card'),next=element.querySelectorAll('.journey-stage-card')[1];
  const bounds=element.getBoundingClientRect(),card=first.getBoundingClientRect();
  return {firstVisible:card.left>=bounds.left-1&&card.right<=bounds.right+1,
   nextToTheRight:next.getBoundingClientRect().left>card.right,
   readingDirection:getComputedStyle(first).direction,
   overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+2};
 });
 expect(layout).toEqual({firstVisible:true,nextToTheRight:true,readingDirection:'rtl',overflow:false});
 await scroll.focus();
 await page.keyboard.press('ArrowRight');
 await expect.poll(()=>scroll.evaluate(element=>element.scrollLeft)).toBeGreaterThan(0);
});
