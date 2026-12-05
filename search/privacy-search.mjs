import {createSiteSearch,indexPrivacyNotice}
  from './site-search.mjs?v=about-three-line-tagline-20261205';
import {sites} from '../site.mjs';
import {createPreferences} from '../accessibility/preferences.mjs';
import {createCharacterPreferences} from '../encounters/characters.mjs?v=redesign-20261128';
import {startEncounter,stateHash} from '../encounters/engine.mjs?v=redesign-20261128';
import {loadLanguage,translateText} from '../locales/active-language.mjs?v=about-three-line-tagline-20261205';
import {languageInfo} from '../locales/languages.mjs';
import {privacyNotices} from '../locales/privacy-notice.mjs?v=site-repairs-20261125';

const role=new URLSearchParams(location.search).get('perspective')==='garda'?'garda':'public';
let storage;
try{storage=window.localStorage;}catch{/* Private browsing can disable storage. */}
const preferences=createPreferences(storage,location.search,role).value;
let {language}=preferences;
document.documentElement.dataset.perspective=role;
document.documentElement.style.setProperty('--reading-size',preferences.size+'%');
document.documentElement.classList.toggle('contrast-high',preferences.contrast==='high');
document.documentElement.classList.toggle('reading-spacious',preferences.spacing);
document.documentElement.classList.toggle('motion-reduce',preferences.motion);
try{await loadLanguage(language);}catch{language='en';}

// Read the static English text before replacing it so both languages remain searchable.
await indexPrivacyNotice();
const notice=privacyNotices[language];
const {tag,dir}=languageInfo(language);
document.documentElement.lang=tag;
document.documentElement.dir=dir;
if(notice){
 document.title=notice.privacy+' | Stopped: Both Sides';
 for(const element of document.querySelectorAll('[data-privacy-copy]')){
  const message=notice[element.dataset.privacyCopy];
  const links=[...element.querySelectorAll('a')];
  let index=0;
  const nodes=message.split(/(\[\[.*?\]\])/u).map(part=>{
   if(!part.startsWith('[['))return document.createTextNode(part);
   const link=links[index++];
   link.textContent=part.slice(2,-2);
   return link;
  });
  element.replaceChildren(...nodes);
 }
 document.querySelector('main nav').setAttribute('aria-label',notice.privacy);
 document.querySelector('[data-back-to-top]').textContent=notice.top;
}
const trigger=document.querySelector('#site-search-trigger');
// These static controls each have one text node. Retain that node while
// translating so WebKit can complete a click already pressed on its label.
trigger.firstChild.nodeValue=translateText('Search',language);
for(const link of document.querySelectorAll('main nav a'))link.firstChild.nodeValue=translateText(link.textContent,language);
for(const link of document.querySelectorAll('main a[href]')){
 const destination=new URL(link.href);
 if(destination.origin===location.origin){
  destination.searchParams.set('lang',language);
  link.href=destination.href;
 }
}
function pageURL(href){
 const url=new URL(href,sites[role]);
 url.searchParams.set('lang',language);
 return url.href;
}
createSiteSearch({
 siteRole:role,getRole:()=>role,getLanguage:()=>language,resolvePageHref:pageURL,
 startSituation(id){
  const characterId=createCharacterPreferences(storage).value[role];
  location.assign(pageURL(stateHash(startEncounter(id,role,{characterId}))));
 }
});
