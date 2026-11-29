import test from 'node:test';
import assert from 'node:assert/strict';
import {encounters,roles} from '../encounters/catalog.mjs?v=site-repairs-20261125';
import {characters} from '../encounters/characters.mjs?v=nia-public-20261123';
import {personalizeText,personalizeHTML,storyIdentity,characterContext} from '../encounters/narrative.mjs?v=nia-public-20261123';
import {fixedStoryCharacter} from '../encounters/story-cast.mjs';
import {translateText,translateHTML} from '../locales/translate.mjs?v=civic-redesign-20261129-1';

test('Noor and Aisling have one identity in the reported street situation',()=>{
 const e=encounters['garda-street'],cast={public:'public-2',garda:'garda-5'};
 assert.match(personalizeText(e.nodes[e.start].scene,e,cast),/^Noor stands beside a closed shop/);
 assert.equal(personalizeText(e.nodes[e.start].views.public.prompt,e,cast),'As Noor, what could help you understand the contact?');
 assert.equal(characterContext(e,e.nodes[e.start],'public'),'');
 assert.equal(characterContext(e,e.nodes[e.start],'garda'),'Patrol Garda');
});

test('Both youth situations display the age that matters to the decision',()=>{
 for(const id of ['public-young-person','garda-young-person']){
  const encounter=encounters[id];
  assert.equal(characterContext(encounter,encounter.nodes[encounter.start],'public'),'16 years old');
  assert.equal(storyIdentity(encounter).age,16);
 }
});

test('Every named scene, prompt, choice, explanation and lesson preserves its scripted or selected identity in both languages',()=>{
 const before=JSON.stringify(encounters);
 let checked=0;
 for(const e of Object.values(encounters))for(const node of Object.values(e.nodes)){
  const identity=storyIdentity(e);
  const texts=[node.title,node.scene,...roles.flatMap(role=>{const v=node.views[role];return [v.prompt,v.lesson,...v.choices.flatMap(c=>[c.text,c.feedback])];})];
  for(const lang of ['en','ga'])for(const character of characters.public)for(const source of texts){
   const translated=translateText(source,lang),cast={public:character.id,garda:'garda-5'};
   const text=personalizeText(translated,e,cast,node.id);
   if(fixedStoryCharacter(e.id,'public',node.id))assert.equal(text,translated,'Scripted identities retain the original named narrative');
   else if(identity&&translated.includes(identity.name)){
    assert.ok(text.includes(character.name),`${e.id}/${node.id}/${lang}/${character.name}`);
    if(character.name!==identity.name)assert.ok(!text.includes(identity.name),text);
   }else assert.equal(text,translated);
   assert.deepEqual(text.match(/\d+/g),translated.match(/\d+/g),'Ages, time limits and legal section numbers are retained');
   checked++;
  }
 }
 assert.ok(checked>10000);assert.equal(JSON.stringify(encounters),before,'Canonical facts and translations remain reusable');
});

test('Alex stays scripted at the identity comparison while earlier recap stages retain the selected name in both languages',()=>{
 const e=encounters['garda-street'],cast={public:'public-2',garda:'garda-5'};
 for(const lang of ['en','ga']){
  const opening=translateText(e.nodes[e.start].scene,lang);
  const comparison=translateText(e.nodes['street-identity'].scene,lang);
  assert.ok(personalizeText(opening,e,cast,e.start).includes('Noor'));
  assert.equal(personalizeText(comparison,e,cast,'street-identity'),comparison);
  const current=personalizeHTML('<p>'+comparison+'</p>',e,cast,'street-identity');
  assert.ok(current.includes('Alex'));assert.ok(!current.includes('Noor'));
  const recap='<ol><li data-narrative-node="'+e.start+'" title="Alex"><div><p>'+opening+'</p><span data-no-translate>Alex</span></div></li><li data-narrative-node="street-identity" title="Alex"><p>'+comparison+'</p></li></ol><p title="Alex">'+comparison+'</p>';
  const out=personalizeHTML(recap,e,cast,'street-identity');
  const parts=[...out.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/g)].map(match=>match[0]);
  assert.match(parts[0],/title="Noor"/);assert.ok(parts[0].includes('Noor'));
  assert.ok(parts[0].includes('<span data-no-translate>Alex</span>'));
  assert.match(parts[1],/title="Alex"/);assert.ok(parts[1].includes(comparison));assert.ok(!parts[1].includes('Noor'));
  assert.ok(out.endsWith('<p title="Alex">'+comparison+'</p>'),'Stage scope returns to the current decision after recap entries');
 }
});

test('Names do not corrupt picker choices, source publications, routes, HTML or unrelated words',()=>{
 const e=encounters['public-street'],cast={public:'public-2',garda:'garda-5'};
 const html='<h1 title="Alex’s decision">Alex, 24</h1><p>Alex’s account; Alexandra; Alex_1; Álex.</p><button data-character="public-1" aria-label="Choose character: Alex"><strong data-no-translate>Alex</strong></button><ul data-no-translate><li>Alex — a source title</li></ul><a href="/Alex?name=Alex" data-id="Alex">Alex</a><img src="/Alex.webp" alt=""><p>&lt;Alex&gt; &amp; Alex</p>';
 const out=personalizeHTML(html,e,cast);
 assert.match(out,/<h1 title="Noor’s decision">Noor, 24/);
 assert.match(out,/Noor’s account; Alexandra; Alex_1; Álex/);
 assert.match(out,/aria-label="Choose character: Alex"/);
 assert.match(out,/<li>Alex — a source title/);
 assert.match(out,/href="\/Alex\?name=Alex" data-id="Alex">Noor/);
 assert.match(out,/src="\/Alex.webp"/);assert.match(out,/&lt;Noor&gt; &amp; Noor/);
 const scene='<p>'+e.nodes[e.start].scene+'</p>';
 const irish=personalizeHTML(translateHTML(scene,'ga'),e,cast);
 assert.ok(irish.includes('Noor'));assert.ok(!irish.includes('Alex'));assert.ok(!irish.includes('walking home'));
});

