import test from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../locales/languages.mjs';
import {redesignLanguages,redesignRows,redesignCopy} from '../locales/redesign-copy.mjs?v=civic-redesign-20261129-1';
import {learningCopy} from '../locales/play-copy.mjs';
import {loadLanguage,translateText,translateHTML,escapeHTML} from '../locales/active-language.mjs?v=journey-maps-2';
import {renderPosterLanding} from '../landing/poster-landing.mjs?v=civic-redesign-20261129-1';
import {decisionComparison,recapPractice} from '../learning/play.mjs?v=civic-redesign-20261129-1';
import {renderPathways,renderTerms,homeLearningResources,pathways} from '../learning/pathways.mjs?v=civic-redesign-20261129-1';
import {renderResearch} from '../learning/evidence-explorer.mjs?v=civic-redesign-20261129-1';
import {renderAboutRedesign} from '../learning/about-redesign.mjs?v=civic-redesign-20261129-1';
import {supportSection} from '../learning/support.mjs';
import {startEncounter,answer,currentStage,continueEncounter} from '../encounters/engine.mjs';
import {emptyProgress,recordProgress} from '../encounters/progress.mjs?v=civic-redesign-20261129-1';
import {references} from '../encounters/catalog.mjs';
import {storyCharacter} from '../encounters/story-cast.mjs';

// These are user-facing requirements, independent of the lookup table. Some
// intentionally reuse established translations rather than adding duplicate rows.
const phaseOneKeys=[
 'Explore everyday encounters with Gardaí. Choose a response, understand what happens, and consider the other perspective.',
 'Try your first situation',
 'Consider the encounter as a member of the public.',
 'Consider the decisions a Garda needs to make.',
 'One situation. Two perspectives.',
 'Choose a perspective','Public perspective','Garda perspective','Browse situations',
 'See the same situation from both sides.','How it works',
 'Start as a member of the public or a Garda.',
 'Understand the situation you are in',
 'Interact with a member of the public and/or with a Garda.',
 'Choose a response','Try what you would say or do.','Learn why it matters',
 'Get an explanation, then try the other side.','Example responses','What will you do?',
 'Alex and Garda Aisling outside the GPO on O’Connell Street, Dublin.',
 'YOUR DECISION','Your answer is recorded for this role.','YOUR LEARNING POINT',
 'THE SAME MOMENT','Two perspectives, one decision',
 'Compare what each person knows, the choices available and the reasons behind each response.',
 'Compare this decision',
 'Both perspectives stay in this situation. Your saved answers remain separate.',
 'Current perspective','Continued this stage','What this person knows','This role’s question',
 'Your answer','No answer yet','Why this response matters',
 'Powers and responsibilities','Rights and responsibilities',
 'Choose a response to explore the reasoning.','Read the sources for this decision',
 'Different perspectives do not mean equal powers or equal responsibility.',
 'Back to your decision',
 'YOUR LEARNING RECAP','One situation.','What did each side reveal?',
 'What you have practised','KEY IDEAS','What to take with you',
 'Try the Garda perspective','Try the public perspective',
 'REFLECT AND APPLY','Try what you learned','What new fact would change your response?',
 'Look back at your last answer','Try a related situation',
 'YOUR ROUTE','Review each decision',
 'Revisit the reasons, compare both perspectives and try a different response.',
 'Compare answers and sources','Scores and role completion',
 'Revisit this decision from the public perspective','Revisit this decision from the Garda perspective',
 'Characters in this situation','Scene and characters','Discuss this situation together',
 'View all progress','Saved progress'
];
const tokens=text=>(text.match(/\{[A-Za-z][A-Za-z0-9_]*\}/g)||[]).sort();
const learningSafeguardKeys=[
 'Make a choice, read the explanation and reconsider your response. Compare perspectives while recognising their different powers and responsibilities.',
 'Perspective-taking does not mean equal power or blame.',
 'Understanding each person’s viewpoint preserves differences in authority and accountability.',
 'Learning choices do not excuse misconduct.',
 'A member of the public’s response never makes them responsible for someone else’s wrongdoing.',
 'Scores assess the exercise.',
 'They do not measure someone’s worth or entitlement to rights.',
 'For reflection, not a test of professional competence or personal bias.',
 '1 point for a choice that supports an appropriate resolution on these facts; 0 when the reasoning needs review. This measures learning, not personal bias.',
 'A score is not a measure of a person’s bias, a professional qualification or a prediction of a real encounter.'
];

test('redesign copy has one exact key per row and a complete plain-text value for every supported non-English language',()=>{
 assert.deepEqual(redesignLanguages,languages.filter(language=>language.id!=='en').map(language=>language.id));
 assert.equal(redesignLanguages.length,8);
 const seen=new Set();
 for(const row of redesignRows){
  assert.equal(row.length,2);
  const [source,values]=row;
  assert.equal(typeof source,'string');
  assert.ok(source.trim());
  assert.equal(source,source.trim(),'keys must match actual trimmed interface text');
  assert.ok(!seen.has(source),'duplicate source key: '+source);seen.add(source);
  assert.ok(Array.isArray(values),source);
  assert.equal(values.length,redesignLanguages.length,source);
  for(const [index,value] of values.entries()){
   const context=redesignLanguages[index]+': '+source;
   assert.equal(typeof value,'string',context);
   assert.ok(value.trim(),context);
   assert.equal(value,value.trim(),context);
   assert.doesNotMatch(value,/[<>]/,context+' must not introduce markup');
   assert.deepEqual(tokens(value),tokens(source),context+' must preserve interpolation fields');
   assert.equal(redesignCopy(source,redesignLanguages[index]),value,context);
  }
  assert.equal(redesignCopy(source,'en'),undefined,'English continues to use the authored source');
 }
 assert.equal(redesignCopy('Unknown interface text','fr'),undefined);
});

const initial=startEncounter('public-search','public',{cast:{public:'public-2',garda:'garda-5'}});
const selected=answer(initial,0);
const stage=currentStage(initial);
const landing=renderPosterLanding({siteRole:'public',perspectiveIcon:()=>''});
const comparison=decisionComparison(initial,stage,true)+decisionComparison(selected,stage,true);
const reflection=recapPractice(selected.id,selected.role,stage.views.public.choices[0].text);
const splitRecap='<section aria-labelledby="recap-title"><p>YOUR LEARNING RECAP</p><h1 id="recap-title">One situation.<br>What did each side reveal?</h1></section>';

// Inventory the real rendered text and accessible labels, not only the lookup
// table: a new or edited source string must not quietly fall back to English.
const decodeEntities=text=>text.replace(/&(amp|lt|gt|quot|apos|#39);/g,(_,entity)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'"}[entity]));
function interfaceText(html){
 const values=new Set(),stack=[];
 let skip=false;
 for(const part of html.split(/(<[^>]*>)/g)){
  if(!part.startsWith('<')){
   const text=decodeEntities(part.trim());
   if(!skip&&/[A-Za-z]/.test(text))values.add(text);
   continue;
  }
  if(/^<\//.test(part)){skip=stack.pop()??false;continue;}
  if(/^<!/.test(part))continue;
  const preserve=skip||/\bdata-no-translate\b/.test(part);
  if(!preserve)for(const match of part.matchAll(/(?:aria-label|aria-description|aria-valuetext|title|alt|placeholder)="([^"]+)"/g))values.add(decodeEntities(match[1]));
  if(!/^<(?:br|hr|img|input|meta|link|wbr|source)\b/i.test(part)&&!part.endsWith('/>')){stack.push(skip);skip=preserve;}
 }
 return values;
}
const inProgress=recordProgress(emptyProgress(),selected);
let completed=emptyProgress();
for(const id of pathways[0].encounters){
 let state=startEncounter(id,'public');
 for(let step=0;!state.complete&&step<20;step++)state=continueEncounter(answer(state,0));
 assert.ok(state.complete,'a completed pathway supplies the completion-state copy');
 completed=recordProgress(completed,state);
}
const phaseTwoHtml=['public','garda'].flatMap(role=>[
 renderPathways({progress:inProgress,role}),
 ...pathways.map(pathway=>renderPathways({progress:inProgress,role,id:pathway.id})),
 renderTerms(role),renderResearch(role),renderAboutRedesign({siteRole:role}),supportSection()
]).concat(homeLearningResources(),renderPathways({progress:completed,role:'public',id:pathways[0].id})).join('\n');
const phaseTwoKeys=interfaceText(phaseTwoHtml);
// These labels are set by navigation or after slider input, not the first paint.
phaseTwoKeys.add('Back to your pathway');
phaseTwoKeys.add('The find rates are different.');
const preservedNames=new Set(['Stopped: Both Sides','Social Fabric Software','Garda','DOI',
 ...Object.values(references).flatMap(source=>[source.title,source.short,source.authors]).filter(Boolean)]);
assert.ok(phaseTwoKeys.has('Current catalogue'),'the inventory includes accessible names');
assert.ok(phaseTwoKeys.has('Sequence completed. Revisit a situation or explore the other perspective.'),'the inventory includes completion-only copy');

for(const language of redesignLanguages){
 await loadLanguage(language);
 test(language+': new and reused redesign labels resolve through the application translation pipeline',()=>{
  for(const source of learningSafeguardKeys){
   const registered=redesignCopy(source,language);
   assert.ok(registered,'unregistered learning safeguard: '+source);
   assert.notEqual(registered,source,'untranslated learning safeguard: '+source);
   assert.equal(translateText(source,language),registered,'learning safeguard pipeline: '+source);
  }
  for(const [source,values] of redesignRows){
   assert.equal(translateText(source,language),values[redesignLanguages.indexOf(language)],source);
   assert.equal(translateText(source,'en'),source);
  }
  for(const source of phaseOneKeys){
   const value=translateText(source,language);
   assert.equal(typeof value,'string',source);
   assert.ok(value.trim(),source);
   assert.notEqual(value,source,'untranslated Phase 1 interface: '+source);
  }
 });

 test(language+': rendered landing, comparison and split recap headings translate while controls, names and links survive',()=>{
  const source=landing+comparison+reflection+splitRecap;
  const translated=translateHTML(source,language);
  for(const label of [
   'Start as a member of the public','Start as a Garda','Consider the encounter as a member of the public.',
   'Consider the decisions a Garda needs to make.','THE SAME MOMENT',
   'Two perspectives, one decision','What this person knows','Why this response matters',
   'Powers and responsibilities','Rights and responsibilities',
   'Choose a response to explore the reasoning.','Back to your decision',
   'REFLECT AND APPLY','Look back at your last answer',
   'YOUR LEARNING RECAP','One situation.','What did each side reveal?'
  ]){
   assert.ok(source.includes('>'+escapeHTML(label)+'<'),'the actual rendered interface contains: '+label);
   assert.ok(!translated.includes('>'+escapeHTML(label)+'<'),'English text leaked: '+label);
   assert.ok(translated.includes('>'+escapeHTML(translateText(label,language))+'<'),'missing translated node: '+label);
  }
  for(const attribute of ['data-action="paired-question"','data-action="paired-quick-start"','data-role="public"','aria-labelledby="recap-title"','id="recap-title"']){
   assert.ok(translated.includes(attribute),attribute+' must retain its meaning');
  }
  const urls=html=>[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(urls(translated),urls(source),'translation must preserve source and artwork destinations');
  const names=[...translated.matchAll(/<bdi\b[^>]*\bdata-no-translate\b[^>]*>([^<]*)<\/bdi>/g)].map(match=>match[1]);
  for(const role of ['public','garda']){
   const name=storyCharacter(selected,role,stage.id).name;
   assert.ok(names.includes(escapeHTML(name)),'authored person: '+name);
  }
  const heading=translated.match(/<h1\b[^>]*id="perspectives-title"[^>]*>([\s\S]*?)<\/h1>/)?.[1];
  assert.equal(heading,escapeHTML(translateText('One situation. Two perspectives.',language)),'the main invitation translates');
  assert.doesNotMatch(translated,/id="paired-title"|class="brand-eyebrow"/);
 });

 test(language+': rendered pathways, terms, research, About and support have no missing interface translations',()=>{
  for(const source of phaseTwoKeys){
   if(preservedNames.has(source))continue;
   // The French and English unit is literally the same word; this is not an
   // untranslated sentence. Publication titles and brand names also stay intact.
   if(language==='fr'&&/^\d+ minutes$/.test(source))continue;
   const translated=translateText(source,language);
   assert.ok(translated.trim(),source);
   // A registered translation may genuinely be identical (for example Race
   // in French). Other unchanged English text is an uncovered interface string.
   const explicitlyIdentical=redesignCopy(source,language)===source||learningCopy(source,language)===source;
   assert.ok(translated!==source||explicitlyIdentical,'untranslated rendered interface: '+source);
  }
  const translated=translateHTML(phaseTwoHtml,language);
  for(const name of ['Current catalogue','Explore the resource','Learning resources']){
   assert.ok(translated.includes('aria-label="'+escapeHTML(translateText(name,language))+'"'),'accessible name: '+name);
  }
  const identifiers=html=>[...html.matchAll(/\b(?:href|data-action|data-pathway|data-id|data-role|data-group|data-measure|aria-labelledby|aria-describedby)="([^"]*)"/g)].map(match=>match[0]);
  assert.deepEqual(identifiers(translated),identifiers(phaseTwoHtml),'translated pages must retain routes, learning controls and accessible relationships');
 });
}
