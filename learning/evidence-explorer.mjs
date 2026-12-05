import {escapeHTML as esc} from '../locales/html.mjs';
import {translateText} from '../locales/active-language.mjs?v=about-three-line-tagline-20261205';
import {encounters,references} from '../encounters/catalog.mjs?v=site-repairs-20261125';
import {searchFigures,reviewScene,reviewQuestions,reviewExamples} from './play-content.mjs?v=learning-language-20261120';
import {learningLinks} from './pathways.mjs?v=civic-redesign-20261129-1';

export function calculateRate(finds,searches){
 const denominator=Number(searches),numerator=Number(finds);
 if(!Number.isFinite(denominator)||!Number.isFinite(numerator)||denominator<=0||numerator<0||numerator>denominator)return null;
 return numerator/denominator;
}
export function normaliseFigures(finds,searches){
 const total=Math.min(100,Math.max(1,Math.round(Number(searches))||1));
 const found=Math.min(total,Math.max(0,Math.round(Number(finds))||0));
 return {searches:total,finds:found,rate:found/total};
}
const percent=(value,language)=>new Intl.NumberFormat(language,{style:'percent',maximumFractionDigits:1}).format(value);
const sourceList=ids=>`<ul lang="en-IE" dir="ltr" data-no-translate>${ids.map(id=>references[id]).filter(Boolean).map(source=>`<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a>${source.authors?`<span class="source-byline">${esc(source.authors)}</span>`:''}</li>`).join('')}</ul>`;

export function evidenceExplorer(figures=searchFigures,language='en'){
 return `<section class="evidence-explorer" aria-labelledby="evidence-explorer-title"><div class="evidence-explorer-heading"><p class="eyebrow">TRY THE NUMBERS</p><h2 id="evidence-explorer-title">Counts and proportions</h2><p id="evidence-example-note">These are fictional numbers for learning, not statistics about Garda activity.</p><p>Change the number of searches or finds. Compare the counts with the share of searches in which something was found.</p></div>
 <div class="evidence-controls">${figures.map((group,index)=>`<fieldset data-figure-group="${index}"><legend id="figure-group-${index}">${esc(group.group)}</legend>${['searches','finds'].map(measure=>`<div class="evidence-slider"><label id="figure-label-${index}-${measure}" for="figure-${index}-${measure}">${measure==='searches'?'Searches':'Finds'}</label><output aria-live="off" for="figure-${index}-${measure}" data-figure-value="${index}-${measure}"><bdi>${group[measure]}</bdi></output><input type="range" id="figure-${index}-${measure}" data-figure-input data-group="${index}" data-measure="${measure}" min="${measure==='searches'?1:0}" max="${measure==='searches'?100:group.searches}" step="1" value="${group[measure]}" aria-labelledby="figure-group-${index} figure-label-${index}-${measure}" aria-describedby="evidence-example-note"></div>`).join('')}</fieldset>`).join('')}</div>
 <div class="evidence-results"><table class="search-figures"><caption>Compare counts and find rates</caption><thead><tr><th scope="col">Group</th><th scope="col">Searches</th><th scope="col">Finds</th><th scope="col">Find rate</th></tr></thead><tbody>${figures.map((group,index)=>`<tr><th scope="row">${esc(group.group)}</th><td data-result="${index}-searches"><bdi>${group.searches}</bdi></td><td data-result="${index}-finds"><bdi>${group.finds}</bdi></td><td data-result="${index}-rate"><bdi>${percent(group.finds/group.searches,language)}</bdi></td></tr>`).join('')}</tbody></table>
 <div class="rate-visual" aria-hidden="true">${figures.map((group,index)=>`<div class="rate-row"><span>${esc(group.group)}</span><span class="rate-track"><span data-rate-bar="${index}" style="width:${group.finds/group.searches*100}%"></span></span><bdi data-rate-label="${index}">${percent(group.finds/group.searches,language)}</bdi></div>`).join('')}</div>
 <p class="rate-conclusion" data-rate-conclusion>${figures[0].finds*figures[1].searches===figures[1].finds*figures[0].searches?'The find rates are the same.':'The find rates are different.'}</p><p class="rate-formula"><span>Find rate</span> = <span>Finds</span> ÷ <span>Searches</span> × 100%</p>
 <p class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-rate-announcement></p></div>
 <button class="primary secondary" type="button" data-action="reset-evidence-example">Reset example</button>
 </section>`;
}

export function updateEvidenceExplorer(target,language='en',reset=false){
 const explorer=target.closest?.('.evidence-explorer');
 if(!explorer)return false;
 const figures=searchFigures.map((original,index)=>{
  const total=explorer.querySelector(`[data-group="${index}"][data-measure="searches"]`);
  const found=explorer.querySelector(`[data-group="${index}"][data-measure="finds"]`);
  const current=normaliseFigures(reset?original.finds:found.value,reset?original.searches:total.value);
  total.value=String(current.searches);found.max=String(current.searches);found.value=String(current.finds);
  for(const measure of ['searches','finds']){
   explorer.querySelector(`[data-figure-value="${index}-${measure}"] bdi`).textContent=String(current[measure]);
   explorer.querySelector(`[data-result="${index}-${measure}"] bdi`).textContent=String(current[measure]);
  }
  const rate=percent(current.rate,language);
  explorer.querySelector(`[data-result="${index}-rate"] bdi`).textContent=rate;
  explorer.querySelector(`[data-rate-bar="${index}"]`).style.width=(current.rate*100)+'%';
  explorer.querySelector(`[data-rate-label="${index}"]`).textContent=rate;
  return {group:original.group,...current};
 });
 const equal=figures[0].finds*figures[1].searches===figures[1].finds*figures[0].searches;
 explorer.querySelector('[data-rate-conclusion]').textContent=translateText(equal?'The find rates are the same.':'The find rates are different.',language);
 explorer.querySelector('[data-rate-announcement]').textContent=figures.map((group,index)=>`${translateText(searchFigures[index].group,language)}: ${group.finds} / ${group.searches} = ${percent(group.rate,language)}.`).join(' ');
 return figures;
}

export function renderResearch(role='public',{libraryHref,rightsHref,figures,language='en'}={}){
 const encounter=encounters['garda-supervision'],opening=encounter.nodes[encounter.start];
 const library={href:libraryHref||new URL('../garda/#evidence',import.meta.url).href};
 const rights={href:rightsHref||new URL('../#rights',import.meta.url).href};
 return `<div class="learning-page research-page">${learningLinks()}<header class="learning-page-heading"><p class="eyebrow">ASK WHAT THE EVIDENCE CAN SHOW</p><h1>Explore the evidence</h1><p class="page-lead">Start with a learning point. Try the numbers, examine the missing information and follow the sources.</p></header>
 <section class="research-learning-point" aria-labelledby="research-point-title"><div><p class="eyebrow">THE LEARNING POINT</p><h2 id="research-point-title">What the numbers leave out</h2><p>${esc(opening.views.public.lesson)}</p></div><div><h3>The situation behind the example</h3><p>${esc(reviewScene)}</p><button class="primary secondary" data-action="paired-start" data-id="garda-supervision" data-role="${role}">Explore this situation</button></div></section>
 ${evidenceExplorer(figures,language)}
 <section class="research-questions"><h2>What else would you need to know?</h2><p>${esc(opening.views.garda.lesson)}</p><div class="research-context-grid">${reviewExamples.map(([title,example,question])=>`<details><summary>${esc(title)}</summary><p>${esc(example)}</p><p class="reflection-question">${esc(question)}</p></details>`).join('')}</div><aside class="learning-reflection"><h3>Pause and reflect</h3><ul>${reviewQuestions.map(question=>`<li>${esc(question)}</li>`).join('')}</ul></aside></section>
 <section class="research-sources"><h2>Follow the evidence</h2><details open><summary>Research behind this learning point</summary><p>Read the original studies alongside their methods, setting and limitations in the evidence library.</p>${sourceList(opening.views.garda.refs)}<a href="${library.href}">Evidence library</a></details><details><summary>Legal references and professional guidance</summary><p>Use the sources attached to each decision to check the relevant power, right or responsibility.</p><div class="action-group"><a href="${rights.href}">Human and Civil Rights & sources</a><a href="${library.href}">Evidence & sources</a></div></details><details><summary>Bibliography and methodology</summary><p>Fictional situations support reflection. Research findings from other settings require careful interpretation.</p><a href="#about">Research, limitations and evaluation</a></details></section>
 </div>`;
}
