import test from 'node:test';import assert from 'node:assert/strict';
import {themes} from '../lib/catalog.mjs';import {analyzeOverlap} from '../lib/overlap.mjs';
const data=(week,entities)=>({week_start:week,responses:[{status:'ok',model_id:'openai/test',entities:entities.map(([id,name])=>({id,name,slug:id,rank:1}))},{status:'error',model_id:'bad',entities:[{id:'bad',name:'Bad'}]}],models:[{model_id:'openai/test'}]});
test('deduplicates mentions per response and canonical ID, never names or mismatched measurement weeks',()=>{
 const o=analyzeOverlap({[themes[0].question]:data('2026-12-27',[['a','A'],['a','A'],['b','B']]),[themes[1].question]:data('2026-12-27',[['a','renamed'],['c','B']]),[themes[2].question]:data('2026-12-20',[['a','A']])});
 assert.equal(o.questions,2);assert.equal(o.pairCount,1);assert.equal(o.success,2);assert.equal(o.best.intersection,1);assert.equal(o.best.union,3);assert.equal(o.best.jaccard,1/3);assert.equal(o.best.common[0].left,1);assert.equal(o.best.sharedModelCount,1);
});
test('zero available data is not a real zero-overlap observation',()=>{const o=analyzeOverlap({});assert.equal(o.available,false);assert.equal(o.pairCount,0);assert.equal(o.best,null)});
