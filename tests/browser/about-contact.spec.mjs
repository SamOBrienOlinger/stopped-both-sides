import {test,expect} from './live-request-fixture.mjs';
import {languages} from '../../locales/languages.mjs';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

const portfolio='https://samobrienolinger.github.io/SamOBrienOlinger/';

for(const path of ['./','garda/']){
 test(path+' retired creator links open About without the removed section in every language',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for(const {id,tag,dir} of languages){
   await test.step(id,async()=>{
    await loadLanguage(id);
    await page.setViewportSize({width:320,height:844});
    await page.goto(path+'?lang='+id+'#about/creator');
    await expect(page.locator('html')).toHaveAttribute('lang',tag);
    await expect(page.locator('html')).toHaveAttribute('dir',dir);
    const about=page.locator('.about-redesign');
    await expect(about).toBeVisible();
    await expect(about.locator('.about-creator,.contribution-link')).toHaveCount(0);
    await expect(about.getByRole('heading',{name:translateText('About the creator',id),exact:true})).toHaveCount(0);
    await expect(about.locator('.about-section-nav a')).toHaveCount(5);
    await expect(about.locator('a[href="#about/creator"]')).toHaveCount(0);
    await expect(page.locator('#game-title')).toBeInViewport();
    const credit=page.locator('.footer-creator');
    await expect(credit).toHaveAttribute('href',portfolio);
    await expect(credit).toHaveAttribute('target','_blank');
    expect(await credit.evaluate(anchor=>[...anchor.relList])).toEqual(expect.arrayContaining(['noopener','noreferrer']));
   });
  }
  expect(errors).toEqual([]);
 });
}
