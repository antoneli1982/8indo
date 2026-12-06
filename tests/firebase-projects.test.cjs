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
});
