import test from 'node:test';
import assert from 'node:assert/strict';
import {pathways,validPathwayReturn} from '../learning/pathways-data.mjs?v=civic-redesign-20261129-1';
import {renderPathways,renderTerms,pathwayProgress,homeLearningResources} from '../learning/pathways.mjs?v=civic-redesign-20261129-1';
import {calculateRate,normaliseFigures,renderResearch} from '../learning/evidence-explorer.mjs?v=civic-redesign-20261129-1';
import {encounters} from '../encounters/catalog.mjs';
import {startEncounter,currentStage,answer,continueEncounter} from '../encounters/engine.mjs';
import {emptyProgress,recordProgress,packProgress,unpackProgress} from '../encounters/progress.mjs?v=civic-redesign-20261129-1';

function completed(id,role){
 let state=startEncounter(id,role,{cast:{public:'public-1',garda:'garda-9'}});
 while(!state.complete){
  const view=currentStage(state).views[role];
  state=continueEncounter(answer(state,Math.max(0,view.choices.findIndex(choice=>choice.points===1))));
 }
 return state;
}

test('all five pathways have valid, unique, authored situations in a deliberate sequence',()=>{
 assert.equal(pathways.length,5);assert.equal(new Set(pathways.map(pathway=>pathway.id)).size,5);
 for(const pathway of pathways){
  assert.equal(pathway.encounters.length,4);assert.equal(new Set(pathway.encounters).size,4);
  assert.ok(pathway.objective.length>20);assert.ok(pathway.sequence.length>20);
  for(const id of pathway.encounters)assert.ok(encounters[id],id);
  for(const role of ['public','garda']){
   const html=renderPathways({progress:emptyProgress(),role,id:pathway.id});
   assert.match(html,/<ol class="pathway-steps">/);
   for(const id of pathway.encounters)assert.ok(html.includes(`data-id="${id}" data-role="${role}"`));
  }
 }
 assert.equal(renderPathways({progress:emptyProgress(),id:'unknown'}),null);
 assert.equal(renderPathways({progress:emptyProgress(),role:'administrator'}),null);
});

test('pathway progress derives from existing records and keeps perspectives separate',()=>{
 const path=pathways[0],progress=recordProgress(emptyProgress(),completed(path.encounters[0],'public'));
 assert.deepEqual(pathwayProgress(path,progress,'public'),{completed:1,total:4,next:path.encounters[1]});
 assert.deepEqual(pathwayProgress(path,progress,'garda'),{completed:0,total:4,next:path.encounters[0]});
 const before=JSON.stringify(progress);renderPathways({progress,role:'public',id:path.id});
 assert.equal(JSON.stringify(progress),before,'rendering does not mutate saved learning');
});

test('pathway return links round-trip through the established progress format',()=>{
 const state=answer(startEncounter('public-street','public'),1);
 const returnTo='#pathways/rights/public';
 const progress=recordProgress(emptyProgress(),state,{returnTo});
 assert.equal(progress.saved[0].returnTo,returnTo);
 const imported=unpackProgress(packProgress(progress));
 assert.equal(imported.saved[0].returnTo,returnTo);
 assert.deepEqual(imported.records,progress.records);
 for(const invalid of ['https://example.org/','#pathways/rights/public?redirect=1','#pathways/rights/public/extra','#pathways/unknown/public','#pathways/rights/admin','#pathways/community/public']){
  assert.equal(validPathwayReturn(invalid,'public-street'),false,invalid);
  assert.equal(recordProgress(emptyProgress(),state,{returnTo:invalid}).saved[0].returnTo,'');
 }
});

test('counts and proportions handle equal rates, boundaries and invalid denominators',()=>{
 assert.equal(calculateRate(12,60),.2);assert.equal(calculateRate(3,15),.2);
 assert.equal(calculateRate(0,15),0);assert.equal(calculateRate(15,15),1);
 for(const [finds,searches] of [[1,0],[-1,10],[11,10],[Infinity,10],[1,NaN]])assert.equal(calculateRate(finds,searches),null);
 assert.deepEqual(normaliseFigures(12,5),{searches:5,finds:5,rate:1});
 assert.deepEqual(normaliseFigures(-1,0),{searches:1,finds:0,rate:0});
 assert.deepEqual(normaliseFigures(120,200),{searches:100,finds:100,rate:1});
});

test('evidence and terminology reuse authored lessons and original sources',()=>{
 const html=renderResearch('garda',{libraryHref:'#evidence',rightsHref:'../#rights'});
 const stage=encounters['garda-supervision'].nodes['supervision-start'];
 assert.ok(html.includes(stage.views.public.lesson));assert.ok(html.includes(stage.views.garda.lesson));
 assert.match(html,/fictional numbers for learning, not statistics about Garda activity/);
 assert.match(html,/<a href="#evidence">Evidence library<\/a>/);
 assert.equal((html.match(/data-figure-input/g)||[]).length,4);
 assert.match(html,/<caption>Compare counts and find rates<\/caption>/);
 for(const role of ['public','garda']){
  const terms=renderTerms(role);assert.equal((terms.match(/<dt>/g)||[]).length,6);
  assert.match(terms,/data-id="garda-supervision"/);
 }
 const home=homeLearningResources();
 assert.match(home,/^<details class="home-learning-resources" aria-labelledby="home-learning-title"><summary class="landing-disclosure-trigger">/);
 assert.doesNotMatch(home,/<details[^>]*\bopen\b/,'the extra home resources start collapsed');
 assert.match(home,/<h2 id="home-learning-title">Learning resources<span class="landing-disclosure-caret" aria-hidden="true"><\/span><\/h2>/);
 assert.match(home,/<span class="home-learning-hint">Pathways, evidence and key terms<\/span><\/summary>/);
 assert.doesNotMatch(home,/KEEP EXPLORING|Choose what you want to understand/,'the compact summary has one short title and a useful hint');
 for(const route of ['pathways','research','terms'])assert.equal((home.match(new RegExp('href="#'+route+'"','g'))||[]).length,1);
});
