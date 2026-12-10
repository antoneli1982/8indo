'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {initializeTestEnvironment} = require('@firebase/rules-unit-testing');

const root = path.resolve(__dirname, '..');
const source = readFileSync(path.join(root, 'public/cloud.js'), 'utf8');
const rules = readFileSync(path.join(root, 'database.rules.json'), 'utf8');

function openClient(env, uid) {
  const database = env.authenticatedContext(uid, {email: uid + '@example.invalid', email_verified: true}).database();
  const firebase = {
    initializeApp() {},
    auth: () => ({onAuthStateChanged(callback) { queueMicrotask(callback); return () => {}; }}),
    database: () => database
  };
  return vm.runInNewContext(source + '\ncloudProjects', {firebase}, {filename:'cloud.js'});
}

test('Firebase salva com cache vazio e protege a edição concorrente', {timeout:45000}, async t => {
  const env = await initializeTestEnvironment({
    projectId: 'demo-8indo', database: {host:'127.0.0.1', port:9000, rules}
  });
  t.after(() => env.cleanup());
  const company = 'empresa-teste';
  await env.withSecurityRulesDisabled(ctx => ctx.database().ref('members').update({
    ana: {company}, carlos: {company}
  }));
  const ana = openClient(env, 'ana');
  const carlos = openClient(env, 'carlos');
  const first = await ana(company, {id:'arqueamento', title:'Arqueamento', rev:0, tools:[{type:'fish', rows:[]}]});
  assert.equal(first.code, '8D-001');
  assert.equal(first.rev, 1);

  const [draft] = await carlos(company);
  draft.tools[0].rows.push({id:'h1', family:'Método', label:'TESTE'});
  const edited = await carlos(company, draft);
  assert.equal(edited.rev, 2);
  assert.equal(edited.code, first.code);
  const [current] = await ana(company);
  assert.equal(current.tools[0].rows[0].label, 'TESTE');

  const writers = [ana, carlos];
  const titles = ['Turno A', 'Turno B'];
  const writes = await Promise.allSettled(writers.map((save, i) => save(company, {...current, title:titles[i]})));
  assert.deepEqual(writes.map(w => w.status).sort(), ['fulfilled','rejected']);
  assert.match(writes.find(w => w.status === 'rejected').reason.message, /atualizado em outra tela/);
  const [saved] = await carlos(company);
  assert.equal(saved.title, titles[writes.findIndex(w => w.status === 'fulfilled')]);
  assert.equal(saved.rev, 3);
  assert.equal(saved.code, first.code);
  assert.equal(saved.tools[0].rows.length, 1);
  await assert.rejects(ana(company,current,true),/atualizado em outra tela/);
  await ana(company,saved,true);
  assert.equal((await carlos(company)).length,0);
  await assert.rejects(carlos(company,saved),/excluído/);
  const next=await ana(company,{id:'novo',title:'Novo',rev:0});
  assert.equal(next.code,'8D-002');
});

function openHenryClient(env,uid){
 const database=env.authenticatedContext(uid,{email:uid+'@example.invalid',email_verified:true}).database();
 const firebase={database:()=>database,auth:()=>({currentUser:{uid}})};
 const scope=vm.createContext({firebase,operator:{login:uid}});
 for(const file of ['model','forms','henry-history','henry-formulario']){
  vm.runInContext(readFileSync(path.join(root,'public',file+'.js'),'utf8'),scope,{filename:file+'.js'});
 }
 return scope.saveHenryStage;
}
test('dois consultores podem preencher campos distintos e uma proposta repetida é idempotente', {timeout:45000},async t=>{
 const env=await initializeTestEnvironment({projectId:'demo-8indo',database:{host:'127.0.0.1',port:9000,rules}});
 t.after(()=>env.cleanup());
 const company='consultoria',project='p-d2';
 const initial={id:project,rev:1,ford:true,chats:[],steps:Array.from({length:8},()=>({values:{},done:true,review:'revisado'}))};
 await env.withSecurityRulesDisabled(async ctx=>{
  const database=ctx.database();
  await database.ref('members').update({lia:{company},bia:{company}});
  await database.ref('companies/'+company+'/projects/'+project).set({num:1,rev:1,body:JSON.stringify(initial)});
 });
 function propose(uid,id,field,value,base=''){
  const save=openHenryClient(env,uid),turn={id,at:new Date().toISOString(),stage:1,q:'Preencher D2',text:'Proposta',author:uid};
  return ()=>save({uid,company,project},1,turn,{edits:[{field,base,value}],rates:null});
 }
 const defect=propose('lia','p1',0,'Cinta frouxa'),place=propose('bia','p2',2,'Doca 3');
 await Promise.all([defect(),place()]);
 const again=await defect();
 assert.equal(again.rev,3);assert.equal(again.chats.length,2);
 assert.equal(again.steps[1].values[0],'Cinta frouxa');assert.equal(again.steps[1].values[2],'Doca 3');
 assert.equal(again.steps[0].done,true);assert.equal(again.steps[1].done,false);
 await assert.rejects(propose('bia','p3',2,'Doca 4'),/Outra pessoa alterou/);
 const latest=await propose('bia','p4',2,'Doca 4','Doca 3')();assert.equal(latest.steps[1].values[2],'Doca 4');
});
