'use strict';

const henryReferences=[
 {key:'msa',match:/\bmsa\b|repetibilidade|reprodutibilidade/,title:'ASQ · Estudo de repetibilidade e reprodutibilidade',url:'https://asq.org/quality-resources/gage-repeatability',term:'Análise de sistemas de medição'},
 {key:'fmea',match:/\b(?:p?fmea|amef)\b/,title:'ASQ · FMEA',url:'https://asq.org/quality-resources/fmea',term:'Análise de modos de falha e seus efeitos'},
 {key:'pdca',match:/\bpdca\b/,title:'ASQ · Ciclo PDCA',url:'https://asq.org/quality-resources/pdca-cycle',term:'PDCA'},
 {key:'8d',match:/\b8d\b|\bd\s*[0-8]\b|oito disciplinas/,title:'ASQ · Eight Disciplines',url:'https://asq.org/quality-resources/eight-disciplines-8d',term:'Método 8D'},
 {key:'fish',match:/ishikawa|espinha de peixe|\b6m\b/,title:'ASQ · Diagrama de Ishikawa',url:'https://asq.org/quality-resources/fishbone',term:'Diagrama de Ishikawa'},
 {key:'pareto',match:/pareto|prioriz.*defeito/,title:'ASQ · Diagrama de Pareto',url:'https://asq.org/quality-resources/pareto',term:'Diagrama de Pareto'},
 {key:'cause',match:/causa raiz|porqu[eê]s|hipotese|ponto de escape/,title:'ASQ · Análise de causa raiz',url:'https://asq.org/quality-resources/root-cause-analysis',term:'Análise de causa raiz'},
 {key:'capability',match:/capabilidade|capacidade do processo|\bcpk?\b/,title:'NIST · Capacidade do processo',url:'https://www.itl.nist.gov/div898/handbook/pmc/section1/pmc16.htm',term:'Capacidade do processo',
  answer:'Cp compara a largura da especificação com a dispersão do processo. Cpk também considera a distância da média até o limite mais próximo. Um Cp alto com Cpk menor pode indicar um processo deslocado. Verifique estabilidade, adequação do modelo de distribuição e confiabilidade da medição antes de interpretar os índices.'}
];
henryReferences.push(...henryMemorySources);
const qualityGlossary=[
 [/\bpdca\b|ciclo de deming/, 'PDCA', 'PDCA organiza a melhoria em planejar, executar, verificar e agir. No 8D, você pode usar esse ciclo para testar uma ação em D5, observar o desempenho em D6 e padronizar a mudança em D7.'],
 [/\bcep\b|controle estatistico|carta de controle/, 'Controle estatístico de processos', 'Use uma carta de controle para acompanhar o indicador no tempo e investigar sinais de mudança. Separe os limites de controle, estimados do processo, dos limites de especificação do produto. Em D6, registre se a condição mudou depois da implantação e se a observação cobre os turnos relevantes.'],
 [/\bdoe\b|planejamento de experimento/, 'Planejamento de experimentos', 'Em D4, um experimento planejado ajuda a distinguir quais fatores alteram a resposta. Defina a variável de saída, fatores, níveis e condições a manter constantes. Planeje como tratar repetição e variação entre lotes. Registre o resultado que refutaria a hipótese.'],
 [/\bdmaic\b/, 'DMAIC', 'DMAIC estrutura a melhoria em definir, medir, analisar, melhorar e controlar. No 8D, a contenção ganha uma etapa própria em D3. Para um defeito que já chegou ao cliente, documente essa proteção enquanto a equipe mede e investiga a causa.'],
 [/\bmasp\b/, 'Método de análise e solução de problemas', 'MASP estrutura a identificação, observação e análise do problema, o plano de ação, a execução, a verificação e a padronização. Ao converter o trabalho para um 8D, explicite a contenção, a causa de escape e a decisão de eficácia.'],
 [/\bcapa\b/, 'Ação corretiva e preventiva', 'CAPA organiza o tratamento de ações corretivas e preventivas. Um relatório 8D pode fornecer as evidências da investigação: ocorrência, alcance, causa verificada, ação, avaliação de eficácia e prevenção em processos similares.'],
 [/\bfmea\b|\bpfmea\b/, 'Análise de modos de falha e seus efeitos',''],
 [/5w2h|plano de acao/, '5W2H',''],[/poka.?yoke/, 'Poka-yoke',''],[/cinco porques|5 porques/, 'Cinco porquês',''],
 [/rastreabilidade/, 'Rastreabilidade',''],[/\bkanban\b/, 'Kanban','Kanban usa um sinal para autorizar a reposição ou movimentação conforme o consumo. Se a investigação envolve falta de material, verifique o momento do consumo, a emissão do sinal, a quantidade por contêiner e o prazo real de reposição.'],[/\bsmed\b/, 'SMED','SMED é uma abordagem para reduzir o tempo de troca. Registre a sequência real, separe as atividades que exigem máquina parada das que podem ser preparadas antes e teste a sequência com seus controles de qualidade.'],[/\bkaizen\b/, 'Kaizen','Kaizen organiza melhorias contínuas com participação de quem executa o trabalho. No 8D, uma melhoria proposta entra como hipótese de ação: confirme primeiro o mecanismo, teste a mudança e meça a eficácia em produção.']
];

const publicQualityTopics=[
 [/\bmsa\b|sistema de medicao|repetibilidade e reprodutibilidade/,'Análise de sistemas de medição'],
 [/\bapqp\b/,'Planejamento avançado da qualidade do produto'],[/\bppap\b/,'Processo de aprovação de peça de produção'],
 [/\boee\b/,'Eficiência global dos equipamentos'],[/\bjidoka\b/,'Jidoka'],[/\bandon\b/,'Andon'],
 [/\bkanban\b/,'Kanban'],[/\bheijunka\b/,'Heijunka'],[/\btriz\b/,'TRIZ'],
 [/\bbayes\b/,'Teorema de Bayes'],[/amostragem de aceitacao/,'Amostragem de aceitação'],
 [/intervalo de confianca/,'Intervalo de confiança'],[/regressao logistica/,'Regressão logística']
];
function henryFieldReply(q,last){
 if(!last||q.length>700||q.includes('?'))return false;
 const n=norm(q).trim();
 if(/^(explique|pesquis|busque|quero saber|qual |quais |como |por que|revis|avali|mude|troque|o que |me (mostr|dig|da)|defina|resum|analis)/.test(n))return false;
 return /\?\s*$/.test(last.question||last.text||'')&&/^(na |no |nas |nos |foi |foram |sim[, .]|a gente |detect|encontr|identific|confer|segreg|bloque|suspeit|a (causa|etiqueta|falha|caixa|ordem|especificacao|equipe)|o (lote|controle|padrao|requisito|cliente|posto|erro)|temos |checamos|comparamos)/.test(n);
}
function henryInvestigateReply(q,cx){
 const n=cx.n,prior=String(cx.last?.q||'').slice(0,240);
 const intro='Você informou “'+q+'”. ';
 if(/segreg|bloque|quarentena|retiv|retidos/.test(n))return intro+'Para verificar a contenção em D3, confira o saldo do lote no posto, no estoque e em trânsito. Qual registro mostra que todas as unidades suspeitas ficaram cobertas?';
 if(/suspeit|talvez|achamos|pode ter|hipotese/.test(n))return intro+'Registre essa explicação como hipótese de D4. Escolha uma ocorrência e um caso conforme da mesma operação e compare a condição que você descreveu. Que resultado mostraria que a hipótese está errada?';
 if(/especificacao|requisito|padrao|deveria|previsto/.test(n))return intro+'Isso define o esperado em D2. Compare-o com o resultado observado e registre a identificação das unidades e a fonte do requisito. Onde o primeiro desvio foi detectado?';
 if(/doca|embarque|expedicao|recebimento|conferencia|posto|turno|inspecao|cliente|linha|picking|estoque/.test(n))return intro+'Anote esse ponto de detecção em D2 e rastreie a última unidade conforme. Em que operação anterior a diferença já podia ser observada?';
 return intro+'Vou usar essa observação na investigação'+(prior?' sobre “'+prior+'”':'')+'. Qual registro permite conferir o que aconteceu, por exemplo a identificação do lote, um apontamento do posto ou uma medição?';
}
function henryQuestionContext(q,turns){
 const n=lessonText(q),last=turns.at(-1);
 const correction=/^(na verdade|corrigindo|corrigindo o dado|eu quis dizer|correcao)/.test(n);
 const follow=!!last&&(/^(e\b|entao\b|nesse caso|neste caso|com esses|com esses dados|disso|por que\??$|por que isso|como assim|continue|detalhe|mais detalhes|resum[ae]|simplifi|de um exemplo|me d[ae] um exemplo|da um exemplo|um exemplo|pode dar um exemplo|exemplifi|pode explicar|mostre um exemplo|como (testo|verifico|comprovo|aplico) (isso|essa|esse)|(?:qual (o |e o )?)?proximo passo)/.test(n)||correction||henryFieldReply(q,last));
 const prior=last?.topic||last?.q||'';
 const ownTopic=namedStages(n).length||henryReferences.some(r=>r.key!=='8d'&&r.match.test(n))||qualityGlossary.some(([re])=>re.test(n))||henryTopics.slice(1,13).some(([re])=>re.test(n));
 const topic=follow&&!ownTopic&&!correction?prior:q;
 return {n,last,follow,prior,topic:topic.slice(0,600),lookup:follow&&!ownTopic?q+' '+prior:q};
}
function henryCounts(value){
 const q=norm(value);
 const num='(\\d{1,3}(?:\\.\\d{3})+|\\d+)';
 const units='(?:\\s+(?:pecas?|caixas?|unidades?|itens?|lotes?|produtos?|avaliad[oa]s?|inspecionad[oa]s?|afetad[oa]s?|com defeito|com falha|defeituos[oa]s?|trocad[oa]s?|rasgad[oa]s?|errad[oa]s?|avariad[oa]s?|falhas?)){0,3}';
 const pair=new RegExp('(?:^|[^\\d.,/\\-])'+num+units+'\\s+(?:em|de um total de|entre|de)\\s+'+num+'(?![\\d]|[.,/]\\d)').exec(q);
 if(pair)return pair.slice(1).map(x=>Number(x.replaceAll('.','')));
 const reverse=new RegExp('(?:^|[^\\d.,/\\-])'+num+'\\s+(?:caixas|pecas|unidades|itens)\\b[^\\d.!?]{0,42}'+num+'\\s+(?:com defeito|afetad|falh|trocad|errad|avariad|rasgad|defeituos)').exec(q);
 return reverse?[reverse[2],reverse[1]].map(x=>Number(x.replaceAll('.',''))):null;
}
function henryRate(pair){
 const [count,total]=pair;
 if(!Number.isSafeInteger(count)||!Number.isSafeInteger(total)||total<1||count>total)return 'Confira as contagens. Quantas unidades foram avaliadas e quantas delas apresentaram pelo menos um defeito? O total avaliado precisa ser positivo e incluir as afetadas.';
 const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:4});
 return fmt(count)+' de '+fmt(total)+' unidades correspondem a '+fmt(100*count/total)+'% ('+fmt(1000000*count/total)+' PPM de unidades afetadas).';
}
function henryProjectFacts(p,q){
 if(!p)return '';
 if(/(quem|qual).*(lider|responsavel pelo projeto)|quem lidera/.test(q))return 'A liderança de '+p.code+' está registrada para '+p.leader+'.';
 if(/(quem|quais|quant[oa]s).*(equipe|time|integrante)/.test(q))return 'Equipe de '+p.code+': '+p.members.map(m=>m.name+' ('+m.role+')').concat(p.ford?['Henry 8D (consultor virtual)']:[]).join(', ')+'.';
 if(/(quais|quantas|listar|liste|mostr|tem|estao|quem|minhas).*(acoes|pendencias|vencid|atrasad|plano de acao)/.test(q)){
  let rows=actions(p);
  const late=/atrasad|vencid/.test(q);
  if(late||/pendente|abert/.test(q))rows=rows.filter(({r})=>r.status!=='Concluída');
  if(late)rows=rows.filter(({r})=>r.vals[3]&&r.vals[3]<day());
  return rows.length?rows.length+' ação(ões) '+(late?'vencida(s) ':'')+'em '+p.code+':\n'+rows.map(({r})=>'• '+r.vals[0]+' · '+(r.vals[4]||'Responsável em aberto')+' · '+dateText(r.vals[3],true)+' · '+r.status).join('\n'):'Nenhuma ação '+(late?'vencida ':'nessa seleção ')+'foi encontrada nos planos 5W2H de '+p.code+'.';
 }
 if(/(qual|mostr|registr|identific|descobr|confirm|encontr).*(causa (raiz|de ocorrencia|de escape)|ponto de escape)/.test(q)&&!/como |o que e /.test(q)){
  const v=p.steps[3].values,key=/escape/.test(q)?1:0;
  return v[key]?'Em D4 consta “'+v[key]+'”. '+(v[3]?'Verificação descrita pela equipe: '+v[3]:'O campo de teste e evidência ainda está em aberto.'):'Em '+p.code+', o campo “'+STAGES[3].fields[key]+'” da D4 está em aberto. Qual observação ou comparação a equipe já registrou?';
 }
 if(/(resum|situacao|status|andamento|como esta|panorama).*(projeto|investigacao|relatorio)|resum[ae] (o |meu )?8d/.test(q)){
  const i=current(p);
  return p.code+' · '+p.title+'\n'+p.problem+'\n\n'+done(p)+' de 8 disciplinas concluídas. '+(done(p)===8?'As oito etapas constam como concluídas.':'Etapa em aberto: D'+(i+1)+' · '+STAGES[i].name+'. '+reportChecks[i][0]);
 }
 return '';
}
function projectEvidence(p,i){
 if(!p)return null;
 return {titulo:p.title,problema:p.problem,etapa:'D'+(i+1),disciplinas:p.steps.map((d,j)=>({etapa:'D'+(j+1),concluida:d.done,registros:STAGES[j].fields.flatMap((label,k)=>d.values[k]?[label+' = '+String(d.values[k]).slice(0,220)]:[])})),
  ferramentas:p.tools.slice(0,14).map(t=>({nome:t.title,etapa:t.stage+1,saidas:outputs(t).slice(0,4).map(o=>String(o.label).slice(0,140)),verificacao:t.type==='why'?t.verdict:undefined}))};
}
function investigationNotes(turns){
 return turns.filter(t=>{
  const q=norm(t.q).trim();
  if(t.q.includes('?')||/^(o que|qual |quais |como |explique|me |busque|pesquis|calcule|resum|analise |revise|e em ppm)/.test(q))return false;
  return henryCounts(q)||/receb|observ|encontr|detect|identific|ocorreu|segreg|bloque|retiv|suspeit|comparamos|na verdade|no embarque|na doca|no posto|no turno|requisito|etiqueta (trocada|errada)|caixa rasgada/.test(q);
 }).slice(-5);
}
function caseTestPlan(description){
 const n=norm(description);
 if(/etiqueta|rotulo|impressao|lote trocado/.test(n))return 'Na etiquetagem, cruze ordem ativa, fila de impressão e leitura da caixa no mesmo horário. Isso ajuda a distinguir impressão incorreta, aplicação de uma etiqueta já trocada e falha na conferência.';
 if(/atras|entrega fora|prazo de entrega/.test(n))return 'Compare o horário prometido com os registros de liberação, separação, carregamento e entrega de um pedido atrasado e um pontual. Localize a primeira diferença e verifique se o alerta de prazo a detectou.';
 if(/avaria|rasgad|trincad|amassad|quebrad/.test(n))return 'Compare a condição da embalagem no recebimento, no manuseio e na expedição. Use o mesmo lote para localizar o primeiro ponto em que o dano aparece e compare com unidades conformes.';
 if(/torque|aperto/.test(n))return 'Confronte o programa de aperto, o lote do conjunto e o registro de torque de uma unidade afetada e de uma conforme. Verifique também como a medição foi feita e o que o controle registrou.';
 return '';
}
function practicalMethod(q){
 if(/(?:operador|pessoa|conferente|funcionario).{0,30}(?:esqueceu|se distraiu|nao viu|nao percebeu|nao conferiu)|(?:esquecimento|falha humana)/.test(q)){
  return '“Esqueceu de conferir” descreve a ação observada. Em D4, reconstrua a sequência real: o que o posto mostrava, qual conferência era possível e o que permitiu a liberação? Compare uma execução conforme com a ocorrência. Se a hipótese for uma ordem anterior disponível no posto, confira o registro da ordem e o horário. Investigue em separado o controle que deveria detectar a divergência.';
 }
 if(/como .*analis[ea].*(?:de |das? )?causas?|como (?:acho|encontro|investigo|descubro|provo|verifico|chego na|chego a) (?:a |na )?causa|analise de causas?\??$/.test(q)){
  return 'Em D4, escolha uma ocorrência rastreável e uma unidade conforme do mesmo processo. Identifique a primeira condição em que os resultados divergem. Use o Ishikawa para levantar explicações e os 5 Porquês para aprofundar a que tem evidência. Defina o resultado esperado se a hipótese for verdadeira e o que a derrubaria. Investigue também qual controle poderia detectar o defeito e por que ele passou.';
 }
 if(/5\s*w\s*2\s*h|plano de acao/.test(q)&&/\bd\s*3\b|contencao/.test(q)){
  return 'Em D3, use o 5W2H para organizar a contenção. Exemplo: bloquear o saldo do lote suspeito (o quê), para impedir novo envio (por quê), no posto e na expedição (onde), antes do próximo embarque (quando). Defina o responsável (quem), confira lote a lote e registre a liberação (como). Levante as horas de triagem e o custo do bloqueio (quanto). Confira se há unidades em trânsito ou no cliente e combine o critério de retirada.';
 }
 return '';
}
function henryDeepReview(p,turns=[]){
 const v=i=>p.steps[i].values,lines=['Desvio de '+p.code+' · '+p.title,p.problem];
 const notes=investigationNotes(turns);if(notes.length)lines.push('\nRelatos feitos nesta conversa',...notes.map(t=>'• '+t.q));
 const count=v(1)[3],contain=v(2)[1],root=v(3)[0],test=v(3)[3],escape=v(3)[1];
 lines.push('\nAlcance e proteção',count?'Extensão registrada: '+count:'A extensão do defeito está em aberto em D2.',contain?'Contenção registrada: '+contain:'A equipe ainda precisa descrever como protegeu o material suspeito.');
 if(!v(2)[0])lines.push('Prioridade de D3: delimitar o último lote conforme e o destino dos lotes seguintes.');
 lines.push('\nOcorrência e escape',root?'A causa descrita pela equipe é “'+root+'”.':'O relatório ainda não identifica a causa de ocorrência.',escape?'Controle de escape registrado: '+escape:'O primeiro controle que poderia detectar o defeito está em aberto.');
 if(test)lines.push('Verificação descrita: '+test);
 else if(root)lines.push('Falta descrever o teste que distingue essa causa de outra explicação.');
 const verified=p.tools.filter(t=>t.type==='why'&&t.verdict==='Verificada'&&t.conclusion&&t.test);
 if(verified.length)lines.push('Análises dos 5 Porquês marcadas como verificadas: '+verified.map(t=>t.conclusion).join(' / ')+'. Compare cada conclusão com a ação da D5.');
 const hypotheses=p.tools.filter(t=>t.type==='fish').flatMap(outputs);
 if(!test&&hypotheses.length)lines.push('Hipótese registrada para testar: “'+hypotheses[0].label+'”. Qual observação separaria essa hipótese das demais?');
 lines.push('\nAção e eficácia',v(4)[0]?'Ação proposta: '+v(4)[0]:'A ação permanente em D5 ainda está em aberto.');
 if(Array.isArray(p.rates)&&p.rates.length===4&&p.rates[1]>0&&p.rates[3]>0){
  lines.push('Antes: '+henryRate(p.rates.slice(0,2))+' Depois: '+henryRate(p.rates.slice(2))+' Compare turnos, mix e período antes de atribuir a mudança à ação.');
 }else lines.push(v(5)[1]?'Indicador registrado: '+v(5)[1]:'Falta uma comparação antes e depois em D6.');
 const check=caseTestPlan(p.problem+' '+notes.map(t=>t.q).join(' '));if(check)lines.push(check);
 const next=!contain?2:!count?1:!root||!test||!escape?3:!v(4)[2]?4:!v(5)[2]?5:!v(6)[0]?6:7;
 lines.push('\nPróxima verificação · D'+(next+1),reportChecks[next][0]+' '+STAGES[next].tips[1]);
 return lines.join('\n');
}
function exampleFromCase(c){
 return 'No caso '+String(c.id).padStart(3,'0')+' do dossiê, o desvio foi “'+c.problem+'”. A investigação descrita relacionou a falha a '+c.cause+'. A ação registrada foi '+c.action+'. Para aplicar essa referência, verifique se o mesmo mecanismo existe no seu processo.';
}
function followUpExample(subject){
 const q=norm(subject);
 if(/5w2h|plano de acao/.test(q))return 'Exemplo de uma linha de 5W2H para troca de etiqueta:\nO quê: validar o lote lido antes de imprimir.\nPor quê: impedir impressão para a ordem anterior.\nOnde: posto de etiquetagem.\nQuando: no piloto da próxima troca de ordem.\nQuem: responsável do processo.\nComo: confrontar lote e ordem e registrar a divergência.\nQuanto: levantar o custo de configuração e teste.';
 if(/ishikawa|porques|hipotese/.test(q))return 'Exemplo: uma caixa recebeu etiqueta de outra ordem. Lance duas hipóteses: a fila reteve a ordem anterior ou o operador recebeu a etiqueta já misturada. Compare o log de impressão com o horário da troca e a sequência física das etiquetas. O resultado precisa distinguir as duas explicações.';
 if(/d5|d6|piloto|validacao|eficacia/.test(q))return 'Exemplo: no piloto, apresente uma etiqueta de outra ordem e registre se o bloqueio impede a liberação. Na produção, acompanhe quantas trocas de ordem ocorreram, em quais turnos e quantas caixas divergentes chegaram à conferência. O primeiro teste verifica o mecanismo; o segundo mede o efeito na rotina.';
 return '';
}
function groundHenryCore(q,turns,p,i,invitation='',author=''){
 const lesson=teachHenry(q,turns,p);if(lesson)return lesson;
 if(!/\b(?:calcule|calcular|em ppm|qual (?:e )?a (?:taxa|porcentagem))\b/.test(lessonText(q))&&(!henryCounts(q)||/como analista|o que (?:acha|voce acha|pode ser)|como (?:investig|test)/.test(lessonText(q)))){
  const analysis=hearingHenry(q,turns,p,author);if(analysis)return analysis;
 }
 const cx=henryQuestionContext(q,turns),n=cx.n;
 const asksCase=/\bcasos?\b|semelhant|referencia pratica/.test(n);
 const subject=(cx.lookup+' '+(invitation||'')).trim();
 let hits=similar(subject,p?.problem||'');
 if(!hits.length&&p&&asksCase&&!terms(q).length&&!/\d/.test(q))hits=similar(p.problem,p.title);
 const references=henryReferences.filter(r=>r.match.test(norm(subject)));
 const result={text:'',topic:cx.topic,refs:[],sourceKeys:references.map(r=>r.key),exact:false,found:true,publicTerm:'',caseHits:hits};
 const glossary=qualityGlossary.find(([re])=>re.test(norm(subject)));
 const publicTopic=publicQualityTopics.find(([pattern])=>pattern.test(norm(subject)));
 result.publicTerm=publicTopic?.[1]||glossary?.[1]||references.find(r=>r.key!=='8d')?.term||references[0]?.term||'';
 function finish(text,exact=false){result.text=text;result.exact=exact;return result}
 if(/^(oi|ola|bom dia|boa tarde|boa noite|tudo bem|obrigad[oa])(?:[ ,!?.]+henry(?: 8d)?)?[!.? ]*$/.test(n))return finish(/^obrigad/.test(n)?'Por nada. Quando tiver o próximo dado da investigação, pode trazê-lo aqui.':'Olá! '+(p?'Estou com '+p.code+' em contexto. Que ponto da investigação vamos discutir?':'Pode me contar o que aconteceu no processo ou fazer uma pergunta sobre 8D.'),true);
 if(/^\d+[.,]?\d*$/.test(n)&&!invitation)return finish('Esse número representa a quantidade afetada ou o total avaliado? Se você informar os dois, eu calculo a taxa e verifico como registrá-la no relatório.',true);
 const eventCount=n.match(/(?:^|[^\d.,])(\d+)\s+(?:divergencias?|falhas?|defeitos?|ocorrencias?)\s+(?:em|entre)\s+(\d+)\s+(pecas?|caixas?|unidades?|itens?)\b/);
 if(eventCount){
  const events=Number(eventCount[1]),total=Number(eventCount[2]);
  result.eventCount=[events,total];
  if(!total)return finish('A quantidade avaliada precisa ser maior que zero. Quantas unidades foram inspecionadas?',true);
  const rate=(100*events/total).toLocaleString('pt-BR',{maximumFractionDigits:3});
  return finish(events+' ocorrência(s) em '+total+' '+eventCount[3]+' equivalem a '+rate+' ocorrências por 100 unidades avaliadas. Uma unidade pode ter mais de uma ocorrência. Quantas unidades distintas tiveram pelo menos um defeito?',true);
 }
 const lastEvents=cx.last?.eventCount;
 if(lastEvents&&lastEvents[1]>0){
  const distinct=n.match(/^(?:foram |sao |eram )?(\d+)\s+(?:caixas?|pecas?|unidades?|itens?)\s+(?:distint[ao]s?|diferentes?|afetad[ao]s?)[. !]*$/);
  if(distinct){result.metric=[Number(distinct[1]),lastEvents[1]];return finish(henryRate(result.metric),true)}
  if(cx.follow&&/ppm|percentual|porcentagem|taxa/.test(n)){
   result.eventCount=lastEvents;
   return finish('A contagem anterior mede ocorrências. Para calcular PPM de unidades afetadas, preciso de quantas unidades distintas tiveram algum defeito entre as '+lastEvents[1]+' avaliadas. Quantas foram?',true);
  }
 }
 let ownPair=henryCounts(q);
 if(!ownPair&&cx.follow&&/^(na verdade|corrigindo|correcao|eu quis dizer)/.test(n)){
  const correction=n.match(/^(?:na verdade|corrigindo|correcao|eu quis dizer)[,: ]+(?:(?:foram|sao|eram|so|apenas|o total (?:era|e))\s+)*(\d+)(?:\s+(?:caixas?|pecas?|unidades?|avaliadas?|afetadas?|rasgadas?|trocadas?|ao todo|no total|com defeito|estavam)){0,4}[.! ]*$/);
  const before=cx.last?.metric||henryCounts(cx.last?.q)||henryCounts(cx.last?.topic);
  if(correction&&before){
   const changeTotal=/no total|ao todo|o total|avaliad/.test(n);
   ownPair=changeTotal?[before[0],Number(correction[1])]:[Number(correction[1]),before[1]];
   result.metric=ownPair;
   return finish((changeTotal?'Mantendo a quantidade afetada anterior: ':'Mantendo o total avaliado anterior: ')+henryRate(ownPair),true);
  }
 }
 const progressUnits=/\b(?:etapas|disciplinas|acoes|tarefas|projetos|dias|horas)\b/.test(n)&&!/(defeito|pecas|unidades|caixas)/.test(n);
 if(ownPair&&progressUnits&&ownPair[1]>0&&ownPair[0]<=ownPair[1]){
  return finish(ownPair[0]+' de '+ownPair[1]+' representam '+(100*ownPair[0]/ownPair[1]).toLocaleString('pt-BR',{maximumFractionDigits:2})+'% do total informado.',true);
 }
 const comparison=n.split(/\b(?:depois|agora|apos a implantacao)\b/);
 if(comparison.length===2){
  const before=henryCounts(comparison[0]),after=henryCounts(comparison[1]);
  if(before&&after&&before[1]>0&&after[1]>0&&before[0]<=before[1]&&after[0]<=after[1]){
   const diff=100*(after[0]/after[1]-before[0]/before[1]);
   return finish('Antes: '+henryRate(before)+'\nDepois: '+henryRate(after)+'\nA variação foi de '+diff.toLocaleString('pt-BR',{maximumFractionDigits:3})+' pontos percentuais. Confira se ambos os períodos cobrem condições equivalentes.',true);
  }
 }
 const wantsRate=/ppm|percentual|porcentagem|taxa|quanto (isso|representa)|calcule/.test(n);
 let pair=ownPair;
 if(!pair&&wantsRate&&turns.length&&(cx.follow||/^(em )?ppm\??$/.test(n))){
  for(const old of turns.slice(-5).reverse()){
   if(/etapas|disciplinas|tarefas|dias|horas/.test(norm(old.q)))break;
   pair=old.metric||henryCounts(old.q)||henryCounts(old.topic||'');if(pair)break;
   if(!/ppm|taxa|percentual|porcentagem|desse total/.test(norm(old.q)))break;
  }
 }
 if(pair&&(wantsRate||!asksCase&&!/prazo|dias|turnos de trabalho/.test(n))){
  result.metric=pair;
  const rate=henryRate(pair);
  return finish(rate+(pair[1]>0&&pair[0]<=pair[1]&&!wantsRate?' Em D2, vincule essa contagem ao lote e período observados. Qual era o requisito que essas unidades deixaram de atender?':''),true);
 }
 if(!pair&&p&&wantsRate&&Array.isArray(p.rates)&&p.rates.length===4)return finish('Antes: '+henryRate(p.rates.slice(0,2))+'\nDepois: '+henryRate(p.rates.slice(2))+'\nCompare também período, mix e condições de medição.',true);
 const audit=/\b(revise|revisar|revise o|audite|avalie|analise|revisao)\b.*(relatorio|meu 8d|projeto|etapa|\bd[1-8]\b)|o que falta|quais lacunas/.test(n)&&!/^(como|quando|quais sao os criterios)/.test(n);
 if(audit&&p&&/profund|a fundo|detalhad/.test(n))return finish(henryDeepReview(p,turns),true);
 if(audit){
  if(!p)return finish('Selecione o projeto no contexto desta conversa para eu revisar os dados salvos. Se ainda não houver projeto, cole a descrição do desvio e diga qual conclusão quer verificar.',true);
  const indices=namedStages(n),stages=indices.length?indices:/relatorio|projeto|meu 8d/.test(n)?STAGES.map((_,j)=>j):[i];
  return finish(stages.map(j=>reviewDiscipline(p,j)).join('\n\n'),true);
 }
 const fact=henryProjectFacts(p,n);if(fact)return finish(fact,true);
 if(invitation&&henryFieldReply(q,{text:invitation}))return finish(reviewObservation(i,q));
 if(/resum[ae].*(conversa|falamos)|o que (eu (disse|informei)|conversamos)/.test(n)){
  if(!turns.length)return finish('Esta é a primeira mensagem neste contexto. Que desvio você quer investigar?',true);
  return finish('Nesta conversa, os últimos pontos foram:\n'+turns.slice(-4).map(t=>'• '+t.q+' → '+t.text.split(/[\n]/)[0].slice(0,210)).join('\n'),true);
 }
 if(/analis[ae].*(profund|complet|detalhad)|analise (a fundo|o caso)|investig(ue|ar) (a fundo|este caso)/.test(n)){
  if(p)return finish(henryDeepReview(p,turns),true);
  const notes=investigationNotes(turns),facts=notes.at(-1);
  if(facts){
   const metricTurn=notes.slice().reverse().find(t=>t.metric||henryCounts(t.q));
   const recorded=metricTurn?.metric||henryCounts(metricTurn?.q);
   const fieldTest=caseTestPlan(notes.map(t=>t.q).join(' '));
   return finish('O que você relatou:\n'+notes.map(t=>'• '+t.q).join('\n')+'\n'+(recorded?henryRate(recorded)+' ':'')+(fieldTest?'\n\n'+fieldTest:'')+'\n\nD2 · Localize o requisito, lote, turno e ponto da detecção. Compare com uma condição conforme do mesmo processo.\nD3 · Identifique o último lote conforme e siga o suspeito no posto, estoque e trânsito.\nD4 · Levante uma hipótese de ocorrência e outra de escape. Defina o que observaria se cada hipótese fosse falsa.\nD5 e D6 · Teste a ação no piloto e depois acompanhe o indicador em produção com a mesma unidade.\n\nEm que ponto a diferença foi detectada pela primeira vez?');
  }
  return finish('Para fazer a análise do caso, me conte o objeto, o desvio observado e onde ele foi detectado. Se já existe um 8D, selecione-o no contexto da conversa para eu cruzar D2, contenção, causa e validação.');
 }
 if(henryFieldReply(q,cx.last))return finish(henryInvestigateReply(q,cx));
 if(cx.follow&&/exemplo|na pratica/.test(n)){
  const worked=followUpExample(cx.topic);
  if(worked)return finish(worked);
 }
 if(cx.follow&&/e depois|proxim[oa] (etapa|disciplina)|e a seguinte/.test(n)){
  const previous=namedStages(norm(cx.prior)).at(-1);
  if(previous!==undefined){const next=Math.min(7,previous+1);result.topic='D'+(next+1);return finish(previous===7?'D8 encerra o ciclo. Se o problema reaparecer, compare a ocorrência com o desvio original e reavalie o alcance e a causa.':methodAnswer(result.topic))}
 }
 if(asksCase&&hits.length){result.refs=hits.slice(0,2).map(c=>c.id);return finish(exampleFromCase(hits[0]))}
 if(asksCase&&/\bcaso\s*#?\s*\d+/.test(n)&&!hits.length)return finish('Esse número não foi localizado no dossiê. Qual é o defeito ou a operação que você quer comparar?',true);
 if(p&&/por onde comec|como prosseguir|proximo passo|o que fazer agora/.test(n))return finish(reviewDiscipline(p,i));
 if(publicTopic&&!glossary&&!references.length&&/^(o que|defina|qual|como|para que|me explic)/.test(n)){
  result.found=false;return finish('O termo técnico identificado é '+publicTopic[1]+'. Se a referência pública estiver indisponível, diga qual decisão do seu 8D depende desse conceito para eu ajudar com os dados do processo.');
 }
 const practical=practicalMethod(n);if(practical)return finish(practical);
 const method=references.find(r=>r.answer)?.answer||glossary?.[2]||methodAnswer(cx.lookup);
 if(method)return finish(method);
 if(/como (comec|inici)|por onde comec|do zero|passo a passo/.test(n))return finish('Comece pela diferença entre o esperado e o observado. Identifique o item, o local, o momento e a quantidade afetada. Se houver material suspeito, defina quem vai contê-lo. Depois reúna operação e qualidade para comparar uma condição com falha e outra conforme. O que aconteceu no seu processo?');
 if(cx.follow&&/proximo passo|o que (eu )?faco/.test(n)&&henryCounts(cx.last?.q||cx.prior)){
  return finish('Com a extensão medida, localize o lote e o ponto de detecção. Compare uma unidade afetada com uma conforme do mesmo período. Se ainda houver material suspeito em circulação, delimite o alcance da contenção antes de testar as causas.');
 }
 if(cx.follow&&/proximo passo|o que (eu )?faco|por que|como (test|verifi|comprov)/.test(n)&&!asksCase){
  const priorCase=(window.CASES||[]).find(c=>String(c.id)===String(cx.last.refs?.[0]));
  if(priorCase){result.refs=[priorCase.id];return finish('Para o desvio “'+priorCase.problem+'”, teste primeiro se a condição descrita no caso também existe no seu processo. Compare um registro afetado com um conforme, identificados por data e lote. O dado esperado se a hipótese for verdadeira é uma diferença consistente entre os dois grupos. Onde você consegue obter essa comparação?')}
 }
 if(hits.length&&!/^(o que (e|sao|significa)|defina|quem (e|foi)|qual a definicao)/.test(n)){
  result.refs=hits.slice(0,2).map(c=>c.id);
  return finish('Para investigar esse desvio, eu começaria comparando uma ocorrência com uma unidade conforme nas mesmas condições. '+exampleFromCase(hits[0]));
 }
 result.found=false;
 if(/^(o que|defina|quem |qual a definicao)/.test(n))return finish('Não localizei uma definição confiável para essa expressão na base 8D. Em qual operação ou disciplina ela apareceu? Se for um conceito público, posso consultar a web com o comando “pesquise na internet: nome do conceito”.');
 return finish('Qual era o resultado esperado e o que você observou no posto? Com essa diferença consigo procurar um mecanismo de falha e propor uma verificação mais específica.');
}

const henryWebCache=new Map();
async function henryPublicLookup(term){
 if(!term)return null;
 const key=norm(term).trim(),cached=henryWebCache.get(key);
 if(cached&&Date.now()-cached.saved<3600000)return cached.page;
 if(navigator.onLine===false)return null;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000);
 try{
  const params=new URLSearchParams({action:'query',prop:'extracts',redirects:'1',exintro:'1',explaintext:'1',exsentences:'2',format:'json',formatversion:'2',origin:'*'});
  const query=async(extra)=>{
   const url=new URL('https://pt.wikipedia.org/w/api.php');url.search=new URLSearchParams([...params,...Object.entries(extra)]);
   const resp=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!resp.ok)return null;
   return (await resp.json()).query?.pages?.[0];
  };
  // Implicit requests use a fixed public concept; an explicit command sends only the term after the colon.
  let page=await query({titles:term});
  if(!page?.extract){
   page=await query({generator:'search',gsrsearch:term,gsrlimit:'1',gsrnamespace:'0'});
   if(!page||!key.split(/\W+/).some(w=>w.length>2&&norm(page.title).includes(w)))return null;
  }
  if(!page?.extract||!Number.isInteger(page.pageid)||page.pageid<=0)return null;
  const result={id:page.pageid,title:page.title,extract:page.extract.slice(0,720)};
  henryWebCache.set(key,{saved:Date.now(),page:result});return result;
 }catch{return null}finally{clearTimeout(timer)}
}

function groundHenry(q,turns,p,i,invitation='',author=''){
 const interpretation=henryInterpret(q),query=interpretation.text;
 const memory=henryRecall(query,turns);
 if(/(?:quais|mostrar|mostre|consultar|ver|o que).*(?:fontes|artigos|memoria tecnica|aprendeu)|base de conhecimento/.test(lessonText(query))){
  return {text:'Minha memória técnica reúne notas revisadas de ASQ, Lean Enterprise Institute e NIST sobre 8D, contenção, causas, Ishikawa, porquês, evidências e capacidade do processo. As notas ficam salvas com a ferramenta e são consultadas nas próximas conversas. Revisão: 06/12/2026.\n\nIsso não altera os pesos do modelo de IA. Relatos da equipe continuam sendo relatos do projeto, sem virar conhecimento comprovado. Novos artigos precisam ser incorporados e revisados antes de entrar nessa base.',topic:'Memória técnica',refs:[],sourceKeys:['8d','fish','asq-whys','lei-whys','lei-facts','capability'],caseHits:[],found:true,exact:true,publicTerm:'',knowledge:[],interpretation};
 }
 const parts=query.split(/\?\s*/).map(x=>x.trim()).filter(Boolean);
 if(parts.length>1&&parts.length<=3&&parts.every(x=>/^(?:e )?(?:o que|como|qual|para que|explique)/.test(lessonText(x))&&namedLessons(lessonText(x)).length)){
  const answers=parts.map(x=>groundHenry(x,turns,p,i,invitation,author));
  return {...answers[0],text:answers.map((a,j)=>parts[j]+'?\n'+a.text).join('\n\n'),topic:answers.map(a=>a.topic).join(' / '),sourceKeys:[...new Set(answers.flatMap(a=>a.sourceKeys))],interpretation,knowledge:answers.flatMap(a=>a.knowledge||[])};
 }
 const result=henryMemoryAnswer(query,memory)||groundHenryCore(query,turns,p,i,invitation,author);
 result.interpretation=interpretation;
 result.knowledge=memory.map(c=>({id:c.id,summary:c.summary,example:c.example,source:c.source,reviewed:c.reviewed,version:c.version}));
 // Context for the optional model is not automatically claimed as a cited answer.
 if(/aprofund|detalh|tecnic|fontes|referencias|artigos/.test(lessonText(query))&&memory.length&&result.dialogue?.kind==='lesson'){
  result.text+='\n\nPara aprofundar: '+memory[0].summary;
  result.sourceKeys=[...new Set([...result.sourceKeys,memory[0].source])];
 }
 return result;
}
