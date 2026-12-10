'use strict';

function henryActiveForm(scope,i){
 if(screen!=='project'||tenant?.id!==scope.company||selected()?.id!==scope.project)return null;
 const form=document.querySelector('#view form[data-form="stage"]');
 return form?.dataset.project===scope.project&&Number(form.dataset.stage)===i?form:null;
}
function henryStageContext(t){
 const ctx=henryView.stage;
 if(!ctx||!t?.project?.ford||ctx.key!==t.key||!henryActiveForm(t.scope,ctx.stage))return null;
 return ctx;
}
function henryStartStage(t,mode){
 if(!mode||!t.project?.ford||!henryActiveForm(t.scope,stage))return null;
 return {key:t.key,stage,fill:mode==='stage-fill',field:null,waiting:null};
}
function henryStageSnapshot(t,ctx){
 const form=henryActiveForm(t.scope,ctx.stage),values=stageValues(form),base={};
 STAGES[ctx.stage].fields.forEach((_,j)=>{base[j]=form.elements['f'+j].defaultValue.trim()});
 const p={...t.project,steps:t.project.steps.map((s,i)=>i===ctx.stage?{...s,values}:s)};
 return {p,base};
}
function updateHenryStageUI(t){
 const ctx=henryStageContext(t),bar=$('#henry-stage-settings');
 bar.hidden=!ctx;
 if(!ctx)return;
 $('#henry-stage-label').textContent='D'+(ctx.stage+1)+' · '+STAGES[ctx.stage].name;
 const select=$('#henry-stage-field'),key=t.key+':'+ctx.stage;
 if(select.dataset.context!==key){
  select.innerHTML=opts([['','Etapa inteira'],...STAGES[ctx.stage].fields.map((name,i)=>[String(i),name])],'');
  select.dataset.context=key;
 }
 select.value=ctx.field==null?'':String(ctx.field);
}
function henryStageControls(turn,t){
 const ctx=henryStageContext(t),draft=turn.stageDraft;
 if(!Array.isArray(draft?.fields)||!draft.fields.length||!STAGES[turn.stage])return '';
 const active=ctx&&turn.stage===ctx.stage&&draft.uid===t.scope.uid&&!(t.stageCancelAt>turn.at);
 const labels=STAGES[turn.stage].fields;
 const rows=draft.fields.filter(change=>Number.isInteger(change.field)&&labels[change.field]).map(change=>
  '<div><dt>'+esc(labels[change.field])+'</dt><dd>'+esc(change.value)+'</dd></div>').join('');
 const status=turn.stageApplied||t.turns.some(r=>r.id===turn.id&&r.stageApplied);
 const interactions=status?'<p class="henry-note" role="status">Rascunho salvo na D'+(turn.stage+1)+'.</p>':active?
  '<button type="button" class="btn primary" data-henry-apply="'+attr(turn.id)+'"'+(ctx.saving?' disabled':'')+'>Aplicar e salvar na D'+(turn.stage+1)+'</button>':'';
 const warning=active&&!status&&t.project.steps[turn.stage].done?'<p class="henry-note">Salvar a alteração reabre esta etapa e as seguintes para revisão.</p>':'';
 const form=active&&henryActiveForm(t.scope,turn.stage),manual=!status&&form?.dataset.dirty==='1'?'<p class="henry-note">As edições já digitadas neste formulário serão salvas junto.</p>':'';
 const issue=ctx?.issue?.id===turn.id?'<p role="alert" class="henry-stage-error">'+esc(ctx.issue.message)+'</p>':'';
 return '<div class="henry-stage-proposal"><dl>'+rows+'</dl>'+warning+manual+interactions+issue+'</div>';
}
function henryStageEdits(form,i,draft){
 const changes=Object.fromEntries(draft.fields.map(x=>[x.field,x]));
 const edits=[];
 for(const [j,name] of STAGES[i].fields.entries()){
  const el=form.elements['f'+j],change=changes[j],value=el.value.trim(),base=el.defaultValue.trim();
  if(change){
   if(value!==change.visible&&value!==change.value)throw Error('O campo “'+name+'” mudou depois da proposta. Peça ao Henry uma nova versão.');
   edits.push({field:j,base:change.base,value:change.value});
  }else if(value!==base)edits.push({field:j,base,value});
 }
 const rateInputs=i===5?rateKeys.map((_,j)=>form.elements['rate'+j]):[];
 const changedRates=rateInputs.some(el=>el.value.trim()!==el.defaultValue.trim());
 const rates=changedRates?{base:rateInputs.map(el=>el.defaultValue.trim()),value:readRate(form)}:null;
 return {edits,rates};
}
function henryPatchStage(row,i,turn,changes){
 if(!row||row.deleted)throw Error('O projeto não está disponível.');
 const p=JSON.parse(row.body);
 if(!p.ford)throw Error('Henry saiu da equipe deste projeto.');
 const step=p.steps[i],previous=(p.chats||[]).find(x=>x.id===turn.id);
 if(previous?.stageApplied)return;
 for(const {field,base,value} of changes.edits){
  const current=String(step.values[field]||'').trim();
  if(current!==base&&current!==value)throw Error('Outra pessoa alterou “'+STAGES[i].fields[field]+'”. Copie o texto que deseja manter e atualize a página antes de pedir outra proposta.');
 }
 const rates=changes.rates;
 if(rates&&!rates.base.every((n,j)=>String(p.rates?.[j]??'')===n)&&JSON.stringify(p.rates??null)!==JSON.stringify(rates.value))
  throw Error('As quantidades da D6 mudaram em outra tela. Reabra a etapa para conferir.');
 const changed=changes.edits.some(edit=>String(step.values[edit.field]||'').trim()!==edit.value)||(rates&&JSON.stringify(p.rates??null)!==JSON.stringify(rates.value));
 if(changed&&step.done)reopening(p,i);
 for(const {field,value} of changes.edits)step.values[field]=value;
 if(rates)p.rates=rates.value;
 const applied={...(previous||turn),stageApplied:true};
 p.chats=previous?p.chats.map(c=>c.id===turn.id?applied:c):[...(p.chats||[]),applied];
 p.rev=row.rev+1;p.updated=stamp();
 return {...row,rev:p.rev,body:JSON.stringify(p)};
}
async function saveHenryStage(scope,i,turn,changes){
 ensureHenryOwner(scope);
 const ref=firebase.database().ref('companies/'+scope.company+'/projects/'+scope.project);
 const listener=ref.on('value',()=>{});
 try{
  await ref.get();
  let conflict;
  const tx=await ref.transaction(row=>{
   try{return henryPatchStage(row,i,turn,changes)}
   catch(e){conflict=e;return undefined}
  },undefined,false);
  const row=(tx.committed?tx.snapshot:await ref.get()).val(),saved=row&&JSON.parse(row.body);
  if(saved?.chats?.some(r=>r.id===turn.id&&r.stageApplied))return saved;
  throw conflict||Error('Não houve confirmação do salvamento. Tente novamente.');
 }finally{ref.off('value',listener)}
}
async function applyHenryStage(t,id){
 const ctx=henryStageContext(t),turn=henryTimeline(t,true).find(row=>row.id===id);
 if(!ctx||ctx.saving||!turn?.stageDraft||turn.stage!==ctx.stage||turn.stageDraft.uid!==t.scope.uid)return;
 ctx.saving=true;ctx.issue=null;drawHenry(t);
 try{
  const form=henryActiveForm(t.scope,ctx.stage),changes=henryStageEdits(form,ctx.stage,turn.stageDraft);
  const saved=await saveHenryStage(t.scope,ctx.stage,turn,changes);
  if(tenant?.id===t.scope.company&&firebase.auth().currentUser?.uid===t.scope.uid){
   const local=records.find(p=>p.id===saved.id);
   if(!local||saved.rev>=local.rev)records=records.map(p=>p.id===saved.id?saved:p);
   const latest=records.find(p=>p.id===saved.id)||saved;
   t.project=latest;t.turns=latest.chats||[];t.confirmed.delete(id);
   const pending=t.outbox.get(id);if(pending)pending.turn.stageApplied=true;
   if(henryActiveForm(t.scope,ctx.stage)===form){render();henryView.opener=document.querySelector('[data-henry-open="stage"]')}
  }
 }catch(e){ctx.issue={id,message:e.message||'Não foi possível salvar. Tente novamente.'}}
 finally{ctx.saving=false;drawHenry(t,'bottom')}
}
function henryVoiceEngine(){
 const engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 return engine&&'processLocally' in engine.prototype?engine:null;
}
function stopHenryVoice(){
 const voice=henryView.voice;henryView.voice=null;
 if(voice){voice.onresult=voice.onerror=voice.onend=null;try{voice.abort()}catch{}}
 const button=$('#henry-dictate');if(button){button.textContent='Ditar';button.setAttribute('aria-pressed','false');delete button.dataset.install}
}
async function dictateHenry(){
 const t=henryView.thread,Engine=henryVoiceEngine();
 if(!Engine||!t)return;
 if(henryView.voice){stopHenryVoice();return}
 const voice=new Engine();henryView.voice=voice;
 const button=$('#henry-dictate'),install=button.dataset.install==='1';button.textContent=install?'Baixando…':'Parar';button.setAttribute('aria-pressed','true');
 const error=msg=>{if(henryView.voice!==voice)return;stopHenryVoice();t.error=msg;updateHenryStatus()};
 try{
  voice.lang='pt-BR';voice.processLocally=true;voice.interimResults=false;
  const language={langs:['pt-BR'],processLocally:true};
  if(install){
   const ok=await Engine.install(language);if(henryView.voice!==voice)return;
   error(ok?'Português disponível. Clique em Ditar para falar.':'Não foi possível baixar o português. Você pode digitar a mensagem.');return;
  }
  const state=Engine.available?await Engine.available(language):'available';
  if(henryView.voice!==voice)return;
  if(state!=='available'){
   if(state==='downloadable'&&Engine.install){
    error('Para ditar sem enviar o áudio, baixe o português neste navegador.');
    button.dataset.install='1';button.textContent='Baixar português';
   }else error(state==='downloading'?'O navegador está baixando o português. Você já pode digitar.':'O ditado local em português está indisponível neste navegador. Você pode digitar a mensagem.');
   return;
  }
  voice.onresult=e=>{
   if(henryView.voice!==voice)return;
   const input=$('#henry-input'),words=Array.from(e.results).slice(e.resultIndex).filter(r=>r.isFinal!==false).map(r=>r[0].transcript).join(' ').trim();
   if(words){input.value=[input.value.trimEnd(),words].filter(Boolean).join(' ').slice(0,input.maxLength);input.dispatchEvent(new Event('input'));input.focus()}
  };
  voice.onend=()=>{if(henryView.voice===voice)stopHenryVoice()};
  voice.onerror=e=>error(e.error==='not-allowed'?'Permita o uso do microfone para ditar.':'Não consegui ouvir. Você pode ditar de novo ou digitar.');
  voice.start();
 }catch{error('O ditado está indisponível. Você pode digitar a mensagem.')}
}
