export const entrypointFiles=['index.html','garda/index.html','privacy.html'];
export const publicationBatchSize=3;
export const publicationPauseMs=250;

export function selectPublicationFiles(paths,scope='all'){
 if(!['all','entrypoints'].includes(scope))throw Error('Unknown publication scope: '+scope);
 const files=paths.filter(path=>path&&!/^(?:\.|tests\/|scripts\/|docs\/|research\/|node_modules\/)/.test(path)&&/\.(?:html?|css|m?js|json|webp|png|jpe?g|svg|ico|woff2?|ttf|otf)$/i.test(path));
 if(!entrypointFiles.every(path=>files.includes(path)))throw Error('All three Pages HTML entrypoints must be verified');
 return (scope==='entrypoints'?files.filter(path=>entrypointFiles.includes(path)):files)
  .sort((a,b)=>Number(b.endsWith('.html'))-Number(a.endsWith('.html'))||a.localeCompare(b));
}

// Do not continue hitting a rate-limited host. Respect Retry-After (seconds
// or HTTP date), with a conservative fallback when the header is absent.
export function retryDelayMs(value,now=Date.now()){
 if(value===null||value===undefined||String(value).trim()==='')return 120000;
 const raw=String(value).trim();
 const ms=/^\d+(?:\.\d+)?$/.test(raw)?Number(raw)*1000:Date.parse(raw)-now;
 return Number.isFinite(ms)?Math.max(60000,ms):120000;
}
