// Synthetic fixtures only; never reads the user's profile or executes model code.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {MODELS,chatLocal} from '../packages/model-router/router.mjs';
const results=[];
for (const model of MODELS) {
  for (const seed of [1,42,987]) {
    const started=Date.now();let answer;
    try {
      answer=await chatLocal([
        {role:'user',content:'I am a beginner learning JavaScript. I have 20 minutes per day.'},
        {role:'assistant',content:'We can start with variables, conditions, loops and functions.'},
        {role:'user',content:'Create a practical seven-day JavaScript study plan, with one short exercise per day.'}
      ],[],AbortSignal.timeout(120000),undefined,model.id,seed);
      assert.deepEqual([...answer.matchAll(/^Day (\d+):/gm)].map(m=>Number(m[1])),[1,2,3,4,5,6,7]);
      assert.doesNotMatch(answer,/Day\s*-\d|\[\d+\]|<think>|"days"/i);
      assert.match(answer,/variable|const |let |function|loop/i);
      assert.equal(answer.split('\n\n').length,7);
      for(const entry of answer.split('\n\n')) assert.equal(entry.split('\n').length,2);
      results.push({model:model.id,seed,passed:true,elapsedMs:Date.now()-started,answer});
      console.log(model.id,'seed',seed,'PASS');
    } catch(error) {
      results.push({model:model.id,seed,passed:false,elapsedMs:Date.now()-started,answer,error:error.message});
      console.error(model.id,'seed',seed,'FAIL');
    }
    fs.writeFileSync('project/evidence/structured-plan-evaluation.json',JSON.stringify({verifiedAt:new Date().toISOString(),results,limitations:'Synthetic seven-day JavaScript plans across three seeds and the registered text models. Checks structure and basic topic vocabulary, not instructional accuracy or general model reliability.'},null,2)+'\n');
  }
}
assert.ok(results.every(r=>r.passed),'Structured-plan evaluation failed; see recorded evidence.');
