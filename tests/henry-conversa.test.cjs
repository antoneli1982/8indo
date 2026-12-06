'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', 'public');
const files = ['casos','model','advisor','criterios8d','henry','henry-search','henry-model'];
const env = vm.createContext({ window: {} });
for (const file of files) vm.runInContext(fs.readFileSync(path.join(root,file+'.js'),'utf8'), env, {filename:file+'.js'});
const {groundHenry,makeSamples,henryMessages,henrySupportedDraft} = env;
function talk(questions, project=null){
 const turns=[];
 for(const q of questions)turns.push({q,...groundHenry(q,turns,project,3)});
 return turns;
}

test('o cálculo usa a correção e respeita o denominador',()=>{
 const [first,changed,ppm]=talk(['Recebemos 8 caixas rasgadas em 200','Na verdade foram 4 de 200','E em PPM?']);
 assert.match(first.text,/\b4%/);assert.match(changed.text,/\b2%/);assert.match(ppm.text,/20\.000 PPM/);
 assert.match(talk(['Foram 3 em 0'])[0].text,/Confira as contagens/);
 assert.match(talk(['Em 200 caixas, 8 com defeito'])[0].text,/\b4%/);
 assert.doesNotMatch(talk(['8 de 200','O que é Ishikawa?','E em PPM?']).at(-1).text,/40\.000/);
});
test('exemplos, observações e resumo acompanham a conversa',()=>{
 const example=talk(['Como aplicar o Ishikawa?','Me dá um exemplo']).at(-1);
 assert.match(example.text,/hipóteses/);assert.match(example.text,/impressão/);
 const rows=talk(['Recebemos 8 caixas rasgadas em 200','No embarque, na doca 4','Resuma nossa conversa']);
 assert.match(rows[1].text,/doca 4/);assert.match(rows[1].text,/ponto de detecção/);
 assert.match(rows[2].text,/doca 4/);
});
test('revisão do projeto recupera registros, lacunas e próximo teste',()=>{
 const p=makeSamples()[0];
 const [audit,leader]=talk(['Faça uma análise profunda do projeto','Quem lidera o projeto?'],p);
 assert.ok(audit.text.includes(p.title));assert.ok(audit.text.includes(p.steps[2].values[1]));
 assert.match(audit.text,/escape/i);assert.match(audit.text,/Próxima verificação/);
 assert.ok(leader.text.includes(p.leader));
 assert.ok(!talk(['Faça uma análise profunda'])[0].text.includes(p.title));
});
test('recuperação só atribui casos existentes e mantém o termo externo delimitado',()=>{
 const [picked]=talk(['Buscar caso 254']);assert.equal(Number(picked.refs[0]),254);
 const unknown=talk(['O que é quasarzuna?'])[0];assert.equal(unknown.refs.length,0);assert.equal(unknown.publicTerm,'');
 const jidoka=talk(['O que é jidoka no lote PRIVADO-884?'])[0];assert.equal(jidoka.publicTerm,'Jidoka');
 const messages=henryMessages('O que é jidoka?',[],null,0,jidoka,'');assert.doesNotMatch(messages.at(-1).content,/"casos":\[\{/);
});

test('corrige apenas o numerador e distingue ocorrências de unidades afetadas',()=>{
 const rows=talk(['Recebemos 8 caixas rasgadas em 200','Na verdade eram só 4','E em PPM?']);
 assert.match(rows[1].text,/Mantendo o total/);assert.match(rows[2].text,/20\.000 PPM/);
 const events=talk(['12 divergências em 240 caixas','E em PPM?','Foram 6 caixas distintas']);
 assert.match(events[0].text,/5 ocorrências por 100/);assert.match(events[1].text,/quantas unidades distintas/);
 assert.match(events[2].text,/25\.000 PPM/);
});
test('investiga explicações sobre o operador e aplica 5W2H à contenção',()=>{
 const why=talk(['Pode revisar a causa: o operador esqueceu de conferir a etiqueta'])[0];
 assert.match(why.text,/sequência real/);assert.equal(why.refs.length,0);
 const plan=talk(['Como usar 5W2H em D3?'])[0];assert.match(plan.text,/retirada/);
 assert.match(talk(['Como faço uma análise de causa?'])[0].text,/D4/);
 const deep=talk(['Recebemos 8 caixas rasgadas em 200','No embarque, na doca 4','Faça uma análise profunda']).at(-1);
 assert.match(deep.text,/doca 4/);assert.match(deep.text,/embalagem no recebimento/);
});

test('o texto gerado precisa acompanhar a pergunta e os dados consultados',()=>{
 const q='Como usar o 5W2H em D3?',ground=talk([q])[0];
 const unrelated={text:'O que você faz com a cor da manhã é como se você estivesse com a cor da tarde.'};
 assert.equal(henrySupportedDraft(unrelated,q,[],ground),false);
 assert.equal(henrySupportedDraft({text:ground.text},q,[],ground),true);
 assert.equal(henrySupportedDraft({text:ground.text+' O bloqueio custa 18500 reais.'},q,[],ground),false);
});
