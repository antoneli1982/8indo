'use strict';

function teamStatements(message){
 const q=String(message||'').trim();
 if(!q)return [];
 // Keep the observation before a question, even when both were sent in the same message.
 return q.split(/(?:[.!?;]\s+|\n+|,\s*(?=(?:o que (?:voce|você)|como (?:test|verif|investig)|qual (?:a|o) pr)))/u)
  .map(x=>x.trim().replace(/[.?!;]+$/,'')).filter(x=>{
   const n=lessonText(x);
   if(/^(?:e |entao )?(?:o que|oq |qual |quais |quem |onde |como |quando |me |explic|resum|analis[ae] |avali[ea] |por que |mostr|detalh|gere |crie |monte |faca |de um exemplo|pesquis)/.test(n))return false;
   return /(?:\b(?:equipe|time|operacao|qualidade|manutencao|conferente|operador[ae]?|cliente|planejamento)\b.{0,30}(?:disse|diz|relat|afirm|viu|inform|observ|suspeit|encontr|apont|identif|:))|\b(?:disse|relatou|informou|viu|observamos|vimos|percebemos|temos|encontr|receb|verific|detect|identific|constat|confirm|testamos|checamos|comparam|descart|corrig|na verdade|suspeit|achamos|hipotese|segreg|bloque|faltou|falhou|ocorreu|saiu|chegou|apitou|passou|na doca|no embarque|no turno|no posto|etiquetas? trocadas?|caixas? rasgadas?)|\b(?:nao ha|nao havia|ja havia|so acontece|so ocorre|sem avaria|antes da troca|depois da troca)/.test(n)||!!henryCounts(x);
  });
}
function teamNotes(turns,q='',author=''){
 const all=[...turns,...(q?[{q,author}]:[])],notes=[];
 for(const t of all){
  if(/^(?:novo (?:assunto|caso|problema)|(?:mudando|trocar) de (?:assunto|projeto)|agora outro (?:caso|problema))/i.test(lessonText(t.q)))notes.length=0;
  for(const item of teamStatements(t.q)){
   if(notes.some(x=>norm(x.item)===norm(item)))continue;
   const n=norm(item);
   const kind=/descart|refut|corrigindo|na verdade|retific|nao se confirm/.test(n)?'Revisão':/suspeit|hipotese|talvez|pode (ser|ter)|achamos|(?:acha|acredita) que/.test(n)?'Hipótese relatada':'Relato';
   notes.push({item,author:typeof t.author==='string'?t.author:'',kind});
  }
 }
 return notes.slice(-8);
}
function teamMode(q,last){
 const n=lessonText(q);
 if(/resum[ae] (?:a|nossa) conversa|quem (?:e o lider|lidera)|(?:gere|monte|crie) (?:um |o )?(?:relatorio|projeto)/.test(n))return false;
 const speaker=/\b(?:time|equipe|operacao|manutencao|qualidade|conferente|planejamento|operador[ae]?|cliente)\b.{0,45}\b(?:diz|disse|relat\w*|suspeit\w*|observ\w*|viu|inform\w*|apont\w*|afirm\w*)|\b(?:relatou|informou|disse que|suspeita (?:que|da|do|de))/.test(n);
 const ask=/o que pode (?:ser|ter acontecido)|como (?:a gente |podemos )?(?:testar|investigar|comprovar)|o que (?:eu )?testo|me ajude a investigar|como analista|como (?:voce )?(?:analisa|investigar|investigamos|testamos|verificamos)|analise (?:isso|os relatos|o relato|o que|a fala|as hipoteses|esse caso)|o que (?:acha|voce acha|podemos concluir|o time disse|a equipe (?:disse|relatou))|com base (?:no|nos|nesses)|(?:qual|quais) (?:seria[m]? |sao |a |o |as |os )*(?:hipotese|teste|evidencia|proximo passo)|quem disse o que/.test(n);
 const follow=last?.dialogue?.kind==='team'&&(/^(?:(?:e |entao |me |pode )*(?:de |da |dar |mostr|um exemplo|por que|como |mais |continue|detalh|proximo|explic|resum|o que))/.test(n)||teamStatements(q).length>0);
 const observed=henrySituation(n)&&teamStatements(q).length>0&&/\b(?:recebemos|identificamos|encontramos|observamos|constatamos|reclamou|relatou|falhou)|(?:caixas?|embalagens?) (?:chega\w* )?(?:rasgad|amassad|avariad)/.test(n);
 return speaker||ask||follow||!!observed;
}
function hearingHenry(q,turns,p,author=''){
 if(!teamMode(q,turns.at(-1)))return null;
 const notes=teamNotes(turns,q,author);
 if(!notes.length&&!p?.problem)return null;
 const paragraphs=[];
 if(notes.length){
  const heard=notes.slice(-5).map(n=>'• '+(n.author?n.author+' · ':'')+n.kind+': '+n.item);
  paragraphs.push('O que a equipe trouxe\n'+heard.join('\n'));
 }else paragraphs.push('Desvio registrado em '+p.code+': '+p.problem);
 const measured=[...notes].reverse().find(n=>henryCounts(n.item)&&!/divergencias? |ocorrencias? |falhas? |defeitos? /.test(norm(n.item)));if(measured)paragraphs.push('Extensão relatada: '+henryRate(henryCounts(measured.item)));
 const corpus=notes.map(n=>n.item).join(' '), record=notes.filter(x=>x.kind==='Revisão');
 const s=henrySituation(corpus)||henrySituation(p?.problem||'');
 if(record.length)paragraphs.push('A revisão mais recente é “'+record.at(-1).item+'”. Mantenha a versão anterior identificada como revista ao comparar os registros.');
 if(notes.length>1&&/\bnao\b|sem (?:registro|leitura)|corret[ao]|integra/.test(norm(corpus))&&/incorret|errad|diverg|trocad|apitou|bloque|avaria|danific|falh/.test(norm(corpus))){
  paragraphs.push('Os relatos podem descrever momentos diferentes. Antes de escolher uma explicação, confira se tratam da mesma unidade, ordem e horário. Um sinal no posto e um registro no sistema podem responder a perguntas diferentes.');
 }
 const proposed=notes.filter(n=>n.kind==='Hipótese relatada');
 if(proposed.length)paragraphs.push('A equipe levantou “'+proposed.at(-1).item+'”. Essa explicação precisa produzir uma previsão que possa ser confrontada com a ocorrência.');
 if(s){
  if(!record.some(x=>/descart|refut/.test(norm(x.item))))paragraphs.push('Duas explicações a testar, como exemplo\n1. '+s.first+'\n2. '+s.other);
  paragraphs.push('Exemplo de verificação em D4\n'+s.check+' '+s.prediction);
  paragraphs.push('Controle de escape\nVerifique qual controle deveria reconhecer esse desvio e qual decisão ele registrou para a unidade afetada.');
  paragraphs.push(s.question);
 }else{
  const material=notes.at(-1)?.item||p?.problem;
  const caseRef=relatedHenryCase(corpus||material);
  if(caseRef)paragraphs.push('Exemplo do dossiê, caso '+caseRef.id+': “'+caseRef.problem+'”. A causa descrita naquele caso foi “'+caseRef.cause+'”. Confira se essa condição existe na operação de vocês antes de adotá-la como hipótese.');
  paragraphs.push('Exemplo de teste\nPara investigar “'+material+'”, coloque lado a lado uma ocorrência e uma operação conforme na mesma condição. Anote em qual etapa surge a primeira diferença. Repita a comparação mantendo o produto e o turno equivalentes. Se a diferença também estiver presente nas unidades conformes, procure outra explicação.');
  paragraphs.push('Qual registro da mesma unidade permite verificar essa diferença e o que o controle decidiu na liberação?');
 }
 return {text:paragraphs.join('\n\n'),topic:s?.title||'Análise dos relatos',dialogue:{kind:'team'},refs:[],sourceKeys:['cause'],caseHits:[],exact:true,found:true,publicTerm:''};
}
