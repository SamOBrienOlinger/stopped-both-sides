import {encounters,references,stageCount} from '../encounters/catalog.mjs?v=site-repairs-20261125';
import {characters} from '../encounters/characters.mjs?v=redesign-20261128';
import {languages} from '../locales/languages.mjs';
import {escapeHTML as esc} from '../locales/html.mjs';
import {firstTimeGuide,learningAbout,prototypeInput,researchAbout,partnershipEvidence} from './about.mjs?v=partnership-contact-20261205';

const routes=[
 ['#pathways','Choose a learning pathway','Follow a short sequence of situations.'],
 ['#terms','Find a term','Plain-language explanations in context.']
];
const aboutSections=[
 ['purpose','game-title','Purpose'],
 ['learning','learning-heading','Learning'],
 ['collaboration','partnership-heading','Collaboration'],
 ['research','about-resource-heading','Research'],
 ['creator','about-creator-heading','Creator'],
 ['privacy','about-review-heading','Review & privacy']
];
export function aboutSectionId(hash){
 if(hash==='about/workshop')return 'about-workshop-summary';
 return aboutSections.find(([slug])=>hash==='about/'+slug)?.[1]||null;
}
export function revealAboutTarget(target){
 for(let panel=target?.closest?.('details');panel;panel=panel.parentElement?.closest?.('details'))panel.open=true;
}
function aboutNavigation(active){
 if(active==='about/workshop')active='about/research';
 return `<nav class="about-section-nav" aria-labelledby="about-navigation-label"><p id="about-navigation-label">On this page</p><div class="about-section-links">${aboutSections.map(([slug,,label])=>`<a href="#about/${slug}"${active==='about/'+slug?' aria-current="location"':''}>${esc(label)}</a>`).join('')}</div></nav>`;
}
const resources=[
 ['FACILITATOR-GUIDE.md','Facilitator guide','A practical session plan, discussion prompts and a learner worksheet.'],
 ['EVALUATION-PROTOCOL.md','Evaluation protocol','Separate usability, understanding, transfer and retention in a proposed pilot.'],
 ['SPECIALIST-REVIEW.md','Specialist review brief','A focused way to review legal content, representation, language and accessibility.'],
 ['DESIGN-CASE-STUDY.md','Design case study','The design problem, implemented changes and evidence still needed.']
];

function catalogue(){
 const counts=[
  [Object.keys(encounters).length,'Shared situations'],
  [stageCount,'Authored stages'],
  [characters.public.length+characters.garda.length,'Selectable characters'],
  [languages.length,'Language settings']
 ];
 return `<dl class="about-catalogue" aria-label="Current catalogue">${counts.map(([count,label])=>`<div><dt>${label}</dt><dd>${count}</dd></div>`).join('')}</dl>`;
}

function resourceShelf(){
 return `<section class="about-resource-section" aria-labelledby="about-resource-heading">
  <div class="about-section-heading"><h2 id="about-resource-heading">Research and supporting resources</h2><p>Working documents for a proposed pilot and independent review. This prototype has not yet been evaluated with participants.</p></div>
  <a class="about-research-link" href="#research"><strong>Explore the evidence</strong></a>
  ${researchAbout()}
  ${partnershipEvidence()}
  <details class="about-materials-disclosure"><summary>Practical documents</summary><div class="about-resource-grid">${resources.map(([file,title,description])=>`<a class="about-resource-card" href="${esc(new URL('../docs/redesign-v2/'+file,import.meta.url).href)}" download="Stopped-Both-Sides-${file}"><h3>${title}</h3><p>${description}</p><span class="about-resource-action">Download</span><span class="about-resource-format" lang="en-IE" dir="ltr" data-no-translate>English · Markdown</span></a>`).join('')}</div></details>
 </section>`;
}

const gardaSourceLinks=(ids,evidenceHref)=>`<details class="source-details"><summary>Evidence behind this explanation</summary><ul>${ids.map(id=>{
 const source=references['garda:'+id];
 return `<li><a href="${esc(evidenceHref(id))}">${esc(source.short)}</a><span class="citation-context">${esc(source.kind)} · ${esc(source.place)}</span></li>`;
}).join('')}</ul></details>`;

function learningCompanion(evidenceHref){
 return `<details class="about-learning-companion"><summary>A learning companion</summary><div class="about-garda-guidance">
  <p>This independent prototype is for reflection between encounters. It cannot assess live incidents, provide operational authorisation or certify that a Garda’s decisions are free from bias.</p>
  <p>The Irish examples include section 23 of the Misuse of Drugs Act and the distinction between voluntary enquiries and specific legal demands. Other powers, case law, urgent threats, custody and search procedures need their own current professional guidance.</p>
  <section><h3>Use it in a short learning discussion</h3><ol class="discussion-steps"><li><strong>Explore one situation.</strong> Say which facts matter before looking at the feedback.</li><li><strong>Compare the reasoning.</strong> Discuss the grounds, alternative explanations, identity cues and the person’s experience.</li><li><strong>Return later.</strong> Revisit the situation and consider one practical question for briefing or supervision.</li></ol></section>
  <p>Facilitation guidance and the Garda Decision Making Model are covered in the workshop.</p><a class="text-button" href="#about/workshop">Open the optional workshop</a>${gardaSourceLinks(['miller','wouters','merla','model','ethics'],evidenceHref)}
 </div></details>`;
}

// One About page for both entrypoints. Only navigation and local learning
// records depend on the perspective through which it was opened.
function aboutOpening(){
 const logo=new URL('../assets/brand/profiles-hexagon.webp?v=all-logos-transparent-20261127',import.meta.url).href;
 return `<header class="about-opening" aria-label="About Stopped: Both Sides">
  <div class="home-intro clear-intro brand-intro"><img class="brand-profiles" src="${esc(logo)}" width="512" height="512" alt=""></div>
  <div class="about-heading-block"><h1 id="game-title" class="eyebrow">ABOUT THE PROJECT</h1><p class="about-tagline">Engage in the roleplay, explore your options, examine decisions, experience the difference.</p></div>
  <div class="info-block landing-overview about-overview"><p>An independent educational prototype exploring human and civil rights and police powers through fictional encounters in Ireland.</p><p>For the public, Gardaí and facilitated groups, the ambition is a shared national learning resource shaped by community experience and independent expertise.</p></div>
 </header>`;
}

export function renderAboutRedesign({siteRole='public',resume='',returnToSession='',activeSection='about',evidenceHref=id=>siteRole==='garda'?'#evidence/'+id:'./garda/#evidence/'+id}={}){
 const using=`${resume}${returnToSession}
   <nav class="about-entry-routes" aria-label="Explore the resource">${routes.map(([href,title,description])=>`<a href="${href}"><h3>${title}</h3><p>${description}</p></a>`).join('')}</nav>
   ${learningCompanion(evidenceHref)}`;
 return `<div class="content-page about-redesign">
  <section class="about-purpose" aria-labelledby="game-title">
  ${aboutOpening()}
  <div class="about-purpose-actions">
   <div class="action-group"><a class="primary" href="#play">Explore the resource</a><a class="primary secondary" href="#about/collaboration">Collaboration &amp; funding</a></div>
  </div>
  <div class="about-first-guide">${firstTimeGuide()}</div>
  ${aboutNavigation(activeSection)}
  ${catalogue()}<p class="about-catalogue-note">Each playthrough follows one route. Language settings await independent review.</p>
  </section>
  ${learningAbout(using)}
  ${prototypeInput()}
  ${resourceShelf()}
  <section class="about-creator" aria-labelledby="about-creator-heading"><div><h2 id="about-creator-heading">About the creator</h2><p>Stopped: Both Sides was created by Sam O’Brien-Olinger of Social Fabric Software.</p><p>His work combines software development and social research, drawing on experience in policing research, public policy and community development.</p>
  <p class="contribution-link"><a href="https://samobrienolinger.github.io/SamOBrienOlinger/" target="_blank" rel="noopener noreferrer">Visit Social Fabric Software</a></p>
  </div></section>
  <details class="info-block privacy-disclosure"><summary><h2 id="about-review-heading">Review status and privacy</h2></summary><p>This is general educational information, not legal advice. The prototype has not been signed off by a practising solicitor. Laws, guidance and procedures can change.</p><p>It is not official Garda training. Legal, operational and community review remain outstanding.</p><p>The resource has no account form, analytics or complaint collection. Fictional choices, scores and a resume point are saved in this browser. The resource-site link carries this learning record to the companion site in the link. You can review or clear local records under Scores &amp; progress. Separate browsers do not automatically sync. Hosting providers may keep standard access logs; external sources have their own privacy arrangements.</p><a class="text-button" data-privacy-link href="${esc(new URL('../privacy.html?perspective='+siteRole,import.meta.url).href)}">Privacy &amp; local storage</a></details>

 </div>`;
}
