'use strict';

// Each entry uses the same field order as the stage form.
const henryStageFields=[
 [
  ['objetivo|missão|meta da equipe','O que a equipe precisa resolver neste projeto?',/\b(objetivo|missao|meta da equipe|investigar|reduzir|eliminar)\b/],
  ['equipe|integrantes|áreas|responsabilidades','Quem participa e o que cada pessoa ou área vai fazer?',/\b(responsaveis|equipe|qualidade|engenharia|logistica|operacao|lider|manutencao)\b/],
  ['patrocinador|recursos|apoio','Quem libera os recursos e quais recursos estão disponíveis?',/patrocin|orcamento|recursos|libera a verba/]
 ],[
  ['objeto|defeito|problema|desvio','Qual peça, embalagem ou operação apresentou o defeito? O que você viu?',/defeito|rasgad|solt[oa]|froux|amassad|avariad|quebrad|trocad|vazam|falh|trinc|invertid/],
  ['requisito|padrão|padrão esperado|esperado|especificação','Como deveria estar o produto ou o processo? Existe um padrão que descreva isso?',/deve[mr]?\b|deveria|esperad|requisito|padrao|especificacao|tolerancia/],
  ['local|local e turno|onde e quando|onde|turno|local e data','Em qual posto ou local isso ocorreu? Em que data ou turno?',/\b(doca|posto|turno|dia|linha|estacao|galpao|expedicao|armazem)\b/],
  ['quantidade|amostra|quantidade afetada|total avaliado|universo avaliado|extensão|contagem','Quantas unidades apresentaram o defeito e quantas foram avaliadas ao todo?',/quantidade|avaliad|inspecion|de um total|afetad/]
 ],[
  ['lote|lote suspeito|limite','Qual lote, período ou faixa de números está sob suspeita?',/lote|rastreabili|intervalo|numero de serie/],
  ['contenção|ação de contenção|locais protegidos','O que a equipe fez para conter o problema e em quais locais?',/segreg|bloque|quarenten|retiv|isolam|triagem/],
  ['eficácia|evidência|evidência da contenção','Como vocês verificaram se a contenção segurou as unidades com defeito?',/evidencia|comprov|verific|inspecion|eficacia/],
  ['critério|retirada|critério de retirada','Qual condição precisa ser atendida antes de retirar a contenção?',/criterio|somente|retirar|retirada|liberar quando/]
 ],[
  ['causa|ocorrência|causa raiz','O que no processo gerou o defeito? Como descobriram isso?',/causa|originou|provocou|gerou|ocorrencia/],
  ['escape|falha de detecção|detecção','Em qual controle o defeito passou e por que ele não foi detectado?',/escape|detect|passou|inspecao|sensor/],
  ['sistêmica|condição sistêmica|sistema','Qual condição de gestão ou do padrão permitiu que a falha persistisse?',/sistemic|gestao|revisao|pfmea|plano de controle/],
  ['teste|evidência|verificação','Qual teste foi feito e qual resultado apoia ou refuta a hipótese?',/test[ae]|ensaio|evidencia|reproduz|comprov/]
 ],[
  ['ação|ação corretiva|ação permanente','Qual ação foi escolhida para a causa e para a falha de detecção?',/acao|corrigir|instalar|substituir|implementar/],
  ['alternativas|riscos','Quais alternativas vocês compararam e que riscos encontraram?',/alternativ|risco|comparam/],
  ['critério|aceitação|critério do piloto','Qual resultado foi combinado para aceitar o piloto?',/criterio|aceitacao|meta|devera/],
  ['piloto|resultado|resultado do piloto|evidência','O que o piloto mostrou e onde ficou registrada a evidência?',/resultado|piloto mostrou|ensaio|obtivemos|evidencia/]
 ],[
  ['implantação|ação|ação implantada','Qual ação entrou em operação, em que local e em que data?',/implant|instalad|implement|entrou em operacao/],
  ['indicador|antes e depois|taxa','Qual foi o indicador antes e depois da ação, usando a mesma unidade?',/indicador|antes|depois|taxa|ppm/],
  ['amostra|período|período de observação','Qual foi o tamanho da amostra e por quanto tempo vocês acompanharam?',/amostra|periodo|durante|dias|semanas/],
  ['decisão|retirada|decisão sobre a contenção','A contenção foi mantida ou retirada? Quem decidiu e com base em quê?',/decisao|conten[cç]ao|mantida|retirada/]
 ],[
  ['documentos|revisões|padrão','Quais documentos mudaram e quais são as novas revisões?',/document|revisao|pfmea|instrucao|procedimento/],
  ['linhas|produtos|abrangência','Que outras linhas ou produtos foram avaliados para a mesma falha?',/outra|outr[oa]s|linhas|produtos|abrangencia/],
  ['responsável|evidência|padronização','Quem padronizou a mudança e que registro comprova sua aplicação?',/responsavel|evidencia|padroniz|treinou|assinou/]
 ],[
  ['lição|lição aprendida|aprendizado','O que a equipe aprendeu que pode usar no próximo caso?',/aprend|licao/],
  ['eficácia|evidência|acompanhamento','Por quanto tempo o resultado se manteve e qual registro demonstra isso?',/sustent|permaneceu|acompanh|recorrencia|eficacia/],
  ['aprovação|reconhecimento|aprovação final','Quem aprovou o encerramento e quais contribuições da equipe foram reconhecidas?',/aprov|reconhec|encerrou/]
 ]
];
function henryFieldIndex(stage,label){
 const key=norm(label).trim().replace(/^(?:o |a |os |as )/,'');
 const number=key.match(/^campo\s*([1-9])$/);
 if(number)return Number(number[1])<=STAGES[stage].fields.length?Number(number[1])-1:-1;
 return henryStageFields[stage].findIndex((spec,j)=>[STAGES[stage].fields[j],...spec[0].split('|')].some(name=>norm(name)===key));
}
function henryNamedField(i,question){
 const n=' '+norm(question).replace(/[^\p{L}\d]+/gu,' ').trim()+' ';
 const matches=[];
 STAGES[i].fields.forEach((name,j)=>{
  for(const alias of [name,...henryStageFields[i][j][0].split('|')]){
   const key=norm(alias).replace(/[^\p{L}\d]+/gu,' ').trim();
   if(n.includes(' '+key+' ')&&!['onde','turno','equipe','sistema','apoio'].includes(key))matches.push({j,length:key.length});
  }
 });
 return matches.sort((a,b)=>b.length-a.length)[0]?.j;
}
function henryStageFacts(p,i){
 const fields={},tools=(p.tools||[]).filter(t=>t.stage===i);
 const text=(j,lines)=>{const value=lines.filter(Boolean).join('\n');if(value)fields[j]=value};
 const plans=tools.filter(t=>t.type==='plan').flatMap(t=>t.rows||[]).filter(r=>r.vals?.[0]);
 const checks=tools.filter(t=>t.type==='check').flatMap(t=>t.rows||[]).filter(r=>r.evidence?.trim()&&r.status&&r.status!=='Pendente');
 const evidence=rows=>rows.map(r=>[r.label,r.status,r.evidence].filter(Boolean).join(' · '));
 const donePlans=plans.filter(r=>r.status==='Concluída');
 const actions=rows=>rows.map(r=>[r.vals[0],r.vals[2],r.vals[4],r.status].filter(Boolean).join(' · '));
 if(i===0){
  if(p.problem)fields[0]='Investigar o desvio registrado no projeto: '+p.problem;
  text(1,(p.members||[]).map(m=>[m.name,m.role].filter(Boolean).join(' · ')));
 }
 if(i===1&&p.problem)fields[0]=p.problem;
 if(i===2){text(1,actions(donePlans));text(2,evidence(checks))}
 if(i===3){
  const verified=tools.filter(t=>t.type==='why'&&t.verdict==='Verificada'&&t.test&&t.conclusion);
  TRACKS.forEach((track,j)=>text(j,verified.filter(t=>t.track===track).map(t=>t.conclusion)));
  text(3,verified.map(t=>t.track+': '+t.test));
 }
 if(i===4){
  text(0,actions(plans));
  text(3,evidence(checks.filter(r=>/piloto|ensaio|teste/.test(norm(r.label)))));
 }
 if(i===5)text(0,actions(donePlans));
 if(i===5&&Array.isArray(p.rates)&&p.rates.length===4&&p.rates[1]>0&&p.rates[3]>0){
  fields[1]='Antes: '+henryRate(p.rates.slice(0,2))+'\nDepois: '+henryRate(p.rates.slice(2));
 }
 if(i===6){
  text(0,actions(donePlans.filter(r=>/document|revis|instrucao|pfmea|procedimento|plano de controle/.test(norm(r.vals[0])))));
  text(1,evidence(checks.filter(r=>/outr[oa]s? (?:linhas?|produtos?|postos?)|abrangencia/.test(norm(r.label)))));
  text(2,evidence(checks.filter(r=>/padroniz|treinam|instrucao|procedimento/.test(norm(r.label)))));
 }
 if(i===7)text(1,evidence(checks.filter(r=>/sustent|recorrencia|acompanhamento/.test(norm(r.label)))));
 return fields;
}
function henryAssignments(i,input){
 const result={},firstLabels={},repeated=new Set(),names=STAGES[i].fields.flatMap((label,j)=>[label,...henryStageFields[i][j][0].split('|'),'campo '+(j+1)]);
 // A label marks the start of its own value. Commas inside quantities, names and dates remain intact.
 const alternatives=names.map(norm).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^(){}|[\]\\$]/g,'\\$&'));
 const pattern=new RegExp('(?:^|[;\\n,.]\\s*|\\s+e\\s+)(?:[oa]s?\\s+)?(?:campo\\s+)?('+alternatives.join('|')+')\\s*:\\s*','g');
 const labels=[...norm(input).matchAll(pattern)]
  .map(m=>({start:m.index,end:m.index+m[0].length,index:henryFieldIndex(i,m[1]),label:m[1]})).filter(m=>m.index>=0);
 labels.forEach((m,k)=>{
  const value=input.slice(m.end,labels[k+1]?.start??input.length).trim();
  if(!value)return;
  const j=m.index;
  if(!(j in result)){firstLabels[j]=m.label;result[j]=value;return}
  if(!repeated.has(j)){result[j]=firstLabels[j]+': '+result[j];repeated.add(j)}
  result[j]+='\n'+m.label+': '+value;
 });
 return result;
}
function henryRouteFacts(i,raw,fields){
 const add=(j,value)=>{fields[j]=fields[j]?fields[j]+'\n'+value:value};
 for(const part of raw.split(/[\n;]+|(?<=[.!])\s+(?=[A-ZÀ-Ú])|,\s*(?=(?:na |no |durante |foram |a equipe ))/iu)){
  const line=part.trim(),n=norm(line);if(!line)continue;
  const scores=henryStageFields[i].map(f=>f[2].test(n)?1:0);
  const counts=i===1&&henryStageCount(line);
  if(counts&&counts[1]>0&&counts[0]<=counts[1])scores[3]=2;
  if(i===1&&scores[1])scores[1]=3;
  const high=Math.max(...scores),hits=scores.flatMap((s,j)=>s===high?[j]:[]);
  if(high&&hits.length===1){
   const unit=n.match(/\b(caixas?|pecas?|unidades?|pallets?|paletes?|embalagens?|lotes?|itens|produtos?)\b/);
   const unitText=unit?line.slice(unit.index,unit.index+unit[0].length):'unidades';
   add(hits[0],hits[0]===3&&counts&&scores[3]===2?counts[0]+' de '+counts[1]+' '+unitText:line);
  }
  // A single account can contain both the defect and its measured extent.
  if(counts&&scores[3]===2&&scores[0]&&high===2)add(0,line);
  if(i===1&&scores[2]&&hits[0]!==2&&high>1){
   const where=line.match(/\b(?:n[ao]s?|durante o)\s+(?:doca|posto|turno|linha|galpão|expedição|armazém)\b[^,;.!?]*/iu);
   if(where)add(2,where[0]);
  }
 }
}
function henryStageCount(line){
 const pair=henryCounts(line);if(pair)return pair;
 const totalFirst=norm(line).match(/\b(?:amostra de|de um total de|de|avaliamos|inspecionamos|inspecionad[oa]s?)\s+(\d+)\s+(?:caixas|unidades|pecas|pallets|paletes|embalagens)\b[^.!?;\d]{1,60}\b(\d+)\s+(?:(?:estavam|estao|tinham|ficaram|apresentaram)\s+)?(?:froux|solt|afetad|avariad|rasgad|falh|com (?:a |o )?(?:defeito|falha|cinta frouxa|fita frouxa|avaria))/);
 return totalFirst?[Number(totalFirst[2]),Number(totalFirst[1])]:null;
}
const henryWriteVerb=/\b(?:preench\w*|registr(?:e|a|ar)|anot(?:e|a|ar)|lanc(?:e|a|ar)|coloq\w*|coloc(?:a|ar)|salv(?:e|a|ar)|grav(?:e|a|ar)|atualiz(?:e|a|ar)|escrev(?:a|e|er)|acrescent(?:e|a|ar)|adicione|inclua|corrija|substitua|troque)\b/;
function henryStageReply(q,p,ctx,history){
 const i=ctx.stage,n=lessonText(q),names=STAGES[i].fields,values=p.steps[i].values;
 const field=ctx.field,waiting=ctx.waiting;
 const literal=norm(q).trim(),question=/^(?:e |entao )?(?:o que|oq |qual|quais|quem|como|quando|onde|por que|me expli|entend|expli|de um exemplo|mostre um exemplo|me de um exemplo|e se|se eu|voce acha|sera que)/.test(n)||/^(?:me expli|me ajude a entender)/.test(literal);
 const explicit=henryWriteVerb.test(literal)||henryWriteVerb.test(n),stop=/\b(?:nao (?:quero (?:que (?:voce )?)?)?|sem )(?:preench|registr|anot|salv|grav|escrev|alter|mud)|^(?:cancel|esquec|deixa pra la)/.test(n);
 if(stop){ctx.waiting=null;ctx.fill=false;return {text:'Tudo bem. Podemos continuar conversando sobre a etapa.',cancel:true}}
 if(/\b(?:novo projeto|outro projeto|projeto do zero|projeto completo|relatorio (?:8d )?completo|todas as (?:etapas|disciplinas)|exemplo completo de 8\s*d)\b/.test(n))return null;
 if(/\b(?:o que falta|quais campos faltam|revise (?:a |esta )?etapa|como esta (?:a |esta )?etapa)\b/.test(n))return {text:reviewDiscipline(p,i)};
 if(question||(!explicit&&q.trim().endsWith('?'))||(!explicit&&!ctx.fill&&waiting==null)){
  const mentioned=henryNamedField(i,q);
  if(mentioned!=null&&(question||/\b(?:explic|mostre|consulte|revise)\w*/.test(n))&&/\b(?:campo|registrad\w*|informad\w*|preench\w*|aqui|nesta etapa)\b/.test(n)){
   const value=String(values[mentioned]||'').trim();
   return {text:names[mentioned]+'. '+(value?'O formulário traz “'+value+'”. ':'Esse campo está em aberto. ')+henryStageFields[i][mentioned][1]};
  }
  if(question&&/\b(?:aqui|n?este campo|nesse campo|nesta etapa|esse campo|preench\w*)\b/.test(n)){
   const target=field??names.findIndex((_,j)=>!values[j]);return {text:target>=0?names[target]+'. '+henryStageFields[i][target][1]:reviewDiscipline(p,i)};
  }
  return null;
 }
 const namedD=[...n.matchAll(/\bd\s*([1-8])\b/g)].map(m=>Number(m[1])-1);
 if(namedD.some(d=>d!==i))return {text:'Você está na D'+(i+1)+'. Para preencher a D'+(namedD.find(d=>d!==i)+1)+', abra essa etapa no projeto.'};
 const ordinal=n.match(/\bcampo\s*(\d+)\b/);
 if(ordinal&&(+ordinal[1]<1||+ordinal[1]>names.length))return {text:'A D'+(i+1)+' tem '+names.length+' campos. Escolha o campo pelo nome.'};
 let raw=q.trim().normalize('NFC'),earlier='',namedField=-1;
 if(explicit){
  const match=norm(raw).match(henryWriteVerb);
  if(match){
   const prior=raw.slice(0,match.index).trim(),destination=prior.match(/\bcampo\s+(.+?)\s*[,.:]?\s*$/iu);
   namedField=destination?henryFieldIndex(i,destination[1]):-1;
   // Preserve observations that the operator dictated before the instruction.
   earlier=teamStatements(prior.replace(/(?:[.,:;]\s*)?(?:(?:você\s+)?pode(?:ria)?|por favor|agora)\s*$/iu,'')).join('. ');
   raw=raw.slice(match.index+match[0].length).trim();
  }
  else raw=raw.replace(/^\S+\s*/u,'');
  raw=raw.replace(/^(?:(?:por favor|para mim|os dados|os campos|o formulário|esta etapa|essa etapa|a etapa|a disciplina|etapa|disciplina|a d\s*[1-8]|d\s*[1-8]|com (?:estes|esses|os seguintes) dados|com o seguinte|o seguinte|que)\b[\s,:-]*)+/iu,'');
 }
 let target=ordinal?+ordinal[1]-1:namedField>=0?namedField:field;
 if(ordinal)raw=raw.replace(/^.*?\bcampo\s*\d+\s*(?:com\s+|como\s+|[:=,-]\s*)?/iu,'');
 const contextRequest=/\b(?:com base|com os dados|com o que|o que (?:eu |ja |te )?(?:disse|informei|conversamos)|dados (?:do projeto|da conversa)|o que ja temos|usando (?:o projeto|a conversa|os dados))\b/;
 const usesContext=contextRequest.test(norm(raw));
 if(usesContext){
  const split=raw.indexOf(':');
  if(split>=0&&contextRequest.test(norm(raw.slice(0,split))))raw=raw.slice(split+1).trim();
  else raw=raw.slice(0,norm(raw).search(contextRequest)).replace(/[,;:\s]+$/,'');
 }
 raw=raw.replace(/^(?:n[oa]|[oa])\s+campo\s+/iu,'');
 const prefix=raw.match(/^(?:[oa]\s+)?(?:campo\s+)?([^:;,\n]{1,55}?)(?:\s*[:=]\s*|\s+(?:com|como)\s+)([\s\S]+)$/iu);
 const prefixField=prefix?henryFieldIndex(i,prefix[1]):-1;
 const assigned=henryAssignments(i,raw);
 if(prefixField>=0&&!Object.keys(assigned).length){target=prefixField;raw=prefix[2].trim()}
 else if(prefixField>=0&&Object.keys(assigned).length===1)target=prefixField;
 const bare=henryFieldIndex(i,raw.replace(/[.?!:]+$/,''));
 if(bare>=0){target=bare;raw=''}
 raw=raw.replace(/^(?:(?:esta|essa|a|minha)\s+(?:etapa|disciplina)|todos os campos|tudo|os campos|o rascunho|para mim|por favor|aqui|agora)\b[\s,:-]*/giu,'').replace(/^[:=,\s-]+/,'').trim();
 if(/^(?:sim|ok|certo|pode ser|por favor|obrigad[oa]|pode|preencher|os dados|o formulario|isso|isto|esses dados|essa informacao)[.?! ]*$/i.test(norm(raw)))raw='';
 if(/^[.,:;!?\s-]*$/u.test(raw))raw='';
 if(!raw&&earlier)raw=earlier;
 if(i===1&&raw){
  const count=henryStageCount(raw);
  if(count&&(count[1]<=0||count[0]>count[1])){ctx.waiting=3;return {text:'Confira a contagem. O total avaliado precisa ser positivo e incluir as unidades com defeito. Quantas foram afetadas e quantas foram avaliadas?'}}
 }
 const append=/acrescent|adicione|inclua/.test(n),entries={...assigned};
 if(Object.keys(assigned).length>1)target=null;
 if(!Object.keys(entries).length&&raw){
  if(target==null&&waiting!=null&&!explicit)target=waiting;
  if(target!=null)entries[target]=raw;
  else henryRouteFacts(i,raw,entries);
 }
 if(!raw||usesContext){
  const facts=henryStageFacts(p,i),notes={};
  // Only facts supplied by the operator in this discipline enter a proposal.
  for(const turn of history.filter(t=>t.stage===i).slice(-12)){
   if(henryWriteVerb.test(lessonText(turn.q))||turn.stageDraft||turn.q.includes('?'))continue;
   const known=henryAssignments(i,turn.q);
   if(Object.keys(known).length){Object.assign(notes,known);continue}
   for(const item of teamStatements(turn.q)){const routed={};henryRouteFacts(i,item,routed);Object.assign(notes,routed)}
  }
  for(const [k,v] of Object.entries({...facts,...notes})){
   if(!(k in entries)&&(target!=null?Number(k)===target:!String(values[k]||'').trim()))entries[k]=v;
  }
 }
 const changes=[];
 for(const [key,value] of Object.entries(entries)){
  const j=Number(key),current=String(values[j]||'').trim(),next=append&&current&&current!==value?current+'\n'+value:value;
  if(next!==current)changes.push({field:j,value:next,visible:current,base:String(ctx.base[j]||'').trim()});
 }
 if(changes.length){ctx.waiting=null;return {text:'Confira o texto proposto para a D'+(i+1)+'.',changes}}
 if(Object.keys(entries).length)return {text:'Esses dados já constam na D'+(i+1)+'. Qual campo você quer complementar?'};
 const missing=names.findIndex((_,j)=>!String(values[j]||'').trim());
 const ask=target??(missing>=0?missing:null);ctx.waiting=ask;
 return {text:(raw?'Preciso confirmar o destino desse relato. ':'')+(ask==null?'Qual campo você quer atualizar? Selecione o nome e conte o que mudou.':names[ask]+'. '+henryStageFields[i][ask][1]+' Escreva o dado para eu preparar o preenchimento.')};
}
