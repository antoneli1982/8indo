'use strict';
const reportChecks=[
 ['Quem executou, mediu e decidiu?','Identifique quem conhece o posto no turno afetado, o responsável pelo relatório e quem pode decidir sobre bloqueio e recursos. Para cada levantamento, combine responsável e entrega.'],
 ['O que distingue uma unidade afetada?','Especifique objeto, defeito, requisito, local da detecção e abrangência. Compare um lote afetado com um conforme. Conte unidades afetadas e avaliadas no mesmo período, com a mesma definição do defeito.'],
 ['Até onde vai o material suspeito?','Parta do último ponto comprovadamente conforme. Concilie estoque, produção, trânsito e cliente. Registre identificação, quantidades, destino, responsável, método de triagem e critério para retirar a contenção.'],
 ['O teste diferencia a hipótese das alternativas?','Descreva o mecanismo de ocorrência, o primeiro controle que poderia detectar o desvio e a condição do sistema que os permitiu. Declare qual resultado é esperado se a hipótese for verdadeira e o que a refutaria. Confronte isso com uma comparação controlada ou evidência histórica rastreável.'],
 ['A ação atua sobre a causa demonstrada?','Para cada causa verificada, compare alternativas, riscos introduzidos e viabilidade. Defina o critério antes do piloto, desafie o mecanismo e registre a observação. Teste também o controle de escape.'],
 ['O resultado se sustenta na rotina?','Identifique data e alcance da implantação. Compare o indicador em condições representativas com a linha de base. Registre exposição, período e critério. Documente a decisão sobre a contenção e o que fazer se o defeito voltar.'],
 ['Onde mais a mesma condição existe?','Percorra outras linhas, produtos, turnos e fornecedores expostos ao mesmo mecanismo. Registre onde a mudança se aplica e a justificativa das exceções. Vincule revisão do PFMEA, plano de controle ou instrução ao que mudou no posto.'],
 ['Quem decidiu encerrar e com qual evidência?','Vincule resultado sustentado, abrangência, pendências e aprovação ao problema original. Registre onde a lição pode ser reutilizada e quem contribuiu. Uma data de encerramento sozinha não demonstra eficácia.']
];
const technicalAnswers=[
 [/erro humano|desatencao|falta de atencao|culpa do operador|operador errou/, '“Erro humano” descreve uma ocorrência. Para avançar em D4, observe a tarefa, o padrão disponível e a condição que tornou o erro possível. Por exemplo, se a ordem anterior ficou na impressora, compare o histórico da fila de impressão, a ordem ativa e a etiqueta aplicada. Investigue em separado por que a conferência liberou a peça.'],
 [/treinamento|retreina|treinar|reciclagem/, 'Treinamento é uma ação candidata quando existe evidência de lacuna de competência ligada ao defeito. Confira se o padrão era correto, acessível e praticável no turno afetado. Depois observe a execução com o mesmo critério usado na investigação. Uma lista de presença comprova participação; a eficácia requer resultado no processo.'],
 [/rastreab|ultimo lote|estoque.*transito|ponto de corte/, 'Construa a linha do tempo a partir do último registro conforme e da mudança suspeita. Siga cada lote pelo posto, estoque, trânsito e cliente. Reconcilie o total suspeito com as quantidades localizadas e seus destinos. Se o limite for incerto, explicite o intervalo em aberto e quem irá verificá-lo.'],
 [/retir.*conten|liber.*(conten|lote)|suspend.*triagem/, 'Para retirar a contenção, confronte o critério registrado em D3 com a evidência de D6. A correção está implantada no alcance previsto? A verificação cobre as condições de risco? Há material suspeito sem destino definido? Registre quem autorizou, quando e qual será a reação a uma nova falha.'],
 [/zero defeit|nenhuma falha|sem recorrencia|zero ocorrencia|nenhum defeito/, 'Zero ocorrências precisa de exposição. Registre quantas oportunidades houve, por quanto tempo e em quais condições. Se o defeito original aparecia apenas na troca de turno, observar um turno sem troca pouco informa. Compare com a frequência anterior e com o critério combinado antes de declarar eficácia.'],
 [/amostr|tamanho da amostra|quant[oa]s (pecas|lotes|ciclos)/, 'Para definir a amostra, informe a frequência histórica, o risco de liberar uma falha e quais variantes precisam estar representadas. Registre unidade, turnos, lotes e critério de aceitação antes do teste. Um número fixo de peças para todo 8D pode deixar de fora justamente a condição que provoca o defeito.'],
 [/hipotese|refutar|comprov.*causa|provar.*causa|validar.*causa|confirmar.*causa|correlacao/, 'Formule uma previsão observável. Se X causa Y, em quais condições Y deve aparecer e onde deve estar ausente? Compare peças ou registros equivalentes, controle diferenças relevantes e procure contraexemplos. Se a previsão falhar, mantenha a hipótese em aberto. Registre teste, identificação das amostras, resultado e interpretação.'],
 [/sistemica|sistemico/, 'A causa sistêmica explica como o sistema de gestão permitiu que a condição persistisse. Exemplo: uma alteração de processo mudou a sequência de leitura e o fluxo de mudança deixou de exigir revisão do plano de controle. Verifique o histórico da alteração e o critério de aprovação. Em D7, avalie outros processos sujeitos à mesma lacuna.'],
 [/escape|nao deteccao|nao detect|nao foi detectad/, 'Mapeie o caminho entre geração e detecção real. Identifique o primeiro controle previsto que poderia ter detectado a falha. Verifique o que ele media, seus limites e a reação esperada. Teste com uma condição conhecida sob controle. Documente separadamente o mecanismo que produziu o defeito e o que permitiu a liberação.'],
 [/\bmsa\b|repetibilidade|reprodutibilidade|sistema de medicao/, 'Antes de atribuir a variação ao processo, avalie como a medição foi feita. Em medida contínua, verifique resolução, calibração, repetição e efeito do avaliador. Para inspeção visual, compare classificações independentes com referências conhecidas, incluindo peças próximas ao limite.'],
 [/\be.?nao.?e\b|kepner|tregoe/, 'Monte pares É / Não É por objeto, lugar, momento e extensão. Escolha comparações que também tiveram oportunidade de falhar. Se apenas o turno B apresenta a falha, levante as diferenças de material, método e condição entre os turnos. Use essas diferenças para gerar hipóteses testáveis.'],
 [/voltou a ocorrer|voltou a falhar|falha recorrente|houve recorrencia|nova ocorrencia|reabrir/, 'Compare a nova ocorrência com a definição de D2: mesmo defeito, mesma condição e mesmo mecanismo? Verifique se o lote passou antes ou depois da implantação e se o controle estava ativo. Reavalie a contenção e reabra a hipótese ou a implementação conforme o que as evidências mostrarem.'],
 [/piloto|efeito colateral|criterio de aceitacao/, 'Antes do piloto, registre qual causa a ação pretende controlar, o que pode dar errado e o critério mensurável de aceitação. Use condições representativas, inclusive uma situação que desafiava o controle antigo. Identifique configuração, lote, observador, resultado e eventuais efeitos em outros requisitos.'],
 [/disposicao|retrabalho|refugo/, 'Registre lote, quantidade, localização e destino de cada grupo de unidades suspeitas. Para retrabalho, defina a instrução aprovada e a reinspeção. A decisão sobre o material resolve o destino das peças; mantenha a investigação da causa no relatório.'],
 [/licao aprendida|horizontaliz|replic.*(linha|posto)|abrangencia sistemica/, 'Para transferir a lição, identifique qual condição tornou a falha possível. Procure essa condição em produtos e postos semelhantes. Liste os locais aplicáveis, os avaliados como diferentes, quem decidiu e qual revisão ou teste demonstra a implantação.'],
 [/anexo|foto|evidencia objetiva|rastrear evidencia/, 'Uma foto precisa de contexto: identifique item, lote, data, posto e o que se pretende demonstrar. Ligue cada conclusão ao registro correspondente. Para uma causa, acrescente condição de teste, resultado esperado e observado. Para eficácia, informe exposição e evolução do indicador.'],
 [/sintoma|modo de falha|efeito da falha/, 'Descreva separadamente o que foi observado e sua consequência. Exemplo: etiqueta de outra ordem é o modo de falha; expedição para o destino errado é um efeito possível. A origem da etiqueta incorreta continua como hipótese até a verificação em D4.'],
 [/relatorio|relato ao cliente/, 'Estruture o relatório para que outra pessoa consiga seguir a investigação: desvio e alcance, proteção do cliente, causa e escape verificados, ação ligada a cada causa, piloto, validação em produção e decisão final. Para cada conclusão, identifique o dado ou registro que a sustenta. Quando o teste estiver pendente, declare a hipótese, o responsável e a próxima entrega.']
];
function expertAnswer(q){
 if(/ppm|porcentagem|percentual|taxa/.test(q)){
  const m=q.match(/(?:^|[^\d.,])(\d+(?:\.\d{3})*)\s*(?:pecas?\s+|unidades?\s+)?(?:defeituosas?\s+|afetadas?\s+)?(?:em|de|entre)\s+(\d+(?:\.\d{3})*)(?![\d.,]\d)/);
  if(m){const a=Number(m[1].replaceAll('.','')),b=Number(m[2].replaceAll('.',''));
   if(!b||a>b)return 'Confira as contagens. Para a taxa de unidades defeituosas, o total avaliado precisa ser positivo e pelo menos igual à quantidade de unidades afetadas.';
   return a.toLocaleString('pt-BR')+' unidades afetadas em '+b.toLocaleString('pt-BR')+' avaliadas representam '+(100*a/b).toLocaleString('pt-BR',{maximumFractionDigits:5})+'% ou '+(1e6*a/b).toLocaleString('pt-BR',{maximumFractionDigits:2})+' PPM de unidades defeituosas.';
  }
 }
 const hit=technicalAnswers.find(([pattern])=>pattern.test(q));
 return hit?.[1]||'';
}
function reviewDiscipline(p,i){
 const step=p.steps[i],s=STAGES[i],values=step.values;
 const present=j=>String(values[j]||'').trim();
 const missing=s.fields.filter((_,j)=>!present(j));
 const findings=[];
 if(i===1&&present(3)&&!/[0-9]/.test(present(3)))findings.push('A extensão registrada como “'+present(3)+'” precisa de contagens ou de uma referência rastreável à medição.');
 if(i===2&&present(1)&&!present(0))findings.push('Há contenção descrita, mas o limite do material suspeito continua em aberto.');
 if(i===3&&/erro humano|desatencao|falta de atencao/.test(norm(present(0))))findings.push('A ocorrência foi atribuída ao operador. Falta demonstrar a condição de processo que permitiu o erro.');
 if(i===3&&present(0)&&!present(3))findings.push('A causa registrada como “'+present(0)+'” ainda está sem teste descrito no campo de verificação.');
 if(i===4&&present(0)&&!p.steps[3].values[3])findings.push('A ação foi definida, mas a verificação da causa em D4 está em aberto. Confira o vínculo antes de aprovar o piloto.');
 if(i===5&&present(0)&&!present(2))findings.push('Há implantação registrada. Falta informar quanto e por quanto tempo a equipe observou o processo.');
 if(i===7&&(!p.steps[5].values[1]||!p.steps[5].values[2]))findings.push('A validação em D6 está sem indicador ou sem amostra e período. Recupere esses registros antes da decisão final.');
 return ['D'+(i+1)+' · '+s.name,...findings,missing.length?'Campos em aberto: '+missing.join(', ')+'.':'Os campos têm conteúdo. Confira a rastreabilidade da evidência citada.',reportChecks[i][0]+' '+reportChecks[i][1]].join('\n');
}
