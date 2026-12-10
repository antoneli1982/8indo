'use strict';

function henryUserId(){
 const user=firebase.auth().currentUser;
 if(!user||!operator)throw Error('Entre no painel para conversar com Henry.');
 return user.uid;
}
function henryScope(project){
 return {uid:henryUserId(),company:tenant?.id||'_master',project:project?.id||null};
}
function henryScopeKey(scope){return JSON.stringify([scope.uid,scope.company,scope.project])}
function henryPersonalPrefix(scope){
 return '8indo.henry.personal.v1.'+encodeURIComponent(henryScopeKey(scope))+'.';
}
function ensureHenryOwner(scope){
 if(scope.uid!==henryUserId())throw Error('A sessão mudou. Entre novamente.');
}
function observeHenry(scope,limit,receive,failed){
 ensureHenryOwner(scope);
 if(!scope.project){
  const prefix=henryPersonalPrefix(scope);
  const read=()=>{
   try{
    const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort().slice(-limit-1);
    receive(keys.map(k=>JSON.parse(localStorage.getItem(k))).filter(Boolean),null);
   }catch(e){failed(e)}
  };
  const sync=e=>{if(!e.key||e.key.startsWith(prefix))read()};
  window.addEventListener('storage',sync);window.addEventListener('henry-personal-save',read);read();
  return ()=>{window.removeEventListener('storage',sync);window.removeEventListener('henry-personal-save',read)};
 }
 const ref=firebase.database().ref('companies/'+scope.company+'/projects/'+scope.project);
 const listener=ref.on('value',snap=>{
  try{const row=snap.val();if(!row||row.deleted)throw Error('Projeto indisponível.');const p=JSON.parse(row.body);receive(p.chats||[],p)}catch(e){failed(e)}
 },failed);
 return ()=>ref.off('value',listener);
}
async function saveHenryTurn(scope,turn){
 ensureHenryOwner(scope);
 if(!scope.project){
  localStorage.setItem(henryPersonalPrefix(scope)+turn.id,JSON.stringify(turn));
  window.dispatchEvent(new Event('henry-personal-save'));return;
 }
 const ref=firebase.database().ref('companies/'+scope.company+'/projects/'+scope.project);
 // A consulta também pode terminar depois de o operador fechar a janela.
 const keepCached=ref.on('value',()=>{});
 let row;
 try{
  await ref.get();
  const transaction=await ref.transaction(current=>{
   if(!current||current.deleted)return;
   const p=JSON.parse(current.body);
   if((p.chats||[]).some(c=>c.id===turn.id))return;
   p.chats=[...(p.chats||[]),turn];p.rev=current.rev+1;p.updated=stamp();
   return {...current,rev:p.rev,body:JSON.stringify(p)};
  },undefined,false);
  row=(transaction.committed?transaction.snapshot:await ref.get()).val();
 }finally{ref.off('value',keepCached)}
 if(!row||row.deleted)throw Error('O projeto ficou indisponível.');
 const saved=JSON.parse(row.body);
 if(!saved.chats.some(c=>c.id===turn.id))throw Error('A mensagem ainda não foi sincronizada.');
 if(tenant?.id!==scope.company||firebase.auth().currentUser?.uid!==scope.uid)return;
 const local=records.find(p=>p.id===scope.project);
 // Keep optimistic concurrency for an operator who has a dirty form from an older revision.
 const dirty=document.querySelector('#view form[data-dirty="1"]');
 if(local&&saved.rev>=local.rev&&(!dirty||saved.rev===local.rev+1))
  records=records.map(p=>p.id===saved.id?saved:p);
}
