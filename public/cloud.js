'use strict';
const masterMail='antoneli.engenheiro@gmail.com';
const masterLogin='ivan.antoneli';
const readyCloud=(async()=>{
 const response=await fetch('/__/firebase/init.json');
 if(!response.ok)throw Error('A configuração do Firebase não carregou.');
 const config=await response.json();
 if(config.projectId!=='in-do-b3867')throw Error('Projeto Firebase incorreto.');
 config.databaseURL='https://in-do-b3867-default-rtdb.firebaseio.com';
 firebase.initializeApp(config);
 await new Promise((resolve,reject)=>{const off=firebase.auth().onAuthStateChanged(()=>{off();resolve()},reject)});
 return config;
})();
async function secondaryAuth(action){
 const app=firebase.initializeApp(await readyCloud,crypto.randomUUID());
 try{const auth=app.auth();await auth.setPersistence(firebase.auth.Auth.Persistence.NONE);return await action(auth)}
 finally{await app.delete()}
}
async function cloudProfile(){
 const user=firebase.auth().currentUser;
 if(!user||!user.emailVerified)throw Error('Confirme seu e-mail antes de entrar.');
 if(user.email===masterMail)return {login:masterLogin,master:true};
 const profile=(await firebase.database().ref('members/'+user.uid).get()).val();
 if(!profile)throw Error('Peça ao Sênior Master para liberar sua empresa.');
 return profile;
}
async function registerClient(route,v){
 const db=firebase.database(),email=v.email.trim().toLowerCase(),login=v.login.trim().toLowerCase();
 if(email===masterMail||login===masterLogin||!login)throw Error('Escolha outro usuário e e-mail.');
 if(v.password.length<10)throw Error('Use pelo menos 10 caracteres na senha.');
 const company=route==='company'?db.ref('directory').push().key:v.company;
 const code=String(v.code||'').trim().toUpperCase();
 if(route==='company'&&(!code||!v.name.trim()))throw Error('Informe nome e código.');
 const all=(await db.ref('directory').get()).val()||{};
 if(route==='company'&&Object.values(all).some(c=>c.code===code))throw Error('Código já utilizado.');
 await secondaryAuth(async auth=>{
 let account;
 try{account=await auth.createUserWithEmailAndPassword(email,v.password)}
 catch(e){if(e.code!=='auth/email-already-in-use')throw e;account=await auth.signInWithEmailAndPassword(email,v.password)}
 const path='members/'+account.user.uid;
 if((await db.ref(path).get()).exists())throw Error('Usuário já vinculado a uma empresa.');
 const updates={[path]:route==='master'?{login,master:true}:{company,login}};
 if(route==='company')updates['directory/'+company]={id:company,code,name:v.name.trim(),logo:v.logo||''};
 await db.ref().update(updates);
 });
}
async function cloudProjects(id,p){
 const db=firebase.database().ref('companies/'+id);
 if(!p)return Object.values((await db.child('projects').get()).val()||{}).map(row=>JSON.parse(row.body));
 const ref=db.child('projects/'+p.id),previous=(await ref.get()).val();
 if((previous?.rev||0)!==p.rev)throw Error('Projeto alterado em outra tela. Reabra o registro.');
 const num=previous?.num||(await db.child('sequence').transaction(n=>(n||0)+1)).snapshot.val();
 const update={rev:p.rev+1,code:'8D-'+String(num).padStart(3,'0'),updated:new Date().toISOString()};
 const row={num,rev:update.rev,body:JSON.stringify({...p,...update})};
 const saved=await ref.transaction(current=>(current?.rev||0)===p.rev?row:undefined);
 if(!saved.committed)throw Error('Outra tela salvou primeiro. Reabra o projeto.');
 return update;
}
async function apiCall(route,v){
 await readyCloud;
 const auth=firebase.auth(),db=firebase.database();
 if(route==='me')return cloudProfile();
 if(route==='logout')return auth.signOut();
 if(route==='recover'){
 const email=v.email.trim().toLowerCase();
 if(email===masterMail)await secondaryAuth(async other=>{
 try{await other.createUserWithEmailAndPassword(email,crypto.randomUUID()+crypto.randomUUID())}
 catch(e){if(e.code!=='auth/email-already-in-use')throw e}
 });
 await auth.sendPasswordResetEmail(email);return;
 }
 if(route==='login'){
 const login=v.login.trim().toLowerCase(),email=login===masterLogin?masterMail:login.includes('@')?login:(v.email||'').trim().toLowerCase();
 if(!email)throw Error('Para entrar com seu usuário, informe também o e-mail de referência.');
 const {user}=await auth.signInWithEmailAndPassword(email,v.password);
 try{
 if(!user.emailVerified){await user.sendEmailVerification();throw Error('Enviamos a confirmação ao seu e-mail. Abra o link e entre novamente.')}
 const profile=await cloudProfile();
 if(!login.includes('@')&&login!==profile.login)throw Error('Usuário diferente do cadastro.');
 return profile;
 }catch(e){await auth.signOut();throw e}
 }
 if(route==='companies'){
 if(operator.master)return Object.values((await db.ref('directory').get()).val()||{});
 const c=(await db.ref('directory/'+operator.company).get()).val();return c?[c]:[];
 }
 if(route==='company'||route==='user'||route==='master')return registerClient(route,v);
 const match=route.match(/^companies\/([^/]+)\/projects$/);
 if(match)return cloudProjects(match[1],v);
 throw Error('Operação indisponível.');
}
