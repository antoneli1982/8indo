const henryTopics=[
 [/\b8d\b|oito disciplinas/, 'O 8D organiza uma investigação até a equipe demonstrar que a falha foi corrigida e que o aprendizado foi aplicado. D1 forma a equipe, D2 descreve o desvio, D3 contém o risco, D4 verifica causas, D5 escolhe e testa a correção, D6 valida em produção, D7 previne recorrência e D8 encerra e reconhece a equipe. Use D0 para planejar a resposta inicial quando necessário.'],
 [/\bd\s*0\b|emergencia/, 'Em D0, registre o sinal que disparou a investigação, o risco imediato, quem decide e o que precisa ser protegido agora. Exemplo: bloquear a expedição do lote suspeito até definir o alcance em D3.'],
 [/ishikawa|espinha de peixe|\b6m\b/, 'No Ishikawa, escreva o defeito observado na cabeça do diagrama e levante hipóteses por Método, Máquina, Material, Mão de obra, Medição e Meio ambiente. Para uma etiqueta trocada, uma hipótese de Método seria permitir duas ordens abertas no posto. Compare registros de ordens com e sem troca para testar essa hipótese.'],
 [/5\s*porqu|cinco porqu|5\s*why/, 'Nos 5 Porquês, comece pelo desvio observado e pergunte o que permitiu cada condição. Teste cada ligação. Exemplo: a etiqueta anterior saiu porque a fila de impressão reteve a ordem? Confira horário, ordem e etiqueta em uma ocorrência real. Abra outra cadeia para explicar por que o controle deixou a peça passar.'],
 [/5\s*w\s*2\s*h|plano de acao/, 'O 5W2H registra o que será feito, por quê, onde, quando, por quem, como e a que custo. Exemplo: bloquear a impressão quando a ordem lida divergir da ordem ativa. Atribua responsável, posto, prazo e custo. Combine também como a equipe demonstrará que o bloqueio funciona.'],
 [/pareto/, 'Ordene os tipos de falha por frequência ou impacto em uma janela definida. Informe a unidade e o período e analise primeiro a categoria relevante. Se uma categoria crítica tiver baixa frequência, avalie também a gravidade antes de priorizar.'],
 [/pfmea|\bfmea\b|plano de controle/, 'Em D7, confronte a causa confirmada com o PFMEA do processo. Revise o modo de falha, causa, controles de prevenção e detecção. Leve a mudança ao plano de controle, à instrução do posto e aos processos similares. Registre revisão, responsável e verificação no posto.'],
 [/poka.?yoke|a prova de erro/, 'Um poka-yoke previne uma condição incorreta ou a detecta antes da liberação. Para troca de etiquetas, um exemplo é comparar a leitura da ordem com a peça e bloquear divergências. Teste uma combinação correta e uma incorreta no piloto.'],
 [/ppm|taxa de defeit/, 'Para PPM de unidades defeituosas, divida as unidades defeituosas pelas unidades avaliadas e multiplique por 1.000.000. Exemplo: 3 peças defeituosas em 10.000 avaliadas correspondem a 300 PPM. Compare períodos com a mesma definição de falha e registre os volumes.'],
 [/ocorrencia|escape|deteccao/, 'A causa de ocorrência explica como o defeito foi produzido. A causa de escape explica por que ele passou pelo controle. Uma ordem antiga pode gerar uma etiqueta errada, enquanto uma conferência apenas da quantidade pode deixar a troca passar. Teste as duas hipóteses separadamente.'],
 [/contencao|corretiva permanente|correcao imediata/, 'A contenção protege quem recebe o produto enquanto a investigação continua. A correção da unidade trata o item afetado. A ação corretiva atua na causa para evitar repetição. Exemplo: segregar o lote, substituir a etiqueta errada e depois bloquear a impressão da ordem incorreta são três ações diferentes.'],
 [/validacao|eficacia|efetividade|amostra/, 'Defina antecipadamente indicador, critério de aceitação, condição de operação e período de acompanhamento. Registre numerador e denominador antes e depois. Dimensione a observação conforme frequência da falha, risco e exigência do cliente. Um turno sem ocorrência pode ser insuficiente para uma falha rara.'],
 [/prazo|24\s*h|48\s*h/, 'Consulte o prazo acordado com o cliente para contenção, resposta intermediária e relatório final. Registre responsáveis e datas no plano de ação. Se a validação exigir mais tempo, informe a contenção vigente, o teste em andamento e a próxima entrega.'],
 [/juncao|combinar ferramentas/, 'Em D4, registre as hipóteses no Ishikawa. Selecione uma hipótese em Junção e abra os 5 Porquês. Quando houver evidência da causa, leve a conclusão ao 5W2H em D5 para definir a ação permanente e o piloto.'],
 [/quando usar|quando aplicar|quando abrir/, 'Abra um 8D quando houver recorrência, impacto relevante, exigência do cliente ou quando a causa exigir investigação entre áreas. Para começar, registre o desvio mensurável e quem precisa ser protegido de imediato.']
];
function namedStages(q){
 const aliases=[/formacao da equipe/,/descricao do problema/,/contencao imediata/,/causa raiz/,/escolha da acao/,/implementacao e validacao/,/prevencao de recorrencia/,/encerramento/];
 const ids=Array.from(q.matchAll(/\bd\s*([1-8])\b/g),m=>Number(m[1])-1);
 return [...new Set(ids.length?ids:aliases.flatMap((re,i)=>re.test(q)?[i]:[]))];
}
function methodAnswer(query,last=''){
 let q=norm(query);
 if(last&&!namedStages(q).length&&!henryTopics.slice(1).some(([re])=>re.test(q))&&/^(e |pode |me )?(um exemplo|exemplifique|de um exemplo|mais detalhes|explique melhor|como assim|como aplico)/.test(q))q+=' '+norm(last);
 const ids=namedStages(q);
 const explicit=Array.from(q.matchAll(/\bd\s*([0-8])\b/g),m=>+m[1]);
 const compare=/diferen|compar|versus|\bvs\b/.test(q);
 if(compare&&explicit.includes(5)&&explicit.includes(6))return 'Em D5, a equipe verifica no piloto se a ação escolhida consegue eliminar a causa. Em D6, implanta a ação e valida se o efeito se mantém na produção. Exemplo: desafiar um bloqueio com uma etiqueta errada pertence ao piloto; acompanhar a taxa de trocas nos turnos após a implantação pertence à validação.';
 const advanced=expertAnswer(q);
 if(advanced&&(!/relatorio/.test(q)||!ids.length||technicalAnswers.slice(0,-1).some(([r])=>r.test(q))))return advanced;
 const tool=henryTopics.slice(1).filter(([re])=>re.test(q)&&!/quando usar|quando aplicar|quando abrir/.test(re.source));
 if(tool.length&&!(explicit.length>1&&compare))return tool.slice(0,compare?2:1).map(([,answer])=>answer).join('\n\n');
 const examples=['Inclua quem imprime a etiqueta e quem confere a expedição.','Na expedição, 3 de 100 caixas do turno B tinham etiqueta de outra ordem.','Bloqueie os lotes suspeitos e confira as caixas já separadas.','Verifique se a fila reteve a etiqueta anterior e por que o controle deixou a caixa passar.','Em um piloto, desafie o bloqueio com ordens iguais e diferentes.','Compare a taxa de trocas nos turnos expostos após implantar o bloqueio.','Revise a instrução e avalie outros postos que compartilham a fila.','Registre a eficácia observada e reconheça quem contribuiu.'];
 if(ids.length)return ids.map(i=>{const s=STAGES[i];return 'D'+(i+1)+' · '+s.name+'. '+s.objective+' '+s.tips.join(' ')+' Registre: '+s.fields.join(', ')+'.'+(/exemplo|na pratica|como aplic/.test(q)?' Exemplo: '+examples[i]:'')}).join('\n\n');
 const hits=henryTopics.slice(1).filter(([re])=>re.test(q));
 if(hits.length)return hits.slice(0,3).map(([,answer])=>answer).join('\n\n');
 if(henryTopics[0][0].test(q)&&/o que|o q |significa|disciplinas|etapas|resum|metodo|^8d\??$/.test(q))return henryTopics[0][1];
 return '';
}
function henryNeed(p,i){
 const d=p.steps[i];if(d.done)return '';
 const vs=d.values;
 if(i===3&&/desatencao|erro humano|falta de atencao/.test(norm(vs[0])))return 'Você registrou “'+vs[0]+'”. Que condição do processo permitiu o erro e qual teste consegue reproduzi-lo?';
 if(i===1&&vs[3]&&!/\d/.test(vs[3]))return 'Qual foi a quantidade afetada e quantas unidades foram avaliadas? Sem esses dois números, a extensão do problema fica em aberto.';
 if(i===3&&vs[0]&&!vs[3])return 'Que teste poderia refutar a causa registrada como “'+vs[0]+'”? O que ocorreu quando a condição mudou?';
 if(i===5&&vs[0]&&!vs[1])return 'A ação já foi registrada. Qual indicador, com a mesma unidade, mostra o resultado antes e depois?';
 if(Object.values(vs).some(Boolean)||p.ford){const n=STAGES[i].fields.findIndex((_,j)=>!String(vs[j]||'').trim());if(n>=0)return 'Falta registrar “'+STAGES[i].fields[n]+'”. '+workQuestion(p,i)}
 return '';
}
function henryIntervention(p,i){
 const question=henryNeed(p,i);if(!question)return '';
 return '<section class="fordcard stack"><div class="row"><img class="avatar" src="henry-blink.svg" alt=""><b>Henry 8D · D'+(i+1)+'</b></div><p>'+esc(question)+'</p>'+btn('Investigar com Henry','henryReview','chat')+'</section>';
}
let generalChat=[];
function generalHenry(){
 return heading('Pergunte ao Henry 8D','Consulte o método, compare disciplinas e veja como aplicar ferramentas.')+'<section class="card pad stack"><div class="row"><img class="avatar" src="henry-blink.svg" alt=""><h2>Conversa sobre 8D</h2></div><form class="stack" data-form="henryGeneral">'+areaField('Sua pergunta','question','',true)+'<button class="btn primary">Perguntar</button></form><div aria-live="polite">'+generalChat.filter(c=>c.company===tenant?.id).slice(-8).reverse().map(c=>'<article class="chatentry"><h4>'+esc(c.q)+'</h4><p class="preserve">'+esc(c.text)+'</p></article>').join('')+'</div></section>';
}
async function answerGeneral(q){
 const last=generalChat.filter(c=>c.company===tenant?.id).at(-1);
 const base=methodAnswer(q,last?.q);
 const result={text:base,refs:[]};
 if(!base&&/\b(casos?|pesquis\w*)\b/i.test(norm(q)))result.refs=similar(q,'',2);
 const answer=base?null:await localAnalysis(null,0,q,result);
 const examples=result.refs.map(c=>'Caso da base: '+c.problem+' Hipótese registrada: '+c.cause+' Ação do caso: '+c.action);
 generalChat.push({company:tenant?.id,q,text:answer||base||examples.join('\n\n')||'Preciso de mais detalhes para responder com a base disponível. Qual é o desvio, a disciplina ou a ferramenta que você quer investigar?'});
 render();
}

function reviewObservation(i,reply){
 const observed=norm(reply);
 if(i===1){
  const m=observed.match(/(\d+)\s*(?:pecas? |unidades? )?(?:afetadas? )?(?:em|de um total de|de|entre)\s*(\d+)/);
  if(m){const a=Number(m[1]),b=Number(m[2]);if(b>0&&a<=b)return 'Pelos números informados, '+a+' de '+b+' unidades foram afetadas ('+(a*100/b).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%). Registre lote, período e origem da contagem. Em qual turno ou operação as ocorrências se concentram?'}
 }
 if(i===3&&/treina|atencao|operador/.test(observed))return 'Compare uma execução conforme com a ocorrência no mesmo posto. Qual diferença observável explica o desvio? Verifique também se o controle detectaria o erro com um operador experiente.';
 if(i===2&&/separ|segreg|bloque|triagem/.test(observed))return 'A equipe relatou uma contenção. Confira os lotes antes e depois do bloqueio, inclusive no estoque e em trânsito. Quanto foi inspecionado e qual evidência demonstra que o material suspeito ficou retido?';
 return STAGES[i].tips[1]+' Vincule ao relato o lote, o período e a evidência observada.';
}