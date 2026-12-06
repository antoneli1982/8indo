'use strict';

// Each illustration is explicitly hypothetical. Test conditions are shared with the example project builder.
const henrySituations = [
 {key:'label',match:/etiquet|rotulo|reimpress|impressora|codigo de barras/,title:'Etiqueta de outra ordem na expedição',area:'Expedição',unit:'caixas',point:'posto de etiquetagem',defect:'a etiqueta indicava outra ordem',requirement:'A ordem impressa deve coincidir com a ordem vinculada à caixa.',
  first:'A fila de reimpressão conservou a ordem anterior.',other:'A etiqueta foi impressa corretamente e trocada durante a aplicação.',
  check:'Cruze o identificador da caixa com a ordem ativa, o log de impressão e a leitura do embarque. Use o mesmo horário e uma caixa conforme da mesma troca de ordem.',
  prediction:'Se o log já contiver a ordem incorreta, investigue a fila. Se o log estiver correto e a etiqueta física for de outra ordem, siga a etiqueta da impressão à aplicação.',
  escape:'A conferência lia o código do item, mas não comparava a ordem da caixa.',action:'Vincular a reimpressão à ordem ativa e bloquear a expedição quando a ordem lida divergir.',question:'O que consta no log de impressão da mesma caixa que apresentou a divergência?',
  why:['A caixa recebeu uma etiqueta de outra ordem.','A reimpressão recuperou a última ordem da fila.','A troca de ordem preservava o trabalho anterior.','A rotina de troca não invalidava trabalhos pendentes.','O requisito de reimpressão foi definido sem prever a troca de ordem.']},
 {key:'damage',match:/arqueamento|cantoneira|embalagen?s? (?:avariad|rasgad|amassad|trincad)|caixas? (?:rasgad|amassad)|avaria (?:de|em) embalag/,title:'Avaria em embalagens após movimentação',area:'Movimentação de materiais',unit:'embalagens',point:'transferência entre recebimento e estoque',defect:'havia dano na borda da embalagem',requirement:'A embalagem deve chegar com as bordas íntegras e o conteúdo protegido.',
  first:'A embalagem ficou sem apoio na transferência e a borda recebeu a carga.',other:'O dano já estava presente na chegada e só foi percebido depois.',
  check:'Fotografe a mesma embalagem no recebimento, antes da transferência e após a movimentação. Compare-a com uma conforme do mesmo lote e confira a posição do apoio.',
  prediction:'Se a borda entrar íntegra e sair danificada apenas com o apoio deslocado, investigue a transferência. Se já chegar marcada, amplie a verificação para a origem.',
  escape:'A inspeção de saída conferia o conteúdo e deixava a borda sem observação.',action:'Padronizar a posição do apoio e conferir a borda na entrega entre os postos.',question:'Qual é o primeiro ponto em que há um registro da mesma embalagem já danificada?',
  why:['A borda recebeu a carga durante a transferência.','A embalagem estava parcialmente fora do apoio.','Não havia referência de posicionamento na mesa.','A instrução previa o sentido de transporte, mas omitia o apoio.','A revisão do método não avaliou a condição de transferência.']},
 {key:'delay',match:/atras|prazo de entrega|entrega fora|pontualidade/,title:'Pedidos entregues fora do prazo',area:'Planejamento logístico',unit:'pedidos',point:'passagem do planejamento para o embarque',defect:'a entrega ultrapassou o horário combinado',requirement:'Cada pedido deve chegar até o horário prometido ao cliente.',
  first:'Pedidos liberados depois do corte ficaram sem reprogramação de embarque.',other:'O pedido saiu no horário e perdeu o prazo durante o transporte.',
  check:'Alinhe horário prometido, liberação, separação, embarque e entrega de um pedido atrasado e de um pontual da mesma rota.',
  prediction:'Se o atraso já existir na liberação, verifique o corte. Se a saída for pontual e a diferença surgir em trânsito, verifique o transporte.',
  escape:'O painel acompanhava somente pedidos já embarcados.',action:'Sinalizar pedidos que cruzarem o corte e atribuir a reprogramação antes de encerrar a janela.',question:'Em qual desses registros aparece a primeira diferença entre o pedido atrasado e o pontual?',
  why:['O pedido perdeu a janela de embarque.','Foi liberado após o corte e permaneceu na fila antiga.','A fila não solicitava reprogramação.','A regra verificava a data, mas não o horário de corte.','O requisito de planejamento omitiu pedidos liberados no limite da janela.']},
 {key:'stock',match:/inventario|estoque|picking|separacao|saldo|material falt|peca (?:falt|trocad)|itens? trocad/,title:'Divergência entre saldo físico e sistêmico',area:'Armazenagem',unit:'posições',point:'baixa de material no picking',defect:'o saldo contado diferia do saldo registrado',requirement:'Quantidade física, endereço e unidade de medida devem coincidir com o lançamento.',
  first:'O material foi retirado e a baixa ficou pendente no sistema.',other:'A baixa ocorreu, porém em outro endereço ou unidade de medida.',
  check:'Para uma posição divergente, reconcilie saldo inicial, entradas, retiradas e saldo físico. Confira unidade, endereço, transação e horário no histórico.',
  prediction:'Uma retirada sem lançamento sustenta a primeira hipótese. Uma transação com outro endereço ou unidade direciona o teste para a segunda.',
  escape:'A conferência encerrava a ordem sem conciliar a movimentação.',action:'Vincular a baixa ao endereço lido e sinalizar divergência antes de encerrar a ordem.',question:'A retirada tem uma transação com o mesmo item, endereço e unidade de medida?',
  why:['O saldo registrado permaneceu maior que o físico.','Houve retirada sem a baixa correspondente.','O terminal manteve a transação pendente.','O encerramento não exigia a confirmação do lançamento.','O fluxo de exceções não previa conciliação de pendências.']},
 {key:'torque',match:/torque|aperto|parafusadeira/,title:'Torque de montagem fora da especificação',area:'Montagem',unit:'conjuntos',point:'posto de aperto',defect:'o torque medido ficou abaixo do limite especificado',requirement:'O torque deve atender à faixa da especificação vigente para a variante.',
  first:'Na troca de variante, permaneceu ativo o programa de aperto anterior.',other:'O programa estava correto, mas a medição ou a condição do conjunto alterou o resultado.',
  check:'Vincule programa, variante e curva de aperto ao mesmo conjunto. Compare com uma montagem conforme e verifique o sistema de medição.',
  prediction:'Se o desvio acompanhar o programa em um teste controlado, investigue a seleção. Se persistir com programa correto, examine medição e conjunto.',
  escape:'O controle registrava ciclo terminado sem confrontar programa e variante.',action:'Vincular o programa à variante e reter o conjunto quando a curva sair do critério.',question:'Qual programa ficou registrado para a variante do primeiro conjunto afetado?',
  why:['O conjunto recebeu aperto insuficiente.','Foi executado o programa da variante anterior.','A seleção dependia da escolha manual após a troca.','O posto aceitava programa incompatível com a variante.','O requisito da troca não incluía validação entre produto e programa.']},
 {key:'reader',match:/leitor|scanner|leitura|bip|apitou/,title:'Leitura sem confirmação no sistema',area:'Controle de processo',unit:'unidades',point:'posto de leitura',defect:'a unidade avançou sem uma leitura confirmada',requirement:'A liberação deve estar vinculada à confirmação da transação.',
  first:'O leitor emitiu o sinal sonoro antes de a transação ser confirmada.',other:'A leitura foi registrada sob outro identificador ou horário.',
  check:'Em um ensaio controlado, registre identificador, horário do sinal, transação confirmada e decisão de liberação para a mesma unidade.',
  prediction:'Se houver sinal sem confirmação e com liberação, teste o intertravamento. Se a transação existir sob outra chave, investigue o vínculo dos dados.',
  escape:'A liberação usava o sinal de leitura sem aguardar a confirmação.',action:'Condicionar a liberação ao retorno confirmado e tratar leituras pendentes.',question:'Para a mesma unidade, o histórico mostra confirmação do sistema ou apenas o sinal do leitor?',
  why:['A unidade avançou sem registro confirmado.','A passagem foi liberada após o sinal local.','O posto não aguardava o retorno do sistema.','A lógica de liberação não distinguia leitura de confirmação.','O requisito de integração omitia o tratamento de transação pendente.']},
 {match:/arqueamento|arquea|(?:pallet|palete|embalagen?s?).{0,35}(?:froux|folg|solt)|fixacao em cruz|fixacao dupla/,"key":"strapping","title":"Falhas no arqueamento de embalagens vazias","area":"Logística de embalagens vazias","unit":"pallets","point":"posto de arqueamento e liberação","defect":"partes do pallet ficaram com embalagens frouxas, com risco de queda no transporte","requirement":"Todas as embalagens devem permanecer estáveis, conforme padrão de fixação aprovado, sem folgas ou danos","first":"O padrão de fixação em cruz não restringia adequadamente todas as pilhas de embalagens.","other":"A tensão da fita ou a condição do pallet também pode contribuir para a folga.","check":"Em área isolada e com autorização de segurança, comparar fixação em cruz e fixação dupla com cantoneiras, mantendo carga, fita e condições equivalentes. Medir folgas e tensão conforme especificação e registrar fotos antes e depois de ensaio controlado.","prediction":"Se a folga ocorrer apenas com a fixação em cruz, a hipótese do método ganha força. Se persistir, investigar tensão, fita e geometria.","escape":"A conferência visual verificava a presença da fita, mas não a estabilidade de todas as pilhas.","action":"Validar fixação dupla com cantoneiras adequadas, tensão conforme especificação e conferência de todas as pilhas antes da liberação.","question":"A folga já aparece no posto de arqueamento ou somente após a movimentação?","why":["As embalagens ficaram frouxas.","A fita em cruz não restringia todas as pilhas.","O posicionamento da fita deixava regiões sem fixação suficiente.","O padrão não diferenciava as configurações de carga.","A validação do padrão não incluía estabilidade de todas as pilhas."]}
];
function henrySituation(value){
 const n=norm(value);
 // The reported failure takes precedence over an incidental product or department.
 const strap=henrySituations.find(s=>s.key==='strapping');if(strap.match.test(n))return strap;
 const goals=[
  ['delay',/\b(?:atraso (?:de|na|no|em|da)|(?:entrega|pedido|embarque|despacho)s? (?:esta(?:o)? )?(?:atrasad|fora (?:do|de) prazo)|perd\w* (?:a janela|o prazo))/],
  ['torque',/torque|aperto.{0,25}(?:baixo|alto|especificad|insuficiente)|parafusadeira/],
  ['stock',/(?:diverg|diferenc|erro|falta|excesso|incorret).{0,28}(?:saldo|quantidade|inventario|contagem)|(?:saldo|inventario|quantidade).{0,20}(?:diverg|fisic|incorret|errad)/],
  ['damage',/(?:caixa|embalag|contentor|palete|pallet|cantoneira).{0,24}(?:avari|trinc|rasg|amass|danific|quebr)|(?:avaria|rasgo|amassado|dano|trinca|quebra).{0,22}(?:caixa|embalag|contentor|palete|pallet|cantoneira)/],
  ['label',/(?:etiquet|rotulo|rotulagem).{0,32}(?:troc|diverg|de outr[ao]|incorret|errad|mistur)|(?:troca|erro|mistura).{0,19}(?:etiquet|rotulo)|reimpressao/],
  ['reader',/leitor.{0,28}(?:apitou|sem|nao|travou|falhou)|sem (?:registro de )?leitura|leitura.{0,20}(?:nao (?:registr|confirm)|sem confirm)/]
 ];
 const target=goals.find(([,re])=>re.test(n));
 return target?henrySituations.find(p=>p.key===target[0]):henrySituations.find(p=>p.match.test(n));
}

function relatedHenryCase(topic){
 const keywords=terms(topic);
 if(keywords.length<2)return null;
 const cases=similar(topic,'',6);
 for(const c of cases){
  const titleWords=terms(c.problem);
  const shared=keywords.filter(w=>titleWords.includes(w));
  if(shared.length>=2&&shared.length>=Math.min(4,Math.ceil(keywords.length*.4)))return c;
 }
 return null;
}
