import test from 'node:test';
import {rosterSize,castPairCount} from './character-fixture.mjs';
import assert from 'node:assert/strict';
import {characters,charactersForSituation,changeCharacter,createCharacterPreferences} from '../encounters/characters.mjs?v=nia-public-20261123';
import {discriminationEncounters} from '../encounters/discrimination.mjs?v=site-repairs-20261125';
import {situationParticipants,participantLayout} from '../encounters/situation-cast.mjs?v=nia-public-20261123';
import {startEncounter,answer,continueEncounter,switchRole,encodeState,decodeState} from '../encounters/engine.mjs?v=site-repairs-20261125';
import {renderScene,renderScenePreview} from '../encounters/scenes.mjs?v=redesign-20261128';
import {supportingCharacters} from '../encounters/supporting-characters.mjs';
import {encounters} from '../encounters/catalog.mjs';
import {originalSceneDetails} from '../encounters/original-scene-props.mjs';
import {existsSync} from 'node:fs';

const suppliedToken='eyJ2IjoyLCJlIjoiZGlzY3JpbWluYXRpb24tY29sbGVhZ3VlLXJhY2UiLCJyIjoiZ2FyZGEiLCJwIjpbXSwiYSI6W251bGwsbnVsbF0sImMiOlsicHVibGljLTYiLCJnYXJkYS00Il19';
test('The reported race link shows a distinct Black affected adult, discriminatory colleague and two witnesses',()=>{
 const state=decodeState(suppliedToken),people=situationParticipants(state.id,state.cast);
 const opening=encounters[state.id].nodes.opening.scene;
 assert.match(opening,/a White Garda tells a Black adult/);
 assert.match(opening,/a second White Garda/);
 assert.match(opening,/a Black bystander/);
 assert.equal(state.cast.public,'public-6','The existing public witness is retained');
 assert.equal(state.cast.garda,'garda-2','The old Garda choice is corrected to an eligible White Garda');
 assert.deepEqual(people.map(person=>person.key),['affected','acting-garda','public','garda']);
 assert.equal(people[0].characterId,'support-race-adult');
 assert.deepEqual(people[0].character.props,['backpack']);
 assert.equal(people[0].label,'Black adult being singled out');
 assert.notEqual(people[1].characterId,state.cast.garda);
 assert.equal(people[2].label,'Public witness');assert.equal(people[3].label,'Witnessing Garda');
 for(const person of people)assert.ok(renderScene(state).includes('data-scene-role="'+person.key+'"'));
 assert.equal((renderScenePreview(state.id).match(/class="scene-actor /g)||[]).length,4);
});

test('The supplied public race-witness link corrects both Garda while retaining the public witness',()=>{
 const token='eyJ2IjoyLCJlIjoiZGlzY3JpbWluYXRpb24tY29sbGVhZ3VlLXJhY2UiLCJyIjoicHVibGljIiwicCI6W10sImEiOltudWxsLG51bGxdLCJjIjpbInB1YmxpYy04IiwiZ2FyZGEtNiJdfQ';
 const state=decodeState(token);
 assert.equal(state.role,'public');assert.equal(state.nodeId,'opening');
 assert.deepEqual(state.cast,{public:'public-8',garda:'garda-2'});
 assert.deepEqual(state.answers,{public:null,garda:null});
 const people=situationParticipants(state.id,state.cast);
 assert.equal(people.find(person=>person.key==='affected').characterId,'support-race-adult');
 assert.equal(people.find(person=>person.key==='acting-garda').characterId,'garda-3');
 assert.equal(people.find(person=>person.key==='garda').characterId,'garda-2');
 assert.equal(new Set(people.map(person=>person.characterId)).size,4);
 assert.deepEqual(decodeState(encodeState(state)),state);
});

test('Every racialised scene, preview and recap uses distinct eligible Garda in both perspectives and practice modes',()=>{
 const ids=[
  'public-fair-treatment','garda-street','garda-description','garda-young-person','garda-colleague',
  'discrimination-race','discrimination-colleague-race',
  'discrimination-traveller-community','discrimination-colleague-traveller-community',
  'discrimination-colleague-religious-belief'
 ];
 const allowed=['garda-2','garda-3','garda-8'];
 const checkOfficers=(html,label)=>{
  const officers=Array.from(html.matchAll(/class="scene-actor scene-actor--garda" data-scene-character="([^"]+)"/g),match=>match[1]);
  assert.ok(officers.length,label+' contains a Garda');
  assert.ok(officers.every(id=>allowed.includes(id)),label+': '+officers.join(', '));
  assert.equal(new Set(officers).size,officers.length,label+' uses distinct Garda portraits');
 };
 let checked=0;
 for(const id of ids)for(const role of ['public','garda'])for(const authored of [false,true])for(const officer of characters.garda){
  const cast={public:'public-8',garda:officer.id};
  checkOfficers(renderScenePreview(id,{cast,authored}),id+' preview');
  const pending=[startEncounter(id,role,{cast,authored})],seen=new Set();
  while(pending.length){
   const state=pending.shift();
   if(state.complete){
    for(const step of state.history)checkOfficers(renderScene(state,{step,compact:true}),id+'/'+step.nodeId+' recap');
    continue;
   }
   if(seen.has(state.nodeId))continue;
   seen.add(state.nodeId);
   checkOfficers(renderScene(state),id+'/'+state.nodeId);
   const stale={...state,cast};
   checkOfficers(renderScene(stale),id+'/'+state.nodeId+' legacy cast');
   const stage=encounters[id].nodes[state.nodeId];
   const nextNodes=new Set();
   for(const perspective of ['public','garda'])for(const [index,choice] of stage.views[perspective].choices.entries()){
    const answered=answer(switchRole(state,perspective),index);
    checkOfficers(renderScene(answered),id+'/'+state.nodeId+' response');
    const next=continueEncounter(answered);
    if(!nextNodes.has(choice.next)){nextNodes.add(choice.next);pending.push(next);}
   }
   checked++;
  }
  assert.deepEqual([...seen].sort(),Object.keys(encounters[id].nodes).sort(),id+' reaches every scripted stage');
 }
 assert.equal(checked,30*2*2*characters.garda.length);
});

test('Original supporting colleagues respect the authored Garda roster even when visible and saved portraits differ',()=>{
 const allowed=['garda-2','garda-3','garda-8'];
 for(const [id,nodeId] of [['garda-colleague','colleague-start'],['garda-young-person','young-start'],['garda-description','description-repair']]){
  for(const visible of allowed)for(const reserved of allowed.filter(id=>id!==visible)){
   const details=originalSceneDetails(id,nodeId,'square',{public:'public-8',garda:visible},{reservedCast:{public:'public-8',garda:reserved}});
   const colleague=details.supporting.find(person=>person.key==='colleague');
   assert.equal(colleague.character.id,allowed.find(id=>id!==visible&&id!==reserved),id);
  }
 }
 const unrelated=originalSceneDetails('garda-new-evidence','update-repair','street',{public:'public-8',garda:'garda-2'},{reservedCast:{garda:'garda-8'}});
 assert.equal(unrelated.supporting.find(person=>person.key==='colleague').character.id,'garda-5','An unrelated encounter keeps its original supporting roster');
});

test('Every discrimination stage and requested cast has distinct, fully labelled people and two playable roles',()=>{
 let checked=0;
 for(const encounter of Object.values(discriminationEncounters))for(const nodeId of Object.keys(encounter.nodes))for(const p of characters.public)for(const g of characters.garda){
  const people=situationParticipants(encounter.id,{public:p.id,garda:g.id},{nodeId});
  assert.equal(people.filter(person=>person.playable).length,2);
  assert.equal(new Set(people.map(person=>person.characterId)).size,people.length,encounter.id);
  for(const [index,person] of people.entries()){
   assert.ok(person.label);assert.ok(person.character);
   const anchor=participantLayout(encounter.place,people,index);
   assert.ok(anchor.width>0&&anchor.x-anchor.width/2>=0&&anchor.x+anchor.width/2<=100);
  }
  if(encounter.kind==='colleague-witness'){
   assert.ok(people.some(person=>person.key==='affected'&&!person.playable));
   assert.ok(people.some(person=>person.key==='acting-garda'&&!person.playable));
  }
  if(encounter.id==='discrimination-colleague-race')assert.equal(people[0].characterId,'support-race-adult');
  checked++;
 }
 assert.equal(checked,20*2*castPairCount);
});

test('The four people in the bus-stop scene spread across the available width',()=>{
 const {id,cast}=decodeState(suppliedToken);
 const people=situationParticipants(id,cast);
 const centres=people.map((_,index)=>participantLayout('bus-stop',people,index).x);
 // The reported layout squeezed the entire group into the rightmost third.
 assert.ok(Math.max(...centres)-Math.min(...centres)>=60,'The two outer figures span at least 60% of the scene');
});

test('Age and gender requirements survive old links and reject character changes that contradict the account',()=>{
 for(const [id,allowed] of [['discrimination-gender',['public-4','public-2','public-6','public-7','public-10']],['discrimination-age',['public-9','public-3','public-6']]]){
  assert.deepEqual(charactersForSituation(id,'public').map(character=>character.id),allowed);
  const token=btoa(JSON.stringify({v:2,e:id,r:'public',p:[],a:[0,null],c:['public-1','garda-4']})).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const state=decodeState(token);assert.equal(state.cast.public,allowed[0]);assert.equal(state.answers.public,0);
  assert.equal(changeCharacter(state,'public-1'),state);
  assert.equal(changeCharacter(state,'public-11'),state);
  const changed=changeCharacter(state,allowed[1]);assert.equal(changed.cast.public,allowed[1]);assert.deepEqual(changed.answers,state.answers);
  assert.deepEqual(decodeState(encodeState(changed)),changed);
  if(id==='discrimination-gender'){
   const nia=changeCharacter(state,'public-10');assert.equal(nia.cast.public,'public-10');
   assert.deepEqual(nia.answers,state.answers);assert.deepEqual(decodeState(encodeState(nia)),nia);
  }else assert.equal(changeCharacter(state,'public-10'),state,'The new adult character does not replace the stated older applicant');
 }
 const preferences=createCharacterPreferences();preferences.choose('public','public-1');
 startEncounter('discrimination-age','public',{cast:preferences.value});
 assert.equal(preferences.value.public,'public-1','A situation-specific cast does not overwrite the global preference');
 for(const id of Object.keys(discriminationEncounters).filter(id=>id.startsWith('discrimination-colleague-')))assert.equal(charactersForSituation(id,'public').length,rosterSize.public);
});

test('Companions, the child and stage-specific participants follow the written account',()=>{
 const cast={public:'public-6',garda:'garda-4'};
 const people=(id,nodeId='opening')=>situationParticipants(id,cast,{nodeId});
 assert.ok(people('discrimination-colleague-gender').some(person=>person.key==='companion'));
 const child=people('discrimination-colleague-family-status').find(person=>person.key==='child');
 assert.equal(child.label,'Child, 7 years old');assert.ok(child.scale<1);
 assert.equal(child.characterId,'support-child');assert.equal(child.character.age,7);
 assert.ok(!characters.public.some(person=>person.id===child.characterId),'A child uses dedicated child artwork');
 for(const id of ['discrimination-sexual-orientation','discrimination-colleague-sexual-orientation'])assert.ok(people(id).some(person=>person.key==='partner'));
 for(const [id,partners] of [['public-1',['public-5','public-8','public-9','public-11']],['public-11',['public-5','public-8','public-1','public-9']],['public-4',['public-7','public-2','public-6','public-10']],['public-10',['public-4','public-7','public-2','public-6']],['public-3',['public-9']]]){
  const pair=situationParticipants('discrimination-sexual-orientation',{...cast,public:id});
  assert.ok(partners.includes(pair.find(person=>person.key==='partner').characterId));
  assert.equal(pair.find(person=>person.key==='public').characterId,id,'The same-sex couple follows the player’s selected character');
 }
 assert.ok(people('discrimination-disability').some(person=>person.key==='friend'));
 assert.ok(!people('discrimination-colleague-disability').some(person=>person.key==='friend'||person.key==='interpreter'),'An interpreter being arranged is not already in the scene');
 assert.ok(people('discrimination-race','follow-up').some(person=>person.key==='supervisor'));
 const attendant=people('discrimination-civil-status').find(person=>person.key==='attendant');
 const exhibition=people('discrimination-civil-status','follow-up');
 assert.equal(exhibition.find(person=>person.key==='attendant').characterId,attendant.characterId);
 assert.notEqual(exhibition.find(person=>person.key==='supervisor').characterId,attendant.characterId);
 assert.ok(people('discrimination-gender').some(person=>person.key==='participant'));
 assert.ok(!people('discrimination-gender','follow-up').some(person=>person.key==='participant'));
 for(const id of ['discrimination-housing-assistance','discrimination-colleague-housing-assistance']){
  assert.ok(people(id).some(person=>person.key==='agent'));
  assert.ok(!people(id,'follow-up').some(person=>person.key==='agent'));
 }
 for(const character of Object.values(supportingCharacters))assert.ok(existsSync(new URL(character.sceneArtwork.src)));
});

test('The fair steward and festival colleague appear only where the story places them; a later visitor has a different identity',()=>{
 for(const publicCharacter of characters.public){
  const cast={public:publicCharacter.id,garda:'garda-4'};
  const fair=situationParticipants('discrimination-family-status',cast);
  assert.ok(fair.some(person=>person.key==='steward'));
  assert.ok(!situationParticipants('discrimination-family-status',cast,{nodeId:'follow-up'}).some(person=>person.key==='steward'));
  const opening=situationParticipants('discrimination-sexual-orientation',cast);
  const followUp=situationParticipants('discrimination-sexual-orientation',cast,{nodeId:'follow-up'});
  const colleague=opening.find(person=>person.key==='colleague'),visitor=followUp.find(person=>person.key==='visitor');
  assert.ok(colleague);assert.ok(visitor);assert.notEqual(colleague.characterId,visitor.characterId);
  assert.ok(!opening.some(person=>person.key==='visitor'));assert.ok(!followUp.some(person=>person.key==='colleague'));
  for(const person of opening.filter(person=>followUp.some(next=>next.key===person.key)))assert.equal(followUp.find(next=>next.key===person.key).characterId,person.characterId);
 }
});

test('Affected identities and witnesses stay consistent through both answers, reloads and recaps',()=>{
 for(const id of Object.keys(discriminationEncounters)){
  let state=startEncounter(id,'public',{cast:{public:'public-6',garda:'garda-4'}});
  const cast=state.cast;
  const before=situationParticipants(id,cast).filter(person=>['affected','acting-garda','partner','child'].includes(person.key));
  while(!state.complete){
   for(const role of ['public','garda'])state=answer(switchRole(state,role),0);
   state=decodeState(encodeState(continueEncounter(state)));assert.deepEqual(state.cast,cast);
  }
  const after=situationParticipants(id,state.cast,{nodeId:'follow-up'});
  for(const person of before)assert.equal(after.find(other=>other.key===person.key).characterId,person.characterId);
  for(const step of state.history)assert.ok(renderScene(state,{step,compact:true}).includes('data-cast-layout="group"'));
 }
});


test('The football ticket steward keeps dedicated staff artwork across saved casts, perspectives and recaps',()=>{
 const id='discrimination-race',stewardId='support-ticket-steward';
 const artwork=/\/assets\/characters\/ticket-steward-768\.webp(?:\?|$)/;
 assert.ok(!characters.public.some(character=>character.id===stewardId),'The steward is not a selectable public avatar');
 const checkActor=html=>{
  const actor=html.match(/<div class="scene-actor [^>]*data-scene-character="([^"]+)" data-scene-role="steward"[^>]*><div class="scene-sprite"><img src="([^"]+)"/);
  assert.ok(actor,'The scene renders its ticket steward');
  assert.equal(actor[1],stewardId);
  assert.match(actor[2],artwork,'Gesture staging must retain the dedicated STAFF jacket artwork');
 };
 let stages=0,recaps=0;
 for(const publicCharacter of characters.public)for(const gardaCharacter of characters.garda)for(const role of ['public','garda']){
  let state=startEncounter(id,role,{cast:{public:publicCharacter.id,garda:gardaCharacter.id}});
  const cast=state.cast;
  checkActor(renderScenePreview(id,{cast:state.cast}));
  while(!state.complete){
   const restored=decodeState(encodeState(state));
   assert.deepEqual(restored,state,'An existing saved cast and decisions survive reload');
   assert.deepEqual(restored.cast,cast,'The supporting steward does not replace the situation-appropriate playable cast');
   const steward=situationParticipants(id,restored.cast,{nodeId:restored.nodeId}).find(person=>person.key==='steward');
   assert.equal(steward.characterId,stewardId);
   assert.equal(steward.playable,false);
   assert.equal(steward.label,'Ticket steward');
   assert.match(steward.character.sceneArtwork.src,artwork);
   checkActor(renderScene(restored));
   assert.deepEqual(state.cast,cast,'Rendering leaves the stored cast untouched');
   state=continueEncounter(answer(restored,0));
   stages++;
  }
  const completed=decodeState(encodeState(state));
  assert.deepEqual(completed.cast,cast);
  for(const step of completed.history){
   checkActor(renderScene(completed,{step,compact:true}));
   recaps++;
  }
 }
 for(const [encounterId,label,stagesWithSteward] of [
  ['discrimination-family-status','Steward who asks the Garda to help',['opening']],
  ['discrimination-sexual-orientation','Gate steward',['opening','follow-up']]
 ]){
  for(const role of ['public','garda']){
   let state=startEncounter(encounterId,role,{cast:{public:'public-6',garda:'garda-4'}});
   while(!state.complete){
    const steward=situationParticipants(encounterId,state.cast,{nodeId:state.nodeId}).find(person=>person.key==='steward');
    if(stagesWithSteward.includes(state.nodeId)){
     assert.ok(steward,'The event steward appears where the story places them');
     assert.equal(steward.characterId,stewardId);
     assert.equal(steward.playable,false);
     assert.equal(steward.label,label,'Each event keeps its own steward role label');
     assert.match(steward.character.sceneArtwork.src,artwork);
     checkActor(renderScene(state));
    }else assert.equal(steward,undefined,'The event steward leaves when the story says they are absent');
    state=continueEncounter(answer(state,0));
   }
   assert.deepEqual(state.cast,{public:'public-6',garda:'garda-4'});
  }
 }
 assert.equal(stages,characters.public.length*characters.garda.length*2*2);
 assert.equal(recaps,stages);
});
