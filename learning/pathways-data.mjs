// Curated sequences of existing situations. These are learning objectives,
// not claims that completion establishes competence or real-world outcomes.
export const pathways = [
 {id:'rights',title:'Understanding your rights',
  objective:'Practise asking about the purpose of an encounter, the power being used and the support available.',
  sequence:'Begin with a street enquiry, then examine a search, an arrest and communication in custody.',
  encounters:['public-street','public-search','public-arrest','public-custody']},
 {id:'equality',title:'Equality and discrimination',
  objective:'Examine the stated facts, question assumptions and consider how treatment can be challenged.',
  sequence:'Compare different community settings before examining descriptions and assumptions in Garda decisions.',
  encounters:['discrimination-race','discrimination-disability','garda-description','garda-colleague']},
 {id:'professional',title:'Professional decision-making',
  objective:'Separate observations from assumptions, review grounds and reconsider decisions when information changes.',
  sequence:'Move from a street enquiry to a proposed search, new evidence and supervisory review.',
  encounters:['garda-street','garda-search','garda-new-evidence','garda-supervision']},
 {id:'communication',title:'Communication and understanding',
  objective:'Practise clarifying what is happening and checking age, understanding and support needs.',
  sequence:'Start with a clear enquiry, then explore communication and encounters involving young people.',
  encounters:['public-street','garda-communication','public-young-person','garda-young-person']},
 {id:'community',title:'Community learning',
  objective:'Connect individual experiences with questions for discussion, support and collective review.',
  sequence:'Consider reporting treatment, housing assistance and witnessing discrimination before reviewing search figures together.',
  encounters:['public-fair-treatment','discrimination-housing-assistance','discrimination-colleague-race','garda-supervision']}
];

export function pathwayFor(id){return pathways.find(pathway=>pathway.id===id);}

// A saved return route remains narrowly validated just like existing catalogue
// routes. No arbitrary URL, external origin or unknown pathway enters storage.
export function validPathwayReturn(value,encounterId){
 if(typeof value!=='string')return false;
 const match=/^#pathways\/([a-z]+)\/(public|garda)$/.exec(value);
 return !!match&&!!pathwayFor(match[1])?.encounters.includes(encounterId);
}
