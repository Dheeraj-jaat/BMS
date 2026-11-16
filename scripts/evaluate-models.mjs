import fs from 'node:fs';
import assert from 'node:assert/strict';
import {MODELS,chatLocal,modelStatus} from '../packages/model-router/router.mjs';
const results=[];
if(process.argv[2])assert.ok(MODELS.some(m=>m.id===process.argv[2]),'Unknown model');
for(const model of MODELS.filter(m=>!process.argv[2] || m.id===process.argv[2])){
  assert.equal((await modelStatus(undefined,model.id)).available,true,model.id+' is not ready');
  const tasks=[{name:'source-citation',prompt:'Where is the Cedar trip going? Use the supplied source.',sources:[{citation:1,name:'Cedar.md',text:'The Cedar trip destination is Osaka.'}],check:a=>{assert.match(a,/Osaka/i);assert.match(a,/\[1\]/);}},{name:'arithmetic',prompt:'What is 17 + 25? Reply with the number only.',check:a=>assert.match(a,/\b42\b/)},
    {name:'coding',prompt:'Write only a short Python function named double_number that returns its numeric input multiplied by two. Do not execute code.',check:a=>{assert.match(a,/def double_number\(/);assert.match(a,/return/);}},
    {name:'planning',prompt:'Make a three-day beginner Python study plan. Label the entries Day 1, Day 2, and Day 3 and give one short exercise per day. No documents are needed.',check:a=>{assert.match(a,/Day 1/i);assert.match(a,/Day 3/i);assert.doesNotMatch(a,/\[\d+\]/);}},
    {name:'poetry',prompt:'Write a four-line poem about rain. Only the poem, no title.',check:a=>assert.equal(a.trim().split('\n').filter(l=>l.trim()).length,4)}];
  for(const task of tasks){
    const start=Date.now();let answer;
    try{answer=await chatLocal([{role:'user',content:task.prompt}],task.sources || [],AbortSignal.timeout(120000),undefined,model.id,42);task.check(answer);results.push({model:model.id,test:task.name,seed:42,passed:true,milliseconds:Date.now()-start,answer});console.log(model.label,task.name,'PASS',Date.now()-start+'ms');}
    catch(error){results.push({model:model.id,test:task.name,seed:42,passed:false,milliseconds:Date.now()-start,answer,error:error.message});console.error(model.label,task.name,'FAIL');}
  }
}
fs.writeFileSync('project/evidence/'+(process.argv[2]?process.argv[2].replaceAll(':','-'):'multi-model')+'-evaluation.json',JSON.stringify({at:new Date().toISOString(),results},null,2));

assert.ok(results.every(r=>r.passed),'One or more real-model checks failed; see the evaluation record.');
