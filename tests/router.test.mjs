import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {chatLocal,MODEL,MODEL_DIGEST} from '../packages/model-router/router.mjs';

async function runtime(t, answer, digest=MODEL_DIGEST) {
  const requests=[];
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Content-Type','application/json');
    if(req.url==='/api/tags')return res.end(JSON.stringify({models:[{name:MODEL,digest}]}));
    let raw='';for await(const part of req)raw+=part;
    requests.push(JSON.parse(raw));res.end(JSON.stringify(answer));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve);}));
  return {endpoint:`http://127.0.0.1:${server.address().port}`,requests};
}
test('model adapter returns only final content, never the separate reasoning field',async t=>{
  const {endpoint,requests}=await runtime(t,{done:true,done_reason:'stop',message:{role:'assistant',thinking:'Hidden diagnostic text',content:'The answer is 4.'}});
  const answer=await chatLocal([{role:'user',content:'2+2?'}],[],AbortSignal.timeout(2000),endpoint);
  assert.equal(answer,'The answer is 4.');assert.equal(requests.length,1);
});
test('model adapter rejects cutoff, unfinished, empty, and oversized responses',async t=>{
  for(const payload of [{done:true,done_reason:'length',message:{content:'Incomplete sentence'}},{done:false,message:{content:'Incomplete sentence'}},{done:true,done_reason:'stop',message:{thinking:'Reasoning only',content:''}},{done:true,done_reason:'stop',message:{content:'x'.repeat(50001)}}]){
    const {endpoint}=await runtime(t,payload);
    await assert.rejects(chatLocal([{role:'user',content:'Question'}],[],AbortSignal.timeout(2000),endpoint));
  }
});
test('changed model manifest prevents sending document content for inference',async t=>{
  const {endpoint,requests}=await runtime(t,{done:true,message:{content:'Should not run'}},'changed');
  await assert.rejects(chatLocal([{role:'user',content:'Question'}],[{citation:1,name:'Note.md',text:'Synthetic private content'}],AbortSignal.timeout(2000),endpoint),/manifest changed/);
  assert.equal(requests.length,0);
});

test('each model is routed by exact ID and manifest; unknown choices never reach runtime',async t=>{
  const {MODELS,modelStatus}=await import('../packages/model-router/router.mjs');
  const seen=[];
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Content-Type','application/json');
    if(req.url==='/api/tags')return res.end(JSON.stringify({models:MODELS.map(m=>({name:m.id,digest:m.digest}))}));
    let raw='';for await(const part of req)raw+=part;seen.push(JSON.parse(raw).model);
    res.end(JSON.stringify({done:true,done_reason:'stop',message:{content:'Done'}}));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>{server.closeAllConnections();server.close();});
  const endpoint=`http://127.0.0.1:${server.address().port}`;
  for(const model of MODELS){assert.equal((await modelStatus(endpoint,model.id)).available,true);await chatLocal([{role:'user',content:'Hello'}],[],AbortSignal.timeout(2000),endpoint,model.id);}
  assert.deepEqual(seen,MODELS.map(m=>m.id));
  await assert.rejects(chatLocal([],[],AbortSignal.timeout(2000),endpoint,'unknown'),/supported/);
  assert.equal(seen.length,MODELS.length);
});
