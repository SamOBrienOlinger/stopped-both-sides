import {syncLandingReveal} from './reveal.mjs';

const assets = new URL('../assets/', import.meta.url);
// A clean background avoids conflicting scale between baked-in pedestrians
// and the independently positioned foreground pair.
export const gpo = width => new URL(`dublin-approved/gpo-city-clear-${width}.webp?v=scene-grounding-20261127`, assets).href;
const figures = {
  public: new URL('characters/poster-alex.webp?v=final-touches-20261125', assets).href,
  garda: new URL('characters/poster-aisling.webp', assets).href,
  publicBack: new URL('characters/poster-alex-back.webp', assets).href,
  gardaBack: new URL('characters/poster-aisling-back.webp', assets).href
};
export function figure(role, className, hero = false) {
  return `<img class="${className}" src="${figures[role]}" alt="" decoding="async"
    ${hero ? 'data-poster-reveal' : 'loading="lazy"'}>`;
}

export function renderPosterHero(siteRole = 'public') {
  const role = siteRole === 'garda' ? 'garda' : 'public';
  const other = role === 'garda' ? 'public' : 'garda';
  return `<section class="poster-hero" aria-labelledby="paired-title">
      <header class="poster-brand">
        <div class="brand-eyebrow"><img src="${new URL('brand/profiles-hexagon.webp?v=all-logos-transparent-20261127', assets).href}" alt="" width="56" height="56">
          <h1 id="paired-title" lang="en-IE" dir="ltr" data-no-translate data-poster-reveal>Stopped: Both Sides</h1>
        </div>
        <p class="brand-subtitle" id="perspectives-title" data-poster-reveal>One situation. Two perspectives.</p>
        <p class="hero-intro landing-deck" data-poster-reveal>Explore everyday encounters with Gardaí. Choose a response, understand what happens, and consider the other perspective.</p>
        <div class="hero-start">
          <div class="hero-start-actions">
            <button class="primary poster-first-step" data-action="paired-quick-start" data-id="${role}-street" data-role="${role}" data-role-tone="${role}" aria-describedby="hero-start-role">Try your first situation</button>
            <a class="poster-browse" href="#encounters/${role}">Browse situations</a>
          </div>
          <p class="hero-start-role" id="hero-start-role">${role === 'garda' ? 'Garda perspective' : 'Public perspective'}</p>
          <button class="text-button poster-other-start" data-action="paired-intro-start" data-id="${other}-street" data-role="${other}">${other==='garda'?'Start as a Garda':'Start as a member of the public'}</button>
          <details class="hero-review-status"><summary>Research-informed educational prototype</summary><p>Independent educational prototype. Legal, operational and community review remain outstanding.</p><p>Not legal advice or official Garda training. Translations are working versions awaiting independent review.</p><a href="#about">About</a></details>
        </div>
      </header>
      <figure class="hero-scene">
        <div class="hero-artwork">
          <picture class="scene-backdrop" aria-hidden="true">
            <img src="${gpo(960)}" srcset="${gpo(480)} 480w, ${gpo(960)} 960w, ${gpo(1600)} 1600w"
              sizes="(min-width: 80rem) 38rem, (min-width: 64rem) 50vw, 100vw" width="1600" height="900" fetchpriority="high" alt="">
          </picture>
          <div class="hero-characters" role="img" aria-label="Alex and Garda Aisling outside the GPO on O’Connell Street, Dublin.">
            ${figure('public', 'hero-public', true)}${figure('garda', 'hero-garda', true)}
          </div>
        </div>
        <figcaption class="hero-question"><span>What will you do?</span></figcaption>
      </figure>
    </section>`;
}

// On a cold English homepage the actual hero can paint while the game and
// catalog load. Deep links retain the generic loading message.
export async function showEarlyHero() {
  if (!document.querySelector('#main') && document.readyState === 'loading') {
    await new Promise(resolve => document.addEventListener('readystatechange', resolve, {once: true}));
  }
  const loading = document.querySelector('#main .initial #loading');
  if (!loading) return;
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested !== 'en' && requested !== 'en-IE') {
    const {createPreferences} = await import('../accessibility/preferences.mjs?v=redesign-20261128');
    let storage;
    try { storage = localStorage; } catch {}
    const preferences = createPreferences(storage, location.search, document.documentElement.dataset.perspective);
    if (preferences.value.language !== 'en') return;
  }
  if (!loading.isConnected || (location.hash && location.hash !== '#play')) return;
  const poster = document.createElement('article');
  poster.className = 'reference-landing sbs-poster';
  poster.setAttribute('aria-labelledby', 'paired-title');
  poster.setAttribute('data-initial-poster', '');
  poster.innerHTML = renderPosterHero(document.documentElement.dataset.perspective);
  const starts = [...poster.querySelectorAll('.poster-first-step,.poster-other-start')];
  for (const start of starts) {
    start.disabled = true;
    start.setAttribute('aria-busy', 'true');
    start.setAttribute('aria-describedby', start.matches('.poster-first-step')?'hero-start-role loading':'loading');
  }
  loading.parentElement.replaceWith(poster, loading);
  // The normal renderer retains this exact hero and removes its early-paint
  // marker only after event handlers exist. Keep the first action unavailable
  // until that handover; its text and dimensions remain stable throughout.
  const readiness = new MutationObserver(() => {
    if (!poster.isConnected) { readiness.disconnect(); return; }
    if (poster.hasAttribute('data-initial-poster')) return;
    for (const start of starts) {
      start.disabled = false;
      start.removeAttribute('aria-busy');
      if(start.matches('.poster-first-step'))start.setAttribute('aria-describedby', 'hero-start-role');
      else start.removeAttribute('aria-describedby');
    }
    readiness.disconnect();
  });
  readiness.observe(poster.parentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['data-initial-poster']});
  syncLandingReveal(poster.parentElement);
}
