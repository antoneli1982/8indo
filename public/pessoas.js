'use strict';
let peopleRows = [];
let stopMembershipWatch;
function watchMembership(){
 if(stopMembershipWatch)stopMembershipWatch();
 const user=firebase.auth().currentUser;
 if(!user||user.email===masterMail)return;
 const ref=firebase.database().ref('members/'+user.uid);
 const previous=operator;
 const invalidate=async()=>{stopMembershipWatch?.();await firebase.auth().signOut();location.reload()};
 const listener=ref.on('value',snapshot=>{
  const row=snapshot.val();
  if(!row||row.login!==previous.login||row.company!==previous.company||!!row.master!==!!previous.master)invalidate();
 },invalidate);
 stopMembershipWatch=()=>{ref.off('value',listener);stopMembershipWatch=null};
}
function peopleButton(action,label,id='',primary=false){
 return '<button type="button" class="btn'+(primary?' primary':'')+'" data-portal="'+action+'" data-id="'+attr(id)+'">'+esc(label)+'</button>';
}
const peopleBack=()=>peopleButton('people','Voltar às pessoas');
function companyOptions(value){
 return '<option value="">Selecione a empresa</option>'+companies.map(c=>'<option value="'+attr(c.id)+'" '+(c.id===value?'selected':'')+'>'+esc(c.name+' · '+c.code)+'</option>').join('');
}
function companyForPerson(row){return companies.find(c=>c.id===row.company)}
function drawPeople(filter=''){
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const current=firebase.auth().currentUser.uid;
 const rows=peopleRows.filter(row=>normalize([row.name,row.login,row.email,row.master?'Master':'Cliente',companyForPerson(row)?.name,companyForPerson(row)?.code].join(' ')).includes(normalize(filter.trim())));
 document.querySelector('#peopleList').innerHTML=rows.map(row=>{
  const company=companyForPerson(row);
  const scope=row.master?'Todas as empresas':company?company.name+' · '+company.code:'Empresa indisponível';
  const locked=row.uid==='primary'||row.uid===current;
  return '<article class="hub-client"><div class="grow"><small>'+esc(row.master?'Master':'Cliente')+'</small><h3>'+esc(row.name||row.login)+'</h3><p>'+esc(scope)+'</p><small>'+esc([row.name?row.login:'',row.email].filter(Boolean).join(' · '))+'</small></div><div class="actions">'+(locked?'<small>Acesso protegido</small>':peopleButton('personEdit','Editar',row.uid)+peopleButton('personRemove','Excluir',row.uid))+'</div></article>';
 }).join('')||'<p>Nenhuma pessoa encontrada.</p>';
}
async function managePeople(action,id){
 if(action==='people'){
  const members=(await firebase.database().ref('members').get()).val()||{};
  peopleRows=[{uid:'primary',login:masterLogin,email:masterMail,master:true},...Object.entries(members).map(([uid,row])=>({...row,uid})).sort((a,b)=>a.login.localeCompare(b.login,'pt-BR'))];
  portalPage('Pessoas cadastradas','');
  document.querySelector('#view').innerHTML='<main class="company-hub"><header class="hub-hero"><div><h1>Pessoas cadastradas</h1><div class="hub-buttons">'+peopleButton('personNew','Incluir pessoa')+peopleButton('home','Painel de empresas')+'</div></div></header><section class="hub-directory"><label class="field">Buscar pessoa ou empresa<input type="search" id="peopleSearch"></label><div class="hub-grid" id="peopleList"></div></section><p id="portalerror" role="alert"></p></main>';
  drawPeople();document.querySelector('#peopleSearch').oninput=e=>drawPeople(e.target.value);return;
 }
 const creating=action==='personNew';
 const row=peopleRows.find(r=>r.uid===id);
 if(!creating&&(!row||row.uid==='primary'||row.uid===firebase.auth().currentUser.uid))throw Error('Este acesso é protegido.');
 const uidField='<input type="hidden" name="uid" value="'+attr(id||'')+'">';
 if(action==='personRemove'){
  portalPage('Excluir acesso',box('personDelete',uidField+'<p>Excluir o acesso de <strong>'+esc(row.login)+'</strong> ao 8 IN DO? Os projetos da empresa serão preservados.</p>','Confirmar exclusão')+peopleBack());return;
 }
 const isMaster=!!row?.master;
 const fields=creating?creFields():input('Usuário','login',row.login,'text',true)+'<small>Ao alterar o usuário, a pessoa deve entrar uma vez com seu e-mail para ativar o novo login.</small>';
 portalPage(creating?'Incluir pessoa':'Editar pessoa',box(creating?'personAdd':'personSave',uidField+input('Nome','name',row?.name||'')+fields+'<label class="field">Perfil<select name="role"><option value="client">Cliente</option><option value="master" '+(isMaster?'selected':'')+'>Master</option></select></label><label class="field" id="personCompany">Empresa<select name="company">'+companyOptions(row?.company)+'</select></label><small id="masterScope">Master pode administrar todas as empresas e pessoas.</small>',creating?'Incluir pessoa':'Salvar alterações')+peopleBack());
 const role=document.querySelector('[name="role"]');
 const toggle=()=>{const master=role.value==='master';document.querySelector('#personCompany').hidden=master;document.querySelector('[name="company"]').disabled=master;document.querySelector('[name="company"]').required=!master;document.querySelector('#masterScope').hidden=!master};
 role.onchange=toggle;toggle();
}
async function savePerson(action,v){
 if(!operator?.master)throw Error('Acesso exclusivo do Master.');
 const master=v.role==='master';
 if(action!=='personDelete'&&!master&&!companies.some(c=>c.id===v.company))throw Error('Selecione uma empresa cadastrada.');
 if(action==='personAdd'){await registerClient(master?'master':'user',v);return}
 const row=peopleRows.find(r=>r.uid===v.uid);
 if(!row||row.uid==='primary'||row.uid===firebase.auth().currentUser.uid)throw Error('Este acesso é protegido.');
 const ref=firebase.database().ref('members/'+row.uid);
 const login=v.login?.trim().toLowerCase();
 if(action==='personSave'&&(!login||login===masterLogin||(login.includes('@')&&login!==row.email&&login!==row.login)))throw Error('Confira o usuário informado.');
 await ref.get();
 let matched=false;
 const result=await ref.transaction(current=>{
  matched=false;
  if(!current)return null;
  if(['login','company','master','name'].some(key=>current[key]!==row[key]))return;
  matched=true;
  if(action==='personDelete')return null;
  const next={...current,login,name:v.name.trim()};
  if(master){next.master=true;delete next.company}else{next.company=v.company;delete next.master}
  return next;
 },undefined,false);
 if(!result.committed||!matched)throw Error('O cadastro mudou em outra tela. Volte à lista e confira os dados.');
}
