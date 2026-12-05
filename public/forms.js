function formShell(kind,body,submit='Salvar',data=''){return `<form data-form="${kind}" ${data} class="stack">${body}<div class="formend">${btn('Cancelar','close')}<button class="btn primary">${esc(submit)}</button></div></form>`}
function projectForm(p){
 modal(p?'Editar projeto':'Novo projeto 8D',formShell('project',input('Título do projeto','title',p?.title||'','text',true)+areaField('Descrição do problema','problem',p?.problem||'',true)+`<div class="half">${input('Área ou processo','area',p?.area||'','text',true)}${input('Líder do projeto','leader',p?.leader||'','text',true)}${select('Prioridade','priority',['Baixa','Média','Alta','Crítica'],p?.priority||'Média')}${input('Prazo do 8D','due',p?.due||'','date')}</div>`+areaField('D0 · Resposta de emergência, se aplicável','d0',p?.d0||'')+`<label class="checklabel"><input type="checkbox" name="ford" ${p?.ford?'checked':''}>Incluir Henry 8D como consultor virtual do time</label>`,p?'Salvar alterações':'Criar projeto',p?'data-edit="1"':''));
}
function attachForm(p,k){
 if(!p){projectForm();return}
 modal('Anexar ferramenta',formShell('attach',select('Disciplina','stage',STAGES.map((s,i)=>[i,'D'+(i+1)+' · '+s.short]),stage)+select('Ferramenta','type',Object.entries(TOOL).map(([v,d])=>[v,d.name]),k||STAGES[stage].tools[0])+input('Nome desta aplicação (opcional)','title',''), 'Anexar ao projeto'));
}
function allowedParent(p,child,candidate){
 let n=candidate;
 while(n){if(n.id===child?.id)return false;n=p.tools.find(x=>x.id===n.parent)}
 return true;
}
function joinForm(p){
 const candidates=p.tools.filter(t=>outputs(t).length);const focused=screen==='tool'?getTool(p):null;
 if(!candidates.length){modal('Junção de ferramentas',`<div class="stack">${empty('Preencha uma saída na ferramenta principal. Pode ser uma hipótese do Ishikawa, a conclusão dos 5 Porquês ou uma ação do 5W2H.')}${btn('Anexar ferramenta','attach','plus','primary')}${tree(p,p.tools)}</div>`);return}
 const preferred=candidates.find(x=>x.id===focused?.id)||candidates.find(t=>t.stage===stage)||candidates[0];
 modal('Junção de ferramentas',formShell('join',`<p class="sub">Escolha a ferramenta principal, o resultado que será investigado e a auxiliar que receberá esse resultado.</p>${select('1. Ferramenta principal','parent',candidates.map(t=>[t.id,'D'+(t.stage+1)+' · '+t.title]),preferred.id)}<div id="joinChoices" class="stack"></div>`, 'Vincular ferramentas'));
 refreshJoin(p);
}
function refreshJoin(p){
 const f=$('form[data-form=join]'),parent=p.tools.find(t=>t.id===f.elements.parent.value);
 const existing=p.tools.filter(t=>t.id!==parent.id&&allowedParent(p,t,parent));
 const suggested=parent.type==='fish'?'why':parent.type==='why'?'plan':'check';
 $('#joinChoices').innerHTML=select('2. Saída da principal','source',outputs(parent).map(o=>[o.id,o.label+(o.status?' · '+o.status:'')]),'')+
 select('3. Ferramenta auxiliar','child',[...Object.entries(TOOL).map(([k,v])=>['new:'+k,'Criar · '+v.name]),...existing.map(t=>[t.id,'Existente · D'+(t.stage+1)+' · '+t.title])],'new:'+suggested)+`<div id="joinStage">${select('Disciplina da nova auxiliar','stage',STAGES.map((s,i)=>[i,'D'+(i+1)+' · '+s.short]),parent.type==='why'&&parent.stage===3?4:parent.stage)}</div><p class="hint" id="joinHelp">Uma auxiliar existente mantém seus registros. Ao vinculá-la a outra saída, a nova origem substitui a anterior.</p>`;
}
function rowForm(t,id){
 const r=t.rows.find(x=>x.id===id),verb=r?'Editar':'Adicionar';let fields,title;
 if(t.type==='fish'){title='hipótese';fields=select('Família de causa','family',FAMILIES,r?.family||(selectedFamily.tool===t.id?selectedFamily.name:'')||FAMILIES[0])+areaField('Hipótese observável','label',r?.label,true)}
 if(t.type==='plan'){title='ação 5W2H';fields=PLAN_KEYS.map((k,i)=>input(k+(i===6?' (valor e moeda)':''),'v'+i,r?.vals?.[i]||(i===1&&!r?origin(selected(),t).result?.label:'')||'',i===3?'date':'text',i===0)).join('')+select('Situação','status',['Planejada','Em andamento','Concluída'],r?.status)}
 if(t.type==='isnot'){title='comparação';fields=select('Dimensão','dimension',['Objeto','Local','Tempo','Extensão'],r?.dimension)+areaField('É · condição afetada','yes',r?.yes,true)+areaField('Não é · condição preservada','no',r?.no,true)+areaField('Diferença relevante','diff',r?.diff)}
 if(t.type==='check'){title='verificação';fields=areaField('Ponto de verificação','label',r?.label,true)+select('Resultado','status',['Pendente','Conforme','Não conforme'],r?.status)+areaField('Evidência ou medição','evidence',r?.evidence)}
 modal(verb+' '+title,formShell('row',fields,'Salvar registro',`data-row="${attr(r?.id||'')}"`));
}
function teamForm(p){modal('Equipe do projeto',`<div class="stack">${p.members.map((m,i)=>`<div class="row between"><div><b>${esc(m.name)}</b><p class="hint">${esc(m.role)}</p></div>${i?btn('Remover','removeMember','','',m.id):tag('Líder','blue')}</div>`).join('')}<div class="hr"></div><div class="row"><img class="avatar" src="henry-blink.svg" alt=""><div class="grow"><b>Henry 8D</b><p class="hint">Consultor virtual offline</p></div>${btn(p.ford?'Retirar do time':'Incluir no time','ford','team')}</div><div class="hr"></div>${formShell('member',input('Nome do integrante','name','','text',true)+input('Função na investigação','role','','text',true),'Adicionar integrante')}</div>`)}
function guide(){modal('Guia do método 8D',`<div class="stack"><div><h3>8 IN DO · 8D em ação</h3><p class="sub">Abra um projeto com o desvio observado. Registre o trabalho da equipe em D1 a D8 e use D0 quando houver resposta de emergência.</p></div>${STAGES.map((s,i)=>`<div><b>D${i+1} · ${s.name}</b><p class="small">${s.objective}</p></div>`).join('')}<div class="hr"></div><h3>Como usar a junção</h3><p class="small">Registre uma hipótese no Ishikawa. Em Junção, selecione a hipótese e crie os 5 Porquês como auxiliar. Depois de verificar a conclusão, use outra junção para alimentar o 5W2H em D5.</p><h3>Dados da empresa</h3><p class="small">Cada usuário acessa os projetos da empresa vinculada ao seu login. O assistente pesquisa a base local de casos. O acesso e a gravação dos projetos exigem conexão ao servidor.</p><h3>Referências</h3><p class="small">Dossiê Bibliográfico da Metodologia 8D, 43 páginas, fornecido para este projeto. O 8D foi estruturado pela Ford Motor Company.</p><p class="small" id="credit"></p><a href="https://asq.org/quality-resources/eight-disciplines-8d" target="_blank" rel="noopener">ASQ · Eight Disciplines</a></div>`);$('#credit').textContent='Avatar de Henry 8D formado por linhas e pontos de uma rede neural.'}
function reopening(p,i){for(let j=i;j<8;j++){p.steps[j].done=false;p.steps[j].review=''}}
function stageValues(form){return Object.fromEntries(STAGES[Number(form.dataset.stage)].fields.map((_,i)=>[i,form.elements['f'+i].value.trim()]))}
function whyValues(f){return {track:f.elements.track.value,answers:Array.from({length:5},(_,i)=>f.elements['a'+i].value.trim()),test:f.elements.test.value.trim(),conclusion:f.elements.conclusion.value.trim(),verdict:f.elements.verdict.value}}
function validateWhy(vals){
 if(vals.verdict!=='Em análise'&&(!vals.test||!vals.conclusion||!vals.answers.some(Boolean)))throw Error('Para registrar o resultado do teste, preencha a cadeia investigada, a conclusão e a evidência.');
}
async function commit(p,change){const copy=structuredClone(p);change(copy);await saveProject(copy);records=records.map(x=>x.id===copy.id?copy:x);return copy}
async function flushDraft(){
 const f=$('#view form[data-dirty="1"]');if(!f)return;
 const p=selected();if(f.dataset.form==='stage'){const i=Number(f.dataset.stage),vs=stageValues(f),rates=i===5?readRate(f):undefined;await commit(p,x=>{if(x.steps[i].done)reopening(x,i);x.steps[i].values=vs;if(i===5)x.rates=rates})}
 if(f.dataset.form==='why'){const vals=whyValues(f);validateWhy(vals);await commit(p,x=>{const t=getTool(x);if(!vals.conclusion&&x.tools.some(ch=>ch.parent===t.id))throw Error('Esta conclusão alimenta uma auxiliar. Desfaça a junção antes de apagá-la.');Object.assign(t,vals)})}
 delete f.dataset.dirty;
}
function nextCode(){const highest=Math.max(0,...records.filter(x=>!x.demo).map(x=>Number(x.code.split('-').pop())||0));return '8D-'+String(highest+1).padStart(3,'0')}
function download(name,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function pickFile(accept,fn){const f=document.createElement('input');f.type='file';f.accept=accept;f.onchange=async()=>{try{if(f.files[0])await fn(f.files[0])}catch(e){failure(e.message)}};f.click()}
async function addEvidence(p,i){pickFile('image/*,.pdf,.xlsx,.csv,.txt,.docx',async f=>{if(f.size>15*1024*1024)throw Error('Cada evidência pode ter até 15 MB.');const data=await new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>bad(Error('Falha na leitura.'));reader.readAsDataURL(f)});await commit(p,x=>x.steps[i].files.push({id:uid(),name:f.name,data}));render();toast('Evidência anexada à D'+(i+1)+'.')})}
function cleanImport(x){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),str=v=>typeof v==='string',validId=v=>str(v)&&/^[\w-]{1,100}$/.test(v),fail=()=>{throw Error('Arquivo incompatível ou com vínculos inválidos. Importe um backup do 8 IN DO.')};
 if(!obj(x)||!['title','problem','area','leader','priority'].every(k=>str(x[k]))||!x.title.trim()||!Array.isArray(x.steps)||x.steps.length!==8||!Array.isArray(x.members)||!x.members.length||!Array.isArray(x.tools)||!Array.isArray(x.chats))fail();
 for(const [i,s] of x.steps.entries()){if(!obj(s)||typeof s.done!=='boolean'||!obj(s.values)||!Object.values(s.values).every(str)||!Array.isArray(s.files)||s.files.some(f=>!validId(f.id)||!str(f.name)||!str(f.data)||!/^[A-Za-z0-9+/]*={0,2}$/.test(f.data))||(s.done&&i>0&&!x.steps[i-1].done))fail()}
 if(x.members.some(m=>!obj(m)||!validId(m.id)||!str(m.name)||!str(m.role)))fail();
 const ids=new Set();for(const t of x.tools){
 if(!obj(t)||!Object.hasOwn(TOOL,t.type)||!validId(t.id)||ids.has(t.id)||!Number.isInteger(t.stage)||t.stage<0||t.stage>7||!str(t.title)||!Array.isArray(t.rows)||!Array.isArray(t.answers)||t.answers.length!==5||!t.answers.every(str)||!['conclusion','test','verdict','track'].every(k=>str(t[k])))fail();ids.add(t.id);
 const rows=new Set();for(const r of t.rows){if(!obj(r)||!validId(r.id)||rows.has(r.id))fail();rows.add(r.id);if(t.type==='plan'&&(!Array.isArray(r.vals)||r.vals.length!==7||!r.vals.every(str)||!str(r.status)))fail();if(t.type==='fish'&&(!FAMILIES.includes(r.family)||!str(r.label)))fail();if(t.type==='check'&&!['label','status','evidence'].every(k=>str(r[k])))fail();if(t.type==='isnot'&&!['yes','no','diff','dimension'].every(k=>str(r[k])))fail()}}
 for(const t of x.tools){if(t.parent&&(!ids.has(t.parent)||!origin(x,t).result||!Number.isFinite(ancestryDepth(x,t))))fail()}
 if(x.chats.some(c=>!obj(c)||!Number.isInteger(c.stage)||c.stage<0||c.stage>7||!str(c.q)||!str(c.text)||!str(c.at)||!Array.isArray(c.refs)||!c.refs.every(v=>typeof v==='number'||str(v))))fail();
 x.id=uid();x.rev=0;x.code=nextCode();x.demo=false;return x;
}
