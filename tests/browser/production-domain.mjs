import assert from 'node:assert/strict';
const origin='https://stopped-both-sides.socialfabricsoftware.com';
const paths=['/','/garda/','/privacy.html'];
for(const path of paths){
 const response=await fetch(origin+path,{redirect:'follow',cache:'no-store',signal:AbortSignal.timeout(20000)});
 assert(response.ok,`${path}: HTTP ${response.status}`);
 assert.equal(new URL(response.url).origin,origin,`${path}: final origin`);
 const html=await response.text();
 assert.match(html,/Stopped: Both Sides/i,`${path}: site identity`);
 if(path!='/privacy.html'){
  const scripts=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(match=>new URL(match[1],response.url));
  const entry=scripts.find(url=>url.pathname.endsWith('/app.mjs'));
  assert(entry,`${path}: module entrypoint missing`);
  assert.equal(entry.origin,origin);
  const asset=await fetch(entry,{signal:AbortSignal.timeout(20000)});
  assert(asset.ok,`${entry}: HTTP ${asset.status}`);
  assert.match(asset.headers.get('content-type')||'',/javascript|ecmascript/i);
 }
 console.log(`Verified ${response.url} with TLS and HTTP ${response.status}`);
}
const redirect=await fetch(origin.replace('https:','http:')+'/',{redirect:'manual',signal:AbortSignal.timeout(20000)});
assert([301,302,307,308].includes(redirect.status),'HTTP must redirect to HTTPS');
assert.equal(new URL(redirect.headers.get('location'),origin).origin,origin);
console.log('HTTP redirects to the canonical HTTPS origin');
