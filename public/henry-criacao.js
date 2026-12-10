'use strict';

function creationKey(t){return '8indo.henry.creation.v1.'+t.key}
function restoreHenryCreation(t){
 try{const saved=JSON.parse(sessionStorage.getItem(creationKey(t))||'null');return saved?.turn?.id&&saved?.draft?.id?saved:null}catch{return null}
}
function persistHenryCreation(t){
 try{if(t.creation)sessionStorage.setItem(creationKey(t),JSON.stringify(t.creation));else sessionStorage.removeItem(creationKey(t))}catch{}
}
function targetCompanies(t){
 if(t.scope.company==='_master')return operator?.master?companies:[];
 return companies.filter(c=>c.id===t.scope.company&&(operator?.master||operator?.company===c.id));
}
function creationCard(t){
 const job=t.creation;if(!job)return '';
 const choose=!job.company;
 let controls='';
 if(choose){
  controls='<label class="henry-context"><span>Empresa para o novo projeto</span><select data-henry-company>'+opts([['','Selecione a empresa'],...targetCompanies(t).map(c=>[c.id,c.code+' · '+c.name])],'')+'</select></label>'+
   '<button type="button" class="btn primary" data-henry-create>Gerar projeto</button><button type="button" class="btn" data-henry-cancel>Cancelar</button>';
 }else if(!t.savingProject)controls='<button type="button" class="btn primary" data-henry-create>Tentar salvar o projeto</button>';
 const message=choose?'Em qual empresa devo salvar “'+job.draft.title+'”?':t.savingProject?'Salvando o novo projeto na empresa…':'O projeto está preparado. A gravação precisa ser confirmada.';
 return henryBubble(job.turn.q,job.turn.author,true)+henryBubble(message,'Henry 8D',false,controls?'<div class="henry-project-controls">'+controls+'</div>':'');
}
function createdProjectControls(turn){
 if(!turn.createdProject)return '';
 return '<div class="henry-project-controls"><button type="button" class="btn primary" data-henry-project="'+attr(turn.id)+'" data-destination="project">Abrir projeto</button>'+
  '<button type="button" class="btn" data-henry-project="'+attr(turn.id)+'" data-destination="reports">Ver relatório 8D</button></div>';
}
function recordHenryAnswer(t,turn){
 t.pending=null;t.outbox.set(turn.id,{turn,state:'new'});rememberOutbox(t);drawHenry(t,'bottom');void syncHenry(t,turn.id);
}
async function prepareHenryCreation(t,request,history,p,turn){
 if(request.kind==='draft'&&(p?.demo||p?.henryOrigin?.kind==='example')){p=null;history=history.filter(t=>t.dialogue?.kind==='team')}
 if(request.kind==='draft'&&!request.topic&&!p?.problem&&!teamNotes(history,turn.q,turn.author).length){
  turn.dialogue={kind:'report-topic'};
  turn.text='Que desvio devo usar para o projeto real? Me diga o que aconteceu e onde foi observado. Por exemplo: “Crie um projeto real sobre caixas com etiqueta trocada no embarque”.';
  recordHenryAnswer(t,turn);return;
 }
 const draft=buildHenryProject(request,history,p,turn.q,turn.author);
 if(request.preview){turn.text=reportPreview(draft);recordHenryAnswer(t,turn);return}
 const allowed=targetCompanies(t);
 if(!allowed.length){turn.text='O projeto precisa de uma empresa de destino. Cadastre a empresa no painel Master e depois peça o exemplo novamente.';recordHenryAnswer(t,turn);return}
 draft.id='henry-'+turn.id;draft.henryOrigin.requestId=turn.id;
 t.creation={turn,draft,company:allowed.length===1?allowed[0].id:''};
 t.pending=null;persistHenryCreation(t);drawHenry(t,'bottom');
 if(t.creation.company)await commitHenryCreation(t);
}
async function commitHenryCreation(t,choice){
 const job=t.creation;if(!job||t.savingProject)return;
 const company=job.company||choice;
 if(!company){t.error='Escolha a empresa para gerar o projeto.';drawHenry(t);return}
 if(!targetCompanies(t).some(c=>c.id===company)){t.error='O seu acesso não permite criar projetos nessa empresa.';drawHenry(t);return}
 job.company=company;t.savingProject=true;t.error='';persistHenryCreation(t);drawHenry(t);
 const p=job.draft;
 try{
  ensureHenryOwner(t.scope);
  if(navigator.onLine===false)throw Error('offline');
  const ref=firebase.database().ref('companies/'+company+'/projects/'+p.id);
  async function existing(){
   const row=(await ref.get()).val();if(!row)return null;
   if(row.deleted)throw Error('Este projeto foi excluído.');
   const restored=JSON.parse(row.body);
   if(restored.id!==p.id||restored.henryOrigin?.requestId!==job.turn.id)throw Error('Identificação de projeto divergente.');
   return restored;
  }
  let saved=await existing();
  if(!saved){
   try{const info=await apiCall('companies/'+company+'/projects',p);saved={...p,...info}}
   catch(error){saved=await existing();if(!saved)throw error}
  }
  ensureHenryOwner(t.scope);
  if(tenant?.id===company&&!records.some(z=>z.id===saved.id))records.push(saved);
  const turn=job.turn,isExample=saved.henryOrigin.kind==='example';
  turn.createdProject={id:saved.id,company,code:saved.code};
  turn.text='Projeto '+saved.code+' criado em '+targetCompanies(t).find(c=>c.id===company).name+'.\n\n'+saved.title+
   '\n\nD0 e as oito disciplinas estão preenchidas. Abra o relatório para ler a investigação ou abra o projeto para editar os campos. O Ishikawa alimenta os 5 Porquês, e a conclusão está vinculada ao 5W2H.'+
   (isExample?'\n\nEste é um exemplo didático. Quantidades, testes e decisões são simulados.':'\n\nEste é um rascunho real. Os relatos foram registrados e as verificações e aprovações pendentes ficaram identificadas.');
  if(isExample&&saved.henryOrigin.caseId)turn.refs=[saved.henryOrigin.caseId];
  t.outbox.set(turn.id,{turn,state:'new'});rememberOutbox(t);
  t.creation=null;persistHenryCreation(t);t.savingProject=false;drawHenry(t,'bottom');void syncHenry(t,turn.id);
 }catch{
  t.savingProject=false;t.error='Não consegui confirmar a gravação. Você pode tentar novamente com o mesmo projeto.';persistHenryCreation(t);drawHenry(t);
 }
}
async function openCreatedHenryProject(t,id,destination){
 const saved=henryTimeline(t).find(row=>row.id===id)?.createdProject;
 if(!saved||!targetCompanies(t).some(c=>c.id===saved.company))throw Error('Projeto indisponível neste contexto.');
 ensureHenryOwner(t.scope);
 await flushDraft();
 if(tenant?.id!==saved.company)await openTenant(saved.company);
 let p=records.find(z=>z.id===saved.id);
 if(!p){records=await loadProjects();p=records.find(z=>z.id===saved.id)}
 if(!p)throw Error('Não foi possível localizar o projeto nesta empresa.');
 $('#henry-chat').close();setActive(p);stage=0;nav(destination==='reports'?'reports':'project');
}
