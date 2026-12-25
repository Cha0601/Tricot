'use strict';
const STOCK32 = {
 async initialiser(){
  if(await DB.reglage('stock32-ajoute',false))return;
  const exist=await DB.tout('materiel');
  const lignes=[
   ...[50,80].map(x=>({type:'Câble',longueur:x,nom:'Câble interchangeable',quantite:1})),
   ...[2,2.5,3,3.5,4,5].map(x=>({type:'Aiguilles double pointe',taille:x,longueur:15,quantite:5,marque:'OMZSYK',matiere:'Acier inoxydable'}))
  ];
  for(const [i,m] of lignes.entries()){
   const similaire=exist.some(x=>x.type===m.type && Number(x.taille||0)===Number(m.taille||0) && Number(x.longueur||0)===Number(m.longueur||0));
   if(!similaire)await DB.mettre('materiel',Object.assign({id:'v32-materiel-'+i},m));
  }
  const laines=await DB.tout('laines');
  if(!laines.some(l=>/coopay/i.test(l.marque||'') && /kaki/i.test(l.couleurNom||''))) {
   await DB.mettre('laines',{id:'v32-coopay-kaki',marque:'Coopay',nom:'Mérinos 600 g',composition:'98 % mérinos, 2 % coton',couleurNom:'Kaki',couleurHex:'#B5A391',epaisseur:'',aiguilles:'',metrage:150,poids:50,pelotes:12,dateAchat:'2026-10-14',lieuAchat:'Amazon',notes:'Lot 12 x 50 g, 150 m/pelote. Épaisseur et coloris exact à confirmer sur étiquette.',emplacement:''});
  }
  await DB.regler('stock32-ajoute',true);
 }
};
