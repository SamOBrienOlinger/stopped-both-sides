function headerOcclusion() {
 const header=document.querySelector('.header');
 const position=header&&globalThis.getComputedStyle?.(header)?.position;
 // A header in normal flow scrolls away rather than covering the content.
 return header&&(!position||position==='sticky'||position==='-webkit-sticky'||position==='fixed')
  ?Math.max(header.getBoundingClientRect?.()?.bottom||0,0):0;
}

function revealControl(element,context) {
 const box=element.getBoundingClientRect?.();
 if(!box)return;
 const top=headerOcclusion()+12,bottom=window.innerHeight-12;
 const start=context?.getBoundingClientRect?.().top??box.top;
 const from=box.bottom-start<=bottom-top?start:box.top;
 if(from<top||box.bottom>bottom){
  window.scrollBy?.({top:from-top,behavior:'instant'});
 }
}

export function focusControl(element,{settle=false,context=null}={}) {
 if(!element)return false;
 element.focus?.({preventScroll:true});
 revealControl(element,context);
 if(settle&&globalThis.requestAnimationFrame){
  // Flush the new position before WebKit applies a pending adjustment
  // from the old scene's scroll anchor. Captions settle on the next frame.
  element.getBoundingClientRect?.();
  // Check once after caption layout without refocusing or following the reader.
  const input=new AbortController();
  const cancel=()=>input.abort();
  for(const type of ['pointerdown','touchstart','wheel','keydown']){
   window.addEventListener(type,cancel,{capture:true,passive:true,signal:input.signal});
  }
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!input.signal.aborted&&element.isConnected&&document.activeElement===element)revealControl(element,context);
   cancel();
  }));
 }
 return true;
}

// A new page starts at the document top. The header stays in normal
// flow, so scrolling a later heading is not a substitute for exposing it all.
export function focusPageStart(main,{focus=true}={}) {
 if(!main)return false;
 if(focus)(main.querySelector?.('h1')||main).focus?.({preventScroll:true});
 // Flush the new route's layout before scrolling. Firefox can otherwise
 // apply a pending scroll anchor adjustment on the following paint.
 main.getBoundingClientRect?.();
 window.scrollTo?.({top:0,left:0,behavior:'instant'});
 return true;
}

// Returning to a card must restore its context as well as its action. When
// enlarged text makes those too far apart, focus the visible heading instead;
// the next native Tab then reaches the card's action in document order.
export function focusContext(control,context) {
 if(!control)return false;
 const heading=context?.querySelector?.(':scope > h1,:scope > h2,:scope > h3');
 if(!heading)return focusControl(control);
 const top=headerOcclusion()+12,bottom=window.innerHeight-12,available=bottom-top;
 // Font and image boxes can leave a fractional CSS pixel at the boundary.
 // Keep the action focused when the complete span fits within that rounding
 // tolerance; genuinely oversized cards still begin at their heading.
 const fits=height=>height<=available+1;
 const selection=()=>{
  const bounds=context?.getBoundingClientRect?.();
  const action=control.getBoundingClientRect?.(),title=heading.getBoundingClientRect?.();
  if(!bounds||!action||!title)return null;
  if(fits(bounds.height))return {target:control,range:bounds};
  const span={top:Math.min(title.top,action.top),bottom:Math.max(title.bottom,action.bottom)};
  return fits(span.bottom-span.top)?{target:control,range:span}:{target:heading,range:title};
 };
 const focus=target=>{
  if(target===heading&&!heading.hasAttribute?.('tabindex')){
    heading.setAttribute?.('tabindex','-1');
    heading.addEventListener?.('blur',()=>{
     if(heading.getAttribute?.('tabindex')==='-1')heading.removeAttribute?.('tabindex');
    },{once:true});
  }
  target.focus?.({preventScroll:true});
 };
 let chosen=selection();
 if(!chosen)return focusControl(control);
 focus(chosen.target);
 // Focus settles owned heading transforms synchronously. Recheck both the
 // fit and the coordinates so the formerly moving title cannot be clipped.
 const settled=selection();
 if(!settled)return true;
 if(settled.target!==chosen.target)focus(settled.target);
 chosen=selection()||settled;
 const {target,range}=chosen;
 const delta=target===heading||range.top<top?range.top-top:
  range.bottom>bottom?range.bottom-bottom:0;
 if(delta)window.scrollBy?.({top:delta,behavior:'instant'});
 return true;
}
