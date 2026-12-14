import {escapeHTML as esc} from '../locales/html.mjs';
import {encounters, references, roles, roleLabels} from '../encounters/catalog.mjs?v=site-repairs-20261125';
import {decodeState} from '../encounters/engine.mjs?v=redesign-20261128';
import {topicGroups} from '../encounters/presentation.mjs?v=site-repairs-20261125';
import {characterArtwork} from '../encounters/characters.mjs?v=redesign-20261128';
import {storyCharacter} from '../encounters/story-cast.mjs?v=redesign-20261128';
import {
 discussionQuestions, evidenceTasks, openingPerspectives, practiceGoals, reviewBackground,
 reviewExamples, reviewQuestions, reviewScene, searchFigures, termFor
} from './play-content.mjs?v=learning-language-20261120';

const topicFor = id => topicGroups.find(topic=>topic.encounters.includes(id));
const reviewOpening = (id,nodeId) => id==='garda-supervision'&&nodeId==='supervision-start';

export function practiceGoal(id){
 return esc(encounters[id]?.goal||practiceGoals[id]||'');
}

export function situationStory(id,nodeId,story){
 if(!reviewOpening(id,nodeId))return '<p class="story-text">'+esc(story)+'</p>';
 const rows=searchFigures.map(({group,searches,finds})=>
  '<tr><th scope="row">'+esc(group)+'</th><td>'+searches+'</td><td>'+finds+'</td><td>'+(finds/searches*100)+'%</td></tr>'
 ).join('');
 return '<p class="story-text">'+esc(reviewScene)+'</p>'+
  '<table class="search-figures"><caption>Fictional search records</caption>'+
  '<thead><tr><th scope="col">Group</th><th scope="col">Searches</th><th scope="col">Finds</th><th scope="col">Find rate</th></tr></thead>'+
  '<tbody>'+rows+'</tbody></table>'+
  '<details class="case-disclosure"><summary>Read the meeting background</summary><p class="story-text">'+esc(reviewBackground)+'</p></details>';
}

export function termsInDecision(id){
 const term=termFor(id,topicFor(id)?.id);
 if(!term)return '';
 const [name,definition]=term;
 return '<details class="case-disclosure"><summary>Terms in this decision</summary><dl><dt>'+esc(name)+'</dt><dd>'+esc(definition)+'</dd></dl><a href="#terms">Key terms</a></details>';
}

export function reviewExploration(id,nodeId){
 if(!reviewOpening(id,nodeId))return '';
 const examples=reviewExamples.map(([label,example,question])=>
  '<details class="case-disclosure" name="review-example"><summary>'+esc(label)+'</summary>'+
  '<p>'+esc(example)+'</p><p>'+esc(question)+'</p></details>'
 ).join('');
 return '<details class="case-disclosure review-exploration"><summary>Explore what else might help</summary>'+
  '<p>Choose one hypothetical detail to consider.</p>'+examples+'<a href="#research">Explore the evidence</a></details>';
}

const evidenceOptions = [
 ['seen','Observed'],
 ['told','Reported'],
 ['check','Still to check']
];
const evidenceReasons = {
 seen:'This detail was directly observed.',
 told:'This information was reported by someone.',
 check:'The information in the scene does not settle this question.'
};

export function evidenceCheck(id,nodeId){
 const rows=evidenceTasks[id+'/'+nodeId];
 if(!rows)return '';
 const options=evidenceOptions.map(([key,label])=>'<option value="'+key+'">'+esc(label)+'</option>').join('');
 const fields=rows.map(([statement,expected],index)=>{
  const field='evidence-fact-'+index;
  return '<div class="evidence-check-row" data-expected="'+expected+'">'+
   '<label for="'+field+'">'+esc(statement)+'</label>'+
   '<select id="'+field+'" data-evidence-select aria-describedby="'+field+'-result">'+
    '<option value="">Choose</option>'+options+
   '</select>'+
   '<div class="evidence-check-result" id="'+field+'-result" aria-live="polite">'+
    '<span data-evidence-correct hidden>'+esc(evidenceReasons[expected])+'</span>'+
    '<span data-evidence-hint hidden>Look again at where this information came from.</span>'+
   '</div>'+
  '</div>';
 }).join('');
 return '<details class="case-disclosure evidence-check"><summary>Check the facts</summary><p>How is each detail known?</p>'+fields+'</details>';
}

export function checkEvidenceResponse(event){
 const select=event.target;
 if(!select.matches?.('[data-evidence-select]'))return;
 const row=select.closest('.evidence-check-row');
 const correct=select.value===row.dataset.expected;
 row.querySelector('[data-evidence-correct]').hidden=!correct;
 row.querySelector('[data-evidence-hint]').hidden=!select.value||correct;
}

const comparisonSources = ids => '<details class="source-details comparison-sources"><summary>Read the sources for this decision</summary><ul lang="en-IE" data-no-translate>'+ids.map(id=>{
 const source=references[id];
 return source?'<li><a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.title)+' <span aria-hidden="true">↗</span></a></li>':'';
}).join('')+'</ul></details>';

// A short index keeps both people visible before the longer stacked cards on
// phones. Its controls move to a heading; they never select a different role.
function comparisonRoleIndex(state,stage){
 return '<div class="comparison-index" role="group" aria-label="Compare this decision">'+roles.map(role=>{
  const person=storyCharacter(state,role,stage.id),art=characterArtwork(person);
  const name=person.descriptive?'<span>'+esc(person.name)+'</span>':'<bdi data-no-translate>'+esc(person.name)+'</bdi>';
  return '<button class="comparison-index-button" type="button" data-role-tone="'+role+'" data-action="paired-compare-role" data-compare-role="'+role+'" aria-controls="comparison-role-'+role+'">'+
   '<span class="comparison-index-portrait" data-comparison-character="'+esc(person.id)+'" aria-hidden="true">'+
    '<span class="character-image"><img src="'+esc(art.src)+'" width="'+art.width+'" height="'+art.height+'" alt="" loading="lazy" decoding="async" style="'+esc(art.style)+'"></span>'+
   '</span><span class="comparison-index-role">'+esc(roleLabels[role])+'</span><span class="comparison-index-name">'+name+'</span></button>';
 }).join('')+'</div>';
}

// Both the current decision and the recap use the same stage-aware people,
// answers and authored explanations. Presentation never changes the route.
export function comparisonRoleCards(state,stage,{answers=state.answers,prefix='comparison-role',recap=false,continuedAs=null,paired=false}={}){
 const opening=encounters[state.id].start===stage.id?openingPerspectives[state.id]:null;
 const showReasoning=recap||roles.some(role=>answers[role]!==null);
 return roles.map(role=>{
  const view=stage.views[role];
  const index=answers[role],choice=index===null?null:view.choices[index];
  const context=opening?.[role]||view.context||stage.scene;
  // The authored person can differ from the learner's avatar, and can change
  // at a particular stage. Match the illustration rather than the saved ID.
  const person=storyCharacter(state,role,stage.id),art=characterArtwork(person);
  const titleId=prefix+'-'+role;
  const name=person.descriptive?'<span>'+esc(person.name)+'</span>':'<bdi data-no-translate>'+esc(person.name)+'</bdi>';
  const information='<div class="comparison-information"><h4>What this person knows</h4><p class="comparison-role-context">'+esc(context)+'</p></div>';
  const explanation=choice?'<p class="comparison-feedback">'+esc(choice.feedback)+'</p>':'';
  const edit=paired?`<button class="text-button comparison-edit" type="button" data-action="paired-edit-role" data-role="${role}" aria-describedby="${titleId}">Try another answer</button>`:'';
  return '<section data-role-tone="'+role+'" class="decision-comparison-role'+(recap?' recap-role':'')+'" aria-labelledby="'+titleId+'"'+(role===state.role?' data-current-role="true"':'')+'>'+
    '<div class="comparison-person">'+
      '<span class="comparison-portrait" data-comparison-character="'+esc(person.id)+'" aria-hidden="true">'+
       '<span class="character-image"><img src="'+esc(art.src)+'" width="'+art.width+'" height="'+art.height+'" alt="" loading="lazy" decoding="async" style="'+esc(art.style)+'"></span>'+
      '</span>'+
      '<div class="comparison-person-copy"><h3 id="'+titleId+'" tabindex="-1">'+esc(roleLabels[role])+'</h3>'+
       '<p class="comparison-name">'+name+'</p>'+
       (role===state.role?'<span class="comparison-current">Current perspective</span>':'')+
       (continuedAs===role?'<span class="comparison-route">Continued this stage</span>':'')+
      '</div>'+
    '</div>'+
    (paired?'':information)+
    '<div class="comparison-question"><h4>This role’s question</h4><p class="comparison-prompt">'+esc(view.prompt)+'</p></div>'+
    '<div class="comparison-answer'+(choice?' is-answered':' is-unanswered')+'"><h4>Your answer</h4><p>'+
    (choice?esc(choice.text):'No answer yet')+'</p></div>'+
    edit+
    (paired?'<details class="comparison-reasoning"><summary>Why this response matters</summary>'+explanation+information+'</details>':
     showReasoning?'<div class="comparison-reasoning">'+
      (choice?'<h4>Why this response matters</h4>'+explanation:'')+
      '<h4>'+(role==='garda'?'Powers and responsibilities':'Rights and responsibilities')+'</h4><p class="comparison-principle">'+esc(view.lesson)+'</p>'+
      comparisonSources(view.refs)+'</div>':'<p class="comparison-before-answer">Choose a response to explore the reasoning.</p>')+
   '</section>';
 }).join('');
}

// Keep the two decisions together. Their original lessons and references
// supply the contrast, including for authored variations and witness roles.
function roleDifference(stage){
 return '<section class="comparison-difference" aria-labelledby="difference-heading">'+
  '<h3 id="difference-heading">What changes with the role?</h3>'+
  roles.map(role=>{
   const view=stage.views[role];
   return '<div data-role-tone="'+role+'"><h4>'+esc(roleLabels[role])+'</h4>'+
    '<p class="comparison-principle">'+esc(view.lesson)+'</p>'+comparisonSources(view.refs)+'</div>';
  }).join('')+'</section>';
}

export function decisionComparison(state,stage,open=false){
 const paired=roles.every(role=>state.answers[role]!==null);
 const active=stage.views[state.role].choices[state.answers[state.role]];
 const scene=reviewOpening(state.id,stage.id)?reviewScene:stage.scene;
 const next=paired?`<button class="primary secondary" type="button" data-action="paired-comparison-next" aria-describedby="route-next-role">${active.next==='end'?'View recap':'Next decision'}</button>`:'';
 return '<section class="comparison-feature" aria-labelledby="comparison-heading">'+
  '<div class="comparison-introduction"><p class="eyebrow">THE SAME MOMENT</p><h2 id="comparison-heading">Two perspectives, one decision</h2>'+
  '<p>Compare what each person knows, the choices available and the reasons behind each response.</p></div>'+
  '<details id="decision-comparison" class="case-disclosure decision-comparison" data-decision="'+state.id+'/'+stage.id+'"'+(open?' open':'')+'>'+
  '<summary>'+(paired?'Compare both answers':'Compare this decision')+'</summary>'+
  '<h3 class="comparison-shared">What stays the same?</h3><p class="comparison-context">'+esc(scene)+'</p>'+
  comparisonRoleIndex(state,stage)+
  '<div class="comparison-roles">'+comparisonRoleCards(state,stage,{paired})+'</div>'+
  (paired?roleDifference(stage):'')+
  '<p class="comparison-responsibility">Different perspectives do not mean equal powers or equal responsibility.</p>'+
  '<div class="comparison-return">'+next+'<button class="text-button" type="button" data-action="paired-question">Back to your decision</button></div>'+
  '</details></section>';
}

export function recapPractice(id,role,answer,mode='shared'){
 const lessonTopic=topicFor(id);
 const candidates=[...(lessonTopic?.encounters||[]),...Object.keys(encounters)];
 const next=encounters[candidates.find(other=>other!==id&&(mode==='shared'||encounters[other].origin===role))];
 const start=mode==='practice'
  ? 'data-action="start" data-id="'+next.originalId+'"'
  : 'data-action="paired-start" data-id="'+next.id+'" data-role="'+role+'"';
 return '<section class="info-block recap-practice" aria-labelledby="apply-learning-title">'+
  '<p class="eyebrow">REFLECT AND APPLY</p><h2 id="apply-learning-title">Try what you learned</h2>'+
  '<blockquote class="recap-reflection"><p>What new fact would change your response?</p></blockquote>'+
  '<details class="recap-last-answer"><summary>Look back at your last answer</summary><p>'+esc(answer)+'</p></details>'+
  '<button class="primary secondary" '+start+'><span>Try a related situation</span><span>'+esc(next.title)+'</span></button>'+
 '</section>';
}

export function discussionLink(id,role){
 return '<a class="text-button" href="#discussion/'+role+'/'+id+'">Explore and discuss this situation</a>';
}

export function discussionGuide(encounter,role){
 const questions=encounter.id==='garda-supervision'?reviewQuestions:discussionQuestions;
 const otherRole=role==='public'?'garda':'public';
 return '<div class="content-page discussion-guide">'+
  '<a class="text-button" href="#encounters/'+role+'/'+topicFor(encounter.id).id+'">Back to browsing situations</a>'+
  '<h1>Explore and discuss this situation</h1>'+
  '<h2>'+esc(encounter.title)+'</h2>'+
  ''+
  '<p>'+esc(encounter.description)+'</p>'+
  '<ol><li>Choose a participant. Other people can follow along as observers.</li>'+
  '<li>Pause after a decision and compare what each person had to consider.</li>'+
  '<li>Discuss these two questions together.<ul>'+questions.map(question=>'<li>'+esc(question)+'</li>').join('')+'</ul></li></ol>'+
  '<div class="action-group"><button class="primary" data-action="paired-start" data-id="'+encounter.id+'" data-role="'+role+'">Explore this situation</button>'+
  '<a class="text-button" href="#discussion/'+otherRole+'/'+encounter.id+'">'+
  (role==='garda'?'Switch to the public perspective':'Switch to the Garda perspective')+'</a></div>'+
  ''+
 '</div>';
}

export function progressSkills(progress){
 const practised=new Set(Object.entries(progress.records)
  .filter(([,record])=>Object.keys(record.decisions).length)
  .map(([key])=>key.split('/')[0]));
 if(!practised.size)return '';
 const compared=progress.saved.some(entry=>{
  if(entry.mode!=='shared')return false;
  const run=decodeState(entry.token);
  return run&&[run.answers,...run.history.map(step=>step.answers)].some(answer=>answer.public!==null&&answer.garda!==null);
 });
 return '<section class="info-block progress-skills"><details class="progress-disclosure"><summary><h2>What you have practised</h2></summary><div class="progress-disclosure-body"><ul>'+
  [...practised].map(id=>'<li>'+practiceGoal(id)+'</li>').join('')+
  (compared?'<li>Answered from both perspectives at the same decision</li>':'')+
 '</ul></div></details></section>';
}
