import {test,expect} from './live-request-fixture.mjs';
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
 await expect(map.locator('.tap-icon')).toHaveCount(0);
 await expect(map.locator('.journey-destination-arrow')).toHaveText('→');
 await page.locator('[data-action="paired-next"]').click();
 await expect(map.locator('.journey-stage')).toHaveCount(2);
 await expect(map.locator('.journey-taken')).toHaveCount(1);
 await expect(map.locator('.tap-icon')).toHaveCount(0);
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

for(const path of ['./','garda/'])test(path+' variation notice text contrasts with its surface',async({page})=>{
 let state=startEncounter('public-street','public');
 // Find a genuine authored route to the variation; never forge history.
 const queue=[state],seen=new Set();
 while(queue.length){
  const candidate=queue.shift();
  if(candidate.nodeId==='street-details'){state=candidate;break;}
  if(candidate.complete||seen.has(candidate.nodeId))continue;
  seen.add(candidate.nodeId);
  for(let i=0;i<8;i++){const selected=answer(candidate,i);if(selected!==candidate)queue.push(continueEncounter(selected));}
 }
 expect(state.nodeId).toBe('street-details');
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:844});
  await page.goto(path+'?lang=en'+stateHash(state));
  const notice=page.locator('.variation-notice p');
  await expect(notice).toBeVisible();
  const contrast=await notice.evaluate(p=>{
   const luminance=color=>{
    const rgb=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
   };
   const fg=luminance(getComputedStyle(p).color),bg=luminance(getComputedStyle(p.parentElement).backgroundColor);
   return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
 }
});

for(const path of ['./','garda/'])test(path+' single-role journey restores progress and revisits a different branch by keyboard',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(path+'?lang=en#scenario/street');
 const map=page.locator('.decision-journey');
 const disclosure=map.locator(':scope>summary');
 const openWithKeyboard=async()=>{
  await disclosure.focus();
  await expect(disclosure).toBeFocused();
  if(!await map.evaluate(el=>el.open))await page.keyboard.press('Enter');
  await expect(map).toHaveJSProperty('open',true);
 };
 await expect(map.locator('.journey-stage')).toHaveCount(1);
 await openWithKeyboard();
 const firstTitle=await map.locator('.journey-stage h3').first().innerText();
 await page.locator('.choices .choice').first().click();
 await expect(map.locator('.journey-selected')).toHaveCount(1);
 await page.locator('button[data-action="next"]').click();
 await expect(map.locator('.journey-stage')).toHaveCount(2);
 await expect(map.locator('.journey-taken')).toHaveCount(1);
 const firstDestination=await map.locator('.journey-stage h3').nth(1).innerText();
 await page.reload();
 await expect(map.locator('.journey-stage')).toHaveCount(2);
 await openWithKeyboard();
 await expect(map.locator('.journey-stage h3').nth(1)).toHaveText(firstDestination);
 await expect(map.locator('.journey-taken')).toHaveCount(1);
 let completed=1;
 for(let i=0;i<12;i++){
  if(await page.locator('.journey-recap').count())break;
  await page.locator('.choices .choice').first().click();
  await page.locator('button[data-action="next"]').click();
  completed++;
 }
 await expect(page.locator('.journey-recap')).toBeVisible();
 await expect(map.locator('.journey-taken')).toHaveCount(completed);
 await expect(map.locator('.journey-stage')).toHaveCount(completed+1);
 await page.reload();
 await expect(page.locator('.journey-recap')).toBeVisible();
 await expect(map.locator('.journey-taken')).toHaveCount(completed);
 const revisit=map.locator('.journey-revisit').first();
 await revisit.locator('summary').focus();
 await page.keyboard.press('Enter');
 await expect(revisit).toHaveJSProperty('open',true);
 const confirm=revisit.locator('button[data-action="journey-practice-revisit"]');
 await expect(confirm).toBeVisible();
 await expect(map.locator('.journey-taken')).toHaveCount(completed);
 await confirm.focus();
 await page.keyboard.press('Enter');
 await expect(map.locator('.journey-stage')).toHaveCount(1);
 await expect(map.locator('.journey-response')).toHaveCount(0);
 await openWithKeyboard();
 await expect(map.locator('.journey-stage h3').first()).toHaveText(firstTitle);
 await page.reload();
 await expect(map.locator('.journey-stage')).toHaveCount(1);
 await expect(map.locator('.journey-response')).toHaveCount(0);
 await openWithKeyboard();
 await page.locator('.choices .choice').nth(1).click();
 await expect(map.locator('.journey-selected')).toHaveCount(1);
 await page.locator('button[data-action="next"]').click();
 await expect(map.locator('.journey-stage')).toHaveCount(2);
 await expect(map.locator('.journey-stage h3').nth(1)).not.toHaveText(firstDestination);
 await expect(map.locator('.journey-taken')).toHaveCount(1);
 await page.reload();
 await expect(map.locator('.journey-stage')).toHaveCount(2);
 await openWithKeyboard();
 await expect(map.locator('.journey-stage h3').nth(1)).not.toHaveText(firstDestination);
});
