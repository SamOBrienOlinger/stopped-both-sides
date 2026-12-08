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

// Keep old GitHub Pages project URLs usable after moving to the custom domain.
// Fragments are browser-only and not sent in HTTP requests; check routes and
// the query string carried by old links here.
const legacyBase='https://samobrienolinger.github.io/stopped-both-sides/';
const legacyRoutes=[
 ['', '/'],
 ['garda/', '/garda/'],
 ['privacy.html', '/privacy.html'],
 ['garda/?lang=en', '/garda/?lang=en'],
];
for(const [path,destination] of legacyRoutes){
 const oldUrl=new URL(path,legacyBase);
 const expected=new URL(destination,origin);
 const response=await fetch(oldUrl,{redirect:'manual',signal:AbortSignal.timeout(20000)});
 assert([301,302,307,308].includes(response.status),`${oldUrl}: expected redirect, got HTTP ${response.status}`);
 assert(response.headers.get('location'),`${oldUrl}: missing Location header`);
 const followed=await fetch(oldUrl,{redirect:'follow',cache:'no-store',signal:AbortSignal.timeout(20000)});
 assert(followed.ok,`${oldUrl}: final HTTP ${followed.status}`);
 assert.equal(followed.url,expected.href,`${oldUrl}: expected canonical route`);
 assert.match(await followed.text(),/Stopped: Both Sides/i,`${oldUrl}: expected site content`);
 console.log(`Legacy ${oldUrl} redirects to ${followed.url} (HTTP ${response.status})`);
}
