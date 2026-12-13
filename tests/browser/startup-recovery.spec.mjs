import {test,expect} from './live-request-fixture.mjs';
import {answer,startEncounter,stateHash,decodeState} from '../../encounters/engine.mjs?v=redesign-20261128';
import {emptyProgress,recordProgress,packProgress,unpackProgress,progressStorageKey} from '../../encounters/progress.mjs?v=civic-redesign-20261129-1';
import {preferencesStorageKey} from '../../accessibility/preferences.mjs?v=redesign-20261128';

const paths={public:'./',garda:'garda/'};
const cast={public:'public-2',garda:'garda-5'};
const title='This page could not finish loading.';

for(const role of ['public','garda'])test(`${role}: a failed startup dependency offers an accessible retry that retains the situation and saved progress`,async({page,baseURL})=>{
 const initial=answer(startEncounter('public-search',role,{cast}),0);
 const progress=recordProgress(emptyProgress(),initial);
 const progressKey=progressStorageKey(role),readingKey=preferencesStorageKey(role);
 const packed=packProgress(progress);
 const reading=JSON.stringify({language:'ar',size:150,contrast:'high',spacing:true,motion:true});
 const url=new URL(paths[role]+'?lang=ar'+stateHash(initial),baseURL).href;
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(({progressKey,readingKey,packed,reading})=>{
  // Seed once, not on reload: otherwise a broken retry could clear storage and
  // have that loss hidden by the test restoring the original records for it.
  if(sessionStorage.getItem('startup-recovery-test-seeded'))return;
  localStorage.setItem(progressKey,packed);
  localStorage.setItem(readingKey,reading);
  sessionStorage.setItem('startup-recovery-test-seeded','true');
 },{progressKey,readingKey,packed,reading});

 let fail=true,assetRequests=0,documents=0;
 page.on('request',request=>{if(request.isNavigationRequest()&&request.frame()===page.mainFrame())documents++;});
 await page.route('**/scene-layout.mjs*',async route=>{
  assetRequests++;
  if(fail)await route.fulfill({status:503,contentType:'text/plain',body:'Service unavailable: injected startup dependency failure.'});
  else await route.continue();
 });
 await page.goto(url,{waitUntil:'commit'});
 const recovery=page.locator('#startup-recovery');
 await expect(recovery.getByRole('heading',{name:title,exact:true})).toBeVisible();
 await expect(recovery).toHaveAttribute('lang','en-IE');
 await expect(recovery).toHaveAttribute('dir','ltr');
 await expect(recovery.getByRole('alert')).toHaveText('A file needed to open the site could not be loaded. Check your connection, then reload this page.');
 await expect(page.locator('#startup-recovery-title')).toBeFocused();
 await expect(page.locator('#loading')).toHaveCount(0);
 await expect(page).toHaveURL(url);
 expect(documents,'an asset failure must not automatically reload the document').toBe(1);
 expect(assetRequests).toBeGreaterThan(0);
 expect(await page.evaluate(key=>localStorage.getItem(key),progressKey)).toBe(packed);
 expect(await page.evaluate(key=>localStorage.getItem(key),readingKey)).toBe(reading);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);

 fail=false;
 const retry=recovery.getByRole('button',{name:'Reload page',exact:true});
 await retry.focus();
 await Promise.all([page.waitForNavigation({waitUntil:'commit'}),retry.press('Enter')]);
 await expect(page.locator('.paired-game')).toBeVisible();
 await expect(page.locator('#startup-recovery')).toHaveCount(0);
 await expect(page.locator('html')).toHaveAttribute('lang','ar');
 await expect(page.locator('html')).toHaveAttribute('dir','rtl');
 await expect(page.locator('html')).toHaveCSS('--reading-size','150%');
 expect(documents,'only the reader-triggered retry opens another document').toBe(2);
 expect(new URL(page.url()).searchParams.get('lang')).toBe('ar');
 expect(decodeState(new URL(page.url()).hash.slice(11).split('~')[0])).toEqual(initial);
 const restored=unpackProgress(await page.evaluate(key=>localStorage.getItem(key),progressKey));
 expect(restored.records).toEqual(progress.records);
 expect(decodeState(restored.last)).toEqual(initial);
 expect(await page.evaluate(key=>localStorage.getItem(key),readingKey)).toBe(reading);
});

test('an illustration failure does not replace a working homepage with startup recovery',async({page})=>{
 let failedImages=0;
 await page.route('**/poster-aisling.webp',route=>{
  failedImages++;
  return route.fulfill({status:503,contentType:'text/plain',body:'Service unavailable: injected image failure.'});
 });
 await page.goto('./?lang=en#play');
 await expect(page.locator('#loading')).toHaveCount(0);
 await expect(page.locator('.reference-landing .perspective-card')).toHaveCount(2);
 expect(failedImages,'the image-error boundary is exercised').toBeGreaterThan(0);
 await expect(page.locator('#startup-recovery')).toHaveCount(0);
});
