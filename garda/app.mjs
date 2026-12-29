import {createSiteSearch} from "../search/site-search.mjs?v=journey-maps-2";
import {focusControl,focusPageStart} from '../accessibility/focus.mjs?v=civic-redesign-20261129-1';
import {discussionLink,evidenceCheck,recapPractice,situationStory,termsInDecision,reviewExploration} from '../learning/play.mjs?v=civic-redesign-20261129-1';
import {createLayout} from '../accessibility/layout.mjs?v=civic-redesign-20261129-1';
import {supportRecap} from '../learning/support.mjs?v=rights-topics-20261126';
import {renderAboutRedesign,aboutSectionId,revealAboutTarget} from '../learning/about-redesign.mjs?v=about-no-logo-20261207';
import {createPartnershipContact} from '../learning/contact.mjs?v=partnership-pointer-20261205';
import {hasOwn} from '../compatibility.mjs';
import {createReadingTools,accessibilityPage,perspectiveForRoute} from '../accessibility/ui.mjs?v=journey-maps-2';
import {createMotion} from '../accessibility/motion.mjs?v=redesign-20261128';
import {createEncounterMode} from '../encounters/ui.mjs?v=garda-choice-20261229';
import {scenarios,scenarioById,sources,groups,PUBLIC_COMPANION} from './data.mjs?v=site-repairs-20261125';
import {startSession,currentNode,choose,advance,previous,recap,remainingSteps} from './engine.mjs?v=site-repairs-20261125';
const main=document.querySelector('#main');
let session=null;
const paired=createEncounterMode({siteRole:'garda',main,practiceScenarios:scenarios,getLanguage:()=>reading.language,rerender:(focus=true)=>render(focus),getOriginalSession:()=>session,resetOriginalSession:()=>{session=null;},announce:message=>reading.announce(message)});
const layout=createLayout({main});
const motion=createMotion({main,getLegacyState:()=>session});
createPartnershipContact({main});
const reading=createReadingTools({main,siteRole:'garda',rerender:(focus=true)=>render(focus),transformContent:(html,hash)=>paired.personalize(html,hash),onRender:hash=>{layout.update(hash);motion.update(hash);},onDialogOpen:dialog=>motion.openDialog(dialog)});
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sourceLinks=ids=>`<details class="source-details"><summary>Evidence behind this explanation</summary><ul>${[...new Set(ids)].map(id=>`<li><a href="#evidence/${id}">${esc(sources[id].short)}</a><span class="citation-context">${esc(sources[id].kind)} · ${esc(sources[id].place)}</span></li>`).join('')}</ul></details>`;
const returnToSession=()=>session?`<p><a class="primary secondary" href="#scenario/${session.scenarioId}">${session.complete?'Return to your recap':'Return to your situation'} →</a></p>`:'';
const focusMain=(focus=true)=>focusPageStart(main,{focus});
function game(){
 if(session.complete)return summary();
 const s=scenarioById[session.scenarioId],node=currentNode(session),selected=session.selected,choice=selected===null?null:node.choices[selected],remaining=remainingSteps(session),total=session.history.length+remaining.max;
 return `<div class="topline flow-topline practice-mode-topline"><h1 class="practice-mode-title">Practise one role at a time</h1>${paired.returnLink(null,'practice',session)}</div><div class="progress" role="progressbar" aria-label="Decisions completed on this path" aria-valuenow="${session.history.length}" aria-valuemin="0" aria-valuemax="${total}" aria-valuetext="${session.history.length} completed; ${remaining.min===remaining.max?remaining.min:`${remaining.min} to ${remaining.max}`} remaining"><span style="width:${session.history.length/total*100}%"></span></div>
 ${paired.legacyJourney(session)}<div class="game-grid"><section class="story" aria-labelledby="scene-title"><p class="eyebrow">${esc(s.context)}</p><h2 id="scene-title">${esc(node.title)}</h2>${situationStory('garda-'+s.id,session.nodeId,node.story)}${node.facts.length?`<div class="facts"><h2>Keep these facts in view</h2><ul>${node.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`:''}</section>
 <section class="decision-choices" aria-labelledby="choice-title">${paired.legacyBar(session,remaining)}<div class="prompt"><h2 id="choice-title" tabindex="-1">${esc(node.prompt)}</h2><p>${choice?'Read the reasoning, then continue.':'Choose a response to examine its reasoning.'}</p></div>${evidenceCheck('garda-'+s.id,session.nodeId)}<div class="choices">${node.choices.map((c,i)=>`<button class="choice ${i===selected?'selected':''}" data-action="choose" data-index="${i}" ${choice?'disabled':''} aria-pressed="${i===selected}"><span class="choice-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${esc(c.text)}${i===selected?'<span class="choice-selected">Selected</span>':''}</span></button>`).join('')}</div>
 ${choice?`<section class="feedback ${choice.review?'revisit':''}" id="feedback" tabindex="-1" aria-labelledby="feedback-title"><p class="eyebrow">${esc(node.concept)}</p><h2 id="feedback-title" class="feedback-takeaway">${esc(choice.feedback)}</h2><div class="feedback-principle"><h3>Why this matters</h3><p>${esc(node.lesson)}</p></div><div class="phrase"><span>A QUESTION TO CARRY FORWARD</span>${esc(node.phrase)}</div>${sourceLinks(node.sources)}<div class="flow-feedback-actions">
     <button class="primary" data-action="next">${choice.next==='end'?'View recap':'Next decision'}</button>
     <button class="text-button" data-action="change">Try another answer</button>
    </div></section>`:''}${choice?reviewExploration('garda-'+s.id,session.nodeId):''}${termsInDecision('garda-'+s.id)}</section></div>${paired.legacyPanel(session)}
 <div class="topline game-note">${session.history.length?'<button class="text-button" data-action="back">← Revisit the previous decision</button>':'<span>No timer. Take time to examine the facts.</span>'}<a href="#evidence">Evidence & sources</a></div><p class="game-note">The explanations concern the facts stated in this exercise. They do not determine a real incident’s lawfulness or diagnose a learner’s attitudes.</p>`;
}
function summary(){
 const s=scenarioById[session.scenarioId],items=recap(session);
 return `<div class="topline flow-topline practice-mode-topline"><h1 class="practice-mode-title">Practise one role at a time</h1>${paired.returnLink(null,'practice',session)}</div><div class="summary-heading"><p class="eyebrow">YOUR REFLECTION RECAP</p><h2 class="practice-recap-title">What shaped<br>your decision?</h2><p>You explored ${items.length} decisions in the role of ${esc(s.person.toLowerCase())}. Review the reasoning and choose a question to bring to your next learning discussion.</p></div><div class="flow-recap-actions">${paired.returnLink('Choose another situation','practice',session)}</div>${paired.legacyBar(session)}${paired.legacyJourney(session)}${recapPractice('garda-'+s.id,'garda',items.at(-1).choice.text,'practice')}${supportRecap('garda')}<div class="summary-grid"><ol class="summary-list">${items.map(({node,choice},i)=>`<li class="summary-item">${paired.legacyScene(session,i)}${choice.review?'<span class="badge">Reasoning to revisit</span>':''}<h2>${i+1}. ${esc(node.title)}</h2><p class="chosen">You chose: ${esc(choice.text)}</p><p>${esc(choice.feedback)}</p><p><strong>${esc(node.concept)}:</strong> ${esc(node.lesson)}</p><p class="recap-question">${esc(node.phrase)}</p>${sourceLinks(node.sources)}</li>`).join('')}</ol><aside class="summary-aside"><h2>Try another perspective</h2><p>Revisit the situation with a different choice. Notice what changes in the next scene and what remains part of the legal and evidential standard.</p><button class="primary secondary" data-action="start" data-id="${s.id}">Revisit this situation</button>${discussionLink('garda-'+s.id,'garda')}<a href="${PUBLIC_COMPANION}" class="text-button companion-link" target="_blank" rel="noopener noreferrer">Explore the public’s perspective ↗</a></aside></div>`;
}
function sourceCard(id,s,open){
 return `<details class="evidence-record" id="source-${id}" tabindex="-1" ${open===id?'open':''}><summary><span class="evidence-kind">${esc(s.kind)} · ${esc(s.year)}</span><span class="evidence-title" lang="en-IE" data-no-translate>${esc(s.title)}</span><span class="evidence-authors" lang="en-IE" data-no-translate>${esc(s.authors)}</span></summary><div class="evidence-body"><p class="source-meta"><bdi>${esc(s.publication)}</bdi> · ${esc(s.place)}</p><div class="evidence-explanation"><h3>What it contributes</h3><p>${esc(s.note)}</p></div><div class="evidence-explanation"><h3>Limits to interpretation</h3><p>${esc(s.limit)}</p></div><div class="evidence-explanation"><h3>How this informed the design</h3><p>${esc(s.use)}</p></div><p class="access-note">Review access: ${esc(s.access)}.</p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Read the original source ↗</a></div></details>`;
}
function evidence(open=''){
 const academic=Object.values(sources).filter(s=>s.kind.startsWith('Academic')).length;
 const activeGroup=hasOwn(sources,open)?sources[open].group:open.startsWith('group-')?open.slice(6):'';
 const topics=Object.entries(groups).map(([group,label])=>`<details class="source-topic rights-topic" id="group-${group}" tabindex="-1"${activeGroup===group?' open':''}>
  <summary><h2 id="heading-${group}">${esc(label)}</h2></summary>
  <div class="rights-topic-body">${Object.entries(sources).filter(([,s])=>s.group===group).map(([id,s])=>sourceCard(id,s,open)).join('')}
   <button class="primary secondary" data-action="paired-start" data-id="${({ireland:'garda-search',community:'public-fair-treatment',decisions:'garda-street',outcomes:'garda-supervision',learning:'garda-supervision'})[group]}" data-role="garda">Practise a related situation</button>
  </div>
 </details>`).join('');
 return `<div class="content-page evidence-page"><p class="eyebrow">CHECK THE EVIDENCE. KEEP ITS LIMITS IN VIEW.</p><h1>Evidence & sources</h1><p class="page-lead">A selected review of ${academic} academic publications, alongside Irish law, professional guidance and community research. Each source explains how it informed the resource.</p>${paired.resumeLink()}${returnToSession()}
 <div class="rights-topics">${topics}</div>
 <section class="info-block important"><h2>What this review covers</h2><p>The reading spans suspicion, stereotyping, police culture, Traveller and minority experiences, procedural justice, search patterns and training. International findings inform reflection; Irish law governs the Irish examples.</p><p>This is a substantial, non-exhaustive evidence review, not a systematic review of all literature. Access ranges from selected full-text sections to abstracts and publisher descriptions, as labelled below. The resource has not been independently evaluated.</p></section>
 <section class="info-block"><h2>Three distinctions worth keeping</h2><dl class="evidence-distinctions"><dt>A pattern and its cause</dt><dd>A disparity calls for careful inquiry. Counts alone cannot identify every mechanism or determine an individual case.</dd><dt>A fair explanation and a lawful power</dt><dd>Respectful communication matters alongside a valid basis for the action. One does not replace the other.</dd><dt>Learning and changed practice</dt><dd>Knowing more or completing a learning activity does not establish lasting changes in real encounters.</dd></dl>${sourceLinks(['carvalho','petersen','fraRacism'])}</section>
 </div>`;
}
function about(hash='about'){return renderAboutRedesign({activeSection:hash,siteRole:'garda',resume:paired.resumeLink(),returnToSession:returnToSession(),evidenceHref:paired.gardaEvidenceHref});}
function jumpAbout(hash){
 if(!main.querySelector?.('.about-redesign'))return false;
 const id=aboutSectionId(hash)||(hash==='about'?'game-title':null),target=id&&document.getElementById(id);
 if(!target)return false;
 revealAboutTarget(target);
 const current=hash==='about/workshop'?'#about/research':'#'+hash;
 main.querySelectorAll('.about-section-nav a').forEach(link=>{if(link.getAttribute('href')===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
 target.scrollIntoView({block:'start',behavior:'instant'});focusControl(target);return true;
}
function notFound(){return '<div class="content-page"><h1>This page was not found.</h1><p>Choose a situation or explore the evidence library.</p><a class="primary" href="#play">All situations</a></div>';}
function render(focus=true,{position=focus}={}){
 let html;

 try{
  let hash=paired.referenceRoute(location.hash.slice(1)||'play');
 if(hash==='accessibility'){html=accessibilityPage();document.title='Accessibility | Stopped: Both Sides';paired.updateSiteLink(hash);document.querySelectorAll('[data-nav]').forEach(a=>a.removeAttribute('aria-current'));reading.decorate(hash,html);if(position)focusMain(focus);return;}
 if(paired.handles(hash)){
  html=paired.view(hash);
  document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===(hash.startsWith('progress')?'progress':'encounters'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=(hash.startsWith('pathways')?'Guided pathways':hash==='research'?'Explore the evidence':hash==='terms'?'Key terms':'Explore')+' | Stopped: Both Sides';paired.updateSiteLink(hash);reading.decorate(hash,html);if(position&&(!focus||!paired.focusReturnedList()))focusMain(focus);return;
 }
 let view='play',target='';
  if(hash.startsWith('scenario/')){
   session=paired.practiceSession(hash,session,startSession);
   if(!session){html=notFound();view='missing';}
   else{
    hash='scenario/'+session.scenarioId;
    if(reading.language==='ga'){paired.transferOriginal(session,focus);if(position&&!focus)focusMain(false);return;}
    view='encounters';html=game();
   }
  }else if(hash==='evidence'||hash.startsWith('evidence/')){view='evidence';const id=hash.slice(9);if(id&&!hasOwn(sources,id)&&!(id.startsWith('group-')&&hasOwn(groups,id.slice(6)))){html=notFound();view='missing';}else{html=evidence(id);target=id?(hasOwn(sources,id)?`source-${id}`:id):'';}}
  else if(hash==='about'||aboutSectionId(hash)){view='about';html=about(hash);target=aboutSectionId(hash)||'';}
  else if(hash==='play'||hash==='main'){html=paired.landing();}
  else{view='missing';html=notFound();}
  document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=`${view==='evidence'?'Evidence & sources':view==='about'?'About the project':view==='missing'?'Page not found':hash.startsWith('scenario/')&&session?scenarioById[session.scenarioId].title:'Stopped: Both Sides'} | Stopped: Both Sides — Garda perspective`;
  paired.updateSiteLink(hash);reading.decorate(hash,html);
  if(position){if(target){const element=document.getElementById(target);revealAboutTarget(element);element?.scrollIntoView({block:'start',behavior:'instant'});if(focus)focusControl(element);}else focusMain(focus);}
 }catch(error){html='<div class="error"><h1>The resource could not load.</h1><p>Refresh the page to try again. You can still read the <a href="https://www.garda.ie/en/about-us/publications/policy-documents/garda-decision-making-model.pdf">Garda Decision Making Model</a>.</p></div>';reading.decorate('error',html);if(position)focusMain(focus);console.error(error);}
}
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
 if(paired.handleClick(event))return;
 const button=event.target.closest('button[data-action]');if(!button)return;
 switch(button.dataset.action){
  case 'start':
   paired.beginPractice(button.dataset.id,()=>{
    session=startSession(button.dataset.id);
    if(location.hash===`#scenario/${session.scenarioId}`)render();else location.hash=`scenario/${session.scenarioId}`;
   });
   break;
  case 'choose':{const next=choose(session,Number(button.dataset.index));if(next===session)return;session=next;render(false);focusControl(document.querySelector('#feedback'));break;}
  case 'change':{
   if(!session||session.complete||session.selected===null)return;
   session={...session,selected:null};render(false);focusControl(document.querySelector('#choice-title'));break;
  }case 'next':{const next=advance(session);if(next===session)return;session=next;render();break;}
  case 'journey-practice-revisit':{const i=Number(button.dataset.index);if(!session||!Number.isInteger(i)||i<0||i>=session.history.length)break;while(session.history.length>i)session=previous(session);history.replaceState(null,'','#scenario/'+session.scenarioId);render();break;}case 'back':session=previous(session);render();break;
 }
});
document.querySelector('.skip')?.addEventListener('click',event=>{event.preventDefault();main.focus({preventScroll:true});focusPageStart(main,{focus:false});});
window.addEventListener('hashchange',()=>{if(!jumpAbout(location.hash.slice(1)))render();});
await reading.ready;
// Establish the refresh position without giving static headings keyboard focus.
// User-initiated route changes still focus their heading through render().
const pageStart=window.__stoppedPageStart;
const reloading=pageStart?.reloading??(performance.getEntriesByType('navigation')[0]?.type==='reload'||performance.navigation?.type===1);
const sourceLink=!pageStart?.restoringHistory&&(location.hash.startsWith('#evidence/')||!!aboutSectionId(location.hash.slice(1)));
const refreshPosition=reloading&&(pageStart?.active??true);
render(!reloading&&sourceLink,{position:refreshPosition||(!reloading&&sourceLink)});
// Re-resolve source targets after each layout change; rendering replaces nodes.
pageStart?.claim(()=>{
 const section=aboutSectionId(location.hash.slice(1));if(section)return document.getElementById(section);
 const hash=location.hash.slice(1).split('~')[0];
 const id=hash.startsWith('evidence/')?hash.slice(9):'';
 return id?document.getElementById(hasOwn(sources,id)?'source-'+id:id):null;
});
createSiteSearch({siteRole:"garda",getLanguage:()=>reading.language,getRole:()=>perspectiveForRoute(location.hash,"garda"),startSituation:(id,role)=>paired.startSituation(id,role)});
