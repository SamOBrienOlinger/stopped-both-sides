import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {renderPosterLanding} from '../landing/poster-landing.mjs?v=civic-redesign-20261129-1';
import {siteAddresses} from '../site.mjs';
const sites=siteAddresses('https://samobrienolinger.github.io/stopped-both-sides/');
import {startEncounter,answer,switchRole,stateHash,decodeState} from '../encounters/engine.mjs?v=site-repairs-20261125';
import {createProgressStore,emptyProgress,recordProgress,mergeProgress,packProgress,unpackProgress} from '../encounters/progress.mjs?v=civic-redesign-20261129-1';
import {createPreferences} from '../accessibility/preferences.mjs';
import {translateText,translateHTML} from '../locales/translate.mjs?v=civic-redesign-20261129-1';

test('The repository and both entrypoints use the agreed Stopped branding',()=>{
 const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
 assert.equal(pkg.name,'stopped-both-sides');
 const subtitle='An interactive learning resource for the public and Gardaí.';
 const shared=readFileSync(new URL('../encounters/ui.mjs?v=civic-redesign-20261129-1',import.meta.url),'utf8');
 assert.ok(shared.includes(subtitle));
 const landing=renderPosterLanding({siteRole:'public',perspectiveIcon:()=>''});
 assert.ok(landing.includes('Explore everyday encounters with Gardaí. Choose a response, understand what happens, and consider the other perspective.'));
 assert.ok(landing.includes('data-action="paired-quick-start"'));
 assert.ok(landing.includes('Start as a member of the public</button>'));
 assert.ok(landing.includes('Start as a Garda</button>'));
 assert.match(landing, /<figure class="hero-scene">/);
 assert.ok(landing.includes('One situation. Two perspectives.'));
 assert.doesNotMatch(landing,/hero-review-status|Independent prototype — review pending/);
 assert.match(landing,/<h1\b[^>]*id="perspectives-title"[^>]*>One situation\. Two perspectives\.<\/h1>/);
 assert.doesNotMatch(landing,/id="paired-title"|class="brand-eyebrow"/);
  assert.ok(shared.includes('Browse all situations'));
 const aboutTemplate=readFileSync(new URL('../learning/about-redesign.mjs',import.meta.url),'utf8');
 assert.match(aboutTemplate,/<header class="about-opening" aria-label="About Stopped: Both Sides">/);
 assert.ok(aboutTemplate.includes('Enter a situation<br>\nExplore your decisions<br>\nExamine the difference'));
 assert.ok(aboutTemplate.includes('An independent educational prototype exploring human and civil rights and police powers through fictional encounters in Ireland.'));
 assert.ok(aboutTemplate.includes('For the public, Gardaí and facilitated groups, the ambition is a shared national learning resource shaped by community experience and independent expertise.'));
 assert.match(shared,/<h1 id="game-title" lang="en-IE" data-no-translate>Stopped: Both Sides<\/h1>/);
 for(const path of ['','garda/']){
  const html=readFileSync(new URL('../'+path+'index.html',import.meta.url),'utf8');
  const app=readFileSync(new URL('../'+path+'app.mjs',import.meta.url),'utf8');
  assert.match(html,/<title>Stopped: Both Sides \| (Public|Garda) perspective<\/title>/);
  assert.ok(html.includes(subtitle));
  assert.ok(app.includes("function about(hash='about'){return renderAboutRedesign("));
  assert.ok(app.includes('evidenceHref:paired.gardaEvidenceHref'));
  const creator=html.match(/<a class="footer-creator"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(creator,'footer creator link');
  assert.ok(creator.includes('Social Fabric Software'));
  assert.match(creator,/<p class="footer-copyright"[^>]*>Copyright © 2026\. All rights reserved<\/p>/);
  assert.equal((html.match(/class="footer-copyright"/g)||[]).length,1,'copyright appears once inside the creator link');
  assert.doesNotMatch(html+app,/Why are you stopping me\?|Why am I stopping you\?/);
 }
 assert.notEqual(translateText(subtitle,'ga'),subtitle);
 assert.equal(translateHTML('<h1 lang="en-IE" data-no-translate>Stopped: Both Sides</h1>','ga'),'<h1 lang="en-IE" data-no-translate>Stopped: Both Sides</h1>');
});

test('Both perspectives and standalone pages resolve the same project icons',()=>{
 const root=new URL('../',import.meta.url);
 for(const path of ['index.html','garda/index.html','privacy.html','docs/button-reference.html']){
  const page=new URL(path,root),html=readFileSync(page,'utf8');
  const icons=[...html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)]
   .map(([,href])=>new URL(href,page).pathname);
  for(const image of ['favicon.svg','assets/brand/favicon.png','assets/brand/apple-touch-icon.png']){
   assert.ok(icons.includes(new URL(image,root).pathname),path+' links to '+image);
  }
  if(path.endsWith('index.html')){
   const logo=html.match(/<img class="nav-profiles" src="([^"]+)"/)?.[1];
   assert.equal(new URL(logo,page).pathname,new URL('assets/brand/profiles.webp',root).pathname);
  }
 }
});

test('The two Pages paths keep independent progress and preferences while transferring the same situation',()=>{
 const memory=new Map();const storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 const publicStore=createProgressStore(storage,'public'),gardaStore=createProgressStore(storage,'garda');
 const state=answer(switchRole(answer(startEncounter('public-search'),0),'garda'),1);
 publicStore.save(recordProgress(emptyProgress(),state));
 assert.deepEqual(createProgressStore(storage,'garda').value,emptyProgress());
 const target=new URL(sites.garda);target.searchParams.set('lang','ga');target.hash=stateHash(state)+'~'+packProgress(publicStore.value);
 assert.equal(target.origin,new URL(sites.public).origin);
 assert.equal(target.pathname,'/stopped-both-sides/garda/');
 const [scene,progress]=target.hash.slice(11).split('~');assert.deepEqual(decodeState(scene),state);
 gardaStore.save(mergeProgress(gardaStore.value,unpackProgress(progress)));
 const publicPrefs=createPreferences(storage,'','public');publicPrefs.save({...publicPrefs.value,size:150});
 const gardaPrefs=createPreferences(storage,target.search,'garda');gardaPrefs.save({...gardaPrefs.value,contrast:'high'});
 assert.equal(createPreferences(storage,'','public').value.language,'en');
 assert.equal(createPreferences(storage,'','garda').value.size,100);
 assert.equal(createPreferences(storage,'','garda').value.language,'ga');
 publicStore.clear();
 assert.deepEqual(createProgressStore(storage,'public').value,emptyProgress());
 assert.deepEqual(createProgressStore(storage,'garda').value,recordProgress(emptyProgress(),state));
 assert.equal(createPreferences(storage,'','public').value.size,150);
});

test('HTML, CSS and module assets resolve inside the GitHub Pages project directory',()=>{
 const root=new URL('../',import.meta.url);
 assert.ok(statSync(new URL('.nojekyll',root)).isFile(),'Branch publishing must serve the authored static files');
 const name=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).name;
 const base=new URL(`https://samobrienolinger.github.io/${name}/`);
 let checked=0;
 function walk(directory,relative=''){
  for(const entry of readdirSync(directory,{withFileTypes:true})){
   if(entry.name.startsWith('.')||['node_modules','scripts','tests','docs','research','playwright-report','test-results'].includes(entry.name))continue;
   const path=relative+entry.name,file=new URL(path,root);
   assert.equal(entry.isSymbolicLink(),false,'Pages artifacts must not contain symlinks');
   if(entry.isDirectory()){walk(file,path+'/');continue;}
   if(!/\.(html|css|mjs)$/.test(path))continue;
   const content=readFileSync(file,'utf8');
   const expressions=path.endsWith('.html')?[/\b(?:href|src)="([^"\n]+)"/g]:path.endsWith('.css')?[/url\(['"]?([^)'"\s]+)['"]?\)/g]:[/\bfrom\s*['"]([^'"]+)['"]/g,/\bimport\s*['"]([^'"]+)['"]/g];
   for(const expression of expressions)for(const match of content.matchAll(expression)){
    const ref=match[1];if(/^(?:#|https?:|data:|mailto:)/.test(ref))continue;
    const resolved=new URL(ref,new URL(path,base));
    assert.ok(resolved.href.startsWith(base.href),`${path}: ${ref} escapes the project path`);
    let asset=new URL(resolved.pathname.slice(base.pathname.length),root);
    if(statSync(asset).isDirectory())asset=new URL('index.html',asset);
    assert.ok(statSync(asset).isFile(),`${path}: missing ${ref}`);checked++;
   }
  }
 }
 walk(root);assert.ok(checked>20);
});

test('Both entrypoints stay within one deployment on Pages, custom domains and local servers',()=>{
 for(const base of ['https://samobrienolinger.github.io/stopped-both-sides/','https://example.org/','http://localhost:8000/']){
  const addresses=siteAddresses(base);
  assert.equal(addresses.public,base);assert.equal(addresses.garda,base+'garda/');
  for(const [role,path] of [['public','index.html'],['garda','garda/index.html']]){
   const html=readFileSync(new URL('../'+path,import.meta.url),'utf8');
   const navigation=html.match(/<nav aria-label="Main navigation"[^>]*>([\s\S]*?)<\/nav>/)[1];
   for(const [label,resourceRole,route] of [['Human and Civil Rights','public','rights'],['Garda Guidance','garda','evidence']]){
    const link=navigation.match(new RegExp('<a([^>]*)>'+label+'<\\/a>'));
    assert.ok(link,`${path}: ${label} belongs in the main navigation`);
    const href=link[1].match(/href="([^"]+)"/)[1];
    assert.equal(new URL(href,addresses[role]).href,addresses[resourceRole]+'#'+route);
    assert.ok(link[1].includes(`data-nav="${route}"`));
    assert.equal(link[1].includes('data-site-switch'),role!==resourceRole);
   }
   assert.doesNotMatch(html,/class="(?:header-actions|site-switch)"/);
   const fallback=navigation.match(/data-site-switch href="([^"]+)"/)[1];
   const target=new URL(fallback,addresses[role]);
   assert.equal(new URL('./',target).href,addresses[role==='public'?'garda':'public']);
  }
 }
 const gardaShell=readFileSync(new URL('../garda/index.html',import.meta.url),'utf8');
 assert.match(gardaShell,/\.\.\/accessibility\/perspectives\.css/);
 assert.match(gardaShell,/\.\.\/encounters\/styles\.css/);
 const gardaApp=readFileSync(new URL('../garda/app.mjs?v=civic-redesign-20261129-1',import.meta.url),'utf8');
 assert.match(gardaApp,/from '\.\.\/encounters\/ui\.mjs(?:\?[^']+)?'/);
});

test('Original public practice removes the retired explanatory paragraph without losing source access',()=>{
 const publicApp=readFileSync(new URL('../app.mjs?v=civic-redesign-20261129-1',import.meta.url),'utf8');
 assert.ok(!publicApp.includes("The next scene is fictional. No choice guarantees an outcome or excuses mistreatment. This resource cannot decide whether a particular stop, search or arrest is lawful."));
 assert.match(publicApp,/<div class="topline game-note">/);
 assert.match(publicApp,/<a href="#rights">Human and Civil Rights & sources<\/a>/);
});
