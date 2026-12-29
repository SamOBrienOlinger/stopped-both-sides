import {rightsTopics} from './learning/rights-topics.mjs?v=site-repairs-20261125';
import {communitySources} from "./learning/community-resources.mjs?v=site-repairs-20261125";
import {createSiteSearch} from "./search/site-search.mjs?v=journey-maps-2";
import {focusControl,focusPageStart} from './accessibility/focus.mjs?v=civic-redesign-20261129-1';
import {discussionLink,evidenceCheck,recapPractice,situationStory,termsInDecision} from './learning/play.mjs?v=civic-redesign-20261129-1';
import {createLayout} from './accessibility/layout.mjs?v=civic-redesign-20261129-1';
import {supportSection,supportRecap} from './learning/support.mjs?v=rights-topics-20261126';
import {renderAboutRedesign,aboutSectionId,revealAboutTarget} from './learning/about-redesign.mjs?v=about-no-logo-20261207';
import {createPartnershipContact} from './learning/contact.mjs?v=partnership-pointer-20261205';
import {createReadingTools,accessibilityPage,perspectiveForRoute} from './accessibility/ui.mjs?v=journey-maps-2';
import {createMotion} from './accessibility/motion.mjs?v=redesign-20261128';
import {createEncounterMode} from './encounters/ui.mjs?v=garda-choice-20261229';
import {scenarios,scenarioById,sources} from './data.mjs?v=site-repairs-20261125';
import {startSession,currentNode,choose,advance,previous,recap,remainingSteps} from './engine.mjs?v=site-repairs-20261125';
const main=document.querySelector('#main');
let session=null;
const paired=createEncounterMode({siteRole:'public',main,practiceScenarios:scenarios,getLanguage:()=>reading.language,rerender:(focus=true)=>render(focus),getOriginalSession:()=>session,resetOriginalSession:()=>{session=null;},announce:message=>reading.announce(message)});
const layout=createLayout({main});
const motion=createMotion({main,getLegacyState:()=>session});
createPartnershipContact({main});
const reading=createReadingTools({main,siteRole:'public',rerender:(focus=true)=>render(focus),transformContent:(html,hash)=>paired.personalize(html,hash),onRender:hash=>{layout.update(hash);motion.update(hash);},onDialogOpen:dialog=>motion.openDialog(dialog)});
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sourceBranding=new Map([
 ['https://www.citizensinformation.ie/en/justice/arrests/questioning-and-surveillance/',{file:'citizens-information.png',width:306,height:41}],
 ['https://www.iccl.ie/wp-content/uploads/2017/11/ICCL_KYR_Justice_2014_LR.pdf',{file:'iccl.png',width:180,height:72}]
]);
function sourceLogo(url){
 const logo=sourceBranding.get(url);
 return logo?`<span class="source-logo" aria-hidden="true"><img src="${new URL('./assets/organisations/'+logo.file,import.meta.url).href}" width="${logo.width}" height="${logo.height}" alt="" decoding="async"></span>`:'';
}
const sourceLinks=ids=>`<details class="source-details"><summary>Read the sources</summary><ul lang="en-IE" data-no-translate>${[...new Set(ids)].map(id=>`<li><a href="${esc(sources[id].url)}" target="_blank" rel="noopener noreferrer">${esc(sources[id].title)} ↗</a></li>`).join('')}</ul></details>`;
const focusMain=(focus=true)=>focusPageStart(main,{focus});
const returnToSession=()=>session?`<p><a class="primary secondary" href="#scenario/${session.scenarioId}">${session.complete?'Return to your recap':'Return to your situation'} →</a></p>`:'';
function game(){
 if(session.complete)return summary();
 const s=scenarioById[session.scenarioId],node=currentNode(session),selected=session.selected,choice=selected===null?null:node.choices[selected],remaining=remainingSteps(session),total=session.history.length+remaining.max;
 return `<div class="topline flow-topline practice-mode-topline"><h1 class="practice-mode-title">Practise one role at a time</h1>${paired.returnLink(null,'practice',session)}</div><div class="progress" role="progressbar" aria-label="Decisions completed on this path" aria-valuenow="${session.history.length}" aria-valuemin="0" aria-valuemax="${total}" aria-valuetext="${session.history.length} completed; ${remaining.min===remaining.max?remaining.min:`${remaining.min} to ${remaining.max}`} remaining"><span style="width:${session.history.length/total*100}%"></span></div>${paired.legacyJourney(session)}<div class="game-grid"><section class="story" aria-labelledby="scene-title"><p class="eyebrow">${esc(s.context)}</p><h2 id="scene-title">${esc(node.title)}</h2>${situationStory('public-'+s.id,session.nodeId,node.story)}${node.quote?`<blockquote class="quote">${esc(node.quote)}</blockquote>`:''}<div class="character"><strong>${esc(s.person)}</strong></div></section><section class="decision-choices" aria-labelledby="choice-title">${paired.legacyBar(session,remaining)}<div class="prompt"><h2 id="choice-title" tabindex="-1">${esc(node.prompt)}</h2><p>${choice?'Your choice is selected. Read what matters below.':'Choose a response to explore what it means.'}</p></div>${evidenceCheck('public-'+s.id,session.nodeId)}<div class="choices">${node.choices.map((c,i)=>`<button class="choice ${i===selected?'selected':''}" data-action="choose" data-index="${i}" ${choice?'disabled':''} aria-pressed="${i===selected}"><span class="choice-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${esc(c.text)}${i===selected?'<span class="choice-selected">Selected</span>':''}</span></button>`).join('')}</div>${choice?`<section class="feedback ${choice.review?'revisit':''}" id="feedback" tabindex="-1" aria-labelledby="feedback-title"><p class="eyebrow">${choice.review?'A POINT TO REVISIT':'MAKING SENSE OF YOUR CHOICE'}</p><h2 id="feedback-title" class="feedback-takeaway">${esc(choice.feedback)}</h2><div class="feedback-principle"><h3>Why this matters</h3><p>${esc(node.lesson)}</p></div><div class="phrase"><span>${s.id==='fair-treatment'?'SOMETHING TO REMEMBER':'WORDS YOU COULD USE'}</span>${esc(node.phrase)}</div>${sourceLinks(node.sources)}<div class="flow-feedback-actions">
     <button class="primary" data-action="next">${choice.next==='end'?'View recap':'Next decision'}</button>
     <button class="text-button" data-action="change">Try another answer</button>
    </div></section>`:''}${termsInDecision('public-'+s.id)}</section></div>${paired.legacyPanel(session)}<div class="topline game-note">${session.history.length?'<button class="text-button" data-action="back">← Revisit the previous decision</button>':'<span>No timer. Take the time you need.</span>'}<a href="#rights">Human and Civil Rights & sources</a></div>`;
}
function summary(){const s=scenarioById[session.scenarioId],items=recap(session),review=items.filter(x=>x.choice.review).length;return `<div class="topline flow-topline practice-mode-topline"><h1 class="practice-mode-title">Practise one role at a time</h1>${paired.returnLink(null,'practice',session)}</div><div class="summary-heading"><div class="summary-icon" aria-hidden="true">✓</div><p class="eyebrow">YOUR LEARNING RECAP</p><h2 class="practice-recap-title">More informed.<br>More questions you can ask.</h2><p>You explored ${items.length} decisions with ${esc(s.person.split(',')[0])}.${review?` There ${review===1?'is 1 point':`are ${review} points`} to revisit below.`:' Here are the key points from your path.'}</p></div><div class="flow-recap-actions">${paired.returnLink('Choose another situation','practice',session)}</div>${paired.legacyBar(session)}${paired.legacyJourney(session)}${recapPractice('public-'+s.id,'public',items.at(-1).choice.text,'practice')}${supportRecap()}<div class="summary-grid"><ol class="summary-list">${items.map(({node,choice},i)=>`<li class="summary-item">${paired.legacyScene(session,i)}${choice.review?'<span class="badge">Worth revisiting</span>':''}<h2>${i+1}. ${esc(node.title)}</h2><p class="chosen">You chose: ${esc(choice.text)}</p><p>${esc(node.lesson)}</p>${sourceLinks(node.sources)}</li>`).join('')}</ol><aside class="summary-aside"><h2>Keep exploring</h2><p>A different choice can raise a different question. Revisit this situation or meet another character.</p><button class="primary secondary" data-action="start" data-id="${s.id}">Revisit this situation</button><a href="#rights" class="primary secondary">Human and Civil Rights & sources</a>${discussionLink('public-'+s.id,'public')}</aside></div>`;}
function rightsTarget(hash){
 if(!hash.startsWith('rights/'))return null;
 const path=hash.slice(7);
 if(rightsTopics.some(topic=>topic.id===path))return document.getElementById('rights-'+path);
 if(path.startsWith('support/'))return document.getElementById('rights-support-'+path.slice(8));
 return null;
}
function topicResources(topic){
 const community=topic.id==='community';
 const cards=topic.ids.map(id=>{
  const source=sources[id]||communitySources[id];
  if(community)return `<details class="community-publication">
   <summary><span id="publication-${id}" lang="en-IE" dir="auto" data-no-translate>${esc(source.title)}</span></summary>
   <div class="publication-body"><p>${esc(source.note)}</p>
    <a class="source-card" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" aria-labelledby="source-link-${id} publication-${id}"><span id="source-link-${id}">Original source</span> <span aria-hidden="true">↗</span></a>
   </div></details>`;
  return `<a class="source-card" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${sourceLogo(source.url)}<strong lang="en-IE" data-no-translate>${esc(source.title)} ↗</strong><span>${esc(source.note)}</span></a>`;
 });
 return `<div class="${community?'community-publications':'sources-grid'}">${cards.join('')}</div>
  <button class="primary secondary" data-action="paired-start" data-id="${topic.situation}" data-role="public">Practise a related situation</button>`;
}
function rights(hash){
 const activeTopic=hash.split('/')[1];
 const topics=rightsTopics.map(topic=>`<details class="source-topic rights-topic" id="rights-${topic.id}" tabindex="-1"${activeTopic===topic.id?' open':''}>
  <summary><h2>${topic.title}</h2></summary>
  <div class="rights-topic-body">${topic.id==='support'?supportSection():topicResources(topic)}</div>
 </details>`).join('');
 return `<div class="content-page"><p class="eyebrow">READ. CHECK. ASK FOR ADVICE.</p><h1>Human and Civil Rights & sources</h1>
  <p class="page-lead">The source behind a learning point is part of the resource. Use these resources to check the detail and find appropriate support.</p>
  ${paired.resumeLink()}${session?`<p><a class="primary secondary" href="#scenario/${session.scenarioId}">${session.complete?'Back to your recap':'Return to your situation'} →</a></p>`:''}
  <div class="rights-topics">${topics}</div>
  <section class="info-block important"><h2>Start with the right question</h2><ul><li><strong>During an encounter:</strong> “Why am I being stopped? Am I free to leave?”</li><li><strong>If a requirement is unclear:</strong> “What legal power applies, and what do I have to provide?”</li><li><strong>At a station:</strong> “I want a solicitor. Please explain my rights and the help available.”</li></ul><p>These are learning prompts, not a script guaranteed to produce a particular result.</p></section></div>`;
}
function about(hash='about'){return renderAboutRedesign({activeSection:hash,siteRole:'public',resume:paired.resumeLink(),returnToSession:returnToSession(),evidenceHref:paired.gardaEvidenceHref});}
function jumpAbout(hash){
 if(!main.querySelector?.('.about-redesign'))return false;
 const id=aboutSectionId(hash)||(hash==='about'?'game-title':null),target=id&&document.getElementById(id);
 if(!target)return false;
 revealAboutTarget(target);
 const current=hash==='about/workshop'?'#about/research':'#'+hash;
 main.querySelectorAll('.about-section-nav a').forEach(link=>{if(link.getAttribute('href')===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
 target.scrollIntoView({block:'start',behavior:'instant'});focusControl(target);return true;
}
function render(focus=true,{position=focus}={}){
 let html;
try{let hash=paired.referenceRoute(location.hash.slice(1)||'play');
 if(hash==='accessibility'){html=accessibilityPage();document.title='Accessibility | Stopped: Both Sides';paired.updateSiteLink(hash);document.querySelectorAll('[data-nav]').forEach(a=>a.removeAttribute('aria-current'));reading.decorate(hash,html);if(position)focusMain(focus);return;}
 if(paired.handles(hash)){
  html=paired.view(hash);
  document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===(hash.startsWith('progress')?'progress':'encounters'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=(hash.startsWith('pathways')?'Guided pathways':hash==='research'?'Explore the evidence':hash==='terms'?'Key terms':'Explore')+' | Stopped: Both Sides';paired.updateSiteLink(hash);reading.decorate(hash,html);if(position&&(!focus||!paired.focusReturnedList()))focusMain(focus);return;
 }
 let view='play';if(hash.startsWith('scenario/')){
   session=paired.practiceSession(hash,session,startSession);
   if(!session){html='<div class="content-page"><h1>Situation not found</h1><a class="primary" href="#practice">Browse situations</a></div>';view='missing';}
   else{
    hash='scenario/'+session.scenarioId;
    if(reading.language==='ga'){paired.transferOriginal(session,focus);if(position&&!focus)focusMain(false);return;}
    view='encounters';html=game();
   }
  }else if(hash==='rights'||hash.startsWith('rights/')){view='rights';html=rights(hash);}else if(hash==='about'||aboutSectionId(hash)){view='about';html=about(hash);}else{html=paired.landing();}document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});document.title=hash.startsWith('scenario/')?`${scenarioById[session.scenarioId].title} | Stopped: Both Sides`:`${view==='play'?'Stopped: Both Sides':view==='rights'?'Human and Civil Rights & sources':'About the project'} | Stopped: Both Sides — public perspective`;paired.updateSiteLink(hash);reading.decorate(hash,html);if(position){const element=aboutSectionId(hash)?document.getElementById(aboutSectionId(hash)):rightsTarget(hash);if(element){revealAboutTarget(element);element?.scrollIntoView({block:'start',behavior:'instant'});if(focus)focusControl(element);}else focusMain(focus);}}catch(error){html='<div class="error"><h1>The resource could not load.</h1><p>Refresh the page to try again. You can still read <a href="https://www.citizensinformation.ie/en/justice/arrests/questioning-and-surveillance/">Citizens Information’s guidance</a>.</p></div>';reading.decorate('error',html);if(position)focusMain(focus);console.error(error);}}
main.addEventListener('click',event=>{
 const jump=event.target.closest('a[href^="#about/"]');
 const hash=jump?.getAttribute?.('href');
 if(hash?.startsWith('#about/')&&!event.defaultPrevented&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&(!jump.target||jump.target==='_self')&&main.querySelector?.('.about-redesign')){
  const id=aboutSectionId(hash.slice(1)),target=id&&document.getElementById(id);
  if(target){
   event.preventDefault();if(location.hash!==hash)history.pushState(null,'',hash);
   jumpAbout(hash.slice(1));return;
  }
 }
 if(paired.handleClick(event))return;const button=event.target.closest('button[data-action]');if(!button)return;switch(button.dataset.action){case 'start':
   paired.beginPractice(button.dataset.id,()=>{
    session=startSession(button.dataset.id);
    if(location.hash===`#scenario/${session.scenarioId}`)render();else location.hash=`scenario/${session.scenarioId}`;
   });
   break;case 'choose':{const next=choose(session,Number(button.dataset.index));if(next===session)return;session=next;render(false);focusControl(document.querySelector('#feedback'));break;}case 'change':{
   if(!session||session.complete||session.selected===null)return;
   session={...session,selected:null};render(false);focusControl(document.querySelector('#choice-title'));break;
  }case 'next':{const next=advance(session);if(next===session)return;session=next;render();break;}case 'journey-practice-revisit':{const i=Number(button.dataset.index);if(!session||!Number.isInteger(i)||i<0||i>=session.history.length)break;while(session.history.length>i)session=previous(session);history.replaceState(null,'','#scenario/'+session.scenarioId);render();break;}case 'back':session=previous(session);render();break;}});
document.querySelector('.skip')?.addEventListener('click',event=>{event.preventDefault();main.focus({preventScroll:true});focusPageStart(main,{focus:false});});
// Following a link to the current hash does not fire hashchange. It can
// still point into a topic the reader has since collapsed.
document.documentElement?.addEventListener?.('click',event=>{
 if(!location.hash.startsWith('#rights/')||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const link=event.target.closest('a[href]');
 if(!link||link.href!==location.href||link.target==='_blank')return;
 const target=rightsTarget(location.hash.slice(1));
 const topic=target?.closest('details.rights-topic');
 if(topic){
  event.preventDefault();
  topic.open=true;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'});
 }
});
window.addEventListener('hashchange',()=>{if(!jumpAbout(location.hash.slice(1)))render();});
await reading.ready;
// Establish the refresh position without giving static headings keyboard focus.
// User-initiated route changes still focus their heading through render().
const pageStart=window.__stoppedPageStart;
const reloading=pageStart?.reloading??(performance.getEntriesByType('navigation')[0]?.type==='reload'||performance.navigation?.type===1);
const sourceLink=!pageStart?.restoringHistory&&(location.hash.startsWith('#rights/')||!!aboutSectionId(location.hash.slice(1)));
const refreshPosition=reloading&&(pageStart?.active??true);
render(!reloading&&sourceLink,{position:refreshPosition||(!reloading&&sourceLink)});
// Re-resolve source targets after each layout change; rendering replaces nodes.
pageStart?.claim(()=>{
 const hash=location.hash.slice(1).split('~')[0];
 return aboutSectionId(hash)?document.getElementById(aboutSectionId(hash)):rightsTarget(hash);
});
createSiteSearch({siteRole:"public",getLanguage:()=>reading.language,getRole:()=>perspectiveForRoute(location.hash,"public"),startSituation:(id,role)=>paired.startSituation(id,role)});
