import {expect,test} from './live-request-fixture.mjs';
import {answer,continueEncounter,decodeState,startEncounter,stateHash} from '../../encounters/engine.mjs?v=site-repairs-20261125';

const roles=['public','garda'];
const cast={public:'public-1',garda:'garda-8'};
const scene=(page,id='public-street')=>page.locator('.paired-scene-lead>.encounter-scene[data-scene-id^="'+id+'/"]');
const caption=(figure,role)=>figure.locator('button[data-scene-label-role="'+role+'"]');
const actor=(figure,role)=>figure.locator('.scene-actor[data-scene-role="'+role+'"]');
const current=page=>decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);
const storage=page=>page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(key=>[key,localStorage.getItem(key)])));

async function expectSceneImages(figure){
 await expect.poll(()=>figure.locator('img').evaluateAll(images=>images.length>0&&images.every(image=>image.complete&&image.naturalWidth>0))).toBe(true);
}

async function expectHalo(figure,selected){
 for(const role of roles){
  await expect.poll(()=>actor(figure,role).evaluate(element=>{
   const style=getComputedStyle(element,'::after');
   return {opacity:style.opacity,indicator:style.content!=='none'&&style.content!=='normal'};
  }),{message:role+' artwork highlights only when its character is being inspected'}).toEqual({opacity:role===selected?'1':'0',indicator:true});
 }
}

async function keyboardFocus(page,button){
 await page.mouse.move(0,0);
 // Establish keyboard modality before programmatic focus, including after a
 // pointer interaction, so the visible focus state matches real Tab use.
 await page.keyboard.press('Tab');
 await button.focus();
 await expect(button).toBeFocused();
 await expect(button).toHaveJSProperty('type','button');
}

async function expectHaloInsideFrame(figure,role){
 await expect.poll(()=>actor(figure,role).evaluate(element=>{
  const actor=element.getBoundingClientRect(),frame=element.closest('.scene-location').getBoundingClientRect();
  const style=getComputedStyle(element,'::after'),px=value=>parseFloat(value)||0;
  const outline=Math.max(0,px(style.outlineWidth)+px(style.outlineOffset));
  const [x=0,y=0,blur=0,spread=0]=(style.boxShadow.match(/-?[\d.]+px/g)||[]).map(px);
  const left=actor.left+px(style.left)-Math.max(outline,spread+blur-x,0);
  const right=actor.right-px(style.right)+Math.max(outline,spread+blur+x,0);
  const top=actor.top+px(style.top)-Math.max(outline,spread+blur-y,0);
  const bottom=actor.bottom-px(style.bottom)+Math.max(outline,spread+blur+y,0);
  return {visible:Number(style.opacity)>0,contained:left>=frame.left-.5&&right<=frame.right+.5&&top>=frame.top-.5&&bottom<=frame.bottom+.5};
 }),{message:role+' complete painted highlight stays inside the clipped artwork frame'}).toEqual({visible:true,contained:true});
}

async function expectLabelsFit(figure){
 await expect.poll(()=>figure.evaluate(element=>{
  const bounds=element.getBoundingClientRect(),tolerance=2;
  return [...element.querySelectorAll('button[data-scene-label-role]')].every(button=>{
   const box=button.getBoundingClientRect();
   if(box.width<43.5||box.height<43.5||box.left<bounds.left-tolerance||box.right>bounds.right+tolerance||box.top<bounds.top-tolerance||box.bottom>bounds.bottom+tolerance)return false;
   if(button.matches(':focus-visible')){
    const style=getComputedStyle(button),extent=Math.max(0,parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset));
    if(box.left-extent<bounds.left-tolerance||box.right+extent>bounds.right+tolerance||box.top-extent<bounds.top-tolerance||box.bottom+extent>bounds.bottom+tolerance)return false;
   }
   const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
   for(let node=walker.nextNode();node;node=walker.nextNode()){
    if(!node.textContent.trim())continue;
    const range=document.createRange();range.selectNodeContents(node);
    for(const line of range.getClientRects()){
     if(line.width>0&&line.height>0&&(line.left<box.left-tolerance||line.right>box.right+tolerance||line.top<box.top-tolerance||line.bottom>box.bottom+tolerance))return false;
    }
   }
   return true;
  });
 }),{message:'enlarged character labels and their touch targets remain inside the scene'}).toBe(true);
}

for(const [entry,role] of [['./','public'],['garda/','garda']]){
 test(role+' street scene links hover, keyboard focus and character details without changing saved answers',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const saved=answer(startEncounter('public-street',role,{cast}),0);
  await page.goto(entry+'?lang=en'+stateHash(saved));
  const figure=scene(page);
  await expect(page.locator('#feedback')).toBeVisible();
  await expect(figure).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  await expectSceneImages(figure);
  const beforeStorage=await storage(page);
  await expectHalo(figure,null);

  for(const targetRole of roles){
   await caption(figure,targetRole).hover();
   await expectHalo(figure,targetRole);
   expect(current(page)).toEqual(saved);
  }
  await page.mouse.move(0,0);
  await expectHalo(figure,null);

  for(const [targetRole,key] of [['public','Enter'],['garda','Space']]){
   const button=caption(figure,targetRole);
   await keyboardFocus(page,button);
   await expectHalo(figure,targetRole);
   await caption(figure,targetRole==='public'?'garda':'public').hover();
   await expect(button).toBeFocused();
   await expectHalo(figure,targetRole);
   await figure.screenshot({path:test.info().outputPath('street-'+targetRole+'-highlight.png')});
   await page.keyboard.press(key);
   const dialog=page.locator('#scene-character-dialog');
   await expect(dialog).toBeVisible();
   await expect(dialog).toHaveAttribute('data-role-tone',targetRole);
   await expect(figure).toHaveAttribute('data-scene-inspected',targetRole);
   await expectHalo(figure,targetRole);
   expect(current(page)).toEqual(saved);
   await page.keyboard.press('Escape');
   await expect(dialog).toBeHidden();
   await expect(button).toBeFocused();
   await expect(figure).not.toHaveAttribute('data-scene-inspected');
   await expectHalo(figure,targetRole);
   expect(current(page)).toEqual(saved);
  }
  await page.keyboard.press('Tab');
  await page.mouse.move(0,0);
  await expectHalo(figure,null);
  expect(await storage(page),'inspection does not write encounter progress or reading preferences').toEqual(beforeStorage);

  // The final street stage has separate panels. Keyboard focus must also win
  // when the pointer is over a character control in the other panel.
  let split=startEncounter('public-street',role,{cast});
  for(let step=0;step<12&&!split.complete&&split.nodeId!=='street-end';step++)split=continueEncounter(answer(split,0));
  expect(split.nodeId).toBe('street-end');
  await page.goto(entry+'?lang=en'+stateHash(split));
  const splitScene=scene(page);
  await expect(splitScene.locator('.scene-panel')).toHaveCount(2);
  await keyboardFocus(page,caption(splitScene,'public'));
  await caption(splitScene,'garda').hover();
  await expect(caption(splitScene,'public')).toBeFocused();
  await expectHalo(splitScene,'public');
  expect(current(page)).toEqual(split);
  expect(errors).toEqual([]);
 });

 test(role+' street inspection remains static and contained with Arabic, enlarged reading and rotation',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:320,height:900});
  const saved=answer(startEncounter('public-street',role,{cast}),0);
  await page.goto(entry+'?lang=ar'+stateHash(saved));
  const figure=scene(page);
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await expect(figure).toBeVisible();
  await expectSceneImages(figure);
  await page.evaluate(async()=>{
   document.documentElement.style.setProperty('--reading-size','200%');
   document.documentElement.classList.add('reading-spacious','motion-reduce');
   await document.fonts.ready;
  });
  for(const [index,[width,height]] of [[320,900],[844,390],[320,900]].entries()){
   await page.setViewportSize({width,height});
   await expectLabelsFit(figure);
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
   const positions=await figure.locator('.scene-actor[data-scene-role]').evaluateAll(elements=>Object.fromEntries(elements.map(element=>[element.dataset.sceneRole,element.getBoundingClientRect().left])));
   expect(positions.public,'RTL preserves the physical character arrangement').toBeLessThan(positions.garda);
   for(const targetRole of roles){
    await keyboardFocus(page,caption(figure,targetRole));
    await expectHalo(figure,targetRole);
    await expectHaloInsideFrame(figure,targetRole);
    await expectLabelsFit(figure);
    if(index===0&&targetRole==='public')await figure.screenshot({path:test.info().outputPath('street-arabic-public-highlight.png')});
    await expect.poll(()=>actor(figure,targetRole).evaluate(element=>{
     const style=getComputedStyle(element,'::after');
     return {animations:element.getAnimations({subtree:true}).length,animation:style.animationName,transition:style.transitionDuration};
    })).toEqual({animations:0,animation:'none',transition:'0s'});
   }
   expect(current(page)).toEqual(saved);
  }
  const button=caption(figure,'public');
  await keyboardFocus(page,button);
  await page.keyboard.press('Enter');
  const dialog=page.locator('#scene-character-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('lang','ar');
  await expect(figure).toHaveAttribute('data-scene-inspected','public');
  await expect.poll(()=>dialog.evaluate(element=>{
   const box=element.getBoundingClientRect();
   return box.left>=-2&&box.right<=document.documentElement.clientWidth+2&&box.top>=-2&&box.bottom<=window.innerHeight+2;
  })).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
  await expectLabelsFit(figure);
  expect(current(page)).toEqual(saved);

  await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  await expect.poll(()=>page.evaluate(()=>matchMedia('(forced-colors: active)').matches)).toBe(true);
  for(const targetRole of roles){
   await keyboardFocus(page,caption(figure,targetRole));
   await expectHalo(figure,targetRole);
   await expectHaloInsideFrame(figure,targetRole);
   await expectLabelsFit(figure);
   await expect.poll(()=>actor(figure,targetRole).evaluate(element=>{
    const style=getComputedStyle(element,'::after');
    return {outline:style.outlineStyle!=='none'&&parseFloat(style.outlineWidth)>=2&&style.outlineColor!=='transparent'&&style.outlineColor!=='rgba(0, 0, 0, 0)',shadow:style.boxShadow};
   }),{message:'forced colours retain a visible outline without relying on a shadow'}).toEqual({outline:true,shadow:'none'});
  }
  expect(current(page)).toEqual(saved);
 });

 test(role+' inspection clears on navigation and stays scoped to the street pilot',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const saved=answer(startEncounter('public-street',role,{cast}),0);
  await page.goto(entry+'?lang=en'+stateHash(saved));
  const pilot=scene(page);
  await caption(pilot,'public').click();
  await expect(page.locator('#scene-character-dialog')).toBeVisible();
  await expect(pilot).toHaveAttribute('data-scene-inspected','public');

  const otherSaved=answer(startEncounter('public-search',role,{cast}),0);
  await page.evaluate(()=>document.documentElement.dataset.sceneExplorationDocument='same-document');
  await page.evaluate(hash=>{window.location.hash=hash;},stateHash(otherSaved));
  const otherScene=scene(page,'public-search');
  await expect(otherScene).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-scene-exploration-document','same-document');
  await expect(page.locator('#scene-character-dialog')).toBeHidden();
  await expect(page.locator('[data-scene-inspected]')).toHaveCount(0);
  for(const targetRole of roles){
   const button=caption(otherScene,targetRole);
   await button.hover();
   await keyboardFocus(page,button);
   await expect.poll(()=>actor(otherScene,targetRole).evaluate(element=>{
    const style=getComputedStyle(element,'::after');
    return style.content!=='none'&&style.content!=='normal'&&Number(style.opacity)>0;
   }),{message:'other encounters do not acquire the pilot highlight'}).toBe(false);
  }
  await caption(otherScene,'garda').press('Enter');
  await expect(page.locator('#scene-character-dialog')).toBeVisible();
  await expect(page.locator('[data-scene-inspected]')).toHaveCount(0);
  expect(current(page)).toEqual(otherSaved);
  await page.keyboard.press('Escape');

  await page.mouse.move(0,0);
  await page.evaluate(hash=>{window.location.hash=hash;},stateHash(saved));
  await expect(scene(page)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-scene-exploration-document','same-document');
  await expect(scene(page)).not.toHaveAttribute('data-scene-inspected');
  await expectHalo(scene(page),null);
  expect(current(page),'revisiting the pilot retains its answer without restoring inspection state').toEqual(saved);

  // A partial rerender can remove the initiating caption while leaving its
  // figure mounted. Neither its inspection state nor its modal may linger.
  await caption(scene(page),'public').press('Enter');
  await expect(page.locator('#scene-character-dialog')).toBeVisible();
  await expect(scene(page)).toHaveAttribute('data-scene-inspected','public');
  await caption(scene(page),'public').evaluate(button=>button.remove());
  await expect(scene(page)).toBeVisible();
  await expect(caption(scene(page),'public')).toHaveCount(0);
  await expect(scene(page)).not.toHaveAttribute('data-scene-inspected');
  await expect(page.locator('#scene-character-dialog')).toBeHidden();
  await expect(page.locator('#main')).not.toHaveAttribute('inert');
  expect(current(page),'partial presentation replacement preserves the answer').toEqual(saved);
 });
}
