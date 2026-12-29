import {castPairCount} from '../character-fixture.mjs';
import {test,expect} from './live-request-fixture.mjs';
import {writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {encounters,roles} from '../../encounters/catalog.mjs';
import {startEncounter} from '../../encounters/engine.mjs';
import {storyCharacter} from '../../encounters/story-cast.mjs';
import {situationParticipants} from '../../encounters/situation-cast.mjs';
import {renderScene,renderScenePreview} from '../../encounters/scenes.mjs';
import {SCENE_GROUND_SURFACES} from './fixtures/scene-ground-surfaces.mjs';
import {buildSceneGroundingMatrix,representativeScenes,sceneDescription,measureSceneGrounding} from './scene-grounding.mjs';

// Review artifacts complement the exhaustive grounding suite. Keep every
// authored stage identity visible, even when another stage paints the same
// composition. Only additional structural/artwork representatives deduplicate.
const desktop={width:1440,height:1000},phone={width:390,height:844};
const editions=[{path:'./',role:'public'},{path:'garda/',role:'garda'}];
const esc=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const numbered=value=>String(value).padStart(3,'0');
const sceneHTML=(state,surface)=>surface==='preview'
 ?renderScenePreview(state.id,{cast:state.cast,authored:state.authored})
 :renderScene(state,{compact:surface==='compact'});

function paintedActors(html){
 return [...html.matchAll(/<[^>]+\bdata-scene-character="[^"]+"[^>]*>/g)].map(([tag])=>{
  const attributes=Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(match=>[match[1],match[2]]));
  return {role:attributes['data-scene-role'],character:attributes['data-scene-character']};
 });
}

function semanticRoster(state){
 const participants=situationParticipants(state.id,state.cast,{nodeId:state.nodeId});
 return participants
  ?participants.map(person=>({role:person.key,character:person.character.id,playable:person.playable}))
  :roles.map(role=>({role,character:storyCharacter(state,role,state.nodeId).id,playable:true}));
}

function record(item,{id='matrix-'+numbered(item.index),state=item.state,reasons=[],stageIndex=null}={}){
 const html=sceneHTML(state,item.surface),description=sceneDescription(html,item.surface);
 // A matrix signature can represent several nodes. Rendering the explicitly
 // requested node must retain that painting while exposing its own scene ID.
 if(JSON.stringify(description)!==JSON.stringify(item.description))throw Error('Contact selection changed matrix painting: '+id);
 return {id,caseIndex:item.index,signature:item.signature,structure:item.structure,surface:item.surface,
  state,stageIndex,reasons,title:encounters[state.id].title,stageTitle:encounters[state.id].nodes[state.nodeId].title,
  expectedActors:paintedActors(html),expectedRoster:semanticRoster(state),description};
}

function sourceCropExtremes(cases){
 const extremes=new Map();
 for(const item of cases)for(const location of item.description.locations)for(const actor of location.actors){
  const key=actor.source+'|'+actor.crop,width=Number(actor.anchor.match(/--scene-width:([\d.]+)%/)?.[1]);
  if(!Number.isFinite(width))throw Error('Scene actor has no measurable frame width');
  const entry=extremes.get(key)||{source:actor.source,crop:actor.crop};
  if(!entry.minimum||width<entry.minimum.width)entry.minimum={width,caseIndex:item.index};
  if(!entry.maximum||width>entry.maximum.width)entry.maximum={width,caseIndex:item.index};
  extremes.set(key,entry);
 }
 return [...extremes.values()];
}

function contactPlan(matrix){
 const representatives=representativeScenes(matrix.cases),requestedPairIndex=0;
 const canonicalInputs=matrix.stageInputs.filter(row=>row[1]===requestedPairIndex);
 const canonical=[],stages=[];
 for(const [stageIndex,base] of matrix.stages.entries()){
  const modes=Object.fromEntries(canonicalInputs.filter(row=>row[0]===stageIndex).map(row=>[row[2],matrix.cases[row[3]]]));
  const cards=[];
  for(const authored of [true,false]){
   if(!authored&&modes[0].signature===modes[1].signature)continue;
   const normalized=startEncounter(base.id,'public',{cast:matrix.pairs[requestedPairIndex],authored});
   const state={...base,role:'public',cast:normalized.cast,authored};
   const item=record(modes[Number(authored)],{id:'stage-'+numbered(stageIndex+1)+'-'+(authored?'authored':'selected'),state,stageIndex,
    reasons:[authored?'Every reachable stage, with authored casting':'Saved-portrait mode paints a different composition']});
   canonical.push(item);cards.push(item.id);
  }
  stages.push({stageIndex,id:base.id,nodeId:base.nodeId,cards,authoredModes:{
   true:{caseIndex:modes[1].index,signature:modes[1].signature,card:cards[0]},
   false:{caseIndex:modes[0].index,signature:modes[0].signature,card:cards.at(-1),sharesAuthoredPainting:cards.length===1}
  }});
 }
 const canonicalSignatures=new Set(canonical.map(item=>item.signature));
 const additional=representatives.filter(item=>!canonicalSignatures.has(item.signature)).map(item=>record(item,{reasons:['Additional structure or source/crop frame-size extreme']}));
 return {requestedPairIndex,requestedPair:matrix.pairs[requestedPairIndex],canonical,additional,stages,representatives,extremes:sourceCropExtremes(matrix.cases)};
}

function phoneSelection(matrix,plan){
 const selected=new Map(),stageCases=matrix.cases.filter(item=>item.surface==='stage');
 function choose(reason,predicate,pool=stageCases){
  const item=pool.find(predicate);
  if(!item)throw Error('Missing phone review example: '+reason);
  if(!selected.has(item.index))selected.set(item.index,record(item,{reasons:[]}));
  selected.get(item.index).reasons.push(reason);
 }
 // Cover each rendered mode and surface, then the more demanding narrative
 // changes, group rosters, mobility artwork and story props. This is a named
 // visual sample; the exhaustive suite owns all cast/device combinations.
 for(const key of new Set(plan.representatives.map(item=>item.surface+':'+item.description.mode))){
  choose('Mode and surface: '+key,item=>item.surface+':'+item.description.mode===key,plan.representatives);
 }
 choose('Five participants in one location',item=>item.description.locations.some(location=>location.actors.length===5));
 choose('Roster changes at the follow-up',item=>item.state.id==='discrimination-civil-status'&&item.state.nodeId==='follow-up');
 choose('A different person in a later variation',item=>item.state.id==='garda-description'&&item.state.nodeId==='description-power');
 choose('Young-person comparison artwork',item=>item.state.id==='garda-young-person'&&item.state.nodeId==='young-review');
 choose('Wheelchair in a group scene',item=>item.state.id==='discrimination-disability'&&item.state.cast.public==='public-6');
 choose('Cane in a group scene',item=>item.state.id==='discrimination-age'&&item.state.cast.public==='public-9');
 choose('Dedicated Nia artwork',item=>item.description.locations.some(location=>location.actors.some(actor=>actor.source.includes('nia-public'))));
 choose('Dedicated Harjit artwork',item=>item.description.locations.some(location=>location.actors.some(actor=>actor.source.includes('harjit-public'))));
 choose('Garda Harjit in uniform',item=>item.description.locations.some(location=>location.actors.some(actor=>actor.source.endsWith('/garda-10.webp'))));
 choose('Child supporting participant',item=>item.state.id==='discrimination-colleague-family-status');
 choose('Racialised encounter supporting participant',item=>item.state.id==='discrimination-colleague-race');
 const props=new Set(matrix.cases.flatMap(item=>item.description.locations.flatMap(location=>location.props.map(prop=>prop.kind))));
 for(const kind of props)choose('Story prop: '+kind,item=>item.description.locations.some(location=>location.props.some(prop=>prop.kind===kind)));
 // The widest actor frame is the most constrained isolated-figure example.
 const widest=Math.max(...plan.extremes.map(entry=>entry.maximum.width));
 choose('Maximum actor-frame width',item=>item.description.locations.some(location=>location.actors.some(actor=>Number(actor.anchor.match(/--scene-width:([\d.]+)%/)?.[1])===widest)));
 return [...selected.values()];
}

const contactStyle=`
body.scene-contact-audit #main{inline-size:100%;max-inline-size:none;margin:0;padding:18px;min-block-size:0}
.scene-contact-sheet{min-inline-size:0;background:#f4f7f8;color:#163044;padding:18px;border:1px solid #cbd7de;border-radius:16px}
.scene-contact-sheet-header{margin-block-end:18px;display:flex;justify-content:space-between;gap:20px;align-items:start}
.scene-contact-sheet-header h1{font:800 25px/1.25 'Open Sans',Arial,sans-serif;letter-spacing:-.02em;margin:0 0 6px}
.scene-contact-sheet-header p,.scene-contact-sheet-footer{font:14px/1.5 'Open Sans',Arial,sans-serif;margin:0;color:#405568}
.scene-contact-sheet-header small{font:600 13px/1.5 'Open Sans',Arial,sans-serif;max-inline-size:25rem;text-align:end}
.scene-contact-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:start}
.scene-contact-card{min-inline-size:0;background:#fff;border:1px solid #b9cbd6;border-radius:12px;overflow-wrap:anywhere}
.scene-contact-card-header{padding:14px 14px 10px;border-block-end:1px solid #dce4e9}
.scene-contact-card-header h2{font:800 16px/1.35 'Open Sans',Arial,sans-serif;letter-spacing:0;margin:4px 0}
.scene-contact-card-header h3{font:600 14px/1.4 'Open Sans',Arial,sans-serif;letter-spacing:0;margin:0 0 8px}
.scene-contact-card-header p{font:12px/1.45 ui-monospace,SFMono-Regular,Consolas,monospace;margin:4px 0}
.scene-contact-card-kicker{font:700 12px/1.4 'Open Sans',Arial,sans-serif;color:#285b7c}
.scene-contact-component{padding:10px;min-inline-size:0}
.scene-contact-component>.encounter-card{margin:0;inline-size:100%;max-inline-size:none}
.scene-contact-component>.legacy-illustration{margin:0 auto}
.scene-contact-card-footer{border-block-start:1px solid #dce4e9;padding:10px 14px;font:12px/1.5 'Open Sans',Arial,sans-serif;color:#405568}
.scene-contact-card-footer p{margin:0 0 4px}
.scene-contact-sheet-footer{margin-block-start:18px}
@media(max-width:660px){
 body.scene-contact-audit #main{padding:10px}
 .scene-contact-sheet{padding:10px;border-radius:12px}
 .scene-contact-grid{grid-template-columns:minmax(0,1fr);gap:14px}
 .scene-contact-sheet-header{display:block}
 .scene-contact-sheet-header h1{font-size:21px}
 .scene-contact-sheet-header small{display:block;text-align:start;margin-block-start:6px}
 .scene-contact-card-header{padding:12px 10px 8px}
 .scene-contact-component{padding:6px}
 .scene-contact-card-footer{padding:10px}
}
`;

async function ready(page,path){
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(path+'?lang=en#play',{waitUntil:'domcontentloaded'});
 // Consecutive collections can use the same URL after mount() replaces #main.
 // A same-document navigation leaves that fixture in place; reload the real
 // entrypoint before checking readiness and importing its scene renderer.
 if(await page.locator('.scene-contact-sheet').count())await page.reload({waitUntil:'domcontentloaded'});
 await expect(page.locator('.reference-landing .poster-hero')).toBeVisible();
 await expect(page.locator('#loading,.error')).toHaveCount(0);
 await expect(page.locator('html')).toHaveAttribute('lang','en-IE');
 await page.evaluate(async()=>{
  await document.fonts.ready;
  const renderer=performance.getEntriesByType('resource').find(entry=>new URL(entry.name).pathname.endsWith('/encounters/scenes.mjs'))?.name;
  if(!renderer)throw Error('The application did not load its scene renderer');
  window.__contactRenderer=await import(renderer);
  document.body.classList.add('scene-contact-audit');
 });
 await page.addStyleTag({content:contactStyle});
}

async function mount(page,items,{role,collection,sheetNumber,sheetCount,viewport}){
 await page.evaluate(async({items,role,collection,sheetNumber,sheetCount,viewport})=>{
  const escape=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const renderer=window.__contactRenderer;
  const wrap=(item,html)=>item.surface==='preview'?'<article class="encounter-card">'+html+'</article>'
   :item.surface==='compact'?'<div class="legacy-illustration">'+html+'</div>'
   :'<details class="scene-explorer" open><summary>Scene illustration</summary><div class="paired-scene-lead">'+html+'</div></details>';
  const main=document.querySelector('#main');
  main.innerHTML='<section class="scene-contact-sheet" lang="en-IE" dir="ltr" data-no-translate><header class="scene-contact-sheet-header"><div><h1>Scene contact sheet · '+escape(collection)+'</h1><p>'+escape(role)+' entrypoint · '+viewport.width+' px viewport · sheet '+sheetNumber+' of '+sheetCount+'</p></div><small>Production scene components and decoded artwork. Generated evidence; human visual review remains pending.</small></header><div class="scene-contact-grid">'+items.map(item=>{
   const state={...item.state,role};
   const html=item.surface==='preview'?renderer.renderScenePreview(state.id,{cast:state.cast,authored:state.authored}):renderer.renderScene(state,{compact:item.surface==='compact'});
   const ids=item.expectedActors.map(actor=>actor.role+'='+actor.character).join(' · ');
   return '<article class="scene-contact-card" data-contact-id="'+item.id+'" data-ground-case="'+item.id+'" data-ground-surface="'+item.surface+'"><header class="scene-contact-card-header"><span class="scene-contact-card-kicker">'+escape(item.id)+' · '+item.surface+' · authored:'+Boolean(state.authored)+'</span><h2>'+escape(item.title)+'</h2><h3>'+escape(item.stageTitle)+'</h3><p>'+escape(state.id+'/'+state.nodeId)+'</p><p>Saved cast: '+escape(state.cast.public+' / '+state.cast.garda)+'</p></header><div class="scene-contact-component">'+wrap(item,html)+'</div><footer class="scene-contact-card-footer"><p><strong>Painted cast:</strong> '+escape(ids)+'</p><p>'+escape(item.reasons.join('; '))+'</p><p>Matrix '+item.caseIndex+' · '+item.signature+'</p></footer></article>';
  }).join('')+'</div><p class="scene-contact-sheet-footer">All 99 stage identities are recorded in the desktop manifest. These sheets sample cast combinations; the separate grounding suite exhaustively measures all requested pairs.</p></section>';
  const images=[...main.querySelectorAll('img')];
  images.forEach(image=>{image.loading='eager';});
  await Promise.all(images.map(image=>image.decode()));
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 },{items,role,collection,sheetNumber,sheetCount,viewport});
 await expect(page.locator('[data-contact-id]')).toHaveCount(items.length);
}

async function inspect(page,items){
 const actual=await page.locator('[data-contact-id]').evaluateAll(cards=>cards.map(card=>({
  id:card.dataset.contactId,html:card.querySelector('.scene-contact-component').innerHTML,
  sceneId:card.querySelector('.encounter-scene')?.dataset.sceneId||null,
  actors:[...card.querySelectorAll('.scene-actor')].map(actor=>({role:actor.dataset.sceneRole,character:actor.dataset.sceneCharacter})),
  labels:[...card.querySelectorAll('[data-scene-label-role],[data-scene-participant]')].map(label=>({role:label.dataset.sceneParticipant||label.dataset.sceneLabelRole,character:label.dataset.sceneCharacterId||label.dataset.characterId})),
  imageCount:card.querySelectorAll('img').length,
  brokenImages:[...card.querySelectorAll('img')].filter(image=>!image.complete||!image.naturalWidth||!image.naturalHeight).map(image=>image.currentSrc||image.src),
  overflow:[card,...card.querySelectorAll('.scene-contact-card-header,.scene-contact-card-footer,.scene-contact-component,.encounter-scene,.scene-panel,.scene-cast-names,.scene-participant-list')]
   .filter(element=>element.scrollWidth>element.clientWidth+1).map(element=>({element:element.className,scroll:element.scrollWidth,client:element.clientWidth}))
 })));
 const errors=[];
 for(const item of items){
  const row=actual.find(value=>value.id===item.id);
  if(!row){errors.push({case:item.id,issue:'Contact card is missing'});continue;}
  const compare=(issue,observed,expected)=>{if(JSON.stringify(observed)!==JSON.stringify(expected))errors.push({case:item.id,issue,observed,expected});};
  compare('Rendered scene identity differs from the requested stage',row.sceneId,item.surface==='preview'?null:item.state.id+'/'+item.state.nodeId);
  compare('Painted casting differs from the selected matrix case',row.actors,item.expectedActors);
  compare('Rendered structure, artwork or crop differs from the selected matrix case',sceneDescription(row.html,item.surface),item.description);
  // Check the named story/group roster independently of the HTML snapshot.
  // Originals may additionally paint supporting people outside this roster.
  for(const person of item.expectedRoster){
   const actor=row.actors.find(value=>value.role===person.role);
   if(actor?.character!==person.character)errors.push({case:item.id,issue:'Story participant has the wrong painted character',person,actor});
   if(item.surface!=='preview'){
    const label=row.labels.find(value=>value.role===person.role);
    if(label?.character!==person.character)errors.push({case:item.id,issue:'Story participant label differs from the painted character',person,label});
   }
  }
  if(row.brokenImages.length)errors.push({case:item.id,issue:'Scene image did not decode',images:row.brokenImages});
  errors.push(...row.overflow.map(value=>({case:item.id,issue:'Contact component overflows its available width',...value})));
 }
 const pageOverflow=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:document.documentElement.clientWidth}));
 if(pageOverflow.scroll>pageOverflow.width+1)errors.push({issue:'Contact sheet overflows the viewport',...pageOverflow});
 const grounding=await page.locator('.scene-contact-sheet .scene-location').evaluateAll(measureSceneGrounding,{surfaces:SCENE_GROUND_SURFACES});
 const expectedLocations=items.reduce((total,item)=>total+item.description.locations.length,0);
 if(grounding.measurements.length!==expectedLocations)errors.push({issue:'Not every contact-sheet location was measured',expected:expectedLocations,actual:grounding.measurements.length});
 errors.push(...grounding.errors);
 return {errors,imageCount:actual.reduce((total,row)=>total+row.imageCount,0),measurements:grounding.measurements};
}

async function attachJSON(info,name,value){
 const path=info.outputPath(name);await writeFile(path,JSON.stringify(value,null,2));
 await info.attach(name,{path,contentType:'application/json'});
}

function testedRevision(){
 // On a pull request GITHUB_SHA can identify a merge commit even when the
 // workflow explicitly checked out the PR head. Read the actual checkout.
 try{return execFileSync('git',['rev-parse','HEAD'],{cwd:fileURLToPath(new URL('../../',import.meta.url)),encoding:'utf8'}).trim();}
 catch{return process.env.PAGES_COMMIT||null;}
}

function manifestInventory(matrix,plan){
 return {situations:Object.keys(encounters).length,reachableStages:matrix.stages.length,requestedCastPairs:matrix.pairs.length,
  authoredModes:[false,true],logicalStageInputs:matrix.stageInputs.length,logicalPreviewInputs:matrix.previewInputs.length,
  logicalRenderRequests:matrix.stageInputs.length*2+matrix.previewInputs.length,distinctMatrixCompositions:matrix.cases.length,
  structures:new Set(matrix.cases.map(item=>item.structure)).size,representativeCases:plan.representatives.map(item=>item.index),
  sourceCropExtremes:plan.extremes,requestedPairs:matrix.pairs};
}

function indexHTML(manifest){
 const stages=manifest.stageCoverage||[];
 const imageFor=id=>manifest.sheets.find(sheet=>sheet.cards.includes(id))?.file;
 return '<!doctype html><html lang="en-IE"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stopped: Both Sides · scene review</title><style>body{margin:0 auto;padding:24px;max-width:1100px;font:16px/1.6 system-ui,sans-serif;color:#163044;background:#f4f7f8}h1{line-height:1.2}a{color:#285b7c}section{background:#fff;border:1px solid #bbcbd6;border-radius:12px;padding:18px;margin:24px 0}img{display:block;width:100%;height:auto}table{border-collapse:collapse;width:100%;font-size:14px}td,th{padding:9px;text-align:left;border-bottom:1px solid #d3dfe5;overflow-wrap:anywhere}code{font-size:12px}small{display:block}</style><h1>Scene review contact sheets</h1><p>'+esc(manifest.scope)+'</p><p><strong>Human review status: pending.</strong> Automated assertions and human visual inspection are distinct. The accompanying JSON records exactly what was selected and measured.</p><p>Candidate: <code>'+esc(manifest.revision||'Local candidate; revision not supplied by CI')+'</code>. Generated: '+esc(manifest.generatedAt)+'.</p><p><a href="scene-contact-manifest.json">Open coverage and cast manifest</a></p>'+
  (stages.length?'<section><h2>All reachable stage identities</h2><table><thead><tr><th>Situation / stage</th><th>Authored casting</th><th>Saved-portrait variant</th></tr></thead><tbody>'+stages.map(stage=>'<tr><td><code>'+esc(stage.id+'/'+stage.nodeId)+'</code></td><td><a href="'+esc(imageFor(stage.authoredModes.true.card))+'">'+esc(stage.authoredModes.true.card)+'</a></td><td>'+(stage.authoredModes.false.sharesAuthoredPainting?'Same painting as authored mode':'<a href="'+esc(imageFor(stage.authoredModes.false.card))+'">'+esc(stage.authoredModes.false.card)+'</a>')+'</td></tr>').join('')+'</tbody></table></section>':'')+
  manifest.sheets.map(sheet=>'<section><h2>'+esc(sheet.collection)+' · '+esc(sheet.role)+' · sheet '+sheet.number+'</h2><p>'+esc(sheet.cards.join(', '))+'</p><a href="'+esc(sheet.file)+'"><img loading="lazy" src="'+esc(sheet.file)+'" alt="'+esc(sheet.collection+' contact sheet '+sheet.number)+'"></a><small>Open the image at full size to inspect figure grounding, cast labels, props and changes between stages.</small></section>').join('')+'</html>';
}

async function captureCollections(page,info,{matrix,plan,collections,viewport,stageCoverage=null,scope}){
 const manifest={schemaVersion:1,generatedAt:new Date().toISOString(),revision:testedRevision(),
  browser:info.project.name,viewport,scope,manualReview:'pending',inventory:manifestInventory(matrix,plan),
  canonicalRequestedPair:plan.requestedPair,stageCoverage,sheets:[],cards:[],errors:[],imageCount:0,measurements:[]};
 for(const collection of collections){
  await page.setViewportSize(viewport);await ready(page,collection.path);
  const count=Math.ceil(collection.items.length/collection.batchSize);
  for(let offset=0;offset<collection.items.length;offset+=collection.batchSize){
   const items=collection.items.slice(offset,offset+collection.batchSize),number=offset/collection.batchSize+1;
   const name='scene-contact-'+collection.slug+'-'+collection.role+'-'+numbered(number)+'.png';
   await mount(page,items,{role:collection.role,collection:collection.title,sheetNumber:number,sheetCount:count,viewport});
   const inspection=await inspect(page,items);
   manifest.errors.push(...inspection.errors.map(error=>({...error,sheet:name,role:collection.role})));
   manifest.imageCount+=inspection.imageCount;
   manifest.measurements.push(...inspection.measurements.map(measurement=>({...measurement,sheet:name,role:collection.role})));
   const path=info.outputPath(name);
   await page.locator('.scene-contact-sheet').screenshot({path,animations:'disabled'});
   await info.attach(name,{path,contentType:'image/png'});
   manifest.sheets.push({file:name,collection:collection.title,role:collection.role,number,cards:items.map(item=>item.id)});
   manifest.cards.push(...items.map(({state,...item})=>({...item,sheet:name,role:collection.role,state:{id:state.id,nodeId:state.nodeId,cast:state.cast,authored:Boolean(state.authored)}})));
  }
 }
 manifest.automatedChecks={status:manifest.errors.length?'failed':'passed',cards:manifest.cards.length,uniquePaintings:new Set(manifest.cards.map(item=>item.signature)).size,
  structures:new Set(manifest.cards.map(item=>item.structure)).size,decodedImages:manifest.imageCount,measuredLocations:manifest.measurements.length,errorCount:manifest.errors.length};
 await attachJSON(info,'scene-contact-manifest.json',manifest);
 const index=info.outputPath('scene-contact-index.html');await writeFile(index,indexHTML(manifest));
 await info.attach('scene-contact-index.html',{path:index,contentType:'text/html'});
 expect(manifest.errors.slice(0,30),'All contact-sheet images must decode, show the requested cast, fit their cards and retain grounded artwork; full errors are in the manifest').toEqual([]);
 return manifest;
}

test('Chromium desktop contact sheets cover all 99 stages and every structural/artwork representative',async({page,browserName},info)=>{
 test.skip(browserName!=='chromium','Portable visual-review contact sheets are generated once in Chromium; the separate grounding suite covers all three browsers.');
 test.setTimeout(600000);
 const matrix=buildSceneGroundingMatrix(),plan=contactPlan(matrix),all=[...plan.canonical,...plan.additional];
 expect(matrix.stages).toHaveLength(99);expect(matrix.pairs).toHaveLength(castPairCount);
 expect(matrix.stageInputs).toHaveLength(matrix.stages.length*castPairCount*2);expect(matrix.previewInputs).toHaveLength(34*castPairCount*2);
 expect(plan.canonical.filter(item=>item.state.authored)).toHaveLength(99);
 expect(new Set(plan.canonical.map(item=>item.state.id+'/'+item.state.nodeId)).size).toBe(99);
 const selectedCases=new Set(all.map(item=>item.caseIndex));
 expect(plan.representatives.filter(item=>!selectedCases.has(item.index)),'Every structure and source/crop min/max representative must have a rendered card').toEqual([]);
 expect([...new Set(all.map(item=>item.structure))].sort()).toEqual([...new Set(matrix.cases.map(item=>item.structure))].sort());
 for(const entry of plan.extremes)for(const bound of ['minimum','maximum'])expect(selectedCases.has(entry[bound].caseIndex),'Missing source/crop '+bound+': '+entry.source).toBe(true);
 await captureCollections(page,info,{matrix,plan,viewport:desktop,stageCoverage:plan.stages,
  scope:'All 99 reachable stage identities in authored mode; saved-portrait mode wherever its painting differs; every distinct structure and every source/crop minimum and maximum actor frame selected by the exhaustive grounding matrix.',
  collections:[
   {path:'./',role:'public',slug:'stages',title:'All reachable stages',items:plan.canonical,batchSize:12},
   {path:'./',role:'public',slug:'representatives',title:'Additional artwork and layout representatives',items:plan.additional,batchSize:12}
  ]});
});

test('Chromium phone contact sheets show complex scenes in both entrypoints',async({page,browserName},info)=>{
 test.skip(browserName!=='chromium','Portable visual-review contact sheets are generated once in Chromium; the separate grounding suite covers all three browsers.');
 test.setTimeout(600000);
 const matrix=buildSceneGroundingMatrix(),plan=contactPlan(matrix),items=phoneSelection(matrix,plan);
 await captureCollections(page,info,{matrix,plan,viewport:phone,
  scope:'A deterministic complex-scene sample at 390 px in the public and Garda entrypoints. This phone sample does not claim all stages or all cast pairs; its selection reasons are listed on every card.',
  collections:editions.map(edition=>({...edition,slug:'phone-complex',title:'Complex scenes on a phone',items,batchSize:6}))});
});
