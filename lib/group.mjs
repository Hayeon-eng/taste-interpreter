import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {getJson,setJson,getJsonVersion,compareAndSetJson} from './store.mjs';
import {sampleProfiles,themeMap,budgetChoices,recommend} from './catalog.mjs';
import {questionRead} from './genrank.mjs';
const random=n=>randomBytes(n).toString('hex');
const hash=s=>createHash('sha256').update(s).digest('hex');
const key=/^[a-f0-9]{64}$/;
const idPattern=/^[a-f0-9]{32}$/;
const path=id=>'rooms/'+id+'/room.json';
const match=(s,h)=>typeof s==='string'&&key.test(s)&&typeof h==='string'&&key.test(h)&&timingSafeEqual(Buffer.from(hash(s)),Buffer.from(h));
export class GroupError extends Error {constructor(code,message){super(message);this.code=code;}}
const fail=(code,message)=>{throw new GroupError(code,message)};
const sanitize=t=>({interests:t.interests.slice(0,3),avoid:t.avoid.slice(0,3),style:t.style,format:t.format});
const ttl=(demo)=>demo?1:30;
const validMember=m=>{if(typeof m!=='string'||!key.test(m))fail(400,'이 기기의 선물방 참여 키를 확인해 주세요.');return hash(m);};
function publicGift(x){return {id:x.id,slug:x.slug,name:x.name,theme:x.theme,themeName:x.themeName,estimate:x.estimate,week:x.week,fit:x.fit,question:x.question,qtitle:x.qtitle,category:x.category,mentions:x.mentions,total:x.total,models:x.models,modelCount:x.modelCount,availableModels:x.availableModels,modelDetails:x.modelDetails,why:x.why}}
export async function createRoom({demo=false,sample='',cardId='',ownerToken='',authorizeCard,readResponse}){
 let taste,cardRef='';
 if(demo){if(!Object.hasOwn(sampleProfiles,sample))fail(400,'예시 취향을 선택해 주세요.');taste=sampleProfiles[sample]}
 else{
  const owner=await authorizeCard(cardId,ownerToken);const response=await readResponse(cardId);
  if(!response)fail(409,'받는 사람이 취향 카드를 작성한 후 선물방을 만들 수 있어요.');
  if(response.shareGroup!==true)fail(403,'받는 사람이 공동 선물방 공유를 선택한 경우에만 방을 만들 수 있어요.');
  taste=response.taste;cardRef=owner.id;
 }
 const reads=await Promise.allSettled(taste.interests.slice(0,3).map(k=>questionRead(themeMap[k].question)));
 const data={};
 reads.forEach((r,i)=>{if(r.status==='fulfilled')data[themeMap[taste.interests[i]].question]=r.value.data});
 // Align approved interests to a single complete measured week for portfolio comparison.
 const counts={};for(const d of Object.values(data))if(d.week_start)counts[d.week_start]=(counts[d.week_start]||0)+1;
 const week=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||b.localeCompare(a))[0];
 for(const [q,d] of Object.entries(data))if(d.week_start!==week)delete data[q];
 const coverage=Object.entries(data).map(([question,d])=>({question,week,success:(d.responses??[]).filter(r=>r.status==='ok').length,models:[...new Set((d.responses??[]).filter(r=>r.status==='ok').map(r=>r.model_id))]}));
 const options=new Map();
 for(const {max} of budgetChoices)for(const x of recommend(taste,max,data))options.set(x.id,publicGift(x));
 if(!options.size)fail(503,'실측 후보를 아직 불러오지 못했어요. 다른 취향으로 다시 시도해 주세요.');
 const id=random(16),invite=random(32),ownerSecret=random(32),createdAt=Date.now();
 const room={id,inviteHash:hash(invite),ownerHash:hash(ownerSecret),demo,cardRef,taste:sanitize(taste),coverage,week,gifts:[...options.values()].sort((a,b)=>b.fit-a.fit||a.estimate.threshold-b.estimate.threshold).slice(0,30),claims:{},createdAt,expiresAt:createdAt+ttl(demo)*86400000,closed:false};
 await setJson(path(id),room,{ttlDays:ttl(demo)});
 return {id,invite,ownerSecret};
}
async function load(p,{authorizeOwner=false,readResponse}={}){
 if(!idPattern.test(p.id??''))fail(404,'선물방 주소가 올바르지 않아요.');
 const v=await getJsonVersion(path(p.id));const r=v?.data;
 if(!r||r.closed||r.expiresAt<=Date.now())fail(404,'이 선물방은 닫혔거나 이용 기간이 지났어요.');
 if(!match(p.invite,r.inviteHash))fail(403,'초대 링크 전체가 필요해요.');
 if(authorizeOwner&&!match(p.ownerSecret,r.ownerHash))fail(403,'방을 만든 사람만 이 작업을 할 수 있어요.');
 if(r.cardRef){const response=await readResponse(r.cardRef).catch(()=>null);if(!response?.shareGroup)fail(404,'받는 사람이 취향 공유를 종료했거나 카드가 삭제되었어요.');}
 return v;
}
export async function viewRoom(p,{readResponse}={}){
 const {data:r}=await load(p,{readResponse});const mine=validMember(p.member);
 const claims=Object.fromEntries(Object.entries(r.claims??{}).map(([id,h])=>[id,h===mine?'mine':'taken']));
 return {id:r.id,demo:r.demo,expiresAt:r.expiresAt,taste:r.taste,gifts:r.gifts,coverage:r.coverage??[],week:r.week??r.gifts?.[0]?.week,claims,owner:match(p.ownerSecret,r.ownerHash)};
}
export async function changeRoom(p,{readResponse}={}){
 const member=validMember(p.member);
 if(!['reserve','release'].includes(p.type))fail(400,'지원하지 않는 선물방 작업입니다.');
 for(let attempt=0;attempt<5;attempt++){
  const {data:r,version}=await load(p,{readResponse});if(!r.gifts.some(x=>x.id===p.giftId))fail(400,'실제 후보를 골라 주세요.');
  const claims={...r.claims},holder=Object.hasOwn(claims,p.giftId)?claims[p.giftId]:null;
  if(p.type==='reserve'){
   if(holder&&holder!==member)fail(409,'다른 친구가 먼저 선택했어요. 새로고침하면 다른 후보를 확인할 수 있어요.');
   if(holder===member)return {ok:true};
   // one candidate per participant; a different reservation must be explicitly released.
   if(Object.values(claims).includes(member))fail(409,'이미 선택한 후보가 있어요. 기존 선택을 먼저 취소해 주세요.');
   claims[p.giftId]=member;
  }else{
   if(holder!==member)fail(403,'내가 선택한 후보만 취소할 수 있어요.');
   delete claims[p.giftId];
  }
  if(await compareAndSetJson(path(r.id),{...r,claims},version,{ttlDays:ttl(r.demo)}))return {ok:true};
 }
 fail(409,'친구가 동시에 선택 중이에요. 현재 선물방을 다시 불러와 주세요.');
}
export async function closeRoom(p,{readResponse}={}){
 for(let k=0;k<5;k++){
  const {data:r,version}=await load(p,{authorizeOwner:true,readResponse});
  if(await compareAndSetJson(path(r.id),{id:r.id,inviteHash:r.inviteHash,ownerHash:r.ownerHash,closed:true,expiresAt:Date.now(),demo:r.demo},version,{ttlDays:1}))return{ok:true};
 }
 fail(409,'다른 변경 사항이 있어요. 다시 확인해 주세요.');
}
