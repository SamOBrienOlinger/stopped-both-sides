import {test,expect} from './live-request-fixture.mjs';
import {startEncounter,answer,continueEncounter,stateHash} from '../../encounters/engine.mjs?v=redesign-20261128';
import {loadLanguage,translateText} from '../../locales/translate.mjs?v=civic-redesign-20261129-1';

await Promise.all(['ar','fr'].map(loadLanguage));
const reflection='For reflection, not a test of professional competence or personal bias.';
const legacyReflection=reflection+' Your rights do not depend on your answers or score.';
const scoreExplanation='1 point for a choice that supports an appropriate resolution on these facts; 0 when the reasoning needs review. This measures learning, not personal bias.';
const scoreLimit='A score is not a measure of a person’s bias, a professional qualification or a prediction of a real encounter.';
const safeguards=[
 ['Perspective-taking does not mean equal power or blame.','Understanding each person’s viewpoint preserves differences in authority and accountability.'],
 ['Learning choices do not excuse misconduct.','A member of the public’s response never makes them responsible for someone else’s wrongdoing.'],
 ['Scores assess the exercise.','They do not measure someone’s worth or entitlement to rights.']
];
const profiles=[{language:'en',width:390,large:false},{language:'fr',width:320,large:true},{language:'ar',width:320,large:true}];

for(const role of ['public','garda'])for(const {language,width,large} of profiles)test(`${role}: learning safeguards stay in keyboard help, ${language}, ${width}px${large?', enlarged reading':''}`,async({page},testInfo)=>{
 const path=role==='public'?'./':'garda/';
 const t=source=>translateText(source,language);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(path+'?lang='+language+'#about/learning');
 await expect(page.locator('#learning-heading')).toBeFocused();
 await expect(page.locator('.learning-intro > p')).toHaveText(t('Make a choice, read the explanation and reconsider your response. Compare perspectives while recognising their different powers and responsibilities.'));
 await expect(page.locator('.learning-goal')).toHaveCount(4);
 await expect(page.locator('.about-section-nav a')).toHaveCount(5);
 await expect(page.locator('.learning-context,.learning-safeguards')).toHaveCount(0);
 if(large){
  await page.locator('#language-settings-footer').click();
  await page.locator('#reading-size').selectOption('150');
  await page.locator('#reading-contrast').selectOption('high');
  await page.locator('[name="spacing"]').check();
  await page.locator('[name="motion"]').check();
  await page.locator('#reading-form [type="submit"]').click();
  await expect(page.locator('#reading-dialog')).not.toBeVisible();
 }
 await page.screenshot({path:testInfo.outputPath(role+'-'+language+'-about-mobile.png'),fullPage:true,animations:'disabled'});
 let completed=startEncounter(role+'-street',role);
 await page.goto(path+'?lang='+language+stateHash(completed));
 await expect(page.locator('.first-decision-guide')).toContainText(t(reflection));
 await expect(page.locator('#main')).not.toContainText(t(legacyReflection));
 const help=page.locator('.play-help'),summary=help.locator(':scope > summary');
 await expect(summary).toHaveText(t('Scores, sources and help'));
 await expect(help).not.toHaveAttribute('open','');
 await expect(help.locator('.learning-safeguards')).toBeHidden();
 await summary.focus();await page.keyboard.press('Enter');
 await expect(help).toHaveAttribute('open','');
 await expect(summary).toBeFocused();
 await expect(page.locator('.learning-safeguards')).toHaveCount(1);
 await expect(help.locator('.learning-safeguards > li')).toHaveText(safeguards.map(([lead,body])=>t(lead)+' '+t(body)));
 await expect(help.locator('.learning-safeguards > li > strong')).toHaveText(safeguards.map(([lead])=>t(lead)));
 for(const [lead] of safeguards)await expect(page.getByText(t(lead),{exact:true})).toHaveCount(1);
 await expect(help).not.toContainText(t('One point means the response supports an appropriate resolution. Your human and civil rights never depend on your score.'));
 await expect(help.locator('.role-scores')).toBeVisible();
 await expect(help.locator('.role-score')).toHaveCount(2);
 await expect(help).toContainText(t('Read the explanation after each choice. Its source links show where the information comes from.'));
 await expect.poll(()=>help.locator('.learning-safeguards > li').evaluateAll(items=>{
  const violations=[],viewport=document.documentElement.clientWidth;
  const bounds=box=>({left:box.left,right:box.right,top:box.top,bottom:box.bottom});
  for(const [itemIndex,item] of items.entries()){
   const box=item.getBoundingClientRect(),parent=item.parentElement.getBoundingClientRect(),style=getComputedStyle(item);
   const content={left:box.left+(parseFloat(style.borderLeftWidth)||0)+(parseFloat(style.paddingLeft)||0),right:box.right-(parseFloat(style.borderRightWidth)||0)-(parseFloat(style.paddingRight)||0),top:box.top,bottom:box.bottom};
   const reasons=[];
   if(box.left< -1||box.right>viewport+1)reasons.push('outside viewport');
   if(box.left<parent.left-1||box.right>parent.right+1)reasons.push('outside list');
   if(item.scrollWidth>item.clientWidth+2)reasons.push('list item scroll overflow');
   if(reasons.length)violations.push({kind:'list item',itemIndex,reasons,box:bounds(box),parent:bounds(parent),viewport,scrollWidth:item.scrollWidth,clientWidth:item.clientWidth,text:item.textContent.slice(0,120)});
   for(const strong of item.querySelectorAll('strong')){
    // Firefox may expose zero clientWidth for a legitimate inline element.
    // Its separate wrapped line fragments are the actual layout constraint.
    const fragments=[...strong.getClientRects()].filter(rect=>rect.width>0&&rect.height>0);
    if(!fragments.length)violations.push({kind:'missing lead fragments',itemIndex,text:strong.textContent});
    for(const [fragmentIndex,fragment] of fragments.entries()){
     const reasons=[];
     if(fragment.left< -1||fragment.right>viewport+1)reasons.push('outside viewport');
     if(fragment.left<content.left-2||fragment.right>content.right+2||fragment.top<content.top-2||fragment.bottom>content.bottom+2)reasons.push('outside list item content');
     if(reasons.length)violations.push({kind:'lead fragment',itemIndex,fragmentIndex,reasons,box:bounds(fragment),content,viewport,text:strong.textContent});
    }
   }
  }
  return violations;
 })).toEqual([]);
 await expect.poll(()=>page.evaluate(()=>{
  const root=document.documentElement;
  return root.scrollWidth>root.clientWidth+2?[{kind:'page overflow',scrollWidth:root.scrollWidth,clientWidth:root.clientWidth}]:[];
 })).toEqual([]);
 await help.screenshot({path:testInfo.outputPath(role+'-'+language+'-help-mobile.png'),animations:'disabled'});
 await page.keyboard.press('Space');
 await expect(help).not.toHaveAttribute('open','');
 await expect(summary).toBeFocused();
 await page.locator('[data-action="paired-compare"]').click();
 await expect(page.locator('.comparison-responsibility')).toHaveText(t('Different perspectives do not mean equal powers or equal responsibility.'));
 await page.locator('[data-action="paired-answer"]').first().click();
 await expect(page.locator('#feedback')).toBeFocused();
 for(let step=0;!completed.complete&&step<20;step++)completed=continueEncounter(answer(completed,0));
 expect(completed.complete).toBe(true);
 await page.goto(path+'?lang='+language+stateHash(completed));
 await expect(page.locator('.paired-recap')).toBeVisible();
 await expect(page.locator('.reflection-note')).toHaveText(t(reflection));
 await expect(page.locator('.learning-safeguards')).toHaveCount(0);
 const recapScores=page.locator('.recap-scores'),recapSummary=recapScores.locator(':scope > summary');
 await recapSummary.focus();await page.keyboard.press('Enter');
 await expect(recapSummary).toBeFocused();
 await expect(recapScores.locator('.score-explanation')).toHaveText(t(scoreExplanation));
 await expect(recapScores.locator('.role-score')).toHaveCount(2);
 await page.locator('a[href="#progress"]').last().click();
 await expect(page.locator('.progress-page h1')).toBeFocused();
 await expect(page.locator('.reflection-note')).toHaveText(t(reflection));
 await expect(page.locator('.learning-safeguards')).toHaveCount(0);
 const mechanics=page.locator('.score-mechanics'),mechanicsSummary=mechanics.locator(':scope > summary');
 await mechanicsSummary.focus();await page.keyboard.press('Enter');
 await expect(mechanicsSummary).toBeFocused();
 await expect(mechanics.locator('p').last()).toHaveText(t(scoreLimit));
 for(const explanation of [
  'Each stage awards 1 point for a response that supports an appropriate resolution according to its explanation and sources, or 0 for a response that needs review. More than one choice can earn a point. There are no deductions for taking time or switching roles.',
  'The current route shows points out of the decisions you answered. A completed role score requires an answer in that role at every stage on the route. Best completed results use percentages because different routes can have different lengths.',
  'Your saved learning points count your best result at each unique stage, so repeating a stage cannot inflate the total. Improving an answer from 0 to 1 updates your progress.'
 ])await expect(mechanics).toContainText(t(explanation),{useInnerText:true});
 for(const [lead] of safeguards)await expect(page.locator('#main')).not.toContainText(t(lead));
 await expect(page.locator('#main')).not.toContainText(t('Human and civil rights remain the same regardless of a score.'));
 if(large){
  expect(await page.locator('html').evaluate(element=>element.style.getPropertyValue('--reading-size'))).toBe('150%');
  await expect(page.locator('html')).toHaveClass(/contrast-high/);
 }
 if(language==='ar')await expect(page.locator('#main')).toHaveAttribute('dir','rtl');
 await page.goto(path+'?lang='+language+'#scenario/street');
 await expect(page.locator('.legacy-perspective')).toBeVisible();
 await expect(page.locator('.reflection-note')).toHaveText(t(legacyReflection));
 await expect(page.locator('.play-help,.learning-safeguards')).toHaveCount(0);
 expect(errors).toEqual([]);
});
