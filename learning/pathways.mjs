import {escapeHTML as esc} from '../locales/html.mjs';
import {encounters,roleLabels,roles,references} from '../encounters/catalog.mjs?v=site-repairs-20261125';
import {learningStatus,topicGroups} from '../encounters/presentation.mjs?v=site-repairs-20261125';
import {practiceGoals,termFor,discussionQuestions} from './play-content.mjs?v=learning-language-20261120';
import {pathways,pathwayFor} from './pathways-data.mjs?v=civic-redesign-20261129-1';
export {pathways,pathwayFor};

export const learningLinks=()=>`<nav class="learning-resource-nav" aria-label="Learning resources"><a href="#pathways">Guided pathways</a><a href="#research">Explore the evidence</a><a href="#terms">Key terms</a><a href="#about">About the project</a></nav>`;

export function pathwayProgress(pathway,progress,role){
 const completed=pathway.encounters.filter(id=>learningStatus(progress,id,role)==='Completed').length;
 const next=pathway.encounters.find(id=>learningStatus(progress,id,role)!=='Completed');
 return {completed,total:pathway.encounters.length,next};
}

function roleChoice(id,role){
 return `<div class="pathway-role" role="group" aria-label="Starting role">${roles.map(item=>`<a class="primary ${role===item?'':'secondary'}" data-role-tone="${item}" href="#pathways/${id||'all'}/${item}"${role===item?' aria-current="true"':''}>${roleLabels[item]}</a>`).join('')}</div>`;
}

export function renderPathways({progress,role='public',id='all'}){
 if(!roles.includes(role))return null;
 const selected=id!=='all'?pathwayFor(id):null;
 if(id!=='all'&&!selected)return null;
 const list=selected?[selected]:pathways;
 return `<div class="learning-page pathways-page" data-pathway-role="${role}">${learningLinks()}
 <header class="learning-page-heading"><p class="eyebrow">LEARN WITH A PURPOSE</p><h1>${selected?esc(selected.title):'Guided pathways'}</h1><p class="page-lead">${selected?esc(selected.objective):'Choose a learning goal. Follow a short sequence of existing situations, then compare and reflect.'}</p>${roleChoice(selected?.id,role)}</header>
 ${selected?`<p><a href="#pathways/all/${role}">All pathways</a></p>`:''}
 <div class="pathway-list">${list.map((pathway,index)=>{
  const result=pathwayProgress(pathway,progress,role);
  const heading=selected?'Your learning sequence':pathway.title;
  return `<section class="pathway-panel" aria-labelledby="pathway-${pathway.id}" data-pathway="${pathway.id}">
   <div class="pathway-introduction"><p class="eyebrow"><span>PATHWAY</span> <bdi>${selected?pathways.indexOf(pathway)+1:index+1}</bdi></p><h2 id="pathway-${pathway.id}">${esc(heading)}</h2>${selected?'':`<p>${esc(pathway.objective)}</p>`}<p>${esc(pathway.sequence)}</p>
   <div class="pathway-status"><span><bdi>${result.completed} / ${result.total}</bdi> <span>situations completed in this perspective</span></span><progress max="${result.total}" value="${result.completed}" aria-labelledby="pathway-${pathway.id}">${result.completed}/${result.total}</progress></div>
   ${selected?(result.next?`<button class="primary" data-action="paired-pathway-start" data-pathway="${pathway.id}" data-id="${result.next}" data-role="${role}">Continue this pathway</button>`:'<p class="pathway-complete">Sequence completed. Revisit a situation or explore the other perspective.</p>'):`<a class="primary secondary" href="#pathways/${pathway.id}/${role}">Explore this pathway</a>`}
   </div>
   ${selected?`<ol class="pathway-steps">${pathway.encounters.map((encounterId,step)=>{
    const encounter=encounters[encounterId],status=learningStatus(progress,encounterId,role);
    const saved=progress.saved?.find(entry=>entry.mode==='shared'&&entry.id===encounterId&&!entry.complete);
    const label=saved?'Resume your situation':status==='Completed'?'Revisit this situation':'Start this situation';
    return `<li><span class="pathway-step-number" aria-hidden="true">${step+1}</span><div><h3>${esc(encounter.title)}</h3><p>${esc(encounter.goal||practiceGoals[encounterId]||encounter.description)}</p><p class="pathway-step-status">${status}</p><button class="text-button" data-action="paired-pathway-start" data-pathway="${pathway.id}" data-id="${encounterId}" data-role="${role}" aria-describedby="pathway-step-${step}">${label}</button><span class="sr-only" id="pathway-step-${step}">${esc(encounter.title)}</span></div></li>`;
   }).join('')}</ol>`:''}
  </section>`;
 }).join('')}</div>
 <aside class="learning-reflection"><h2>Pause and reflect</h2><ul>${discussionQuestions.map(question=>`<li>${esc(question)}</li>`).join('')}</ul><p>Completion records your activity in these situations. It does not establish professional competence or learning outside the resource.</p><a href="#progress">View all progress</a></aside>
 </div>`;
}

export function renderTerms(role='public'){
 const examples=['public-street','public-search','public-custody','public-young-person','public-fair-treatment','garda-supervision'];
 return `<div class="learning-page terms-page">${learningLinks()}<header class="learning-page-heading"><p class="eyebrow">WORDS IN CONTEXT</p><h1>Key terms</h1><p class="page-lead">Read a short explanation, then explore the situation and its sources.</p></header><dl class="terms-list">${examples.map(id=>{
  const encounter=encounters[id],topic=topicGroups.find(group=>group.encounters.includes(id));
  const [name,definition]=termFor(id,topic?.id),stage=encounter.nodes[encounter.start],view=stage.views[role];
  return `<div><dt>${esc(name)}</dt><dd><p>${esc(definition)}</p><details><summary>Meaning in this situation</summary><p>${esc(view.lesson)}</p><ul lang="en-IE" dir="ltr" data-no-translate>${view.refs.map(ref=>references[ref]).filter(Boolean).map(source=>`<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a></li>`).join('')}</ul></details><button class="text-button" data-action="paired-start" data-id="${id}" data-role="${role}">${esc(encounter.title)}</button></dd></div>`;
 }).join('')}</dl></div>`;
}

export function homeLearningResources(){
 return `<details class="home-learning-resources" aria-labelledby="home-learning-title"><summary class="landing-disclosure-trigger"><h2 id="home-learning-title">Learning resources<span class="landing-disclosure-caret" aria-hidden="true"></span></h2><span class="home-learning-hint">Pathways, evidence and key terms</span></summary><div class="home-learning-content"><p>Follow a guided pathway or take a closer look at the evidence.</p><div class="home-learning-links"><a href="#pathways"><strong>Guided pathways</strong><span>Rights, equality, professional decisions, communication and community learning.</span></a><a href="#research"><strong>Explore the evidence</strong><span>Try an interactive example and follow the sources.</span></a><a href="#terms"><strong>Key terms</strong><span>Short explanations linked to existing situations in the resource.</span></a></div></div></details>`;
}
