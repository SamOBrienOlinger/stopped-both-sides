// CI only: verify served bytes against the exact checked-out publication.
// Full verification is run before and after the matrix; individual live jobs
// check the HTML entrypoints. Never mistake a rate-limit page for a deployment.
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {selectPublicationFiles,publicationBatchSize,publicationPauseMs,retryDelayMs} from './publication-policy.mjs';

const {TEST_BASE_URL,PAGES_COMMIT,PAGES_SCOPE='all'}=process.env;
if(!TEST_BASE_URL||!/^[0-9a-f]{40}$/.test(PAGES_COMMIT||''))throw Error('Missing Pages verification context');
const root=fileURLToPath(new URL('../../',import.meta.url));
if(execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim()!==PAGES_COMMIT)throw Error('Checkout does not match PAGES_COMMIT');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const files=selectPublicationFiles(execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0'),PAGES_SCOPE);
const expected=await Promise.all(files.map(async path=>({path,hash:digest(await readFile(new URL(path,new URL('../../',import.meta.url))))})));
const deadline=Date.now()+300000;
let published=false,lastFailure='publication deadline reached';
console.log('Checking '+expected.length+' published client files ('+PAGES_SCOPE+') against checkout '+PAGES_COMMIT+'.');
while(Date.now()<deadline){
 const mismatches=[];
 for(let offset=0;offset<expected.length;offset+=publicationBatchSize){
  if(Date.now()>=deadline){mismatches.push({message:'Publication deadline reached',wait:0});break;}
  const results=await Promise.all(expected.slice(offset,offset+publicationBatchSize).map(async file=>{
   try{
    const url=new URL(file.path.split('/').map(encodeURIComponent).join('/'),TEST_BASE_URL);
    url.searchParams.set('pages-check',PAGES_COMMIT);
    const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(Math.max(1,Math.min(15000,deadline-Date.now())))});
    if(!response.ok){
     const result={message:file.path+': HTTP '+response.status,wait:response.status===429?retryDelayMs(response.headers.get('retry-after')):5000};
     await response.body?.cancel();
     return result;
    }
    return digest(Buffer.from(await response.arrayBuffer()))===file.hash?null:{message:file.path+': content differs',wait:5000};
   }catch(error){return {message:file.path+': '+(error.cause?.code||error.name)+': '+(error.cause?.message||error.message),wait:5000};}
  }));
  mismatches.push(...results.filter(Boolean));
  if(mismatches.length)break;
  if(offset+publicationBatchSize<expected.length)await delay(publicationPauseMs);
 }
 if(!mismatches.length){
  published=true;
  console.log(PAGES_SCOPE==='all'?'Both entrypoints and every checked client asset match; starting live browser checks.':'All three HTML entrypoints match the checked revision.');
  break;
 }
 lastFailure=mismatches.slice(0,3).map(x=>x.message).join('; ');
 const wait=Math.max(...mismatches.map(x=>x.wait));
 console.log('Waiting for Pages: '+lastFailure+'; backoff '+Math.ceil(wait/1000)+'s.');
 if(Date.now()+wait>=deadline)break;
 await delay(wait);
}
if(!published)throw Error('Published client files did not match this revision within five minutes: '+lastFailure);
