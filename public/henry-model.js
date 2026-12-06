'use strict';

const henryModel={
 worker:null, requests:new Map(), serial:0, state:'base', native:false, progress:null, message:''
};
const portugueseModelOptions={expectedInputs:[{type:'text',languages:['pt']}],expectedOutputs:[{type:'text',languages:['pt']}]};
function modelChanged(){document.dispatchEvent(new Event('henry-model-change'))}
function closeHenryWorker(){
 henryModel.worker?.terminate();henryModel.worker=null;
 for(const request of henryModel.requests.values()){clearTimeout(request.timer);request.reject(Error('Modelo interrompido.'))}
 henryModel.requests.clear();
 henryModel.state='base';henryModel.progress=null;modelChanged();
}
function workerRequest(type,payload,timeout,onPartial){
 if(!henryModel.worker){
  const worker=new Worker('henry-worker.js?v=conversa1',{type:'module',name:'Henry 8D'});
  henryModel.worker=worker;
  worker.onerror=()=>{henryModel.message='O modelo ficou indisponível neste aparelho. A busca na base técnica continua ativa.';closeHenryWorker()};
  worker.onmessage=({data})=>{
   const entry=henryModel.requests.get(data.id);if(!entry)return;
   if(typeof data.progress==='number'){henryModel.progress=data.progress;modelChanged();return}
   if(typeof data.partial==='string'){entry.partial?.(data.partial);return}
   clearTimeout(entry.timer);henryModel.requests.delete(data.id);
   if(data.error)entry.reject(Error(data.error));else entry.resolve(data.result);
  };
 }
 return new Promise((resolve,reject)=>{
  const id=++henryModel.serial;
  const timer=setTimeout(()=>{henryModel.message='O aparelho demorou para responder. Henry usou a base técnica.';closeHenryWorker()},timeout);
  henryModel.requests.set(id,{resolve,reject,timer,partial:onPartial});
  henryModel.worker.postMessage({type,id,...payload});
 });
}
async function loadHenryModel(cachedOnly=false){
 if(henryModel.state!=='base')return;
 henryModel.state='loading';henryModel.progress=null;henryModel.message='';modelChanged();
 try{
  await workerRequest('load',{cachedOnly},15*60*1000);
  henryModel.state='ready';pref('henry.model.v1','ready');
 }catch{
  closeHenryWorker();pref('henry.model.v1','');
  henryModel.message=cachedOnly?'O modelo salvo neste aparelho ficou indisponível. Você pode baixá-lo novamente.':'O download ou a abertura do modelo falhou. Confira a conexão e o espaço disponível. A conversa continua pela base 8D.';
 }
 modelChanged();
}
let henryModelProbe;
function probeHenryModel(){
 if(!henryModelProbe)henryModelProbe=(async()=>{
  try{henryModel.native=await globalThis.LanguageModel?.availability(portugueseModelOptions)==='available'}catch{}
  modelChanged();
  if(!henryModel.native&&pref('henry.model.v1')==='ready')await loadHenryModel(true);
 })();
 return henryModelProbe;
}
function henryMessages(q,turns,p,i,ground,invitation){
 const system='Você é Henry 8D. Responda à última pergunta em português brasileiro. Use os dados e a orientação técnica fornecidos. Separe observação de hipótese. Só cite fatos, números e aprovações presentes nos registros. Quando faltar uma evidência, faça uma pergunta específica. Use palavras simples e frases curtas para iniciantes. Explique siglas na primeira vez, responda primeiro à pergunta e dê um exemplo prático. Só aumente o nível técnico se a pergunta pedir análise avançada, cálculos, critérios de validação ou detalhes de engenharia. Não confunda uma dúvida conceitual com pedido de investigação. Evite jargão desnecessário. Entenda abreviações e erros de português sem constranger a pessoa. Não altere números, negações ou códigos. Quando houver duas leituras plausíveis, confirme o sentido. Não invente relatos ou emoções. Use a memória técnica somente quando responder à pergunta. Não afirme ter pesquisado agora: as notas são referências previamente revisadas.';
 const evidence={interpretacao:ground.interpretation?.text,memoriaTecnica:ground.knowledge,projeto:projectEvidence(p,i),orientacao:ground.found?ground.text.slice(0,1700):null,
  casos:ground.caseHits.filter(c=>ground.refs.includes(c.id)).slice(0,2).map(c=>({id:c.id,problema:c.problem,hipotese:c.cause,acao:c.action})),
  fontePublica:ground.web?.extract,perguntaDoHenry:invitation||undefined};
 const messages=[{role:'system',content:system}];
 for(const turn of turns.slice(-5))messages.push({role:'user',content:turn.q.slice(0,370)},{role:'assistant',content:turn.text.slice(0,540)});
 messages.push({role:'user',content:'Pergunta: '+q+'\n\nDados para a resposta: '+JSON.stringify(evidence).slice(0,6800)+'\n\nResponda à pergunta em português.'});
 return messages;
}
async function generateHenry(messages,onPartial){
 if(henryModel.native){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),32000);
  let session;
  try{
   session=await LanguageModel.create({...portugueseModelOptions,signal:controller.signal,initialPrompts:messages.slice(0,-1)});
   const answer=await session.prompt(messages.at(-1).content,{signal:controller.signal});
   if(typeof answer==='string'&&answer.trim())return {text:answer.trim(),engine:'IA do navegador'};
  }catch{}finally{clearTimeout(timer);session?.destroy()}
 }
 if(henryModel.state==='ready'){
  try{
   const answer=await workerRequest('generate',{messages},70000,onPartial);
   if(answer)return {text:answer,engine:'IA no aparelho'};
  }catch{}
 }
 return null;
}

function henryAnswerTerms(value){
 const families=[
  [/^(bloque|segreg|quarent|retenc|conter|conten|reter)/,'conter'],
  [/^(rotul|etiquet)/,'etiquetar'],[/^(rastre|identif)/,'rastrear'],
  [/^(chec|confer|verific)/,'conferir'],[/^(medic|medir|medid)/,'medir'],
  [/^(distint|diferenc|compar)/,'comparar'],[/^(evid|comprov)/,'evidencia'],
  [/^(recorr|reincid)/,'recorrencia'],[/^(hipot|supos)/,'hipotese']
 ];
 return new Set(terms(value).filter(w=>w.length>3).map(w=>families.find(([re])=>re.test(w))?.[1]||w.slice(0,5)));
}
function henrySupportedDraft(draft,q,turns,ground){
 if(!draft||!ground.found||typeof draft.text!=='string')return false;
 const answer=norm(draft.text),evidence=ground.text+' '+(ground.web?.extract||'');
 if(answer.length<25||/como (um )?modelo de linguagem|aqui esta uma frase|sou (uma|um) (ia|modelo)|system prompt|\[object object\]/.test(answer))return false;
 if(!/\b(de|da|do|na|no|em|para|uma|que|com|antes|apos|qual)\b/.test(answer))return false;
 const current=henryQuestionContext(q,turns);
 const prior=current.follow&&current.last?current.last.q+' '+current.last.text:'';
 const source=norm([q,evidence,prior].join(' '));
 const numbers=s=>s.match(/\d+(?:[.,]\d+)*(?:\s*%)?/g)||[];
 const suppliedNumbers=new Set(numbers(source));
 if(numbers(answer).some(n=>!suppliedNumbers.has(n)))return false;
 if(/causa (?:raiz )?(?:esta )?confirmada|eficacia (?:esta )?comprovada|pode encerrar|relatorio (?:foi )?aprovado/.test(answer))return false;
 const reference=henryAnswerTerms(evidence),proposed=henryAnswerTerms(draft.text);
 const common=[...proposed].filter(w=>reference.has(w)).length;
 return common>=3&&common/Math.max(1,proposed.size)>=0.42;
}
async function answerWithHenryModel(q,turns,p,i,ground,invitation){
 if(ground.exact||!ground.found||(!henryModel.native&&henryModel.state!=='ready'))return null;
 const draft=await generateHenry(henryMessages(q,turns,p,i,ground,invitation));
 return henrySupportedDraft(draft,q,turns,ground)?draft:null;
}
