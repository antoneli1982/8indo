'use strict';

const henryLessons=[
 {id:'8d',label:'8D',match:/\b(?:8\s*d|oito\s*d(?:[es]s?)?|oito disciplinas|8 disciplinas)\b/,ref:'8d',
  definition:'8D significa Oito Disciplinas. É um método de trabalho em equipe para descrever um desvio, proteger o cliente, descobrir por que o defeito surgiu e passou pelos controles, e demonstrar que a correção funciona. O relatório guarda as decisões e as evidências de cada passo.',
  use:'D1 reúne a equipe. D2 mede o desvio. D3 contém o material suspeito. D4 testa a causa de ocorrência e a de escape. D5 escolhe e testa a ação permanente em um piloto. D6 implanta e mede o efeito em produção. D7 aplica o aprendizado a outros processos. D8 registra a decisão e reconhece a equipe. Algumas empresas começam com uma preparação chamada D0.',
  example:'Na expedição, uma caixa chega com a etiqueta de outra ordem. A equipe retém o lote, confronta impressão e aplicação e testa se o posto bloqueia uma ordem incompatível. Depois acompanha as próximas trocas de ordem para verificar se a falha reaparece.'},
 {id:'d0',label:'D0',match:/\b(?:d[\s-]*(?:0|zero)|0[\s-]*d|disciplina zero|etapa zero)\b/,ref:'8d',
  definition:'D0, ou disciplina zero, é a preparação que algumas empresas fazem antes das oito disciplinas. A equipe avalia o sinal de problema, a urgência, o alcance conhecido e quem precisa ser avisado. Se há risco imediato, toma uma medida inicial de proteção.',
  use:'Registre o alerta, o que já se sabe, quem vai decidir, a medida emergencial e o motivo para abrir o 8D. Em D3, a equipe amplia e verifica formalmente a contenção.',
  example:'O cliente avisa que recebeu uma caixa de outro lote. Em D0, o líder suspende o próximo embarque suspeito e pede os números das ordens. Em D3, a equipe localiza e reconcilia o saldo no estoque, em trânsito e no cliente.'},
 {id:'fish',label:'Ishikawa',match:/ishikawa|ishicawa|espinha de peixe|diagrama de causa e efeito|\b6\s*m\b/,ref:'fish',
  definition:'O Ishikawa organiza hipóteses sobre um efeito observado. A equipe coloca o desvio na cabeça do diagrama e procura explicações nas famílias Método, Máquina, Material, Mão de obra, Medição e Meio ambiente.',
  use:'Em D4, formule hipóteses que você consiga testar. Escolha uma e registre qual observação a sustentaria e qual a enfraqueceria.',
  example:'Uma caixa recebeu a etiqueta de outra ordem. Duas hipóteses são a fila de impressão manter a ordem anterior ou a etiqueta correta ser trocada na aplicação. Compare o log de impressão com a etiqueta física da mesma caixa.'},
 {id:'why',label:'5 Porquês',match:/\b(?:5|cinco)\s*(?:por\s*que|wh[yie])/,ref:'cause',
  definition:'Os 5 Porquês investigam a cadeia de condições que permitiu um desvio. A quantidade de perguntas depende da evidência e de até onde é possível agir no processo.',
  use:'Comece pelo efeito e valide cada ligação. Faça uma cadeia para a ocorrência e outra para entender por que o controle permitiu a passagem.',
  example:'A caixa saiu com a etiqueta anterior. Por quê? A reimpressão recuperou a ordem antiga. Por quê? A troca não limpava a fila. Confira os horários e tente reproduzir a sequência antes de registrar essa explicação como causa.'},
 {id:'plan',label:'5W2H',match:/\b5\s*w\s*2\s*h\b|plano de acao/,ref:'',
  definition:'5W2H transforma uma decisão em um plano executável. Cada ação informa o que será feito, por quê, onde, quando, por quem, como e a que custo.',
  use:'Em D3, use uma linha para cada medida de contenção. Em D5 e D6, vincule a ação permanente à causa verificada e defina como testar o resultado.',
  example:'O quê: conferir a ordem da caixa. Por quê: conter trocas já produzidas. Onde: expedição. Quando: antes do próximo embarque. Quem: líder de turno. Como: cruzar ordem e etiqueta pelo identificador. Quanto: estimar as horas de triagem. A retirada da contenção exige um critério combinado.'},
 {id:'occurrence',label:'Causa de ocorrência',match:/causa (?:de |da )?ocorrencia|causa de geracao/,ref:'cause',definition:'É o mecanismo que produziu o defeito.',use:'Em D4, procure a primeira condição do processo em que uma unidade afetada diverge de uma conforme. Defina como reproduzir e como refutar o mecanismo.',example:'A ordem anterior permaneceu na fila e foi usada na reimpressão. Compare o log e a etiqueta da mesma caixa para testar essa explicação.'},
 {id:'escape',label:'Escape e falha de detecção',match:/\bescape\b|nao deteccao|falha de deteccao|ponto de fuga/,ref:'cause',definition:'O ponto de escape é o primeiro controle previsto que poderia ter detectado a falha e permitiu a passagem. A causa de escape explica por que esse controle falhou.',use:'Em D4, siga a unidade desde a geração da falha até sua detecção real. Confira o que o posto media e a reação prevista.',example:'A conferência leu o código da peça e liberou a caixa, embora o lote estivesse errado. Desafie o controle com o mesmo item e outro lote e observe se há bloqueio.'},
 {id:'root',label:'Causa raiz',match:/causa[s-]*\s*raiz|analise de causas?|\brca\b/,ref:'cause',definition:'A causa raiz é uma condição causal cuja alteração evita ou reduz a recorrência do desvio dentro do alcance estudado. Uma explicação plausível começa como hipótese.',use:'Em D4, registre a previsão, compare casos equivalentes e procure evidência que derrubaria a hipótese. Investigue em separado o escape.',example:'Se a troca de ordem conserva uma etiqueta antiga, a falha deve acompanhar essa sequência. Repita a troca sob controle com e sem limpeza de fila e compare os registros.'},
 {id:'contain',label:'Contenção',match:/\bcontencao\b|acao imediata de protecao/,ref:'8d',definition:'Contenção é a proteção temporária contra o alcance do defeito enquanto a causa é investigada.',use:'Delimite material suspeito, localização, responsável, método de triagem e critério de retirada. Confira o que já saiu da planta.',example:'Após detectar uma etiqueta incorreta, segregar o saldo e conferir todas as caixas do lote antes do próximo embarque protege o cliente.'},
 {id:'correct',label:'Correção',match:/\bcorrecao\b/,ref:'cause',definition:'Correção é o tratamento da não conformidade já encontrada naquela unidade.',use:'Registre o destino do item e como foi reinspecionado antes da liberação.',example:'Retirar a etiqueta errada e aplicar a correta resolve a identificação daquela caixa. A fila que gerou a troca ainda precisa ser investigada.'},
 {id:'permanent',label:'Ação corretiva',match:/aca?o corretiva|acoes corretivas|corretiva permanente/,ref:'cause',definition:'A ação corretiva atua na causa de uma não conformidade para evitar sua repetição.',use:'Escolha a ação a partir da causa verificada. Teste o mecanismo no piloto e acompanhe a eficácia após implantar.',example:'Se a causa for a fila antiga, invalidar os trabalhos pendentes a cada troca de ordem e bloquear ordens incompatíveis atua no mecanismo.'},
 {id:'pareto',label:'Pareto',match:/pareto/,ref:'pareto',definition:'O diagrama de Pareto ordena categorias pela frequência, custo ou outro impacto definido, mostrando onde se concentra a maior parcela do problema.',use:'Use o mesmo período e a mesma unidade em todas as categorias. Considere a gravidade antes de escolher a prioridade.',example:'Em 40 reclamações hipotéticas, 24 são de etiqueta, 10 de avaria e 6 de atraso. Etiqueta representa 60% e é o primeiro grupo a investigar pela frequência.'},
 {id:'isnot',label:'É / Não É',match:/\be\s*(?:\/|ou|e|-)?\s*nao\s*e\b|kepner|tregoe/,ref:'',definition:'É / Não É delimita quais objetos, locais, momentos e volumes apresentam o problema e quais tiveram oportunidade semelhante e ficaram conformes.',use:'Registre diferenças observáveis nos pares comparáveis. Elas orientam os testes de causa.',example:'É na troca de ordem do turno B. Não é no processamento contínuo da mesma peça no turno B. A mudança de ordem merece um teste específico.'},
 {id:'fmea',label:'FMEA de processo',match:/\b(?:p?fmea|amef)\b|modos? de falha e (?:seus )?efeitos/,ref:'fmea',definition:'FMEA é a análise dos modos de falha e de seus efeitos. No PFMEA, a equipe avalia como uma etapa do processo pode falhar, suas consequências, causas e controles.',use:'Em D7, compare o mecanismo comprovado com o PFMEA e o plano de controle. Atualize a documentação e verifique a mudança no posto.',example:'Modo de falha: aplicar a etiqueta de outra ordem. Efeito: perda de rastreabilidade. Causa candidata: fila anterior ativa. Controle a avaliar: bloqueio quando ordem lida e ordem ativa divergem.'},
 {id:'msa',label:'MSA e R&R',match:/\bmsa\b|\bg(?:age)?\s*r\s*&?\s*r\b|r\s*&\s*r|sistemas? de medicao|repetibilidade|reprodutibilidade/,ref:'msa',definition:'MSA é a análise do sistema de medição. Um estudo R&R estima a variação das leituras repetidas sob as mesmas condições e a variação entre avaliadores ou condições previstas no estudo.',use:'Antes de atribuir uma diferença ao processo, confira se a medição distingue peças diferentes e produz resultados consistentes.',example:'Separe peças que cubram a faixa de medidas. Os avaliadores medem as mesmas peças, em ordem aleatória e sem ver o resultado anterior. Compare variação dentro de cada avaliador e entre eles.'},
 {id:'ppm',label:'PPM',match:/\bppm\b|partes por milhao/,ref:'',definition:'PPM significa partes por milhão. Para unidades não conformes, divida a quantidade de unidades distintas com defeito pelo total avaliado e multiplique por 1.000.000.',use:'Registre período e unidade. Uma caixa com dois defeitos conta uma vez no indicador de caixas não conformes.',example:'Se 4 de 200 caixas têm algum defeito, a proporção é 2% e o indicador é 20.000 PPM de caixas não conformes.'},
 {id:'pdca',label:'PDCA',match:/\bpdca\b|ciclo de deming/,ref:'pdca',definition:'PDCA é um ciclo de melhoria: planejar, executar, verificar o resultado e agir sobre o que foi aprendido.',use:'Defina a mudança, pilote, compare com o critério combinado e decida entre ajustar ou padronizar.',example:'Planeje outro apoio para a embalagem, faça um piloto de movimentação, conte avarias no mesmo percurso e padronize o apoio se o critério for atendido.'},
 {id:'check',label:'Folha de verificação',match:/folha de verificacao|folha de coleta/,ref:'',definition:'É um formulário preparado para registrar observações diretamente onde o trabalho acontece, com uma definição comum para cada ocorrência.',use:'Determine o que conta como falha, a unidade, o lote, o período e o responsável pela coleta.',example:'No embarque, anote caixa, ordem esperada, ordem lida e resultado. Isso permite medir a frequência e voltar ao registro de uma divergência.'},
 {id:'poka',label:'Poka-yoke',match:/poka[\s-]*yoke|a prova de erro/,ref:'',definition:'Poka-yoke é um recurso de prevenção ou detecção de erro incorporado ao processo.',use:'Escolha a condição incorreta, descreva como o recurso a impede ou detecta e desafie as condições correta e incorreta no piloto.',example:'A impressora só libera a etiqueta se a ordem lida corresponder à ordem ativa. Teste tanto uma combinação correta como uma divergente.'},
 {id:'efficacy',label:'Eficácia da ação',match:/\beficacia\b|efetividade|validacao em producao/,ref:'8d',definition:'Eficácia é a capacidade demonstrada de a ação produzir o resultado pretendido nas condições reais de uso.',use:'Declare indicador, critério, período e exposição antes da avaliação. Inclua a condição em que a falha costumava aparecer.',example:'Se a troca ocorria ao mudar a ordem, acompanhe as mudanças de ordem de cada turno. Um dia sem trocas oferece pouca evidência sobre essa falha.'},
 {id:'cpk',label:'Cp e Cpk',match:/\bcpk?\b|capabilidade/,ref:'capability',definition:'Cp compara a largura da especificação com a dispersão do processo. Cpk considera também a posição da média em relação ao limite mais próximo.',use:'Confira estabilidade do processo, adequação da distribuição e qualidade da medição antes de interpretar os índices.',example:'Um diâmetro pode ter pouca variação, porém trabalhar muito próximo do limite superior. Nessa condição, o Cpk pode ficar abaixo do Cp.'},
 {id:'nonconformity',label:'Não conformidade',match:/nao[\s-]*conformidade/,ref:'',definition:'É o não atendimento de um requisito definido. Para descrevê-lo, indique o requisito e o que foi observado.',use:'Em D2, acrescente objeto, local, tempo, alcance e evidência rastreável.',example:'O padrão exige que lote físico e etiqueta coincidam. Uma caixa do lote B apresentou etiqueta do lote A. Isso descreve o desvio sem atribuir a causa.'}
];

const stageIllustrations=[
 'No caso da etiqueta trocada, a operação reconstrói a sequência, a qualidade confere requisito e amostras, e a liderança decide o bloqueio.',
 'Na expedição, 4 de 200 caixas avaliadas no turno B traziam etiqueta de outra ordem. O padrão exige coincidência entre ordem física e impressa.',
 'Bloqueie o saldo suspeito, rastreie o que saiu e registre quantas caixas ficaram localizadas, inspecionadas e retidas.',
 'Compare a fila de impressão e a etiqueta aplicada. Teste se a ordem anterior ficou disponível e se a conferência conseguiria detectar o lote divergente.',
 'Com uma caixa de teste, apresente uma ordem incompatível e verifique se o bloqueio impede a liberação. Repita com uma ordem correta para avaliar falsos bloqueios.',
 'Após implantar o bloqueio, acompanhe as trocas de ordem em cada turno, as caixas avaliadas e as divergências liberadas. Compare com a linha de base.',
 'Revise o PFMEA, o plano de controle e a instrução de reimpressão. Verifique se outro posto que usa a mesma fila apresenta o mesmo risco.',
 'Registre quem autorizou encerrar, os resultados que sustentam a decisão e a contribuição dos operadores que identificaram e reproduziram a falha.'
];
function lessonInProcess(id,s){
 switch(id){
  case 'd0': return 'Ao receber o alerta de que '+s.defect+', a liderança identifica as unidades suspeitas e decide a proteção imediata.';
  case 'd1': return 'Em '+s.point+', a operação reconstrói a sequência, a qualidade confere o requisito e a engenharia conduz a comparação.';
  case 'd2': return 'Descreva que '+s.defect+' e compare com o requisito: '+s.requirement+' Registre quantidade e total avaliado.';
  case 'd3': case 'contain': return 'Identifique o último registro conforme em '+s.point+' e siga o material que passou depois desse ponto. Registre o que foi retido e o que já saiu.';
  case 'd4': case 'fish': case 'why': case 'root': return 'Duas hipóteses para comparar: '+s.first+' '+s.other+' '+s.check+' '+s.prediction;
  case 'd5': case 'permanent': return 'Ação candidata: '+s.action+' No piloto, aplique uma condição conhecida com o defeito e uma conforme. Registre a decisão do controle.';
  case 'd6': case 'efficacy': return 'Após o piloto em '+s.point+', conte as '+s.unit+' com o desvio em relação às avaliadas. Cubra também a condição que provocava o problema.';
  case 'd7': return 'Revise a instrução de '+s.point+' e verifique se outro posto usa o mesmo método. Registre onde a mesma condição existe.';
  case 'd8': return 'Para encerrar “'+s.title+'”, reúna a comparação antes e depois, a abrangência e a aprovação da equipe responsável.';
  case '8d': return 'Imagine que '+s.defect+'. A equipe protege o material, investiga a ocorrência e o escape e testa uma correção. '+s.check+' Como ação candidata: '+s.action;
  default: return '';
 }
}
function stageLesson(i){
 const s=STAGES[i];
 return {id:'d'+(i+1),label:'D'+(i+1)+' · '+s.name,ref:'8d',definition:s.objective,
  use:reportChecks[i][1]+' No relatório, preencha '+s.fields.join(', ').toLowerCase()+'.',example:stageIllustrations[i]};
}
function lessonById(id){
 if(/^d[1-8]$/.test(id))return stageLesson(Number(id[1])-1);
 return henryLessons.find(l=>l.id===id);
}
function lessonText(q){
 return norm(henryInterpret(q).text).trim().replace(/^(?:(?:oi|ola|bom dia|boa tarde|boa noite)[, !]+)?(?:henr[yi](?:\s*8\s*d)?\b[ ,:!?.-]*)/,'')
  .replace(/\boq(?:ue)?\b|\bo\s+q\b/g,'o que').replace(/\bpq\b/g,'por que').replace(/\bvc\b/g,'voce').replace(/\beh\b/g,'e').replace(/\boque\b/g,'o que')
  .replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').trim();
}
function namedLessons(n){
 const numbers=['zero','um','dois','tres','quatro','cinco','seis','sete','oito'];
 const found=[];
 const stagePattern=/\b(?:d[\s-]*|disciplina\s+(?:d\s*)?|etapa\s+d\s*)([0-8]|zero|um|dois|tres|quatro|cinco|seis|sete|oito)\b/g;
 for(const m of n.matchAll(stagePattern)){const num=isNaN(Number(m[1]))?numbers.indexOf(m[1]):Number(m[1]);found.push([m.index,lessonById('d'+num)])}
 for(const l of henryLessons){const m=n.match(l.match);if(m)found.push([m.index,l])}
 const seen=new Set();
 return found.sort((a,b)=>a[0]-b[0]).flatMap(([,lesson])=>{if(!lesson||seen.has(lesson.id))return [];seen.add(lesson.id);return [lesson]});
}
function lessonAnswer(lessons,detail){
 const parts=lessons.map(l=>(norm(l.definition).startsWith(norm(l.label)+' ' )?l.definition:l.label+'. '+l.definition)+'\n\n'+(detail==='short'?'':l.use+'\n\n')+'Exemplo prático: '+l.example);
 return parts.join('\n\n');
}
function taughtResult(text,ids,refs=[],term=''){
 return {text,topic:ids.map(id=>lessonById(id)?.label||id).join(' / '),dialogue:{kind:'lesson',ids},refs:[],sourceKeys:[...new Set(refs.filter(Boolean))],caseHits:[],exact:true,found:true,publicTerm:term};
}
function localOD(turns,q){
 for(const t of [...turns,{q}].reverse()){
  const m=String(t.q||'').match(/\bOD\s+(?:aqui\s+)?(?:significa|quer dizer|é a sigla (?:de|para)|é a abreviação de)\s+([^?.!\n]{3,100})/i);
  if(m&&!String(t.q).trim().endsWith('?'))return m[1].trim();
 }
 return '';
}
function teachHenry(q,turns,p){
 const n=lessonText(q),last=turns.at(-1),prev=last?.dialogue;
 if(/^(?:(?:aqui|na (?:nossa|minha) empresa|no (?:nosso|meu) (?:time|setor))[, ]+)?od\s+(?:aqui\s+)?(?:significa|quer dizer|e a sigla)/.test(n)&&!q.includes('?')){
  const supplied=localOD(turns,q);if(supplied)return taughtResult('Entendido. Nesta conversa vou usar OD no sentido informado pela equipe: “'+supplied+'”.',['od']);
 }
 if(/^(?:e\s+)?(?:em\s+)?ppm[?! .]*$/.test(n)&&(last?.metric||last?.eventCount))return null;
 if(/\b(?:o que o time|o que a equipe|(?:expli\w*|analis\w*) (?:por que|os relatos|nosso caso|nossa situacao|o que (?:o time|a equipe)))\b/.test(n))return null;
 const asksDefinition=/\b(?:o que (?:e|sao|seria|significa|quer dizer)|que significa|que e (?:o|a)|(?:qual|me (?:diga|diz)) (?:e )?(?:o )?(?:conceito|significado)|qual (?:e )?a definicao|para (?:o )?que serve|pra que serve|(?:expli(?:c|qu)\w*|ensin\w*|defin[ai]|definir|conceitu\w*)\b|(?:me )?(?:fala|fale|conte) sobre|quero (?:saber|entender|aprender)|como funciona|qual (?:a |e a )?diferen[cç]a|diferenc(?:ie|iar)|(?:o )?que seria)\b/.test(n);
 const clean=n.replace(/[?!.,]$/,'').trim(),compare=/diferen|compar|\bversus\b|\bvs\b/.test(n);
 const follow=prev?.kind==='lesson'&&/^(?:(?:e |entao |me |pode |por favor )*(?:expli(?:c|qu)[a-z]*(?: melhor)?|(?:d[eai]|traga|mostr\w*|quero|de um|dar) (?:outro |um |mais um )?exemplo|um exemplo|exemplifi\w*|mais detalhes|detalh\w*|simplifi\w*|resum\w*|como assim|na pratica|como (?:eu )?(?:uso|aplico)(?: isso)?|o primeiro|o segundo|o metodo|a etapa|o relatorio)\b)/.test(n);
 const named=namedLessons(n);
 const bare=/^(?:(?:e|era|quis dizer|estou falando (?:de|do)|eu quis dizer|seria|o|a|sobre)\s+)*(?:[a-z0-9]+(?:\s*[/-]\s*[a-z0-9]+)?|[08d]\s*[d0-8]|d\s+(?:zero|um|dois|tres|quatro|cinco|seis|sete|oito)|oito disciplinas|5\s+porques|causa raiz|acao corretiva)[?!. ]*$/.test(n);
 const guideFollow=prev?.kind==='lesson'&&/^e (?:o |a |os |as )?/.test(n)&&named.length;
 const od=/\bo[\s.-]*d\b/.test(n);
 const applied=/^(?:como (?:eu )?(?:usar?|aplic[oa]r?|preench(?:er|o))|(?:me )?d[eai] (?:um )?exemplo (?:de|do|da))\b/.test(n)&&named.length;
 if(!(asksDefinition||follow||guideFollow||applied||bare&&(od||named.length)))return null;
 if(/\b(?:qual a causa (?:do|desse)|analise (?:o|meu|nosso) (?:caso|projeto|relatorio)|o que (?:esta|foi) registrado|quem (?:lidera|e o lider)|o que (?:a equipe|o time) (?:disse|relatou)|resum[ae] (?:nossa|a) conversa)\b/.test(n))return null;
 if(od){
  const local=localOD(turns,q);
  if(local)return taughtResult('Nesta conversa, a equipe definiu OD como “'+local+'”. Esse é o significado que vou usar para este caso. Se você trouxer o trecho do documento, consigo explicar como ele se aplica ao processo.',['od']);
  if(/(?:diametro|desenho (?:tecnico|dimensional)|tubo|tubulacao|rolamento)/.test(n))return taughtResult('Em um desenho dimensional, OD pode indicar outside diameter, o diâmetro externo. Por exemplo, um tubo pode ter diâmetros interno e externo diferentes. Confira a legenda, a unidade e a tolerância indicadas no desenho antes de usar a cota.',['od']);
  return taughtResult('Você escreveu “OD”, com a letra O. No contexto deste painel há duas leituras possíveis.\n\n8D é o método das oito disciplinas. Por exemplo, para uma etiqueta trocada, a equipe contém o lote, testa como a troca aconteceu e verifica se a ação evita novas trocas.\n\nD0 (D zero) é a preparação antes de D1. Nesse mesmo exemplo, seria avaliar o risco e decidir se o próximo embarque deve ser suspenso enquanto se identifica o lote.\n\nVocê quis dizer o método 8D, a etapa D0 ou uma sigla usada na sua empresa?',['od'],['8d']);
 }
 let selected=named;
 if(prev?.ids?.includes('od')&&/^(?:(?:era|quis dizer) )?(?:o primeiro|o metodo|o relatorio|a primeira opcao|o segundo|a etapa|a segunda opcao)\b/.test(n)){
  selected=[lessonById(/segund|a etapa/.test(n)?'d0':'8d')];
 }
 if(!selected.length&&follow&&prev.ids?.length)selected=prev.ids.map(lessonById).filter(Boolean);
 if(!compare&&selected.length>1){
  const subject=selected.filter(l=>l.id!=='8d');
  selected=[subject[0]||selected[0]];
 }
 if(selected.length){
  const detail=/resum|uma frase|curt[oa]|simplifi/.test(n)?'short':'full';
  const first=selected[0],exampleFollow=follow&&/exemplo|na pratica|como aplic/.test(n)&&!named.length;
  let answer=lessonAnswer(selected.slice(0,4),detail);
  if(exampleFollow){
   const field=henrySituation(n)||henrySituation(p?.problem||'');
   const contextual=field&&lessonInProcess(first.id,field);
   if(contextual)answer='Exemplo aplicado a '+first.label+' em '+field.point+':\n\n'+contextual;
   else answer=first.example+'\n\nComo usar esse exemplo: '+first.use;
  }
  const context=henrySituation(n);if(!exampleFollow&&context&&selected.length===1){const ex=lessonInProcess(first.id,context);if(ex)answer=answer.replace(first.example,ex)}
  if(applied&&first.id==='plan'&&/contencao|\bd\s*3\b/.test(n))return null; // The operational 5W2H pilot has a dedicated worked response.
  if(!compare&&selected.length===1&&first.id==='8d'&&/\b(?:ppm|taxa)\b/.test(n))return null;
  return taughtResult(answer,selected.map(l=>l.id),selected.map(l=>l.ref));
 }
 if(follow&&prev.ids?.includes('od'))return taughtResult('Se você quis dizer 8D, um exemplo é investigar uma troca de etiquetas até validar a correção. Se quis dizer D0, o exemplo é suspender preventivamente o próximo embarque antes de conhecer todo o alcance. Qual desses sentidos você quer aprofundar?',['od'],['8d']);
 if(!asksDefinition)return null;
 const other=qualityGlossary.find(([pattern])=>pattern.test(n));
 const publicTopic=publicQualityTopics.find(([pattern])=>pattern.test(n));
 if(other||publicTopic||technicalAnswers.slice(0,-1).some(([r])=>r.test(n)))return null;
 const term=q.trim().replace(/^(?:.*?\b(?:o que (?:é|e|seria|significa)|quer dizer|conceito de|significado de|explique(?:-me)?|explica|defina|sobre)\s*)/i,'').replace(/^(?:o|a|um|uma)\s+/i,'').replace(/[?!., ]+$/,'').slice(0,90);
 return taughtResult('Ainda não tenho uma definição segura para “'+(term||clean.slice(0,75))+'”. Pode colar a frase em que a expressão aparece ou dizer de qual documento ela vem? Assim consigo identificar o sentido e explicar com um exemplo.',['unknown']);
}
