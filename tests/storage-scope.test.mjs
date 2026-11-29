import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../storage-scope.js?v=redesign-storage-20261128';
import {createPreferences,defaults,preferencesStorageKey,languageStorageKey} from '../accessibility/preferences.mjs';
import {createCharacterPreferences,defaultCast,characterStorageKey} from '../encounters/characters.mjs';
import {createProgressStore,emptyProgress,recordProgress,packProgress,progressStorageKey} from '../encounters/progress.mjs?v=civic-redesign-20261129-1';
import {startEncounter,answer} from '../encounters/engine.mjs';

const prefix='stopped-both-sides:redesign:';
const preview='https://raw.githack.com/SamOBrienOlinger/stopped-both-sides/redesign/';
const production='https://samobrienolinger.github.io/stopped-both-sides/';
const scope=globalThis.__stoppedStorage;

function at(url,callback){
 const previous=Object.getOwnPropertyDescriptor(globalThis,'location');
 Object.defineProperty(globalThis,'location',{value:new URL(url),configurable:true});
 try{return callback();}
 finally{
  if(previous)Object.defineProperty(globalThis,'location',previous);
  else delete globalThis.location;
 }
}

const memoryStore=memory=>({
 getItem:key=>memory.get(key)??null,
 setItem:(key,value)=>memory.set(key,value),
 removeItem:key=>memory.delete(key)
});

test('storage scope applies only to this project on the two declared preview hosts',()=>{
 for(const url of [preview,preview+'garda/',
  'https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/0123456789abcdef/index.html']){
  assert.equal(scope.key('record',new URL(url)),prefix+'record',url);
 }
 for(const url of [production,production+'?preview=redesign',
  'http://localhost:4173/stopped-both-sides/',
  'https://raw.githack.com/SomeoneElse/stopped-both-sides/redesign/',
  'https://raw.githack.com/SamOBrienOlinger/stopped-both-sides-other/redesign/',
  'https://raw.githack.com/SamOBrienOlinger/stopped-both-sides',
  'https://raw.githack.com.example/SamOBrienOlinger/stopped-both-sides/redesign/']){
  assert.equal(scope.key('record',new URL(url)),'record',url);
 }
 assert.equal(scope.key('record',null),'record','non-browser consumers preserve the established keys');
});

test('production retains every established storage key byte for byte',()=>at(production,()=>{
 for(const role of ['', 'public', 'garda']){
  const suffix=role?':'+role:'';
  assert.equal(progressStorageKey(role),'garda-encounter-progress-v1'+suffix);
  assert.equal(preferencesStorageKey(role),'garda-encounter-reading-v1'+suffix);
 }
 assert.equal(characterStorageKey(),'stopped-both-sides:characters:v1');
 assert.equal(languageStorageKey(),'garda-encounter-reading-v1:language');
}));

test('preview reads, writes, reloads and clears its own records without importing production records',()=>{
 const productionProgress=recordProgress(emptyProgress(),answer(startEncounter('public-street','public'),0));
 const productionCast={public:'public-9',garda:'garda-8'};
 const original=new Map([
  ['garda-encounter-progress-v1:public',packProgress(productionProgress)],
  ['garda-encounter-progress-v1:garda',packProgress(productionProgress)],
  ['garda-encounter-reading-v1:public',JSON.stringify({...defaults,language:'ar',contrast:'high'})],
  ['garda-encounter-reading-v1:garda',JSON.stringify({...defaults,language:'zh'})],
  ['garda-encounter-reading-v1:language','ar'],
  ['stopped-both-sides:characters:v1',JSON.stringify(productionCast)]
 ]);
 const memory=new Map(original),storage=memoryStore(memory);
 const previewProgress=recordProgress(emptyProgress(),answer(startEncounter('garda-street','garda'),1));
 at(preview,()=>{
  const publicProgress=createProgressStore(storage,'public');
  const publicPreferences=createPreferences(storage,'','public');
  const characters=createCharacterPreferences(storage);
  assert.deepEqual(publicProgress.value,emptyProgress());
  assert.deepEqual(publicPreferences.value,defaults);
  assert.deepEqual(characters.value,defaultCast());
  publicProgress.save(previewProgress);
  publicPreferences.save({...defaults,language:'fr',size:150});
  characters.choose('public','public-10');
  assert.deepEqual(createProgressStore(storage,'public').value,previewProgress);
  assert.deepEqual(createProgressStore(storage,'garda').value,emptyProgress());
  assert.equal(createPreferences(storage,'','garda').value.language,'fr','preview sides share only their preview language');
  assert.equal(createPreferences(storage,'','garda').value.size,100,'reading sizes remain edition-specific');
  assert.equal(createCharacterPreferences(storage).value.public,'public-10');
  createProgressStore(storage,'garda').save(previewProgress);
  publicProgress.clear();
  assert.deepEqual(createProgressStore(storage,'public').value,emptyProgress());
  assert.deepEqual(createProgressStore(storage,'garda').value,previewProgress);
 });
 for(const [key,value] of original)assert.equal(memory.get(key),value,'production record untouched: '+key);
 for(const key of memory.keys())assert.ok(original.has(key)||key.startsWith(prefix),'new writes use the preview namespace');
 at(production,()=>{
  assert.deepEqual(createProgressStore(storage,'public').value,productionProgress);
  assert.equal(createPreferences(storage,'','public').value.language,'ar');
  assert.deepEqual(createCharacterPreferences(storage).value,productionCast);
 });
});

test('immutable preview URLs retain their namespace across revisions and edition paths',()=>{
 const memory=new Map(),storage=memoryStore(memory);
 const first='https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/';
 const next='https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb/garda/';
 at(first,()=>createPreferences(storage,'','public').save({...defaults,language:'fr'}));
 at(next,()=>assert.equal(createPreferences(storage,'','garda').value.language,'fr'));
 assert.deepEqual([...memory.keys()].sort(),[
  prefix+'garda-encounter-reading-v1:language',prefix+'garda-encounter-reading-v1:public'
 ].sort());
});

test('preview remains usable when browser storage is unavailable',()=>at(preview,()=>{
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');},removeItem(){throw Error('blocked');}};
 const progress=createProgressStore(blocked,'public');
 const next=recordProgress(emptyProgress(),answer(startEncounter('public-street','public'),0));
 assert.doesNotThrow(()=>progress.save(next));
 assert.deepEqual(progress.value,next);
 assert.equal(progress.available,false);
 const preferences=createPreferences(blocked,'?lang=fr','public');
 assert.equal(preferences.value.language,'fr');
 preferences.save({...preferences.value,size:150});
 assert.equal(preferences.value.size,150);
 const characters=createCharacterPreferences(blocked);
 characters.choose('garda','garda-5');
 assert.equal(characters.value.garda,'garda-5');
}));

test('both HTML entrypoints load the synchronous storage rule before early preferences',()=>{
 for(const path of ['index.html','garda/index.html']){
  const html=readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const scopeScript=html.indexOf('storage-scope.js');
  const earlyScript=html.indexOf('accessibility/start-position.js');
  assert.ok(scopeScript>=0&&scopeScript<earlyScript,path+' must establish storage scope before the first preference read');
 }
});
