// Contact destinations and icons match the creator's portfolio contact menu.
const linkedInLogo=new URL('../assets/brand/linkedin-user-logo.svg',import.meta.url).href;

export function partnershipContact(){
 return `<details class="about-contact-menu">
  <summary class="primary" id="partnership-contact-toggle"><span>Discuss partnership or funding</span><span class="about-contact-caret" aria-hidden="true"></span></summary>
  <div class="about-contact-options"><div class="about-contact-links">
   <a class="about-contact-email" href="mailto:samobrienolinger@gmail.com"><span>Send me an email</span><svg class="about-contact-email-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></a>
   <a class="about-contact-linkedin" href="https://www.linkedin.com/in/sam-o-brien-olinger-b658283a/" aria-label="Find me on LinkedIn"><span>Find me on</span><img src="${linkedInLogo}" width="112" height="28" alt="" aria-hidden="true" decoding="async"></a>
  </div></div>
 </details>`;
}

export function createPartnershipContact({main}={}){
 if(!main?.addEventListener)return;
 const selector='details.about-contact-menu';
 // Delegate to the stable main element because About is replaced on rerender.
 main.addEventListener('keydown',event=>{
  const menu=event.target?.closest?.(selector);
  if(event.key!=='Escape'||!menu?.open)return;
  event.preventDefault();event.stopPropagation();
  menu.open=false;
  menu.querySelector(':scope > summary')?.focus({preventScroll:true});
 });
 main.addEventListener('click',event=>{
  const link=event.target?.closest?.('.about-contact-links a');
  const menu=link?.closest(selector);
  if(menu)menu.open=false;
 });
 const dismissOutside=event=>{
  const menu=main.querySelector?.(selector+'[open]');
  if(menu&&!menu.contains(event.target))menu.open=false;
 };
 const document=main.ownerDocument||globalThis.document;
 const view=document?.defaultView||globalThis;
 let press=null;
 const releasePress=()=>{
  if(press)view.clearTimeout(press.timer);
  press=null;
 };
 // This menu occupies document space. Collapsing it on pointerdown or the
 // resulting focusin moves later controls before pointerup can activate them.
 // Keep that layout until click has fixed its target, including on touch.
 document?.addEventListener?.('pointerdown',event=>{
  if(event.button>0||event.isPrimary===false)return;
  releasePress();press={id:event.pointerId,timer:0};
 },true);
 view.addEventListener?.('pointerup',event=>{
  if(!press||event.pointerId!==press.id)return;
  const previous=press;
  // A drag may produce no click. Clear its guard after compatibility focus
  // and click have had their turn, so later keyboard focus dismisses normally.
  previous.timer=view.setTimeout(()=>{if(press===previous)releasePress();},0);
 },true);
 view.addEventListener?.('pointercancel',event=>{
  if(press&&event.pointerId===press.id)releasePress();
 },true);
 view.addEventListener?.('blur',releasePress);
 document?.addEventListener?.('visibilitychange',()=>{if(document.hidden)releasePress();});
 document?.addEventListener?.('focusin',event=>{if(!press)dismissOutside(event);});
 document?.addEventListener?.('click',event=>{
  releasePress();dismissOutside(event);
 });
}
