import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { createHash,randomBytes } from 'node:crypto';
test('Master, isolamento entre empresas, gravação concorrente e recuperação de conta',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'quality8d-test-'));
 process.env.PROJECT_STORE='sqlite';process.env.DATA_DIR=dir;process.env.APP_ORIGIN='http://localhost:8080';delete process.env.SMTP_HOST;
 const {handle}=await import('./server.mjs'),db=new DatabaseSync(path.join(dir,'empresas.sqlite'));
 async function call(url,data,cookie=''){const req=Readable.from(data?[Buffer.from(JSON.stringify(data))]:[]);Object.assign(req,{method:data?'POST':'GET',url,headers:{cookie,origin:process.env.APP_ORIGIN},socket:{remoteAddress:'test'}});const h={};let body;const res={statusCode:200,setHeader(k,v){h[k]=v},end(b){body=JSON.parse(b)}};await handle(req,res);return {status:res.statusCode,body,cookie:h['Set-Cookie']?.split(';')[0]}}
 const master=db.prepare('select * from users where master=1').get();assert.equal(master.email,'antoneli.engenheiro@gmail.com');
 const grant=()=>{const t=randomBytes(32).toString('hex');db.prepare('insert into resets values(?,?,?)').run(createHash('sha256').update(t).digest('hex'),master.id,Date.now()+60000);return t};
 const token=grant(),password='Teste temporário 471';assert.equal((await call('/api/reset',{token,password})).status,200);assert.equal((await call('/api/reset',{token,password})).status,400);
 assert.equal((await call('/api/companies')).status,401);
 const m=(await call('/api/login',{login:'iVaN.AnToNeLi',password})).cookie;assert.ok(m);
 const create=(code,login)=>call('/api/company',{name:'Empresa '+code,code,login,password,email:login+'@example.test'},m);
 const a=(await create('T1','time.um')).body.id,b=(await create('T2','time.dois')).body.id;assert.ok(a&&b);assert.equal((await create('T3','time.um')).status,409);
 const client=(await call('/api/login',{login:'TIME.UM',password})).cookie;
 assert.equal((await call('/api/companies',null,client)).body.length,1);assert.equal((await call('/api/companies',null,m)).body.length,2);
 const project={id:'project-one',title:'8D teste',rev:0,demo:false,steps:Array(8).fill({})};const route=c=>'/api/companies/'+c+'/projects';
 assert.equal((await call(route(a),project,client)).status,200);assert.equal((await call(route(a),project,client)).status,409);assert.equal((await call(route(b),null,client)).status,403);assert.equal((await call(route(b),project,client)).status,403);assert.equal((await call(route(b),null,m)).body.length,0);assert.equal((await call(route(a),null,m)).body.length,1);
 assert.equal((await call('/api/user',{company:a,login:'terceiro',email:'novo@example.test',password},client)).status,403);
 assert.equal((await call('/api/user',{company:a,login:'terceiro',email:'novo@example.test',password},m)).status,200);
 assert.equal((await call('/api/reset',{token:grant(),password:'Outro teste 3999'})).status,200);assert.equal((await call('/api/me',null,m)).status,401);
 db.close();
});
