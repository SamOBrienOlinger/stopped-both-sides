// Keep startup recovery outside the application's module graph. A missing
// dependency can prevent that entire graph, including its error UI, from running.
(() => {
 let failed=false;

 function showRecovery(){
  if(!failed)return;
  const main=document.querySelector('#main');
  // Only replace the unfinished startup view. An unrelated or late error must
  // never discard a working situation, its choices or a reader's current focus.
  if(!main?.querySelector('#loading'))return;
  const active=document.activeElement;
  const moveFocus=!active||active===document.body||active===document.documentElement||main.contains(active);
  const panel=document.createElement('section');
  panel.id='startup-recovery';
  panel.className='content-page info-block';
  panel.lang='en-IE';
  panel.dir='ltr';
  panel.setAttribute('data-no-translate','');
  panel.setAttribute('aria-labelledby','startup-recovery-title');

  const title=document.createElement('h1');
  title.id='startup-recovery-title';
  title.tabIndex=-1;
  title.textContent='This page could not finish loading.';

  const message=document.createElement('p');
  message.setAttribute('role','alert');
  message.textContent='A file needed to open the site could not be loaded. Check your connection, then reload this page.';

  const reassurance=document.createElement('p');
  reassurance.textContent='Reloading keeps this link and does not clear progress already saved in this browser.';

  const retry=document.createElement('button');
  retry.type='button';
  retry.className='primary';
  retry.textContent='Reload page';
  // A new document resets a failed module graph while retaining the exact URL
  // and browser storage. Only an explicit reader action starts another attempt.
  retry.addEventListener('click',()=>location.reload());

  panel.append(title,message,reassurance,retry);
  main.replaceChildren(panel);
  main.removeAttribute('aria-busy');
  if(moveFocus)title.focus({preventScroll:true});
 }

 window.addEventListener('error',event=>{
  if(!event.target?.matches?.('script[type="module"][data-app-entrypoint]'))return;
  failed=true;
  showRecovery();
  // Module loading can fail while the parser is still constructing the body.
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showRecovery,{once:true});
  // Preserve the native error and diagnostic output; recovery is not a pass.
 },true);
})();
