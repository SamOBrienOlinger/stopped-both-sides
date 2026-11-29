import './storage-scope.js?v=redesign-20261128';
// Review context only: never changes production records or application routes.
if (globalThis.__stoppedStorage?.prefix()) {
 const notice=document.createElement('aside');
 notice.className='preview-notice';
 notice.lang='en-IE';notice.dir='ltr';notice.dataset.noTranslate='';
 notice.setAttribute('aria-label','Redesign preview');
 const ref=location.pathname.split('/')[3]||'redesign';
 const version=/^[a-f0-9]{40}$/.test(ref)?ref.slice(0,8):ref;
 const label=document.createElement('strong');label.textContent='Redesign preview · '+version;
 const detail=document.createElement('span');detail.textContent='Test progress is kept separately.';
 const link=document.createElement('a');
 link.href='https://samobrienolinger.github.io/stopped-both-sides/?lang=en#play';
 link.textContent='Open the production website';
 notice.append(label,detail,link);
 const header=document.querySelector('header.header');
 if(header)header.after(notice);else document.body.prepend(notice);
}
