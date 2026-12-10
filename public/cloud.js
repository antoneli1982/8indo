'use strict';
const masterMail='antoneli.engenheiro@gmail.com';
const masterLogin='ivan.antoneli';
const readyCloud=(async()=>{
 const config={projectId:'in-do-b3867',authDomain:'in-do-b3867.firebaseapp.com',apiKey:'AIzaSyBr4ZDDyy0-mMsfQxFJsaXQ5Gb85Jwvxak'};
 if(config.projectId!=='in-do-b3867')throw Error('Projeto Firebase incorreto.');
 config.databaseURL='https://in-do-b3867-default-rtdb.firebaseio.com';
 firebase.initializeApp(config);
 await new Promise((resolve,reject)=>{const off=firebase.auth().onAuthStateChanged(()=>{off();resolve()},reject)});
 return config;
})();
async function secondaryAuth(action){
 const app=firebase.initializeApp(await readyCloud,'aux-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 try{const auth=app.auth();await auth.setPersistence(firebase.auth.Auth.Persistence.NONE);return await action(auth)}
 finally{await app.delete()}
}
async function cloudProfile(app=firebase.app()){
 const user=app.auth().currentUser;
 if(!user||!user.emailVerified)throw Error('Confirme seu e-mail antes de entrar.');
 if(user.email===masterMail)return {login:masterLogin,master:true};
 const profile=(await app.database().ref('members/'+user.uid).get()).val();
 if(!profile)throw Error('Peça ao Sênior Master para liberar sua empresa.');
 return profile;
}
async function loginKey(login,password){
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('8indo.login.v1:'+login),iterations:310000},key,256);
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');
}
async function registerClient(route,v){
 const db=firebase.database(),email=v.email.trim().toLowerCase(),login=v.login.trim().toLowerCase();
 if(email===masterMail||login===masterLogin||!login||(login.includes('@')&&login!==email))throw Error('Informe credenciais próprias para o novo acesso. O usuário e o e-mail do Sênior Master já estão cadastrados.');
 if(v.password.length<6)throw Error('Use pelo menos 6 caracteres na senha.');
 const company=route==='company'?db.ref('directory').push().key:v.company;
 const code=String(v.code||'').trim().toUpperCase();
 if(route==='company'&&(!code||!v.name.trim()))throw Error('Informe nome e código.');
 const all=(await db.ref('directory').get()).val()||{};
 if(route==='company'&&Object.values(all).some(c=>c.code===code))throw Error('Código já utilizado.');
 await secondaryAuth(async auth=>{
 const account=await auth.createUserWithEmailAndPassword(email,crypto.randomUUID()+crypto.randomUUID());
 try{
 const path='members/'+account.user.uid;
 if((await db.ref(path).get()).exists())throw Error('Usuário já vinculado a uma empresa.');
 const updates={[path]:route==='master'?{login,email,master:true}:{company,login,email}};
 if(v.name&&route!=='company')updates[path].name=v.name.trim();
 if(route==='company')updates['directory/'+company]={id:company,code,name:v.name.trim(),logo:v.logo||''};
 for(const identifier of new Set([login,email])){
  updates['loginKeys/'+await loginKey(identifier,v.password)]={email,login,activation:true};
 }
 await db.ref().update(updates);
 }catch(error){
  if(error.code==='PERMISSION_DENIED'||error.code==='permission-denied')await account.user.delete();
  throw error;
 }
 });
}
async function cloudProjects(id,p,remove=false){
 const db=firebase.database().ref('companies/'+id);
 if(!p)return Object.values((await db.child('projects').get()).val()||{}).filter(row=>!row.deleted).map(row=>JSON.parse(row.body));
 const ref=db.child('projects/'+p.id);
 const conflict='Este projeto foi atualizado em outra tela. Copie o que deseja manter e atualize a página para ver a versão salva.';
 // O SDK descarta o cache de get() quando não há uma escuta ativa neste projeto.
 const keepCached=ref.on('value',()=>{});
 try{
  const previous=(await ref.get()).val();
  if(previous?.deleted || (remove && !previous))throw Error('Este projeto já foi excluído.');
  if((previous?.rev??0)!==p.rev)throw Error(conflict);
  if(remove){
   const result=await ref.transaction(current=>{
    if(!current || current.deleted || current.rev!==p.rev)return;
    return {num:current.num,rev:current.rev+1,deleted:true,body:'{}'};
   },undefined,false);
   if(!result.committed)throw Error(conflict);
   return;
  }
  const num=previous?.num??(await db.child('sequence').transaction(n=>(n||0)+1)).snapshot.val();
  const update={rev:p.rev+1,code:'8D-'+String(num).padStart(3,'0'),updated:new Date().toISOString()};
  const row={num,rev:update.rev,body:JSON.stringify({...p,...update})};
  const saved=await ref.transaction(current=>{
   if((current?.rev??0)===p.rev)return row;
  },undefined,false);
  if(!saved.committed)throw Error(conflict);
  return update;
 }finally{
  ref.off('value',keepCached);
 }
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
 const login=v.login.trim().toLowerCase();
 let email=login===masterLogin?masterMail:login;
 if(login!==masterLogin&&!login.includes('@')){
 const entry=await db.ref('loginKeys/'+await loginKey(login,v.password)).get();
 if(!entry.exists())throw Error('Confira usuário e senha. Se a senha foi redefinida, entre uma vez com seu e-mail no campo de usuário.');
 email=entry.val().email;
 }
 return secondaryAuth(async scoped=>{
  let credential;
  try{credential=await scoped.signInWithEmailAndPassword(email,v.password)}
  catch(error){
   if(!['auth/invalid-credential','auth/invalid-login-credentials','auth/wrong-password'].includes(error.code)||login===masterLogin)throw error;
   const entry=(await db.ref('loginKeys/'+await loginKey(login,v.password)).get()).val();
   if(!entry?.activation||entry.email!==email)throw error;
   await auth.sendPasswordResetEmail(email);
   return {activationSent:true};
  }
  const {user}=credential;
  if(!user.emailVerified){await user.sendEmailVerification();throw Error('Enviamos a confirmação ao seu e-mail. Abra o link e entre novamente.')}
  const profile=await cloudProfile(scoped.app);
  if(!login.includes('@')&&login!==profile.login)throw Error('Usuário diferente do cadastro.');
  if(!profile.master){
   const code=String(v.code||'').trim().toUpperCase();
   if(!code)throw Error('Informe o código da empresa para entrar.');
   const company=(await scoped.app.database().ref('directory/'+profile.company).get()).val();
   if(!company||String(company.code).trim().toUpperCase()!==code)throw Error('Confira o código da empresa vinculada ao seu usuário.');
  }
  if(login.includes('@')&&user.email!==masterMail){
   await scoped.app.database().ref('loginKeys/'+await loginKey(profile.login,v.password)).set({email:user.email,login:profile.login});
  }
  await auth.updateCurrentUser(user);
  return profile;
 });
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
