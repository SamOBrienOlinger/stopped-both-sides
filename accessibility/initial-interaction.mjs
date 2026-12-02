// Initial language rendering replaces the shell and changes the page's layout.
// Let a native activation finish before settling readiness and rendering either.
export function createInitialInteractionGuard(document,view){
 const controls='a[href],button,input,select,textarea,summary,[role="button"],[role="link"]';
 const pointers=new Map(),keys=new Set(),waiting=new Set(),listeners=[];
 let timer=null,pendingClick=null;
 const active=()=>pointers.size>0||keys.size>0||pendingClick!==null;
 const cancelTimer=()=>{if(timer!==null){clearTimeout(timer);timer=null;}};
 const release=(delay=0,pending=null)=>{
  cancelTimer();
  // A later task runs after click listeners and native default navigation.
  timer=setTimeout(()=>{
   timer=null;
   if(pending&&pendingClick===pending)pendingClick=null;
   if(active())return;
   for(const resolve of waiting)resolve();
   waiting.clear();
  },delay);
 };
 const control=event=>event.target?.closest?.(controls);
 const reset=()=>{pointers.clear();keys.clear();pendingClick=null;release();};
 const endDrag=()=>{pointers.clear();pendingClick=null;release();};
 const listen=(target,type,listener)=>{
  target.addEventListener(type,listener,true);
  listeners.push(()=>target.removeEventListener(type,listener,true));
 };
 listen(document,'pointerdown',event=>{
  if(event.button!==0||event.isPrimary===false)return;
  cancelTimer();pendingClick=null;
  pointers.set(event.pointerId,control(event));
 });
 listen(view,'pointerup',event=>{
  if(!pointers.has(event.pointerId))return;
  const pressed=pointers.get(event.pointerId);
  pointers.delete(event.pointerId);
  if(pressed&&pressed===control(event))pendingClick={target:pressed,pointerId:event.pointerId};
  // A matching click normally releases immediately. This bounded fallback
  // also covers a suppressed/delayed touch click without leaving loading stuck.
  release(pendingClick?500:0,pendingClick);
 });
 listen(view,'pointercancel',event=>{
  if(pointers.delete(event.pointerId)&&!pendingClick)release();
 });
 listen(view,'pointermove',event=>{
  // Recover if a mouse button was released outside the browser window.
  if(event.buttons===0&&pointers.delete(event.pointerId)&&!pendingClick)release();
 });
 listen(document,'click',event=>{
  // An unrelated keyboard click must not release an outstanding pointer press.
  if(pointers.size)return;
  if(pendingClick){
   if(event.detail===0||control(event)!==pendingClick.target||
    (typeof event.pointerId==='number'&&event.pointerId!==pendingClick.pointerId))return;
   pendingClick=null;
  }
  release();
 });
 listen(document,'keydown',event=>{
  if((event.key==='Enter'||event.key===' ')&&control(event)){
   if(!pendingClick)cancelTimer();
   keys.add(event.key);
  }
 });
 listen(view,'keyup',event=>{if(keys.delete(event.key)&&!pendingClick)release();});
 // HTML link dragging can suppress pointer-up, especially in WebKit. It has
 // already cancelled link activation, so it must not block initial rendering.
 for(const type of ['dragstart','dragend','drop'])listen(view,type,endDrag);
 listen(view,'blur',event=>{if(event.target===view)reset();});
 listen(view,'pagehide',reset);
 listen(document,'visibilitychange',()=>{if(document.visibilityState==='hidden')reset();});
 return {
  wait(){return active()||timer!==null?new Promise(resolve=>waiting.add(resolve)):Promise.resolve();},
  dispose(){cancelTimer();for(const remove of listeners)remove();waiting.clear();}
 };
}
