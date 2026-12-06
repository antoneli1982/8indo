'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', 'public');
const files = ['casos','model','advisor','criterios8d','henry','henry-situacoes','henry-conceitos','henry-equipe','henry-projeto','henry-memoria','henry-search','henry-model','henry-etapa'];
const env = vm.createContext({ window: {}, btoa, atob });
for (const file of files) vm.runInContext(fs.readFileSync(path.join(root,file+'.js'),'utf8'), env, {filename:file+'.js'});
const {groundHenry,makeSamples,henryMessages,henrySupportedDraft} = env;
const stageSpecs=vm.runInContext('STAGES',env);
function stageCase(stage,field=null){
 const project=makeSamples()[0];project.steps[stage].values={};
 const context={stage,field,waiting:null,fill:true,base:{}};
 return {project,context,ask:(q,turns=[])=>env.henryStageReply(q,project,context,turns)};
}
test('os campos de D1 a D8 aceitam o relato do operador pelo nome e pelo seletor',()=>{
 for(const [i,s] of stageSpecs.entries()){
  for(const [j,name] of s.fields.entries()){
   const byName=stageCase(i).ask('Registre '+name+': informação do turno B');
   assert.equal(byName.changes.length,1,name);
   assert.equal(byName.changes[0].field,j,name);
   assert.equal(byName.changes[0].value,'informação do turno B',name);
   assert.equal(stageCase(i,j).ask('Foi observado no segundo turno.').changes[0].field,j);
  }
 }
});
test('o consultor separa relatos, consulta, correções e pedidos de novos projetos',()=>{
 const {ask,context,project}=stageCase(1);
 const draft=ask('Preencha a D2: defeito: fita frouxa; local: doca 3, turno B; quantidade: 3 de 80 caixas');
 assert.deepEqual(Array.from(draft.changes,c=>[c.field,c.value]),[[0,'fita frouxa'],[2,'doca 3, turno B'],[3,'3 de 80 caixas']]);
 assert.deepEqual(Object.keys(project.steps[1].values),[]);
 const spoken=ask('Na doca 3, no turno B, encontramos 3 caixas rasgadas em 80. Preencha a D2.');
 assert.equal(spoken.changes.find(c=>c.field===3).value,'3 de 80 caixas');
 assert.match(spoken.changes.find(c=>c.field===2).value,/doca 3/i);
 const split=ask('Preencha local: Doca 5; turno: B; quantidade afetada: 3; total avaliado: 80');
 assert.match(split.changes.find(c=>c.field===2).value,/Doca 5[\s\S]*turno: B/);
 assert.match(split.changes.find(c=>c.field===3).value,/3[\s\S]*total avaliado: 80/);
 assert.equal(ask('O que é um Ishikawa?'),null);
 assert.match(ask('Como preencho este campo?').text,/Qual peça/);
 assert.match(ask('Como preencho o campo requisito ou padrão esperado?').text,/Como deveria estar/);
 assert.equal(ask('Crie um novo projeto 8D sobre etiquetas'),null);
 assert.match(ask('Preencha a D3: lote 24').text,/abra essa etapa/);
 assert.equal(ask('Não preencha agora').cancel,true);
 assert.match(ask('Registre no campo 4: 90 de 80 caixas').text,/Confira a contagem/);
 assert.equal(context.waiting,3);assert.equal(ask('3 de 80 caixas').changes[0].field,3);
});
test('Henry reaproveita fatos da disciplina e mantém hipóteses em investigação',()=>{
 const {ask,project}=stageCase(1);const field=project.steps[1].values;field[0]='Texto mantido';
 const turns=[{stage:0,q:'Local: sede da gerência'},{stage:1,q:'Local: Doca 5; Quantidade: 2 de 30 caixas'}];
 assert.deepEqual(Array.from(ask('Preencha com base no que conversamos',turns).changes,c=>[c.field,c.value]),[[2,'Doca 5'],[3,'2 de 30 caixas']]);
 const d4=stageCase(3);d4.project.tools=[{type:'fish',stage:3,rows:[{label:'Talvez seja a tensão'}]},{type:'why',stage:3,track:'Ocorrência',verdict:'Em análise',test:'',conclusion:'Talvez seja a tensão'}];
 assert.equal(d4.ask('Preencha a etapa').changes,undefined);
 d4.project.tools[1].verdict='Verificada';d4.project.tools[1].test='Com a guia solta a fita escapou nos dois ensaios';d4.project.tools[1].conclusion='Folga na guia';
 const verified=d4.ask('Preencha a etapa');
 assert.deepEqual(Array.from(verified.changes,c=>c.field),[0,3]);
 const d3=stageCase(2);
 d3.project.tools=[{type:'plan',stage:2,rows:[{vals:['Bloquear lote 17','','Doca 2','','João'],status:'Concluída'},{vals:['Inspecionar o estoque'],status:'Planejada'}]},
  {type:'check',stage:2,rows:[{label:'Verificação do bloqueio',evidence:'Lote 17 retido na saída',status:'Conforme'}]}];
 const contained=d3.ask('Preencha com base nos dados do projeto').changes;
 assert.deepEqual(Array.from(contained,c=>c.field),[1,2]);
 assert.match(contained[0].value,/Bloquear lote 17/);assert.doesNotMatch(contained[0].value,/Inspecionar/);
 assert.match(contained[1].value,/Lote 17 retido/);
});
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

test('ensina conceitos e desambigua OD inclusive durante a intervenção de D4',()=>{
 const p=makeSamples()[0];
 for(const q of ['OD?','Me explica o que é o OD','HENRY 8D, EXPLIQUE O QUE É OD','o que seria o OD?']){
  const r=groundHenry(q,[],p,3,'Que controle deixou a caixa passar?');
  assert.match(r.text,/letra O/);assert.match(r.text,/D0/);assert.match(r.text,/oito disciplinas/i);assert.equal(r.exact,true);
  assert.doesNotMatch(r.text,/o que você observou no posto/i);
 }
 for(const q of ['D zero','0 D','D-0','0D?'])assert.match(groundHenry(q,[],null,0).text,/preparação/);
 for(let i=1;i<=8;i++){const r=groundHenry('Me explique D'+i,[],null,0);assert.match(r.text,/Exemplo prático/);assert.ok(r.text.length>130)}
 const lessons=talk(['O que é OD?','O segundo','Me dá um exemplo']);
 assert.match(lessons[1].text,/D0/);assert.match(lessons[2].text,/embarque/);
 const local=talk(['Aqui OD significa Ordem de Devolução','Me explica o que é OD']);assert.match(local.at(-1).text,/Ordem de Devolução/);
 const cmp=groundHenry('Qual a diferença entre D0 e D8?',[],p,3,'Qual foi o teste?');
 assert.match(cmp.text,/D0/);assert.match(cmp.text,/D8/);
 assert.match(groundHenry('O que é Ishikawa?',[],p,3,'Qual controle falhou?').text,/famílias/);
 assert.doesNotMatch(groundHenry('Me explica a sigla XZQ92',[],p,3,'Qual teste?').text,/resultado esperado|observou no posto|caso \d/i);
});
test('o analista usa as falas de participantes, a revisão e um teste para o caso',()=>{
 const turns=[];
 for(const [author,q] of [['Bianca','A operação relatou que a etiqueta estava correta na impressão.'],['Miguel','A qualidade suspeita que a etiqueta foi trocada na aplicação.']]){
  turns.push({q,author,...groundHenry(q,turns,null,3,'',author)});
 }
 const answer=groundHenry('Como analista, o que você acha dos relatos?',turns,null,3,'','Ivan');
 assert.match(answer.text,/Bianca/);assert.match(answer.text,/Miguel/);assert.match(answer.text,/Hipótese relatada/);
 assert.match(answer.text,/mesma caixa|identificador da caixa/);assert.match(answer.text,/Se o log/);assert.equal(answer.refs.length,0);
 const reader=groundHenry('O time disse que o leitor apitou. Manutenção disse que não há leitura no log. Como verificamos?',[],null,3);
 assert.match(reader.text,/transação confirmada/);assert.doesNotMatch(reader.text,/rótulo torto/i);
});
test('pedidos de explicação, exemplo de ferramenta e exemplo de projeto tomam caminhos distintos',()=>{
 for(const q of ['O time disse que usou um exemplo do relatório 8D','O cliente disse para criar um projeto real de embalagem', 'O que é 8D?', 'Como criar um relatório 8D?', 'Me dê um exemplo de Ishikawa','Me dê um exemplo de D4'])assert.equal(env.henryReportRequest(q,[]),null,q);
 for(const q of ['Me dê um exemplo de 8D','Gere um projeto 8D de exemplo para troca de etiquetas','Monte um relatório 8D completo de exemplo','Me dê um exemplo'])assert.equal(env.henryReportRequest(q,[]).kind,'example',q);
 assert.equal(env.henryReportRequest('Me dê um exemplo',talk(['O que é Ishikawa?'])),null);
 assert.equal(env.henryReportRequest('Me dê um exemplo',talk(['O que é 8D?'])).kind,'example');
 assert.equal(env.henryReportRequest('Monte um exemplo de 8D para atraso, só na conversa',[]).preview,true);
});
test('materializa 29 campos, cinco tipos de ferramenta e relações válidas no esquema do projeto',()=>{
 const p=env.buildHenryProject({kind:'example',topic:'Avaria de embalagem'},[],null,'Gere um exemplo 8D para avaria','Ivan');
 assert.equal(p.henryOrigin.kind,'example');assert.equal(p.demo,false);assert.equal(p.ford,true);
 assert.match(p.title,/Avaria/);assert.ok(p.d0);assert.ok(p.members.length>1);assert.equal(p.steps.length,8);
 assert.equal(p.steps.flatMap(s=>Object.values(s.values)).length,29);
 assert.ok(p.steps.every(s=>s.done&&Object.values(s.values).every(v=>v.trim())));
 assert.match(atob(p.steps[1].files[0].data),/SIMULADO;antes;B;200;8/);assert.match(atob(p.steps[5].files[0].data),/SIMULADO;depois;A;200;0/);
 assert.equal(p.steps.flatMap(s=>s.files).length,3);
 assert.equal(new Set(p.tools.map(t=>t.type)).size,5);assert.deepEqual(Array.from(p.rates),[8,200,0,400]);
 const fish=p.tools.find(t=>t.type==='fish'),why=p.tools.find(t=>t.parent===fish.id);
 const plan=p.tools.find(t=>t.parent===why.id);assert.equal(plan.type,'plan');
 assert.ok(fish.rows.some(r=>r.id===why.source));assert.equal(why.answers.length,5);assert.ok(why.answers.every(Boolean));
 assert.equal(plan.rows[0].vals.length,7);assert.ok(plan.rows[0].vals.every(Boolean));
 assert.ok(p.tools.filter(t=>t.parent).every(t=>env.origin(p,t).result));
 assert.deepEqual(Array.from(new Set(p.tools.map(t=>t.stage))).sort(),[0,1,2,3,4,5,6,7]);
});
test('preserva o tema e mantém hipóteses, medições e decisões de casos reais em aberto',()=>{
 const q='Crie um projeto real sobre divergência de saldo no estoque',req=env.henryReportRequest(q,[]);
 const p=env.buildHenryProject(req,[],null,q,'Ivan');
 assert.equal(p.henryOrigin.kind,'draft');assert.match(p.title,/saldo/);assert.ok(p.steps.every(s=>!s.done));assert.equal(p.rates,undefined);assert.ok(p.steps.every(s=>s.files.length===0));
 assert.ok(p.tools.filter(t=>t.type==='why').every(t=>t.verdict==='Em análise'));
 const custom=env.buildHenryProject({kind:'example',topic:'Mancha no verniz do capô'},[],null,'Gere um exemplo','Ivan');
 assert.match(custom.title,/verniz/);assert.doesNotMatch(custom.title,/etiqueta/i);
});

test('continua o pedido de tema e aproveita os relatos do caso real sem inventar anexos',()=>{
 const turns=[{q:'Crie um projeto real',text:'Qual desvio?',dialogue:{kind:'report-topic'}}];
 const request=env.henryReportRequest('Etiquetas saíram trocadas na expedição',turns);
 assert.equal(request.kind,'draft');assert.match(request.topic,/expedição/);
 const notes=[{q:'Operação relatou que o controle liberou a caixa divergente no embarque.',author:'Operação'},
  {q:'Qualidade informou que o teste mostrou a fila com a ordem anterior.',author:'Qualidade'},
  {q:'Antes foram 4 de 200, depois 1 de 400.',author:'Qualidade'}];
 const p=env.buildHenryProject({kind:'draft',topic:''},notes,null,'Monte um relatório real com base nos relatos do time','Ivan');
 assert.match(p.steps[3].values[1],/controle liberou/);
 assert.match(p.steps[3].values[3],/fila com a ordem anterior/);assert.deepEqual(Array.from(p.rates),[4,200,1,400]);
 assert.equal(p.steps.flatMap(s=>s.files).length,0);assert.ok(p.steps.every(s=>!s.done));
});

test('o modo de falha orienta o projeto mesmo quando o nome do produto sugere outro tema',()=>{
 function build(topic){return env.buildHenryProject({kind:'example',topic},[],null,'Gere um exemplo','Ivan')}
 assert.match(build('Atraso na entrega de etiquetas').steps[3].values[0],/corte|reprograma/);
 assert.match(build('Troca de etiquetas na expedição').steps[3].values[0],/reimpressão/);
 assert.match(build('Avaria nas embalagens que chegaram ao estoque').steps[3].values[0],/apoio/);
 const weld=build('Trinca em solda ponto de longarina');assert.doesNotMatch(weld.steps[3].values[0],/embalagem|apoio na transferência/);
 assert.match(weld.steps[3].values[0],/eletrodo/);
 const response=groundHenry('Estamos recebendo caixas amassadas. O que pode ser?',[],null,3);
 assert.match(response.text,/embalagem no recebimento|mesma embalagem/);
});


test('interpreta erros técnicos e abreviações sem modificar números, códigos ou negações',()=>{
 for(const [q,expected] of [
  ['oq eh ishicawa?',/Ishikawa/],['me esplica contensao',/Contenção/],
  ['o que e eficassia?',/Eficácia/],['OQUE É ISHIKAWA?',/Ishikawa/],
  ['Me explica o ishikawaa',/Ishikawa/]
 ])assert.match(talk([q])[0].text,expected,q);
 const parsed=env.henryInterpret('Não houve falha em 04C.103600.A. Foram 4 de 200, torque 12,5. OD XYZ');
 assert.equal(parsed.text,parsed.original);
 assert.match(env.henryInterpret('arqueamnto').text,/arqueamento/);
 assert.equal(env.henryInterpret('ABC-embalagme').text,'ABC-embalagme');
});
test('consulta memória revisada e responde à dúvida específica',()=>{
 const why=talk(['Preciso fazer exatamente cinco porques?'])[0];
 assert.match(why.text,/Não é obrigatório/);assert.ok(why.sourceKeys.includes('lei-whys'));
 const fish=talk(['Ishicawa comprova a causa?'])[0];
 assert.match(fish.text,/hipóteses/);assert.ok(fish.sourceKeys.includes('fish'));
 const facts=talk(['Qual a diferença entre hipotese e evidencia?'])[0];
 assert.match(facts.text,/fatos verificáveis/);assert.ok(facts.sourceKeys.includes('lei-facts'));
 assert.match(talk(['Quais artigos estão na sua memoria tecnica?'])[0].text,/não altera os pesos/);
 assert.equal(env.henryRecall('qual a previsão do tempo?',[]).length,0);
 assert.ok(why.knowledge.every(c=>c.reviewed==='2026-12-06'&&c.version));
});
test('mantém o assunto após erro de escrita e atende duas perguntas',()=>{
 const follow=talk(['oq eh ishicawa?','me da um exemplo']).at(-1);
 assert.match(follow.text,/hipóteses/);
 const multi=talk(['O que é contenção? Qual a diferença entre D5 e D6?'])[0];
 assert.match(multi.text,/Contenção/);assert.match(multi.text,/D5/);assert.match(multi.text,/D6/);
 const unrelated=talk(['oq eh ishicawa?','O que é PPM?']).at(-1);
 assert.match(unrelated.text,/milhão/);assert.doesNotMatch(unrelated.text,/Ishikawa/);
});
