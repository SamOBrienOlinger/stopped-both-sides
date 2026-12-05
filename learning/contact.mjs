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
 document?.addEventListener?.('pointerdown',dismissOutside);
 document?.addEventListener?.('focusin',dismissOutside);
 // Close again after animated disclosures release their pointer interaction.
 document?.addEventListener?.('click',dismissOutside);
}
