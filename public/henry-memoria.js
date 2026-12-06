'use strict';

// Curated, versioned retrieval memory. Original summaries, not copies of articles.
// This does not train weights or turn team statements into verified public knowledge.
const henryMemoryVersion='2026-12-06.1';
const henryMemorySources=[
 {key:'lei-whys',title:'Lean Enterprise Institute · 5 Whys',url:'https://www.lean.org/lexicon-terms/5-whys/',match:/5 porques|cinco porques/,term:'Cinco porquês'},
 {key:'lei-facts',title:'Lean Enterprise Institute · Problem Solving',url:'https://www.lean.org/lexicon-terms/problem-solving/',match:/evidencia|hipotese|gemba|fatos/,term:'Resolução de problemas baseada em fatos'},
 {key:'asq-whys',title:'ASQ · Five Whys and Five Hows',url:'https://asq.org/quality-resources/five-whys',match:/5 porques|cinco porques|cinco comos/,term:'Cinco porquês e cinco comos'}
];
const henryMemory=[
 {id:'method',source:'8d',tags:['8d','oito disciplinas','d0','relatorio'],summary:'O 8D organiza a equipe, a descrição mensurável, a contenção, a investigação e verificação das causas, a escolha e validação da correção, sua implantação, a prevenção e o encerramento. D0 é a preparação usada por algumas organizações. A investigação inclui por que o defeito surgiu e por que passou pelos controles.',example:'Exemplo didático: para embalagens frouxas, conter os pallets suspeitos e investigar a fixação e a inspeção antes de definir a mudança.'},
 {id:'containment',source:'8d',tags:['contencao','acao corretiva','d3','d5','d6'],summary:'A contenção protege temporariamente o cliente. A ação permanente precisa atuar na causa verificada, ser testada e ter sua eficácia acompanhada após a implantação.',example:'Exemplo didático: reter um pallet suspeito é contenção. Uma alteração no método de fixação só pode ser adotada como solução depois de testes que sustentem essa decisão.'},
 {id:'whys-limit',source:'lei-whys',tags:['5 porques','cinco porques','parar','exatamente cinco','obrigatorio','quantos porques'],summary:'Não é obrigatório chegar exatamente a cinco perguntas. Continue enquanto houver uma ligação causal sem explicação verificável. Pare quando a cadeia estiver sustentada e houver uma causa sobre a qual seja possível agir. Preencher cinco linhas não comprova a causa.',example:'Exemplo didático: se a fita afrouxou, verifique quando a folga apareceu antes de atribuir o problema à regulagem. Se a medição contrariar a hipótese, revise a cadeia.'},
 {id:'whys-hows',source:'asq-whys',tags:['cinco comos','5 comos','cinco porques','5 porques'],summary:'Os porquês aprofundam a investigação do problema. Os comos detalham a execução de uma solução. Eles podem apoiar discussões de causa e de ação, mas respondem a perguntas diferentes.',example:'Exemplo didático: “Por que a caixa se deslocou?” investiga a falha; “Como vamos verificar a fixação antes da saída?” detalha uma ação.'},
 {id:'fish-proof',source:'fish',tags:['ishikawa','6m','espinha de peixe','brainstorming','comprova','prova'],summary:'O Ishikawa organiza possíveis causas por categorias. Primeiro descreva o efeito, depois reúna quem conhece a operação para levantar explicações. As categorias podem ser adaptadas ao trabalho. O diagrama organiza hipóteses; a confirmação depende da investigação.',example:'Exemplo didático: separar hipóteses sobre fita, equipamento, sequência e inspeção facilita escolher o que observar no arqueamento. A presença de uma hipótese no desenho não a torna verdadeira.'},
 {id:'facts',source:'lei-facts',tags:['evidencia','hipotese','causa raiz','gemba','fatos','comprovar','certeza','suposicao'],summary:'A descrição do problema e a explicação da causa precisam de fatos verificáveis. Observe o trabalho e confronte a hipótese com registros. Implantar uma ação inicia uma verificação: acompanhe se o resultado esperado ocorreu.',example:'Exemplo didático: “A fita estava frouxa na doca” é um relato a verificar. “O tensionador estava desregulado” é uma hipótese até haver medição e teste que a sustentem.'},
 {id:'capability',source:'capability',tags:['cp','cpk','capabilidade','estabilidade','especificacao'],summary:'Cp compara a faixa de especificação com a dispersão do processo. Cpk também considera a posição da média. A interpretação exige avaliar estabilidade, independência e adequação da distribuição dos dados. Medições dentro da tolerância, isoladamente, não demonstram capacidade.',example:'Exemplo didático: medidas próximas do limite superior podem produzir Cpk menor que Cp, mesmo quando a dispersão é pequena.'}
].map(card=>({...card,reviewed:'2026-12-06',version:henryMemoryVersion}));

const henrySpelling={oq:'o que',oque:'o que',pq:'por que',vc:'voce',vcs:'voces',eh:'e',tbm:'tambem',pra:'para',pro:'para o',naum:'nao',ñ:'nao',ishicawa:'ishikawa',ishikaua:'ishikawa',isikawa:'ishikawa',ishikava:'ishikawa',isquikawa:'ishikawa',contensao:'contencao',contençao:'contencao',eficassia:'eficacia',eficaciaa:'eficacia',arkueamento:'arqueamento',arquiamento:'arqueamento',pallets:'paletes',pallet:'palete',palet:'palete',froucha:'frouxa',frouchas:'frouxas',froxas:'frouxas',analize:'analise',esplica:'explica',esplique:'explique',porques:'porques'};
const henryVocabulary=['ishikawa','arqueamento','embalagem','embalagens','contencao','corretiva','hipotese','evidencia','eficacia','rastreabilidade','capabilidade','conformidade','explicacao','investigar','investigacao','problema','relatorio','exemplo'];
function henryEditDistance(a,b){
 let prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;
 }
 return prev[b.length];
}
function henryInterpret(value){
 const original=String(value||'');
 const changes=[];
 // Only known technical vocabulary. Preserve numbers, identifiers, negatives and unknown acronyms.
 const text=original.replace(/[\p{L}\p{N}_]+/gu,(token,offset)=>{
  const word=norm(token);
  if(/[\d_]/.test(token)||/[.\/@-]/.test(original[offset-1]||'')||/[.\/@-]/.test(original[offset+token.length]||'')&&original[offset+token.length+1]&&/\w/.test(original[offset+token.length+1]))return token;
  let replacement=henrySpelling[word];
  if(!replacement&&word.length>=7&&!henryVocabulary.includes(word)&&token!==token.toUpperCase()){
   const candidates=henryVocabulary.map(w=>({w,d:henryEditDistance(word,w)})).filter(x=>x.d<=(word.length>=10?2:1)).sort((a,b)=>a.d-b.d);
   if(candidates.length&&(!candidates[1]||candidates[0].d<candidates[1].d))replacement=candidates[0].w;
  }
  if(replacement&&replacement!==word){changes.push({from:token,to:replacement});return replacement}return token;
 });
 return {original,text,changes};
}
function henryRecall(q,turns=[]){
 const cx=henryQuestionContext(q,turns),query=norm(cx.lookup);
 return henryMemory.map(card=>({card,score:card.tags.reduce((sum,tag)=>sum+(new RegExp('(^|[^a-z0-9])'+tag+'($|[^a-z0-9])').test(query)?tag.includes(' ')?3:2:0),0)}))
  .filter(x=>x.score>=2).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.card);
}
function henryMemoryAnswer(q,cards){
 const n=lessonText(q);
 let id='';
 if(/(?:precis|obrigat|exatamente|sempre|parar|quantos)/.test(n)&&/porques/.test(n))id='whys-limit';
 if(/(?:comprov|prova|confirm|garant)/.test(n)&&/ishikawa/.test(n))id='fish-proof';
 if(/cinco comos|5 comos/.test(n))id='whys-hows';
 if(/(?:como|qual|diferenca|o que)/.test(n)&&/hipotese/.test(n)&&/evidencia|fato|comprov/.test(n))id='facts';
 const card=cards.find(c=>c.id===id);
 return card?{text:card.summary+'\n\n'+card.example,topic:card.tags[0],refs:[],sourceKeys:[card.source],caseHits:[],exact:true,found:true,publicTerm:'',dialogue:{kind:'memory',ids:[card.id]}}:null;
}
