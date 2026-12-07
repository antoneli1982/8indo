'use strict';
let operator=null,companies=[],tenant=null;
function companyBadge(c){return c.logo?`<img class="companylogo" ${/\bsese\b/.test(norm(c.name+' '+c.code))?'style="background:transparent;border:0;box-shadow:none;filter:url(#sese-ink)"':''} src="${attr(c.logo)}" alt="">`:`<span class="tile blue">${ico('box')}</span>`}
function brandTenant(){if(!tenant)return;const brand=document.querySelector('.brand');brand.innerHTML=companyBadge(tenant)+`<div class="breakword"><strong>${esc(tenant.name)}</strong><small>${esc(tenant.code)} · 8 IN DO</small></div>`;
document.querySelector('.footstamp').innerHTML=esc(operator.login);document.querySelector('.sidefoot').insertAdjacentHTML('beforeend',`<div class="stack tight">${operator.master?'<button class="nav" data-portal="home">Painel de empresas</button>':''}<button class="nav" data-portal="logout">Sair</button></div>`)}
function portalPage(title,content){close();document.body.classList.add('portal');document.body.classList.remove('menuopen');$('#side').innerHTML='';$('#top').innerHTML=`<strong>8 IN DO · 8D em ação</strong>${operator?henryTab()+'<button class="btn" data-portal="logout">Sair</button>':''}`;if(!operator){
 const formTitle=title.startsWith('Acesso')?'Entrar no painel':title;
 $('#view').innerHTML=`<div class="entry"><section class="entry-art"><div class="entry-brand"><img src="mark.svg" alt="">8 IN DO</div><div><small>Gestão da qualidade</small><h2>8D em ação</h2><p>Com Henry 8D</p></div></section><section class="entry-pane"><h1>${esc(formTitle)}</h1>${content}<p id="portalerror" class="alerttext" role="alert"></p></section></div>`;
 return;
 }$('#view').innerHTML=`<div class="card pad stack portalbox"><h1>${esc(title)}</h1>${content}<p id="portalerror" class="alerttext" role="alert"></p></div>`}
function box(name,body,label){return `<form class="stack" data-portalform="${name}">${body}<button class="btn primary">${label}</button></form>`}
function passwordField(label,autocomplete){
 return '<div class="secret-wrap"><label class="field">'+esc(label)+'<input type="password" name="password" autocomplete="'+autocomplete+'" required></label><button type="button" class="eye-toggle" aria-label="Mostrar senha" aria-pressed="false"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="eye-slash" d="m3 3 18 18"/></svg></button></div>';
}
document.addEventListener('click',event=>{
 const toggle=event.target.closest('.eye-toggle');
 if(!toggle)return;
 const field=toggle.parentElement.querySelector('input'),show=field.type==='password';
 field.type=show?'text':'password';
 toggle.setAttribute('aria-pressed',String(show));
 toggle.setAttribute('aria-label',show?'Ocultar senha':'Mostrar senha');
});
function login(){portalPage('Acesso à empresa',box('login',input('Código da empresa (opcional para Master)','code')+input('Usuário ou e-mail','login','','text',true)+passwordField('Senha','current-password'),'Entrar')+'<button class="linkbtn" data-portal="recover">Esqueci a senha</button>')}
function recover(){portalPage('Recuperar acesso',box('recover',input('E-mail de recuperação','email','','email',true),'Solicitar link por e-mail')+'<button class="linkbtn" data-portal="login">Voltar ao login</button>')}
const creFields=()=>input('Usuário','login','','text',true)+input('E-mail de recuperação','email','','email',true)+passwordField('Senha provisória (mínimo de 6 caracteres)','new-password')+'<small>No primeiro acesso, a senha provisória envia um link ao e-mail cadastrado. A pessoa precisa definir sua senha antes de abrir o painel.</small>';
async function companyHome(){
 await flushDraft();
 records=[];tenant=null;document.querySelector('#print').replaceChildren();
 companies=await apiCall('companies');
 portalPage('Painel de empresas','');
 $('#top').innerHTML='<div class="admin-brand"><img src="mark.svg" alt=""><b>8 IN DO</b><span>8D em ação</span></div>'+henryTab()+'<button class="btn" data-portal="logout">Sair</button>';
 $('#view').innerHTML=`<div class="company-hub"><header class="hub-hero"><div><p class="hub-role">Sênior Master <span>·</span> ${esc(operator.login)}</p><h1>Painel de empresas</h1><div class="hub-buttons"><button class="btn" data-portal="create">＋ Novo cliente</button><button class="btn" data-portal="master">Novo Master</button><button class="btn" data-portal="people">Pessoas cadastradas</button></div></div></header>
 <section class="hub-directory"><div class="hub-list-head"><h2>Empresas cadastradas</h2><span class="hub-count">${companies.length}</span></div>
 ${companies.length?`<div class="hub-grid">${companies.map(c=>`<article class="hub-client"><div class="row">${companyBadge(c)}<div class="grow"><h3>${esc(c.name)}</h3><small>${esc(c.code)}</small></div></div><div class="actions"><button class="btn primary" data-portal="open" data-id="${attr(c.id)}">Abrir painéis</button><button class="btn" data-portal="user" data-id="${attr(c.id)}">Criar login</button></div></article>`).join('')}</div>`:`<div class="hub-empty"><div class="hub-empty-icon">${ico('folder',32)}</div><h3>Nenhuma empresa cadastrada</h3><p>Selecione <strong>Novo cliente</strong> para cadastrar a primeira empresa e liberar seus painéis.</p></div>`}
 </section><p id="portalerror" class="alerttext" role="alert"></p></div>`;
}
async function openTenant(id){
 const company=companies.find(c=>c.id===id);
 if(!company)throw Error('Empresa indisponível.');
 const projects=await apiCall('companies/'+id+'/projects');
 tenant=company;records=projects;mode='real';activeId='';
 const first=selected();stage=first?current(first):0;
 document.body.classList.remove('portal');nav('dash');
}
async function openPortal(){theme=pref('theme')||'light';document.documentElement.dataset.theme=theme;if(location.hash.startsWith('#reset=')){const t=location.hash.slice(7);history.replaceState(null,'',location.pathname);portalPage('Definir nova senha',box('reset',`<input type="hidden" name="token" value="${attr(t)}">`+input('Nova senha (mínimo de 6 caracteres)','password','','password',true),'Salvar senha'));return}
try{operator=await apiCall('me')}catch{login();return}watchMembership();companies=await apiCall('companies');if(operator.master)await companyHome();else await openTenant(operator.company)}
function registrationPage(kind){
 const company=kind==='company';
 const title=company?'Novo cliente':'Novo Master';
 portalPage(title,'');
 $('#view').innerHTML=`<section class="reg-page"><button class="linkbtn reg-back" data-portal="home">‹ Painel de empresas</button><header class="reg-header"><h1>${title}</h1><p>${company?'Cadastre a empresa e defina quem terá o primeiro acesso.':'Este perfil poderá acessar todas as empresas e cadastrar clientes e outros Masters.'}</p></header>
 <form data-portalform="${kind}" class="reg-form">
 ${company?`<fieldset><legend>Dados da empresa</legend><div class="reg-fields">${input('Nome da empresa','name','','text',true)}${input('Código da empresa','code','','text',true)}<label class="field reg-file">Logo da empresa · opcional<input type="file" name="logoFile" accept="image/png,image/jpeg,image/webp"><small>PNG, JPG ou WebP de até 1 MB</small></label></div></fieldset>`:''}
 <fieldset><legend>${company?'Primeiro acesso do cliente':'Credenciais do Master'}</legend><div class="reg-fields">${creFields()}</div></fieldset>
 <div class="reg-result" aria-live="polite" aria-atomic="true"></div><footer><button class="btn" type="button" data-portal="home">Cancelar</button><button class="btn primary" type="submit">${company?'Cadastrar cliente e usuário':'Cadastrar Master'}</button></footer></form></section>`;
}
function registrationResult(form,ok,message){
 if(!form.isConnected)return;
 const region=form.querySelector('.reg-result');
 if(ok){
  form.replaceChildren(region);
  region.tabIndex=-1;
 }
 const title=ok?'Cadastro concluído':'Confira os dados do cadastro';
 region.innerHTML=`<div class="reg-notice ${ok?'reg-ok':'reg-no'}"><div class="reg-face"><img src="henry-blink.svg" alt="Henry 8D"></div><div><h2>${title}</h2><p>${esc(message)}</p></div></div>${ok?'<button class="btn primary" type="button" data-portal="home">Voltar ao painel de empresas</button>':''}`;
 if(ok)region.focus();else region.scrollIntoView({block:'nearest'});
}
document.addEventListener('invalid',e=>{
 const f=e.target.form;
 if(f?.classList.contains('reg-form'))registrationResult(f,false,'Preencha os campos obrigatórios e confira o formato do e-mail.');
},true);

async function portalClick(b){const k=b.dataset.portal;if(k.startsWith('person')||k==='people'){if(operator?.master)await managePeople(k,b.dataset.id);return}if(k==='logout'){await flushDraft();await apiCall('logout',{});location.reload();return}if(k==='login')login();if(k==='recover')recover();if(k==='home')await companyHome();if(k==='open')await openTenant(b.dataset.id);if(operator?.master&&(k==='create'||k==='master'))registrationPage(k==='create'?'company':'master');
if(k==='user'){const c=companies.find(c=>c.id===b.dataset.id);portalPage('Criar login',box('user',`<p>${esc(c.name)} · ${esc(c.code)}</p><input type="hidden" name="company" value="${attr(c.id)}">`+creFields(),'Criar acesso')+'<button class="linkbtn" data-portal="home">Voltar às empresas</button>')}}
function portalErr(e){const el=$('#portalerror');if(el)el.textContent=e.message;else toast(e.message)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-portal]');if(b){e.preventDefault();portalClick(b).catch(portalErr)}});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-portalform]');if(!f)return;e.preventDefault();const b=f.querySelector('.btn.primary');if(b.disabled)return;b.disabled=true;try{const k=f.dataset.portalform,v=Object.fromEntries(new FormData(f));if(k==='company'){const file=v.logoFile;delete v.logoFile;if(file?.size){if(file.size>1048576)throw Error('Escolha uma logo de até 1 MB.');v.logo=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Falha ao ler a logo.'));r.readAsDataURL(file)})}}
if(k==='personSave'||k==='personAdd'||k==='personDelete'){await savePerson(k,v);await managePeople('people');toast(k==='personDelete'?'Acesso excluído.':'Cadastro salvo.');return}
const result=await apiCall(k,v);if(k==='login'&&result?.activationSent){portalPage('Defina sua senha','<p>Enviamos um link ao seu e-mail de recuperação. Abra a mensagem, escolha uma nova senha e depois entre aqui com seu e-mail e a senha que escolheu.</p><button class="btn" data-portal="login">Voltar ao login</button>');return}if(f.classList.contains('reg-form')){registrationResult(f,true,k==='company'?v.name.trim()+' foi cadastrada com o primeiro usuário.':'O acesso Master de '+v.login.trim()+' foi cadastrado.');return}if(k==='recover'){portalPage('Confira seu e-mail','<p>Se o endereço estiver cadastrado, você receberá um link para definir a senha.</p><button class="btn" data-portal="login">Voltar ao login</button>')}else if(k==='reset'){login();toast('Senha definida. Entre com seu usuário.')}else if(k==='login'){await openPortal()}else{await companyHome();toast('Cadastro concluído.')}}catch(e){if(f.classList.contains('reg-form'))registrationResult(f,false,e.message);else portalErr(e)}finally{b.disabled=false}});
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
