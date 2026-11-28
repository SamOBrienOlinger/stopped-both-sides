import {test,expect} from '@playwright/test';
import {languages} from '../../locales/languages.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=about-link-20261128';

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
     await expect.poll(()=>note.evaluate(element=>{
      const bounds=element.getBoundingClientRect(),viewport=document.documentElement.clientWidth;
      const fragments=[...element.querySelector('a').getClientRects()];
      return element.clientWidth>0&&element.scrollWidth<=element.clientWidth+2&&
       bounds.left>=-1&&bounds.right<=viewport+1&&fragments.length>0&&
       fragments.every(box=>box.width>0&&box.left>=bounds.left-1&&box.right<=bounds.right+1);
     }),{message:`${id} information link fits at ${width}px with enlarged text`}).toBe(true);
    }
   });
  }
  expect(errors).toEqual([]);
 });
}
