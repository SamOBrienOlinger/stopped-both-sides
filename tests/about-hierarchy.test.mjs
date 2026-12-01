import test from 'node:test';
import assert from 'node:assert/strict';
import {aboutSectionId,renderAboutRedesign} from '../learning/about-redesign.mjs';
import {redesignCopy,redesignLanguages} from '../locales/redesign-copy.mjs';
import {loadLanguage,translateText} from '../locales/active-language.mjs';
const order=['class="about-opening"','class="about-purpose-actions"','class="about-section-nav"','class="about-current"','class="learning-section"','class="about-partnership"','class="about-using"','class="about-resource-section"','class="about-creator"','class="info-block privacy-disclosure"'];
for(const role of ['public','garda'])test(role+' About follows the agreed hierarchy and leaves funding visible',()=>{
 const html=renderAboutRedesign({siteRole:role,activeSection:'about/collaboration'});
 let previous=-1;
 for(const marker of order){
  const at=html.indexOf(marker);
  assert.ok(at>previous,marker+' in the correct order');previous=at;
 }
 assert.match(html,/href="#play">Explore the resource/);
 assert.match(html,/href="#about\/collaboration">Work with us/);
 assert.match(html,/href="#about\/collaboration" aria-current="location"/);
 const visible=html.slice(html.indexOf('class="about-partnership"'),html.indexOf('class="info-block input-disclosure"'));
 assert.match(visible,/Collaboration &amp; funding/);
 assert.match(visible,/leading or jointly developing funding applications/);
 assert.equal((visible.match(/<article>/g)||[]).length,4);
 assert.equal((visible.match(/<li>/g)||[]).length,8);
 assert.match(visible,/not secured funding, confirmed partnerships or completed outcomes/);
 assert.match(html,/id="partnership-funding"/);
 assert.match(html,/https:\/\/samobrienolinger.github.io\/SamOBrienOlinger\/#contact/);
});
test('About deep routes use only the four known section targets',()=>{
 assert.equal(aboutSectionId('about/purpose'),'game-title');
 assert.equal(aboutSectionId('about/learning'),'learning-heading');
 assert.equal(aboutSectionId('about/collaboration'),'partnership-heading');
 assert.equal(aboutSectionId('about/creator'),'about-creator-heading');
 assert.equal(aboutSectionId('about'),null);
 assert.equal(aboutSectionId('about/__proto__'),null);
});
const keys=["Purpose and potential","Educational approach","Collaboration & funding","On this page","Work with us","The resource today","Using the resource","Research and supporting materials","Information, review status and privacy","Community participation","Shape scenarios, identify learning needs and ensure diverse lived experiences inform development.","Specialist collaboration","Contribute legal, professional, educational, linguistic and accessibility expertise.","Research partnerships","Develop pilot programmes and independently evaluate educational outcomes.","Funding and development","Explore grant opportunities, institutional partnerships and sustainable development.","What funding could support","We welcome eligible organisations interested in leading or jointly developing funding applications for an agreed project or pilot.","Co-designed scenarios and supported community participation","Independent legal review of rights information and explanations","Structured educational and facilitator materials","Accessible design and independently reviewed translations","Software development and improved user experience","Pilot sessions with communities and practitioners","Independent evaluation of learning outcomes and limitations","Ongoing maintenance and review of content","These are proposed activities, not secured funding, confirmed partnerships or completed outcomes. Eligibility, scope, governance and costs would be agreed with partners.","Help shape what comes next.","Stopped: Both Sides is a working prototype and a foundation for something more ambitious.","Its potential lies in bringing together community experience, specialist knowledge, research and creative digital development to make human and civil rights more accessible and support fair, informed encounters between Gardaí and members of the public.","We welcome opportunities to work with community organisations, charities, educational institutions, researchers, legal specialists, public bodies and funding partners.","Through collaboration, we can determine what this resource needs to become, who it can best serve and how its impact can be meaningfully evaluated.","Partnership details and funding pathways","The ambition is to develop this prototype into a shared national learning resource, shaped by community experience and independent expertise.","Software developer and social researcher with experience in policing research, public policy and community development."];
for(const language of redesignLanguages)test(language+' has the new About section, navigation and partnership copy',async()=>{
 await loadLanguage(language);
 for(const key of keys){
  assert.ok(redesignCopy(key,language),key);
  assert.equal(translateText(key,language),redesignCopy(key,language),key);
 }
});
