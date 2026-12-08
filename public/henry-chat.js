'use strict';

const henryThreads=new Map(),henryLastContext=new Map();
const henryView={thread:null,unsubscribe:null,opener:null,invitation:'',menu:false,stage:null,voice:null,environment:'personal'};
function henryTab(){
 return '<button type="button" class="henry-tab" data-henry-open="top" aria-haspopup="dialog" aria-controls="henry-chat" aria-expanded="false"><img src="henry-blink.svg" alt=""><span>Henry 8D</span></button>';
}
function ensureHenryDialog(){
 if($('#henry-chat'))return;
 const d=document.createElement('dialog');d.id='henry-chat';d.setAttribute('aria-labelledby','henry-title');
 d.innerHTML='<header class="henry-head"><img src="henry-blink.svg" alt=""><div><h2 id="henry-title">Henry 8D</h2><small>Engenharia da qualidade</small></div><div class="henry-head-actions"><button type="button" class="btn" id="henry-new" title="Limpar a tela e começar outra conversa">＋ Nova conversa</button><button type="button" class="henry-close" aria-label="Fechar conversa">×</button></div></header>'+
 '<nav class="henry-environments" role="tablist" aria-label="Ambiente de conversa"><button type="button" role="tab" aria-selected="true" data-henry-env="personal">Pessoal · individual</button><button type="button" role="tab" aria-selected="false" data-henry-env="project">Por projeto · equipe</button></nav>'+
 '<section class="henry-settings"><label class="henry-company-field" hidden><span>Empresa</span><select id="henry-company-pick" aria-label="Empresa do projeto"></select></label><div class="henry-settings-row"><label class="henry-context"><span class="henry-project-label">Projeto</span><select id="henry-scope" aria-label="Projeto da conversa"></select></label><button class="henry-mode" type="button" aria-controls="henry-setup"></button></div><p id="henry-project-hint" class="henry-project-hint" hidden></p><div id="henry-stage-settings" class="henry-stage-settings" hidden><strong id="henry-stage-label"></strong><label>Campo <select id="henry-stage-field" aria-label="Campo da etapa"></select></label></div><div class="henry-setup" id="henry-setup" hidden><p id="henry-setup-text"></p><button type="button" class="btn" id="henry-load">Baixar IA local · cerca de 550 MB</button></div></section>'+
 '<div class="henry-log" id="henry-log" role="log" aria-label="Histórico da conversa" aria-live="polite" aria-relevant="additions"></div>'+
 '<form class="henry-compose" id="henry-compose"><div class="henry-inputbar"><textarea id="henry-input" maxlength="6000" rows="1" aria-label="Mensagem para Henry" placeholder="Escreva para o Henry…" required></textarea><button type="button" id="henry-dictate" class="henry-dictate" aria-pressed="false" title="Ditar mensagem em português" hidden>Ditar</button><button class="henry-send" type="submit" aria-label="Enviar mensagem">'+ico('go',20)+'</button></div><div class="henry-meta"><span id="henry-status" role="status"></span><span class="henry-shortcut">Shift + Enter para nova linha</span></div></form>';
 document.body.append(d);
 d.addEventListener('cancel',e=>{if(henryView.stage?.saving||henryView.loadingCompany)e.preventDefault()});
 $('.henry-close').onclick=()=>d.close();
 $('#henry-stage-field').onchange=e=>{const ctx=henryView.stage;if(!ctx)return;ctx.field=e.target.value===''?null:Number(e.target.value);ctx.waiting=null;if(ctx.field!=null){ctx.fill=true;henryView.invitation=henryStageFields[ctx.stage][ctx.field][1]}else henryView.invitation='';drawHenry(henryView.thread,'bottom');$('#henry-input').focus()};
 $('#henry-dictate').hidden=!henryVoiceEngine();$('#henry-dictate').onclick=()=>void dictateHenry();
 $('#henry-new').onclick=()=>{const t=henryView.thread;if(!t||t.pending||t.creation||t.loading||t.denied)return;if(!confirm('Começar uma nova conversa? O histórico anterior ficará guardado e o projeto não será alterado.'))return;t.cutoff=stamp();try{localStorage.setItem('8indo.henry.cutoff.'+t.key,t.cutoff)}catch{}t.showArchive=false;t.draft='';stopHenryVoice();if(henryView.stage){henryView.stage.waiting=null;henryView.stage.issue=null}henryView.invitation='';$('#henry-input').value='';$('#henry-input').style.height='auto';drawHenry(t,'bottom');$('#henry-input').focus()};
 d.addEventListener('close',()=>{
  if(henryView.thread)henryView.thread.draft=$('#henry-input').value;
  stopHenryVoice();henryView.stage=null;henryView.unsubscribe?.();henryView.unsubscribe=null;henryView.thread=null;henryView.invitation='';
  document.querySelectorAll('.henry-tab').forEach(b=>b.setAttribute('aria-expanded','false'));
  if(henryView.opener?.isConnected)henryView.opener.focus();
 });
 $('#henry-compose').onsubmit=e=>{e.preventDefault();void sendHenry()};
 $('#henry-input').oninput=e=>{
  if(henryView.thread)henryView.thread.draft=e.target.value;
  e.target.style.height='auto';e.target.style.height=Math.min(110,e.target.scrollHeight)+'px';updateHenryStatus();
 };
 $('#henry-input').onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&!matchMedia('(pointer:coarse)').matches){
   e.preventDefault();if(!henryView.thread?.pending)$('#henry-compose').requestSubmit();
  }
 };
 document.querySelectorAll('[data-henry-env]').forEach(b=>b.onclick=()=>{if(b.dataset.henryEnv==='personal'){henryView.pickCompany=false;selectHenryThread(null)}else changeHenryEnvironment('project')});
 $('#henry-company-pick').onchange=async e=>{
  const select=e.currentTarget,id=select.value,t=henryView.thread;
  if(!id||henryView.loadingCompany)return;
  henryView.loadingCompany=true;updateHenryStatus();
  try{
   await openTenant(id);
   henryView.pickCompany=false;
   const first=list()[0];
   if(first)selectHenryThread(first);else showHenryProjectPicker();
   henryView.opener=document.querySelector('#top [data-henry-open]');
  }catch(error){if(t)t.error=error.message||'Falha ao carregar projetos. Selecione a empresa novamente.';select.value=tenant?.id||''}
  finally{henryView.loadingCompany=false;updateHenryStatus();if(!$('#henry-input').disabled)$('#henry-scope').focus()}
 };
 $('#henry-scope').onchange=e=>{const p=list().find(x=>x.id===e.target.value);if(p){selectHenryThread(p);$('#henry-input').focus()}else showHenryProjectPicker()};
 $('.henry-mode').onclick=()=>{henryView.menu=!henryView.menu;updateHenryModelUI()};
 $('#henry-load').onclick=()=>void loadHenryModel();
 $('#henry-log').onclick=e=>{
  const suggestion=e.target.closest('[data-henry-suggest]');
  if(suggestion){$('#henry-input').value=suggestion.dataset.henrySuggest;void sendHenry();return}
  const t=henryView.thread;if(!t)return;
  const tool=e.target.closest('[data-henry-tool]');if(tool){void applyHenryTool(t,tool.dataset.henryTool);return}
  const apply=e.target.closest('[data-henry-apply]');if(apply){void applyHenryStage(t,apply.dataset.henryApply);return}
  if(e.target.closest('[data-henry-archive]')){t.showArchive=!t.showArchive;drawHenry(t,'bottom');return}
  const created=e.target.closest('[data-henry-project]');
  if(created){void openCreatedHenryProject(t,created.dataset.henryProject,created.dataset.destination).catch(err=>{t.error=err.message;drawHenry(t)});return}
  if(e.target.closest('[data-henry-create]')){void commitHenryCreation(t,$('#henry-log [data-henry-company]')?.value);return}
  if(e.target.closest('[data-henry-cancel]')&&!t.savingProject){t.creation=null;t.error='';persistHenryCreation(t);drawHenry(t);return}
  if(e.target.closest('[data-henry-older]')){t.limit+=50;observeOpenHenry(t,true)}
  const retry=e.target.closest('[data-henry-retry]');if(retry)void syncHenry(t,retry.dataset.henryRetry);
 };
 document.addEventListener('henry-model-change',updateHenryModelUI);
}
function rememberOutbox(t){
 try{
  const key='8indo.henry.unsent.'+t.key;
  if(t.outbox.size)sessionStorage.setItem(key,JSON.stringify([...t.outbox.values()].map(x=>x.turn)));else sessionStorage.removeItem(key);
 }catch{}
}
function getHenryThread(project){
 const scope=henryScope(project),key=henryScopeKey(scope);
 if(!henryThreads.has(key)){
  const t={scope,key,project,turns:project?.chats||[],confirmed:new Map(),outbox:new Map(),draft:'',limit:50,loading:true,pending:null,error:''};
  try{for(const turn of JSON.parse(sessionStorage.getItem('8indo.henry.unsent.'+key)||'[]'))if(turn.id&&turn.q&&turn.text)t.outbox.set(turn.id,{turn,state:'retry'})}catch{}
  try{t.cutoff=localStorage.getItem('8indo.henry.cutoff.'+key)||''}catch{}t.showArchive=false;
  t.creation=restoreHenryCreation(t);henryThreads.set(key,t);
 }
 return henryThreads.get(key);
}
function henryTimeline(t,includeArchive=false){
 const rows=new Map();
 t.turns.forEach((turn,n)=>{if(typeof turn.q==='string'&&typeof turn.text==='string')rows.set(turn.id||'old-'+n,turn)});
 for(const [id,turn] of t.confirmed)rows.set(id,turn);
 for(const [id,item] of t.outbox)rows.set(id,item.turn);
 return [...rows.values()].filter(turn=>includeArchive||!t.cutoff||String(turn.at||'')>t.cutoff).sort((a,b)=>String(a.at||'').localeCompare(String(b.at||''))||String(a.id||'').localeCompare(String(b.id||'')));
}
function updateHenryModelUI(){
 if(!$('#henry-chat')?.open)return;
 const state=henryModel.state;
 const label=henryModel.native?'IA do navegador':state==='ready'?'IA no aparelho':state==='loading'?(henryModel.progress==null?'Preparando IA…':'Baixando IA · '+henryModel.progress+'%'):'Base 8D · ativar IA';
 $('.henry-mode').textContent=label+' ▾';$('.henry-mode').setAttribute('aria-expanded',String(henryView.menu));
 $('#henry-setup').hidden=!henryView.menu;
 $('#henry-setup-text').textContent=henryModel.message||(state==='ready'||henryModel.native?'O modelo usa a conversa e as referências encontradas no aparelho.':state==='loading'?'Você pode continuar conversando durante o carregamento.':'Henry consulta o método, os '+(window.CASES||[]).length+' casos e '+henryMemory.length+' notas técnicas salvas de ASQ, Lean Enterprise Institute e NIST. Revisão: 06/12/2026. Pergunte “Quais fontes você usa?” para consultar as referências. O modelo opcional redige respostas no aparelho.');
 $('#henry-load').hidden=state!=='base'||henryModel.native||!window.Worker||!window.WebAssembly;
}
function updateHenryStatus(){
 const t=henryView.thread;if(!t||!$('#henry-chat')?.open)return;
 $('#henry-status').textContent=t.error||(t.pending?'Henry está analisando…':t.loading?'Carregando histórico…':t.scope.project?'Projeto · conversa compartilhada com a equipe':'Pessoal · salva neste navegador');
 updateHenryStageUI(t);
 const switching=!!henryView.loadingCompany;
 $('#henry-company-pick').disabled=switching||!!henryView.stage?.saving||!!t.pending||!!t.creation||!!t.toolSaving;
 $('.henry-close').disabled=$('#henry-scope').disabled=$('#henry-stage-field').disabled=switching||!!henryView.stage?.saving;
 if(switching)$('#henry-status').textContent='Carregando projetos da empresa…';
 $('#henry-new').disabled=!!henryView.stage?.saving||!!t.pending||!!t.creation||t.loading||t.denied;
 $('.henry-send').disabled=switching||!!henryView.stage?.saving||!!t.pending||!!t.creation||t.denied||!$('#henry-input').value.trim();
}
function henrySources(turn){
 const cases=(Array.isArray(turn.refs)?turn.refs:[]).map(id=>window.CASES?.find(c=>String(c.id)===String(id))).filter(Boolean);
 const links=(Array.isArray(turn.sourceKeys)?turn.sourceKeys:[]).map(key=>henryReferences.find(r=>r.key===key)).filter(Boolean);
 const web=turn.web&&Number.isSafeInteger(turn.web.id)&&turn.web.id>0?turn.web:null;
 if(!cases.length&&!links.length&&!web)return '';
 return '<details><summary>Referências</summary>'+cases.map(c=>'<p><b>Caso '+esc(c.id)+' · dossiê, p. '+esc(c.page)+'</b><br>'+esc(c.problem)+'<br>'+esc(c.cause)+'<br>'+esc(c.action)+'</p>').join('')+
  links.map(r=>'<a href="'+attr(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+'</a>').join('')+
  (web?'<a href="https://pt.wikipedia.org/?curid='+web.id+'" target="_blank" rel="noopener noreferrer">Wikipédia · '+esc(web.title)+'</a>':'')+'</details>';
}
function henryBubble(text,who,mine=false,extra=''){
 return '<div class="henry-line'+(mine?' mine':'')+'"><span class="henry-author">'+esc(who)+'</span><div class="henry-bubble">'+esc(text)+'</div>'+extra+'</div>';
}
function drawHenry(t,scroll='keep'){
 if(henryView.thread!==t||!$('#henry-chat')?.open)return;
 const log=$('#henry-log'),oldHeight=log.scrollHeight,oldTop=log.scrollTop,bottom=oldHeight-oldTop-log.clientHeight<85;
 const turns=henryTimeline(t,t.showArchive);
 t.stageCancelAt=turns.filter(r=>r.stageCanceled===t.scope.uid&&r.stage===henryView.stage?.stage).at(-1)?.at||'';
 let html=t.cutoff?'<button type="button" class="henry-older" data-henry-archive>'+ (t.showArchive?'Ocultar histórico anterior':'Ver histórico anterior')+'</button>':'';
 html+=turns.length>t.limit?'<button type="button" class="henry-older" data-henry-older>Ver mensagens anteriores</button>':'';
 if(!turns.length&&!t.pending&&!t.creation&&!henryView.invitation&&!t.denied){
  const prompts=t.project?['Revisar meu relatório','Qual é o próximo passo?','Adicionar mais causas ao Ishikawa da D4','Criar 5 Porquês na D4','Preencher um 5W2H na D5']:['Por onde começo um 8D?','Qual a diferença entre D5 e D6?'];prompts.push('Gerar um exemplo completo de 8D sobre arqueamento de embalagens vazias');
  html+='<div class="henry-empty"><h3>'+esc(t.project?'Qual ponto do projeto vamos investigar?':'O que você quer investigar?')+'</h3><div class="henry-suggestions">'+prompts.map(q=>'<button type="button" data-henry-suggest="'+attr(q)+'">'+esc(q)+'</button>').join('')+'</div></div>';
 }
 for(const turn of turns.slice(-t.limit)){
  if(turn.invitation)html+=henryBubble(turn.invitation,'Henry 8D');
  html+=henryBubble(turn.q,turn.author||(t.scope.project?'Equipe':'Você'),true);
  const state=t.outbox.get(turn.id)?.state;
  const sync=state==='retry'?'<button type="button" class="henry-retry" data-henry-retry="'+attr(turn.id)+'">Tentar salvar novamente</button>':state==='saving'?'<p class="henry-note">Salvando…</p>':'';
  html+=henryBubble(turn.text,'Henry 8D'+(Number.isInteger(turn.stage)?' · D'+(turn.stage+1):'')+(turn.engine?' · '+turn.engine:''),false,createdProjectControls(turn)+henryStageControls(turn,t)+henryToolControls(turn,t)+henrySources(turn)+sync);
  if(turn.question)html+=henryBubble(turn.question,'Pergunta de Henry');
 }
 if(t.creation)html+=creationCard(t);
 if(henryView.invitation)html+=henryBubble(henryView.invitation,'Henry 8D');
 if(t.pending){
  if(t.pending.invitation)html+=henryBubble(t.pending.invitation,'Henry 8D');
  html+=henryBubble(t.pending.q,t.pending.author,true)+henryBubble('Consultando a base e o contexto…','Henry 8D');
 }
 if(log.henryMarkup!==html){log.innerHTML=html;log.henryMarkup=html}
 if(scroll==='older')log.scrollTop=oldTop+Math.max(0,log.scrollHeight-oldHeight);
 else if(scroll==='bottom'||bottom)log.scrollTop=log.scrollHeight;
 updateHenryStatus();
}
function observeOpenHenry(t,older=false){
 henryView.unsubscribe?.();t.loading=true;
 henryView.unsubscribe=observeHenry(t.scope,t.limit,(rows,p)=>{
  t.loading=false;t.error='';t.denied=false;t.turns=rows;if(p)t.project=p;
  for(const row of rows)if(row.id)t.confirmed.delete(row.id);
  drawHenry(t,older?'older':'keep');older=false;
 },e=>{
  t.loading=false;t.denied=/permission/i.test(e?.code+' '+e?.message);
  if(t.denied){t.turns=[];t.confirmed.clear();t.outbox.clear();rememberOutbox(t);t.project=null}
  t.error=t.denied?'Sem acesso a esta conversa.':'Histórico indisponível no momento.';drawHenry(t);
 });
}
function selectHenryThread(p,invitation='',stageMode=''){
 stopHenryVoice();
 if(henryView.thread)henryView.thread.draft=$('#henry-input').value;
 henryView.environment=p?'project':'personal';
 const t=getHenryThread(p);henryView.thread=t;henryView.stage=henryStartStage(t,stageMode);henryView.invitation=invitation;
 henryLastContext.set(henryScopeKey({...t.scope,project:null}),t.scope.project);
 const picker=$('#henry-company-pick'),projects=tenant?list():[];
 picker.parentElement.hidden=!henryView.pickCompany;
 if(henryView.pickCompany)picker.innerHTML=opts([['','Selecione a empresa'],...companies.map(c=>[c.id,c.name+' · '+c.code])],tenant?.id||'');
 const options=[['','Selecione um projeto'],...projects.map(z=>[z.id,z.code+' · '+z.title])];
 const hint=$('#henry-project-hint');
 hint.textContent=tenant?(projects.length?'':'Esta empresa ainda não tem projetos cadastrados.'):(companies.length?'Escolha a empresa para ver os projetos.':'Nenhuma empresa disponível.');
 hint.hidden=!hint.textContent;
 $('#henry-scope').innerHTML=opts(options,t.scope.project||'');
 $('#henry-input').disabled=false;$('#henry-new').disabled=false;
 updateHenryEnvironmentUI();
 $('#henry-input').value=t.draft;$('#henry-input').style.height='auto';
 drawHenry(t,'bottom');observeOpenHenry(t);
 for(const [id,item] of t.outbox)if(item.state==='retry')void syncHenry(t,id);
}
function showHenryProjectPicker(){
 if(henryView.thread)henryView.thread.draft=$('#henry-input').value;
 henryView.unsubscribe?.();henryView.unsubscribe=null;henryView.thread=null;henryView.stage=null;henryView.invitation='';
 henryView.environment='project';
 const company=$('#henry-company-pick'),projects=tenant?list():[];
 company.parentElement.hidden=!henryView.pickCompany;
 if(henryView.pickCompany)company.innerHTML=opts([['','Selecione a empresa'],...companies.map(x=>[x.id,x.name+' · '+x.code])],tenant?.id||'');
 $('#henry-scope').innerHTML=opts([['','Selecione um projeto'],...projects.map(x=>[x.id,x.code+' · '+x.title])],'');
 $('#henry-project-hint').textContent=tenant?(projects.length?'Selecione um projeto para abrir a conversa da equipe.':'Esta empresa ainda não tem projetos cadastrados.'):(companies.length?'Selecione uma empresa e depois um projeto.':'Nenhuma empresa disponível.');
 $('#henry-project-hint').hidden=false;
 $('#henry-stage-settings').hidden=true;
 $('#henry-log').innerHTML='<div class="henry-empty"><h3>Conversa por projeto</h3><p>Escolha um projeto para abrir o histórico compartilhado da equipe.</p></div>';
 $('#henry-input').value='';$('#henry-input').disabled=true;$('#henry-new').disabled=true;$('.henry-send').disabled=true;
 $('#henry-status').textContent='Selecione empresa e projeto para continuar.';
 updateHenryEnvironmentUI();
}
function updateHenryEnvironmentUI(){
 const personal=henryView.environment!=='project',scope=$('#henry-scope'),company=$('#henry-company-pick');
 document.querySelectorAll('[data-henry-env]').forEach(b=>b.setAttribute('aria-selected',String((b.dataset.henryEnv==='personal')===personal)));
 $('#henry-title').textContent=personal?'Henry 8D · Pessoal':'Henry 8D · Projeto';
 $('.henry-context').hidden=personal;
 company.parentElement.hidden=personal||!henryView.pickCompany;
 $('#henry-project-hint').hidden=personal||!!henryView.thread?.scope.project;
 $('#henry-new').textContent=personal?'＋ Nova conversa pessoal':'＋ Nova conversa no projeto';
 $('#henry-new').title=personal?'Inicia outra conversa pessoal e mantém a anterior no histórico.':'Inicia outra conversa neste projeto e mantém a anterior no histórico.';
 document.querySelectorAll('[data-henry-open="personal"]').forEach(b=>b.classList.toggle('active',personal));
 document.querySelectorAll('[data-henry-open="project"]').forEach(b=>b.classList.toggle('active',!personal));
 if(scope)scope.disabled=!!henryView.loadingCompany;
}
function changeHenryEnvironment(environment){
 if(environment==='personal'){henryView.pickCompany=false;selectHenryThread(null);return}
 const existing=henryView.thread?.project?henryView.thread.project:tenant&&!document.body.classList.contains('portal')&&['project','tool','reports'].includes(screen)?selected():null;
 henryView.pickCompany=!tenant&&operator?.master;
 if(existing){selectHenryThread(existing);return}
 showHenryProjectPicker();
}
function openHenry(button){
 if(!operator)return;ensureHenryDialog();
 const dialog=$('#henry-chat');if(dialog.open){$('#henry-input').focus();return}
 const mode=button.dataset.henryOpen;
 const projectScreen=tenant&&!document.body.classList.contains('portal')&&['project','tool','reports'].includes(screen);
 const previous=henryLastContext.get(henryScopeKey(henryScope(null)));
 const p=mode==='personal'||mode==='top'?null:projectScreen?selected():mode==='stage'||mode==='stage-fill'?tenant?list().find(x=>x.id===previous)||null:null:null;
 const invitation=mode==='stage-fill'?'Conte o que aconteceu ou escolha um campo acima. Vou preparar o texto para você conferir antes de salvar.':mode==='stage'&&p?henryNeed(p,stage)||'Qual ponto desta etapa você quer discutir?':'';
 henryView.pickCompany=!tenant&&operator.master;henryView.opener=button;henryView.menu=false;dialog.showModal();
 document.querySelectorAll('.henry-tab').forEach(b=>b.setAttribute('aria-expanded','true'));
 if(mode==='project'&&!p)showHenryProjectPicker();else selectHenryThread(p,invitation,mode);
 updateHenryModelUI();void probeHenryModel();
 if(!matchMedia('(pointer:coarse)').matches&&!$('#henry-input').disabled)$('#henry-input').focus();
}
async function syncHenry(t,id){
 const item=t.outbox.get(id);if(!item||item.state==='saving')return;
 item.state='saving';drawHenry(t);
 try{await saveHenryTurn(t.scope,item.turn);t.confirmed.set(id,t.turns.find(r=>r.id===id&&r.stageApplied)||item.turn);t.outbox.delete(id);t.error=''}
 catch{item.state='retry';t.error='A resposta está disponível. Tente salvar novamente.'}
 rememberOutbox(t);drawHenry(t);
}
async function sendHenry(){
 const t=henryView.thread,input=$('#henry-input'),q=input.value.trim();
 if(!t||!q||henryView.loadingCompany||t.pending||t.creation||t.denied||henryView.stage?.saving)return;
 stopHenryVoice();
 const ctx=henryStageContext(t),snapshot=ctx?henryStageSnapshot(t,ctx):null;
 const p=snapshot?.p||t.project,history=henryTimeline(t),cx=henryQuestionContext(q,history);
 const here=p&&selected()?.id===p.id&&['project','tool','reports'].includes(screen);
 const i=namedStages(cx.n)[0]??ctx?.stage??(cx.follow&&Number.isInteger(cx.last?.stage)?cx.last.stage:here?stage:p?current(p):0);
 const invitation=henryView.invitation,author=operator.login,id=firebase.database().ref().push().key,at=stamp();
 t.pending={q,author,invitation};henryView.invitation='';t.error='';input.value='';input.style.height='auto';t.draft='';drawHenry(t,'bottom');
 try{
  // Yield once so the pending state can paint; no artificial thinking timer.
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
  const toolReply=henryToolRequest(q,p,here);
  if(toolReply){recordHenryAnswer(t,{id,at,q,author,topic:'Ferramentas 8D',engine:'Consultor do projeto',refs:[],...toolReply,...(toolReply.toolDraft?{toolUser:t.scope.uid}:{})});return}
  if(ctx){
   ctx.base=snapshot.base;
   const answer=henryStageReply(q,p,ctx,history);
   if(answer){
    const turn={id,at,q,author,stage:ctx.stage,topic:STAGES[ctx.stage].name,text:answer.text,engine:'Consultor da etapa',refs:[]};
    if(invitation)turn.invitation=invitation;
    if(answer.cancel)turn.stageCanceled=t.scope.uid;
    if(answer.changes)turn.stageDraft={uid:t.scope.uid,fields:answer.changes};
    recordHenryAnswer(t,turn);return;
   }
  }
  const request=henryReportRequest(henryInterpret(q).text,history);
  if(request){
   const turn={id,at,q,author,topic:'Relatório 8D',dialogue:{kind:'report'},text:'',engine:'Henry 8D',refs:[]};
   if(p)turn.stage=i;if(invitation)turn.invitation=invitation;
   await prepareHenryCreation(t,request,history,p,turn);return;
  }
  const ground=groundHenry(q,history,p,i,invitation,author);
  const askedWeb=/na internet|na web|fonte publica|pesquis[aer]* online/.test(norm(q));
  const explicit=q.match(/^(?:pesquis[ae]r?|bus(?:que|car))\s+(?:na internet|na web|online)\s*:\s*([\p{L}\p{N} ()-]{2,75})[?.!]?$/iu);
  const term=explicit?explicit[1].trim():ground.publicTerm;
  if(term&&(askedWeb||!ground.found))ground.web=await henryPublicLookup(term);
  if(ground.web&&!ground.found){ground.text=ground.web.extract;ground.found=true}
  const generated=await answerWithHenryModel(q,history,p,i,ground,invitation);
  let answer=generated?.text||ground.text;
  if(ground.web&&askedWeb&&!generated&&!answer.includes(ground.web.extract))answer+='\n\nConsulta pública: '+ground.web.extract;
  if(askedWeb&&!ground.web)answer+=term?'\n\nA consulta pública não retornou uma referência agora.':'\n\nPara pesquisar um conceito público específico, escreva “pesquise na internet: nome do conceito”.';
  const turn={id,at,q,author,topic:ground.topic,text:answer.slice(0,32000),engine:generated?.engine||(ground.web?'Base 8D e consulta pública':'Base técnica 8D')};
  if(p)turn.stage=i;if(invitation)turn.invitation=invitation;
  if(ground.dialogue)turn.dialogue=ground.dialogue;
  turn.refs=ground.refs;if(ground.metric)turn.metric=ground.metric;if(ground.eventCount)turn.eventCount=ground.eventCount;if(ground.sourceKeys.length)turn.sourceKeys=ground.sourceKeys;
  if(ground.web)turn.web={id:ground.web.id,title:ground.web.title};
  recordHenryAnswer(t,turn);
 }catch{
  t.pending=null;t.error='A consulta foi interrompida. Sua mensagem está pronta para tentar novamente.';t.draft=q;
  if(henryView.thread===t){input.value=q;henryView.invitation=invitation}drawHenry(t,'bottom');
 }
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-henry-open]');if(!button)return;
 event.preventDefault();try{openHenry(button)}catch(e){failure(e.message)}
});

const henryToolNames={
 fish:/\bish[iy]kawa\b|\bishi[ck]awa\b|espinha de peixe|diagrama de causa/,
 why:/\b(?:5|cinco)\s*(?:por\s*qu[eê]s?|prques?|pqs?)\b/,
 plan:/\b5\s*w\s*2\s*h\b|plano de acao/,
 isnot:/\be\s*(?:\/|e|ou)?\s*nao\s+e\b/,
 check:/folha de (?:verificacao|checagem)|check[\s-]?list/
};
function henryToolRequest(q,p,here){
 const n=norm(q),type=Object.keys(henryToolNames).find(k=>henryToolNames[k].test(n));
 if(/\b(?:relatorio 8d|projeto completo|d1 (?:a|ate) d8)\b/.test(n)&&/\b(?:relatorio|projeto)\b/.test(n))return null;
 if(/^(?:eu )?(?:preciso|devo|posso|tenho que|e obrigatorio|e necessario)\b/.test(n)&&q.trim().endsWith('?'))return null;
 if(!type||/\b(?:como (?:eu |se )?(?:preench|cri|mont|faz|usar)|explique|me ensine|nao (?:quero|preench|cri|adicione)|sem salvar|so na conversa)/.test(n)||
 !/\b(?:preench\w*|cri[ae]\w*|mont[ae]\w*|ger[ae]\w*|adicion\w*|acrescent\w*|inclu\w*|insir\w*|coloc\w*|complete|faca|fazer|mais (?:causas|itens|hipoteses))\b/.test(n))return null;
 if(!p)return {text:'Selecione o projeto no campo Projeto e envie o pedido novamente.'};
 const open=here&&screen==='tool'?getTool(p):null;
 const explicit=n.match(/\bd\s*([1-8])\b/);
 const standard={fish:3,why:3,plan:4,isnot:1,check:5};
 const i=explicit?Number(explicit[1])-1:open?.type===type?open.stage:here&&STAGES[stage]?.tools.includes(type)?stage:standard[type];
 const destination='D'+(i+1)+' · '+STAGES[i].name+' · '+TOOL[type].name;
 const matches=p.tools.filter(t=>t.type===type&&t.stage===i);
 const fresh=/\b(?:nov[oa]|outr[oa])\b/.test(n)||type==='why'&&/\bcri[ae]\w*/.test(n);
 const named=matches.filter(t=>norm(t.title)!==norm(TOOL[type].name)&&n.includes(norm(t.title)));
 const number=n.match(/(?:opcao|ferramenta|diagrama)\s*#?\s*(\d+)\b/);
 const target=fresh?null:number?matches[Number(number[1])-1]:named.length===1?named[0]:matches.find(t=>t.id===open?.id)||(matches.length===1?matches[0]:null);
 if(!fresh&&!target&&(matches.length>1||number))return {stage:i,text:destination+'\nRepita o pedido com o número da ferramenta, por exemplo “preencha '+TOOL[type].name+' na D'+(i+1)+', opção 1”.\n'+matches.map((t,j)=>(j+1)+'. '+t.title).join('\n')};
 const issue=q.match(/(?:\bsobre\s+|\bpara (?:o problema |o caso )?de\s+|\bhipótese\s*:\s*)(.+)/i)?.[1]||p.steps[1].values[0]||p.problem||p.title;
 const situation=situationForReport(issue);
 const scratch={...p,tools:[]};fillReportTools(scratch,situation,false,[0,0]);
 const presets=scratch.tools.filter(t=>t.type===type);
 const base=presets.find(t=>t.stage===i&&(type!=='why'||t.track===(target?.track||(/escape|deteccao/.test(n)?'Escape':'Ocorrência'))))||presets[0];
 const proposal=newTool(type,i,target?.title||TOOL[type].name+' · '+STAGES[i].short);
 let detail='';
 if(type==='why'){
  if(target&&(target.verdict!=='Em análise'||target.answers.every(Boolean)))return {stage:i,text:destination+'\nEsta cadeia já tem respostas. Peça “crie novos 5 Porquês na D'+(i+1)+'” para investigar outra hipótese.'};
  Object.assign(proposal,{answers:base.answers.map((answer,j)=>target?.answers[j]||answer),track:target?.track||base.track,test:target?.test||base.test,conclusion:target?.conclusion||base.conclusion});
  detail=proposal.answers.map((a,j)=>(j+1)+'. '+a).join('\n')+'\nTeste proposto: '+proposal.test;
 }else{
  let rows=base.rows.map(r=>({...r}));
  if(type==='fish'){
   const strap=situation.key==='strapping';
   const more=strap?['A sequência de aplicação pode deixar uma camada fora da amarração.','O tensionador pode perder regulagem entre o primeiro e o último pallet.','A fita pode ceder ou deslizar após a movimentação.','A posição da fita pode variar entre operadores na troca de turno.','A inspeção pode deixar de identificar folga na camada intermediária.','A acomodação da carga no trajeto pode alterar a tensão da fita.']:
    ['A sequência na retomada do processo pode diferir da sequência padrão.','O ajuste pode variar após uma parada ou troca de produto.','Uma variação de lote pode alterar o comportamento do material.','A passagem de turno pode omitir uma condição especial do lote.','O ponto de medição pode deixar a característica afetada fora da amostra.','As condições do posto podem variar entre os períodos com e sem o desvio.'];
   rows.push(...more.map((label,j)=>({id:uid(),family:FAMILIES[j],label})));
   const family=FAMILIES.find(f=>n.includes(norm(f)));if(family)rows=rows.filter(r=>r.family===family);
   const provided=q.match(/(?:\b(?:causa|hipótese)\s*[:=]\s*|:\s*)([^:]+)$/iu)?.[1]?.trim();
   if(provided)rows=provided.split(/\s*;\s*/).filter(Boolean).map(label=>({id:uid(),family:family||FAMILIES[0],label}));
  }
  if(type==='plan'){
   if(base.stage!==i)rows=[{id:uid(),vals:[STAGES[i].fields[0],STAGES[i].objective,p.area||situation.point,'','','Reunir a equipe e registrar a decisão para “'+issue+'”.','A estimar'],status:'Planejada'}];
   rows=rows.map(r=>({...r,vals:r.vals.map((v,j)=>j===3?'':v)}));
  }
  if(type==='check'&&base.stage!==i)rows=STAGES[i].fields.map(name=>({id:uid(),label:'Conferir '+name.toLowerCase(),status:'Pendente',evidence:''}));
  if(type==='check')rows=rows.map(r=>({...r,evidence:''}));
  const key=r=>norm(r.label||r.vals?.[0]||r.dimension+' '+r.yes);
  const existing=new Set((target?.rows||[]).map(key));
  const count=n.match(/\b(\d{1,2})\s+(?:nov[oa]s?\s+)?(?:causas?|itens|hipoteses?|acoes|registros?)/);
  proposal.rows=rows.filter(r=>!existing.has(key(r))).slice(0,count?Number(count[1]):type==='fish'?6:rows.length);
  if(!proposal.rows.length)return {stage:i,text:destination+'\nOs itens disponíveis para esse contexto já estão registrados. Indique outra hipótese ou descreva uma condição diferente usando “sobre …”.'};
  detail=proposal.rows.map(r=>type==='fish'?r.family+': '+r.label:type==='plan'?PLAN_KEYS.map((k,j)=>k+': '+(r.vals[j]||'A definir')).join(' · '):type==='isnot'?r.dimension+': '+[r.yes,r.no,r.diff].join(' · '):r.label+' · Pendente').join('\n');
 }
 return {stage:i,text:destination+'\n'+(target?'Acrescentar em “'+target.title+'”':'Criar “'+proposal.title+'”')+'\n'+detail+(p.steps[i].done?'\nAplicar reabre esta disciplina e as seguintes.':''),toolDraft:{project:p.id,target:target?.id||'',whyBase:type==='why'&&target?JSON.stringify([target.answers,target.track,target.test,target.conclusion,target.verdict]):'',proposal}};
}
function henryToolControls(turn,t){
 if(!turn.toolDraft||turn.toolDraft.project!==t.project?.id)return '';
 if(turn.toolApplied||t.turns.some(r=>r.id===turn.id&&r.toolApplied))return '<p class="henry-note">Salvo na ferramenta do projeto.</p>';
 if(turn.toolUser!==t.scope.uid||t.outbox.has(turn.id))return '';
 return '<button type="button" class="btn primary" data-henry-tool="'+attr(turn.id)+'"'+(t.toolSaving?' disabled':'')+'>Aplicar na D'+(turn.stage+1)+' · '+esc(TOOL[turn.toolDraft.proposal.type].name)+'</button>';
}
async function applyHenryTool(t,id){
 if(t.toolSaving||t.denied||tenant?.id!==t.scope.company)return;
 t.toolSaving=true;drawHenry(t);
 try{
  ensureHenryOwner(t.scope);
  if(document.querySelector('#view form[data-dirty="1"]'))throw Error('Salve as edições abertas no formulário antes de aplicar a proposta.');
  const p=t.project,turn=p?.chats.find(c=>c.id===id),d=turn?.toolDraft;
  if(!d||d.project!==p.id||turn.toolUser!==t.scope.uid||turn.toolApplied)return;
  const saved=await commit(p,x=>{
   const tool=d.proposal;
   if(d.target){
    const dst=x.tools.find(a=>a.id===d.target&&a.type===tool.type&&a.stage===tool.stage);
    if(!dst)throw Error('A ferramenta mudou. Peça uma nova proposta.');
    if(tool.type==='why'){
     if(JSON.stringify([dst.answers,dst.track,dst.test,dst.conclusion,dst.verdict])!==d.whyBase)throw Error('A cadeia mudou desde a proposta. Peça ao Henry para conferir a versão atual.');
     Object.assign(dst,{answers:tool.answers,track:tool.track,test:tool.test,conclusion:tool.conclusion});
    }else{
     const key=r=>norm(r.label||r.vals?.[0]||r.dimension+' '+r.yes);
     const existing=new Set(dst.rows.map(key));
     dst.rows.push(...tool.rows.filter(r=>!existing.has(key(r))));
    }
   }else x.tools.push(tool);
   if(x.steps[tool.stage].done)reopening(x,tool.stage);
   x.chats.find(c=>c.id===id).toolApplied=true;
  });
  t.project=saved;t.turns=saved.chats;t.confirmed.delete(id);
  if(tenant?.id===t.scope.company&&selected()?.id===saved.id&&!document.querySelector('#view form[data-dirty="1"]'))render();
 }catch(e){t.error=e.message||'Não foi possível salvar. Confira a versão do projeto e tente novamente.'}
 finally{t.toolSaving=false;drawHenry(t,'bottom')}
}
