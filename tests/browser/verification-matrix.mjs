import {pathToFileURL} from 'node:url';

const browsers=['chromium','firefox','webkit'];

// Preserve all existing test groups. Only the production general shard size
// changes; the complete test corpus is still executed exactly once per browser.
export function verificationMatrix({live=false,mobileOnly=false}={}){
 const include=[];
 const add=(kind,browser,name,artifact,minutes,shard='')=>include.push({kind,browser,name,artifact,minutes,shard});
 if(!mobileOnly){
  const total=live?6:3;
  for(const browser of browsers)for(let n=1;n<=total;n++){
   const shard=n+'/'+total;
   add('general',browser,browser+' layouts and play ('+shard+')',browser+'-'+n,40,shard);
  }
 }
 for(const browser of browsers)add('mobile',browser,browser+' mobile layout, refresh and first paint','mobile-'+browser,20);
 if(!mobileOnly){
  for(const browser of browsers)add('scene',browser,browser+' character and prop grounding','scene-composition-'+browser,30);
  for(const browser of ['chromium','firefox'])add('recovery',browser,browser+' landing image recovery and controls','image-recovery-'+browser,20);
  add('landing','webkit','Repeat landing interactions (WebKit)','landing-interactions',20);
 }
 return {include};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(JSON.stringify(verificationMatrix({live:process.argv.includes('--live'),mobileOnly:process.argv.includes('--mobile-only')})));
}
