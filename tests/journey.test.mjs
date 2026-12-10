import test from 'node:test';
import assert from 'node:assert/strict';
import {encounters,roles} from '../encounters/catalog.mjs';
import {startEncounter,answer,continueEncounter,switchRole,revisit} from '../encounters/engine.mjs';
import {journeyStages,renderJourney} from '../encounters/journey.mjs';
test('journey follows every authored choice and does not expose unanswered responses',()=>{
 for(const e of Object.values(encounters))for(const role of roles){
  const initial=startEncounter(e.id,role);
  assert.equal(journeyStages(initial).length,1);
  assert.doesNotMatch(renderJourney(initial),/class="journey-response /);
  const walk=s=>{
   if(s.complete){assert.match(renderJourney(s),/journey-recap/);return;}
   const node=e.nodes[s.nodeId];
   node.views[s.role].choices.forEach((choice,i)=>{
    const selected=answer(s,i),next=continueEncounter(selected);
    assert.equal(journeyStages(next)[s.history.length].next,choice.next);
    assert.equal(journeyStages(next)[s.history.length].continuedAs,s.role);
    assert.match(renderJourney(selected),/journey-selected/);
    assert.equal(revisit(next,s.history.length).nodeId,s.nodeId);
    walk(next);
   });
  };walk(initial);
 }
});
test('comparison answer never replaces the continued route',()=>{
 let s=startEncounter('discrimination-colleague-race','garda');
 s=answer(s,0);s=answer(switchRole(s,'public'),1);
 s=continueEncounter(switchRole(s,'garda'));
 const row=journeyStages(s)[0];
 assert.equal(row.continuedAs,'garda');assert.equal(row.answers.public,1);assert.equal(row.next,'follow-up');
 assert.match(renderJourney(s),/journey-taken/);
});
