import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes,randomUUID,createHash,scrypt,timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { readFile,mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),derive=promisify(scrypt),env=process.env;
const origin=new URL(env.APP_ORIGIN||'http://localhost:8080').origin,secure=origin.startsWith('https:');
if(!secure&&!['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname))throw Error('Configure APP_ORIGIN com HTTPS.');
const dir=env.DATA_DIR||path.join(root,'data');await mkdir(dir,{recursive:true});
const db=new DatabaseSync(path.join(dir,'empresas.sqlite'));db.exec(`
PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS companies(id TEXT PRIMARY KEY,code TEXT UNIQUE NOT NULL,name TEXT NOT NULL,logo TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,login TEXT UNIQUE NOT NULL,email TEXT UNIQUE NOT NULL,pw TEXT NOT NULL,company TEXT REFERENCES companies(id),master INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user TEXT REFERENCES users(id),expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS resets(token TEXT PRIMARY KEY,user TEXT REFERENCES users(id),expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS projects(company TEXT REFERENCES companies(id),id TEXT,rev INTEGER,num INTEGER,body TEXT,PRIMARY KEY(company,id),UNIQUE(company,num));`);
const cloud=env.PROJECT_STORE==="sqlite"?null:await import("./firebase-store.mjs");
const one=(sql,...v)=>db.prepare(sql).get(...v),all=(sql,...v)=>db.prepare(sql).all(...v),run=(sql,...v)=>db.prepare(sql).run(...v);
function atomic(f){db.exec('BEGIN IMMEDIATE');try{const v=f();db.exec('COMMIT');return v}catch(e){db.exec('ROLLBACK');throw e}}
const norm=v=>String(v||'').trim().toLowerCase(),hash=v=>createHash('sha256').update(v).digest('hex'),token=()=>randomBytes(32).toString('hex');
const fail=(status,msg)=>{throw Object.assign(Error(msg),{status})};
async function password(v,s=randomBytes(16).toString('hex')){return s+':'+(await derive(v,s,64)).toString('hex')}
const dummy=await password(token());
if(!one('select id from users where master=1'))run('insert into users values(?,?,?,?,NULL,1)',randomUUID(),'ivan.antoneli','antoneli.engenheiro@gmail.com',await password(token()));
function account(b){const login=norm(b.login),email=norm(b.email);if(!/^[a-z0-9._-]{3,64}$/.test(login)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)fail(400,'Confira o usuário e o e-mail de referência.');validPass(b.password);return {login,email}}
function validPass(p){if(typeof p!=='string'||p.length<10||p.length>256)fail(400,'Use uma senha de 10 a 256 caracteres.')}
const limits=new Map();function limit(key,max){const now=Date.now();let v=limits.get(key);if(!v||v.until<now){v={n:0,until:now+900000};limits.set(key,v)}if(++v.n>max)fail(429,'Muitas tentativas. Aguarde 15 minutos.')}
setInterval(()=>{const now=Date.now();for(const [k,v] of limits)if(v.until<now)limits.delete(k);run('delete from sessions where expires<?',now);run('delete from resets where expires<?',now)},600000).unref();
let mail;
if(env.SMTP_HOST){const {default:nodemailer}=await import('nodemailer');mail=nodemailer.createTransport({host:env.SMTP_HOST,port:Number(env.SMTP_PORT||587),secure:env.SMTP_PORT==='465',requireTLS:true,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS}})}
const publicUser=u=>({login:u.login,master:!!u.master,company:u.company});
const cookie=(v,age)=>`session8=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure?'; Secure':''}`;
function logo(v){if(!v)return '';if(typeof v!=='string'||v.length>1400000||!/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(v))fail(400,'Use uma logo PNG, JPG ou WebP de até 1 MB.');return v}
async function api(req,res,p,b){
 const raw=(req.headers.cookie||'').match(/(?:^|; )session8=([a-f0-9]{64})/)?.[1]||'';
 const u=one('select u.* from users u join sessions s on s.user=u.id where s.token=? and s.expires>?',hash(raw),Date.now());
 const post=req.method==='POST';
 if(post&&req.headers.origin!==origin)fail(403,'Origem de acesso inválida.');
 if(post&&p==='/api/login'){const login=norm(b.login);limit('ip:'+req.socket.remoteAddress,100);limit('login:'+login,20);const a=one('select * from users where login=?',login),stored=a?.pw||dummy;const candidate=await password(String(b.password||'').slice(0,257),stored.split(':')[0]);if(!a||!timingSafeEqual(Buffer.from(candidate),Buffer.from(stored)))fail(401,'Usuário ou senha inválidos.');const s=token();run('insert into sessions values(?,?,?)',hash(s),a.id,Date.now()+8*3600000);res.setHeader('Set-Cookie',cookie(s,28800));return publicUser(a)}
 if(post&&p==='/api/recover'){limit('recover:'+req.socket.remoteAddress,30);const email=norm(b.email);limit('address:'+email,5);if(!mail)fail(503,'Envio de e-mail ainda não configurado pelo administrador.');const a=one('select * from users where email=?',email);if(a){const t=token();run('insert into resets values(?,?,?)',hash(t),a.id,Date.now()+1800000);mail.sendMail({from:env.SMTP_FROM,to:a.email,subject:'8 IN DO | Definir senha',text:'Use o link em até 30 minutos para definir sua senha: '+origin+'/#reset='+t}).catch(()=>{run('delete from resets where token=?',hash(t));console.error('Falha de entrega SMTP.')})}return {ok:true}}
 if(post&&p==='/api/reset'){limit('reset:'+req.socket.remoteAddress,40);validPass(b.password);const id=hash(String(b.token||''));if(!one('select user from resets where token=? and expires>?',id,Date.now()))fail(400,'Link inválido ou vencido.');const pw=await password(b.password);return atomic(()=>{const a=one('select user from resets where token=? and expires>?',id,Date.now());if(!a)fail(400,'Link inválido ou vencido.');run('update users set pw=? where id=?',pw,a.user);run('delete from resets where user=?',a.user);run('delete from sessions where user=?',a.user);return {ok:true}})}
 if(!u)fail(401,'Entre para continuar.');
 if(post&&p==='/api/logout'){run('delete from sessions where token=?',hash(raw));res.setHeader('Set-Cookie',cookie('',0));return {ok:true}}
 if(!post&&p==='/api/me')return publicUser(u);
 if(!post&&p==='/api/companies')return u.master?all('select * from companies order by name'):all('select * from companies where id=?',u.company);
 if(post&&['/api/company','/api/user'].includes(p)){if(!u.master)fail(403,'Acesso exclusivo do Sênior Master.');const a=account(b),pw=await password(b.password);return atomic(()=>{
 if(one('select id from users where login=? or email=?',a.login,a.email))fail(409,'Usuário ou e-mail já cadastrado.');
 let cid=b.company;if(p==='/api/company'){cid=randomUUID();const code=String(b.code||'').trim().toUpperCase(),name=String(b.name||'').trim();if(!name||name.length>140||!/^[A-Z0-9._-]{1,40}$/.test(code))fail(400,'Informe nome e código válido.');if(one('select id from companies where code=?',code))fail(409,'Código de empresa já cadastrado.');run('insert into companies values(?,?,?,?)',cid,code,name,logo(b.logo))}
 if(!one('select id from companies where id=?',cid))fail(404,'Empresa não encontrada.');run('insert into users values(?,?,?,?,?,0)',randomUUID(),a.login,a.email,pw,cid);return {id:cid}})}
 const m=p.match(/^\/api\/companies\/([\w-]+)\/projects$/);if(m){const c=m[1];if(!u.master&&u.company!==c)fail(403,'Acesso restrito à empresa do usuário.');if(!one('select id from companies where id=?',c))fail(404,'Empresa não encontrada.');if(!post&&cloud)return cloud.cloudList(c);if(!post)return all('select body from projects where company=?',c).map(x=>JSON.parse(x.body));
 if(!/^[\w-]{1,100}$/.test(b.id)||!Number.isInteger(b.rev)||b.demo!==false||!Array.isArray(b.steps)||b.steps.length!==8)fail(400,'Projeto inválido.');
 const safeKeys=new Set(['id','parent','source']);function validate(o){if(!o||typeof o!=='object')return;for(const [k,v] of Object.entries(o)){if(safeKeys.has(k)&&v!=null&&v!==''&&(typeof v!=='string'||!/^[\w-]{1,100}$/.test(v)))fail(400,'Identificador inválido.');if(k==='stage'&&(!Number.isInteger(v)||v<0||v>7))fail(400,'Disciplina inválida.');validate(v)}}validate(b);if(cloud)return cloud.cloudSave(c,b);
 return atomic(()=>{const old=one('select rev,num from projects where company=? and id=?',c,b.id);if((old?.rev||0)!==b.rev)fail(409,'Outro painel alterou este projeto. Reabra o registro.');const num=old?.num||one('select coalesce(max(num),0)+1 n from projects where company=?',c).n;b.rev++;b.code='8D-'+String(num).padStart(3,'0');b.updated=new Date().toISOString();run('insert into projects values(?,?,?,?,?) on conflict(company,id) do update set rev=excluded.rev,body=excluded.body',c,b.id,b.rev,num,JSON.stringify(b));return {code:b.code,rev:b.rev,updated:b.updated}})}
 fail(404,'Recurso não encontrado.');
}
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',jpg:'image/jpeg',svg:'image/svg+xml'};
export async function handle(req,res){try{res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'");const p=new URL(req.url,origin).pathname;if(!['POST','GET'].includes(req.method))fail(405,'Método inválido.');
 if(p.startsWith('/api/')){let data='',size=0;for await(const chunk of req){size+=chunk.length;if(size>64*1024*1024)fail(413,'Projeto excede 64 MB.');data+=chunk.toString('binary')}let body;try{body=data?JSON.parse(Buffer.from(data,'binary').toString('utf8')):{}}catch{fail(400,'JSON inválido.')}const result=await api(req,res,p,body);res.setHeader('Content-Type','application/json');res.end(JSON.stringify(result));return}
 const file=p==='/'?'index.html':p.slice(1);if(!/^[\w.-]+\.(html|css|js|jpg|svg)$/.test(file))fail(404,'Arquivo indisponível.');const buf=await readFile(path.join(root,'public',file)).catch(()=>fail(404,'Arquivo indisponível.'));res.setHeader('Content-Type',mime[file.split('.').pop()]);res.end(buf);
 }catch(e){res.statusCode=e.status||500;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:e.status?e.message:'Falha interna.'}))}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))http.createServer(handle).listen(Number(env.PORT||8080),env.HOST||'127.0.0.1',()=>console.log('8 IN DO disponível em '+origin));
