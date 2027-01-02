import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allocate,portfolio} from '../lib/allocation.mjs';
const week='2026-12-27';
const models=['a','b','c','d','e','f'];
const gift=(id,theme,question,chosen,amount=10000,fit=85)=>({id,name:id,theme,question,models:chosen,modelCount:6,mentions:chosen.length,estimate:{threshold:amount},fit,week});
const data=[gift('coffeeA','coffee','q1',models),gift('coffeeB','coffee','q1',['a','b','c']),gift('vase','home','q2',['a','b','c','d']),gift('niche','home','q2',['e']),gift('pricey','home','q2',models,100000)];
const coverage=[{question:'q1',week,models},{question:'q2',week,models}];
test('actual uncovered question-model evidence changes next gift',()=>{
 const before=allocate(data,{},coverage,week,50000,'balance');assert.equal(before.best.id,'coffeeA');
 const after=allocate(data,{coffeeA:'taken'},coverage,week,50000,'balance');assert.equal(after.best.id,'vase');assert.equal(after.covered.length,6);assert.equal(after.best.additional,4);assert.equal(after.possible,12);assert.equal(after.rows.find(x=>x.id==='coffeeB').additional,0);assert.ok(!after.available.some(x=>x.id==='coffeeA'||x.id==='pricey'));
});
test('consensus and discovery are distinct policy choices; no probability claim',()=>{
 const after=allocate(data,{coffeeA:'taken'},coverage,week,50000,'discover');assert.equal(after.best.id,'niche');assert.equal(after.best.additional,1);
 assert.equal(allocate(data,{},coverage,week,50000,'consensus').best.id,'coffeeA');
});
test('raw model rank retained from real successful response; multiple mentions count once',async()=>{
 const {aggregateQuestion}=await import('../lib/catalog.mjs');
 const out=aggregateQuestion({week_start:week,models:[],responses:[{status:'ok',model_id:'a',entities:[{id:'x',name:'X',slug:'x',rank:4},{id:'x',name:'X',slug:'x',rank:2}]},{status:'ok',model_id:'b',entities:[]},{status:'failed',model_id:'c',entities:[{id:'x',name:'X',slug:'x',rank:1}]}]});
 assert.deepEqual(out[0].modelDetails,[{modelId:'a',total:1,mentions:1,ranks:[4],rank:4},{modelId:'b',total:1,mentions:0,ranks:[],rank:null}]);
});
