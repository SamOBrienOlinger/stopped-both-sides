// Compare rendered English About text, with identical browser/viewport/settings.
// Serve the baseline and candidate separately; this script never publishes them.
import {chromium} from '@playwright/test';
import {parseArgs} from 'node:util';

const {values}=parseArgs({options:{baseline:{type:'string'},candidate:{type:'string'}}});
if(!values.baseline||!values.candidate)throw new Error('Provide --baseline and --candidate project-root URLs, each ending in /.');
const browser=await chromium.launch();
try{
 const results=[];
 for(const role of ['public','garda'])for(const revision of ['baseline','candidate']){
  const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});
  const url=new URL(role==='public'?'./':'garda/',values[revision]);url.search='?lang=en';url.hash='about';
  await page.goto(url.href);await page.locator('.about-redesign').waitFor();await page.evaluate(()=>document.fonts.ready);
  const measure=()=>page.locator('.about-redesign').evaluate(root=>{
   const words=[],explanatory=[];const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   while(walk.nextNode()){
    const node=walk.currentNode,element=node.parentElement;
    if(element.closest('.sr-only,.learning-cycle-description,[aria-hidden="true"],script,style'))continue;
    if(getComputedStyle(element).visibility==='hidden')continue;
    const range=document.createRange();range.selectNodeContents(node);
    if(!range.getClientRects().length)continue;
    words.push(node.textContent.trim());
    if(element.closest('p,li'))explanatory.push(node.textContent.trim());
   }
   const count=items=>items.join(' ').split(/\s+/).filter(Boolean).length;
   return {allVisible:count(words),explanatory:count(explanatory)};
  });
  const closed=await measure();
  await page.locator('.about-redesign details').evaluateAll(elements=>elements.forEach(element=>element.open=true));
  results.push({role,revision,closed,expanded:await measure()});await page.close();
 }
 console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
