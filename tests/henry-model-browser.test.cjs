'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright-core');

test('o modelo local real gera texto em português após desligar a rede', {timeout:450000}, async t=>{
 const server=http.createServer(async(req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1);
  if(!name){res.setHeader('Content-Type','text/html');res.end('<meta charset="utf-8"><script>function pref(k,v){if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}</script><script src="/henry-model.js"></script>');return}
  if(!['henry-model.js','henry-worker.js'].includes(name)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type','text/javascript');res.end(await fs.readFile(path.join(__dirname,'../public',name)));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox'],headless:true});t.after(()=>browser.close());
 const context=await browser.newContext(),page=await context.newPage();const failures=[];
 page.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text().slice(0,450))});
 await page.addInitScript(()=>{
  const Original=Worker;window.Worker=class extends Original{
   constructor(...args){super(...args);this.addEventListener('message',event=>{if(event.data.error)console.error('Modelo local: '+event.data.error)})}
  };
 });
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 const loaded=await page.evaluate(async()=>{await loadHenryModel();return {state:henryModel.state,message:henryModel.message}});
 assert.equal(loaded.state,'ready',[loaded.message,...failures].join('\n'));
 await context.setOffline(true);
 const answer=await page.evaluate(async()=>generateHenry([
  {role:'system',content:'Responda em português do Brasil. Use uma frase curta.'},
  {role:'user',content:'Em D3, o que fazer com caixas que podem estar com a etiqueta errada?'}
 ]));
 assert.equal(answer?.engine,'IA no aparelho','A inferência local não terminou: '+failures.join('\n'));
 assert.ok(answer.text.length>12&&/[a-záéíóúãõç]{3}/i.test(answer.text));
 console.log('Resposta local, sem rede: '+answer.text.slice(0,450));
});
