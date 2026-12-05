'use strict';
const questions=[
 'Quem acompanha o processo no turno afetado e pode comparar uma operação conforme com uma falha?',
 'Qual era o padrão e quantas unidades apresentaram o desvio entre todas as avaliadas?',
 'Qual foi o último lote comprovadamente conforme e onde ficou o material produzido depois dele?',
 'Em qual ponto o controle deveria ter detectado o problema e que teste distingue as hipóteses concorrentes?',
 'Qual será o resultado mínimo aceitável no piloto e como serão observados os efeitos colaterais?',
 'Por quantos lotes ou ciclos a equipe acompanhou o indicador em condições normais de produção?',
 'Quais postos similares usam o mesmo método e quem vai conferir a revisão dos documentos?',
 'Qual evidência de eficácia sustentada permite ao responsável aprovar o encerramento?'
];
const stopwords=new Set('para pelo pela como onde quando qual quais essa esse uma umas dos das com que por nos nas entre foram foi está foram sobre processo problema problema solução soluções pesquisar pesquise caso casos preciso quero ajuda melhor prática práticas investigação causa causas ação ações melhor caminho posso como devo fazer sobre projeto etapa'.split(' ').map(norm));
function terms(s){return [...new Set(norm(s).split(/[^a-z0-9]+/).filter(x=>x.length>2&&!stopwords.has(x)).map(x=>x.length>4?x.replace(/aveis$/,'avel').replace(/iveis$/,'ivel').replace(/ais$/,'al').replace(/(?:oes|ao)$/,'a').replace(/s$/,''):x))]}
let retrieval;
function catalog(){if(!retrieval){const docs=(window.CASES||[]).map(c=>({c,title:new Set(terms(c.problem)),body:new Set(terms(c.cause+' '+c.action+' '+c.segment))}));const df={};for(const d of docs)for(const w of new Set([...d.title,...d.body]))df[w]=(df[w]||0)+1;retrieval={docs,df}}return retrieval}
function similar(query,context='',max=3){
 const {docs,df}=catalog(),id=norm(query).trim().match(/^(?:caso\s*#?\s*)?(\d{1,3})$/);if(id)return docs.filter(d=>Number(d.c.id)===Number(id[1])).map(d=>d.c);
 const words=terms(query).filter(w=>df[w]),back=terms(context).filter(w=>!words.includes(w));return docs.map(d=>{
 const value=w=>(d.title.has(w)?4:d.body.has(w)?1:0)*Math.log(1+(docs.length+1)/((df[w]||0)+1));
 const match=words.reduce((n,w)=>n+value(w),0);const score=match+back.reduce((n,w)=>n+value(w)*.2,0);return {c:d.c,score,match};
 }).filter(x=>x.score>0&&(!words.length||x.match>0)).sort((a,b)=>b.score-a.score).slice(0,max).map(x=>x.c);
}
function advisorReply(p,stage,q,kind='ask'){
 const s=STAGES[stage],values=p.steps[stage].values,missing=s.fields.filter((_,i)=>!String(values[i]||'').trim()),context=[p.title,p.problem,...Object.values(values)].join(' '),local=similar(q,context),ask=norm(q);
 const result={text:'',refs:[],question:questions[stage]};
 const previous=p.chats.filter(c=>c.stage===stage).at(-1);
 const knowledge=kind==='ask'?methodAnswer(q,previous?.q):'';
 if(knowledge){result.text=knowledge;result.question='';return result}
 if(kind==='intervene'){
  result.text=reviewObservation(stage,q);
  if(local.length)result.refs=local.slice(0,1);
  result.question=workQuestion(p,stage);return result;
 }
 if(kind==='research'||/semelhant|pesquis|refer[eê]ncia|exemplo|soluc/.test(ask)){
   result.refs=local;result.text=local.length?'Encontrei referências relacionadas à consulta e à descrição do projeto. Compare o mecanismo da falha com o que a equipe consegue observar no posto.':'Não encontrei correspondência na base local. Tente o nome da peça, o defeito ou a operação.';
 }else if(kind==='gap'||/falta|pendente|lacuna|revis/.test(ask)){
   result.text=missing.length?'Para concluir D'+(stage+1)+', a equipe ainda precisa registrar '+missing.map(x=>'“'+x+'”').join(', ')+'. '+s.tips[0]:'Todos os campos da etapa estão preenchidos. Confira se as evidências sustentam as conclusões e se o responsável consegue repetir a verificação.';if(!p.members.some(m=>norm(m.role).includes('opera'))&&stage===0)result.text+=' A equipe ainda não tem uma função identificada como operação.';
 }else if(/erro humano|desatencao|culpa|operador errou/.test(ask+' '+norm(context))&&stage===3){result.text='Investigue a condição que tornou o erro possível. Compare o método real nos dois turnos, os meios de identificação e a resposta do controle quando a sequência muda. Registre uma hipótese de ocorrência e outra de escape.'}
 else if(/ferramenta|usar|jun[cç][aã]o/.test(ask)){result.text='Em D'+(stage+1)+', comece com '+TOOL[s.tools[0]].name+'. '+TOOL[s.tools[0]].desc+' '+s.tips[1]+' Em Junção, escolha uma saída da ferramenta principal para alimentar a auxiliar.'}
 else if(/evidencia|testar|verificar|medir|teste/.test(ask)){result.text=s.tips[1]+' Registre a condição inicial, a hipótese, o resultado esperado e o que foi observado. Identifique o lote, o método de medição e quem acompanhou o teste.';if(local.length)result.refs=local.slice(0,1)}
 else if(/equipe|time|respons[aá]vel/.test(ask)&&stage===0){result.text='O projeto tem '+p.members.length+' integrante(s) humano(s), sob a liderança de '+p.leader+'. Inclua operação, qualidade e alguém com autoridade para liberar recursos. Combine quem coleta a evidência e quem decide sobre a contenção.'}
 else {result.text='Para investigar “'+p.title+'”, '+s.tips[0].charAt(0).toLowerCase()+s.tips[0].slice(1)+' '+s.tips[1];if(local.length){result.refs=local.slice(0,1);result.text+=' A referência abaixo sugere uma hipótese para comparar com o desvio descrito.'}if(missing.length)result.text+=' O próximo registro em aberto é “'+missing[0]+'”.'}
 return result;
}
