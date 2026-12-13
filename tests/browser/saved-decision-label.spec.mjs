import {test,expect} from './live-request-fixture.mjs';
import {startEncounter} from '../../encounters/engine.mjs?v=redesign-20261128';
import {emptyProgress,recordProgress,packProgress,progressStorageKey} from '../../encounters/progress.mjs?v=civic-redesign-20261129-1';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

for(const role of ['public','garda'])test(role+' saved decision label and number stay together on mobile',async({page})=>{
 const progress=packProgress(recordProgress(emptyProgress(),startEncounter('garda-communication','garda')));
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:progressStorageKey(role),value:progress});
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const language of ['en','fr','ar']){
  await loadLanguage(language);
  await page.goto((role==='garda'?'garda/':'./')+'?lang='+language+'#about/learning');
  const label=page.locator('.flow-save .decision-number');
  await expect(label).toHaveCount(1);
  await expect(label.locator('span')).toHaveText(translateText('Decision',language));
  for(const size of [100,150])for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   await page.evaluate(size=>{
    document.documentElement.style.setProperty('--reading-size',size+'%');
    document.documentElement.classList.toggle('reading-spacious',size>100);
    document.documentElement.classList.toggle('contrast-high',size>100);
   },size);
   await expect.poll(()=>label.evaluate(element=>{
    const range=document.createRange();range.selectNodeContents(element);
    const fragments=[...range.getClientRects()].filter(box=>box.width>0&&box.height>0);
    const parent=element.closest('.flow-save-copy'),bounds=parent.getBoundingClientRect();
    // Wrapped text occupies non-overlapping line boxes. Bidi runs may have
    // several fragments on the same line, so do not equate fragment count
    // with line count or measure clientWidth on an inline span.
    const oneLine=fragments.length>0&&Math.max(...fragments.map(box=>box.top))<Math.min(...fragments.map(box=>box.bottom));
    return {oneLine,fits:parent.scrollWidth<=parent.clientWidth+2&&fragments.every(box=>box.left>=bounds.left-1&&box.right<=bounds.right+1),viewport:document.documentElement.scrollWidth<=document.documentElement.clientWidth+2};
   }),{message:`${role}/${language}: decision label fits together at ${width}px and ${size}%`}).toEqual({oneLine:true,fits:true,viewport:true});
  }
 }
});
