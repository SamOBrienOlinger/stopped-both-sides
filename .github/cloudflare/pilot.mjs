import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile,rm,readdir} from 'node:fs/promises';
import {resolve,dirname,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectPublicationFiles,entrypointFiles} from '../../tests/browser/publication-policy.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const release='86c7c8b2063e92557b24642a750fb9b102da72db';
const worker='stopped-both-sides-pilot-86c7c8b';
const dir=resolve(root,'pilot-assets');
const manifestPath=resolve(root,'pilot-manifest.json');
const notices=['assets/LICENSE-Feather.txt','assets/OFL-Open-Sans.txt','assets/organisations/SOURCES.md'];
const controls={
 '_redirects':'/ /index.html 200\n/garda /garda/ 308\n/garda/ /garda/index.html 200\n',
 '_headers':'/*\n  X-Robots-Tag: noindex, nofollow\n'
};
const git=(args,encoding='utf8')=>execFileSync('git',args,{cwd:root,encoding,maxBuffer:40*1024*1024});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const bytesAt=path=>git(['show',release+':'+path],null);
const tree=git(['ls-tree','-r','--full-tree','-z',release]).split('\0').filter(Boolean).map(line=>{
 const tab=line.indexOf('\t'),[mode,type,oid]=line.slice(0,tab).split(' ');
 return {mode,type,oid,path:line.slice(tab+1)};
});
const byPath=new Map(tree.map(entry=>[entry.path,entry]));
const paths=selectPublicationFiles(tree.filter(entry=>entry.type==='blob').map(entry=>entry.path));
assert.equal(paths.length,298,'Historical publication baseline changed; review before migration');
const all=[...new Set([...paths,...notices])].sort();
assert.equal(all.length,301);
const changes=git(['diff','--name-only','-z',release,'HEAD']).split('\0').filter(Boolean);
assert(changes.every(path=>/^(?:tests\/|\.github\/)/.test(path)),'Pilot harness must not alter any client bytes');
for(const path of all){
 assert(byPath.has(path),path+' missing from exact source tree');
 assert(['100644','100755'].includes(byPath.get(path).mode),path+' is not a regular Git file');
 assert(!path.split('/').some(part=>part===''||part==='..'||part.startsWith('.')),path+' unsafe path');
}
function allowedOrigin(value,{local=false}={}){
 const u=new URL(value);
 assert.equal(u.pathname,'/');assert.equal(u.search,'');assert.equal(u.hash,'');
 assert.equal(u.username,'');assert.equal(u.password,'');
 if(local){assert.equal(u.origin,'http://127.0.0.1:8787');return u;}
 assert.equal(u.protocol,'https:');assert.equal(u.port,'');
 assert(new RegExp('^'+worker+'\\.[a-z0-9-]+\\.workers\\.dev$').test(u.hostname),'Only the isolated pilot workers.dev host is allowed');
 return u;
}
async function expectedManifest(){
 return {release,worker,baselineCount:paths.length,files:all.map(path=>{const bytes=bytesAt(path);return {path,sha256:sha(bytes),size:bytes.length};}),controls:Object.entries(controls).map(([path,value])=>({path,sha256:sha(Buffer.from(value))}))};
}
async function walk(directory){
 const result=[];
 for(const entry of await readdir(directory,{withFileTypes:true})){
  const path=join(directory,entry.name);
  if(entry.isDirectory())result.push(...await walk(path));
  else {assert(entry.isFile(),'Unexpected nonregular asset '+path);result.push(relative(dir,path).replaceAll('\\','/'));}
 }
 return result;
}
async function build(){
 await rm(dir,{recursive:true,force:true});await mkdir(dir,{recursive:true});
 const manifest=await expectedManifest();
 for(const path of all){const target=join(dir,path);await mkdir(dirname(target),{recursive:true});await writeFile(target,bytesAt(path));}
 for(const [path,value] of Object.entries(controls))await writeFile(join(dir,path),value);
 await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
 await packageCheck();
 console.log('Packaged 298 baseline files + 3 source/license notices from '+release+'; no test, repository or DNS configuration files.');
}
async function packageCheck(){
 const manifest=await expectedManifest();
 assert.deepEqual(JSON.parse(await readFile(manifestPath,'utf8')),manifest,'Manifest does not match exact source');
 const entries=[...manifest.files,...manifest.controls];
 assert.deepEqual((await walk(dir)).sort(),entries.map(x=>x.path).sort(),'Unexpected package files');
 for(const entry of entries)assert.equal(sha(await readFile(join(dir,entry.path))),entry.sha256,entry.path+' package byte mismatch');
 console.log('Verified '+manifest.files.length+' source files and '+manifest.controls.length+' generated hosting controls.');
}
async function verify(value,scope='all',local=false){
 const u=allowedOrigin(value,{local});
 assert(['all','entrypoints'].includes(scope));
 const selected=scope==='all'?all:entrypointFiles;
 const fetchPath=async(path,expectedPath)=>{
  const url=new URL(path,u);
  const response=await fetch(url,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200,path+' HTTP '+response.status);
  assert.equal(response.url,url.href,path+' URL changed');
  const bytes=Buffer.from(await response.arrayBuffer());
  assert.equal(sha(bytes),sha(bytesAt(expectedPath)),path+' differs from '+release);
  if(expectedPath.endsWith('.mjs'))assert.match(response.headers.get('content-type')||'',/javascript|ecmascript/i,path+' module MIME');
  if(expectedPath.endsWith('.html'))assert.match(response.headers.get('content-type')||'',/text\/html/i,path+' HTML MIME');
  assert.match(response.headers.get('x-robots-tag')||'',/noindex/i,path+' pilot indexing protection');
 };
 for(let i=0;i<selected.length;i+=3)await Promise.all(selected.slice(i,i+3).map(path=>fetchPath('/'+path.split('/').map(encodeURIComponent).join('/'),path)));
 for(const [path,expected] of [['/','index.html'],['/?lang=ar','index.html'],['/garda/','garda/index.html'],['/garda/?lang=fr','garda/index.html'],['/privacy.html?lang=en','privacy.html'],['/app.mjs','app.mjs'],['/garda/app.mjs','garda/app.mjs']])await fetchPath(path,expected);
 const slash=await fetch(new URL('/garda?lang=fr',u),{redirect:'manual',signal:AbortSignal.timeout(20000)});
 assert([301,302,307,308].includes(slash.status),'Garda directory redirect');
 assert.equal(new URL(slash.headers.get('location'),u).href,new URL('/garda/?lang=fr',u).href,'Garda redirect must retain language');
 for(const path of ['/.git/config','/tests/browser/gameplay.spec.mjs','/CNAME','/__pilot_missing_asset__.mjs']){
  const missing=await fetch(new URL(path,u),{redirect:'manual',signal:AbortSignal.timeout(20000)});
  assert.equal(missing.status,404,path+' should not be exposed');
 }
 console.log('Verified '+selected.length+' exact source files, stable HTML routes, language parameters, module MIME and pilot isolation at '+u.origin+' for '+release);
}
const [command,url,scope]=process.argv.slice(2);
if(command==='build')await build();
else if(command==='package-check')await packageCheck();
else if(command==='validate-url')console.log(allowedOrigin(url).href);
else if(command==='verify')await verify(url,scope||'all',false);
else if(command==='verify-local')await verify('http://127.0.0.1:8787/',scope||'all',true);
else throw Error('Use build, package-check, validate-url, verify or verify-local');
