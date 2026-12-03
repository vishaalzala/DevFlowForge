import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { runWorkflows } from '../src/workflows.mjs';
const server=http.createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html'});
  res.end('<!doctype html><html><body><label for="reading">Reading</label><input id="reading"><button id="save">Save</button><script>const r=document.getElementById("reading");r.value=localStorage.getItem("reading")??"";document.getElementById("save").onclick=()=>localStorage.setItem("reading",r.value);</script></body></html>');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const config={baseUrl:origin,environment:'local',allowedPathPrefixes:['/']};
const env={QA_ALLOW_MUTATIONS:'1',QA_APPROVED_ORIGIN:origin,QA_ALLOW_HIGH_RISK:'1'};
const browser=await chromium.launch({headless:true});
try{
  const scenarios=[{id:'zero-persistence',name:'Zero survives save and reload',steps:[{action:'navigate',path:'/'},{action:'expectValue',label:'Reading',value:''},{action:'fill',label:'Reading',value:'0'},{action:'click',role:'button',name:'Save'},{action:'reload'},{action:'expectValue',label:'Reading',value:'0'},{action:'expectUrl',path:'/',exact:true}]}];
  const outcomes=await runWorkflows(browser,config,{scenarios},env);
  assert.equal(outcomes[0].status,'pass',outcomes[0].message);
  assert.equal(outcomes[0].assertionsPassed,3);
  assert.equal(outcomes[0].stepsExecuted,7);
  console.log('Browser persistence smoke passed: local synthetic field save, reload, zero, and URL assertions.');
} finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
