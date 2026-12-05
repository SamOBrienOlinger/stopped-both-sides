import {redesignCopy} from './redesign-copy.mjs?v=about-three-line-tagline-20261205';
import {privacyNotices} from './privacy-notice.mjs?v=site-repairs-20261125';
import {learningCopy} from './play-copy.mjs?v=about-link-20261128';
import {discriminationLabels} from './discrimination-labels.mjs?v=casting-logos-20261127';
import {discriminationIrish} from './discrimination-ga.mjs?v=site-repairs-20261125';
import {messages} from './messages.mjs?v=site-repairs-20261125';
import {matchMessage,untranslatedNames} from './patterns.mjs';
import {normaliseLanguage} from './languages.mjs';
import {encounters} from '../encounters/catalog.mjs?v=site-repairs-20261125';
import {gaContent,gaPracticeCopy} from './ga-content.mjs?v=site-repairs-20261125';
import {referenceIrish} from './reference-ga.mjs?v=site-repairs-20261125';
import {refinementIrish} from './refinements-ga.mjs?v=human-civil-rights-20261122';
import {escapeHTML} from './html.mjs';
export {escapeHTML};
const decode=value=>value.replace(/&(amp|lt|gt|quot|apos|#39);/g,(_,s)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'"}[s]));
const dictionary=new Map();
for(const e of Object.values(encounters)){
 if(!gaContent[e.id])continue;
 const ga=gaContent[e.id];dictionary.set(e.title,ga.title);dictionary.set(e.description,ga.description);
 for(const node of Object.values(e.nodes)){
  const translated=ga.nodes[node.id];dictionary.set(node.title,translated.title);dictionary.set(node.scene,translated.scene);
  for(const role of ['public','garda']){
   const v=node.views[role],a=translated[role];dictionary.set(v.prompt,a[0]);dictionary.set(v.lesson,a[1]);
   v.choices.forEach((c,i)=>{dictionary.set(c.text,a[2+i*2]);dictionary.set(c.feedback,a[3+i*2]);});
  }
 }
}
const ui={
 'Home':'Baile',
 'Choose this perspective':'Roghnaigh an taobh seo',
 'Compare perspectives':'Cuir na dearcthaí i gcomparáid',
 'Public':'An pobal',
 'LEARN THROUGH EVERYDAY SITUATIONS':'FOGHLAIM TRÍ CHÁSANNA LAETHÚLA',
 'Know your human and civil rights. Understand fair decisions.':'Bíodh do chearta daonna agus sibhialta ar eolas agat. Tuig cinntí córa.',
 'Practise what to say and do in encounters with An Garda Síochána. Learn about human and civil rights, responsibilities and bias by trying the same situation from either side.':'Cleachtaigh cad atá le rá agus le déanamh i dteagmhálacha leis an nGarda Síochána. Foghlaim faoi chearta daonna agus sibhialta, freagrachtaí agus claonadh tríd an gcás céanna a thriail ón dá thaobh.',
 'Which side will you try first?':'Cén taobh a thriailfidh tú ar dtús?',
 'You can switch sides at any stage.':'Is féidir leat taobh a athrú ag aon chéim.',
 'You are stopped. Learn what you can ask and what you may need to do.':'Stoptar thú. Foghlaim cad is féidir leat a iarraidh agus cad a d’fhéadfadh a bheith le déanamh agat.',
 'You make the stop. Check your reasons, assumptions and responsibilities.':'Is tusa a stopann an duine. Seiceáil do chúiseanna, do thoimhdí agus do fhreagrachtaí.',
 'How it works':'Conas a oibríonn sé','Read a situation':'Léigh cás','Choose a response':'Roghnaigh freagra','Learn why it matters':'Foghlaim cén fáth a bhfuil sé tábhachtach',
 'A short, fictional encounter with Gardaí.':'Teagmháil ghearr fhicseanúil le Gardaí.','Try what you would say or do.':'Bain triail as cad a déarfá nó a dhéanfá.','Get an explanation, then try the other side.':'Faigh míniú, ansin bain triail as an taobh eile.',
 'No sign-up. No timer. You can try again.':'Gan chlárú. Gan teorainn ama. Is féidir triail eile a bhaint as.',
 'START EXPLORING':'TOSAIGH AG IMIRT','Try your first situation.':'Bain triail as do chéad chás.',
 'Read what happens, choose a response, then find out why it matters.':'Léigh cad a tharlaíonn, roghnaigh freagra, ansin faigh amach cén fáth a bhfuil sé tábhachtach.',
 'Your character':'Do charachtar','Choose a different character':'Roghnaigh carachtar eile','START HERE':'TOSAIGH ANSEO','Start this situation':'Tosaigh an cás seo',
 'Practise asking why you have been stopped and whether you are free to leave.':'Cleachtaigh fiafraí cén fáth ar stopadh thú agus an bhfuil cead agat imeacht.',
 'Practise separating what you observed from what you assumed.':'Cleachtaigh an rud a chonaic tú a scaradh ón rud a ghlac tú leis.',
 'No timer. You can change character or switch sides as you explore.':'Gan teorainn ama. Is féidir carachtar nó taobh a athrú agus tú ag imirt.',
 'Browse all 14 situations':'Brabhsáil na 14 chás','Choose any situation. Each one can be explored from both perspectives.':'Roghnaigh aon chás. Is féidir gach ceann a imirt ón dá thaobh.','Explore this situation':'Imir an cás seo',
 'YOUR TURN':'DO SHEALSA','Choose what you would say or do. You can try another answer.':'Roghnaigh cad a déarfá nó a dhéanfá. Is féidir freagra eile a thriail.','Next step':'An chéad chéim eile','See what you learned':'Féach ar an méid a d’fhoghlaim tú','Try another answer':'Bain triail as freagra eile',
 'Scores, sources and help':'Scóir, foinsí agus cabhair',
 'One point means the response supports an appropriate resolution. Your human and civil rights never depend on your score.':'Ciallaíonn pointe amháin go dtacaíonn an freagra le réiteach cuí. Ní bhraitheann do chearta daonna agus sibhialta ar do scór riamh.',
 'Your avatar represents your role. The scene keeps its own names and facts.':'Léiríonn d’abhatár do ról. Coinníonn an scéal a ainmneacha agus a fhíricí féin.',
 'Switch sides to compare the same moment. Your active answer decides what happens at the next step.':'Athraigh taobh chun an nóiméad céanna a chur i gcomparáid. Cinneann do fhreagra gníomhach cad a tharlaíonn ag an gcéad chéim eile.',
 'Read the explanation after each choice. Its source links show where the information comes from.':'Léigh an míniú tar éis gach rogha. Léiríonn na naisc fhoinseacha cá as a dtagann an t-eolas.',
 'Choose a perspective and character.':'Roghnaigh do thaobh agus do charachtar.',
 'Pick your character, then a situation. You can change character or switch sides at any stage.':'Roghnaigh do charachtar, ansin cás. Is féidir carachtar nó taobh a athrú ag aon chéim.',
 'Choose your character':'Roghnaigh do charachtar','Change your character':'Athraigh do charachtar','Change character':'Athraigh carachtar',
 'Choose how you appear in the resource. Each situation keeps its own names and facts.':'Roghnaigh do chuma sa chluiche. Coinníonn gach cás a ainmneacha agus a fhíricí féin.',
 'Your stage, answers and scores stay in place.':'Coinnítear do chéim, do fhreagraí agus do scóir.',
 'The other character is chosen at random when you start. Both characters stay with the situation until you change them.':'Roghnaítear an carachtar eile go randamach nuair a thosaíonn tú. Fanann an dá charachtar leis an gcás go dtí go n-athraíonn tú iad.',
 'Switch perspectives to explore the other character’s role. You can change that character too.':'Athraigh taobh chun imirt mar an carachtar eile. Is féidir an carachtar sin a athrú freisin.',
 'Available characters':'Carachtair atá ar fáil','Characters in this situation':'Carachtair sa chás seo','You':'Tusa','Other side':'An taobh eile','Choose':'Roghnaigh','Done':'Críochnaithe',
 'Character selected.':'Carachtar roghnaithe.','Character changed. Your progress is unchanged.':'Carachtar athraithe. Tá do dhul chun cinn mar a bhí.',
 'Selected':'Roghnaithe','Play':'Imir','Explore':'Fiosraigh','Explore both perspectives':'An dá thaobh','Progress':'Dul chun cinn','Human and Civil Rights & sources':'Cearta daonna agus sibhialta agus foinsí','Evidence & sources':'Fianaise agus foinsí','About':'Eolas','Accessibility':'Inrochtaineacht',
 'Skip to the learning content':'Léim chuig an ábhar','Main navigation':'Príomhloingseoireacht','Language & reading':'Teanga agus léamh','Close settings':'Dún na socruithe','Language':'Teanga','Text size':'Méid an téacs','Standard (100%)':'Caighdeánach (100%)','Larger (115%)':'Níos mó (115%)','Large (130%)':'Mór (130%)','Extra large (150%)':'An-mhór (150%)','Contrast':'Codarsnacht','Standard':'Caighdeánach','High':'Ard','More reading space':'Níos mó spáis don léamh','Reduce motion':'Laghdaigh gluaiseacht','Apply preferences':'Cuir socruithe i bhfeidhm','Cancel':'Cealaigh','Reset reading preferences':'Athshocraigh socruithe léitheoireachta',
 'Your language and reading preferences are saved in this browser. Applying them keeps your answers, role and scores.':'Sábháiltear do theanga agus socruithe léitheoireachta sa bhrabhsálaí seo. Coinnítear do fhreagraí, do ról agus do scóir nuair a chuirtear i bhfeidhm iad.',
 'Irish covers all 14 shared situations, choices, explanations and progress. Source publications and the separate reference sections remain in English.':'Tá na 14 chás roinnte, roghanna, míniúcháin agus dul chun cinn ar fáil i nGaeilge. Fanann foilseacháin fhoinseacha agus na rannóga tagartha ar leith i mBéarla.',
 'Working translation: independent Irish-language and legal review is still needed. You can return to English at any time.':'Aistriúchán oibre: tá athbhreithniú neamhspleách Gaeilge agus dlí fós ag teastáil. Is féidir filleadh ar Bhéarla am ar bith.',
 'Reading preferences applied. Your progress is unchanged.':'Socruithe léitheoireachta curtha i bhfeidhm. Tá do dhul chun cinn mar a bhí.','Reading preferences reset.':'Socruithe léitheoireachta athshocraithe.','Preferences apply for this visit; browser saving is unavailable.':'Baineann na socruithe leis an gcuairt seo; níl sábháil sa bhrabhsálaí ar fáil.',
 'An interactive learning resource for the public and Gardaí.':'Cluiche foghlama idirghníomhach don phobal agus do na Gardaí.',
 'Public perspective':'Dearcadh an phobail','Garda perspective':'Dearcadh an Gharda',
 'REPUBLIC OF IRELAND · PUBLIC PERSPECTIVE':'POBLACHT NA hÉIREANN · DEARCADH AN PHOBAIL','REPUBLIC OF IRELAND · GARDA PERSPECTIVE':'POBLACHT NA hÉIREANN · DEARCADH AN GHARDA',
 'REPUBLIC OF IRELAND · LEARN THROUGH CHOICES':'POBLACHT NA hÉIREANN · FOGHLAIM TRÍ ROGHANNA',
 'Practise what you can ask and what you may need to do when Gardaí stop, question, search or arrest you. Explore the same encounter from either side.':'Cleachtaigh cad is féidir leat a iarraidh agus cad a d’fhéadfadh a bheith de dhualgas ort nuair a stopann, ceistíonn, cuardaíonn nó gabhann Gardaí thú. Scrúdaigh an teagmháil chéanna ón dá thaobh.',
 'Practise checking assumptions, evidence and legal grounds when deciding to stop or search someone. See how the same encounter is experienced from either side.':'Cleachtaigh toimhdí, fianaise agus forais dhlíthiúla a sheiceáil nuair a chinneann tú duine a stopadh nó a chuardach. Féach ar an teagmháil chéanna ón dá thaobh.',
 '14 shared situations':'14 chás roinnte','No timer':'Gan teorainn ama','No sign-up':'Gan chlárú',
 'Take your time. You can revisit any choice. Your score reflects learning in the resource; your human and civil rights never depend on it.':'Tóg do chuid ama. Is féidir filleadh ar aon rogha. Léiríonn do scór foghlaim sa chluiche; ní bhraitheann do chearta daonna agus sibhialta air riamh.',
 'Individual practice · original English scenarios':'Cleachtadh aonair · cásanna bunaidh i mBéarla',
 'These original English scenarios focus on one role. The shared situations above include both perspectives and are available in English and Irish.':'Díríonn na cásanna bunaidh Béarla seo ar ról amháin. Tá an dá thaobh sna cásanna roinnte thuas, i mBéarla agus i nGaeilge.',
 'EXPLORE BOTH PERSPECTIVES':'IMIR AN DÁ THAOBH','One encounter. Two perspectives.':'Teagmháil amháin. Dhá dhearcadh.','Start as either character, switch sides at any stage and build your learning score.':'Tosaigh mar cheachtar carachtar, athraigh taobh ag aon chéim agus forbair do scór foghlama.',
 'Start as a member of the public':'Tosaigh mar dhuine den phobal','Start as a Garda':'Tosaigh mar Gharda','My scores & progress':'Mo scóir agus mo dhul chun cinn','Continue your situation':'Lean le do chás','Last recap':'An t-athbhreithniú deireanach','Open recap':'Oscail an t-athbhreithniú','Resume your situation':'Lean den imirt',
 'ONE SITUATION · TWO PERSPECTIVES':'CÁS AMHÁIN · DHÁ DHEARCADH','Which role will you start with?':'Cén ról a roghnóidh tú ar dtús?','Choose a role, then a situation. Switch sides at any stage to explore the same moment with different choices and responsibilities.':'Roghnaigh ról, ansin cás. Athraigh taobh ag aon chéim chun an nóiméad céanna a scrúdú le roghanna agus freagrachtaí éagsúla.','Starting role':'Ról tosaigh','Member of the public':'Duine den phobal','Member of An Garda Síochána':'Comhalta den Gharda Síochána','Garda':'Garda',
 'View your saved scores & progress':'Féach ar do scóir agus dul chun cinn sábháilte','HUMAN AND CIVIL RIGHTS & RESPONSIBILITIES':'CEARTA DAONNA AGUS SIBHIALTA AGUS FREAGRACHTAÍ','BIAS & DECISION-MAKING':'CLAONADH AGUS CINNTEOIREACHT','Human and Civil Rights & responsibilities':'Cearta daonna agus sibhialta agus freagrachtaí','Bias & decision-making':'Claonadh agus cinnteoireacht','Explore the public perspective':'Imir mar dhuine den phobal','Explore the Garda perspective':'Imir mar Gharda',
 'Garda involved in the encounter':'Garda sa teagmháil','Garda in the custody team':'Garda san fhoireann choimeádta','Patrol Garda':'Garda patróil','Responding Garda':'Garda atá ag freagairt','Community Garda':'Garda pobail','Youth-facing Garda':'Garda ag obair le daoine óga','Garda working with a colleague':'Garda ag obair le comhghleacaí','Representative of a local community group (member of the public)':'Ionadaí ó ghrúpa pobail áitiúil (duine den phobal)','Supervising sergeant':'Sáirsint maoirseachta','Person matching the fuller description':'Duine a mheaitseálann an cur síos iomlán',
 'Current perspective':'Dearcadh reatha','EXPLORING THE GARDA PERSPECTIVE':'AG IMIRT MAR GHARDA','EXPLORING THE PUBLIC PERSPECTIVE':'AG IMIRT MAR DHUINE DEN PHOBAL','Garda perspective':'Dearcadh an Gharda','Public perspective':'Dearcadh an phobail','MEMBER OF THE PUBLIC PERSPECTIVE':'DEARCADH AN DUINE DEN PHOBAL','GARDA PERSPECTIVE':'DEARCADH AN GHARDA',
 'Switch to the public perspective':'Athraigh go dearcadh an phobail','Switch to the Garda perspective':'Athraigh go dearcadh an Gharda','Switch to the Garda site':'Athraigh go suíomh an Gharda','Switch to the human and civil rights resource':'Athraigh go suíomh chearta daonna agus sibhialta an phobail',
 'Scores on this route':'Scóir ar an mbealach seo','points':'pointe','No answers yet':'Gan fhreagra fós','← All shared situations':'← Gach cás roinnte','My progress':'Mo dhul chun cinn',
 'These facts stay the same when you switch roles. Private thoughts and separate debriefs are identified in the scene.':'Fanann na fíricí seo mar an gcéanna nuair a athraíonn tú ról. Aithnítear smaointe príobháideacha agus comhráite athbhreithnithe ar leith sa scéal.',
 'Your answer is recorded for this role.':'Tá do fhreagra taifeadta don ról seo.','Choose a response and see how it addresses the situation.':'Roghnaigh freagra agus féach conas a phléann sé leis an gcás.','1 LEARNING POINT':'1 PHOINTE FOGHLAMA','0 POINTS · AN OPPORTUNITY TO REVIEW':'0 POINTE · DEIS ATHMHACHNAIMH','Consider this before continuing.':'Meas é seo sula leanann tú ar aghaidh.','This supports an appropriate response.':'Tacaíonn sé seo le freagra cuí.','Why this matters':'Cén fáth a bhfuil sé seo tábhachtach','Read the sources for this decision':'Léigh foinsí an chinnidh seo','opens in a new tab':'osclaítear i gcluaisín nua',
 'Try the public perspective':'Bain triail as dearcadh an phobail','Try the Garda perspective':'Bain triail as dearcadh an Gharda','Review the public perspective':'Athbhreithnigh dearcadh an phobail','Review the Garda perspective':'Athbhreithnigh dearcadh an Gharda','See your scores & recap':'Féach ar do scóir agus athbhreithniú','Continue as the Garda':'Lean ar aghaidh mar Gharda','Continue as the member of the public':'Lean ar aghaidh mar dhuine den phobal','Reconsider this answer':'Déan athmhachnamh ar an bhfreagra seo','← Revisit the previous stage':'← Fill ar an gcéim roimhe',
 'Switching compares responses to the same moment. Continue follows the active role’s selected route; the other answer is kept for reflection. The next scene is fictional and does not predict anyone’s conduct.':'Cuireann athrú róil freagraí ar an nóiméad céanna i gcomparáid. Leanann “Lean ar aghaidh” bealach roghnaithe an róil ghníomhaigh; coinnítear an freagra eile don mhachnamh. Tá an chéad scéal eile ficseanúil agus ní thuarann sé iompar duine ar bith.',
 '1 point for a choice that supports an appropriate resolution on these facts; 0 when the reasoning needs review. This measures learning, not personal bias or responsibility for someone else’s conduct.':'1 phointe do rogha a thacaíonn le réiteach cuí ar na fíricí seo; 0 nuair is gá an réasúnaíocht a athmheas. Tomhaiseann sé foghlaim, ní claonadh pearsanta ná freagracht as iompar duine eile.',
 'Progress is saved in this browser. Use the site-switch button to carry it to the companion site.':'Sábháiltear dul chun cinn sa bhrabhsálaí seo. Úsáid an cnaipe athraithe suímh chun é a thabhairt chuig an suíomh eile.',
 'Browser saving is unavailable. Your progress is kept for this visit; the site-switch button can still carry it across.':'Níl sábháil sa bhrabhsálaí ar fáil. Coinnítear dul chun cinn don chuairt seo; is féidir leis an gcnaipe athraithe suímh é a iompar fós.',
 'Saved progress':'Dul chun cinn sábháilte','YOUR SCORES & REFLECTION RECAP':'DO SCÓIR AGUS ATHBHREITHNIÚ','One situation.':'Cás amháin.','What did each side reveal?':'Cad a léirigh gach taobh?','Route completed in this role.':'Bealach críochnaithe sa ról seo.','Best completed route:':'An bealach críochnaithe is fearr:','No completed route yet':'Gan bhealach críochnaithe fós','Explore the Garda perspective':'Imir arís mar Gharda','Explore the public perspective':'Imir arís mar dhuine den phobal','You did not answer this stage in this role.':'Níor fhreagair tú an chéim seo sa ról seo.','Revisit this decision from the Garda perspective':'Imir arís ón gcéim seo mar Gharda','Revisit this decision from the public perspective':'Imir arís ón gcéim seo mar dhuine den phobal','Switch recap perspective':'Athraigh dearcadh an athbhreithnithe','View all progress':'Féach ar an dul chun cinn ar fad',
 'YOUR LEARNING RECORD':'DO THAIFEAD FOGHLAMA','Scores & progress':'Scóir agus dul chun cinn','Build progress separately as a member of the public and as a Garda. Revisit a choice to improve your understanding; the same stage can earn only one saved point per role.':'Forbair dul chun cinn ar leith mar dhuine den phobal agus mar Gharda. Fill ar rogha chun do thuiscint a fheabhsú; ní féidir ach pointe sábháilte amháin a fháil ag an gcéim chéanna i ngach ról.',
 'Explore the Garda perspective':'Imir mar Gharda','Explore the public perspective':'Imir mar dhuine den phobal','How your score works':'Conas a oibríonn do scór',
 'Each stage awards 1 point for a response that supports an appropriate resolution according to its explanation and sources, or 0 for a response that needs review. More than one choice can earn a point. There are no deductions for taking time or switching roles.':'Tugann gach céim 1 phointe d’fhreagra a thacaíonn le réiteach cuí de réir an mhínithe agus na bhfoinsí, nó 0 d’fhreagra le hathmheas. Is féidir le níos mó ná rogha amháin pointe a fháil. Ní bhaintear pointí as am a ghlacadh ná ról a athrú.',
 'The current route shows points out of the decisions you answered. A completed role score requires an answer in that role at every stage on the route. Best completed results use percentages because different routes can have different lengths.':'Taispeánann an bealach reatha pointí as na cinntí a d’fhreagair tú. Teastaíonn freagra sa ról ag gach céim chun scór róil críochnaithe a fháil. Úsáidtear céatadáin do na torthaí is fearr mar go mbíonn faid éagsúla ag bealaí.',
 'Your saved learning points count your best result at each unique stage, so repeating a stage cannot inflate the total. Improving an answer from 0 to 1 updates your progress.':'Áirítear an toradh is fearr ag gach céim ar leith sna pointí sábháilte; ní ardaíonn athdhéanamh céime an t-iomlán. Nuashonraíonn feabhsú freagra ó 0 go 1 do dhul chun cinn.',
 'A score is not a measure of a person’s bias, a professional qualification or a prediction of a real encounter. Human and civil rights remain the same regardless of a score.':'Ní tomhas ar chlaonadh duine, cáilíocht ghairmiúil ná tuar fíortheagmhála é scór. Fanann cearta daonna agus sibhialta mar an gcéanna beag beann ar scór.',
 'Explore this perspective':'Imir an ról seo','Manage your progress':'Bainistigh do dhul chun cinn',
 'Only fictional learning choices and scores are saved locally. There is no account or upload. When you use the site-switch button, the resource carries this progress in the link’s fragment and merges it with progress already saved on the other site. Copying that link can share the included learning record. Separate browsers and devices do not automatically sync.':'Ní shábháiltear go háitiúil ach roghanna agus scóir fhicseanúla. Níl cuntas ná uaslódáil ann. Iompraíonn an cnaipe athraithe suímh an dul chun cinn i mblúire an naisc agus cumascann é le dul chun cinn ar an suíomh eile. Is féidir le cóipeáil an naisc an taifead foghlama sin a roinnt. Ní shioncronaíonn brabhsálaithe ná gléasanna ar leith go huathoibríoch.',
 'Clear the scores and resume point saved on this site in this browser? The companion site and previously copied links may still hold their own copy.':'An nglanfar na scóir agus an pointe atosaithe ar an suíomh seo sa bhrabhsálaí seo? D’fhéadfadh cóip a bheith ar an suíomh eile agus i naisc a cóipeáladh roimhe.',
 'Clear this site’s saved progress':'Glan dul chun cinn sábháilte an tsuímh seo','Keep progress':'Coinnigh dul chun cinn','Your saved progress on this site has been cleared.':'Glanadh do dhul chun cinn sábháilte ar an suíomh seo.',
 'Unable to open this situation':'Ní féidir an cás seo a oscailt','This page was not found.':'Níor aimsíodh an leathanach seo.','The progress in this link could not be read.':'Níorbh fhéidir an dul chun cinn sa nasc seo a léamh.','This situation link is incomplete or from an unsupported version. Your saved scores are still available.':'Tá an nasc neamhiomlán nó ó leagan nach dtacaítear leis. Tá do scóir sábháilte ar fáil fós.','Choose a situation':'Roghnaigh cás',
 'Independent educational platform prototype.':'Fréamhshamhail d’ardán oideachais neamhspleách.',
 'General information, not legal advice. Not endorsed by any organisation or An Garda Síochána.':'Eolas ginearálta, ní comhairle dlí. Gan formhuiniú ó aon eagraíocht ná ón nGarda Síochána.',
 'Reflective learning, not operational guidance. Independent; not endorsed by An Garda Síochána, INAR or ICCL. © 2026 Sam O’Brien-Olinger.':'Foghlaim mhachnamhach, ní treoir oibríochtúil. Neamhspleách; gan formhuiniú ón nGarda Síochána, INAR ná ICCL. © 2026 Sam O’Brien-Olinger.'
};
Object.assign(ui,{
 'On the street':'Ar an tsráid','At the bus stop':'Ag stad an bhus','At the station':'Ag an stáisiún','Time to reflect':'Am le machnamh','Reviewing the encounter':'Ag athbhreithniú na teagmhála','In the community':'Sa phobal','Private advice · separate perspectives':'Comhairle phríobháideach · dearcthaí ar leith','Separate reflections':'Machnamh ar leith','Same facts · compare the written scenarios':'Na fíricí céanna · cuir na cásanna scríofa i gcomparáid','Your chosen response':'An freagra a roghnaigh tú','The scene':'An radharc'
});
Object.assign(ui,refinementIrish,referenceIrish,gaPracticeCopy);
ui['member of the public']=ui['Member of the public'];
ui['Garda member']=ui['Member of An Garda Síochána'];
ui['Human and Civil Rights']=ui['Human and Civil Rights resources'];
ui['Garda Guidance']=ui['Garda resources'];
for(const [key,value] of Object.entries(ui))if(key.includes('site-switch button'))ui[key.replaceAll('site-switch button','resource-site link')]=value;
Object.entries(ui).forEach(([a,b])=>dictionary.set(a,b));
function translateIrishText(text,lang='en'){
 if(lang!=='ga')return text;
 const s=String(text).trim();if(dictionary.has(s))return dictionary.get(s);
 const message=matchMessage(s);
 if(message && referenceIrish[message.template])return referenceIrish[message.template].replace('{count}',message.values.count);
 let m;
 if((m=s.match(/^(\d+) years old$/)))return m[1]+' bliain d’aois';
 if((m=s.match(/^Stage (\d+)$/)))return 'Céim '+m[1];
 if((m=s.match(/^([\d–]+) decisions remaining, including this one$/)))return m[1]+' cinneadh fágtha, an ceann seo san áireamh';
 if((m=s.match(/^(\d+) stages explored · (\d+) learning points$/)))return m[1]+' céim scrúdaithe · '+m[2]+' pointe foghlama';
 if((m=s.match(/^(.*) situations completed$/)))return translateText(m[1],lang)+' — cásanna críochnaithe';
 if((m=s.match(/^Choose character: (.+)$/)))return 'Roghnaigh carachtar: '+m[1];
 if((m=s.match(/^(.*?)(\s+[⇄→↗])$/)))return translateText(m[1],lang)+m[2];
 if((m=s.match(/^(.*):$/))&&dictionary.has(m[1]))return translateText(m[1],lang)+':';
 if((m=s.match(/^(\d+)\. (.+)$/)))return m[1]+'. '+translateText(m[2],lang);
 if((m=s.match(/^(.*) · SHARED SCENE$/)))return translateText(m[1],lang)+' · SCÉAL ROINNTE';
 if((m=s.match(/^Same situation · (stage (\d+)|recap)$/)))return 'An cás céanna · '+(m[2]?'céim '+m[2]:'athbhreithniú');
 if((m=s.match(/^(.*) · (\d+) stages on this route\.$/)))return translateText(m[1],lang)+' · '+m[2]+' céim ar an mbealach seo.';
 if((m=s.match(/^(.*) · continued this stage$/)))return translateText(m[1],lang)+' · lean ar aghaidh ag an gcéim seo';
 if((m=s.match(/^(\d+) decisions? answered$/)))return m[1]+' cinneadh freagartha';
 if((m=s.match(/^(\d+) of (\d+) stages answered in this role\. Answer each stage to complete this role’s route\.$/)))return `${m[1]} as ${m[2]} céim freagartha sa ról seo. Freagair gach céim chun bealach an róil a chríochnú.`;
 if((m=s.match(/^\/ (\d+) learning points$/)))return '/ '+m[1]+' pointe foghlama';
 if((m=s.match(/^(\d+) stages explored · (\d+) of (\d+) situations completed in this role\.$/)))return `${m[1]} céim scrúdaithe · ${m[2]} as ${m[3]} chás críochnaithe sa ról seo.`;
 if((m=s.match(/^(Latest completed|Best completed): (.*)$/)))return (m[1]==='Latest completed'?'An ceann críochnaithe is déanaí':'An ceann críochnaithe is fearr')+': '+translateText(m[2],lang);
 if((m=s.match(/^(.*) saved learning points$/)))return translateText(m[1],lang)+' — pointí foghlama sábháilte';
 if((m=s.match(/^(\d+) \/ 1 point$/)))return m[1]+' / 1 phointe';
 if(s.includes(' — '))return s.split(' — ').map(x=>translateText(x,lang)).join(' — ');
 if((m=s.match(/^(Explore the public perspective|Explore the Garda perspective|Explore this perspective|Explore this situation): (.+)$/)))return translateText(m[1],lang)+': '+translateText(m[2],lang);
 if(s.includes(' · '))return s.split(' · ').map(x=>translateText(x,lang)).join(' · ');
 return text;
}
// Translate trusted app templates only. Identifiers, route tokens, links and source publications are preserved.
function translateIrishHTML(html,lang='en'){
 if(lang!=='ga')return html;
 const stack=[];let skip=false;
 return html.split(/(<[^>]*>)/g).map(part=>{
  if(!part.startsWith('<'))return skip?part:part.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,b,c)=>a+escapeHTML(translateText(decode(b),lang))+c);
  if(/^<\//.test(part)){skip=stack.pop()??false;return part;}
  if(/^<!/.test(part))return part;
  const preserve=skip||/\bdata-no-translate\b|\bdata-english-practice\b/.test(part);
  if(/\bdata-english-practice\b/.test(part))part=part.replace(/>$/, ' lang="en-IE">');
  if(!/^<(?:br|hr|img|input|meta|link|wbr|source)\b/i.test(part)&&!part.endsWith('/>')){stack.push(skip);skip=preserve;}
  return preserve?part:part.replace(/((?:aria-label|aria-description|aria-valuetext|title|alt|placeholder)=")([^"]*)"/g,(_,a,b)=>a+escapeHTML(translateText(decode(b),lang))+'"');
 }).join('');
}
export {gaContent};


// Each pack is hosted with the resource and loaded only when selected. Translation
// never sends answers, saved characters or progress to an external service.
const loaders={
 pt:retry=>import('./pt-content.mjs?v=site-repairs-20261125'+retry),
 ar:retry=>import('./ar-content.mjs?v=site-repairs-20261125'+retry),
 pl:retry=>import('./pl-content.mjs?v=site-repairs-20261125'+retry),
 ro:retry=>import('./ro-content.mjs?v=site-repairs-20261125'+retry),
 fr:retry=>import('./fr-content.mjs?v=site-repairs-20261125'+retry),
 es:retry=>import('./es-content.mjs?v=site-repairs-20261125'+retry),
 'zh-Hans':retry=>import('./zh-Hans-content.mjs?v=site-repairs-20261125'+retry)
};
const packs=new Map(),pending=new Map(),attempts=new Map();
const sourceIds=new Map(messages.map((text,index)=>[text,'m'+String(index).padStart(4,'0')]));
const lowercaseIds=new Map(messages.map((text,index)=>[text.toLowerCase(),'m'+String(index).padStart(4,'0')]));
// Localize revised interface copy without renumbering full-content packs.
const revisedSiteCopy={
 "Outside the flats": {
  "ga": "Taobh amuigh de na hárasáin",
  "pt": "No exterior dos apartamentos",
  "ar": "خارج مبنى الشقق",
  "pl": "Przed budynkiem z mieszkaniami",
  "ro": "În fața apartamentelor",
  "fr": "Devant les appartements",
  "es": "Fuera del edificio de apartamentos",
  "zh-Hans": "在公寓楼外"
 },
 "At the bicycle repair workshop": {
  "ga": "Ag an gceardlann deisiúcháin rothar",
  "pt": "Na oficina de reparação de bicicletas",
  "ar": "في ورشة إصلاح الدراجات",
  "pl": "Na warsztatach naprawy rowerów",
  "ro": "La atelierul de reparații de biciclete",
  "fr": "À l’atelier de réparation de vélos",
  "es": "En el taller de reparación de bicicletas",
  "zh-Hans": "在自行车维修工作坊"
 },
 "At the exhibition entrance": {
  "ga": "Ag bealach isteach an taispeántais",
  "pt": "À entrada da exposição",
  "ar": "عند مدخل المعرض",
  "pl": "Przy wejściu na wystawę",
  "ro": "La intrarea în expoziție",
  "fr": "À l’entrée de l’exposition",
  "es": "En la entrada de la exposición",
  "zh-Hans": "在展览入口"
 },
 "At the community fair": {
  "ga": "Ag an aonach pobail",
  "pt": "Na feira da comunidade",
  "ar": "في المعرض المجتمعي",
  "pl": "Na lokalnym festynie",
  "ro": "La târgul comunitar",
  "fr": "À la foire de quartier",
  "es": "En la feria comunitaria",
  "zh-Hans": "在社区活动集市"
 },
 "At the food festival entrance": {
  "ga": "Ag bealach isteach na féile bia",
  "pt": "À entrada do festival gastronómico",
  "ar": "عند مدخل مهرجان الطعام",
  "pl": "Przy wejściu na festiwal kulinarny",
  "ro": "La intrarea la festivalul gastronomic",
  "fr": "À l’entrée du festival gastronomique",
  "es": "En la entrada del festival gastronómico",
  "zh-Hans": "在美食节入口"
 },
 "At the community hall": {
  "ga": "Ag halla an phobail",
  "pt": "No centro comunitário",
  "ar": "عند القاعة المجتمعية",
  "pl": "Przy domu kultury",
  "ro": "La centrul comunitar",
  "fr": "À la salle communale",
  "es": "En el centro comunitario",
  "zh-Hans": "在社区活动中心"
 },
 "Outside the closed shop": {
  "ga": "Taobh amuigh den siopa dúnta",
  "pt": "No exterior da loja fechada",
  "ar": "خارج المتجر المغلق",
  "pl": "Przed zamkniętym sklepem",
  "ro": "În fața magazinului închis",
  "fr": "Devant le magasin fermé",
  "es": "Fuera de la tienda cerrada",
  "zh-Hans": "在已打烊的商店外"
 },
 "Outside the football ground": {
  "ga": "Taobh amuigh den staid sacair",
  "pt": "No exterior do estádio de futebol",
  "ar": "خارج ملعب كرة القدم",
  "pl": "Przed stadionem piłkarskim",
  "ro": "În fața stadionului de fotbal",
  "fr": "Devant le stade de football",
  "es": "A la entrada del estadio de fútbol",
  "zh-Hans": "足球场外"
 },
 "Start:": {
  "ga": "Tosaigh:",
  "pt": "Começar:",
  "ar": "ابدأ:",
  "pl": "Zacznij:",
  "ro": "Începe:",
  "fr": "Commencer :",
  "es": "Empezar:",
  "zh-Hans": "开始："
 },
 "Browse situations": {
  "ga": "Brabhsáil cásanna",
  "pt": "Ver situações",
  "ar": "تصفح المواقف",
  "pl": "Przeglądaj sytuacje",
  "ro": "Răsfoiește situațiile",
  "fr": "Parcourir les situations",
  "es": "Explorar situaciones",
  "zh-Hans": "浏览情境"
 },
 "Ways to explore": {
  "ga": "Bealaí le himirt",
  "pt": "Formas de jogar",
  "ar": "طرق اللعب",
  "pl": "Sposoby gry",
  "ro": "Moduri de joc",
  "fr": "Modes de jeu",
  "es": "Formas de jugar",
  "zh-Hans": "玩法"
 },
 "Practise one role": {
  "ga": "Cleachtaigh ról amháin",
  "pt": "Pratique um papel",
  "ar": "تدرّب على دور واحد",
  "pl": "Ćwicz jedną rolę",
  "ro": "Exersează un rol",
  "fr": "S’exercer dans un rôle",
  "es": "Practicar un solo papel",
  "zh-Hans": "练习单一角色"
 },
 "Switch roles to explore the same moment from both sides.": {
  "ga": "Athraigh ról chun an nóiméad céanna a scrúdú ón dá thaobh.",
  "pt": "Alterne os papéis para explorar o mesmo momento dos dois lados.",
  "ar": "بدّل الأدوار لاستكشاف اللحظة نفسها من الجانبين.",
  "pl": "Zmień rolę, by zobaczyć ten sam moment z obu stron.",
  "ro": "Schimbă rolul ca să explorezi același moment din ambele perspective.",
  "fr": "Changez de rôle pour explorer le même moment des deux points de vue.",
  "es": "Cambia de papel para explorar el mismo momento desde ambos lados.",
  "zh-Hans": "切换角色，从双方视角体验同一个时刻。"
 },
 "Make choices in one role and review what you learned.": {
  "ga": "Déan roghanna i ról amháin agus féach siar ar a bhfuil foghlamtha agat.",
  "pt": "Tome decisões num só papel e reveja o que aprendeu.",
  "ar": "اتخذ قرارات في دور واحد وراجع ما تعلمته.",
  "pl": "Podejmuj decyzje w jednej roli i przejrzyj to, czego się uczysz.",
  "ro": "Ia decizii într-un singur rol și recapitulează ce ai învățat.",
  "fr": "Faites des choix dans un seul rôle et revoyez ce que vous avez appris.",
  "es": "Toma decisiones en un solo papel y repasa lo que has aprendido.",
  "zh-Hans": "以一个角色作出选择，并回顾所学内容。"
 },
 "Exploring the Garda perspective": {
  "ga": "Ag imirt mar Gharda",
  "pt": "A jogar como agente da Garda",
  "ar": "تلعب دور ضابط من شرطة غاردا",
  "pl": "Grasz jako funkcjonariusz irlandzkiej policji",
  "ro": "Joci ca polițist din Garda",
  "fr": "Vous jouez un membre de la Garda",
  "es": "Juegas como agente de la Garda",
  "zh-Hans": "你正在扮演爱尔兰警员"
 },
 "Exploring the public perspective": {
  "ga": "Ag imirt mar dhuine den phobal",
  "pt": "A jogar como membro do público",
  "ar": "تلعب دور أحد أفراد الجمهور",
  "pl": "Grasz jako członek społeczeństwa",
  "ro": "Joci ca membru al publicului",
  "fr": "Vous jouez un membre du public",
  "es": "Juegas como miembro del público",
  "zh-Hans": "你正在扮演公众成员"
 },
 "Decision": {
  "ga": "Cinneadh",
  "pt": "Decisão",
  "ar": "القرار",
  "pl": "Decyzja",
  "ro": "Decizia",
  "fr": "Décision",
  "es": "Decisión",
  "zh-Hans": "决定"
 },
 "Learning recap": {
  "ga": "Achoimre foghlama",
  "pt": "Resumo da aprendizagem",
  "ar": "ملخص التعلم",
  "pl": "Podsumowanie nauki",
  "ro": "Recapitulare",
  "fr": "Bilan d’apprentissage",
  "es": "Resumen de aprendizaje",
  "zh-Hans": "学习回顾"
 },
 "Scene and characters": {
  "ga": "An radharc agus na carachtair",
  "pt": "Cena e personagens",
  "ar": "المشهد والشخصيات",
  "pl": "Scena i postacie",
  "ro": "Scena și personajele",
  "fr": "Scène et personnages",
  "es": "Escena y personajes",
  "zh-Hans": "场景和角色"
 },
 "Back to browsing situations": {
   "ga": "Ar ais chuig brabhsáil na gcásanna",
   "pt": "Voltar à lista de situações",
   "ar": "العودة إلى تصفح المواقف",
   "pl": "Wróć do przeglądania sytuacji",
   "ro": "Înapoi la răsfoirea situațiilor",
   "fr": "Retour à la liste des situations",
   "es": "Volver a explorar situaciones",
   "zh-Hans": "返回浏览情境"
 },
 "Back to situations": {
  "ga": "Ar ais chuig na cásanna",
  "pt": "Voltar às situações",
  "ar": "العودة إلى المواقف",
  "pl": "Wróć do sytuacji",
  "ro": "Înapoi la situații",
  "fr": "Retour aux situations",
  "es": "Volver a las situaciones",
  "zh-Hans": "返回情境列表"
 },
 "Next decision": {
  "ga": "An chéad chinneadh eile",
  "pt": "Próxima decisão",
  "ar": "القرار التالي",
  "pl": "Następna decyzja",
  "ro": "Următoarea decizie",
  "fr": "Décision suivante",
  "es": "Siguiente decisión",
  "zh-Hans": "下一个决定"
 },
 "View recap": {
  "ga": "Féach ar an achoimre",
  "pt": "Ver resumo",
  "ar": "عرض الملخص",
  "pl": "Zobacz podsumowanie",
  "ro": "Vezi recapitularea",
  "fr": "Voir le bilan",
  "es": "Ver resumen",
  "zh-Hans": "查看回顾"
 },
 "Compare the other side": {
  "ga": "Déan comparáid leis an taobh eile",
  "pt": "Compare com o outro lado",
  "ar": "قارن مع الجانب الآخر",
  "pl": "Porównaj z drugą stroną",
  "ro": "Compară cu cealaltă perspectivă",
  "fr": "Comparer avec l’autre point de vue",
  "es": "Comparar con el otro lado",
  "zh-Hans": "比较另一方的视角"
 },
 "Open the two-role version": {
  "ga": "Oscail an leagan dhá ról",
  "pt": "Abrir a versão com dois papéis",
  "ar": "افتح النسخة ذات الدورين",
  "pl": "Otwórz wersję z dwiema rolami",
  "ro": "Deschide versiunea cu două roluri",
  "fr": "Ouvrir la version à deux rôles",
  "es": "Abrir la versión de dos papeles",
  "zh-Hans": "打开双角色版本"
 },
 "Unfinished situations": {
  "ga": "Cásanna neamhchríochnaithe",
  "pt": "Situações por terminar",
  "ar": "المواقف غير المكتملة",
  "pl": "Niedokończone sytuacje",
  "ro": "Situații neterminate",
  "fr": "Situations en cours",
  "es": "Situaciones sin terminar",
  "zh-Hans": "未完成的情境"
 },
 "Completed recaps": {
  "ga": "Achoimrí ar chásanna críochnaithe",
  "pt": "Resumos de situações concluídas",
  "ar": "ملخصات المواقف المكتملة",
  "pl": "Podsumowania ukończonych sytuacji",
  "ro": "Recapitulări finalizate",
  "fr": "Bilans des situations terminées",
  "es": "Resúmenes de situaciones completadas",
  "zh-Hans": "已完成的情境回顾"
 },
 "No practice situations for this topic.": {
  "ga": "Níl aon chás cleachtaidh faoin ábhar seo.",
  "pt": "Não há situações de prática para este tema.",
  "ar": "لا توجد مواقف تدريبية لهذا الموضوع.",
  "pl": "Brak ćwiczeń w tym temacie.",
  "ro": "Nu există situații de exersat pe această temă.",
  "fr": "Aucun exercice pour ce thème.",
  "es": "No hay situaciones de práctica para este tema.",
  "zh-Hans": "这个主题没有单角色练习。"
 },
 "Practise one role at a time": {
  "ga": "Cleachtaigh ról amháin ag an am",
  "pt": "Pratique um papel de cada vez",
  "ar": "تدرّب على دور واحد في كل مرة",
  "pl": "Ćwicz jedną rolę naraz",
  "ro": "Exersează câte un rol",
  "fr": "Exercez-vous dans un rôle à la fois",
  "es": "Practica un rol a la vez",
  "zh-Hans": "每次练习一个角色"
 },
 "Choose a situation to play as a member of the public.": {
  "ga": "Roghnaigh cás le himirt mar dhuine den phobal.",
  "pt": "Escolha uma situação para jogar como membro do público.",
  "ar": "اختر موقفًا لتؤدي فيه دور فرد من الجمهور.",
  "pl": "Wybierz sytuację, w której zagrasz jako członek społeczeństwa.",
  "ro": "Alege o situație în care să joci ca membru al publicului.",
  "fr": "Choisissez une situation à jouer en tant que membre du public.",
  "es": "Elige una situación para jugar como miembro del público.",
  "zh-Hans": "选择一个情境，以公众成员的身份参与。"
 },
 "Choose a situation to play as a Garda.": {
  "ga": "Roghnaigh cás le himirt mar Gharda.",
  "pt": "Escolha uma situação para jogar como agente da Garda Síochána.",
  "ar": "اختر موقفًا لتؤدي فيه دور ضابط من شرطة غاردا.",
  "pl": "Wybierz sytuację, w której zagrasz jako funkcjonariusz irlandzkiej policji.",
  "ro": "Alege o situație în care să joci în rolul unui polițist din Garda Síochána.",
  "fr": "Choisissez une situation à jouer en tant que membre de la Garda Síochána.",
  "es": "Elige una situación para jugar como agente de la Garda Síochána.",
  "zh-Hans": "选择一个情境，以爱尔兰警员的身份参与。"
 },
 "Interact with a member of the public and/or with a Garda": {
  "ga": "Idirghníomhaigh le duine den phobal agus/nó le Garda",
  "pt": "Interaja com um membro do público e/ou com um agente da Garda Síochána",
  "ar": "تفاعل مع أحد أفراد الجمهور و/أو مع ضابط من شرطة غاردا",
  "pl": "Wejdź w interakcję z członkiem społeczeństwa i/lub funkcjonariuszem irlandzkiej policji",
  "ro": "Interacționează cu un membru al publicului și/sau cu un polițist din Garda Síochána",
  "fr": "Interagissez avec un membre du public et/ou avec un membre de la Garda Síochána",
  "es": "Interactúa con un miembro del público y/o con un agente de la Garda Síochána",
  "zh-Hans": "与一名公众成员和/或一名爱尔兰警员互动"
 },
 "Understand the situation you are in": {
  "ga": "Tuig an cás ina bhfuil tú",
  "pt": "Compreenda a situação em que se encontra",
  "ar": "افهم الموقف الذي أنت فيه",
  "pl": "Zrozum sytuację, w której się znajdujesz",
  "ro": "Înțelege situația în care te afli",
  "fr": "Comprenez la situation dans laquelle vous vous trouvez",
  "es": "Comprende la situación en la que estás",
  "zh-Hans": "了解你所处的情境"
 },
 "You are a member of the public, age 16": {
  "ga": "Is duine den phobal thú agus tá tú 16 bliana d’aois.",
  "pt": "É membro do público e tem 16 anos.",
  "ar": "أنت فرد من الجمهور وعمرك 16 عامًا.",
  "pl": "Jesteś członkiem społeczeństwa i masz 16 lat.",
  "ro": "Faci parte din public și ai 16 ani.",
  "fr": "Vous êtes membre du public et vous avez 16 ans.",
  "es": "Eres un miembro del público y tienes 16 años.",
  "zh-Hans": "你是一名公众成员，16 岁。"
 },
 "Browse all situations": {
  "ga": "Brabhsáil gach cás",
  "pt": "Explorar todas as situações",
  "ar": "تصفح جميع المواقف",
  "pl": "Przeglądaj wszystkie sytuacje",
  "ro": "Explorează toate situațiile",
  "fr": "Parcourir toutes les situations",
  "es": "Explorar todas las situaciones",
  "zh-Hans": "浏览所有情境"
 },
 "Explore your human and civil rights and police powers through interactions between members of the public and Gardaí.": {
  "ga": "Fiosraigh do chearta daonna agus sibhialta agus cumhachtaí póilíneachta trí theagmhálacha idir daoine den phobal agus na Gardaí.",
  "pt": "Explore os seus direitos humanos e civis e os poderes da polícia através de interações entre membros do público e agentes da Garda.",
  "ar": "تعرّف على حقوقك الإنسانية والمدنية وصلاحيات الشرطة من خلال التفاعل بين أفراد الجمهور وعناصر الغاردا.",
  "pl": "Poznaj swoje prawa człowieka i prawa obywatelskie i uprawnienia policji na przykładzie kontaktów między członkami społeczeństwa a funkcjonariuszami Garda.",
  "ro": "Explorează-ți drepturile omului și drepturile civile și atribuțiile poliției prin interacțiunile dintre membrii publicului și agenții Garda.",
  "fr": "Découvrez vos droits humains et civils et les pouvoirs de la police à travers des interactions entre des membres du public et des agents de la Garda.",
  "es": "Explora tus derechos humanos y civiles y las facultades de la policía a través de interacciones entre personas del público y agentes de la Garda.",
  "zh-Hans": "通过公众与爱尔兰警察（Gardaí）的互动，了解你的人权和公民权利和警方的法定权力。"
 }
};
const messageAliases={'Back to your recap':'Open recap','Return to your recap':'Open recap','Return to your situation':'Continue your situation','Garda member':'Member of An Garda Síochána','Human and Civil Rights':'Human and Civil Rights resources','Garda Guidance':'Garda resources'};
export function languageLoaded(language){return ['en','ga'].includes(language)||packs.has(language);}
export function loadLanguage(value){
 const language=normaliseLanguage(value);
 if(languageLoaded(language))return Promise.resolve();
 if(pending.has(language))return pending.get(language);
 // A failed ES-module fetch can be cached by the browser. A retry gets a new
 // URL while successful packs remain shared in memory for this visit.
 const attempt=attempts.get(language)||0;attempts.set(language,attempt+1);
 const request=loaders[language](attempt?'&retry='+attempt:'').then(({default:pack})=>{
  // Reject incomplete/corrupt packs as a whole, rather than mixing languages.
  for(const id of sourceIds.values())if(typeof pack[id]!=='string'||!pack[id].trim())throw Error('Incomplete language pack: '+language+'/'+id);
  packs.set(language,Object.freeze(pack));
 }).finally(()=>pending.delete(language));
 pending.set(language,request);return request;
}
export function translateText(text,lang='en'){
 const source=String(text).trim();
 if(source==='Privacy & local storage'&&privacyNotices[lang])return privacyNotices[lang].linkTitle;
 if(source==='Back to Top'&&privacyNotices[lang])return privacyNotices[lang].top;
 if(lang!=='en'&&source.startsWith('← '))return '← '+translateText(source.slice(2),lang);
 if(lang!=='en'&&source.startsWith('Play this situation: '))return translateText('Play this situation',lang)+': '+translateText(source.slice('Play this situation: '.length),lang);
 const revised=redesignCopy(source,lang)||learningCopy(source,lang)||discriminationLabels[source]?.[lang]||revisedSiteCopy[source]?.[lang];
 if(revised)return revised;
 if(lang==='ga')return discriminationIrish[sourceIds.get(source)]||translateIrishText(text,lang);
 if(lang==='en'||!packs.has(lang))return text;
 const original=String(text),s=original.trim(),pack=packs.get(lang);
 // The compact perspective CTA is translated directly without changing the
 // stable, indexed educational-content packs or their interpolation contracts.
 const exploreLabels={pt:'Explorar',ar:'استكشف',pl:'Poznaj',ro:'Explorează',fr:'Explorer',es:'Explorar','zh-Hans':'探索'};
 if(s==='Explore'&&exploreLabels[lang])return exploreLabels[lang];
 const id=sourceIds.get(s)||lowercaseIds.get(s.toLowerCase());
 if(id)return pack[id];
 if(messageAliases[s])return translateText(messageAliases[s],lang);
 if(untranslatedNames.includes(s)||!/[\p{L}]/u.test(s))return text;
 const completedTotal=s.match(/^\/ (\d+) situations completed$/);
 if(completedTotal)return '/ '+completedTotal[1]+' '+translateText('Completed',lang);
 const message=matchMessage(s);
 if(message){
  const templateId=sourceIds.get(message.template);
  if(templateId)return pack[templateId].replace(/\{(\w+)\}/g,(token,name)=>{
   const value=message.values[name];return value===undefined?token:name==='name'?value:translateText(value,lang);
  });
 }
 let m;
 if((m=s.match(/^([·—]\s+)(.+)$/)))return m[1]+translateText(m[2],lang);
 if((m=s.match(/^(.*?)(\s+[⇄→↗])$/)))return translateText(m[1],lang)+m[2];
 if((m=s.match(/^(\d+)\. (.+)$/)))return m[1]+'. '+translateText(m[2],lang);
 if((m=s.match(/^(.*):$/)))return translateText(m[1],lang)+':';
 if((m=s.match(/^(Explore the public perspective|Explore the Garda perspective|Explore this perspective|Explore this situation|Latest completed|Best completed): (.+)$/)))return translateText(m[1],lang)+': '+translateText(m[2],lang);
 if(s.includes(' — '))return s.split(' — ').map(x=>translateText(x,lang)).join(' — ');
 if(s.includes(' · '))return s.split(' · ').map(x=>translateText(x,lang)).join(' · ');
 return text;
}
// Trusted templates only: translate text and human-readable attributes while
// preserving route tokens, IDs, event delegation, source links and saved state.
export function translateHTML(html,lang='en'){
 if(lang==='en')return html;
 if(lang==='ga')return translateIrishHTML(html,lang);
 const stack=[];let skip=false;
 return html.split(/(<[^>]*>)/g).map(part=>{
  if(!part.startsWith('<'))return skip?part:part.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,b,c)=>{
   const translated=escapeHTML(translateText(decode(b),lang));
   // A ratio must keep numerator / denominator order inside an RTL paragraph.
   const display=lang==='ar'?translated.replace(/\d+(?:[.,]\d+)?\s*\/\s*\d+(?:[.,]\d+)?(?:\s*·\s*\d+(?:[.,]\d+)?%)?/g,number=>'<bdi dir="ltr">'+number+'</bdi>'):translated;
   return a+display+c;
  });
  if(/^<\//.test(part)){skip=stack.pop()??false;return part;}
  if(/^<!/.test(part))return part;
  const preserve=skip||/\bdata-no-translate\b|\btranslate="no"/.test(part)||/^<(?:script|style)\b/i.test(part);
  if(!/^<(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)\b/i.test(part)&&!part.endsWith('/>')){stack.push(skip);skip=preserve;}
  if(preserve){
   if(/\bdata-no-translate\b/.test(part)){
    if(!/[\s]lang=/.test(part))part=part.replace(/>$/, ' lang="en-IE">');
    if(!/[\s]dir=/.test(part))part=part.replace(/>$/, ' dir="ltr">');
   }
   return part;
  }
  return part.replace(/((?:aria-label|aria-description|aria-valuetext|title|alt|placeholder)=")([^"]*)"/g,(_,a,b)=>a+escapeHTML(translateText(decode(b),lang))+'"');
 }).join('');
}

// Existing Irish support gains the shared controls without changing its routes.
for(const [source,irish] of Object.entries({
 'Choose a language, then select Apply preferences. Your situation will stay at the same point.':'Roghnaigh teanga, ansin roghnaigh Cuir socruithe i bhfeidhm. Fanfaidh do chluiche ag an bpointe céanna.',
 'Portuguese, Arabic, Polish, Romanian, French, Spanish and Simplified Chinese cover the whole site, including both learning modes and reference pages. Irish covers the shared learning activity.':'Tá an suíomh iomlán ar fáil i bPortaingéilis, Araibis, Polainnis, Rómáinis, Fraincis, Spáinnis agus Sínis shimplithe, an dá mhodh imeartha agus na leathanaigh thagartha san áireamh. Tá an cluiche roinnte ar fáil i nGaeilge.',
 'Loading the selected language…':'An teanga roghnaithe á lódáil…',
 'The language could not be loaded. Your current language and progress are unchanged. Check your connection and try again.':'Níorbh fhéidir an teanga a lódáil. Níor athraíodh do theanga reatha ná do dhul chun cinn. Seiceáil do nasc agus bain triail eile as.',
 'Language changed. Your progress is unchanged.':'Teanga athraithe. Tá do dhul chun cinn mar a bhí.',
 'Individual practice · single-role scenarios':'Cleachtadh aonair · cásanna le ról amháin',
 'Use individual practice for a focused, single-role discussion. Choose the shared learning activity above to compare both perspectives.':'Úsáid cleachtadh aonair le haghaidh plé dírithe ar ról amháin. Roghnaigh an cluiche roinnte thuas chun an dá dhearcadh a chur i gcomparáid.'
}))dictionary.set(source,irish);
