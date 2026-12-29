import {openCharacterPicker} from './navigation.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {encounters,roleLabels} from '../../encounters/catalog.mjs?v=site-repairs-20261125';
import {characterFor,characterArtwork} from '../../encounters/characters.mjs?v=nia-public-20261123';
import {storyCharacter} from '../../encounters/story-cast.mjs';
import {startEncounter,stateHash} from '../../encounters/engine.mjs?v=site-repairs-20261125';

const cast={public:'public-6',garda:'garda-2'}; // Rory is Garda #2
const paths=['./','garda/'];
const avatarSelector='.paired-game .flow-role-bar .turn-avatar';

async function expectPortrait(page,role,id,{separateSubject=false,avatarLabel='Your avatar'}={}){
 const portrait=page.locator(avatarSelector);
 const character=characterFor(role,id);
 await expect(portrait).toBeVisible();
 await expect(portrait).toHaveAttribute('data-character-id',id);
 await expect(portrait).toHaveAttribute('data-role',role);
 await expect(portrait).toHaveAttribute('role','img');
 if(separateSubject){
  await expect(portrait).toHaveAttribute('aria-labelledby','turn-avatar-credit');
  await expect(page.locator('#turn-avatar-credit')).toBeVisible();
  await expect(portrait).toHaveAccessibleName(avatarLabel+' · '+character.name);
 }else await expect(portrait).toHaveAccessibleName(avatarLabel+' · '+character.name+' · '+roleLabels[role]);
 const img=portrait.locator('.character-image img');
 const expectedPath=new URL(characterArtwork(character).src).pathname.split('/assets/')[1];
 expect(new URL(await img.getAttribute('src')).pathname.split('/assets/')[1]).toBe(expectedPath);
 await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
}

async function expectFitting(page){
 await expect.poll(()=>page.evaluate(()=>{
  const badge=document.querySelector('.paired-game .flow-role-bar .perspective-status');
  const portrait=badge?.querySelector('.turn-avatar');
  if(!badge||!portrait)return false;
  const a=portrait.getBoundingClientRect(),b=badge.getBoundingClientRect();
  const prompt=document.querySelector('.paired-game .decision-choices');
  const p=prompt.getBoundingClientRect();
  return {
   minAvatarSize:a.width>=40 && a.height>=40,
   avatarWithinBadge:a.left>=b.left-1 && a.right<=b.right+1 && a.top>=b.top-1 && a.bottom<=b.bottom+1,
   badgeWithinPrompt:b.left>=p.left-1 && b.right<=p.right+1,
   badgeNoScroll:badge.scrollWidth<=badge.clientWidth+2,
   pageNoOverflow:document.documentElement.scrollWidth<=document.documentElement.clientWidth+2,
   diagnostics:{
    viewport:document.documentElement.clientWidth,
    scrollWidth:document.documentElement.scrollWidth,
    badge:{x:Math.round(b.left),width:Math.round(b.width),scrollWidth:badge.scrollWidth,clientWidth:badge.clientWidth},
    portrait:{x:Math.round(a.left),width:Math.round(a.width),height:Math.round(a.height)},
    prompt:{x:Math.round(p.left),width:Math.round(p.width)},
    fontSize:getComputedStyle(document.documentElement).fontSize,
    direction:getComputedStyle(badge).direction,
    language:document.documentElement.lang
   }
  };
 })).toMatchObject({
  minAvatarSize:true,avatarWithinBadge:true,badgeWithinPrompt:true,badgeNoScroll:true,pageNoOverflow:true
 });
}

for(const path of paths){
 test(path+' displays the playable character headshot in all encounters from both roles',async({page})=>{
  test.setTimeout(240000);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const role of ['public','garda']){
   for(const id of Object.keys(encounters)){
    const state=startEncounter(id,role,{cast});
    await page.goto(path+stateHash(state),{waitUntil:'domcontentloaded'});
    await expect(page.locator('.flow-role-bar .perspective-status strong')).toHaveText(role==='garda'?'Exploring the Garda perspective':'Exploring the public perspective');
    const subject=storyCharacter(state,role);
    await expectPortrait(page,role,state.cast[role],{separateSubject:subject.id!==state.cast[role]});
    const caption=page.locator('.paired-scene-lead [data-scene-label-role="'+role+'"]');
    await expect(caption).toHaveAttribute('data-scene-character-id',subject.id);
    await expect(caption.locator('[data-no-translate]').first()).toHaveText(subject.name);
   }
  }
 });

 test(path+' headshot updates with role switching, character selection and answer state',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(path+stateHash(startEncounter('garda-search','garda',{cast})));
  await expectPortrait(page,'garda','garda-2');
  await page.locator('[data-action="paired-switch"]').click();
  await expectPortrait(page,'public','public-6');
  await openCharacterPicker(page);
  await page.locator('[data-character="public-9"]').click();
  await expectPortrait(page,'public','public-9');
  await page.locator('[data-action="paired-character-close"]').click();
  await page.locator('[data-action="paired-answer"]').first().click();
  await expectPortrait(page,'public','public-9');
  await page.locator('[data-action="paired-switch"]').click();
  await expectPortrait(page,'garda','garda-2');
  await openCharacterPicker(page);
  await page.locator('[data-character="garda-5"]').click();
  await expectPortrait(page,'garda','garda-5');
  await page.reload();
  await expectPortrait(page,'garda','garda-5');
 });

 test(path+' headshot fits mobile, desktop, Arabic RTL and enlarged reading settings',async({page})=>{
  test.setTimeout(120000);
  await page.emulateMedia({reducedMotion:'reduce'});
  const widths=[[320,568],[375,812],[390,844],[568,320],[768,1024],[1366,900]];
  for(const lang of ['en','ar']){
   await page.goto(path+'?lang='+lang+stateHash(startEncounter('public-search','garda',{cast})),{waitUntil:'domcontentloaded'});
   await expectPortrait(page,'garda','garda-2',{avatarLabel:lang==='ar'?'صورتك الرمزية':'Your avatar'});
   await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
   for(const [width,height] of widths){
    await page.setViewportSize({width,height});
    await expectFitting(page);
   }
  }
 });
}
