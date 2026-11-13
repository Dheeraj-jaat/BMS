// Synthetic prompts only. Does not read or modify the user's profile.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chatLocal, MODEL, MODEL_DIGEST} from '../packages/model-router/router.mjs';
const cases=[
  {name:'arithmetic',prompt:'What is 2 + 2? Answer with just the number.',check:a=>assert.match(a.trim(),/^4[.!]?$/)},
  {name:'capabilities',prompt:'Explain what AI_CORE can currently do in five short bullets.',check:a=>{assert.match(a,/note/i);assert.match(a,/local/i);assert.match(a,/encrypt/i);assert.doesNotMatch(a,/\[\d+\]/);assert.doesNotMatch(a,/secure,? isolated environment/i);assert.match(a,/development preview/i);}},
  {name:'seven-day plan',prompt:'Create a practical seven-day study plan for learning JavaScript, with daily exercises.',check:a=>{for(let day=1;day<=7;day++)assert.match(a,new RegExp('Day '+day,'i'));}},
  {name:'revised note citation',prompt:'Where did the observatory move? Answer in one short sentence with a source citation.',sources:[{citation:1,name:'Observatory.md',text:'The observatory moved to Osaka.'}],check:a=>{assert.match(a,/Osaka/);assert.match(a,/\[1\]/);}}
];
const results=[];
for(const c of cases){
  const started=Date.now();
  const answer=await chatLocal([{role:'user',content:c.prompt}],c.sources||[],AbortSignal.timeout(120000));
  c.check(answer);
  if(!c.sources)assert.doesNotMatch(answer,/\[\d+\]/,'Invented citation without reference excerpts');
  assert.ok(!/<think>|We are to|Let me think/i.test(answer),'Unexpected reasoning-style output in synthetic evaluation');
  const result={name:c.name,elapsedMs:Date.now()-started,answer};results.push(result);console.log(JSON.stringify(result));
}
fs.writeFileSync('project/evidence/local-model-evaluation.json',JSON.stringify({verifiedAt:new Date().toISOString(),model:MODEL,digest:MODEL_DIGEST,results,limitations:'Four synthetic checks, not a broad model-quality or security benchmark.'},null,2)+'\n');
