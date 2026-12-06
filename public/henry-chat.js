'use strict';

const henryThreads=new Map(),henryLastContext=new Map();
const henryView={thread:null,unsubscribe:null,opener:null,invitation:'',menu:false,stage:null,voice:null};
function henryTab(){
 return '<button type="button" class="henry-tab" data-henry-open="top" aria-haspopup="dialog" aria-controls="henry-chat" aria-expanded="false"><img src="henry-blink.svg" alt=""><span>Henry 8D</span></button>';
}
function ensureHenryDialog(){
 if($('#henry-chat'))return;
 const d=document.createElement('dialog');d.id='henry-chat';d.setAttribute('aria-labelledby','henry-title');
 d.innerHTML='<header class="henry-head"><img src="henry-blink.svg" alt=""><div><h2 id="henry-title">Henry 8D</h2><small>Engenharia da qualidade</small></div><div class="henry-head-actions"><button type="button" class="btn" id="henry-new" title="Limpar a tela e começar outra conversa">＋ Nova conversa</button><button type="button" class="henry-close" aria-label="Fechar conversa">×</button></div></header>'+
 '<section class="henry-settings"><div class="henry-settings-row"><label class="henry-context"><span class="henry-context-label">Contexto</span><select id="henry-scope" aria-label="Contexto da conversa"></select></label><button class="henry-mode" type="button" aria-controls="henry-setup"></button></div><div id="henry-stage-settings" class="henry-stage-settings" hidden><strong id="henry-stage-label"></strong><label>Campo <select id="henry-stage-field" aria-label="Campo da etapa"></select></label></div><div class="henry-setup" id="henry-setup" hidden><p id="henry-setup-text"></p><button type="button" class="btn" id="henry-load">Baixar IA local · cerca de 550 MB</button></div></section>'+
 '<div class="henry-log" id="henry-log" role="log" aria-label="Histórico da conversa" aria-live="polite" aria-relevant="additions"></div>'+
 '<form class="henry-compose" id="henry-compose"><div class="henry-inputbar"><textarea id="henry-input" maxlength="6000" rows="1" aria-label="Mensagem para Henry" placeholder="Escreva para o Henry…" required></textarea><button type="button" id="henry-dictate" class="henry-dictate" aria-pressed="false" title="Ditar mensagem em português" hidden>Ditar</button><button class="henry-send" type="submit" aria-label="Enviar mensagem">'+ico('go',20)+'</button></div><div class="henry-meta"><span id="henry-status" role="status"></span><span class="henry-shortcut">Shift + Enter para nova linha</span></div></form>';
 document.body.append(d);
 d.addEventListener('cancel',e=>{if(henryView.stage?.saving)e.preventDefault()});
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
 $('#henry-scope').onchange=e=>{selectHenryThread(list().find(p=>p.id===e.target.value)||null);$('#henry-input').focus()};
 $('.henry-mode').onclick=()=>{henryView.menu=!henryView.menu;updateHenryModelUI()};
 $('#henry-load').onclick=()=>void loadHenryModel();
 $('#henry-log').onclick=e=>{
  const suggestion=e.target.closest('[data-henry-suggest]');
  if(suggestion){$('#henry-input').value=suggestion.dataset.henrySuggest;void sendHenry();return}
  const t=henryView.thread;if(!t)return;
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
 $('.henry-close').disabled=$('#henry-scope').disabled=$('#henry-stage-field').disabled=!!henryView.stage?.saving;
 $('#henry-new').disabled=!!henryView.stage?.saving||!!t.pending||!!t.creation||t.loading||t.denied;
 $('.henry-send').disabled=!!henryView.stage?.saving||!!t.pending||!!t.creation||t.denied||!$('#henry-input').value.trim();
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
  const prompts=t.project?['Revisar meu relatório','Qual é o próximo passo?','Buscar um caso semelhante']:['Por onde começo um 8D?','Qual a diferença entre D5 e D6?'];prompts.push('Gerar um exemplo completo de 8D sobre arqueamento de embalagens vazias');
  html+='<div class="henry-empty"><h3>'+esc(t.project?'Qual ponto do projeto vamos investigar?':'O que você quer investigar?')+'</h3><div class="henry-suggestions">'+prompts.map(q=>'<button type="button" data-henry-suggest="'+attr(q)+'">'+esc(q)+'</button>').join('')+'</div></div>';
 }
 for(const turn of turns.slice(-t.limit)){
  if(turn.invitation)html+=henryBubble(turn.invitation,'Henry 8D');
  html+=henryBubble(turn.q,turn.author||(t.scope.project?'Equipe':'Você'),true);
  const state=t.outbox.get(turn.id)?.state;
  const sync=state==='retry'?'<button type="button" class="henry-retry" data-henry-retry="'+attr(turn.id)+'">Tentar salvar novamente</button>':state==='saving'?'<p class="henry-note">Salvando…</p>':'';
  html+=henryBubble(turn.text,'Henry 8D'+(Number.isInteger(turn.stage)?' · D'+(turn.stage+1):'')+(turn.engine?' · '+turn.engine:''),false,createdProjectControls(turn)+henryStageControls(turn,t)+henrySources(turn)+sync);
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
 const t=getHenryThread(p);henryView.thread=t;henryView.stage=henryStartStage(t,stageMode);henryView.invitation=invitation;
 henryLastContext.set(henryScopeKey({...t.scope,project:null}),t.scope.project);
 const options=[['','Pessoal'+(tenant?' · '+tenant.name:'')],...(tenant?list().map(z=>[z.id,z.code+' · '+z.title]):[])];
 $('#henry-scope').innerHTML=opts(options,t.scope.project||'');
 $('#henry-input').value=t.draft;$('#henry-input').style.height='auto';
 drawHenry(t,'bottom');observeOpenHenry(t);
 for(const [id,item] of t.outbox)if(item.state==='retry')void syncHenry(t,id);
}
function openHenry(button){
 if(!operator)return;ensureHenryDialog();
 const dialog=$('#henry-chat');if(dialog.open){$('#henry-input').focus();return}
 const projectScreen=tenant&&!document.body.classList.contains('portal')&&['project','tool','reports'].includes(screen);
 const previous=henryLastContext.get(henryScopeKey(henryScope(null)));
 const p=projectScreen?selected():tenant?list().find(x=>x.id===previous):null;
 const mode=button.dataset.henryOpen;
 const invitation=mode==='stage-fill'?'Conte o que aconteceu ou escolha um campo acima. Vou preparar o texto para você conferir antes de salvar.':mode==='stage'&&p?henryNeed(p,stage)||'Qual ponto desta etapa você quer discutir?':'';
 henryView.opener=button;henryView.menu=false;dialog.showModal();
 document.querySelectorAll('.henry-tab').forEach(b=>b.setAttribute('aria-expanded','true'));
 selectHenryThread(p,invitation,mode);updateHenryModelUI();void probeHenryModel();
 if(!matchMedia('(pointer:coarse)').matches)$('#henry-input').focus();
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
 if(!t||!q||t.pending||t.creation||t.denied||henryView.stage?.saving)return;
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
