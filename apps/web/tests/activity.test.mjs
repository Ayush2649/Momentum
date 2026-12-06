import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activitySummary } from '../src/app/insights/activity.ts';
const day=(date,rest=false,text='',module='personal')=>({date,rest,module,reflection:[text,...Array(7).fill('')],version:1});
test('Dashboard counts saved writing without treating rest, blanks or future dates as achievement',()=>{
  const result=activitySummary([day('2028-02-29',true,'A thought'),day('2028-02-28',true),day('2028-02-27'),
    day('2028-03-02',false,'Future'),day('2027-02-01',false,'Old')],2028,'2028-03-01');
  assert.equal(result.entries,1);assert.equal(result.rest,2);assert.equal(result.areas,1);
  assert.equal(result.months[1],1);assert.equal(result.months[2],0);assert.equal(result.months[3],null);
  assert.equal(result.latest,'2028-02-29');
});
