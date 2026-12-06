'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const {chromium}=require('playwright-core');

const publicDir=path.resolve(__dirname,'../public');
const mime={'.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.css':'text/css','.woff2':'font/woff2'};
const fakeCloud = `
const masterMail='qa@example.invalid',masterLogin='qa';
const testUser={uid:'qa-user',email:masterMail};
function projectRow(){
 let row=JSON.parse(sessionStorage.getItem('qa.project')||'null');
 if(!row){const p=makeSamples()[0];p.id='qa-project';p.code='8D-001';p.demo=false;p.rev=1;
  row={num:1,rev:1,body:JSON.stringify(p)};sessionStorage.setItem('qa.project',JSON.stringify(row));}
 return row;
}
const qaListeners=new Map();
const qaKey=(c,id)=>c==='qa-company'&&id==='qa-project'?'qa.project':'qa.created.'+c+'.'+id;
function qaRef(path=''){
 const [,company,,id]=path.split('/');
 const key=qaKey(company,id);
 const read=()=>key==='qa.project'?projectRow():JSON.parse(sessionStorage.getItem(key)||'null');
 const snap=()=>({val:read});
 const listeners=qaListeners.get(key)||new Set();qaListeners.set(key,listeners);
 return {push:()=>({key:'qa-'+Date.now()+'-'+Math.random().toString(36).slice(2)}),get:async()=>snap(),
   on:(name,fn)=>{listeners.add(fn);fn(snap());return fn},off:(name,fn)=>listeners.delete(fn),
   transaction:async edit=>{const row=edit(read());
    if(row){sessionStorage.setItem(key,JSON.stringify(row));for(const fn of listeners)fn(snap())}
    return {committed:!!row,snapshot:snap()}}
 };
}
const firebase={auth:()=>({currentUser:testUser}),database:()=>({ref:qaRef})};
async function apiCall(route,p){
 if(route==='me')return {login:'qa',master:true};
 if(route==='companies')return [{id:'qa-company',name:'Empresa de teste',code:'QA'},{id:'qa-two',name:'Segunda empresa',code:'QB'}];
 const [,company,projects]=route.split('/');
 if(projects==='projects'){
  if(!p){const rows=Object.keys(sessionStorage).filter(k=>k.startsWith('qa.created.'+company+'.')).map(k=>JSON.parse(sessionStorage.getItem(k)));
   if(company==='qa-company')rows.push(projectRow());return rows.map(row=>JSON.parse(row.body))}
  if(sessionStorage.getItem('qa.failOnce')==='1'){sessionStorage.removeItem('qa.failOnce');throw Error('Falha simulada antes da gravação')}
  const key=qaKey(company,p.id),old=JSON.parse(sessionStorage.getItem(key)||'null');
  if(old&&old.rev!==p.rev)throw Error('Conflito de revisão');
  const num=old?.num||Number(sessionStorage.getItem('qa.seq')||1)+1;
  sessionStorage.setItem('qa.seq',String(num));
  const info={rev:p.rev+1,code:'8D-'+String(num).padStart(3,'0'),updated:new Date().toISOString()};
  sessionStorage.setItem(key,JSON.stringify({num,rev:info.rev,body:JSON.stringify({...p,...info})}));
  if(sessionStorage.getItem('qa.loseAck')==='1'){sessionStorage.removeItem('qa.loseAck');throw Error('Resposta perdida após gravar')}
  return info;
 }
 throw Error('Rota inesperada no teste: '+route);
}
`;

test('uma única aba mantém conversa, projeto e formulário no desktop e no celular',{timeout:120000},async t=>{
 const server=http.createServer(async(req,res)=>{
  try{
   const target=new URL(req.url,'http://localhost').pathname;
   const file=path.resolve(publicDir,'.'+(target==='/'?'/index.html':target));
   if(!file.startsWith(publicDir+path.sep)){res.writeHead(403);res.end();return}
   const body=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(body);
  }catch{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 t.after(()=>browser.close());
 const context=await browser.newContext({viewport:{width:1160,height:870}});
 const page=await context.newPage();page.setDefaultTimeout(9500);
 const errors=[],searches=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://www.gstatic.com/**',route=>route.fulfill({contentType:'text/javascript',body:''}));
 await page.route('**/cloud.js*',route=>route.fulfill({contentType:'text/javascript',body:fakeCloud}));
 await page.route('https://pt.wikipedia.org/**',route=>{
  searches.push(route.request().url());
  return route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},json:{query:{pages:[{pageid:17,title:'Jidoka',extract:'Jidoka permite interromper o processo ao detectar uma anomalia.'}]}}});
 });
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 const top=page.locator('#top [data-henry-open="top"]'),chat=page.locator('#henry-chat');
 const close=()=>chat.locator('.henry-close').click();
 async function ask(q,expected,mobile=false){
  await chat.locator('#henry-input').fill(q);
  if(mobile)await chat.locator('.henry-send').click();else await chat.locator('#henry-input').press('Enter');
  await chat.locator('.henry-line:not(.mine) .henry-bubble').filter({hasText:expected}).last().waitFor();
 }
 await top.click();assert.equal(await top.count(),1);assert.equal(await page.locator('dialog[open]').count(),1);
 await ask('Recebemos 8 caixas rasgadas em 200','40.000 PPM');
 await ask('Na verdade foram 4 de 200','20.000 PPM');
 await ask('E em PPM?','4 de 200 unidades');
 await page.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('8indo.henry.personal')).length===3);
 await close();await page.reload();await top.click();
 assert.equal(await chat.locator('.henry-line.mine').count(),3);await close();
 await page.locator('[data-portal="open"][data-id="qa-company"]').click();await top.click();
 assert.equal(await chat.locator('.henry-line.mine').count(),0);
 await chat.locator('#henry-scope').selectOption('qa-project');
 await ask('Faça uma análise profunda do projeto','Próxima verificação');
 await page.waitForFunction(()=>JSON.parse(JSON.parse(sessionStorage.getItem('qa.project')).body).chats.length===1);
 await ask('O que é jidoka no lote PRIVADO-884?','Jidoka permite');
 assert.equal(searches.length,1);assert.equal(new URL(searches[0]).searchParams.get('titles'),'Jidoka');assert.ok(!searches[0].includes('PRIVADO'));
 await close();
 await page.locator('button[data-a="open"][data-v="qa-project"]').first().click();
 const field=page.locator('[data-form="stage"] textarea').first();
 await field.fill('Rascunho local em andamento');await top.click();
 assert.equal(await chat.locator('#henry-scope').inputValue(),'qa-project');
 assert.ok(await chat.locator('.henry-line.mine').count()>=2);await close();
 assert.equal(await field.inputValue(),'Rascunho local em andamento');
 await page.locator('[data-henry-open="stage"]').click();
 assert.equal(await page.locator('dialog[open]').count(),1);await close();
 await page.setViewportSize({width:320,height:690});await top.click();
 assert.ok(await chat.evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1}));
 await ask('Quem lidera o projeto?','Ana Martins',true);
 await close();assert.equal(await field.inputValue(),'Rascunho local em andamento');
 await page.setViewportSize({width:1160,height:870});await top.click();
 await ask('Me explica o que é o OD','letra O');await ask('o segundo','D0, ou disciplina zero');
 await chat.locator('#henry-input').fill('Monte um exemplo completo de 8D para troca de etiquetas');
 await page.evaluate(()=>sessionStorage.setItem('qa.failOnce','1'));
 await chat.locator('.henry-send').click();
 await chat.getByRole('button',{name:'Tentar salvar o projeto'}).waitFor();
 await page.evaluate(()=>sessionStorage.setItem('qa.loseAck','1'));
 await chat.getByRole('button',{name:'Tentar salvar o projeto'}).click();
 const openReport=chat.getByRole('button',{name:'Ver relatório 8D'}).last();await openReport.waitFor();await openReport.click();
 await page.locator('#view .reportsec').nth(8).waitFor();
 const example=await page.evaluate(()=>{
  const keys=Object.keys(sessionStorage).filter(k=>k.startsWith('qa.created.qa-company.'));
  const p=JSON.parse(JSON.parse(sessionStorage.getItem(keys[0])).body);
  const imported=cleanImport(structuredClone(p));
  return {count:keys.length,fields:p.steps.flatMap(x=>Object.keys(x.values)).length,importOK:imported.tools.length,code:p.code,title:p.title};
 });
 assert.equal(example.count,1);assert.equal(example.fields,29);assert.ok(example.importOK>=5);
 assert.match(await page.locator('#view').innerText(),/Quantidades, ensaios e decisões são simulados/);
 await page.reload();await page.locator('[data-portal="open"][data-id="qa-company"]').click();
 await page.locator('[data-a="nav"][data-v="projects"]').first().click();
 await page.getByRole('button',{name:new RegExp(example.code)}).first().click();
 assert.match(await page.locator('#view').innerText(),/Exemplo 8D/);
 await page.locator('[data-portal="home"]').first().click();await top.click();
 await chat.locator('#henry-input').fill('Gere um exemplo de 8D para avaria em embalagem');await chat.locator('.henry-send').click();
 await chat.locator('[data-henry-company]').waitFor();await chat.locator('[data-henry-company]').selectOption('qa-two');await chat.locator('[data-henry-create]').click();
 await chat.getByRole('button',{name:'Abrir projeto'}).last().click();await page.locator('#view form[data-form="stage"]').waitFor();
 assert.match(await page.locator('#side').innerText(),/Segunda empresa/);
 assert.equal(await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.startsWith('qa.created.qa-two.')).length),1);
 assert.deepEqual(errors,[]);
});
