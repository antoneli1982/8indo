'use strict';
let operator=null,companies=[],tenant=null;
function companyBadge(c){return c.logo?`<img class="companylogo" src="${attr(c.logo)}" alt="">`:`<span class="tile blue">${ico('box')}</span>`}
function brandTenant(){if(!tenant)return;const brand=document.querySelector('.brand');brand.innerHTML=companyBadge(tenant)+`<div class="breakword"><strong>${esc(tenant.name)}</strong><small>${esc(tenant.code)} · 8 IN DO</small></div>`;
document.querySelector('.footstamp').innerHTML=esc(operator.login);document.querySelector('.sidefoot').insertAdjacentHTML('beforeend',`<div class="stack tight">${operator.master?'<button class="nav" data-portal="home">Painel de empresas</button>':''}<button class="nav" data-portal="logout">Sair</button></div>`)}
function portalPage(title,content){close();document.body.classList.add('portal');document.body.classList.remove('menuopen');$('#side').innerHTML='';$('#top').innerHTML=`<strong>8 IN DO · 8D em ação</strong>${operator?'<button class="btn" data-portal="logout">Sair</button>':''}`;if(!operator){
 const formTitle=title.startsWith('Acesso')?'Entrar no painel':title;
 $('#view').innerHTML=`<div class="entry"><section class="entry-art"><div class="entry-brand"><img src="mark.svg" alt="">8 IN DO</div><div><small>Gestão da qualidade</small><h2>8D em ação</h2><p>Com Henry 8D</p></div></section><section class="entry-pane"><h1>${esc(formTitle)}</h1>${content}<p id="portalerror" class="alerttext" role="alert"></p></section></div>`;
 return;
 }$('#view').innerHTML=`<div class="card pad stack portalbox"><h1>${esc(title)}</h1>${content}<p id="portalerror" class="alerttext" role="alert"></p></div>`}
function box(name,body,label){return `<form class="stack" data-portalform="${name}">${body}<button class="btn primary">${label}</button></form>`}
function login(){portalPage('Acesso à empresa',box('login',input('Usuário ou e-mail','login','','text',true)+input('E-mail de referência (se usar o nome de usuário)','email','','email',false)+input('Senha','password','','password',true),'Entrar')+'<button class="linkbtn" data-portal="recover">Primeiro acesso do Master ou esqueci minha senha</button>')}
function recover(){portalPage('Recuperar acesso',box('recover',input('E-mail de referência','email','','email',true),'Solicitar link por e-mail')+'<button class="linkbtn" data-portal="login">Voltar ao login</button>')}
const creFields=()=>input('Usuário','login','','text',true)+input('E-mail de referência','email','','email',true)+input('Senha inicial (mínimo de 10 caracteres)','password','','password',true);
async function companyHome(){await flushDraft();records=[];tenant=null;document.querySelector('#print').replaceChildren();companies=await apiCall('companies');portalPage('Painel de empresas',`<div class="section-head"><p>Sênior Master · ${esc(operator.login)}</p><button class="btn primary" data-portal="create">Novo cliente</button></div>${companies.map(c=>`<div class="card pad stack"><div class="row">${companyBadge(c)}<div class="grow"><b>${esc(c.name)}</b><p class="hint">${esc(c.code)}</p></div></div><div class="actions"><button class="btn primary" data-portal="open" data-id="${c.id}">Abrir painéis</button><button class="btn" data-portal="user" data-id="${c.id}">Criar login</button></div></div>`).join('')||empty('Cadastre a primeira empresa para liberar os painéis.')}`)}
async function openTenant(id){tenant=companies.find(c=>c.id===id);if(!tenant)throw Error('Empresa indisponível.');records=await loadProjects();mode='real';activeId='';stage=records.length?current(selected()):0;document.body.classList.remove('portal');nav('dash')}
async function openPortal(){theme=pref('theme')||'light';document.documentElement.dataset.theme=theme;if(location.hash.startsWith('#reset=')){const t=location.hash.slice(7);history.replaceState(null,'',location.pathname);portalPage('Definir nova senha',box('reset',`<input type="hidden" name="token" value="${attr(t)}">`+input('Nova senha (mínimo de 10 caracteres)','password','','password',true),'Salvar senha'));return}
try{operator=await apiCall('me')}catch{login();return}companies=await apiCall('companies');if(operator.master)await companyHome();else await openTenant(operator.company)}
async function portalClick(b){const k=b.dataset.portal;if(k==='logout'){await flushDraft();await apiCall('logout',{});location.reload();return}if(k==='login')login();if(k==='recover')recover();if(k==='home')await companyHome();if(k==='open')await openTenant(b.dataset.id);if(k==='create')portalPage('Novo cliente',box('company',input('Nome da empresa','name','','text',true)+input('Código da empresa','code','','text',true)+'<label class="field">Logo da empresa (até 1 MB)<input type="file" name="logoFile" accept="image/png,image/jpeg,image/webp"></label><h3>Primeiro acesso do cliente</h3>'+creFields(),'Cadastrar cliente e usuário')+'<button class="linkbtn" data-portal="home">Voltar às empresas</button>');
if(k==='user'){const c=companies.find(c=>c.id===b.dataset.id);portalPage('Criar login',box('user',`<p>${esc(c.name)} · ${esc(c.code)}</p><input type="hidden" name="company" value="${attr(c.id)}">`+creFields(),'Criar acesso')+'<button class="linkbtn" data-portal="home">Voltar às empresas</button>')}}
function portalErr(e){const el=$('#portalerror');if(el)el.textContent=e.message;else toast(e.message)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-portal]');if(b){e.preventDefault();portalClick(b).catch(portalErr)}});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-portalform]');if(!f)return;e.preventDefault();const b=f.querySelector('button');b.disabled=true;try{const k=f.dataset.portalform,v=Object.fromEntries(new FormData(f));if(k==='company'){const file=v.logoFile;delete v.logoFile;if(file?.size){if(file.size>1048576)throw Error('Escolha uma logo de até 1 MB.');v.logo=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Falha ao ler a logo.'));r.readAsDataURL(file)})}}
await apiCall(k,v);if(k==='recover'){portalPage('Confira seu e-mail','<p>Se o endereço estiver cadastrado, você receberá um link para definir a senha.</p><button class="btn" data-portal="login">Voltar ao login</button>')}else if(k==='reset'){login();toast('Senha definida. Entre com seu usuário.')}else if(k==='login'){await openPortal()}else{await companyHome();toast('Cadastro concluído.')}}catch(e){portalErr(e)}finally{b.disabled=false}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
openPortal().catch(portalErr);

let refreshingShared=false;
async function refreshSharedDashboard(){
 if(refreshingShared||document.hidden||busy||!tenant||!operator||document.querySelector('dialog[open]')||!['dash','projects','actions'].includes(screen)||document.activeElement?.matches('input,select,textarea'))return;
 const company=tenant.id,view=screen;refreshingShared=true;
 try{const data=await loadProjects();if(tenant?.id!==company||screen!==view||busy||document.querySelector('dialog[open]')||document.activeElement?.matches('input,select,textarea'))return;
 const versions=rows=>JSON.stringify(rows.map(p=>[p.id,p.rev]).sort());
 if(versions(data)!==versions(records)){records=data;render()}
 }catch(e){if(operator)toast('Não foi possível atualizar o painel. Nova tentativa em 30 segundos.')}finally{refreshingShared=false}
}
setInterval(refreshSharedDashboard,30000);
window.addEventListener('focus',refreshSharedDashboard);
