function workQuestion(p,i){const base=questions[i];if(i===3){const hypothesis=p.tools.filter(t=>t.stage===i&&t.type==='fish').flatMap(outputs)[0];if(hypothesis)return 'Que observação confirmaria ou refutaria a hipótese “'+hypothesis.label+'”? Em qual controle o desvio deveria ter sido detectado?'}if(i===4){const verified=p.tools.find(t=>t.type==='why'&&t.verdict==='Verificada'&&t.conclusion);if(verified)return 'Qual ação do piloto elimina a causa “'+verified.conclusion+'” e como seu efeito será medido?'}return base}
async function formAction(f,button){
 const kind=f.dataset.form,x=Object.fromEntries(new FormData(f)),p=selected(),v=k=>String(x[k]??'').trim();
 if(kind==='project'){
 const fields={title:v('title'),problem:v('problem'),area:v('area'),leader:v('leader'),priority:v('priority'),due:v('due'),ford:!!x.ford,d0:v('d0')};
 if(['title','problem','area','leader'].some(k=>!fields[k]))throw Error('Informe o título, a descrição, a área e o líder.');
 if(f.dataset.edit){await commit(p,z=>{Object.assign(z,fields);z.members[0].name=fields.leader});close();render();toast('Projeto atualizado.');return}
 const n=newProject(fields);n.code=nextCode();n.d0=fields.d0;await saveProject(n);records.push(n);mode='real';pref('mode',mode);setActive(n);stage=0;close();nav('project');toast('Projeto criado. Comece pela formação da equipe.');return;
 }
 if(!p)throw Error('Selecione um projeto.');
 if(kind==='reportField'){
   const key=f.dataset.key;
   if(key!=='services'&&!Object.hasOwn(reportFields,key))return;
   const value=key==='services'?new FormData(f).getAll(key).filter(s=>reportServices.includes(s)):v(key);
   await commit(p,z=>{
     z.reportData??={};
     if(value===reportDefaults(z)[key])delete z.reportData[key];
     else z.reportData[key]=value;
   });
   close();render();toast('Cabeçalho atualizado.');return;
 }
 if(kind==='stage'){
 const i=Number(f.dataset.stage),vs=stageValues(f),rates=i===5?readRate(f):undefined,action=button?.value||'save';
 if(action==='complete'){
 if(i>0&&!p.steps[i-1].done)throw Error('Conclua a D'+i+' antes de aprovar esta etapa. O rascunho pode ser salvo agora.');
 const missing=STAGES[i].fields.filter((_,j)=>!vs[j]);if(missing.length)throw Error('Preencha para concluir: '+missing.join(', ')+'.');
 }
 await commit(p,z=>{if(action==='reopen'||(z.steps[i].done&&JSON.stringify(z.steps[i].values)!==JSON.stringify(vs)))reopening(z,i);z.steps[i].values=vs;if(i===5)z.rates=rates;if(action==='complete'){z.steps[i].done=true;z.steps[i].review=day()}});delete f.dataset.dirty;if(action==='complete'&&i<7)stage=i+1;render();toast(action==='reopen'?'Etapa reaberta. As disciplinas seguintes voltaram para revisão.':action==='complete'?'Disciplina concluída.':'Rascunho salvo.');return;
 }
 if(kind==='attach'){const t=newTool(v('type'),Number(x.stage),v('title'));await commit(p,z=>z.tools.push(t));toolId=t.id;stage=t.stage;close();nav('tool');toast('Ferramenta anexada.');return}
 if(kind==='join'){
 let id;await commit(p,z=>{const parent=z.tools.find(t=>t.id===v('parent'));if(!parent||!outputs(parent).some(o=>o.id===v('source')))throw Error('Selecione uma saída válida.');
 let child;if(v('child').startsWith('new:')){const type=v('child').slice(4);child=newTool(type,Number(x.stage));z.tools.push(child)}else child=z.tools.find(t=>t.id===v('child'));
 if(!child||!allowedParent(z,child,parent))throw Error('Esta junção formaria um ciclo.');
 if(child.type==='why'&&(child.parent!==parent.id||child.source!==v('source')))child.verdict='Em análise';child.parent=parent.id;child.source=v('source');id=child.id});toolId=id;stage=getTool(selected()).stage;close();nav('tool');toast('Junção criada. A entrada aparece no topo da auxiliar.');return;
 }
 if(kind==='row'){await commit(p,z=>{
 const t=getTool(z),existing=t.rows.find(r=>r.id===f.dataset.row),r={id:existing?.id||uid()};
 if(t.type==='fish')Object.assign(r,{label:v('label'),family:v('family')});
 if(t.type==='plan'){r.vals=PLAN_KEYS.map((_,i)=>v('v'+i));r.status=v('status');if(!r.vals[0])throw Error('Descreva a ação.');if(r.status==='Concluída'&&(!r.vals[3]||!r.vals[4]))throw Error('Informe o responsável e a data para concluir esta ação.')}
 if(t.type==='isnot')Object.assign(r,{dimension:v('dimension'),yes:v('yes'),no:v('no'),diff:v('diff')});
 if(t.type==='check')Object.assign(r,{label:v('label'),status:v('status'),evidence:v('evidence')});
 if(('label' in r&&!r.label)||(t.type==='isnot'&&(!r.yes||!r.no)))throw Error('Preencha os campos obrigatórios.');
 if(existing)Object.assign(existing,r);else t.rows.push(r)
 });close();render();toast('Registro salvo.');return}
 if(kind==='why'){
 const vals=whyValues(f);validateWhy(vals);
 await commit(p,z=>{const t=getTool(z);if(!vals.conclusion&&z.tools.some(ch=>ch.parent===t.id))throw Error('Esta conclusão alimenta uma auxiliar. Desfaça a junção antes de apagá-la.');Object.assign(t,vals)});
 render();toast('Análise dos 5 Porquês salva.');return;
 }
 if(kind==='member'){if(!v('name')||!v('role'))throw Error('Preencha o nome e a função.');await commit(p,z=>z.members.push({id:uid(),name:v('name'),role:v('role')}));render();teamForm(selected());toast('Integrante adicionado.');return}
}
async function clickAction(a,v){
 let p=selected();
 if(a==='close'){close();return}if(a==='menu'){document.body.classList.toggle('menuopen');return}
 if(a!=='file'&&a!=='close')await flushDraft();p=selected();
 if(a==='cancelReportField'){render();return}
 if(a==='reportField'&&p&&(Object.hasOwn(reportFields,v)||v==='services')){reportFieldForm(p,v);return}
 if(a==='nav'){if(screen!=='project'&&screen!=='tool'&&p)stage=current(p);close();nav(v);return}
 if(a==='stat'){if(v==='open'||v==='closed'){nav('projects');statusFilter=v==='open'?'Em andamento':'Encerrados';render()}else{actionFilter=v;nav('actions')}return}
 if(a==='openRow'){const [pid,tid,rid]=v.split('/');setActive(list().find(z=>z.id===pid));toolId=tid;const t=getTool(selected());stage=t.stage;nav('tool');rowForm(t,rid);return}
 if(a==='strapExample'){if(!tenant)throw Error('Abra uma empresa primeiro.');const title='Falhas no arqueamento de embalagens vazias';let n=records.find(z=>z.henryOrigin?.kind==='example'&&z.henryOrigin?.template==='strapping-v1');if(!n){n=buildHenryProject({kind:'example',topic:title},[],null,'Exemplo 8D sobre '+title,operator.login);n.henryOrigin.template='strapping-v1';await saveProject(n);records.push(n)}mode='real';setActive(n);stage=0;nav('project');return}
 if(a==='deleteProject'||a==='confirmDeleteProject'){
  const target=records.find(project=>project.id===v);
  if(!target||!tenant)throw Error('Projeto indisponível.');
  if(a==='deleteProject'){
   modal('Excluir projeto?',`<p><strong>${esc(target.code)} · ${esc(target.title)}</strong></p><p>A exclusão é definitiva e inclui as disciplinas, as ferramentas e o relatório deste projeto.</p><div class="formend">${btn('Cancelar','close')}${btn('Excluir projeto','confirmDeleteProject','','danger',target.id)}</div>`);
   return;
  }
  await cloudProjects(tenant.id,target,true);
  records=records.filter(project=>project.id!==target.id);
  if(activeId===target.id){activeId='';toolId='';stage=0}
  close();nav('projects');toast('Projeto excluído.');return;
 }
 if(a==='new'){projectForm();return}if(a==='guide'){guide();return}
 if(a==='portable'){const dl=document.createElement('a');dl.href=location.protocol==='file:'?location.href:'8-IN-DO.html';dl.download='8-IN-DO.html';dl.click();return}
 if(a==='import'){pickFile('.json,application/json',async file=>{const parsed=JSON.parse(await file.text());if(parsed?.format!=='8indo-project'||parsed.version!==1)throw Error('Escolha um backup de projeto do 8 IN DO.');const n=cleanImport(parsed.project);await saveProject(n);records.push(n);mode='real';pref('mode',mode);setActive(n);stage=current(n);nav('project');toast('Backup importado como uma nova cópia.')});return}
 if(a==='attach'){attachForm(p,v);return}if(!p)return;
 if(a==='open'){const n=list().find(x=>x.id===v);if(n){setActive(n);stage=current(n);nav('project')}return}
 if(a==='actionTool'){const [id,tid]=v.split('/');setActive(list().find(z=>z.id===id));toolId=tid;stage=getTool(selected()).stage;nav('tool');return}
 if(a==='stage'||a==='backStage'){stage=Number(v);if(a==='backStage')nav('project');else render();return}
 if(a==='tool'){toolId=v;stage=getTool(p).stage;close();nav('tool');return}
 if(a==='editproject'){projectForm(p);return}if(a==='team'){teamForm(p);return}
 if(a==='removeMember'){await commit(p,z=>{z.members=z.members.filter((m,i)=>i===0||m.id!==v)});render();teamForm(selected());return}
 if(a==='ford'){const inModal=$('#modal').open;await commit(p,z=>{z.ford=!z.ford});render();if(inModal)teamForm(selected());toast(selected().ford?'Henry 8D incluído na equipe.':'Henry 8D retirado da equipe.');return}
 if(a==='join'){joinForm(p);return}if(a==='unlink'){const t=getTool(p);modal('Desfazer junção',`<div class="stack"><p>A entrada de ${esc(t.title)} será desvinculada. Os registros das duas ferramentas serão preservados.</p><div class="formend">${btn('Cancelar','close')}${btn('Desfazer junção','unlinkYes','link','primary')}</div></div>`);return}
 if(a==='unlinkYes'){await commit(p,z=>{const t=getTool(z);t.parent=null;t.source=''});close();render();toast('Junção desfeita.');return}
 if(a==='applyCause'){const t=getTool(p);if(t.verdict!=='Verificada'||!t.test||!t.conclusion)throw Error('Verifique a conclusão e registre a evidência antes de levá-la à D4.');await commit(p,z=>{const d=z.steps[3],key=TRACKS.indexOf(t.track);const add=(i,text)=>{const prev=d.values[i]||'';if(!prev.includes(text))d.values[i]=[prev,text].filter(Boolean).join('\n')};if(d.done)reopening(z,3);add(key,t.conclusion);add(3,t.title+' · '+t.test)});stage=3;nav('project');toast('Conclusão e evidência acrescentadas ao relatório da D4.');return}
 if(a==='fishFamily'){
  selectedFamily={tool:toolId,name:v};render();
  [...document.querySelectorAll('button[data-a="fishFamily"]')].find(button=>button.dataset.v===v)?.focus({preventScroll:true});return
 }if(a==='editrow'){rowForm(getTool(p),v);return}
 if(a==='evidence'){await addEvidence(p,stage);return}
 if(a==='file'){const f=p.steps.flatMap(s=>s.files).find(f=>f.id===v);if(f)download(f.name,new Blob([Uint8Array.from(atob(f.data),c=>c.charCodeAt(0))],{type:'application/octet-stream'}));return}
 if(a==='backup'){download(p.code+'-8-IN-DO.json',new Blob([JSON.stringify({format:'8indo-project',version:1,project:p})],{type:'application/json'}));return}
 if(a==='print'){window.print();return}
}
async function perform(fn){if(busy)return;busy=true;try{await fn()}catch(e){if(/Outro painel/.test(e.message)){records=await loadProjects();render()}failure(e.message||'Não foi possível concluir esta operação.')}finally{busy=false}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.preventDefault();perform(()=>clickAction(b.dataset.a,b.dataset.v||''))});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();perform(()=>formAction(f,e.submitter))});
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;$('#projectResults').innerHTML=filteredTable()}const f=e.target.closest('form[data-form=stage],form[data-form=why]');if(f)f.dataset.dirty='1'});
document.addEventListener('change',e=>{const b=e.target;if(b.closest('form[data-form=join]')){if(b.name==='parent')refreshJoin(selected());if(b.name==='child')$('#joinStage').hidden=!b.value.startsWith('new:');return}
 if(b.id==='mode'||b.id==='theme'||b.id==='projectPick'){const value=b.value;perform(async()=>{await flushDraft();if(b.id==='mode'){mode=value;pref('mode',mode);activeId=pref('active.'+mode)||'';if(['project','tool'].includes(screen))screen='projects'}if(b.id==='theme'){theme=value;pref('theme',value);document.documentElement.dataset.theme=value}if(b.id==='projectPick'){setActive(list().find(x=>x.id===value))}if(selected()&&b.id!=='theme')stage=current(selected());render()});return}
 if(b.id==='statusFilter'){statusFilter=b.value;$('#projectResults').innerHTML=filteredTable()}
});
window.addEventListener('beforeprint',prepareReportPrint);
window.addEventListener('afterprint',()=>$('#print').replaceChildren());
window.addEventListener('beforeunload',e=>{if($('#view form[data-dirty="1"]')){e.preventDefault();e.returnValue=''}});
