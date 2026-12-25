'use strict';
/* Correction idempotente du lot Coopay et des pointes. Ne modifie pas les fiches personnelles. */
const STOCK33 = {
 async initialiser(){
  if(await DB.reglage('stock33-ajoute',false))return;
  const old=await DB.get('laines','v32-coopay-kaki');
  const deja=await DB.tout('laines');
  // L'ancien enregistrement automatique était 12 pelotes kaki. Il n'est remplacé que s'il est inchangé.
  const automatique=old && old.pelotes===12 && old.metrage===150 && old.marque==='Coopay' && old.couleurNom==='Kaki' && !old.photo && !old.bain && !old.emplacement;
  if(automatique)await DB.suppr('laines',old.id);
  const couleurs=[['Sable clair','#D8C9BD'],['Taupe','#B4A196'],['Rose beige','#BC9186'],['Brun caramel','#986A55']];
  for(let i=0;i<couleurs.length;i++){
   const [nom,hex]=couleurs[i],id='v33-coopay-'+i;
   const similaire=deja.some(l=>l.id===id || (l.marque||'').toLowerCase()==='coopay' && (l.couleurNom||'').toLowerCase()===nom.toLowerCase());
   if(similaire)continue;
   await DB.mettre('laines',{id,marque:'Coopay',nom:'Mérinos Kaki (lot dégradé)',composition:'98 % mérinos, 2 % coton',couleurNom:nom,couleurHex:hex,epaisseur:'',aiguilles:'',metrage:150,poids:50,pelotes:3,dateAchat:'2026-10-14',lieuAchat:'Amazon',photo:'v33-coopay-photo-'+i,notes:'Lot Kaki de 12 pelotes, réparties visuellement en 4 nuances de 3. Noms descriptifs non officiels. Vérifier les étiquettes et les bains.'});
   try{
    const r=await fetch('coopay-'+(i+1)+'.jpg');if(r.ok){const b=await r.blob();const data=await new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)});await DB.mettre('photos',{id:'v33-coopay-photo-'+i,data,date:new Date().toISOString()});}
   }catch(e){console.warn('Photo Coopay indisponible',e)}
  }
  const mat=await DB.tout('materiel');
  for(const taille of [2.5,3,3.5,5,5.5,7,8]){
   if(mat.some(m=>m.type==='Pointes interchangeables'&&Number(m.taille)===taille))continue;
   await DB.mettre('materiel',{id:'v33-pointes-'+String(taille).replace('.','-'),type:'Pointes interchangeables',taille,quantite:1,nom:'Pointes pour aiguilles circulaires interchangeables',notes:'À associer aux câbles interchangeables de 50 ou 80 cm.'});
  }
  await DB.regler('stock33-ajoute',true);
 }
};
