import {test,expect} from '@playwright/test';
import {languages} from '../../locales/languages.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

const information='For more information go to';
const newTab='opens in a new tab';
const portfolio='https://samobrienolinger.github.io/SamOBrienOlinger/';

for(const path of ['./','garda/']){
 test(path+' About information link stays translated and accessible',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for(const {id,tag,dir} of languages){
   await test.step(id,async()=>{
    await loadLanguage(id);
    const prefix=translateText(information,id),hint=translateText(newTab,id);
    if(id!=='en'){
     expect(prefix).not.toBe(information);
     expect(hint).not.toBe(newTab);
    }
    await page.setViewportSize({width:320,height:844});
    await page.goto(path+'?lang='+id+'#about');
    await expect(page.locator('html')).toHaveAttribute('lang',tag);
    await expect(page.locator('html')).toHaveAttribute('dir',dir);
    const note=page.locator('.content-page .contribution-link');
    await expect(note).toBeVisible();
    await expect(note).toHaveText(`${prefix} Sam Tim Solutions (${hint})`);
    const link=note.locator('a');
    await expect(link).toHaveCount(1);
    await expect(link.locator('strong')).toBeVisible();
    await expect(link.locator('strong')).toHaveText('Sam Tim Solutions');
    await expect(link).toHaveAccessibleName(`Sam Tim Solutions (${hint})`);
    const description=link.locator('.sr-only');
    await expect(description).toHaveCount(1);
    await expect(description).toHaveText(`(${hint})`);
    await expect(description).toHaveAttribute('lang',tag);
    await expect(description).toHaveAttribute('dir',dir);
    await expect(link).toHaveAttribute('href',portfolio);
    await expect(link).toHaveAttribute('target','_blank');
    expect(await link.evaluate(anchor=>[...anchor.relList])).toEqual(expect.arrayContaining(['noopener','noreferrer']));
    await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
    for(const width of [320,1366]){
     await page.setViewportSize({width,height:844});
     await note.evaluate(element=>{
      const bounds=element.getBoundingClientRect();
      window.scrollTo({left:window.scrollX,top:window.scrollY+bounds.top-(window.innerHeight-bounds.height)/2,behavior:'instant'});
     });
     await expect.poll(()=>note.evaluate(element=>{
      const bounds=element.getBoundingClientRect(),viewport=document.documentElement.clientWidth;
      const paragraph={left:bounds.left,right:bounds.right,clientWidth:element.clientWidth,scrollWidth:element.scrollWidth};
      const rectangles=[...element.querySelector('a').getClientRects()].map(({left,right,width,height})=>({left,right,width,height}));
      // Inline layout can include empty continuation fragments, including in RTL text.
      const fragments=rectangles.filter(box=>box.width>0&&box.height>0),issues=[];
      if(paragraph.clientWidth<=0||paragraph.scrollWidth>paragraph.clientWidth+2)issues.push({issue:'paragraph is collapsed or scrolls horizontally',paragraph});
      if(paragraph.left< -1||paragraph.right>viewport+1)issues.push({issue:'paragraph leaves viewport',paragraph,viewport});
      if(!fragments.length)issues.push({issue:'link has no nonempty fragments',rectangles});
      for(const fragment of fragments){
       if(fragment.left<paragraph.left-1||fragment.right>paragraph.right+1)issues.push({issue:'link fragment leaves paragraph',paragraph,fragment});
      }
      return issues;
     }),{message:`${id} information link fits at ${width}px with enlarged text`}).toEqual([]);
    }
   });
  }
  expect(errors).toEqual([]);
 });
}
