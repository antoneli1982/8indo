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
 const ask=norm(q),previous=p.chats.filter(c=>c.stage===stage).at(-1);
 const result={text:'',refs:[],question:''};
 const ids=namedStages(ask);
 const conceptual=/^(como|o que|quais|quando|por que)\b/.test(ask)&&!/meu|nosso|neste|nesta|deste|desta|o que falta/.test(ask);
 const review=kind==='report'||kind==='gap'||!conceptual&&/(revise|revisar|avalie|avaliar|audite|analise|revisao|lacunas|o que falta).*(meu|nosso|relatorio|projeto|etapa|d\s*[1-8])/.test(ask);
 if(review){
  const full=kind==='report'||(!ids.length&&kind!=='gap'&&/relatorio|projeto/.test(ask));
  const stages=full?STAGES.map((_,i)=>i):ids.length?ids:[stage];
  result.text=stages.map(i=>reviewDiscipline(p,i)).join('\n\n');return result;
 }
 if(kind==='intervene'){result.text=reviewObservation(stage,q);return result}
 if(kind==='research'||/\b(casos? semelhantes|pesquise|pesquisar|busque|caso\s*#?\s*\d+)\b/.test(ask)){
  result.refs=similar(q,p.problem);result.text=result.refs.length?'Compare estas referências com as condições reais. A semelhança sugere hipóteses para testar.':'Não encontrei caso correspondente. Informe o defeito e a operação.';return result;
 }
 const knowledge=methodAnswer(q,previous?.q);
 if(knowledge){result.text=knowledge;return result}
 if(/proxim[oa] passo|por onde comec|como prosseguir|o que fazer agora/.test(ask)){result.text=reviewDiscipline(p,stage);return result}
 result.unresolved=true;
 result.text='Para responder a “'+q+'”, preciso de mais contexto. Qual é o desvio observado e que decisão a equipe precisa tomar?';
 return result;
}
