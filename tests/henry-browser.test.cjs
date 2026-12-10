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
const testUser={uid:'qa-user',email:'qa@example.invalid',emailVerified:true};
const qaCompanies=[{id:'qa-company',name:'Empresa de teste',code:'QA'},{id:'qa-two',name:'Segunda empresa',code:'QB'}];
function projectRow(){
 let row=JSON.parse(sessionStorage.getItem('qa.project')||'null');
 if(!row){const p=makeSamples()[0];p.id='qa-project';p.code='8D-001';p.demo=false;p.rev=1;
  row={num:1,rev:1,body:JSON.stringify(p)};sessionStorage.setItem('qa.project',JSON.stringify(row))}
 return row;
}
const qaListeners=new Map();
const qaKey=(c,id)=>c==='qa-company'&&id==='qa-project'?'qa.project':'qa.created.'+c+'.'+id;
function qaRef(path=''){
 const [root,company,collection,id]=path.split('/');
 const key=collection==='sequence'?'qa.seq.'+company:qaKey(company,id);
 const read=()=>{
  if(root==='members')return {login:'qa',master:true};
  if(root==='directory')return Object.fromEntries(qaCompanies.map(c=>[c.id,c]));
  if(collection==='sequence')return Number(sessionStorage.getItem(key)||(company==='qa-company'?1:0));
  if(collection==='projects'&&!id){
   const rows=Object.keys(sessionStorage).filter(k=>k.startsWith('qa.created.'+company+'.')).map(k=>JSON.parse(sessionStorage.getItem(k)));
   if(company==='qa-company')rows.push(projectRow());
   return Object.fromEntries(rows.map(row=>[JSON.parse(row.body).id,row]));
  }
  return key==='qa.project'?projectRow():JSON.parse(sessionStorage.getItem(key)||'null');
 };
 const snap=()=>{const value=read();return {val:()=>value,exists:()=>value!==null}};
 const listeners=qaListeners.get(path)||new Set();qaListeners.set(path,listeners);
 return {child:child=>qaRef(path+'/'+child),push:()=>({key:'qa-'+Date.now()+'-'+Math.random().toString(36).slice(2)}),get:async()=>snap(),
  on:(name,fn)=>{listeners.add(fn);fn(snap());return fn},off:(name,fn)=>listeners.delete(fn),
  transaction:async edit=>{
   // Without a value listener, Firebase can start a project transaction from an empty cache.
   const local=collection==='projects'&&id&&!listeners.size?null:read();
   let value=edit(local);
   if(value===undefined)return {committed:false,snapshot:snap()};
   await Promise.resolve();
   const previous=read();
   if(JSON.stringify(local)!==JSON.stringify(previous))value=edit(previous);
   if(value===undefined)return {committed:false,snapshot:snap()};
   const create=collection==='projects'&&id&&!previous;
   if(create&&sessionStorage.getItem('qa.failOnce')==='1'){sessionStorage.removeItem('qa.failOnce');throw Error('Falha simulada antes da gravação')}
   sessionStorage.setItem(key,JSON.stringify(value));for(const fn of listeners)fn(snap());
   if(create&&sessionStorage.getItem('qa.loseAck')==='1'){sessionStorage.removeItem('qa.loseAck');throw Error('Resposta perdida após gravar')}
   return {committed:true,snapshot:snap()};
  }
 };
}
const qaAuth={currentUser:testUser,onAuthStateChanged(fn){queueMicrotask(()=>fn(testUser));return ()=>{}}};
const firebase={auth:()=>qaAuth,database:()=>({ref:qaRef})};
firebase.app=()=>firebase;firebase.initializeApp=()=>firebase;
`;

async function openTestApp(t) {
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
 const productionCloud=await readFile(path.join(publicDir,'cloud.js'),'utf8');
 await page.route('**/cloud.js*',route=>route.fulfill({contentType:'text/javascript',body:fakeCloud+'\n'+productionCloud}));
 await page.route('https://pt.wikipedia.org/**',route=>{
  searches.push(route.request().url());
  return route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},json:{query:{pages:[{pageid:17,title:'Jidoka',extract:'Jidoka permite interromper o processo ao detectar uma anomalia.'}]}}});
 });
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 return {page, errors, searches};
}

test('uma única aba mantém conversa, projeto e formulário no desktop e no celular',{timeout:120000},async t=>{
 const {page, errors, searches} = await openTestApp(t);
 const top=page.locator('#top [data-henry-open="top"]'),chat=page.locator('#henry-chat');
 const close=()=>chat.locator('.henry-close').click();
 async function ask(q,expected,mobile=false){
  await chat.locator('#henry-input').fill(q);
  if(mobile)await chat.locator('.henry-send').click();else await chat.locator('#henry-input').press('Enter');
  const question=chat.locator('.henry-line.mine').filter({has:page.getByText(q,{exact:true})}).last();
  const reply=question.locator('xpath=following-sibling::*[1]').locator('.henry-bubble');
  await reply.filter({hasText:expected}).waitFor();
 }
 await top.click();assert.equal(await top.count(),1);assert.equal(await page.locator('dialog[open]').count(),1);
 await ask('Recebemos 8 caixas rasgadas em 200','40.000 PPM');
 await ask('Na verdade foram 4 de 200','20.000 PPM');
 await ask('E em PPM?','4 de 200 unidades');
 await page.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('8indo.henry.personal')).length===3);
 await close();await page.reload();await top.click();
 assert.equal(await chat.locator('.henry-line.mine').count(),3);await close();
 await page.locator('[data-portal="open"][data-id="qa-company"]').click();
 await page.locator('#side [data-henry-open="personal"]').waitFor({state:'visible'});
 await page.locator('#side [data-henry-open="project"]').waitFor({state:'visible'});
 await top.click();
 await chat.locator('[data-henry-env="project"]').click();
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
 await chat.locator('[data-henry-env="project"]').click();
 assert.equal(await chat.locator('#henry-scope').inputValue(),'qa-project');
 assert.ok(await chat.locator('.henry-line.mine').count()>=2);await close();
 assert.equal(await field.inputValue(),'Rascunho local em andamento');
 await page.locator('[data-henry-open="stage"]').click();
 assert.equal(await page.locator('dialog[open]').count(),1);await close();
 await page.setViewportSize({width:320,height:690});await top.click();
 await chat.locator('[data-henry-env="project"]').click();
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
 await page.locator('#view [data-a="stat"][data-v="closed"]').waitFor();
 assert.equal(await page.locator('#view [data-a="stat"][data-v="closed"] strong').innerText(),'0');
 assert.ok((await page.locator('#view').innerText()).includes(example.code));
 await page.locator('[data-a="nav"][data-v="projects"]').first().click();
 await page.getByRole('button',{name:new RegExp(example.code)}).first().click();
 assert.match(await page.locator('#view').innerText(),/Exemplo 8D/);
 await page.locator('[data-portal="home"]').first().click();await top.click();
 await chat.locator('#henry-input').fill('Gere um exemplo de 8D para avaria em embalagem');await chat.locator('.henry-send').click();
 await chat.locator('[data-henry-company]').waitFor();await chat.locator('[data-henry-company]').selectOption('qa-two');await chat.locator('[data-henry-create]').click();
 await chat.getByRole('button',{name:'Abrir projeto'}).last().click();await page.locator('#view form[data-form="stage"]').waitFor();
 assert.match(await page.locator('#side').innerText(),/Segunda empresa/);
 assert.equal(await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.startsWith('qa.created.qa-two.')).length),1);
 await top.click();
 await ask('oq eh ishicawa?', 'Ishikawa');
 await ask('me da um exemplo', 'hipóteses');
 await ask('Preciso fazer exatamente cinco porques?', 'Não é obrigatório');
 await ask('Quais fontes você usa?', 'Minha memória técnica');
 assert.ok(await chat.locator('a[href="https://www.lean.org/lexicon-terms/5-whys/"]').count()>0);
 await close();
 for(const type of ['fish','why','plan','isnot','check']){
  await page.evaluate(type=>{const p=selected(),t=newTool(type,3);p.tools.push(t);toolId=t.id;stage=3;nav('tool')},type);
  const example=page.locator('#view [data-tool-example="'+type+'"]');
  const before=await page.evaluate(()=>JSON.stringify(selected()));
  await example.locator(':scope > summary').click();
  assert.match(await example.innerText(),/fictícios/);
  assert.match(await example.innerText(),/arqueamento/);
  assert.equal(await page.evaluate(()=>JSON.stringify(selected())),before);
  if(type==='why'){
   const draft=page.locator('[name="a0"]');await draft.fill('Hipótese real em rascunho');
   await example.locator(':scope > summary').click();await example.locator(':scope > summary').click();
   assert.equal(await draft.inputValue(),'Hipótese real em rascunho');
   await draft.fill('');await draft.evaluate(el=>delete el.closest('form').dataset.dirty);
  }else{
   await page.locator('[data-a="editrow"]').last().click();
   await page.locator('#modal [data-tool-example="'+type+'"] summary').click();
   assert.equal(await page.locator('#modal input, #modal textarea').first().inputValue(),'');
   await page.locator('#modal .closebtn').click();
  }
  await page.setViewportSize({width:320,height:690});
  assert.ok(await example.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.setViewportSize({width:1160,height:870});
 }
 assert.deepEqual(errors,[]);
});

test('linha do tempo D0 a D8 no desktop e no celular', {timeout: 45000}, async t => {
 const {page, errors} = await openTestApp(t);
 const guideButton = page.locator('#top [data-a="guide"]');
 const dialog = page.getByRole('dialog', {name: 'Guia do método 8D'});
 const panel = dialog.getByRole('tabpanel');
 const tabs = dialog.getByRole('tab');
 const selectedTab = dialog.getByRole('tab', {selected: true});
 await page.locator('[data-portal="open"][data-id="qa-company"]').click();
 const initialData = await page.evaluate(() => sessionStorage.getItem('qa.project'));
 await guideButton.click();
 assert.equal(await tabs.count(), 9);
 assert.match(await selectedTab.getAttribute('aria-label'), /^D4,.*Atual/);
 assert.match(await dialog.locator('.mg-route-head').innerText(), /3 de 8 concluídas/);
 const names = await page.evaluate(() => STAGES.map(s => s.name));
 for (let i = 0; i < 9; i++) {
   await tabs.nth(i).click();
   assert.equal(await panel.getByRole('heading', {level: 3}).innerText(), i ? names[i - 1] : 'Preparação e resposta inicial');
   assert.ok(await panel.locator('.mg-actions li').count() >= 2);
   assert.ok(await panel.locator('.mg-tools li').count() >= 1);
   assert.match(await panel.locator('.mg-case').innerText(), /Exemplo fictício/);
   assert.ok(await panel.getByRole('heading', {name: i === 8 ? 'Para encerrar' : 'Para avançar'}).isVisible());
   const fields = panel.locator('details').first();
   await fields.locator(':scope > summary').click();
   assert.deepEqual(await fields.locator('li').allTextContents(), await page.evaluate(i =>
     i ? STAGES[i - 1].fields : ['D0 · Resposta de emergência, se aplicável'], i));
 }
 await selectedTab.press('Home');
 assert.equal(await dialog.locator('.mg-prev').isDisabled(), true);
 await selectedTab.press('ArrowDown');
 assert.equal(await selectedTab.getAttribute('data-step'), '1');
 await dialog.locator('.mg-next').click();
 assert.equal(await selectedTab.getAttribute('data-step'), '2');
 await dialog.locator('.mg-prev').click();
 assert.equal(await selectedTab.getAttribute('data-step'), '1');
 await page.setViewportSize({width: 320, height: 640});
 await page.waitForFunction(() => document.querySelector('.mg-track')?.getAttribute('aria-orientation') === 'horizontal');
 await selectedTab.press('End');
 await selectedTab.press('ArrowLeft');
 assert.equal(await selectedTab.getAttribute('data-step'), '7');
 assert.ok(await dialog.evaluate(el => {
   const rect = el.getBoundingClientRect();
   const scroller = el.querySelector('.mg-rail-scroll').getBoundingClientRect();
   const active = el.querySelector('[aria-selected=true]').getBoundingClientRect();
   const panel = el.querySelector('[role=tabpanel]');
   return rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight
     && active.left >= scroller.left - 1 && active.right <= scroller.right + 1
     && panel.scrollWidth <= panel.clientWidth + 1 && panel.clientHeight >= 180;
 }));
 await dialog.locator('.mg-next').click();
 await dialog.getByRole('button', {name: 'Fechar guia', exact: true}).click();
 assert.equal(await dialog.count(), 0);
 await page.setViewportSize({width: 1160, height: 870});
 await guideButton.click();
 assert.equal(await selectedTab.getAttribute('data-step'), '4');
 await page.keyboard.press('Escape');
 assert.equal(await guideButton.evaluate(el => el === document.activeElement), true);
 assert.equal(await page.evaluate(() => sessionStorage.getItem('qa.project')), initialData);

 await page.locator('[data-portal="home"]').first().click();
 await page.locator('[data-portal="open"][data-id="qa-two"]').click();
 await page.setViewportSize({width: 390, height: 780});
 await guideButton.click();
 assert.equal(await selectedTab.getAttribute('data-step'), '1');
 assert.equal(await dialog.locator('.mg-current').count(), 0);
 assert.equal(await dialog.getByRole('tablist').getAttribute('aria-orientation'), 'horizontal');
 await dialog.getByRole('button', {name: 'Fechar', exact: true}).click();
 assert.deepEqual(errors, []);
});

async function openSampleTool(page, discipline, title) {
  await page.locator('[data-portal="open"][data-id="qa-company"]').click();
  await page.locator('button[data-a="open"][data-v="qa-project"]').first().click();
  await page.locator(`.stagebtn[data-v="${discipline - 1}"]`).click();
  await page.locator('.toolitem').filter({hasText: title}).click();
}

async function checkFishFamilies(figure, rows) {
  const groups = await figure.locator('.fish-family').evaluateAll(families => families.map(family => {
    const plate = family.querySelector('.fish-plate');
    const items = [...family.querySelectorAll('li')];
    return {
      name: plate.querySelector('span').textContent,
      count: Number(plate.querySelector('b').textContent),
      labels: items.map(item => item.textContent),
      readable: items.every(item => item.getBoundingClientRect().height > 0 &&
        item.getBoundingClientRect().top >= plate.getBoundingClientRect().bottom - 1 &&
        item.scrollWidth <= item.clientWidth + 1)
    };
  }));
  assert.equal(groups.length, 6);
  assert.equal(groups.reduce((sum, group) => sum + group.count, 0), rows.length);
  for (const group of groups) {
    const expected = rows.filter(row => row.family === group.name).map(row => row.label);
    assert.equal(group.count, expected.length);
    assert.deepEqual(group.labels, expected);
    assert.ok(group.readable, 'Hipóteses visíveis abaixo de ' + group.name);
  }
}

test('matriz 5W2H na edição, no celular e nos dois relatórios impressos', {timeout:45000}, async function planReport(t) {
  const {page, errors} = await openTestApp(t);
  await openSampleTool(page, 3, 'Plano de contenção');
  const table = page.getByRole('table', {name: 'Matriz 5W2H de Plano de contenção', exact: true});
  for (const name of ['O quê','Por quê','Onde','Quando','Quem','Como','Quanto custa','Situação']) {
    assert.equal(await table.getByRole('columnheader', {name, exact: true}).count(), 1);
  }
  assert.match(await table.innerText(), /Conferir os lotes segregados/);
  assert.equal(await table.locator('tbody td').nth(5).innerText(), 'Sem registro');
  const firstId = await table.locator('.plan-edit').getAttribute('data-v');
  await table.getByRole('button', {name: /Editar ação/}).click();
  const form = page.locator('#modal form[data-form="row"]');
  await form.locator('[name="v3"]').fill('2026-12-10');
  await form.locator('[name="v5"]').fill('Comparar referência <A> & <B>');
  await form.locator('[name="v6"]').fill('0');
  await form.getByRole('button', {name:'Salvar registro'}).click();
  await table.getByText('Comparar referência <A> & <B>').waitFor();
  assert.equal(await table.locator('.plan-edit').getAttribute('data-v'), firstId);
  assert.equal(await table.locator('time').innerText(), '10/12/2026');
  assert.equal(await table.locator('tbody td').nth(5).innerText(), '0');
  await page.getByRole('button', {name: 'Adicionar ação'}).click();
  await form.locator('[name="v0"]').fill('Conferir o segundo lote');
  await form.getByRole('button', {name:'Salvar registro'}).click();
  await table.getByText('Conferir o segundo lote').waitFor();
  assert.equal(await table.locator('tbody tr').count(), 2);
  await page.setViewportSize({width: 320, height: 690});
  const fits = await table.evaluate(el => {
    const s = el.parentElement;
    const bounds = s.getBoundingClientRect();
    return [...el.querySelectorAll('tbody th, tbody td')].every(cell => {
      const rect = cell.getBoundingClientRect();
      return rect.width > 0 && rect.left >= bounds.left-1 && rect.right <= bounds.right+1;
    }) && s.scrollWidth <= s.clientWidth+1 && document.documentElement.scrollWidth <= innerWidth+1;
  });
  assert.ok(fits, 'Todos os campos devem caber sem rolagem horizontal.');
  await page.locator('.plan-guide summary:visible').click();
  assert.equal(await page.locator('.plan-guide[open] dd:visible').count(), 7);
  await page.setViewportSize({width: 1360, height: 870});
  await page.evaluate(() => { window.print = () => window.dispatchEvent(new Event('beforeprint')); });
  await page.getByRole('button', {name:'Imprimir 5W2H / PDF'}).click();
  const print = page.locator('#print');
  await print.locator('.plan-print .plan-table').waitFor({state: 'attached'});
  assert.equal(await print.locator('.reportsec,button').count(), 0);
  assert.equal(await print.locator('.plan-table tbody tr').count(), 2);
  assert.match(await print.textContent(), /Empresa de teste/);
  await page.emulateMedia({media:'print'});
  assert.equal(await print.locator('.plan-scroll').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
  assert.equal(await print.locator('thead').evaluate(el=>getComputedStyle(el).display), 'table-header-group');
  await page.emulateMedia({media:'screen'});
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  assert.equal(await print.locator('*').count(), 0);
  await page.locator('#side [data-v="reports"]').click();
  await page.getByRole('button', {name:'Imprimir / PDF'}).click();
  await print.locator('.reportsec .plan-table tbody tr').last().waitFor({state:'attached'});
  assert.equal(await print.locator('.plan-print').count(), 0);
  assert.equal(await print.locator('.reportsec').count(), 9);
  assert.equal(await print.locator('.plan-table tbody tr').count(), 2);
  assert.equal(await print.locator('.fish-figure .fish-plate').count(), 6);
  assert.equal(await print.locator('button').count(), 0);
  const ids = await page.locator('g[id$="-assembly"]').evaluateAll(nodes => nodes.map(n=>n.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(errors, []);
});

test('Ishikawa filtra as seis famílias e reflete as hipóteses do projeto', {timeout:45000}, async function fishFamilies(t) {
  const {page, errors} = await openTestApp(t);
  await openSampleTool(page, 4, 'Mapa de causas do picking');
  const figure = page.locator('#view .fish-figure');
  assert.equal(await figure.getByRole('button').count(), 6);
  const currentProblem = await page.evaluate(()=>selected().problem);
  assert.equal(await figure.locator('figcaption strong').innerText(), currentProblem);
  const before = await page.evaluate(()=>JSON.stringify(getTool(selected()).rows));
  await figure.getByRole('button', {name:'Máquina, 1 hipótese', exact:true}).press('Enter');
  assert.equal(await figure.locator('[aria-pressed=true]').getAttribute('data-v'), 'Máquina');
  assert.equal(await page.locator('#view .datarow').count(), 1);
  assert.match(await page.locator('#view .datarow').innerText(), /reimpressão/);
  assert.equal(await page.evaluate(()=>JSON.stringify(getTool(selected()).rows)), before);
  await checkFishFamilies(figure, JSON.parse(before));
  await page.setViewportSize({width: 320, height: 690});
  await figure.locator('.fish-tall').waitFor();
  assert.equal(await figure.locator('.fish-wide').isVisible(), false);
  for (const plate of await figure.getByRole('button').all()) {
    const box = await plate.boundingBox();
    assert.ok(box && box.height >= 44 && box.x >= 0 && box.x + box.width <= 320);
  }
  await figure.getByRole('button', {name:'Material, 0 hipóteses', exact:true}).click();
  await page.getByText('Nenhuma hipótese registrada nesta família.').waitFor();
  await page.getByRole('button', {name:'Adicionar hipótese'}).click();
  const form = page.locator('#modal form[data-form="row"]');
  assert.equal(await form.locator('[name="family"]').inputValue(), 'Material');
  await form.locator('[name="label"]').fill('Adesivo do lote de etiquetas sob avaliação');
  await form.getByRole('button', {name:'Salvar registro'}).click();
  await figure.getByRole('button', {name:'Material, 1 hipótese', exact:true}).waitFor();
  assert.equal(await page.locator('#view .datarow').count(), 1);
  await page.getByRole('button', {name:'Todas as famílias'}).click();
  assert.equal(await page.locator('#view .datarow').count(), 4);
  assert.equal(await figure.locator('[aria-pressed=true]').count(), 0);
  await page.getByRole('button', {name:'Voltar à etapa'}).click();
  const draft = page.locator('form[data-form="stage"] textarea').first();
  await draft.fill('Conferir o lote de etiquetas no posto');
  await page.getByRole('button', {name:'Salvar rascunho'}).click();
  await page.getByText('Rascunho salvo.', {exact:true}).waitFor();
  await page.reload();
  await openSampleTool(page, 4, 'Mapa de causas do picking');
  assert.equal(await page.locator('#view .datarow').filter({hasText:'Adesivo do lote de etiquetas sob avaliação'}).count(), 1);
  await page.locator('#view .datarow').filter({hasText:'Adesivo do lote de etiquetas sob avaliação'}).getByRole('button', {name:'Editar'}).click();
  const multiline = 'A etiqueta do lote <A> & <B> permanece no posto.\nReferência ' + 'Q7'.repeat(48);
  await form.locator('[name="label"]').fill(multiline);
  await form.locator('[name="family"]').selectOption('Método');
  await form.getByRole('button', {name:'Salvar registro'}).click();
  await figure.getByRole('button', {name:'Método, 2 hipóteses', exact:true}).waitFor();
  const updated = await page.evaluate(()=>getTool(selected()).rows);
  await figure.getByRole('button', {name:'Máquina, 1 hipótese', exact:true}).click();
  await checkFishFamilies(figure, updated);
  await page.getByRole('button', {name:'Voltar à etapa'}).click();
  assert.equal(await draft.inputValue(), 'Conferir o lote de etiquetas no posto');
  await page.setViewportSize({width:1360,height:870});
  await page.locator('#side [data-v="reports"]').click();
  const report = page.locator('#view .reportsec .fish-figure');
  await checkFishFamilies(report, updated);
  const reportText = await report.locator('..').textContent();
  assert.equal(reportText.split(multiline).length - 1, 1);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({media:'print'});
  await checkFishFamilies(page.locator('#print .fish-figure'), updated);
  assert.deepEqual(errors, []);
});

test('gravações concorrentes preservam a versão salva e o texto do formulário', async t => {
  const {page, errors} = await openTestApp(t);
  await openSampleTool(page, 4, 'Mapa de causas do picking');
  await page.getByRole('button', {name:'Adicionar hipótese'}).click();
  const form = page.locator('#modal form[data-form="row"]');
  await form.locator('[name="label"]').fill('TESTE');

  const race = await page.evaluate(async () => {
    const p = selected();
    const titles = ['Investigação do turno A', 'Investigação do turno B'];
    const writes = await Promise.allSettled(titles.map(title => cloudProjects(tenant.id, {...p, title})));
    const row = projectRow();
    const winner = writes.findIndex(write => write.status === 'fulfilled');
    return {
      statuses: writes.map(write => write.status).sort(),
      rejected: writes.find(write => write.status === 'rejected')?.reason.message,
      savedTitle: JSON.parse(row.body).title, winningTitle: titles[winner],
      revision: row.rev, number: row.num, body: row.body
    };
  });
  assert.deepEqual(race.statuses, ['fulfilled', 'rejected']);
  assert.match(race.rejected, /atualizado em outra tela/);
  assert.equal(race.savedTitle, race.winningTitle);
  assert.equal(race.revision, 2);
  assert.equal(race.number, 1);
  await form.getByRole('button', {name:'Salvar registro'}).click();
  await page.locator('#form-error').filter({hasText:/atualizado em outra tela/}).waitFor();
  assert.equal(await form.locator('[name="label"]').inputValue(), 'TESTE');
  assert.equal(await page.evaluate(() => projectRow().body), race.body);
  assert.equal(await page.evaluate(() => qaListeners.get('companies/qa-company/projects/qa-project').size), 0);
  assert.deepEqual(errors, []);
});

test('consultar, ditar e salvar os campos da etapa no projeto existente', {timeout:75000}, async t=>{
 const {page,errors}=await openTestApp(t);
 await page.evaluate(()=>{
  class LocalSpeech{
   get processLocally(){return true} set processLocally(v){window.qaLocalVoice=v}
   static async available(){return window.qaLanguage||'downloadable'}
   static async install(){window.qaLanguage='available';return true}
   start(){this.onresult({resultIndex:0,results:[Object.assign([{transcript:'Doca 2 no turno B'}],{isFinal:true})]});this.onend()}
   abort(){}
  }
  window.SpeechRecognition=LocalSpeech;
 });
 const project=()=>page.evaluate(()=>JSON.parse(JSON.parse(sessionStorage.getItem('qa.project')).body));
 const open=async()=>{
  await page.locator('[data-portal="open"][data-id="qa-company"]').click();
  await page.locator('button[data-a="open"][data-v="qa-project"]').first().click();
 };
 await open();
 for(let i=0;i<8;i++){
  await page.locator('.stagebtn[data-v="'+i+'"]').click();
  assert.equal(await page.getByRole('button',{name:'Preencher com Henry',exact:true}).isVisible(),true);
 }
 await page.locator('.stagebtn[data-v="1"]').click();
 const form=page.locator('form[data-form="stage"]'),chat=page.locator('#henry-chat');
 const consult=page.getByRole('button',{name:'Consultar Henry',exact:true});
 const fill=page.getByRole('button',{name:'Preencher com Henry',exact:true});
 const send=async q=>{
  await chat.locator('#henry-input').fill(q);await chat.locator('.henry-send').click();
  const mine=chat.locator('.henry-line.mine').filter({has:page.getByText(q,{exact:true})}).last();
  return mine.locator('xpath=following-sibling::*[1]');
 };
 const before=await project();
 await consult.click();await chat.locator('#henry-stage-label').filter({hasText:'D2'}).waitFor();
 const guidance=await send('O que falta nesta etapa?');
 await guidance.locator('.henry-bubble').filter({hasText:'D2'}).waitFor();
 assert.equal(await guidance.locator('[data-henry-apply]').count(),0);
 await chat.locator('.henry-close').click();
 assert.deepEqual((await project()).steps,before.steps);
 await form.locator('[name="f1"]').fill('Duas fitas tensionadas por pallet');
 await fill.click();await chat.locator('#henry-stage-field').selectOption('2');
 await chat.getByRole('button',{name:'Ditar',exact:true}).click();
 await chat.getByRole('button',{name:'Baixar português',exact:true}).click();
 await chat.getByRole('button',{name:'Ditar',exact:true}).click();
 assert.equal(await chat.locator('#henry-input').inputValue(),'Doca 2 no turno B');
 assert.equal(await page.evaluate(()=>window.qaLocalVoice),true);
 assert.equal(await chat.getByText('Doca 2 no turno B',{exact:true}).count(),0);
 await chat.locator('#henry-stage-field').selectOption('');
 const proposal=await send('Preencha a D2: defeito: cinta frouxa; local: Doca 2 no turno B; quantidade: 3 de 80 pallets');
 const apply=proposal.getByRole('button',{name:'Aplicar e salvar na D2'});
 await apply.waitFor();assert.equal(await proposal.locator('dt').count(),3);
 assert.equal((await project()).steps[1].values[0],before.steps[1].values[0]);
 await apply.click();
 await proposal.getByText('Rascunho salvo na D2.').waitFor();
 await chat.locator('.henry-close').click();
 const saved=await project();
 assert.deepEqual(Array.from({length:4},(_,j)=>saved.steps[1].values[j]),['cinta frouxa','Duas fitas tensionadas por pallet','Doca 2 no turno B','3 de 80 pallets']);
 assert.equal(saved.steps[1].done,false);assert.equal(saved.steps[0].done,true);
 assert.deepEqual(saved.tools,before.tools);
 assert.equal(await form.locator('[name="f3"]').inputValue(),'3 de 80 pallets');
 await page.reload();await open();await page.locator('.stagebtn[data-v="1"]').click();
 assert.equal(await form.locator('[name="f2"]').inputValue(),'Doca 2 no turno B');
 await fill.click();const revised=await send('Registre local: Doca 4');
 const button=revised.getByRole('button',{name:'Aplicar e salvar na D2'});await button.waitFor();
 await page.evaluate(async()=>{
  const ref=firebase.database().ref('companies/qa-company/projects/qa-project');
  await ref.transaction(row=>{
   const p=JSON.parse(row.body);p.steps[1].values[2]='Doca 6 registrada por outro operador';p.rev=row.rev+1;
   return {...row,rev:p.rev,body:JSON.stringify(p)};
  });
 });
 await button.click();await revised.getByRole('alert').filter({hasText:'Outra pessoa alterou'}).waitFor();
 assert.equal((await project()).steps[1].values[2],'Doca 6 registrada por outro operador');
 await chat.locator('#henry-scope').selectOption('');
 assert.equal(await chat.locator('#henry-stage-settings').isVisible(),false);
 assert.equal(await chat.locator('[data-henry-apply]').count(),0);
 assert.deepEqual(errors,[]);
});

test('Henry aplica propostas das cinco ferramentas no projeto escolhido', async t=>{
 const {page,errors}=await openTestApp(t);
 await page.locator('[data-portal="open"][data-id="qa-company"]').click();
 await page.locator('#side [data-henry-open="project"]').click();
 const chat=page.locator('#henry-chat');
 await chat.locator('#henry-scope').selectOption('qa-project');
 for(const q of ['Adicione mais causas ao Ishikawa da D4','Crie novos 5 prques na D4','Preencha um 5W2H na D5','Crie uma folha de verificação na D6','Crie É / Não é na D2']){
  await chat.locator('#henry-input').fill(q);
  await chat.locator('.henry-send').click();
  await chat.locator('[data-henry-tool]').last().click();
  await chat.getByText('Salvo na ferramenta do projeto.',{exact:true}).last().waitFor();
  await page.waitForFunction(()=>!document.querySelector('[data-henry-tool]'));
 }
 const saved=await page.evaluate(()=>JSON.parse(JSON.parse(sessionStorage.getItem('qa.project')).body));
 const turns=saved.chats.filter(c=>c.toolApplied);
 assert.equal(turns.length,5);
 for(const turn of turns){
  const d=turn.toolDraft,tool=saved.tools.find(t=>t.id===(d.target||d.proposal.id));
  assert.equal(tool.stage,turn.stage);
  if(tool.type==='why'){assert.equal(tool.answers.filter(Boolean).length,5);assert.equal(tool.verdict,'Em análise')}
  else assert.ok(tool.rows.length>=d.proposal.rows.length);
 }
 assert.deepEqual(errors,[]);
});

test('Henry por projeto fica separado no menu e abre o projeto escolhido', async t=>{
 const {page,errors}=await openTestApp(t);
 await page.locator('[data-portal="open"][data-id="qa-company"]').click();
 await page.locator('#side [data-henry-open="project"]').waitFor({state:'visible'});
 await page.locator('#side [data-henry-open="project"]').click();
 const project=page.getByRole('combobox',{name:'Projeto da conversa'});
 await project.selectOption('qa-project');
 await page.locator('#henry-input').fill('Adicionar mais causas ao Ishikawa da D4');
 await page.locator('.henry-send').click();
 await page.locator('[data-henry-tool]').waitFor();
 assert.equal(await project.inputValue(),'qa-project');
 assert.deepEqual(errors,[]);
});

test('cancelar preserva o projeto e confirmar o exclui da lista após recarregar',async t=>{
 const {page}=await openTestApp(t);
 const open=()=>page.getByRole('button',{name:'Abrir painéis'}).first().click();
 const projects=()=>page.getByRole('button',{name:/^Projetos 8D/}).click();
 const remove=()=>page.getByRole('button',{name:'Excluir',exact:true}).click();
 await open();await projects();await remove();
 assert.match(await page.getByRole('dialog').innerText(),/8D-001/);
 await page.getByRole('button',{name:'Cancelar'}).click();
 await remove();
 await page.getByRole('dialog').getByRole('button',{name:'Excluir projeto',exact:true}).click();
 await page.getByText('Projeto excluído.',{exact:true}).waitFor();
 await page.reload();await open();await projects();
 assert.equal(await page.getByRole('button',{name:'Excluir',exact:true}).count(),0);
});
