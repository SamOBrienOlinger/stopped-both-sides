import {expect,test} from './live-request-fixture.mjs';
import {startEncounter,stateHash} from '../../encounters/engine.mjs?v=site-repairs-20261125';

for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
 test.describe('Homepage loading at '+viewport.width+'px',()=>{
  test.use({viewport,reducedMotion:'no-preference'});
  for(const path of ['./','garda/']){
   test(path+' reserves the first viewport before the application starts',async({page})=>{
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    let release;
    const gate=new Promise(resolve=>{release=resolve;});
    await page.route(url=>url.pathname.endsWith('/app.mjs'),async route=>{
     await gate;
     await route.continue();
    });
    try{
     await page.goto(path+'?lang=en#play',{waitUntil:'commit'});
     const hero=page.locator('[data-initial-poster] .poster-hero');
     for(const button of ['.poster-first-step','.poster-other-start']){
      await expect(hero.locator(button)).toBeDisabled();
      await expect(hero.locator(button)).toHaveAttribute('aria-describedby','loading');
     }
     await expect(hero.locator('h1')).toBeInViewport();
     await expect.poll(()=>hero.locator('.scene-backdrop img').evaluate(image=>image.complete&&image.naturalWidth>0)).toBe(true);
     await expect(hero.locator('h1')).toHaveAttribute('data-landing-reveal','complete');
     await hero.evaluate(element=>{
      window.__initialHero=element;
      const bounds=element.getBoundingClientRect();
      window.__initialHeroSize={width:bounds.width,height:bounds.height};
      window.__titleReplayed=false;
      const title=element.querySelector('h1');
      new MutationObserver(()=>{if(title.dataset.landingReveal!=='complete')window.__titleReplayed=true;})
       .observe(title,{attributes:true,attributeFilter:['data-landing-reveal']});
     });
     await expect(page.locator('#loading')).toBeVisible();
     const footer=page.locator('footer');
     await expect(footer).toBeVisible();
     await expect.poll(()=>footer.evaluate(el=>el.getBoundingClientRect().top-innerHeight),
      {message:'the footer only appears after scrolling, including during startup'}).toBeGreaterThanOrEqual(-1);
    }finally{release();}
    await expect(page.locator('#loading')).toHaveCount(0);
    await expect(page.locator('.poster-hero h1')).toBeVisible();
    expect(await page.locator('.poster-hero').evaluate(element=>element===window.__initialHero)).toBe(true);
    await expect(page.locator('.poster-hero .poster-first-step')).toBeEnabled();
    await expect(page.locator('.poster-hero .poster-other-start')).toBeEnabled();
    await expect(page.locator('.hero-start button[aria-describedby],.hero-start button[aria-busy]')).toHaveCount(0);
    await expect.poll(()=>page.locator('.poster-hero').evaluate(element=>{
     const bounds=element.getBoundingClientRect(),initial=window.__initialHeroSize;
     return Math.max(Math.abs(bounds.width-initial.width),Math.abs(bounds.height-initial.height));
    }),{message:'completing the homepage preserves the painted hero dimensions'}).toBeLessThanOrEqual(1);
    await expect(page.locator('.reference-landing .perspective-card')).toHaveCount(2);
    expect(await page.evaluate(()=>window.__titleReplayed)).toBe(false);
    expect(errors).toEqual([]);
   });
  }
 });
}

async function checkPosterContrast(page){
 const ratios=await page.locator('.poster-hero h1,.hero-intro,.hero-start button,.poster-browse').evaluateAll(elements=>{
  const luminance=colour=>colour.match(/\d+/g).slice(0,3).map(value=>Number(value)/255)
   .map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4)
   .reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
  return elements.map(el=>{
   let surface=el;
   while(surface.parentElement&&getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)')surface=surface.parentElement;
   const fg=luminance(getComputedStyle(el).color),bg=luminance(getComputedStyle(surface).backgroundColor);
   return [el.textContent,(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)];
  });
 });
 expect(ratios.map(([label])=>label)).toContain('Browse situations');
 for(const [label,ratio] of ratios)expect(ratio,label).toBeGreaterThanOrEqual(7);
}

test('The first home paint respects saved contrast and motion settings',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('garda-encounter-reading-v1:public',JSON.stringify({contrast:'high',spacing:true,motion:true}));
 });
 let release;
 const gate=new Promise(resolve=>{release=resolve;});
 await page.route(url=>url.pathname.endsWith('/app.mjs'),async route=>{await gate;await route.continue();});
 try{
  await page.goto('./?lang=en#play',{waitUntil:'commit'});
  await expect(page.locator('[data-initial-poster] .poster-hero h1')).toBeInViewport();
  await expect(page.locator('html')).toHaveClass(/contrast-high/);
  await expect(page.locator('html')).toHaveClass(/reading-spacious/);
  await expect(page.locator('html')).toHaveClass(/motion-reduce/);
  await expect(page.locator('.poster-hero .scene-backdrop')).toBeHidden();
  await expect(page.locator('.poster-hero [data-landing-reveal]')).toHaveCount(0);
  await checkPosterContrast(page);
 }finally{release();}
 await expect(page.locator('#loading')).toHaveCount(0);
 await expect(page.locator('.poster-hero h1')).toHaveCSS('opacity','1');
 await checkPosterContrast(page);
});

for(const [url,title] of [['./?lang=en#rights','Human and Civil Rights & sources'],['garda/?lang=en#evidence','Evidence & sources']]){
 test('Keyboard skip preserves the loading reference route '+url,async({page})=>{
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  await page.route(url=>url.pathname.endsWith('/app.mjs'),async route=>{
   await gate;
   await route.continue();
  });
  try{
   await page.goto(url,{waitUntil:'commit'});
   await expect(page.locator('#loading')).toBeVisible();
   await page.keyboard.press('Tab');
   await expect(page.locator('.skip')).toBeFocused();
   await page.keyboard.press('Enter');
   await expect(page.locator('#main')).toBeFocused();
   expect(new URL(page.url()).hash).toBe(url.slice(url.indexOf('#')));
  }finally{release();}
  await expect(page.locator('#main h1')).toHaveText(title);
  await expect(page.locator('#main')).toBeFocused();
 });
}

test.describe('Cold mobile match encounter',()=>{
 test.use({viewport:{width:390,height:844},deviceScaleFactor:2});
 test('loads the three characters within the mobile artwork budget',async({page,baseURL})=>{
  const errors=[],requests=[];
  const origin=new URL(baseURL).origin;
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{
   if(response.request().resourceType()==='image'&&new URL(response.url()).origin===origin)requests.push(response);
  });
  const state=startEncounter('discrimination-race','garda',{cast:{public:'public-1',garda:'garda-4'}});
  await page.goto('garda/?lang=en'+stateHash(state));
  const stage=page.locator('.encounter-scene[data-scene-id="discrimination-race/opening"] .scene-stage');
  await stage.scrollIntoViewIfNeeded();
  const actors=stage.locator('.scene-actor img');
  await expect(actors).toHaveCount(3);
  const sources=await actors.evaluateAll(async images=>{
   await Promise.all(images.map(image=>image.decode()));
   return images.map(image=>image.currentSrc);
  });
  expect(new Set(sources).size,'three distinct character images actually decoded').toBe(3);
  await page.waitForLoadState('networkidle');
  const imageBytes=[];
  for(const response of requests){
   expect(response.ok(),response.url()).toBe(true);
   imageBytes.push({url:response.url(),bytes:(await response.body()).length});
  }
  for(const url of sources)expect(imageBytes.some(image=>image.url===url&&image.bytes>0),url).toBe(true);
  const total=imageBytes.reduce((sum,image)=>sum+image.bytes,0);
  const characters=imageBytes.filter(image=>sources.includes(image.url)).reduce((sum,image)=>sum+image.bytes,0);
  // Include issued requests for unused full-size fallbacks in the overall budget.
  expect(characters,JSON.stringify(imageBytes)).toBeLessThan(250_000);
  expect(total,JSON.stringify(imageBytes)).toBeLessThan(600_000);
  expect(errors).toEqual([]);
 });
});
