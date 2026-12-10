import {encounters,roleLabels} from './catalog.mjs?v=site-repairs-20261125';
import {escapeHTML as esc} from '../locales/html.mjs';

// Derive exclusively from recorded history and authored choice destinations.
// A response in the other perspective is not the route unless it continued.
export function journeyStages(state){
 const e=encounters[state.id];
 const rows=state.history.map(step=>({
  node:e.nodes[step.nodeId],answers:step.answers,continuedAs:step.continuedAs,
  next:e.nodes[step.nodeId].views[step.continuedAs].choices[step.answers[step.continuedAs]].next
 }));
 if(!state.complete)rows.push({node:e.nodes[state.nodeId],answers:state.answers,continuedAs:null,next:null});
 return rows;
}
const label=t=>'<span>'+esc(t)+'</span>';
const destination=(e,id)=>id==='end'?'Learning recap':e.nodes[id].title;
function responses(e,row,role,complete){
 const view=row.node.views[role],selected=row.answers[role];
 if(!complete&&selected===null)return '';
 return '<div class="journey-perspective"><strong>'+esc(roleLabels[role])+'</strong>'+
 (row.continuedAs===role?'<p class="journey-route-label">'+label('Route taken')+'</p>':'')+
 view.choices.map((choice,i)=>{
  if(!complete&&i!==selected)return '';
  const chosen=i===selected, taken=chosen&&row.continuedAs===role;
  return '<details class="journey-response '+(taken?'journey-taken':chosen?'journey-selected':'journey-alternative')+'"'+(taken||(!complete&&chosen)?' open':'')+'><summary><span class="journey-choice-label">'+label(chosen?'Selected':'Alternative response')+'</span><span>'+esc(choice.text)+'</span></summary><div class="journey-response-body"><p>'+esc(choice.feedback)+'</p><p class="journey-destination"><span aria-hidden="true" class="journey-destination-arrow">&#8594;</span> '+label(taken?'Route taken':row.continuedAs===null?'If you continue':'Possible destination')+' <strong>'+esc(destination(e,choice.next))+'</strong></p></div></details>';
 }).join('')+'</div>';
}
export function renderJourney(state,{practice=false,expanded=false}={}){
 const e=encounters[state.id],rows=journeyStages(state);
 const roles=practice?[state.role]:['public','garda'];
 const body='<p class="journey-help">'+label('Follow the route taken. Compare responses at stages you have visited.')+'</p><div class="journey-scroll" tabindex="0" role="region" aria-label="Your decision journey"><ol class="journey-track" dir="ltr">'+rows.map((row,i)=>{
  const done=row.continuedAs!==null;
  return '<li class="journey-stage '+(done?'journey-visited':'journey-current')+'"'+(!done?' aria-current="step"':'')+'><div class="journey-stage-card" dir="auto"><p class="journey-status"><span aria-hidden="true">'+(i+1)+'</span> '+label(done?'Completed':'Current stage')+'</p><h3>'+esc(row.node.title)+'</h3>'+roles.map(role=>responses(e,row,role,done)).join('')+(done?'<details class="journey-revisit"><summary>Revisit this decision</summary><p>Revisiting replaces this decision and the later route.</p><button type="button" class="text-button" data-action="'+(practice?'journey-practice-revisit':'paired-journey-revisit')+'" data-index="'+i+'">Revisit this decision</button></details>':'')+'</div></li>';
 }).join('')+(state.complete?'<li class="journey-stage journey-end"><div class="journey-stage-card" dir="auto"><h3>Learning recap</h3></div></li>':'')+'</ol></div>';
 return state.complete?'<section class="decision-journey journey-recap" aria-labelledby="journey-heading"><h2 id="journey-heading">Your decision journey</h2>'+body+'</section>':'<details class="decision-journey journey-compact" data-journey-id="'+esc(state.id)+'"'+(expanded?' open':'')+'><summary><strong>Your decision journey</strong> <span class="journey-count">'+state.history.length+' <span>Completed</span></span></summary>'+body+'</details>';
}
