import {test,expect} from './live-request-fixture.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';
import {sources} from '../../data.mjs';

await Promise.all(['ar','fr'].map(loadLanguage));

for(const language of ['en','ar','fr'])test('Publisher logos retain readable source links in '+language,async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./?lang='+language+'#rights/street');
 if(language!=='en')await page.evaluate(()=>{
  document.documentElement.style.setProperty('--reading-size','200%');
  document.documentElement.classList.add('reading-spacious','contrast-high');
 });
 const cards=['questioning','iccl'].map(id=>({source:sources[id],card:page.locator('a.source-card[href="'+sources[id].url+'"]')}));
 for(const {source,card} of cards){
  await expect(card).toHaveCount(1);
  await expect(card.locator(':scope > strong')).toContainText(source.title);
  await expect(card).toContainText(translateText(source.note,language));
  await expect(card).toHaveAttribute('target','_blank');
  await expect(card).toHaveAttribute('rel',/noopener/);
  await expect(card).toHaveAttribute('rel',/noreferrer/);
  const image=card.locator('.source-logo img');
  await expect(image).toHaveCount(1);
  await expect(image).toHaveAttribute('alt','');
  await expect.poll(()=>image.evaluate(image=>image.complete&&image.naturalWidth>0)).toBe(true);
 }
 for(const width of [320,390,1366]){
  await page.setViewportSize({width,height:900});
  for(const {card} of cards){
   await expect.poll(()=>card.evaluate(card=>{
    const image=card.querySelector('.source-logo img'),box=image.getBoundingClientRect(),link=card.getBoundingClientRect();
    const proportional=getComputedStyle(image).objectFit==='contain'||Math.abs(box.width-box.height*image.naturalWidth/image.naturalHeight)<1;
    return new URL(image.src).origin===location.origin&&box.width>0&&box.height>0&&proportional&&
     box.left>=link.left-1&&box.right<=link.right+1&&link.height>=44&&card.scrollWidth<=card.clientWidth+2&&
     [...card.querySelectorAll('strong,span:not(.sr-only)')].every(element=>element.scrollWidth<=element.clientWidth+2);
   }),language+' publisher card fits at '+width+'px').toBe(true);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
 }
 await cards[0].card.focus();
 await expect(cards[0].card).toBeFocused();
});

for(const path of ['./','garda/'])for(const language of ['en','ar','fr'])test(path+' starting-role cards stay clear and keyboard usable in '+language,async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(path+'?lang='+language+'#encounters/public/search');
 if(language!=='en')await page.evaluate(()=>{
  document.documentElement.style.setProperty('--reading-size','200%');
  document.documentElement.classList.add('reading-spacious','contrast-high');
 });
 const disclosure=page.locator('.setup-role > details'),summary=disclosure.locator(':scope > summary');
 const picker=disclosure.locator('.role-picker[role="group"]');
 await expect(disclosure).not.toHaveAttribute('open','');
 await summary.press('Enter');
 await expect(picker).toBeVisible();
 await expect(picker.locator('a')).toHaveCount(2);
 await expect(picker.locator('a[data-role-tone="public"]')).toHaveAttribute('aria-current','true');
 for(const width of [320,390,1366]){
  await page.setViewportSize({width,height:900});
  const layout=await picker.evaluate(picker=>{
   const links=[...picker.querySelectorAll('a')],boxes=links.map(link=>link.getBoundingClientRect());
   const overlap=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
   const wholeWords=label=>{
    const text=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);
    while(text.nextNode())for(const word of text.currentNode.textContent.matchAll(/\S+/gu)){
     const range=document.createRange();range.setStart(text.currentNode,word.index);range.setEnd(text.currentNode,word.index+word[0].length);
     if(new Set([...range.getClientRects()].map(box=>Math.round(box.top))).size>1)return false;
    }
    return true;
   };
   return {
    fits:picker.scrollWidth<=picker.clientWidth+2&&links.every(link=>{
     const box=link.getBoundingClientRect();
     return box.height>=44&&box.width>=44&&link.scrollWidth<=link.clientWidth+2&&
      [...link.querySelectorAll('.role-picker__label,.role-status')].every(text=>{
       const bounds=text.getBoundingClientRect();return text.scrollWidth<=text.clientWidth+2&&bounds.left>=box.left-1&&bounds.right<=box.right+1;
      });
    }),
    contentsSeparate:links.every(link=>{
     const pieces=[link.querySelector('.perspective-icon'),link.querySelector('.role-picker__label'),link.querySelector('.role-status')];
     return pieces.every(Boolean)&&pieces.every((piece,index)=>pieces.slice(index+1).every(other=>!overlap(piece.getBoundingClientRect(),other.getBoundingClientRect())));
    }),
    wholeWords:links.every(link=>wholeWords(link.querySelector('.role-picker__label'))),
    stacked:boxes[0].bottom<=boxes[1].top+1,
    sameRow:Math.abs(boxes[0].top-boxes[1].top)<1&&Math.abs(boxes[0].width-boxes[1].width)<1
   };
  });
  expect(layout.fits,language+' role choices fit at '+width+'px').toBe(true);
  expect(layout.contentsSeparate,'icon, label and selection status do not overlap').toBe(true);
  if(width<=390)expect(layout.stacked,'phone choices use separate full rows').toBe(true);
  if(width<=390)expect(layout.wholeWords,'phone role labels retain whole words at the selected reading size').toBe(true);
  if(width===1366&&language==='en')expect(layout.sameRow,'wide choices use balanced cards').toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
 }
 await summary.press('Space');
 await expect(picker).toBeHidden();
 await summary.press('Enter');
 await picker.locator('a[data-role-tone="garda"]').press('Enter');
 await expect(page).toHaveURL(/#encounters\/garda\/search$/);
 await expect(page.locator('.role-picker a[data-role-tone="garda"]')).toHaveAttribute('aria-current','true');
 await expect(page.locator('.topic-filter[aria-pressed="true"]')).toHaveText(translateText('Searches',language));
});
