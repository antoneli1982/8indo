'use strict';
const STAGES = [
 {name:'Formação da equipe',short:'Equipe',objective:'Defina quem conhece o processo, quem decide e quem conduz a investigação.',fields:['Objetivo da equipe','Áreas envolvidas e responsabilidades','Patrocinador e recursos'],tips:['Defina um líder com autonomia para conduzir os testes.','Inclua quem executa o processo no turno afetado.'],tools:['check','plan']},
 {name:'Descrição do problema',short:'Problema',objective:'Descreva o desvio observado, a extensão e o padrão esperado.',fields:['Objeto e defeito observado','Requisito ou padrão esperado','Onde e quando ocorre','Quantidade afetada e universo avaliado'],tips:['Compare o lote afetado com um lote conforme.','Registre quantidade e denominador na mesma unidade.'],tools:['isnot','check','fish']},
 {name:'Contenção imediata',short:'Contenção',objective:'Proteja o cliente e identifique os lotes suspeitos até validar a correção.',fields:['Limite do lote suspeito','Contenção e locais protegidos','Evidência de eficácia da contenção','Critério de retirada'],tips:['Considere material no posto, estoque, trânsito e cliente.','Defina a condição de retirada antes de encerrar a triagem.'],tools:['plan','check']},
 {name:'Análise de causa raiz',short:'Causa raiz',objective:'Investigue a ocorrência, o escape e a condição sistêmica. Registre como a equipe verificou cada conclusão.',fields:['Causa de ocorrência','Ponto de escape e falha de detecção','Condição sistêmica','Teste e evidência de verificação'],tips:['Use o Ishikawa para levantar hipóteses com a equipe.','Abra os 5 Porquês na hipótese escolhida. Registre um teste que possa refutá-la.'],tools:['fish','why','isnot']},
 {name:'Escolha da ação corretiva',short:'Ação corretiva',objective:'Escolha as ações permanentes e verifique seu efeito em um piloto.',fields:['Ação para ocorrência e escape','Alternativas e riscos avaliados','Critério de aceitação do piloto','Resultado do piloto e evidência'],tips:['Associe cada ação a uma causa verificada.','Compare o resultado do piloto ao critério definido antes do teste.'],tools:['plan','check']},
 {name:'Implementação e validação',short:'Validação',objective:'Valide a ação em produção e documente a decisão sobre a contenção.',fields:['Ação implantada, local e data','Indicador antes e depois','Amostra e período de observação','Decisão sobre retirada da contenção'],tips:['Use o mesmo denominador para comparar antes e depois.','Observe turnos e condições representativos antes de retirar a contenção.'],tools:['plan','check','isnot']},
 {name:'Prevenção de recorrência',short:'Prevenção',objective:'Atualize o padrão e avalie onde mais a mesma falha pode ocorrer.',fields:['Documentos e revisões afetados','Outras linhas ou produtos avaliados','Responsável e evidência de padronização'],tips:['Revise o PFMEA, o plano de controle e a instrução do posto aplicável.','Teste a mudança em processos semelhantes e registre o alcance.'],tools:['check','plan']},
 {name:'Encerramento e reconhecimento',short:'Encerramento',objective:'Consolide a lição aprendida, a decisão final e o reconhecimento da equipe.',fields:['Lição aprendida','Evidência de eficácia sustentada','Aprovação final e reconhecimento'],tips:['Registre em que condições a solução pode ser reutilizada.','Reconheça as contribuições de quem detectou, conteve e corrigiu o problema.'],tools:['check','plan']}
];
const TOOL = {
 fish:{name:'Ishikawa',tag:'Investigação',icon:'fish',color:'teal',desc:'Mapeie hipóteses em seis famílias de causas.',result:'Hipótese'},
 why:{name:'5 Porquês',tag:'Causa raiz',icon:'layers',color:'violet',desc:'Aprofunde uma hipótese e teste a relação de causa e efeito.',result:'Conclusão'},
 plan:{name:'5W2H',tag:'Plano de ação',icon:'list',color:'orange',desc:'Conecte cada ação a um responsável, prazo e custo.',result:'Ação'},
 isnot:{name:'É / Não é',tag:'Delimitação',icon:'split',color:'blue',desc:'Compare condições afetadas e preservadas para delimitar o desvio.',result:'Diferença'},
 check:{name:'Folha de verificação',tag:'Verificação',icon:'checklist',color:'lime',desc:'Organize pontos de controle, resultados e evidências.',result:'Verificação'}
};
const FAMILIES=['Método','Máquina','Material','Mão de obra','Medição','Meio ambiente'];
const TRACKS=['Ocorrência','Escape','Sistêmica'];
const PLAN_KEYS=['O quê','Por quê','Onde','Quando','Quem','Como','Quanto custa'];
const uid=()=>globalThis.crypto?.randomUUID?.()||'n'+Date.now().toString(36)+Math.random().toString(36).slice(2);
const day=(delta=0)=>{const x=new Date();x.setDate(x.getDate()+delta);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const done=p=>p.steps.filter(s=>s.done).length;
const current=p=>{const i=p.steps.findIndex(s=>!s.done);return i<0?7:i};
const stamp=()=>new Date().toISOString();
function newProject({title,problem,area,leader,priority='Média',due='',ford=false,demo=false}){
 const p={id:uid(),rev:0,code:'',title,problem,area,leader,priority,due,demo,created:stamp(),updated:stamp(),members:[{id:uid(),name:leader,role:'Líder do projeto'}],ford,tools:[],chats:[],steps:STAGES.map(()=>({done:false,values:{},files:[],review:''}))};
 p.steps[1].values[0]=problem;return p;
}
function newTool(type,stage,title){
 return {id:uid(),type,stage,title:title||TOOL[type].name,parent:null,source:'',rows:[],track:TRACKS[0],answers:['','','','',''],test:'',verdict:'Em análise',conclusion:''};
}
function outputs(t){
 if(t.type==='why')return t.conclusion.trim()?[{id:'result',label:t.conclusion,status:t.verdict}]:[];
 return t.rows.map(r=>({id:r.id,label:(t.type==='plan'?r.vals[0]:t.type==='isnot'?(r.diff||r.yes):r.label)||'',status:t.type==='plan'?r.status:''})).filter(r=>r.label.trim());
}
function origin(p,t){const parent=p.tools.find(x=>x.id===t.parent);const result=parent&&outputs(parent).find(x=>x.id===t.source);return {parent,result}}
function ancestryDepth(p,t){let n=0;const seen=new Set([t.id]);while(t.parent){if(seen.has(t.parent))return Infinity;seen.add(t.parent);t=p.tools.find(x=>x.id===t.parent);if(!t)break;n++}return n}
function actions(p){return p.tools.filter(t=>t.type==='plan').flatMap(t=>t.rows.map(r=>({r,t,p})))}
function dateText(date,year=false){return date? new Date(date.slice(0,10)+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short',...(year?{year:'numeric'}:{})}).replace(' de ',' ').replace('.',''):'Sem prazo'}
function makeSamples(){
 const records=[
 ['Divergência de etiquetas no picking','Em 240 caixas expedidas, 12 saíram com a etiqueta de outro lote. O desvio apareceu na conferência do segundo turno.','Logística','Ana Martins','Alta',3,8],
 ['Variação de torque na montagem','Seis de 80 conjuntos ficaram abaixo do torque especificado no posto 04.','Montagem','Carlos Lima','Média',2,12],
 ['Avaria em embalagens retornáveis','A inspeção encontrou oito contentores com abas trincadas no retorno da linha.','Embalagens','Marina Costa','Média',1,16]];
 return records.map(([title,problem,area,leader,priority,count,limit],i)=>{
 const p=newProject({title,problem,area,leader,priority,due:day(limit),ford:i===0,demo:true});p.code='EX-'+String(i+1).padStart(3,'0');
 p.steps[0].values={0:'Conter e investigar o desvio no processo.',1:leader+' coordena. A operação acompanha a investigação em campo.',2:'Coordenação da área'};
 if(count>=2)p.steps[1].values={0:problem,1:i?'Torque conforme especificação do posto.':'Etiqueta vinculada ao lote físico.',2:i?'Posto 04, primeiro turno.':'Picking, segundo turno.',3:i?'6 conjuntos em 80 avaliados.':'12 caixas em 240 avaliadas.'};
 if(count>=3)p.steps[2].values={0:'Lotes expedidos no segundo turno.',1:'Segregação do saldo e conferência no embarque.',2:'Lotes retidos e identificados na folha de inspeção.',3:'Validação da correção em produção.'};
 p.steps.forEach((s,j)=>{s.done=j<count;if(s.done)s.review=day(-count+j)});
 const t=newTool('plan',i===0?2:Math.min(count,7),'Plano de '+(i?'verificação':'contenção'));t.rows.push({id:uid(),vals:[['Conferir os lotes segregados','Verificar o torque no posto 04','Inspecionar contentores de retorno'][i],'Delimitar o desvio',area,day(i===1?-1:i+1),leader,'Registrar na folha de verificação',''],status:'Em andamento'});p.tools.push(t);
 if(i===0){const f=newTool('fish',3,'Mapa de causas do picking');f.rows=[{id:uid(),family:'Método',label:'Duas etiquetas disponíveis no mesmo posto'},{id:uid(),family:'Máquina',label:'Fila de reimpressão conserva a etiqueta anterior'},{id:uid(),family:'Medição',label:'Leitura confere código da peça, mas não confere lote'}];const w=newTool('why',3,'Investigação da reimpressão');w.parent=f.id;w.source=f.rows[1].id;w.answers[0]='O posto permite reimprimir a última etiqueta.';p.tools.push(f,w)}
 return p});
}

async function loadProjects(){return apiCall('companies/'+tenant.id+'/projects')}
async function saveProject(p){const result=await apiCall('companies/'+tenant.id+'/projects',p);Object.assign(p,result)}
