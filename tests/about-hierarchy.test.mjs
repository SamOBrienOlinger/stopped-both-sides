import test from 'node:test';
import assert from 'node:assert/strict';
import {aboutSectionId,renderAboutRedesign} from '../learning/about-redesign.mjs';
import {redesignLanguages} from '../locales/redesign-copy.mjs';
import {loadLanguage,translateText} from '../locales/active-language.mjs';

const sections=['about-opening','learning-section','about-partnership','about-resource-section','about-creator','privacy-disclosure'];
const fundingURLs=[
 'https://www.researchireland.ie/funding/new-foundations/',
 'https://www.gov.ie/en/department-of-justice-home-affairs-and-migration/campaigns/ireland-against-racism-fund/',
 'https://rethinkireland.ie/our-funds/',
 'https://www.communityfoundation.ie/apply-for-funding/'
];

for(const role of ['public','garda'])test(role+' About consolidates development opportunities and preserves unique supporting material',()=>{
 const html=renderAboutRedesign({siteRole:role,activeSection:'about/collaboration'});
 let previous=-1;
 for(const name of sections){
  const at=html.search(new RegExp('class="[^"]*\\b'+name+'\\b'));
  assert.ok(at>previous,name+' in the correct order');previous=at;
 }
 assert.match(html,/href="#play">Explore the resource/);
 assert.match(html,/href="#about\/collaboration">Work with us/);
 assert.match(html,/href="#about\/collaboration" aria-current="location"/);
 const invitation=html.slice(html.indexOf('class="about-partnership"'),html.indexOf('class="about-partnership-disclosures"'));
 assert.match(invitation,/leading or jointly developing funding applications/);
 assert.equal((invitation.match(/<article>/g)||[]).length,4);
 assert.match(invitation,/no secured funding, confirmed partners or completed outcomes/);
 for(const label of ['Community participation','Specialist review','Research and evaluation','Funding and development'])assert.ok(invitation.includes(label),label);
 // Removed repetitions must be absent from the document, rather than moved
 // into a closed panel or hidden by presentation rules.
 for(const retired of ['about-funding-deliverables','contribution-status','How input could help','What funding could support','In the resource','class="about-using"'])assert.ok(!html.includes(retired),retired);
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
 assert.match(html,/https:\/\/samobrienolinger.github.io\/SamOBrienOlinger\/#contact/);
 if(role==='garda'){
  assert.match(html,/cannot assess live incidents/);
  assert.match(html,/should not be used as a staff appraisal/);
 }
});

test('About deep routes preserve the established targets and add research and review routes',()=>{
 for(const [slug,id] of [['purpose','game-title'],['learning','learning-heading'],['collaboration','partnership-heading'],['research','about-resource-heading'],['creator','about-creator-heading'],['privacy','about-review-heading']])assert.equal(aboutSectionId('about/'+slug),id);
 assert.equal(aboutSectionId('about'),null);
 assert.equal(aboutSectionId('about/__proto__'),null);
 assert.equal(aboutSectionId('about/unknown'),null);
});

const keys=['About Stopped: Both Sides','Learning through choices','Collaboration & funding','Research and supporting resources','About the creator','Review status and privacy','Community participation','Specialist review','Research and evaluation','Funding and development','Potential funding pathways','Potential partner organisations','Pilot and governance details','Methodology, outcomes and evaluation'];
for(const language of redesignLanguages)test(language+' translates the consolidated About headings and disclosures',async()=>{
 await loadLanguage(language);
 for(const key of keys)assert.notEqual(translateText(key,language),key,key);
});
