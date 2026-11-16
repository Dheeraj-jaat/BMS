import test from 'node:test';
import assert from 'node:assert/strict';
import {requestedPlanDays,renderPlan} from '../packages/model-router/plans.mjs';
const requested = (content,sources=[]) => requestedPlanDays([{role:'user',content}],sources);

test('daily plan detection is bounded and preserves other tasks and formats',()=>{
  assert.equal(requested('Create a practical seven-day study plan for learning JavaScript, with daily exercises.'),7);
  assert.equal(requested('Please make a 14-day beginner drawing practice plan.'),14);
  assert.equal(requested('Can you make a three-day Python study plan? Label Day 1, Day 2, and Day 3.'),3);
  for(const prompt of ['Explain a seven-day plan','Write a seven-day story','Make a 0-day plan','Make a 15-day plan','Make a -7-day plan','Make a 3–7-day plan','Make a 3.7-day plan','Make a 7-day plan and a three-day plan','Make a 7-day plan in JSON','Create a 7-day plan as a table','Create a 7-day countdown plan','Create a 7-day plan starting at Day 0','Create a 7-day plan with dates','Give feedback on my 7-day plan','Create a 7-day plan starting at Day 3']) assert.equal(requested(prompt),null,prompt);
  assert.equal(requested('Create a seven-day plan',[{citation:1,text:'A note'}]),null);
  assert.equal(requestedPlanDays([{role:'assistant',content:'Create a seven-day plan'}],[]),null);
  assert.equal(requested('Make a seven-day travel plan.'),null);
  for(const suffix of ['in JSON','as a table','starting at Day 3','in reverse order','with dates']) assert.equal(requested(`Create a seven-day study plan ${suffix}`),null);
});

test('validated plan content receives exactly one sequential heading per day',()=>{
  const content=JSON.stringify({days:[{title:'Variables',exercise:'Store a name and print it.'},{title:'Loops',exercise:'Print numbers from one to ten.'}]});
  assert.equal(renderPlan(content,2),'Day 1: Variables\nStore a name and print it.\n\nDay 2: Loops\nPrint numbers from one to ten.');
});

test('malformed plans, wrong counts, unexpected fields and embedded day labels are rejected',()=>{
  const valid={title:'Variables',exercise:'Print a name.'};
  for(const plan of ['not json','null','[]',JSON.stringify({days:[valid]}),JSON.stringify({days:[valid,valid],extra:1}),...[
    null,{...valid,title:' '},{...valid,title:3},{...valid,extra:true},{...valid,exercise:'x'.repeat(601)},
    {...valid,title:'Review Day -4: Loops'},{...valid,title:'Day -4:'},{...valid,exercise:'First task\nDay 9: Fake heading'},
  ].map(bad=>JSON.stringify({days:[valid,bad]}))]) assert.throws(()=>renderPlan(plan,2),/invalid daily plan/);
});

test('redundant model title ordinals are replaced without changing topics or exercises',()=>{
  const content=JSON.stringify({days:[{title:'Day 7: Variables',exercise:'Print a name.'},{title:'Day -5: Loops',exercise:'Print ten names.'}]});
  assert.equal(renderPlan(content,2),'Day 1: Variables\nPrint a name.\n\nDay 2: Loops\nPrint ten names.');
});
