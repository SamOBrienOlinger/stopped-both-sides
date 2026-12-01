import {encounters,references,stageCount} from '../encounters/catalog.mjs?v=site-repairs-20261125';
import {characters} from '../encounters/characters.mjs?v=redesign-20261128';
import {languages} from '../locales/languages.mjs';
import {escapeHTML as esc} from '../locales/html.mjs';
import {firstTimeGuide,learningAbout,prototypeInput} from './about.mjs?v=mobile-grounded-20261127';

// This destination and its email link were verified in the creator's public
// portfolio. Opening it is an invitation; the website sends no enquiry itself.
export const collaborationContact='https://samobrienolinger.github.io/SamOBrienOlinger/#contact';

const routes=[
 ['#pathways','Choose a learning pathway','Start with a question and follow a short sequence of existing situations.'],
 ['#research','Explore the research','Examine the evidence, its limits and how it informs the learning.'],
 ['#terms','Find a term','Read a plain-language explanation without losing sight of the situation.']
];
const opportunities=[
 ['Community participation','Shape scenarios, identify learning needs and ensure diverse lived experiences inform development.'],
 ['Specialist collaboration','Contribute legal, professional, educational, linguistic and accessibility expertise.'],
 ['Research partnerships','Develop pilot programmes and independently evaluate educational outcomes.'],
 ['Funding and development','Explore grant opportunities, institutional partnerships and sustainable development.']
];
const fundingDeliverables=[
 'Co-designed scenarios and supported community participation',
 'Independent legal review of rights information and explanations',
 'Structured educational and facilitator materials',
 'Accessible design and independently reviewed translations',
 'Software development and improved user experience',
 'Pilot sessions with communities and practitioners',
 'Independent evaluation of learning outcomes and limitations',
 'Ongoing maintenance and review of content'
];
const aboutSections=[
 ['purpose','game-title','Purpose and potential'],
 ['learning','learning-heading','Educational approach'],
 ['collaboration','partnership-heading','Collaboration & funding'],
 ['creator','about-creator-heading','About the creator']
];
export function aboutSectionId(hash){
 return aboutSections.find(([slug])=>hash==='about/'+slug)?.[1]||null;
}
function aboutNavigation(active){
 return `<nav class="about-section-nav" aria-label="On this page">${aboutSections.map(([slug,,label])=>`<a href="#about/${slug}"${active==='about/'+slug?' aria-current="location"':''}>${esc(label)}</a>`).join('')}</nav>`;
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

function partnership(siteRole){
 // Preserve the existing proposal, references, funding caveats and contributor
 // status. The concise invitation gets a real contact destination.
 const existing=prototypeInput(siteRole).replace('https://samobrienolinger.github.io/SamOBrienOlinger/#top',collaborationContact);
 const disclosureAt=existing.indexOf('<details ');
 const overview=disclosureAt<0?existing:existing.slice(0,disclosureAt);
 const detail=disclosureAt<0?'':existing.slice(disclosureAt);
 return `<section class="about-partnership" aria-labelledby="partnership-heading">${overview}
  <div class="about-contribution-options">${opportunities.map(([title,description],i)=>`<article><span class="about-option-number" aria-hidden="true">0${i+1}</span><h3>${title}</h3><p>${description}</p></article>`).join('')}</div>
  <section class="about-funding" aria-labelledby="about-funding-heading">
   <h3 id="about-funding-heading">What funding could support</h3>
   <p>We welcome eligible organisations interested in leading or jointly developing funding applications for an agreed project or pilot.</p>
   <ul class="about-funding-deliverables">${fundingDeliverables.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>
   <p class="funding-caveat">These are proposed activities, not secured funding, confirmed partnerships or completed outcomes. Eligibility, scope, governance and costs would be agreed with partners.</p>
  </section>
  ${detail}
 </section>`;
}

function resourceShelf(){
 return `<section class="about-resource-section" aria-labelledby="about-resource-heading">
  <div class="about-section-heading"><p class="eyebrow">PRACTICAL MATERIALS</p><h2 id="about-resource-heading">Research and supporting materials</h2><p>These working documents support a proposed pilot and independent review. They do not report completed participant research.</p></div>
  <a class="about-research-link" href="#research"><strong>Explore the research</strong><span>Examine the evidence, its limits and how it informs the learning.</span></a>
  <div class="about-resource-grid">${resources.map(([file,title,description])=>`<a class="about-resource-card" href="${esc(new URL('../docs/redesign-v2/'+file,import.meta.url).href)}" download="Stopped-Both-Sides-${file}"><h3>${title}</h3><p>${description}</p><span class="about-resource-action">Download</span><span class="about-resource-format" lang="en-IE" dir="ltr" data-no-translate>English · Markdown</span></a>`).join('')}</div>
 </section>`;
}

const gardaSourceLinks=ids=>`<details class="source-details"><summary>Evidence behind this explanation</summary><ul>${ids.map(id=>{
 const source=references['garda:'+id];
 return `<li><a href="#evidence/${id}">${esc(source.short)}</a><span class="citation-context">${esc(source.kind)} · ${esc(source.place)}</span></li>`;
}).join('')}</ul></details>`;

function gardaCompanion(){
 return `<details class="about-learning-companion"><summary>A learning companion</summary><div class="about-garda-guidance">
  <p>This independent prototype is for reflection between encounters. It cannot assess live incidents, provide operational authorisation or certify that a Garda’s decisions are free from bias.</p>
  <p>The Irish examples include section 23 of the Misuse of Drugs Act and the distinction between voluntary enquiries and specific legal demands. Other powers, case law, urgent threats, custody and search procedures need their own current professional guidance.</p>
  <p>It is not official Garda training. Legal, operational and community review remain outstanding.</p>
  <section><h2>Use it in a short learning discussion</h2><ol class="discussion-steps"><li><strong>Explore one situation.</strong> Say which facts matter before looking at the feedback.</li><li><strong>Compare the reasoning.</strong> Discuss the grounds, alternative explanations, identity cues and the person’s experience.</li><li><strong>Return later.</strong> Revisit the situation and consider one practical question for briefing or supervision.</li></ol><p>Facilitators should use fictional or appropriately anonymised examples and make room for disagreement supported by law and evidence. The activity should not be used as a staff appraisal.</p>${gardaSourceLinks(['miller','wouters','merla'])}</section>
  <section><h2>Connected to the Garda Decision Making Model</h2><p>The learning prompts support gathering and checking information, assessing risk, considering the operational environment and legal powers, comparing options, and reviewing action. Human rights and ethics run through the decision.</p><p>This is an educational interpretation of the public framework. Members should use the current official model, policy and training in their work.</p>${gardaSourceLinks(['model','ethics'])}</section>
 </div></details>`;
}

export function renderAboutRedesign({siteRole='public',opening='',resume='',returnToSession='',activeSection='about'}={}){
 const isGarda=siteRole==='garda';
 const header=opening||`<header class="about-opening"><p class="eyebrow">ABOUT THE PROJECT</p><h1 id="game-title">Stopped: Both Sides</h1><p class="about-tagline">An interactive learning resource for the public and Gardaí.</p><p>Explore fictional situations involving members of the public and Gardaí. Choose a response, then reflect on the human and civil rights, police powers and responsibilities involved.</p></header>`;
 return `<div class="content-page about-redesign">
  ${header}
  <div class="about-purpose-actions">
   <p>The ambition is to develop this prototype into a shared national learning resource, shaped by community experience and independent expertise.</p>
   <div class="action-group"><a class="primary" href="#play">Explore the resource</a><a class="primary secondary" href="#about/collaboration">Work with us</a></div>
  </div>
  ${aboutNavigation(activeSection)}
  <section class="about-current" aria-labelledby="about-current-heading"><div class="about-current-copy"><h2 id="about-current-heading">The resource today</h2><p>Research-informed educational prototype</p></div>${catalogue()}<p class="about-catalogue-note">A playthrough follows one route through a situation. Language settings are learning aids awaiting independent review.</p></section>
  ${learningAbout()}
  ${partnership(siteRole)}
  <section class="about-using" aria-labelledby="about-using-heading">
   <div class="about-section-heading"><h2 id="about-using-heading">Using the resource</h2></div>
   ${resume}${returnToSession}
   <div class="about-first-guide">${firstTimeGuide()}</div>
   <nav class="about-entry-routes" aria-label="Explore the resource">${routes.filter(([href])=>href!=='#research').map(([href,title,description])=>`<a href="${href}"><h3>${title}</h3><p>${description}</p></a>`).join('')}</nav>
   ${isGarda?'<p>The aim is to improve the quality of reasoning. There are no points for searches, arrests or avoiding every intervention, and no personal bias score. A scenario can have more than one reasonable next step.</p>':''}
   ${isGarda?gardaCompanion():''}
  </section>
  ${resourceShelf()}
  <section class="about-creator" aria-labelledby="about-creator-heading"><div><h2 id="about-creator-heading">About the creator</h2><p>Created by Sam O’Brien-Olinger / Sam Tim Solutions.</p><p>Software developer and social researcher with experience in policing research, public policy and community development.</p></div><a class="primary secondary" href="${collaborationContact}" target="_blank" rel="noopener noreferrer">Discuss partnership or funding</a></section>
  <p class="contribution-link">For more information go to <a href="https://samobrienolinger.github.io/SamOBrienOlinger/" target="_blank" rel="noopener noreferrer"><strong>Sam Tim Solutions</strong></a></p>
  <details class="info-block privacy-disclosure"><summary>Information, review status and privacy</summary><p>This is general educational information, not legal advice. The prototype has not been signed off by a practising solicitor. Laws, guidance and procedures can change.</p><p>The resource has no account form, analytics or complaint collection. Fictional choices, scores and a resume point are saved in this browser. The resource-site link carries this learning record to the companion site in the link. You can review or clear local records under Scores &amp; progress. Separate browsers do not automatically sync. Hosting providers may keep standard access logs; external sources have their own privacy arrangements.</p><a class="text-button" data-privacy-link href="${esc(new URL('../privacy.html?perspective='+siteRole,import.meta.url).href)}">Privacy &amp; local storage</a></details>

 </div>`;
}
