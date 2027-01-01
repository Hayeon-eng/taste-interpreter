import {createHash} from 'node:crypto';
import {getJson,setJson} from './store.mjs';
const ROOT='https://www.genrank.com/api/v2';
const WEB='https://www.genrank.com/ko-kr';
export const sourceQuestion=slug=>WEB+'/q/'+encodeURIComponent(slug);
export const sourceCategory=slug=>WEB+'/c/'+encodeURIComponent(slug);
export const sourceBrand=slug=>WEB+'/e/'+encodeURIComponent(slug);
const keyFor=s=>createHash('sha256').update(s).digest('hex').slice(0,32);
let inflight=new Map();
let memRuns=null;
let pendingRuns=null;
export async function upstream(path){
 if(!process.env.GENRANK_API_KEY)throw new Error('KEY_MISSING');
 const url=new URL(ROOT+path);url.searchParams.set('language','ko');
 const response=await fetch(url,{headers:{Authorization:'Bearer '+process.env.GENRANK_API_KEY,Accept:'application/json'},signal:AbortSignal.timeout(9500)});
 if(!response.ok)throw new Error('GENRANK_'+response.status);
 return {data:await response.json(),stale:response.headers.get('x-genrank-stale')};
}
async function getRuns(){
 if(memRuns&&Date.now()-memRuns.checked<30*60*1000)return memRuns;
 let cached=null;try{cached=await getJson('genrank/runs.json')}catch{}
 if(cached&&Date.now()-cached.checked<30*60*1000){memRuns=cached;return cached}
 const {data,stale}=await upstream('/runs?weeks=6');
 const latest=(data.runs??[]).filter(x=>x.status==='completed'&&x.week_start).sort((a,b)=>b.week_start.localeCompare(a.week_start))[0];
 if(stale||!latest)throw Error('EDITION_PENDING');
 const entry={checked:Date.now(),week:latest.week_start,completed:latest.completed_at};
 try{await setJson('genrank/runs.json',entry,{overwrite:true})}catch{}
 memRuns=entry;return entry;
}
async function runs(){if(!pendingRuns)pendingRuns=getRuns().finally(()=>pendingRuns=null);return pendingRuns;}
export async function editionRead(path){
 if(inflight.has(path))return inflight.get(path);
 const promise=(async()=>{
  let cached=null;const cachePath='genrank/'+keyFor(path)+'.json';
  try{cached=await getJson(cachePath)}catch{}
  try{
   const run=await runs();
   if(cached?.week===run.week)return {data:cached.data,week:cached.week,status:'cache',stale:false};
   const {data,stale}=await upstream(path);
   const measured=data.week_start??run.week;
   if(stale||measured!==run.week){if(cached)return {data:cached.data,week:cached.week,status:'cache',stale:true};throw new Error('EDITION_PENDING')}
   const entry={week:run.week,data,saved:Date.now()};
   try{await setJson(cachePath,entry,{overwrite:true})}catch{}
   return {data,week:entry.week,status:'live',stale:false};
  }catch(error){if(cached)return{data:cached.data,week:cached.week,status:'cache',stale:true,warning:error.message};throw error}
 })().finally(()=>inflight.delete(path));
 inflight.set(path,promise);return promise;
}
export const questionRead=slug=>editionRead('/questions/'+encodeURIComponent(slug)+'/results');
export const categoryRead=slug=>editionRead('/categories/'+encodeURIComponent(slug)+'/rankings?limit=18');
export const brandRead=slug=>editionRead('/entities/'+encodeURIComponent(slug)+'/overview');
export function safeError(e){
 if(e.message==='KEY_MISSING')return '아직 GenRank API 키가 연결되지 않았습니다. 실제 측정값이 없으면 추천 점수를 임의로 만들지 않습니다.';
 if(e.message==='GENRANK_429')return 'GenRank API 요청 한도에 도달했습니다. 이전에 저장된 완결 주 데이터가 없으면 잠시 후 다시 시도해 주세요.';
 if(e.message==='EDITION_PENDING')return '새 에디션이 측정 중입니다. 완결된 주의 데이터를 확인하고 다시 추천할 수 있습니다.';
 if(e.name==='TimeoutError'||e.name==='AbortError')return 'GenRank 응답이 지연되고 있어요. 잠시 후 다시 시도해 주세요.';
 return '실제 측정 데이터를 지금 불러올 수 없어요. 잠시 후 다시 시도해 주세요.';
}
