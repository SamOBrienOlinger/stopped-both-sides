import test from 'node:test';
import assert from 'node:assert/strict';
import {aboutSectionId,renderAboutRedesign,revealAboutTarget} from '../learning/about-redesign.mjs';
import {redesignCopy,redesignLanguages} from '../locales/redesign-copy.mjs';
import {loadLanguage,translateText} from '../locales/active-language.mjs';

const sections=['about-opening','learning-section','about-partnership','about-resource-section','about-creator','privacy-disclosure'];
const fundingURLs=[
 'https://www.researchireland.ie/funding/new-foundations/',
 'https://www.gov.ie/en/department-of-justice-home-affairs-and-migration/campaigns/ireland-against-racism-fund/',
 'https://rethinkireland.ie/our-funds/',
 'https://www.communityfoundation.ie/apply-for-funding/'
];
const creatorBio=[
 'Stopped: Both Sides was created by Sam O’Brien-Olinger of Social Fabric Software.',
 'His work combines software development and social research, drawing on experience in policing research, public policy and community development.'
];

for(const role of ['public','garda'])test(role+' About consolidates development opportunities and preserves unique supporting material',()=>{
 const html=renderAboutRedesign({siteRole:role,activeSection:'about/collaboration'});
 let previous=-1;
 for(const name of sections){
  const at=html.search(new RegExp('class="[^"]*\\b'+name+'\\b'));
  assert.ok(at>previous,name+' in the correct order');previous=at;
 }
 assert.match(html,/<h1 id="game-title" class="eyebrow">ABOUT THE PROJECT<\/h1>/);
 assert.ok(html.includes('<p class="about-tagline">Engage in the roleplay, explore your options, examine decisions, experience the difference.</p>'));
 assert.doesNotMatch(html,/Reasoning matters: no points for searches/);
 assert.equal((html.match(/class="about-learning-companion"/g)||[]).length,1);
 assert.match(html,/href="#play">Explore the resource/);
 assert.match(html,/<div class="learning-intro"><h2 id="learning-heading">Learning through choices<\/h2><p>Make a choice, read the explanation and reconsider your response\. Compare perspectives while recognising their different powers and responsibilities\.<\/p><\/div>/);
 assert.equal((html.match(/class="learning-goal learning-goal--/g)||[]).length,4);
 assert.doesNotMatch(html,/class="learning-context"|class="learning-safeguards"/,'full learning safeguards belong in the in-game help disclosure');
 assert.doesNotMatch(html,/Considering both sides does not imply equal powers, equal responsibility or equal blame\./);
 assert.match(html,/href="#about\/collaboration">Collaboration &(?:amp;)? funding<\/a>/);
 assert.match(html,/href="#about\/collaboration" aria-current="location"/);
 const navigation=html.match(/<nav class="about-section-nav"[\s\S]*?<\/nav>/)?.[0];
 assert.ok(navigation,'section navigation is present');
 const guide=html.match(/<div class="about-first-guide">[\s\S]*?<\/section>\s*<\/div>/)?.[0];
 assert.ok(guide,'the first-time guide is present');
 assert.equal((html.match(/class="about-first-guide"/g)||[]).length,1,'the guide is moved, not copied');
 assert.match(guide,/<h2 id="first-time-guide-heading">First-time user guide<\/h2>/);
 assert.ok(html.indexOf(guide)<html.indexOf('class="learning-section"'),'the guide belongs to the opening section');
 assert.ok(html.slice(html.indexOf(guide)+guide.length).trimStart().startsWith('<nav class="about-section-nav"'),'the guide immediately precedes the section navigation');
 assert.match(navigation,/<p id="about-navigation-label"[^>]*>On this page<\/p>/);
 assert.ok(html.indexOf(navigation)<html.indexOf('class="about-catalogue"'),'section shortcuts precede the catalogue');
 for(const [slug,label] of [['purpose','Purpose'],['learning','Learning'],['collaboration','Collaboration'],['research','Research'],['creator','Creator'],['privacy','Review &amp; privacy']]){
  assert.match(navigation,new RegExp('href="#about/'+slug+'"[^>]*>'+label+'<'));
 }
 const invitation=html.slice(html.indexOf('class="about-partnership"'),html.indexOf('class="about-partnership-disclosures"'));
 assert.match(invitation,/Community organisations, researchers, specialists and eligible institutions are welcome to independently review and support further development of this resource\./);
 assert.ok(invitation.indexOf('class="about-collaboration-action"')<invitation.indexOf('class="about-contribution-options"'),'contact invitation precedes the development cards');
 assert.equal((html.match(/id="partnership-contact-toggle"/g)||[]).length,1,'contact disclosure appears once');
 assert.match(invitation,/href="mailto:samobrienolinger@gmail\.com"/);
 assert.match(invitation,/href="https:\/\/www\.linkedin\.com\/in\/sam-o-brien-olinger-b658283a\/"/);
 assert.match(invitation,/leading or jointly developing funding applications/);
 assert.equal((invitation.match(/<article>/g)||[]).length,4);
 assert.match(invitation,/no secured funding, confirmed partners or completed outcomes/);
 for(const label of ['Community participation','Specialist review','Research and evaluation','Funding and development'])assert.ok(invitation.includes(label),label);
 // Removed repetitions must be absent from the document, rather than moved
 // into a closed panel or hidden by presentation rules.
 for(const retired of ['about-funding-deliverables','contribution-status','How input could help','What funding could support','In the resource','class="about-using"','Stopped: Both Sides is a working prototype and a foundation for something more ambitious.','By bringing together community experience, specialist expertise, research and creative digital development','We welcome contributors, research partners, community organisations and eligible institutions interested in developing projects','The following work is proposed, not commissioned or completed. Scope, costs and responsibilities would be agreed with partners.','participant research remains outstanding'])assert.ok(!html.includes(retired),retired);
 assert.match(html,/This work has not been commissioned\./);
 assert.match(html,/Working documents for a proposed pilot and independent review\. This prototype has not yet been evaluated with participants\./);
 assert.match(html,/href="#research"><strong>Explore the evidence<\/strong>/);
 assert.doesNotMatch(html,/Open the research library/);
 for(const label of ['Potential funding pathways','Potential partner organisations','Pilot and governance details'])assert.ok(html.includes(label),label);
 for(const url of fundingURLs)assert.ok(html.includes('href="'+url+'"'),url);
 for(const phrase of ['Traveller and Roma','disability and communication','immigration and border','ethics, safeguarding and data protection','without requiring disclosure of personal encounters','not confirmed funding, current open calls or endorsements'])assert.ok(html.includes(phrase),phrase);
 assert.equal((html.match(/class="learning-reference-entry"/g)||[]).length,8);
 assert.equal((html.match(/class="learning-reference-links"/g)||[]).length,8);
 assert.match(html,/Mazerolle et al\. \(2013\)/);
 assert.match(html,/Chan, Bradford &amp; Stott \(2023\)/);
 assert.match(html,/Read the PABI report \(PDF\)/);
 assert.match(html,/it does not evaluate this resource/);
 assert.match(html,/saved in this browser/);
 assert.match(html,/Hosting providers may keep standard access logs/);
 assert.match(html,/has not been signed off by a practising solicitor/);
 assert.doesNotMatch(invitation,/href="https:\/\/samobrienolinger.github.io\/SamOBrienOlinger\/#contact"/);
 const creator=html.match(/<section class="about-creator"[\s\S]*?<\/section>/)?.[0];
 assert.ok(creator,'the creator biography remains available');
 for(const paragraph of creatorBio)assert.ok(creator.includes('<p>'+paragraph+'</p>'),paragraph);
 assert.equal((creator.match(/<p\b/g)||[]).length,3,'two biography paragraphs and one website link');
 assert.match(html,/href="https:\/\/samobrienolinger.github.io\/SamOBrienOlinger\/" target="_blank" rel="noopener noreferrer">Visit Social Fabric Software<\/a>/);
 {
  assert.match(html,/cannot assess live incidents/);
  const companion=html.match(/<details class="about-learning-companion">([\s\S]*?)<\/div><\/details>/)?.[1];
  assert.ok(companion);
  assert.equal((companion.match(/<li><strong>/g)||[]).length,3,'retain the three short Garda discussion steps');
  assert.match(companion,/href="#about\/workshop">Open the optional workshop<\/a>/);
  assert.doesNotMatch(companion,/fictional or appropriately anonymised examples|staff appraisal|The learning prompts support gathering/);
  assert.equal((companion.match(/class="source-details"/g)||[]).length,1,'group all companion citations behind one disclosure');
  assert.match(companion,/<\/ol><\/section>\s*<p>Facilitation guidance/,'no stray content between discussion steps and workshop pointer');
  for(const id of ['miller','wouters','merla','model','ethics'])assert.ok(companion.includes('href="'+(role==='garda'?'':'./garda/')+'#evidence/'+id+'"'),id);
 }
 assert.equal((html.match(/Use fictional or appropriately anonymised examples/g)||[]).length,1,'keep the full facilitation guidance once');
 assert.equal((html.match(/should not be used as a staff appraisal/g)||[]).length,1);
 assert.match(html,/<summary id="about-workshop-summary">/);
 assert.match(html,/gathering and checking information, assessing risk, considering the operational environment and legal powers, comparing options, justifying choices and reviewing action with human rights and ethics/);
 assert.match(html,/This educational interpretation does not imply official approval\./);
 assert.equal((html.match(/Members should use the current official model, policy and training in their work\./g)||[]).length,1);
});

test('About deep routes preserve the established targets and add research and review routes',()=>{
 for(const [slug,id] of [['purpose','game-title'],['learning','learning-heading'],['collaboration','partnership-heading'],['research','about-resource-heading'],['creator','about-creator-heading'],['privacy','about-review-heading']])assert.equal(aboutSectionId('about/'+slug),id);
 assert.equal(aboutSectionId('about/workshop'),'about-workshop-summary');
 const html=renderAboutRedesign({activeSection:'about/workshop'}),navigation=html.match(/<nav class="about-section-nav"[\s\S]*?<\/nav>/)[0];
 assert.equal((navigation.match(/<a /g)||[]).length,6,'the nested workshop route is not an extra top-level section');
 assert.match(navigation,/href="#about\/research" aria-current="location"/);
 assert.equal(aboutSectionId('about'),null);
 assert.equal(aboutSectionId('about/__proto__'),null);
 assert.equal(aboutSectionId('about/unknown'),null);
});

test('nested About targets reveal every ancestor without closing unrelated disclosures',()=>{
 const unrelated={open:true},outer={open:false,parentElement:{closest:()=>null}};
 const workshop={open:false,parentElement:{closest:()=>outer}};
 revealAboutTarget({closest:()=>workshop});
 assert.equal(outer.open,true);
 assert.equal(workshop.open,true);
 assert.equal(unrelated.open,true);
 assert.doesNotThrow(()=>revealAboutTarget(null));
});

const keys=['About Stopped: Both Sides','Learning through choices','Collaboration & funding','Research and supporting resources','About the creator','Review status and privacy','Community participation','Specialist review','Research and evaluation','Funding and development','Potential funding pathways','Potential partner organisations','Pilot and governance details','Methodology, outcomes and evaluation'];
const refinedKeys=['Engage in the roleplay, explore your options, examine decisions, experience the difference.','Purpose','Learning','Collaboration','Research','Creator','Review & privacy','On this page','Community organisations, researchers, specialists and eligible institutions are welcome to independently review and support further development of this resource.','Send me an email','Find me on','Find me on LinkedIn','Working documents for a proposed pilot and independent review. This prototype has not yet been evaluated with participants.','Explore the evidence','Visit Social Fabric Software',...creatorBio];
for(const language of redesignLanguages)test(language+' translates the consolidated About headings and disclosures',async()=>{
 await loadLanguage(language);
 for(const key of keys)assert.notEqual(translateText(key,language),key,key);
 for(const key of refinedKeys){
  assert.ok(redesignCopy(key,language),language+': registered refinement '+key);
  assert.equal(translateText(key,language),redesignCopy(key,language),key);
 }
});
