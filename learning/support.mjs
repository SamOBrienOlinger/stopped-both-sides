const logoDirectory=new URL('../assets/organisations/',import.meta.url);
export const services=[
 {
  id:'complaints',kind:'Complaints about Garda conduct',name:'Fiosrú',fullName:'Office of the Police Ombudsman',
  logo:{file:'fiosru.png',width:177,height:66},
  description:'Fiosrú receives public complaints about Garda conduct. It replaced GSOC on 2 April 2025. It assesses whether it can deal with a complaint and how it should proceed. This may involve investigation or referral to An Garda Síochána for resolution.',
  action:'How to make a complaint',url:'https://www.fiosru.ie/complaints/submit-a-complaint/'
 },
 {
  id:'oversight',kind:'Independent policing oversight',name:'PCSA',fullName:'Policing and Community Safety Authority',
  // https://www.pcsaireland.ie/wp-content/uploads/2024/08/Logo548.png
  logo:{file:'pcsa.png',width:548,height:103},
  description:'The Policing and Community Safety Authority (PCSA) replaced the Policing Authority and Garda Síochána Inspectorate on 2 April 2025. It oversees and assesses Garda policing services, including performance and inspections. For complaints about individual Garda members, use Fiosrú’s complaints service.',
  action:'Explore policing oversight',url:'https://www.pcsaireland.ie/about-us/what-we-do/'
 },
 {
  id:'advice',kind:'Legal information and advice',name:'FLAC',fullName:'Free Legal Advice Centres',
  // https://www.flac.ie/site/main/img/css_flac_logo.png
  logo:{file:'flac.png',width:169,height:98},
  description:'FLAC offers free, confidential legal information and referrals. Limited phone advice appointments may be available through Citizens Information for people who cannot afford legal advice. These provide once-off, basic advice and depend on suitability and volunteer availability.',
  action:'Find legal information and advice',url:'https://www.flac.ie/help/'
 },
 {
  id:'migrants',kind:'Migrant rights and support',name:'MRCI',fullName:'Migrant Rights Centre Ireland',
  // https://www.mrci.ie/app/uploads/2019/10/mrci_logo.png
  logo:{file:'mrci.png',width:700,height:205},
  description:'Information and support for migrant workers and their families in Ireland.',
  action:'Explore migrant rights and support',url:'https://www.mrci.ie/'
 },
 {
  id:'racism',kind:'Racism information and reporting',name:'INAR',fullName:'Irish Network Against Racism',
  // https://inar.ie/wp-content/uploads/2026/05/cropped-INAR-LOGO-landscape.png
  logo:{file:'inar.png',width:512,height:221},
  description:'Information and resources on racism, including routes to report racist incidents through iReport.',
  action:'Explore anti-racism resources',url:'https://inar.ie/'
 }
];

export function supportSection(){
 return `<section class="support-section" aria-labelledby="support-heading">
  <div class="support-heading"><h2 id="support-heading">Advice, complaints and policing oversight</h2><p>Different services can help with legal questions, migrant rights, racism, complaints about Garda conduct and policing oversight. Choose the service that matches what you need.</p></div>
  <div class="support-grid">${services.map(service=>`<article class="support-card" id="rights-support-${service.id}" tabindex="-1" data-support="${service.id}">
   <p class="support-kind">${service.kind}</p>
   <header class="support-organisation" dir="ltr">
    <div class="support-logo"><img src="${new URL(service.logo.file,logoDirectory).href}" width="${service.logo.width}" height="${service.logo.height}" alt="" decoding="async"></div>
    <h3 lang="en-IE" dir="ltr" data-no-translate>${service.name}<span>${service.fullName}</span></h3>
   </header>
   <p class="support-description">${service.description}</p>
   <a class="support-link" href="${service.url}" target="_blank" rel="noopener noreferrer"><span>${service.action}</span><span aria-hidden="true">↗</span></a>
  </article>`).join('')}</div>
  
 </section>`;
}

export function supportRecap(siteRole='public'){
 const href=siteRole==='garda'?'../#rights/support':'#rights/support';
 return `<aside class="support-recap" aria-labelledby="support-recap-heading"><div><h2 id="support-recap-heading">Need information or support after a real encounter?</h2><p>Find legal information, Garda complaint guidance and independent policing oversight.</p></div><a class="primary secondary"${siteRole==='garda'?' data-support-crosslink':''} href="${href}">Find advice or support</a></aside>`;
}
