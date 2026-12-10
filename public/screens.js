function stageTabs(p){return `<div class="stagebar" aria-label="Disciplinas">${p.steps.map((s,i)=>`<button class="stagebtn ${s.done?'done':''} ${i===stage?'sel':''}" title="${attr(STAGES[i].name)}" aria-pressed="${i===stage}" data-a="stage" data-v="${i}">D${i+1}${s.done?' ✓':''}<br><small>${attr(STAGES[i].name)}</small></button>`).join('')}</div>`}
function henryReportNotice(p){
 if(p.henryOrigin?.kind==='example')return '<p class="tip">Exemplo didático criado pelo Henry. Quantidades, ensaios e decisões são simulados.</p>';
 if(p.henryOrigin?.kind==='draft')return '<p class="tip">Projeto iniciado com o Henry. Confira os relatos, as hipóteses e as evidências com a equipe.</p>';
 return '';
}
function projectPage(p){
 const s=STAGES[stage],d=p.steps[stage],ts=p.tools.filter(t=>t.stage===stage);
 return heading(p.title,p.code+' · '+p.area+' · Líder: '+p.leader,btn('Editar projeto','editproject','edit')+btn('Excluir projeto','deleteProject','','',p.id)+btn('Relatório','nav','report','','reports'))+henryReportNotice(p)+projectPick()+stageTabs(p)+
 `<div class="splitGrid"><section class="card pad stack"><div class="section-head"><div><small>Disciplina D${stage+1}</small><h2>${s.name}</h2></div>${tag(d.done?'Concluída':'Em elaboração',d.done?'green':'blue')}</div><p class="sub">${s.objective}</p>${p.ford?henryIntervention(p,stage):''}<form data-form="stage" class="stack" data-stage="${stage}" data-project="${p.id}">${s.fields.map((l,i)=>areaField(l,'f'+i,d.values[i])).join('')}${stage===5?rateForm(p.rates):''}<div class="formend">${btn('Anexar evidência','evidence','clip')}<button class="btn" type="submit" value="save">Salvar rascunho</button><button class="btn primary" type="submit" value="${d.done?'reopen':'complete'}">${d.done?'Reabrir etapa':'Concluir etapa'}</button></div></form>${d.files.length?`<div class="stack tight"><h3>Evidências anexadas</h3>${d.files.map(f=>btn(f.name,'file','download','',f.id)).join('')}</div>`:''}</section>
 <aside class="stack"><section class="card pad stack"><div class="row">${tile('tools','blue')}<div><small>Aplicação na D${stage+1}</small><h2>Ferramentas da etapa</h2></div></div>${tree(p,ts)}<div class="actions">${btn('Anexar ferramenta','attach','plus','primary')}${btn('Junção','join','link')}</div><div class="hr"></div><h3>Ferramentas recomendadas</h3><div class="tagbar">${s.tools.map(k=>btn(TOOL[k].name,'attach',TOOL[k].icon,'chipbtn',k)).join('')}</div><div class="tip">${s.tips.map(x=>`<p>${x}</p>`).join('')}</div></section>
 <section class="card pad stack"><div class="row">${tile('team','teal')}<h2>Equipe do projeto</h2></div>${p.members.map(m=>`<div><b>${esc(m.name)}</b><small> · ${esc(m.role)}</small></div>`).join('')}${p.ford?`<div class="row"><img class="avatar" src="henry-blink.svg" alt=""><div><b>Henry 8D</b><small> · Consultor virtual</small></div></div>`:''}<div class="actions">${btn('Gerenciar equipe','team','team')}</div></section>${p.ford?'':henryIntervention(p,stage)}</aside></div>`;
}
function toolPage(p,t){
 if(!t)return empty('Selecione uma ferramenta do projeto.');
 const ds=TOOL[t.type],{parent,result}=origin(p,t),children=p.tools.filter(x=>x.parent===t.id);
 return heading(t.title,'D'+(t.stage+1)+' · '+p.title,btn('Voltar à etapa','backStage','folder','',t.stage)+btn('Junção','join','link')+(t.type==='plan'?btn('Imprimir 5W2H / PDF','print','report','primary'):''))+
 `${parent?`<div class="linked"><b>Entrada de ${esc(parent.title)}</b><p>${esc(result?.label||'Saída de origem indisponível')}${result?.status?' · '+esc(result.status):''}</p></div>`:''}`+
 `<div class="${['fish','plan'].includes(t.type)?'tool-workspace-wide':'splitGrid'}"><div class="card pad stack"><div class="row">${tile(ds.icon,ds.color)}<div><small>${ds.tag}</small><h2>${ds.name}</h2></div></div><p class="sub">${ds.desc}</p>${toolExample(t.type)}${toolBody(t,p)}</div><aside class="card pad stack"><h2>Ferramentas auxiliares</h2>${tree(p,children)}${btn('Criar junção','join','link')}<div class="hr"></div><p class="hint">A junção usa uma saída específica como entrada da próxima ferramenta. O vínculo acompanha a investigação entre disciplinas.</p>${parent?btn('Abrir ferramenta principal','tool',TOOL[parent.type].icon,'',parent.id)+btn('Desfazer junção','unlink','link'):''}</aside></div>`;
}
function toolBody(t,p){
 if(t.type==='why')return `<form data-form="why" class="stack">${select('Trilha de investigação','track',TRACKS,t.track)}${t.answers.map((a,i)=>`<div class="whyline"><b>${i+1}</b><div>${i>0&&t.answers[i-1]?`<p class="hint">Resposta anterior · ${esc(t.answers[i-1])}</p>`:''}${areaField('Por quê '+(i+1)+'?','a'+i,a)}</div></div>`).join('')}${areaField('Conclusão da cadeia','conclusion',t.conclusion)}${areaField('Teste realizado e evidência','test',t.test)}${select('Resultado da verificação','verdict',['Em análise','Verificada','Refutada'],t.verdict)}<div class="formend"><button class="btn primary">Salvar análise</button>${t.verdict==='Verificada'?btn('Levar conclusão à D4','applyCause','report'):''}</div></form>`;

  if (t.type === 'plan') return planMatrix(t.rows, t.title, true) + `<div>${btn('Adicionar ação','editrow','plus','primary')}</div>`;
  const fish = t.type === 'fish';
  const compare = t.type === 'isnot';
  const label = fish ? 'hipótese' : compare ? 'comparação' : 'verificação';
  const family = fish && selectedFamily.tool === t.id ? selectedFamily.name : '';
  const displayed = family ? t.rows.filter(r => r.family === family) : t.rows;
  const rows = displayed.map(r => `<div class="datarow"><div class="grow breakword"><small>${esc(fish ? r.family : compare ? r.dimension : r.status)}</small><b class="tname">${esc(compare ? r.yes+' / '+r.no : r.label)}</b>${compare ? `<small>${esc(r.diff)}</small>` : ''}</div>${btn('Editar','editrow','edit','',r.id)}</div>`).join('');
  const filters = fish ? fishDiagram(t, p, true) +
    `<div class="fish-list-head"><h3>${esc(family ? 'Hipóteses de '+family : 'Hipóteses da equipe')} (${displayed.length})</h3>
    <button type="button" class="btn chipbtn${family ? '' : ' on'}" data-a="fishFamily" data-v="" aria-pressed="${!family}">Todas as famílias</button></div>` : '';
  return `${filters}<div>${rows || empty(family ? 'Nenhuma hipótese registrada nesta família.' : 'Adicione a primeira entrada para começar.')}</div><div>${btn('Adicionar '+label,'editrow','plus','primary')}</div>`;
}
function caseCard(c){return `<article class="research"><div class="row between wrap"><b>Caso ${esc(String(c.id).padStart(3,'0'))}</b>${tag('Dossiê · p. '+c.page,'neutral')}</div><small>${esc(c.segment)}</small><p><b>${esc(c.problem)}</b></p><p><b>Hipótese de referência.</b> ${esc(c.cause)}</p><p><b>Ação do caso.</b> ${esc(c.action)}</p></article>`}
function toolReport(t, p) {
  const org = origin(p, t);
  const title = t.title === TOOL[t.type].name ? t.title : `${t.title} · ${TOOL[t.type].name}`;
  let details;
  if (t.type === 'plan') {
    details = planMatrix(t.rows, t.title);
  } else if (t.type === 'fish') {
    details = fishDiagram(t, p) + (t.rows.length ? '' : '<p>Sem registros.</p>');
  } else if (t.type === 'why') {
    details = `<p>Trilha: ${esc(t.track)}</p>` + t.answers.map((v,i) => v ? `<p>${i+1}. ${esc(v)}</p>` : '').join('') +
      `<p>Conclusão: ${esc(t.conclusion || 'Pendente')} · ${esc(t.verdict)}</p><p>Evidência: ${esc(t.test || 'Pendente')}</p>`;
  } else {
    const rows = t.rows.map(r => t.type === 'isnot' ? `<p><b>${esc(r.dimension)}</b> · É: ${esc(r.yes)} · Não é: ${esc(r.no)} · Diferença: ${esc(r.diff)}</p>` :
        `<p><b>${esc(r.label)}</b> · ${esc(r.status)} · ${esc(r.evidence)}</p>`).join('');
    details = rows || '<p>Sem registros.</p>';
  }
  return `<div class="research"><h4>${esc(title)}</h4>${org.parent ? `<p>Entrada de ${esc(org.parent.title)}: ${esc(org.result?.label)}</p>` : ''}${details}</div>`;
}
const reportFields = {title:'Nome do projeto', heading:'Título do relatório', documentRef:'Formulário e revisão', ra:'Código do projeto (RA Nº)', opened:'Data de abertura', client:'Cliente', plant:'Planta', area:'Projeto / Área'};
const reportServices = ['Transporte', 'Logística', 'Serv. Ind.'];
function reportDefaults(p) {
  const sese = /\bsese\b/.test(norm(tenant.name+' '+tenant.code));
  return {title:p.title, heading:'REGISTRO DE AÇÃO 8D', documentRef:sese?'F-16-01 Rev.01':'', ra:p.code, opened:(p.created||'').slice(0,10),
    client:sese?'VW BRASIL':tenant.name, plant:sese?'P.U. SÃO CARLOS.':'', area:p.area,
    services:[]};
}
function reportData(p) {
  return {...reportDefaults(p), ...p.reportData};
}
function reportFieldForm(p,key) {
  const label=key==='services'?'Tipo de serviço':reportFields[key];
  const d=reportData(p);
  const field=key==='services'
    ? reportServices.map(service=>`<label><input type="checkbox" name="services" value="${service}" ${(d.services||[]).includes(service)?'checked':''}> ${service}</label>`).join('')
    : input(label,key,d[key],key==='opened'?'date':'text');
  render();
  const pen=document.querySelector(`[data-a="reportField"][data-v="${key}"]`);
  if(!pen)return;
  const host=pen.closest('.ra-fields > div')||pen.parentElement;
  const form=document.createElement('form');
  form.className='stack';
  form.dataset.form='reportField';
  form.dataset.key=key;
  form.innerHTML=`${field}<div><button class="btn primary">Salvar</button> <button type="button" class="btn" data-a="cancelReportField">Cancelar</button></div>`;
  host.replaceChildren(form);
  form.querySelector('input')?.focus();
}
function reportHeader(p,editable=false) {
  const d=reportData(p);
  const pen=key=>editable?` <button type="button" class="report-pen" data-a="reportField" data-v="${key}" aria-label="Editar ${reportFields[key]||'Tipo de serviço'}" title="Editar ${reportFields[key]||'Tipo de serviço'}">${ico('edit',16)}</button>`:'';
  const cell=(key,label,value)=>`<div><strong>${label}${pen(key)}</strong><span>${esc(value||'Não informado')}</span></div>`;
  return `<small>${esc(d.documentRef)}${pen('documentRef')}</small><h1>${esc(d.heading)}${pen('heading')}</h1><div class="ra-fields">
    ${cell('ra','RA Nº',d.ra)}${cell('opened','Data de abertura',d.opened?d.opened.split('-').reverse().join('/'):'')}
    ${cell('client','Cliente',d.client)}${cell('plant','Planta',d.plant)}${cell('area','Projeto / Área',d.area)}
    ${cell('services','Tipo de serviço',reportServices.map(s=>((d.services||[]).includes(s)?'☒ ':'☐ ')+s).join('   '))}</div><h2>${esc(d.title)}${pen('title')}</h2>`;
}
function reportTeam(p) {
  const row=(kind,name,role)=>`<tr><td>${kind}</td><td>${esc(name)}</td><td>${esc(role||'')}</td></tr>`;
  const members=p.members||[];
  const lead=members.find(m=>m.name===p.leader);
  return `<h3>1. Equipe</h3><table class="ra-team"><thead><tr><th>Participação</th><th>Nome</th><th>Cargo / setor</th></tr></thead><tbody>
    ${row('Líder',p.leader,lead?.role)}${members.filter(m=>m!==lead).map(m=>row('Equipe',m.name,m.role)).join('')}
    ${p.ford?row('Equipe','Henry 8D','Consultor virtual'):''}</tbody></table>`;
}
function reportHTML(p,editable=false){return `<header><div class="row">${companyBadge(tenant)}<b>${esc(tenant.name)} · ${esc(tenant.code)}</b></div>${reportHeader(p,editable)}${henryReportNotice(p)}<p>${esc(p.leader)} · Prioridade ${esc(p.priority)} · Prazo ${esc(dateText(p.due,true))}</p><p>${done(p)} de 8 disciplinas concluídas${p.demo?' · Caso de demonstração':''}</p></header><section class="reportsec"><h2>Problema inicial</h2><p class="preserve">${esc(p.problem)}</p>${reportTeam(p)}${p.d0?`<h3>D0 · Resposta de emergência</h3><p>${esc(p.d0)}</p>`:''}</section>${p.steps.map((d,i)=>`<section class="reportsec"><h2>D${i+1} · ${STAGES[i].name}</h2><small>${d.done?'Concluída em '+dateText(d.review,true):'Em elaboração'}</small><dl>${STAGES[i].fields.map((l,j)=>`<dt>${l}</dt><dd>${esc(d.values[j]||'Pendente')}</dd>`).join('')}</dl>${i===5&&p.rates?rateChart(p.rates):''}${p.tools.filter(t=>t.stage===i).map(t=>toolReport(t,p)).join('')}${d.files.length?`<p><b>Evidências anexadas</b> · ${d.files.map(f=>esc(f.name)).join(', ')}</p>`:''}${p.chats.filter(c=>c.stage===i).map(c=>`<div class="research"><b>Consulta a Henry 8D</b><p>${esc(c.q)}</p><p>${esc(c.text)}</p>${c.refs?.length?`<p>Casos de referência: ${c.refs.map(x=>esc(x)).join(', ')}</p>`:''}</div>`).join('')}</section>`).join('')}`}
function reportPage(p){return heading('Relatório 8D','Consulte as disciplinas, as evidências e a relação entre as ferramentas.',btn('Backup do projeto','backup','download')+btn('Imprimir / PDF','print','report','primary'))+projectPick()+`<article class="card pad">${reportHTML(p,true)}</article>`}

function prepareReportPrint() {
  const target = $('#print');
  const p = selected();
  if (!tenant || !p || document.body.classList.contains('portal')) {
    target.replaceChildren();
    return;
  }
  const tool = screen === 'tool' ? getTool(p) : null;
  target.innerHTML = tool?.type === 'plan' ? planPrintReport(p, tool) : reportHTML(p);
}

const rateKeys=['Falhas antes','Unidades antes','Falhas depois','Unidades depois'];
function rateForm(r){return '<div class="fordcard stack"><div><h3>Taxa de não conformidade</h3><p class="hint">Opcional. Use a mesma unidade nas duas amostras para comparar a eficácia no painel e no relatório.</p></div><div class="half">'+rateKeys.map((k,i)=>input(k,'rate'+i,r?.[i]??'','number')).join('')+'</div></div>'}
function readRate(f){const raw=rateKeys.map((_,i)=>f.elements['rate'+i].value.trim());if(raw.every(x=>!x))return null;const a=raw.map(Number);if(raw.some(x=>!x)||a.some(x=>!Number.isSafeInteger(x)||x<0)||!a[1]||!a[3]||a[0]>a[1]||a[2]>a[3])throw Error('Para calcular a taxa, preencha os quatro números. A amostra deve ser positiva e conter pelo menos a quantidade de falhas.');return a}
function rateChart(a){if(!Array.isArray(a)||a.length!==4||!a.every(Number.isFinite)||!a[1]||!a[3])return '';const b=100*a[0]/a[1],c=100*a[2]/a[3],fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});return '<div class="research"><b>Taxa de não conformidade</b><p>Antes: '+fmt(b)+'% ('+a[0]+' de '+a[1]+'). Depois: '+fmt(c)+'% ('+a[2]+' de '+a[3]+').</p><p>Variação: '+(c>b?'+':'')+fmt(c-b)+' pontos percentuais.</p></div>'}
