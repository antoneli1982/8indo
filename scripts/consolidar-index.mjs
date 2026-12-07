import {readFileSync,writeFileSync} from 'node:fs';

function bundle(read) {
 const site='https://8indo.unismartsolution.com.br/';
 const assetURLs=text=>text.replace(/(?<![\w/.-])(mark\.svg|henry-blink\.svg|montserrat-latin\.woff2)(?![\w.-])/g,name=>site+name);
 const source=path=>read(path).replace(/\r\n/g,'\n');
 const literal=(text,tag)=>text.replace(new RegExp('</'+tag,'gi'),'<\\/'+tag);
 let html=source('public/index.html');
 const intro='<!-- 8 IN DO | Arquivo consolidado para revisão por IA.\n'
  +'As seções data-source indicam o caminho de cada arquivo no repositório.\n'
  +'Inclui os exemplos, a base técnica do Henry e a configuração pública do aplicativo. Os projetos de clientes ficam no Firebase.\n'
  +'Para incorporar melhorias ao site, aplique as mudanças nos arquivos indicados e regenere este índice com node scripts/consolidar-index.mjs.\n'
  +'Os SDKs do Firebase, as imagens, a fonte e o modelo opcional do Henry usam a rede. -->';
 html=assetURLs(html).replace(/<!doctype html>/i,'<!doctype html>\n'+intro);
 html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,url)=>{
  const path='public/'+url.split('?')[0];
  return '\n<style data-source="'+path+'">\n'+literal(assetURLs(source(path)),'style')+'\n</style>\n';
 });
 html=html.replace(/<script defer src="([^"]+)"><\/script>/g,(_,url)=>{
  if(/^https:\/\//.test(url))return '\n<script src="'+url+'"></script>\n';
  const path='public/'+url.split('?')[0];
  let js=assetURLs(source(path)),prefix='';
  if(path==='public/henry-model.js'){
   const workerPath='public/henry-worker.js';
   prefix='<script type="text/plain" id="henry-worker-source" data-source="'+workerPath+'">\n'+literal(source(workerPath),'script')+'\n</script>\n';
   const ref=/new Worker\('henry-worker\.js[^']*',/;
   if(!ref.test(js))throw Error('Confira a inicialização do worker antes de consolidar.');
   js=js.replace(ref,"new Worker(henryBundleWorkerURL(),");
   js+="\nlet bundledWorkerURL;\nfunction henryBundleWorkerURL(){\n return bundledWorkerURL ||= URL.createObjectURL(new Blob([document.getElementById('henry-worker-source').textContent],{type:'text/javascript'}));\n}\n";
  }
  if(path==='public/events.js')js=js.replace("location.protocol==='file:'?location.href:'8-IN-DO.html'","location.href");
  return '\n'+prefix+'<script data-source="'+path+'">\n'+literal(js,'script')+'\n</script>\n';
 });
 const config=['firebase.json','database.rules.json'].map(path=>'<script type="application/json" data-source="'+path+'">\n'+literal(source(path),'script')+'\n</script>').join('\n');
 return html.replace('</body>',()=>config+'\n</body>');
}

const root=new URL('../',import.meta.url);
const html=bundle(path=>readFileSync(new URL(path,root),'utf8'));
writeFileSync(new URL('index.html',root),html,'utf8');
