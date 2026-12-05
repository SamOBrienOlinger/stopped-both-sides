import {test,expect} from '@playwright/test';

const cases=[{path:'./',role:'public'},{path:'garda/',role:'garda'}];
const portfolio='https://samobrienolinger.github.io/SamOBrienOlinger/';

for(const {path,role} of cases){
 test(path+' shared footer keeps the disclaimer above the creator link and its nested copyright',async({page})=>{
  await page.goto(path);
  const identity=page.locator('.footer-top + .footer-identity');
  const creator=identity.locator('.footer-creator');
  await expect(creator.locator(':scope > .footer-creator-name')).toHaveText('Social Fabric Software');
  await expect(creator).toHaveAttribute('href',portfolio);
  await expect(creator).toHaveAttribute('target','_blank');
  await expect(creator).toHaveAttribute('rel',/noopener/);
  await expect(creator).toHaveAttribute('rel',/noreferrer/);
  await expect(creator.locator(':scope > .footer-copyright')).toHaveText('Copyright © 2026. All rights reserved');
  await expect(identity.locator(':scope > .footer-copyright')).toHaveCount(0);
  await expect(creator).toHaveAccessibleName(/Social Fabric Software\s+Copyright © 2026\. All rights reserved/);
  expect(await creator.locator('.sr-only').count()).toBeLessThanOrEqual(1);
  await expect(page.locator('.footer-top > .footer-tools + .footer-note')).toHaveText('General information, not legal advice. Not endorsed by any organisation or An Garda Síochána.');
  await expect(page.locator('.footer-top > .footer-tools > :is(a,button)')).toHaveCount(4);
  await page.evaluate(()=>document.documentElement.classList.add('contrast-high'));
  const colours=await page.locator('.footer').evaluate(footer=>({
   copyright:getComputedStyle(footer.querySelector('.footer-copyright')).color,
   foreground:getComputedStyle(footer).color
  }));
  expect(colours.copyright).toBe(colours.foreground);
 });

 test(path+' compact footer keeps readable targets on phones, desktop and enlarged right-to-left text',async({page},testInfo)=>{
  const footer=page.locator('.footer');
  const settings=footer.locator('#language-settings-footer');
  for(const lang of ['en','ar']){
   await page.goto(path+'?lang='+lang+'#play');
   await page.evaluate(()=>document.fonts.ready);
   if(lang==='ar'){
    await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
   }
   for(const width of [320,375,390,430,768,1366]){
    await page.setViewportSize({width,height:844});
    await expect.poll(()=>footer.evaluate((element,compact)=>{
     const bounds=element.getBoundingClientRect();
     const inner=element.querySelector('.footer-inner');
     const padding=getComputedStyle(inner);
     const contentWidth=inner.clientWidth-parseFloat(padding.paddingLeft)-parseFloat(padding.paddingRight);
     const links=[...element.querySelectorAll('.footer-tools > :is(a,button)')];
     const note=element.querySelector('.footer-note').getBoundingClientRect();
     const identity=element.querySelector('.footer-identity').getBoundingClientRect();
     return links.length===4 && Math.abs(note.width-contentWidth)<=1 && note.bottom<=identity.top &&
      (!compact || bounds.height<=235) &&
      element.scrollWidth<=element.clientWidth+1 &&
      links.every(link=>{
       const box=link.getBoundingClientRect();
       return box.height>=44 && box.width>=44 && box.left>=bounds.left && box.right<=bounds.right &&
        box.bottom<=note.top && link.scrollWidth<=link.clientWidth+1;
      });
    },lang==='en' && width<=430)).toBe(true);
    await expect.poll(()=>footer.evaluate(element=>[...element.querySelectorAll('a,button')].every(control=>{
     const box=control.getBoundingClientRect();return box.width>=44&&box.height>=44;
    })),'every footer action retains a full touch target').toBe(true);
    // The shared design system also styles the footer. Disabling one stylesheet
    // cannot reconstruct the previous design; matched screenshots provide that
    // baseline. Check the actual compact layout and readable type directly.
    await expect.poll(()=>footer.evaluate(element=>{
     const minimum=parseFloat(getComputedStyle(document.documentElement).fontSize)*.75;
     return [...element.querySelectorAll('a,button,p')].every(item=>parseFloat(getComputedStyle(item).fontSize)>=minimum-.01);
    }),'footer copy keeps at least 0.75rem and follows the reading size').toBe(true);
    if(lang==='en'){
     if(width>=768){
      await expect.poll(()=>footer.locator('.footer-identity').evaluate(element=>{
       const creator=element.querySelector('.footer-creator').getBoundingClientRect();
       const copyright=element.querySelector('.footer-copyright').getBoundingClientRect();
       const back=element.querySelector('.back-to-top').getBoundingClientRect();
       return copyright.left>=creator.left-1&&copyright.right<=creator.right+1&&
        copyright.top>=creator.top-1&&copyright.bottom<=creator.bottom+1&&
        (creator.right<=back.left+1||back.right<=creator.left+1);
      }),'nested copyright fits its clickable creator area beside the back-to-top action').toBe(true);
     }
     if(width===375||width===1366)await footer.screenshot({path:testInfo.outputPath(`${role}-compact-footer-${width}.png`)});
    }
   }
  }
  await settings.focus();
  await expect(settings).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#reading-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
 });

 test(path+' navigation stays visible and usable while reading on mobile and desktop',async({page})=>{
  test.setTimeout(90000);
  await page.emulateMedia({reducedMotion:'reduce'});
  const navigation=()=>page.evaluate(()=>{
   const header=document.querySelector('.header'),box=header.getBoundingClientRect(),style=getComputedStyle(header);
   const top=window.visualViewport?.offsetTop||0,left=window.visualViewport?.offsetLeft||0;
   const viewport={top,left,bottom:top+(window.visualViewport?.height||innerHeight),
    right:left+(window.visualViewport?.width||innerWidth)};
   const within=bounds=>bounds.width>0&&bounds.height>0&&bounds.top>=viewport.top-1&&
    bounds.bottom<=viewport.bottom+1&&bounds.left>=viewport.left-1&&bounds.right<=viewport.right+1;
   const control=selector=>{
    const element=header.querySelector(selector),bounds=element.getBoundingClientRect(),style=getComputedStyle(element);
    const hit=document.elementFromPoint((bounds.left+bounds.right)/2,(bounds.top+bounds.bottom)/2);
    return {box:bounds.toJSON(),usable:within(bounds)&&style.visibility==='visible'&&Number(style.opacity)>0&&
     !!hit&&element.contains(hit)};
   };
   return {scrollY,headerAtTop:Math.abs(box.top-viewport.top)<=2,
    headerVisible:within(box)&&style.visibility==='visible'&&Number(style.opacity)===1,
    wordmark:control('.wordmark'),menu:control('[data-nav-toggle]'),
    noHorizontalOverflow:document.documentElement.scrollWidth<=document.documentElement.clientWidth+2};
  });
  for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,768]]){
   await page.setViewportSize({width,height});
   await page.goto(path+'#about');
   await expect(page.locator('.about-opening')).toBeVisible();
   await page.evaluate(()=>document.fonts.ready);
   await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,left:0,behavior:'instant'}));
   await expect.poll(()=>navigation().then(bounds=>({
    headerAtTop:bounds.headerAtTop,headerVisible:bounds.headerVisible,wordmarkUsable:bounds.wordmark.usable,
    menuUsable:width>=1152||bounds.menu.usable,scrolled:bounds.scrollY>50,noHorizontalOverflow:bounds.noHorizontalOverflow
   }))).toEqual({headerAtTop:true,headerVisible:true,wordmarkUsable:true,menuUsable:true,scrolled:true,noHorizontalOverflow:true});
   if(width<1152){
    const before=await navigation(),readingY=before.scrollY,button=before.menu.box;
    const toggle=page.locator('[data-nav-toggle]');
    // Activate the on-screen control from the bottom-page reading position.
    // A locator click could conceal a missing bar by scrolling it into view.
    await page.mouse.click((button.left+button.right)/2,(button.top+button.bottom)/2);
    await expect(toggle).toHaveAttribute('aria-expanded','true');
    await expect(page.locator('#main-navigation')).toBeVisible();
    await expect.poll(()=>page.locator('#main-navigation').evaluate(nav=>{
     const panel=nav.getBoundingClientRect(),header=document.querySelector('.header').getBoundingClientRect();
     const first=nav.querySelector('a,button'),control=first.getBoundingClientRect();
     const hit=document.elementFromPoint((control.left+control.right)/2,(control.top+control.bottom)/2);
     const bottom=(window.visualViewport?.offsetTop||0)+(window.visualViewport?.height||innerHeight);
     return panel.top>=header.bottom-1&&panel.bottom<=bottom+1&&!!hit&&first.contains(hit);
    }),{message:'the menu is visible and usable below the persistent bar'}).toBe(true);
    expect(Math.abs(await page.evaluate(()=>scrollY)-readingY),'opening Menu preserves the reading position').toBeLessThanOrEqual(2);
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded','false');
    await expect(page.locator('#main-navigation')).toBeHidden();
    await expect(toggle).toBeFocused();
    const closed=await navigation();
    expect(Math.abs(closed.scrollY-readingY),'closing Menu preserves the reading position').toBeLessThanOrEqual(2);
    expect(closed.headerAtTop&&closed.headerVisible&&closed.wordmark.usable&&closed.menu.usable&&closed.noHorizontalOverflow,
     'the bar remains available after Menu closes').toBe(true);
   }
  }
 });

 test(path+' in-page focus targets remain visible when scrolled into view',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(path+'#encounters');
  const button=page.locator('[data-action="paired-setup-characters"]');
  await expect(button).toBeVisible();
  await button.evaluate(element=>element.scrollIntoView({block:'start'}));
  const bounds=await button.evaluate(element=>({
   buttonTop:element.getBoundingClientRect().top,
   headerBottom:document.querySelector('.header').getBoundingClientRect().bottom
  }));
  expect(bounds.buttonTop,'the focused character control remains in the viewport below any visible navigation')
   .toBeGreaterThanOrEqual(Math.max(0,bounds.headerBottom)-2);
  await button.focus();
  await expect(button).toBeFocused();
  await button.click();
  await expect(page.locator('#character-picker')).toBeVisible();
 });

 test(path+' landing invitation has accessible order and fits enlarged text and RTL',async({page})=>{
  test.setTimeout(150000);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const lang of ['en','ar']){
   await page.goto(path+'?lang='+lang);
   await expect(page.locator('.reference-landing')).toBeVisible();
   await page.locator('.single-mode > summary').click();
   await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','200%'));
   for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,768]]){
    await page.setViewportSize({width,height});
    await expect.poll(()=>page.evaluate(siteRole=>{
     const section=document.querySelector('.reference-landing');
     const bounds=selector=>document.querySelector(selector)?.getBoundingClientRect();
     const hero=bounds('.poster-hero'),copy=bounds('.poster-brand'),scene=bounds('.hero-scene'),overview=bounds('.poster-overview');
     const guide=bounds('.poster-guide-section'),steps=bounds('.learning-steps'),actions=bounds('.landing-role-actions');
     const copyChildren=[...(siteRole==='public'?['#paired-title']:[]),'#perspectives-title','.hero-intro','.hero-start'].map(bounds);
     const characters=bounds('.hero-characters'),caption=bounds('.hero-question');
     const children=[...copyChildren,characters,caption,hero,copy,scene,overview,guide,steps,actions];
     const root=document.documentElement;
     const box=section.getBoundingClientRect();
     const desktop=matchMedia('(min-width:64rem)').matches,rtl=getComputedStyle(section).direction==='rtl';
     return {
      present:children.every(rect=>rect?.height>0),
      heroOrder:copyChildren.every((rect,i)=>rect&&(!i||copyChildren[i-1]?.bottom<=rect.top+2))&&
       !!characters&&!!caption&&characters.bottom<=caption.top+2,
      heroLayout:!!copy&&!!scene&&(desktop
       ?(rtl?scene.right<=copy.left+2:copy.right<=scene.left+2)&&
        Math.min(copy.bottom,scene.bottom)>Math.max(copy.top,scene.top)
       :copy.bottom<=scene.top+2),
      overviewLayout:!!hero&&!!overview&&hero.bottom<=overview.top+2,
      followingOrder:!!guide&&!!steps&&!!actions&&box.bottom<=guide.top+2&&
       box.bottom<=actions.top+2&&guide.bottom<=actions.top+2&&steps.bottom<=actions.top+2,
      withinViewport:box.left>=-2&&box.right<=root.clientWidth+2,
      withinPage:section.scrollWidth<=section.clientWidth+2&&root.scrollWidth<=root.clientWidth+2
     };
    },role)).toEqual({present:true,heroOrder:true,heroLayout:true,overviewLayout:true,followingOrder:true,withinViewport:true,withinPage:true});
   }
  }
 });

 test(path+' About heading and overview follow the entrypoint branding',async({page})=>{
  await page.goto(path+'#about');
  const opening=page.locator('.content-page>.about-purpose>.about-opening');
  if(role==='public')await expect(opening.locator(':scope>.brand-intro')).toBeVisible();
  else await expect(opening.locator(':scope>.brand-intro')).toHaveCount(0);
  await expect(opening.locator(':scope>.about-heading-block')).toBeVisible();
  await expect(opening.locator(':scope>.about-overview')).toBeVisible();
  const ordered=await opening.evaluate(element=>[...element.children].slice(0,3).map(el=>el.classList.contains('brand-intro')?'brand':el.classList.contains('about-heading-block')?'heading':el.classList.contains('about-overview')?'overview':'other'));
  expect(ordered).toEqual(role==='public'?['brand','heading','overview']:['heading','overview']);
  const heading=opening.locator('.about-heading-block');
  await expect(heading.locator('.eyebrow')).toHaveText('ABOUT THE PROJECT');
  await expect(heading.locator('.about-tagline')).toHaveText('Enter a situation Explore your decisions Examine the difference');
 });
}

test('Garda individual practice omits the redundant patrol role and fictional situation strip',async({page})=>{
 await page.goto('garda/#play');
 await page.locator('.single-mode summary').click();
 await page.locator('.single-mode').getByRole('link',{name:'Browse situations',exact:true}).click();
 await page.locator('.scenario-library .situation-topic>summary').first().click();
  await page.locator('.scenario-library [data-action="start"]').first().click();
 await expect(page.locator('.story')).toBeVisible();
 await expect(page.locator('.story .character')).toHaveCount(0);
 await expect(page.locator('.story')).not.toContainText('Your role:');
 await expect(page.locator('.story')).not.toContainText('Fictional situation · Republic of Ireland');
});
