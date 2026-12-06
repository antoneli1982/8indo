'use strict';

function henryReportRequest(q,turns){
 const n=lessonText(q),last=turns.at(-1),example=/\b(?:exemplos?|simulad[oa]|fictici[oa]|didatic[oa]|demonstracao|modelo)\b/.test(n);
 if(last?.dialogue?.kind==='report-topic'&&!/[?]/.test(q)&&!/^(?:cancel|esquec|deixa|nao |na verdade nao|mudando|explic|o que|qual |oi$|obrigad)/.test(n)&&!example){
  return {kind:'draft',topic:q.trim().slice(0,180),preview:false};
 }
 const report=/\b(?:um|novo|o)\s+projeto\s+(?:real|completo|do zero)\b/.test(n)||/\b(?:cri[ae]\w*|ger[ae]\w*|mont[ae]\w*|abri?r?|abra)\s+(?:um |o |novo )*projeto\b/.test(n)||/\b(?:8\s*d|oito disciplinas|relatorio|novo projeto|projeto completo|todas as etapas|todas as disciplinas|d1 (?:a|ate) d8)\b/.test(n);
 const create=/\b(?:cri[ae]\w*|ger[ae]\w*|mont[ae]\w*|preench\w*|elabor\w*|prepar[ae]\w*|faca|fazer|abr[ai]\w*|desenvolv\w*|construa|construir)\b/.test(n);
 const followExample=/^(?:(?:por favor|henry|me|pode|quero|preciso|de|da|dar|traga|mostr[ae]|gere|monte|crie|faca|apenas|so|um|o)\s+)*exemplo(?:\s+completo)?[!?. ]*$/.test(n);
 const polite=n.replace(/^(?:(?:por favor|por gentileza|henry|voce|me|pode(?:ria)?|quero(?: que (?:voce|o henry))?|preciso(?: que voce)?|gostaria(?: que voce)?|vamos|apenas|so|entao|agora)[, :]+\s*)+/,'');
 const order=/^(?:cri[ea]\w*|ger[ea]\w*|mont[ea]\w*|preench\w*|elabor\w*|faca|fazer|prepar\w*|abra|abrir|constr\w*|desenvolv\w*|inclu\w*|inici\w*|oferec\w*|d[ea](?:r)?|traz|traga|trazer|mostr\w*|mand\w*|envi\w*|fornec\w*|exemplifi\w*)\b/.test(polite)||
  /^(?:(?:um|o|outro)\s+)?(?:exemplo|modelo|relatorio|projeto)\b/.test(polite)||
  /\b(?:e|tambem|por favor|quero que (?:voce|o henry))[, ]+(?:crie|gere|monte|elabore|faca)\b/.test(n);
 const avoidWrite=/\b(?:nao (?:quero (?:que (?:voce )?)?)?(?:cri\w*|salv\w*|ger\w*|grav\w*)|sem (?:cri\w*|salv\w*|ger\w*|grav\w*)|(?:so|apenas) (?:aqui|na conversa)|somente (?:aqui|na conversa))\b/.test(n);
 if(!order&&!avoidWrite)return null;
 const toolOnly=namedLessons(n).some(l=>l.id!=='8d')&&!report;
 const methodContext=!last||last.dialogue?.ids?.includes('8d')||/\b8\s*d\b/.test(lessonText(last.topic||last.q))&&!last.dialogue;
 const education=/\b(?:o que e|qual [ea] a? ?diferen|conceito|como (?:eu )?(?:crio|criar|preencho|preencher|gero|gerar|faco|fazer)|me ensine a|explique como|explica como)\b/.test(n);
 if(education&&!/\b(?:tambem|e (?:crie|gere|monte))\b/.test(n))return null;
 const complete=/\b(?:completo|todas as partes|do zero|relatorio|novo projeto)\b/.test(n);
 if(toolOnly||!(report&&(create||example)||followExample&&methodContext||example&&complete||example&&(methodContext||create)&&order))return null;
 if(/\b(?:nao (?:crie|criar|gerar|gere|salve|salvar)|sem (?:criar|salvar|gerar) (?:um |o )?projeto|so (?:aqui|na conversa)|apenas (?:aqui|na conversa))\b/.test(n)&&!example)return null;
 const preview=avoidWrite;
 const topicMatch=q.match(/(?:\btema\s*[:=]|\b(?:sobre|para (?:o caso |um caso |um problema )?de|referente a|com o tema|do problema|para o problema de|para o problema|para o caso|para|com base em|a partir de)\s+|:\s*|\b(?:8\s*d|relat[oó]rio|projeto|exemplo)\s+de\s+)(.+)/i);
 let topic=(topicMatch?.[1]||'').replace(/[,.;]?\s*(?:sem (?:criar|salvar) (?:um |o )?projeto|s[oó] na conversa|por favor)[.?! ]*$/i,'').replace(/[?!. ]+$/,'').trim().slice(0,180);
 if(/^8\s*d\s+(?:para|sobre|de)\s+/i.test(topic))topic=topic.replace(/^8\s*d\s+(?:para|sobre|de)\s+/i,'');
 if(/^(?:exemplo|zero|8\s*d|qualidade|mim|meu caso|nosso caso|esse caso|este caso|nosso problema|o time|nossa conversa)$/i.test(topic))topic='';
 const real=/\b(?:caso real|dados reais|projeto real|relato (?:do time|da equipe)|nosso (?:caso|problema)|meu (?:caso|problema)|com (?:os |esses )?dados (?:da|do)|nao (?:simule|invente))\b/.test(n)||!example&&!followExample&&!!topic;
 return {kind:real?'draft':'example',topic,preview};
}
function situationForReport(topic){
 const known=henrySituation(topic);
 if(known||!topic)return known||henrySituations[0];
 const hit=relatedHenryCase(topic);
 const matched=!!hit;
 const title=topic;
 const first=matched?hit.cause:'Após a troca de condição, o posto manteve um ajuste anterior incompatível com o requisito.';
 const action=matched?hit.action:'Conferir o ajuste contra o requisito antes de liberar a primeira unidade e sinalizar divergência.';
 return {key:'custom',title,area:matched?hit.segment:'Processo em investigação',unit:'unidades',point:'etapa em que se observa o desvio',defect:'foi observado o desvio descrito como “'+topic+'”',
  requirement:'A unidade deve atender ao requisito de aceitação definido para “'+topic+'”.',
  first,other:'A condição já estava presente na entrada e só foi identificada na inspeção seguinte.',
  check:'Compare registros de entrada e saída da mesma unidade, as condições do posto e uma amostra conforme. Registre a primeira etapa em que a diferença aparece.',
  prediction:'Se a mudança das condições no posto reproduzir o desvio, aprofunde a hipótese local. Se a unidade já entrar divergente, investigue a etapa anterior.',
  escape:'O controle de liberação não verificava a característica afetada na condição em estudo.',action,question:'Qual registro permite comparar a mesma característica antes e depois da operação?',
  why:[first,'A condição não foi identificada antes da operação.','A verificação inicial não contemplava essa condição.','A instrução de liberação omitia o item crítico.','A revisão do processo não ligava esse risco a um teste de aceitação.'],caseId:matched?hit.id:null};
}
function simulatedFields(s,pair){
 const [bad,total]=pair,after=Math.max(400,total),rate=henryRate(pair);
 return {rates:[bad,total,0,after],values:[
  ['Investigar “'+s.title+'”, proteger as unidades expostas e validar o controle na rotina.',
   'Operação reconstrói a sequência. Qualidade define o critério de aceitação e mede o resultado. Engenharia de processo conduz os testes.',
   'A liderança da área disponibiliza tempo no posto, rastreabilidade e autorização para os ensaios do exercício.'],
  ['Na amostra inicial, '+s.defect+'.',s.requirement,'O desvio apareceu em '+s.point+' durante a inspeção do turno B.','Foram '+bad+' '+s.unit+' afetadas entre '+total+' avaliadas. '+rate],
  ['Alcance simulado: lote E01 e unidades processadas desde a última verificação conforme. Acompanhar estoque, trânsito e cliente até reconciliar '+total+' '+s.unit+'.',
   'Identificar o lote, segregar o saldo, suspender a liberação suspeita e solicitar confirmação dos destinos já expedidos.',
   'Na triagem fictícia, '+total+' '+s.unit+' foram localizadas: '+bad+' retidas para tratamento e '+(total-bad)+' liberadas após conferência.',
   'Retirar a triagem após piloto aprovado, validação nos turnos expostos e conciliação do material suspeito.'],
  [s.first,s.escape,'A revisão do método deixou de exigir um teste da condição crítica ao mudar a operação.',
   'Ensaio didático: '+s.check+' A condição suspeita reproduziu o desvio no exercício, e sua retirada restabeleceu o resultado esperado. A explicação alternativa foi verificada no ponto de entrada.'],
  [s.action+' O controle de liberação passa a verificar também o ponto de escape.',
   'Foi comparada a manutenção da triagem com a mudança no processo. O piloto verificou tanto a passagem indevida quanto o risco de reter unidades conformes.',
   'Critério do exercício definido antes do piloto: detectar 10 de 10 desafios conhecidos e liberar 10 de 10 controles conformes.',
   'Resultado simulado: 10 desafios detectados e 10 controles conformes liberados. Operação e qualidade revisaram as duas sequências.'],
  ['No exercício, o novo método foi implantado em '+s.point+' em '+dateText(day(-7),true)+'.',
   'Linha de base: '+rate+' Após a ação: '+henryRate([0,after]),
   'Acompanhamento simulado de '+after+' '+s.unit+' em dois turnos durante sete dias, incluindo as condições de mudança do piloto.',
   'No exemplo, a coordenação retira a contenção após conciliar o lote e conferir o critério combinado. Se houver recorrência, volta a reter o material e reabre a investigação.'],
  ['Atualizar a instrução de trabalho, o plano de controle e o PFMEA da operação com a condição verificada e o plano de reação.',
   'Avaliar outro posto que execute a mesma operação. No exercício, o posto equivalente adotou a revisão e passou pelo mesmo desafio.',
   'Engenharia de processo revisa os documentos. A liderança acompanha a execução no posto e a qualidade registra a verificação.'],
  ['A equipe relacionou o desvio “'+s.title+'” ao mecanismo de ocorrência e à passagem pelo controle. Registrar como reproduzir o teste.',
   'No cenário simulado, 0 de '+after+' '+s.unit+' apresentaram o desvio após a ação. A avaliação cobriu os dois turnos e o risco definido no piloto.',
   'Encerramento fictício para fins didáticos. Reconhecer a operação pela detecção, a qualidade pela medição e a engenharia pelo teste.']
 ]};
}
function draftFields(s,topic,notes){
 const lines=notes.map(n=>(n.author?n.author+' · ':'')+n.item);
 const metric=[...notes].reverse().map(n=>henryCounts(n.item)).find(Boolean);
 const observed=lines.filter((_,i)=>notes[i].kind!=='Hipótese relatada');
 const hypotheses=lines.filter((_,i)=>notes[i].kind==='Hipótese relatada');
 const containment=notes.filter(n=>/bloque|retiv|segreg|quarenten/.test(norm(n.item))&&!/nao |suspeit|precisa|vamos/.test(norm(n.item))).map(n=>n.item);
 const body={values:[
  ['Investigar '+topic+'.','Proposta: operação reconstrói a sequência, qualidade verifica a evidência e engenharia conduz a comparação. Confirmar pessoas e papéis.','A definir com a liderança: responsável por decisões e recursos necessários.'],
  [observed.join('\n')||topic,'A confirmar com a equipe: requisito aplicável, unidade e critério de aceitação.','A confirmar o local, o período e a primeira detecção nos registros.',metric?henryRate(metric):'A medir: quantidade afetada e total avaliado no mesmo período.'],
  ['A delimitar a partir do último registro conforme.',containment.join('\n')||'Proposta: localizar e reter o material suspeito conforme o risco e registrar os destinos.','A verificar: reconciliação das quantidades e resultado da triagem.','Combinar o critério de retirada com a equipe e o cliente quando aplicável.'],
  [hypotheses.join('\n')||'Hipótese a testar: '+s.first,'A verificar qual controle deveria detectar a divergência e sua decisão para a unidade.','Investigar o que no método ou na gestão permitiu a condição.','Teste proposto: '+s.check+' '+s.prediction],
  ['Proposta condicionada à confirmação da causa: '+s.action,'Comparar alternativas e avaliar o risco de liberação indevida e bloqueio excessivo.','A definir antes do piloto: condição de teste, critério e exposição.','Pendente: o time precisa registrar o resultado do piloto e sua evidência.'],
  ['Planejar a implantação após o piloto. Local, responsável e data dependem da equipe.','Medir o mesmo indicador antes e depois. Manter numerador e denominador rastreáveis.','Definir período e condições representativas para a verificação.','Aguardar evidência e decisão do responsável antes de retirar a contenção.'],
  ['Revisar o plano de controle, PFMEA e instruções aplicáveis após verificar a causa.','Mapear postos e produtos expostos ao mesmo mecanismo.','Designar um responsável e registrar a revisão e a verificação no posto.'],
  ['Consolidar a lição quando houver resultado verificado.','Pendente: anexar a série de acompanhamento e verificar o critério de eficácia.','Aprovação e reconhecimento pendentes de avaliação da equipe.']
 ]};
 const channels=[
  [1,1,/requisito|especificacao|padrao (?:exige|determina)|tolerancia/],[1,2,/turno|doca|posto|embarque|recebimento/],
  [2,0,/ultimo lote conforme|lotes? suspeit|alcance do bloqueio/],[2,2,/triagem (?:mostrou|encontrou)|conciliamos|foram retid/],
  [3,0,/causa de ocorrencia|causa raiz|(?:teste|ensaio) (?:mostrou|indicou|reproduziu)/],[3,1,/escape|nao detectou|controle (?:liberou|deixou)|leitor (?:liberou|permitiu)/],
  [3,3,/executamos (?:o |um )?teste|testamos|o teste (?:mostrou|refutou|confirmou)|log (?:mostrou|registrou)/],
  [4,0,/acao (?:corretiva|permanente) (?:proposta|escolhida)/],[4,3,/resultado do piloto|no piloto|o piloto/],
  [5,0,/implantamos|foi implantad/],[6,0,/revisamos|revisao (?:da instrucao|do plano|do pfmea)/]
 ];
 for(const [stage,field,pattern] of channels){
  const matches=notes.filter(n=>pattern.test(norm(n.item)));
  if(matches.length)body.values[stage][field]='Relatos a conferir com a equipe:\n'+matches.map(n=>'• '+(n.author?n.author+': ':'')+n.item).join('\n')+'\n'+body.values[stage][field];
 }
 for(const n of [...notes].reverse()){
  if(!/\bantes\b/.test(norm(n.item)))continue;
  const periods=norm(n.item).split(/\b(?:depois|apos a implantacao)\b/);
  const pairs=periods.map(henryCounts);
  if(pairs.length===2&&pairs.every(a=>a&&a[1]>0&&a[0]<=a[1])&&!/ocorrencias? |divergencias? |defeitos? |falhas? /.test(norm(n.item))){
   body.rates=pairs.flat();body.values[5][1]='Contagens relatadas pela equipe. Antes: '+henryRate(pairs[0])+' Depois: '+henryRate(pairs[1]);break;
  }
 }
 return body;
}
function fillReportTools(p,s,example,pair){
 const add=(type,stage,title)=>{const tool=newTool(type,stage,title);p.tools.push(tool);return tool};
 const evidence=example?'Resultado simulado':'Verificação pendente';
 const team=add('check',0,'Equipe e responsabilidades');
 team.rows=p.members.map(m=>({id:uid(),label:m.role,status:example?'Conforme':'Pendente',evidence:m.name+' · '+evidence}));
 const compare=add('isnot',1,'É / Não É do desvio');
 const dimensions=[['Objeto',s.defect,s.requirement],['Local',s.point,'Etapa anterior a comparar'],['Tempo','Condição em que o desvio foi detectado','Período conforme comparável'],['Extensão',example?pair[0]+' de '+pair[1]+' '+s.unit:'Quantificar a amostra afetada','Demais unidades avaliadas']];
 compare.rows=dimensions.map(([dimension,yes,no])=>({id:uid(),dimension,yes:example?yes:'A verificar: '+yes,no:example?no:'A comparar: '+no,diff:'Comparar '+dimension.toLowerCase()+' no mesmo lote e registrar a primeira diferença.'}));
 const containment=add('plan',2,'5W2H de contenção');
 const actionRow=(what,why,who,how,cost,offset)=>({id:uid(),vals:[what,why,s.point,day(offset),who,how,example?cost:'A estimar pela equipe'],status:example?'Concluída':'Planejada'});
 containment.rows=[actionRow('Delimitar e conferir as unidades suspeitas','Conter o risco enquanto a causa é testada','Qualidade','Rastrear a última unidade conforme, segregar o lote e conciliar os destinos.','R$ 240,00 (simulado)',example?-12:1)];
 const fish=add('fish',3,'Ishikawa da ocorrência e do escape');
 const labels=[s.first,'Configuração ou sinal do equipamento precisa ser comparado.',s.other,'As instruções e a carga de trabalho precisam ser observadas no posto.',s.escape,'As condições de operação mudaram entre as amostras?'];
 fish.rows=FAMILIES.map((family,i)=>({id:uid(),family,label:labels[i]}));
 const why=add('why',3,'5 Porquês da ocorrência');
 why.parent=fish.id;why.source=fish.rows[0].id;why.track='Ocorrência';
 why.answers=s.why.map(a=>example?a:'Hipótese a verificar: '+a);why.conclusion=example?s.first:'Hipótese de trabalho: '+s.first;
 why.test=s.check+' '+(example?'No ensaio fictício, o desvio acompanhou a condição suspeita.':'Resultado pendente.');
 why.verdict=example?'Verificada':'Em análise';
 const escape=add('why',3,'5 Porquês do escape');
 escape.parent=fish.id;escape.source=fish.rows[4].id;escape.track='Escape';
 escape.answers=[s.escape,'O controle aceitava uma condição que não comprovava conformidade.','O critério de liberação não cobria esse modo de falha.','O teste do controle não incluía a condição de escape.','A revisão do plano de controle não exigia esse desafio.'].map(a=>example?a:'Hipótese a verificar: '+a);
 escape.conclusion=example?s.escape:'Hipótese de escape: '+s.escape;escape.test=example?'No exercício, um desafio conhecido passou pelo controle antigo e foi retido pelo revisado.':'Desafiar o controle com condição conhecida antes de aceitar essa explicação.';escape.verdict=why.verdict;
 const plan=add('plan',4,'5W2H da ação permanente');plan.parent=why.id;plan.source='result';
 plan.rows=[actionRow(s.action,'Atuar na condição investigada','Engenharia de processo','Executar piloto controlado, registrar critério, resultado e risco residual.','R$ 480,00 (simulado)',example?-8:5)];
 const validation=add('check',5,'Piloto e eficácia em produção');
 validation.rows=[['Desafio no piloto',p.steps[4].values[3]],['Acompanhamento em produção',p.steps[5].values[1]]].map(([label,ev])=>({id:uid(),label,evidence:ev,status:example?'Conforme':'Pendente'}));
 const prevent=add('plan',6,'Padronização e aplicação em postos similares');
 prevent.rows=[actionRow('Revisar o plano de controle e o padrão no posto','Impedir recorrência da condição','Liderança da área','Verificar documentos vigentes e observar a execução após a revisão.','R$ 160,00 (simulado)',example?-2:10)];
 const closeCheck=add('check',7,'Revisão final da equipe');
 closeCheck.rows=[{id:uid(),label:'Eficácia e decisão final',status:example?'Conforme':'Pendente',evidence:p.steps[7].values[2]}];
}
function attachSimulatedRecords(p){
 const [affected,before,,after]=p.rates;
 function add(stage,name,headers,rows){
  const csv=[headers,...rows].map(row=>row.join(';')).join('\r\n')+'\r\n';
  p.steps[stage].files.push({id:uid(),name:'EXEMPLO-SIMULADO-'+name+'.csv',data:btoa(csv)});
 }
 const h=['natureza','etapa','turno','avaliadas','afetadas'];
 add(1,'D2-contagem',h,[['SIMULADO','antes','B',before,affected]]);
 add(4,'D5-piloto',['natureza','desafio','quantidade','resposta_esperada','resultado'],
  [['SIMULADO','condicao_divergente',10,'reter','10 retidas'],['SIMULADO','condicao_conforme',10,'liberar','10 liberadas']]);
 const first=Math.floor(after/2);
 add(5,'D6-acompanhamento',h,[['SIMULADO','depois','A',first,0],['SIMULADO','depois','B',after-first,0]]);
}
function buildHenryProject(request,turns,source,q,author){
 const useHistory=/com (?:base |os dados)|nosso caso|relato do time|dados da equipe|nossa conversa|esse caso|este caso/.test(lessonText(q))||!request.topic&&(request.kind==='draft'||!!source||turns.at(-1)?.dialogue?.kind==='team');
 const notes=teamNotes(useHistory?turns:[],q,author);
 const example=request.kind==='example';
 const topic=request.topic||source?.title||notes.find(n=>henrySituation(n.item))?.item||notes[0]?.item||'Etiqueta de outra ordem na expedição';
 const theme=request.topic||notes.map(x=>x.item).join(' ')||source?.problem||topic;
 const s=situationForReport(theme);
 const title=(request.topic||source?.title||s.title).replace(/^Exemplo 8D · /i,'').slice(0,155);
 const observedPair=henryCounts(q)||[...(useHistory?turns:[])].reverse().map(t=>t.metric||henryCounts(t.q)).find(Boolean);
 const pair=observedPair&&observedPair.every(Number.isSafeInteger)&&observedPair[0]>0&&observedPair[0]<=observedPair[1]&&observedPair[1]<=1000000?observedPair:[8,200];
 const body=example?simulatedFields(s,pair):draftFields(s,topic,notes);
 const p=newProject({title:(example?'Exemplo 8D · ':'')+title,problem:example?'Cenário simulado. '+title+'. '+body.values[1][0]+' '+body.values[1][3]:topic+(notes.length?'\nRelatos da equipe:\n'+notes.map(n=>n.item).join('\n'):''),
  area:s.area,leader:example?'Coordenação da qualidade':'A designar pela equipe',priority:example?'Alta':'Média',due:example?day():'',ford:true});
 p.henryOrigin={kind:request.kind};if(example&&s.caseId)p.henryOrigin.caseId=s.caseId;
 p.d0=example?'Exercício simulado: tratar o alerta em '+s.point+', identificar o último registro conforme e suspender a liberação suspeita até delimitar a contenção.':'Avaliar o alerta com a liderança, registrar o risco e decidir sobre proteção imediata.';
 const names=example?[['Operação','Reconstrução da sequência no posto'],['Engenharia de processo','Testes e implantação'],['Qualidade do cliente','Rastreabilidade e validação']]:author?[[author,'Autor do rascunho']]:[];
 p.members.push(...names.map(([name,role])=>({id:uid(),name,role})));
 for(const [i,values] of body.values.entries()){
  p.steps[i].values=Object.fromEntries(values.map((v,j)=>[j,v]));
  p.steps[i].done=example;p.steps[i].review=example?day([-14,-13,-12,-10,-8,-1,0,0][i]):'';
 }
 if(body.rates){p.rates=body.rates;if(example)attachSimulatedRecords(p)}
 fillReportTools(p,s,example,pair);
 if(example&&s.key==='strapping'){
  p.steps[4].values[1]='No exercício, a fixação em cruz deixou folgas; a fixação dupla com cantoneiras foi a alternativa escolhida. Verificar risco de esmagamento e compatibilidade da fita.';
  p.steps[4].values[2]='Em área isolada, comparar configurações com a mesma carga. Aceitar somente se todas as pilhas permanecerem estáveis, sem folgas ou danos e com tensão dentro do padrão aprovado.';
  p.steps[4].values[3]='Resultado fictício: 10 de 10 cargas com fixação dupla passaram no ensaio controlado; 10 desafios de folga foram detectados pelo novo controle. Nenhum resultado é medição real.';
  p.steps[5].values[1]='Antes: '+pair[0]+' de '+pair[1]+' pallets com folga ('+(100*pair[0]/pair[1]).toLocaleString('pt-BR')+'%). Depois: 0 de '+p.rates[3]+' pallets (0%). Dados simulados.';
  p.steps[6].values[0]='Atualizar o padrão de arqueamento com fotos, posição das fitas e cantoneiras, limites aprovados de tensão e reação a folgas. Revisar a análise de riscos (PFMEA) e o plano de controle.';
  p.steps[7].values[0]='Ter fita no pallet não garante que todas as embalagens estejam firmes. Conferir a estabilidade de cada pilha e bloquear cargas com folga.';
  const validation=p.tools.find(t=>t.stage===5&&t.type==='check');validation.rows[0].evidence=p.steps[4].values[3];validation.rows[1].evidence=p.steps[5].values[1];
  const plan=p.tools.find(t=>t.stage===4&&t.type==='plan');plan.rows.push({id:uid(),vals:['Treinar e conferir todas as pilhas','Evitar liberação de carga frouxa',s.point,day(-7),'Qualidade e operação','Usar padrão ilustrado e registrar inspeção antes da liberação','R$ 120,00 (simulado)'],status:'Concluída'});
 }
 return p;
}
function reportPreview(p){
 return [p.title,p.d0,...p.steps.map((s,i)=>'D'+(i+1)+' · '+STAGES[i].name+'\n'+STAGES[i].fields.map((label,j)=>label+': '+s.values[j]).join('\n'))].join('\n\n');
}
