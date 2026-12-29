// These public characters have individual transparent images. The original
// nine public characters still use their cells in the shared artwork.
const portraits=new Map([
 ['public-10',{file:'nia-public-20261123.webp',feet:1222}],
 ['public-11',{file:'harjit-public-20261229.webp',feet:1221}]
]);
// Align each image's measured soles to the same 97.5% floor as the atlases.
const width=1254,height=1254,frame=1300,centre=627,foot=frame*.975;
export function publicArtwork(character){
 const portrait=portraits.get(character?.id);
 if(!portrait)return null;
 const {file,feet}=portrait;
 return {
  src:new URL('../assets/characters/'+file,import.meta.url).href,
  width,height,
  style:`left:${-(centre-frame/2)/frame*100}%;top:${-(feet-foot)/frame*100}%;width:${width/frame*100}%;height:${height/frame*100}%;clip-path:inset(0%)`
 };
}
