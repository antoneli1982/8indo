import { GoogleAuth } from 'google-auth-library';

const auth = new GoogleAuth({scopes:['https://www.googleapis.com/auth/firebase.database','https://www.googleapis.com/auth/userinfo.email']});
const base = 'https://in-do-b3867-default-rtdb.firebaseio.com';
async function request(key, method='GET', value, extra={}) {
  const token = await auth.getAccessToken();
  const result = await fetch(base+'/companies/'+key+'.json', {
    method, headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...extra},
    body:value===undefined?undefined:JSON.stringify(value),signal:AbortSignal.timeout(30000)
  });
  if(!result.ok && result.status!==412)throw Object.assign(Error('O banco compartilhado está indisponível.'),{status:503});
  return result;
}
export async function cloudList(company){
  const data=await (await request(company+'/projects')).json();
  return Object.values(data||{}).map(row=>JSON.parse(row.body));
}
async function nextNumber(company){
  for(let i=0;i<12;i++){
    const r=await request(company+'/sequence','GET',undefined,{'X-Firebase-ETag':'true'});
    const value=(await r.json()||0)+1;
    if((await request(company+'/sequence','PUT',value,{'if-match':r.headers.get('etag')})).ok)return value;
  }
  throw Object.assign(Error('Numeração em uso. Tente novamente.'),{status:409});
}
export async function cloudSave(company,p){
  const key=company+'/projects/'+p.id;
  const r=await request(key,'GET',undefined,{'X-Firebase-ETag':'true'});
  const previous=await r.json();
  const conflict=()=>Object.assign(Error('Outro painel alterou este projeto. Reabra o registro.'),{status:409});
  if((previous?.rev||0)!==p.rev)throw conflict();
  const num=previous?.num||await nextNumber(company);
  const update={rev:p.rev+1,code:'8D-'+String(num).padStart(3,'0'),updated:new Date().toISOString()};
  const result=await request(key,'PUT',{num,rev:update.rev,body:JSON.stringify({...p,...update})},{'if-match':r.headers.get('etag')});
  if(!result.ok)throw conflict();
  return update;
}
