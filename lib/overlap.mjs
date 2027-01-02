import {themes,aggregateQuestion} from './catalog.mjs';
import {questionRead,safeError} from './genrank.mjs';
// Compare sets of canonical GenRank entity IDs, never brand strings or purchases.
export function analyzeOverlap(results) {
 const grouped=new Map();
 for(const t of themes){
  const data=results[t.question];
  if(!data?.week_start||!(data.responses??[]).some(r=>r.status==='ok'))continue;
  const rows=aggregateQuestion(data),success=data.responses.filter(r=>r.status==='ok');
  const row={question:t.question,name:t.name,title:data.question?.text??t.qtitle,category:t.category,week:data.week_start,rows,success:success.length,modelCount:new Set(success.map(r=>r.model_id)).size};
  if(!grouped.has(row.week))grouped.set(row.week,[]);grouped.get(row.week).push(row);
 }
 // Never mix measured editions; the most complete matching week is preferred.
 const [week,measures]=[...grouped].sort((a,b)=>b[1].length-a[1].length||b[0].localeCompare(a[0]))[0]??['',[]];
 const pairs=[];
 for(let i=0;i<measures.length;i++)for(let j=i+1;j<measures.length;j++){
  const a=measures[i],b=measures[j],bMap=new Map(b.rows.map(r=>[r.id,r])),common=[];
  for(const l of a.rows){
   const r=bMap.get(l.id);if(!r)continue;
   const sameModels=l.models.filter(m=>r.models.includes(m));
   common.push({id:l.id,slug:l.slug,name:l.name,left:l.mentions,right:r.mentions,leftTotal:l.total,rightTotal:r.total,leftModels:l.models,rightModels:r.models,sameModels});
  }
  common.sort((x,y)=>(y.left/y.leftTotal+y.right/y.rightTotal)-(x.left/x.leftTotal+x.right/x.rightTotal)||x.name.localeCompare(y.name));
  const union=a.rows.length+b.rows.length-common.length;
  const jaccard=union?common.length/union:0;
  const sharedModelCount=new Set(common.flatMap(x=>x.sameModels)).size;
  pairs.push({left:{question:a.question,title:a.title,name:a.name,category:a.category,entities:a.rows.length,success:a.success,models:a.modelCount},right:{question:b.question,title:b.title,name:b.name,category:b.category,entities:b.rows.length,success:b.success,models:b.modelCount},intersection:common.length,union,jaccard,common,sharedModelCount});
 }
 pairs.sort((a,b)=>b.jaccard-a.jaccard||b.intersection-a.intersection);
 return {week,questions:measures.length,totalConfigured:themes.length,success:measures.reduce((acc,m)=>acc+m.success,0),pairCount:pairs.length,overlapPairs:pairs.filter(p=>p.intersection>0).length,pairs,best:pairs[0]??null,available:measures.length>=2};
}
let pending;
export async function loadOverlap(){
 if(!pending)pending=(async()=>{
  const data={},errors=[];let stale=false;
  const reads=await Promise.allSettled(themes.map(t=>questionRead(t.question)));
  reads.forEach((r,i)=>{if(r.status==='fulfilled'){data[themes[i].question]=r.value.data;stale||=r.value.stale}else errors.push(safeError(r.reason))});
  return {...analyzeOverlap(data),errors:[...new Set(errors)],stale};
 })().finally(()=>pending=null);
 return pending;
}
