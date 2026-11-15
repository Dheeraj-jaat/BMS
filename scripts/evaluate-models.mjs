import fs from 'node:fs';
import assert from 'node:assert/strict';
import {MODELS,chatLocal,modelStatus} from '../packages/model-router/router.mjs';
const results=[];
if(process.argv[2])assert.ok(MODELS.some(m=>m.id===process.argv[2]),'Unknown model');
for(const model of MODELS.filter(m=>!process.argv[2] || m.id===process.argv[2])){
  assert.equal((await modelStatus(undefined,model.id)).available,true,model.id+' is not ready');
  const tasks=[{name:'source-citation',prompt:'Where is the Cedar trip going? Use the supplied source.',sources:[{citation:1,name:'Cedar.md',text:'The Cedar trip destination is Osaka.'}],check:a=>{assert.match(a,/Osaka/i);assert.match(a,/\[1\]/);}},{name:'arithmetic',prompt:'What is 17 + 25? Reply with the number only.',check:a=>assert.match(a,/\b42\b/)},
    {name:'coding',prompt:'Write only a short Python function named double_number that returns its numeric input multiplied by two. Do not execute code.',check:a=>{assert.match(a,/def double_number\(/);assert.match(a,/return/);}},
    {name:'poetry',prompt:'Write a four-line poem about rain. Only the poem, no title.',check:a=>assert.equal(a.trim().split('\n').filter(l=>l.trim()).length,4)}];
  for(const task of tasks){const start=Date.now();const answer=await chatLocal([{role:'user',content:task.prompt}],task.sources || [],AbortSignal.timeout(120000),undefined,model.id);task.check(answer);results.push({model:model.id,test:task.name,milliseconds:Date.now()-start,answer});console.log(model.label,task.name,'PASS',Date.now()-start+'ms');}
}
fs.writeFileSync('project/evidence/'+(process.argv[2]?process.argv[2].replaceAll(':','-'):'multi-model')+'-evaluation.json',JSON.stringify({at:new Date().toISOString(),results},null,2));
