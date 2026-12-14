import {expect,test} from './live-request-fixture.mjs';
import {decodeState} from '../../encounters/engine.mjs';

for(const [path,role] of [['./','public'],['garda/','garda']]){
 test(`${role}: the opening action starts its first situation without setup`,async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [360,390,1366]){
   await page.setViewportSize({width,height:844});
   await page.goto(path+'?lang=en#play');
   const label=side=>side==='garda'?'Start as a Garda':'Start as a member of the public';
   const start=page.getByRole('button',{name:label(role),exact:true});
   const other=page.getByRole('button',{name:label(role==='public'?'garda':'public'),exact:true});
   await expect(other).toBeEnabled();
   const [one,two]=await Promise.all([start.boundingBox(),other.boundingBox()]);
   expect(Math.abs(one.width-two.width)).toBeLessThanOrEqual(1);
   expect(Math.abs(one.height-two.height)).toBeLessThanOrEqual(1);
   expect(Math.min(one.height,two.height)).toBeGreaterThanOrEqual(44);
   await expect(page.locator('.hero-start .poster-browse')).toHaveAttribute('href',new URL('#encounters/'+role,page.url()).href);
   await expect(start).toBeEnabled();
   await expect(start).toBeInViewport({ratio:1});
   await start.click();
   await expect(page).toHaveURL(/#encounter\//);
   const state=decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);
   expect(state?.id).toBe(role+'-street');
   expect(state?.role).toBe(role);
   expect(state?.history).toEqual([]);
   if(width<896){
    const orientation=page.locator('.decision-orientation');
    await expect(orientation).toBeVisible();
    await expect(orientation).toContainText(role==='garda'?'Exploring the Garda perspective':'Exploring the public perspective');
    await expect(orientation).toContainText('Decision 1');
    await expect(page.locator('#scene-title')).toBeInViewport({ratio:1});
    await expect(orientation).toBeInViewport({ratio:1});
    const position=await orientation.evaluate(element=>({
     top:element.getBoundingClientRect().top,
     bottom:element.getBoundingClientRect().bottom,
     titleBottom:document.querySelector('#scene-title').getBoundingClientRect().bottom,
     storyTop:document.querySelector('.decision-context .story-text').getBoundingClientRect().top
    }));
    expect(position.top).toBeGreaterThanOrEqual(position.titleBottom);
    expect(position.bottom).toBeLessThanOrEqual(position.storyTop);
   }
   await expect(page.locator('[data-action="paired-answer"]').first()).toBeVisible();
  }
 });
}
