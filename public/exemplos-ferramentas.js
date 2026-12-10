'use strict';

// Read-only teaching examples. Never inserted into a real project's records.
const TOOL_EXAMPLES={
 fish:{when:'Use para levantar explicações possíveis antes de escolher o que testar.',how:'Escreva o problema como efeito e distribua as hipóteses por família. Cada hipótese precisa indicar algo que possa ser observado ou medido.',fields:[
 ['Efeito investigado','Embalagens vazias ficam frouxas no pallet após a movimentação.'],
 ['Método','Hipótese: a posição das fitas permite que algumas embalagens se desloquem.'],
 ['Máquina','Hipótese: o tensionador aplica força diferente entre ciclos.'],
 ['Material','Hipótese: a fita ou a união perde tensão após o assentamento da carga.'],
 ['Mão de obra','Hipótese: os turnos executam sequências diferentes porque a orientação não está clara.'],
 ['Medição','Hipótese: a verificação antes da saída não identifica a folga em parte do pallet.'],
 ['Meio ambiente','Hipótese: as condições do percurso contribuem para o deslocamento da carga.']
 ],next:'Escolha uma hipótese e compare pallets com e sem o desvio nas mesmas condições. O desenho organiza possibilidades; não confirma a causa.'},
 why:{when:'Use para aprofundar uma hipótese escolhida no Ishikawa.',how:'Cada resposta deve explicar a anterior. Esta cadeia é uma hipótese didática, ainda em análise. Não é obrigatório chegar exatamente a cinco perguntas.',fields:[
 ['Trilha de investigação','Ocorrência'],
 ['Por quê 1: por que algumas embalagens ficaram frouxas?','Hipótese: elas se acomodaram durante a movimentação, criando folga na fixação.'],
 ['Por quê 2: por que a acomodação criou folga?','Hipótese: a disposição das embalagens permitia deslocamento dentro do conjunto.'],
 ['Por quê 3: por que a disposição permitia deslocamento?','Hipótese: a configuração usada não foi validada para esse modelo de embalagem.'],
 ['Por quê 4: por que a configuração não foi validada?','Hipótese: a mudança de embalagem foi tratada sem um teste de fixação e movimentação.'],
 ['Por quê 5: por que esse teste não foi previsto?','Hipótese: o procedimento de mudança não definia responsável e critérios para essa validação.'],
 ['Conclusão da cadeia','Possível lacuna na validação da configuração de carga. Ainda precisa de evidência.'],
 ['Teste e evidência a buscar','Comparar a condição antes e depois de um percurso controlado e seguro; medir a folga pelo método aprovado e consultar os registros de mudança. Se o deslocamento não aparecer ou a validação existir, revisar a hipótese.'],
 ['Resultado da verificação','Em análise. Nenhum ensaio real foi realizado neste exemplo.']
 ],next:'Investigue também o escape: por que a verificação antes do transporte não identificou o desvio? Só marque “Verificada” após registrar evidências que sustentem a conclusão.'},
 plan:{when:'Use para transformar uma decisão em uma ação com responsável e forma de acompanhamento.',how:'Este exemplo organiza um teste em D5. Ajuste prazo, responsável e custo à operação antes de registrar uma ação real.',fields:[
 ['O quê','Testar uma configuração de fixação para reduzir a folga das embalagens.'],
 ['Por quê','Avaliar se a configuração atua no mecanismo de deslocamento investigado.'],
 ['Onde','Área controlada de preparação e movimentação de embalagens vazias.'],
 ['Quando','10/12/2026, data fictícia para demonstrar o preenchimento.'],
 ['Quem','Ana, responsável fictícia de Engenharia de Processos, com apoio da Qualidade.'],
 ['Como','Comparar a configuração atual com a proposta, mantendo embalagem, carga e percurso equivalentes. Definir critérios de estabilidade e integridade antes do teste e registrar os resultados.'],
 ['Quanto custa','R$ 300,00 estimados e fictícios para materiais e horas de teste. Não é orçamento aprovado.'],
 ['Situação','Planejada. A proposta ainda não foi validada.']
 ],next:'Registre o resultado do piloto em D5. Se aprovado, acompanhe a eficácia em produção em D6 antes de decidir sobre a retirada da contenção.'},
 isnot:{when:'Use para localizar diferenças entre situações afetadas e situações comparáveis que ficaram preservadas.',how:'Compare a mesma unidade, o mesmo período e condições com oportunidade semelhante de apresentar o defeito. Os registros abaixo são simulados.',fields:[
 ['Objeto','É: pallet com embalagem modelo A apresenta folga. Não é: pallet do modelo B permanece firme no mesmo percurso. Diferença a investigar: geometria e acomodação das embalagens.'],
 ['Local','É: folga identificada na chegada à doca. Não é: folga não identificada na saída do posto pelo mesmo método de verificação. Diferença a investigar: trecho entre o posto e a doca.'],
 ['Tempo','É: desvio observado após a mudança da configuração de empilhamento. Não é: desvio não observado nos registros comparáveis da configuração anterior. Diferença a investigar: o que mudou na disposição.'],
 ['Extensão','É: 4 dos 20 pallets simulados apresentam folga. Não é: 16 pallets do mesmo grupo não apresentam folga. Diferença a investigar: posição das fitas, acomodação e sequência de preparação.']
 ],next:'Uma diferença orienta a investigação; não prova a causa. Verifique se os grupos foram inspecionados da mesma forma antes de compará-los.'},
 check:{when:'Use para registrar o que foi conferido, o resultado e onde está a evidência.',how:'Defina o critério antes de inspecionar. O exemplo mostra como registrar resultados simulados; não autoriza liberar uma carga.',fields:[
 ['Identificação do pallet','Conforme, no exemplo. Evidência simulada: registro EX-001 identifica embalagem, turno e responsável.'],
 ['Posição das fitas conforme o padrão aprovado','Conforme, no exemplo. Evidência simulada: foto EX-01 permite comparar as posições com a instrução usada no teste.'],
 ['Folga após movimentação','Não conforme, no exemplo. Evidência simulada: registro EX-02 mostra deslocamento de embalagens na camada superior pelo método de avaliação definido.'],
 ['Integridade da fita e da união','Pendente. Falta registrar a inspeção; não presumir que está conforme.'],
 ['Decisão de liberação','Pendente. Manter o pallet retido no cenário do exemplo até avaliação e correção por responsável autorizado.']
 ],next:'Em uma ocorrência real, registre a identificação, o horário e a evidência rastreável. “Pendente” indica verificação incompleta; não equivale a “Conforme”.'}
};
function toolExample(type){
 const example=TOOL_EXAMPLES[type];if(!example)return '';
 const values=Object.fromEntries(example.fields);
 const fields=type==='plan'?planMatrix([{vals:PLAN_KEYS.map(k=>values[k]),status:values['Situação']}], 'Exemplo didático', false, false):
    example.fields.map(([label,value])=>`<div class="breakword"><b>${esc(label)}</b><p>${esc(value)}</p></div>`).join('');
 return `<details class="research tool-detail" data-tool-example="${attr(type)}"><summary>Ver exemplo preenchido · ${esc(TOOL[type].name)}</summary><div class="stack"><p><b>Exemplo didático: arqueamento de embalagens vazias.</b> Dados, nomes, valores e resultados são fictícios. Consulte para aprender a preencher; os registros do seu projeto permanecem separados.</p><p><b>Quando usar:</b> ${esc(example.when)}</p><p>${esc(example.how)}</p>${fields}<p class="tip">${esc(example.next)}</p></div></details>`;
}
