import test from 'node:test';
import assert from 'node:assert/strict';
import {encounters,references,roles,roleLabels} from '../encounters/catalog.mjs';
import {startEncounter} from '../encounters/engine.mjs';
import {storyCharacter} from '../encounters/story-cast.mjs';
import {comparisonRoleCards,decisionComparison} from '../learning/play.mjs?v=civic-redesign-20261129-1';
import {escapeHTML} from '../locales/html.mjs';

const cast={public:'public-9',garda:'garda-5'};
const roleSection=(html,role)=>html.match(new RegExp('<section data-role-tone="'+role+'"[\\s\\S]*?<\\/section>'))?.[0];

test('comparison retains separate answers and uses the authored explanation and sources for each role',()=>{
 for(const encounter of Object.values(encounters)){
  const start=startEncounter(encounter.id,'public',{cast});
  for(const stage of Object.values(encounter.nodes)){
   const state={...start,nodeId:stage.id,answers:{public:0,garda:1}};
   const before=structuredClone(state);
   const html=comparisonRoleCards(state,stage);
   assert.deepEqual(state,before,'Rendering must not change answers, role, cast or route');
   for(const role of roles){
    const card=roleSection(html,role),view=stage.views[role],choice=view.choices[state.answers[role]];
    assert.ok(card,encounter.id+'/'+stage.id+'/'+role);
    assert.ok(card.includes(escapeHTML(choice.text)),'Show the saved answer for its own role');
    assert.ok(card.includes(escapeHTML(choice.feedback)),'Show that answer’s authored explanation');
    assert.ok(card.includes(escapeHTML(view.lesson)),'Show the authored principle');
    for(const id of view.refs)assert.ok(card.includes('href="'+escapeHTML(references[id].url)+'"'),'Keep the supporting source for '+id);
   }
  }
 }
});

test('a new decision exposes comparison without pretending either role has answered',()=>{
 const state=startEncounter('public-search','garda',{cast});
 const stage=encounters[state.id].nodes[state.nodeId];
 const html=decisionComparison(state,stage);
 assert.match(html,/<details id="decision-comparison"[^>]*data-decision="public-search\/search-start">/);
 assert.match(html,/<summary>Compare this decision<\/summary>/);
 assert.equal((html.match(/No answer yet/g)||[]).length,2);
 assert.doesNotMatch(html,/class="comparison-feedback"/);
 assert.match(html,/data-role-tone="garda"[^>]*data-current-role="true"/);
 assert.doesNotMatch(html,/data-action="paired-switch"/,'Opening comparison must not be another role-switch control');
 assert.match(decisionComparison(state,stage,true),/data-decision="public-search\/search-start" open>/);
});

test('mobile comparison navigation identifies both stage-specific people and targets focusable headings without changing state',()=>{
 for(const encounter of Object.values(encounters))for(const authored of [false,true]){
  const start=startEncounter(encounter.id,'garda',{cast,authored});
  for(const stage of Object.values(encounter.nodes)){
   const state={...start,nodeId:stage.id,answers:{public:0,garda:1}},before=structuredClone(state);
   const html=decisionComparison(state,stage,true);
   const index=html.match(/<div class="comparison-index"[\s\S]*?<\/div>/)?.[0];
   assert.ok(index,encounter.id+'/'+stage.id);
   assert.equal((index.match(/data-action="paired-compare-role"/g)||[]).length,2);
   for(const role of roles){
    const button=index.match(new RegExp('<button[^>]*data-compare-role="'+role+'"[\\s\\S]*?<\\/button>'))?.[0];
    const person=storyCharacter(state,role,stage.id);
    assert.ok(button?.includes('data-comparison-character="'+person.id+'"'),'Navigation must show the person in this stage');
    assert.ok(button.includes(escapeHTML(person.name)));
    assert.ok(button.includes(escapeHTML(roleLabels[role])));
    assert.ok(button.includes('aria-controls="comparison-role-'+role+'"'));
    assert.ok(html.includes('<h3 id="comparison-role-'+role+'" tabindex="-1">'));
   }
   assert.doesNotMatch(index,/data-action="paired-switch"/);
   assert.deepEqual(state,before,'Comparison navigation must preserve active role, both answers and route state');
  }
 }
});

test('recap comparison uses the selected historical stage and answers, including its changed authored person',()=>{
 const start=startEncounter('garda-description','garda',{cast});
 const stage=encounters[start.id].nodes['description-power'];
 const savedAnswers={public:1,garda:0};
 const html=comparisonRoleCards(start,stage,{answers:savedAnswers,prefix:'recap-2',recap:true,continuedAs:'public'});
 assert.match(html,/data-comparison-character="story-other-person"/);
 assert.match(html,/Person matching the fuller description/);
 assert.doesNotMatch(html,/data-comparison-character="story-amina"/);
 assert.match(html,/id="recap-2-public"/);
 assert.match(html,/id="recap-2-garda"/);
 assert.ok(roleSection(html,'public').includes(escapeHTML(stage.views.public.choices[1].text)));
 assert.ok(roleSection(html,'garda').includes(escapeHTML(stage.views.garda.choices[0].text)));
 assert.match(roleSection(html,'public'),/Continued this stage/);
 assert.doesNotMatch(roleSection(html,'garda'),/Continued this stage/);
 assert.deepEqual(start.answers,{public:null,garda:null},'Rendering a historical answer leaves the current state unchanged');
});

test('comparison preserves an unanswered role and the required supervising sergeant',()=>{
 const state=startEncounter('garda-supervision','garda',{cast:{public:'public-9',garda:'garda-2'}});
 const stage=encounters[state.id].nodes[state.nodeId];
 const html=comparisonRoleCards(state,stage,{answers:{public:null,garda:0},recap:true});
 assert.match(roleSection(html,'public'),/No answer yet/);
 assert.doesNotMatch(roleSection(html,'public'),/class="comparison-feedback"/);
 assert.match(roleSection(html,'garda'),/Garda Sergeant Ciara/);
 assert.match(roleSection(html,'garda'),/data-comparison-character="garda-1"/);
 assert.doesNotMatch(html,/data-comparison-character="garda-2"/);
});

test('completed comparisons show both selected responses before the source-backed role difference',()=>{
 for(const encounter of Object.values(encounters)){
  const start=startEncounter(encounter.id,'garda',{cast});
  for(const stage of Object.values(encounter.nodes)){
   const state={...start,nodeId:stage.id,answers:{public:0,garda:1}};
   const html=decisionComparison(state,stage,true);
   const difference=html.indexOf('class="comparison-difference"');
   assert.ok(difference>html.indexOf('class="comparison-context"'));
   assert.ok(html.includes('<summary>Compare both answers</summary>'));
   for(const role of roles){
    const view=stage.views[role],choice=view.choices[state.answers[role]];
    const card=roleSection(html,role);
    assert.ok(card.includes(escapeHTML(view.prompt)));
    assert.ok(card.includes(escapeHTML(choice.text)));
    assert.ok(card.includes(escapeHTML(choice.feedback)));
    assert.ok(card.includes('data-action="paired-edit-role" data-role="'+role+'"'));
    assert.ok(html.indexOf(card)<difference);
    const contrast=html.slice(difference);
    assert.ok(contrast.includes(escapeHTML(view.lesson)));
    for(const id of view.refs)assert.ok(contrast.includes('href="'+escapeHTML(references[id].url)+'"'));
   }
  }
 }
});
