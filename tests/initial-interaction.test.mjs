import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialInteractionGuard} from '../accessibility/initial-interaction.mjs';

// Small event surfaces let these tests exercise readiness and native event
// ordering without inspecting the guard's internal pointer/key/timer state.
class Surface {
 constructor(){this.listeners=new Map();this.visibilityState='visible';}
 addEventListener(type,listener){
  if(!this.listeners.has(type))this.listeners.set(type,new Set());
  this.listeners.get(type).add(listener);
 }
 removeEventListener(type,listener){this.listeners.get(type)?.delete(listener);}
 emit(type,values={}){
  const event={target:this,...values};
  for(const listener of [...(this.listeners.get(type)||[])])listener(event);
 }
 get listenerCount(){return [...this.listeners.values()].reduce((count,rows)=>count+rows.size,0);}
}
const control=name=>({name,closest(){return this;}});
const outside={closest(){return null;}};
const nextTask=()=>new Promise(resolve=>setTimeout(resolve,0));
function observe(promise){let ready=false;promise.then(()=>{ready=true;});return ()=>ready;}
function fixture(t){
 const document=new Surface(),view=new Surface(),footer=control('footer'),other=control('other');
 const guard=createInitialInteractionGuard(document,view);
 t.after(()=>guard.dispose());
 const down=(target=footer,id=1)=>document.emit('pointerdown',{button:0,isPrimary:true,pointerId:id,target});
 const up=(target=footer,id=1)=>view.emit('pointerup',{pointerId:id,target});
 const click=(target=footer,id=1,detail=1)=>document.emit('click',{pointerId:id,detail,target});
 return {document,view,footer,other,guard,down,up,click};
}
async function eventually(promise,message){
 let timeout;
 try{
  await Promise.race([promise,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error(message)),2000);})]);
 }finally{clearTimeout(timeout);}
}

test('idle readiness resolves without waiting for input',async t=>{
 const {guard}=fixture(t),ready=observe(guard.wait());
 await Promise.resolve();
 assert.equal(ready(),true);
});

test('readiness resumes in a later task after click listeners and native activation',async t=>{
 const {document,guard,down,up,click}=fixture(t);
 down();
 const ready=observe(guard.wait());
 await Promise.resolve();assert.equal(ready(),false,'a held press still owns its target');
 up();
 await Promise.resolve();assert.equal(ready(),false,'pointerup alone must not replace the target');
 let route='home';
 document.addEventListener('click',()=>assert.equal(ready(),false,'click listeners finish first'));
 click();
 // The browser's default anchor activation occurs after click listeners.
 // Model that boundary here; the browser regression covers real navigation.
 route='support';
 await Promise.resolve();
 assert.equal(ready(),false,'a click microtask is still too early to render');
 await nextTask();
 assert.equal(ready(),true);
 assert.equal(route,'support');
});

test('unrelated cancellation and clicks cannot release a pending pointer activation',async t=>{
 const {document,view,footer,other,guard,down,up,click}=fixture(t);
 down();
 const ready=observe(guard.wait());
 view.emit('pointercancel',{pointerId:99,target:other});
 await nextTask();assert.equal(ready(),false,'an untracked pointer cannot cancel a held press');
 up();
 for(const [name,event] of [
  ['untracked cancel',()=>view.emit('pointercancel',{pointerId:99,target:other})],
  ['keyboard click',()=>document.emit('click',{target:footer,detail:0,pointerId:-1})],
  ['another control',()=>click(other,1)],
  ['another pointer',()=>click(footer,99)]
 ]){
  event();await nextTask();assert.equal(ready(),false,name+' does not finish the pending activation');
 }
 click();await nextTask();assert.equal(ready(),true);
});

test('a descendant blur cannot release a held pointer, while window blur recovers it',async t=>{
 const {view,other,guard,down}=fixture(t);
 down();const ready=observe(guard.wait());
 // A window capture listener also receives the blur of a previously focused
 // element when pointerdown transfers focus to a link.
 view.emit('blur',{target:other});
 await nextTask();assert.equal(ready(),false);
 view.emit('blur');
 await Promise.resolve();assert.equal(ready(),false,'window blur also settles after its event');
 await nextTask();assert.equal(ready(),true);
});

test('a newer press keeps readiness blocked after an older activation completes',async t=>{
 const {other,guard,down,up,click}=fixture(t);
 down();const ready=observe(guard.wait());
 up();click();
 down(other,2);
 await nextTask();assert.equal(ready(),false,'the older release must not settle a new held press');
 up(other,2);click();
 await nextTask();assert.equal(ready(),false,'an old click does not finish the newer activation');
 click(other,2);await nextTask();assert.equal(ready(),true);
});

for(const key of ['Enter',' '])test(key===' '?'Space keyboard activation waits for keyup and its native click':'Enter keyboard activation waits for keyup and its native click',async t=>{
 const {document,view,footer,guard,click}=fixture(t);
 document.emit('keydown',{key,target:footer});
 const ready=observe(guard.wait());
 click(footer,-1,0);
 await nextTask();assert.equal(ready(),false,'holding the activation key must retain the target');
 view.emit('keyup',{key,target:footer});
 if(key===' ')click(footer,-1,0);
 await Promise.resolve();assert.equal(ready(),false);
 await nextTask();assert.equal(ready(),true);
});

test('a suppressed pointer click still recovers after an unrelated keyboard activation',async t=>{
 const {document,view,other,guard,down,up,click}=fixture(t);
 down();up();const ready=observe(guard.wait());
 document.emit('keydown',{key:'Enter',target:other});
 click(other,-1,0);
 view.emit('keyup',{key:'Enter',target:other});
 await nextTask();assert.equal(ready(),false,'the keyboard action must not prematurely finish the pointer action');
 // A browser may suppress the expected pointer click. Loading must still
 // settle eventually; the keyboard action must not remove that recovery.
 await eventually(guard.wait(),'initial readiness stayed blocked after a suppressed pointer click');
 assert.equal(ready(),true);
});

test('a matching pointer cancellation settles readiness without clicking',async t=>{
 const {view,guard,down}=fixture(t);
 down();const ready=observe(guard.wait());
 view.emit('pointercancel',{pointerId:1});
 await Promise.resolve();assert.equal(ready(),false);
 await nextTask();assert.equal(ready(),true);
});

test('a release outside a control settles without manufacturing activation',async t=>{
 const {document,guard,down,up}=fixture(t);
 let activations=0;document.addEventListener('click',()=>activations++);
 down();const ready=observe(guard.wait());up(outside);
 await nextTask();assert.equal(ready(),true);assert.equal(activations,0);
});

test('a later pointer move recovers a mouse release outside the browser',async t=>{
 const {view,guard,down}=fixture(t);
 down();const ready=observe(guard.wait());
 view.emit('pointermove',{pointerId:1,buttons:0,target:outside});
 await nextTask();assert.equal(ready(),true);
});

for(const type of ['dragstart','dragend','drop'])test(type+' cannot leave initial readiness blocked after native drag cancels activation',async t=>{
 const {view,guard,down}=fixture(t);
 down();const ready=observe(guard.wait());
 view.emit(type);
 await nextTask();assert.equal(ready(),true);
});

for(const reason of ['pagehide','hidden document'])test(reason+' releases abandoned initial interaction',async t=>{
 const {document,view,guard,down}=fixture(t);
 down();const ready=observe(guard.wait());
 if(reason==='pagehide')view.emit('pagehide');
 else{document.visibilityState='hidden';document.emit('visibilitychange');}
 await nextTask();assert.equal(ready(),true);
});

test('secondary-button and non-primary pointers do not block initial readiness',async t=>{
 const {document,footer,guard}=fixture(t);
 document.emit('pointerdown',{button:2,isPrimary:true,pointerId:1,target:footer});
 document.emit('pointerdown',{button:0,isPrimary:false,pointerId:2,target:footer});
 const ready=observe(guard.wait());await Promise.resolve();assert.equal(ready(),true);
});

test('dispose removes input listeners and later interaction cannot block completed readiness',async t=>{
 const {document,view,guard,down,click}=fixture(t);
 await guard.wait();
 click(); // There may still be a post-activation task when cleanup occurs.
 guard.dispose();
 assert.equal(document.listenerCount+view.listenerCount,0);
 down();
 const ready=observe(guard.wait());await Promise.resolve();assert.equal(ready(),true);
 await nextTask();assert.equal(ready(),true);
});
