import {test,expect} from './live-request-fixture.mjs';

test.use({viewport:{width:320,height:844}});

async function openContact(page,path,reducedMotion='no-preference'){
 await page.emulateMedia({reducedMotion});
 await page.goto(path+'?lang=en#about');
 await page.evaluate(()=>document.fonts.ready);
 const contact=page.locator('.about-contact-menu');
 await contact.locator(':scope > summary').press('Enter');
 await expect(contact).toHaveAttribute('open','');
 await expect(contact).not.toHaveAttribute('data-disclosure-state');
 return contact;
}

for(const path of ['./','garda/'])for(const motion of ['no-preference','reduce']){
 test(`${path} ${motion}: dismissing Contact preserves a held pilot click and later keyboard focus`,async({page})=>{
  const contact=await openContact(page,path,motion);
  const pilot=page.locator('.pilot-disclosure'),summary=pilot.locator(':scope > summary');
  await expect(pilot).not.toHaveAttribute('open','');
  await summary.scrollIntoViewIfNeeded();
  const before=await summary.boundingBox();
  const point={x:before.x+before.width/2,y:before.y+before.height/2};
  await summary.evaluate(element=>{
   window.__pilotActivations=0;
   element.addEventListener('click',()=>window.__pilotActivations++);
  });
  await page.mouse.move(point.x,point.y);
  await page.mouse.down();
  try{
   // Keep the pointer held over several paints. Closing the inline Contact
   // panel here would move the pressed summary before native activation.
   const samples=await summary.evaluate((element,point)=>new Promise(resolve=>{
    const samples=[];
    const sample=()=>{
     const box=element.getBoundingClientRect();
     samples.push({top:box.top,left:box.left,
      contactOpen:document.querySelector('.about-contact-menu').open,
      onTarget:element.contains(document.elementFromPoint(point.x,point.y)),
      clicks:window.__pilotActivations});
     if(samples.length<3)requestAnimationFrame(sample);else resolve(samples);
    };
    sample();
   }),point);
   for(const sample of samples){
    expect(sample.contactOpen,'Contact stays open until pointer activation').toBe(true);
    expect(sample.onTarget,'the held pointer remains over the pilot summary').toBe(true);
    expect(Math.abs(sample.top-before.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(sample.left-before.x)).toBeLessThanOrEqual(1);
    expect(sample.clicks).toBe(0);
   }
  }finally{
   await page.mouse.up();
  }
  await expect(contact).not.toHaveAttribute('open','');
  await expect(pilot).toHaveAttribute('open','');
  await expect(pilot.locator('.partnership-deliverables')).toBeVisible();
  await expect(pilot).not.toHaveAttribute('data-disclosure-state');
  expect(await page.evaluate(()=>window.__pilotActivations)).toBe(1);
  for(const selector of ['.funding-disclosure','.contributors-disclosure']){
   await expect(page.locator(selector)).not.toHaveAttribute('open','');
  }

  // The completed pointer interaction must not suppress a later Tab exit.
  await contact.locator(':scope > summary').press('Enter');
  await expect(contact).toHaveAttribute('open','');
  await page.keyboard.press('Tab');
  await expect(contact.locator('.about-contact-email')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(contact.locator('.about-contact-linkedin')).toBeFocused();
  await expect(contact).toHaveAttribute('open','');
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await expect(contact).not.toHaveAttribute('open','');
 });
}

test.describe('touch contact dismissal',()=>{
 test.use({hasTouch:true});
 for(const path of ['./','garda/'])test(`${path}: one tap closes Contact and opens the pilot`,async({page})=>{
  const contact=await openContact(page,path);
  const pilot=page.locator('.pilot-disclosure');
  await pilot.locator(':scope > summary').tap();
  await expect(contact).not.toHaveAttribute('open','');
  await expect(pilot).toHaveAttribute('open','');
  await expect(pilot.locator('.partnership-deliverables')).toBeVisible();
  await expect(pilot).not.toHaveAttribute('data-disclosure-state');
  await expect(page.locator('.contributors-disclosure')).not.toHaveAttribute('open','');
 });
});
