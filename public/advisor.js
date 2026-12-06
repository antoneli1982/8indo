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
const stopwords=new Set(norm('para pelo pela como onde quando qual quais essa esse uma umas dos das com que por nos nas entre foram foi está sobre processo problema problemas solução soluções pesquisar pesquise busca buscar caso casos preciso quero ajuda melhor prática práticas investigação causa causas ação ações caminho posso como devo fazer sobre projeto etapa tenho minha meu não são sem muito exemplo exemplos semelhante semelhantes explique explica análise analise Henry relatório falha falhas defeito defeitos itens peça peças profunda profundo aprofundada aprofundado passo passos proximo proximos faca diga detalhe detalhada completa consulte internet roteiro prossiga gostaria seguir tendo considerando também todos todas isto isso depois antes quais ocorreu acontecendo como seria dado dados').split(/\s+/));
function terms(value){
 const aliases={rotulo:'etiqueta',rotulagem:'etiqueta',etiquetas:'etiqueta',embarque:'expedicao',avaria:'avaria',danificada:'avaria',danificado:'avaria',quebrada:'quebra',quebrado:'quebra',rachadura:'trinca',separacao:'picking',separador:'picking',misturada:'mistura',trocada:'troca',trocado:'troca'};
 const words=norm(value).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!stopwords.has(w)&&! /^\d+$/.test(w));
 return [...new Set(words.map(w=>{const singular=w.length>4?w.replace(/oes$/,'ao').replace(/ais$/,'al').replace(/s$/,''):w;return aliases[w]||aliases[singular]||singular}))];
}
let retrieval;
function catalog(){
 if(retrieval)return retrieval;
 const docs=(window.CASES||[]).map(c=>({c,title:new Set(terms(c.problem)),body:new Set(terms(c.cause+' '+c.action))}));
 const df=new Map();
 for(const doc of docs)for(const word of new Set([...doc.title,...doc.body]))df.set(word,(df.get(word)||0)+1);
 retrieval={docs,df};return retrieval;
}
function similar(query,context='',max=3){
 const {docs,df}=catalog(),number=norm(query).trim().match(/^(?:.*?\bcaso\s*#?\s*)(\d{1,3})[?.! ]*$/);
 if(number)return docs.filter(d=>Number(d.c.id)===Number(number[1])).map(d=>d.c);
 const words=terms(query).filter(w=>df.has(w));
 if(!words.length)return [];
 const background=terms(context).filter(w=>!words.includes(w));
 return docs.map(doc=>{
  const hits=words.filter(w=>doc.title.has(w)||doc.body.has(w));
  const specific=hits.some(w=>doc.title.has(w)&&df.get(w)<=Math.max(4,docs.length*.065));
  if(!hits.length||(!specific&&hits.length<2))return {score:0};
  const weight=w=>(doc.title.has(w)?3:doc.body.has(w)?1:0)*Math.log1p(docs.length/(1+(df.get(w)||0)));
  return {c:doc.c,score:hits.reduce((n,w)=>n+weight(w),0)+background.reduce((n,w)=>n+.12*weight(w),0)};
 }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,max).map(d=>d.c);
}
