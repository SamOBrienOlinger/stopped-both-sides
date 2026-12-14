import test from 'node:test';
import assert from 'node:assert/strict';
import {loadLanguage,translateText} from '../locales/active-language.mjs';
import {learningCopy} from '../locales/play-copy.mjs';
import {redesignCopy} from '../locales/redesign-copy.mjs';
import {startEncounter,currentStage,answer,continueEncounter} from '../encounters/engine.mjs?v=redesign-20261128';
const keys=[
 "Compare both answers",
 "What stays the same?",
 "What changes with the role?",
 "Go to the choices",
 "Choose a response to compare with your other answer.",
 "Explain whether the person is free to leave.",
 "Ask the purpose of the enquiry and whether you are free to leave.",
 "Establish the basis for the search before proceeding.",
 // Individual practice has no shared-game help disclosure, so it retains this cue.
 "For reflection, not a test of professional competence or personal bias. Your rights do not depend on your answers or score.",
 "Your answers stay separate. The current perspective’s answer determines the next stage.",
 "Switching changes the recap, not your completed route.",
 "Both perspectives explored. Compare your answers or continue.",
 "Try the other perspective before moving on.",
 "You can continue without comparing.",
 "Start as a Garda",
 "Start as a member of the public"
];
for(const lang of ['ga','pt','ar','pl','ro','fr','es','zh-Hans'])test(lang+' first-use guidance is translated',async()=>{
 await loadLanguage(lang);
 for(const source of keys){
  assert.ok(learningCopy(source,lang),source);
  assert.notEqual(translateText(source,lang),source,source);
 }
 const pairedReflection='For reflection, not a test of professional competence or personal bias.';
 assert.ok(redesignCopy(pairedReflection,lang),pairedReflection);
 assert.equal(translateText(pairedReflection,lang),redesignCopy(pairedReflection,lang));
});
const revised=[
 ['public-street','public',2,'street-status'],
 ['public-street','garda',1,'street-voluntary'],
 ['garda-street','garda',2,'street-reset'],
 ['garda-street','public',1,'street-enquiry'],
 ['public-search','public',1,'search-power'],
 ['public-search','garda',1,'search-power']
];
for(const [id,role,index,next] of revised)test(id+' '+role+' rewording preserves the review and branch',()=>{
 const s=startEncounter(id,role);
 const choice=currentStage(s).views[role].choices[index];
 assert.equal(choice.points,0);
 assert.equal(choice.review,true);
 assert.equal(continueEncounter(answer(s,index)).nodeId,next);
});
