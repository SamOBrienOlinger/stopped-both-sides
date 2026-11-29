import {expect,test} from '@playwright/test';
import {decodeState} from '../../encounters/engine.mjs';

for(const [path,role] of [['./','public'],['garda/','garda']]){
 test(`${role}: the opening action starts its first situation without setup`,async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [360,390,1366]){
   await page.setViewportSize({width,height:844});
   await page.goto(path+'?lang=en#play');
   const start=page.getByRole('button',{name:'Try your first situation',exact:true});
   await expect(start).toBeEnabled();
   await expect(start).toBeInViewport({ratio:1});
   await start.click();
   await expect(page).toHaveURL(/#encounter\//);
   const state=decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);
   expect(state?.id).toBe(role+'-street');
   expect(state?.role).toBe(role);
   expect(state?.history).toEqual([]);
   await expect(page.locator('[data-action="paired-answer"]').first()).toBeVisible();
  }
 });
}
