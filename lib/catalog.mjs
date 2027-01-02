export const themes = [
 {id:'ritual',name:'향과 무드',desc:'좋은 향으로 하루의 온도를 바꾸는 사람',mark:'01',color:'#e8b9a9',question:'perfumes-someone-buying-first-fragrance-ko',qtitle:'향수 입문자에게 좋은 향수는?',category:'products-beauty-fragrance',categoryName:'향수',gift:'향수·디스커버리 세트',ranges:[15000,40000,80000,150000],tone:'향수와 향 제품을 좋아함'},
 {id:'home',name:'집과 공간',desc:'작은 집의 디테일도 소중히 하는 사람',mark:'02',color:'#ddd6ae',question:'home-decor-transactional-objet-vase',qtitle:'집들이 선물용 인테리어 소품 브랜드 추천해 줘',category:'products-home-decor',categoryName:'인테리어 소품',gift:'오브제·인테리어 소품',ranges:[10000,25000,40000,80000],tone:'리빙과 공간 꾸미기에 관심 있음'},
 {id:'practical',name:'실용적인 일상',desc:'매일 쓰는 물건이 가장 반가운 사람',mark:'03',color:'#a8c1b2',question:'home-bedding-transactional-towel',qtitle:'집들이 선물용 수건 세트 추천해 줘',category:'products-home-bedding',categoryName:'침구 및 타월',gift:'프리미엄 타월·생활 세트',ranges:[10000,25000,50000,80000],tone:'일상에서 사용할 선물 선호'},
 {id:'coffee',name:'먹고 마시는 즐거움',desc:'좋아하는 카페와 차가 있는 사람',mark:'04',color:'#d5b58d',question:'subscription-best-general-3',qtitle:'커피 원두 정기구독 서비스 추천해 줘',category:'services-subscription',categoryName:'정기구독 서비스',gift:'원두·커피 샘플러',ranges:[12000,25000,40000,80000],tone:'커피와 식음료에 관심 있음'},
 {id:'jewel',name:'나만의 포인트',desc:'작은 액세서리에 자기다움을 담는 사람',mark:'05',color:'#d9b6ca',question:'jewelry-pieces-make-gifts-ko',qtitle:'선물하기 좋은 주얼리는?',category:'products-fashion-jewelry',categoryName:'주얼리',gift:'주얼리·액세서리',ranges:[20000,50000,100000,200000],tone:'주얼리와 액세서리에 관심 있음'},
 {id:'tech',name:'도구와 테크',desc:'생활의 시간을 아껴주는 도구를 좋아하는 사람',mark:'06',color:'#b8c8cf',question:'electronics-best-general',qtitle:'선물하기 좋은 전자기기 추천해 줘',category:'products-electronics',categoryName:'전자기기 및 가젯',gift:'테크 액세서리·전자기기',ranges:[20000,50000,100000,250000],tone:'테크 제품과 편리한 기능 선호'},
 {id:'care',name:'돌봄과 쉼',desc:'몸과 마음의 편안함을 중요하게 여기는 사람',mark:'07',color:'#e7d3b9',question:'products-best-general-2',qtitle:'부모님 선물로 인기 있는 브랜드 추천해 줘',category:'products',categoryName:'제품',gift:'휴식·케어 선물',ranges:[25000,50000,100000,250000],tone:'휴식과 케어 제품에 관심 있음'},
];
export const budgetChoices=[{max:10000,label:'1만원 이하'},{max:30000,label:'3만원 이하'},{max:50000,label:'5만원 이하'},{max:100000,label:'10만원 이하'},{max:200000,label:'20만원 이하'},{max:500000,label:'50만원 이하'}];
export const styles=['미니멀','포근한','화려한','클래식','유쾌한'];
export const formats=['매일 쓰는 물건','먹고 없어지는 선물','오래 간직하는 선물','함께 경험하는 선물'];
export const rels=['친구','연인','부모님','가족','동료','기타'];
export const occasions=['생일','기념일','집들이','감사','그냥 마음을 전하고 싶을 때'];
export const themeMap = Object.fromEntries(themes.map(t=>[t.id,t]));
export const questions = [...new Set(themes.map(t=>t.question))];
export const categories = [...new Set(themes.map(t=>t.category))];
export const sampleProfiles = {
 cozy:{nickname:'커피·리빙형',interests:['coffee','home','ritual'],avoid:['jewel'],style:'포근한',format:'먹고 없어지는 선물',note:'집에서 커피를 내려 마시는 시간이 좋아요.',birthday:'05-14'},
 practical:{nickname:'실용·테크형',interests:['practical','tech','care'],avoid:['ritual'],style:'미니멀',format:'매일 쓰는 물건',note:'자리 차지하지 않는 물건이 좋아요.',birthday:'09-03'},
 spark:{nickname:'주얼리·향형',interests:['jewel','ritual','home'],avoid:['coffee'],style:'클래식',format:'오래 간직하는 선물',note:'실버 색상과 오래 쓸 수 있는 소품이 좋아요.',birthday:'02-18'}
};
export const editorial = [
 ['ritual',/랑방|lanvin|엘리자베스 아덴|elizabeth arden|클린|clean |ck |캘빈클라인|더 바디샵|the body shop/i,30000,'미니 향수·바디미스트'],
 ['ritual',/조 ?말론|jo malone|메종 마르지엘라|maison margiela|딥디크|diptyque|바이레도|byredo|이솝|aesop|산타마리아|산타 마리아/i,80000,'미니어처·디스커버리 세트'],
 ['ritual',/디올|dior|샤넬|chanel|구찌|gucci|톰 ?포드|tom ford/i,100000,'소용량 향수·한정 기프트'],
 ['home',/다이소|이케아|ikea|무인양품|muji|모던하우스/i,15000,'작은 오브제·테이블 소품'],
 ['home',/일광전구|ilkwang lighting|하오시|haoshi|디브스튜디오|deeb|오브제|무드등|도자기|램프/i,40000,'오브제 / 작은 조명'],
 ['practical',/송월|테리파머|코튼클라우드|프롬코튼|올리|코토나|캘리코튼|크로커다일|어메니티|플로피|로라애슐리|towel|타올|타월|수건/i,15000,'수건 2~3장 혹은 기프트 세트'],
 ['coffee',/빈브라더스|bean brothers|브라운체리|빈오너스|테라로사|커피|원두|coffee|브루|로스터/i,15000,'원두 소포장·샘플러'],
 ['jewel',/ost|로이드|제이에스티나|j\.estina|j estina|스톤헨지|stone henge|판도라|pandora|주리에떼|퀴스퀴스|올은/i,50000,'실버·미니 주얼리'],
 ['jewel',/스와로브스키|swarovski|디디에두보|didier dubot|비비안 웨스트우드|vivienne/i,120000,'기념일용 주얼리'],
 ['jewel',/티파니|tiffany|까르띠에|cartier|불가리|bvlgari|반클리프|van cleef|디올|dior|에르메스|hermes/i,300000,'브랜드 액세서리 · 가격 확인 필수'],
 ['tech',/브리츠|britz|jbl|anker|앤커|샤오미|xiaomi|보조배터리|충전기|케이블/i,25000,'소형 테크 액세서리'],
 ['tech',/버즈|buds|이어폰|스피커|스마트태그|airtag|에어태그|태그|키보드|마우스/i,60000,'소형 전자기기·액세서리'],
 ['tech',/sony|소니|헤드폰|airpods|에어팟|apple watch|애플워치|ipad|아이패드/i,200000,'전자기기·기프트'],
 ['care',/오설록|osulloc|티백|차 세트/i,20000,'티 컬렉션'],
 ['care',/닥스|daks|헤지스|hazzys|폴로|polo|라코스테|lacoste/i,50000,'스카프·소형 액세서리'],
 ['care',/설화수|sulwhasoo|후|whoo|estee|에스티|화장품/i,50000,'기초 케어 소형 세트'],
 ['care',/풀리오|pullio|휴플러스|휴테크/i,100000,'휴식용 마사지 소품']
];
export function relevantEstimate(theme,name){
 const match=editorial.find(x=>x[0]===theme.id&&x[1].test(name));
 return match?{threshold:match[2],format:match[3],confirmed:false}:null;
}
export function safeText(s,max=80){return typeof s==='string'?s.trim().slice(0,max):''}
export function normalizeTaste(p={}){
 const valid=x=>Array.isArray(x)?[...new Set(x.filter(k=>themeMap[k]))].slice(0,3):[];
 const interests=valid(p.interests),avoid=valid(p.avoid).filter(x=>!interests.includes(x));
 const birthday=safeText(p.birthday,5);
 return {nickname:safeText(p.nickname,24),interests,avoid,style:styles.includes(p.style)?p.style:'',format:formats.includes(p.format)?p.format:'',note:safeText(p.note,200),birthday:/^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.test(birthday)?birthday:''};
}
export function aggregateQuestion(data){
 const records=(data?.responses??[]).filter(r=>r.status==='ok');
 const map=new Map(),modelTotals=new Map();const models=new Set(records.map(r=>r.model_id));
 for(const row of records){
   modelTotals.set(row.model_id,(modelTotals.get(row.model_id)||0)+1);
   const seen=new Set();for(const e of row.entities??[]){
    if(!e.id||seen.has(e.id))continue;seen.add(e.id);
    const x=map.get(e.id)??{id:e.id,slug:e.slug,name:e.name,mentions:0,models:new Set(),ranks:[],byModel:new Map()};
    x.mentions++;x.models.add(row.model_id);
    const metric=x.byModel.get(row.model_id)??{mentions:0,ranks:[]};metric.mentions++;
    if(Number.isFinite(e.rank)){x.ranks.push(e.rank);metric.ranks.push(e.rank)}
    x.byModel.set(row.model_id,metric);map.set(e.id,x)
   }
 }
 return [...map.values()].map(x=>{
  const {byModel,...base}=x;
  return {...base,models:[...x.models],availableModels:[...models],sourceModels:(data.models??[]).map(m=>({id:m.model_id,name:m.name})),modelDetails:[...models].map(modelId=>{
   const metric=byModel.get(modelId),ranks=metric?.ranks??[];
   return {modelId,total:modelTotals.get(modelId),mentions:metric?.mentions??0,ranks,rank:ranks.length?Math.min(...ranks):null};
  }),meanRank:x.ranks.length?x.ranks.reduce((a,b)=>a+b,0)/x.ranks.length:null,total:records.length,modelCount:models.size,week:data.week_start};
 }).sort((a,b)=>b.mentions-a.mentions||(a.meanRank??99)-(b.meanRank??99)||a.name.localeCompare(b.name));
}
export function recommend(taste,budget,results){
 const desired=taste.interests.filter(x=>themeMap[x]&&!taste.avoid.includes(x));
 const rows=[];
 for(const t of desired.map(x=>themeMap[x])){
  const data=results[t.question];if(!data)continue;
  const all=aggregateQuestion(data);const top=all[0],topEstimate=top?relevantEstimate(t,top.name):null;
  for(let index=0;index<all.length;index++){
    const x=all[index],est=relevantEstimate(t,x.name);if(!est||est.threshold>budget)continue;
    const styleBonus=(taste.style==='미니멀'&&['practical','home','tech'].includes(t.id))||(taste.style==='포근한'&&['ritual','home','coffee'].includes(t.id))||(taste.style==='클래식'&&['ritual','jewel'].includes(t.id))?8:0;
    const formatBonus=(taste.format==='먹고 없어지는 선물'&&t.id==='coffee')||(taste.format==='오래 간직하는 선물'&&['jewel','home'].includes(t.id))||(taste.format==='매일 쓰는 물건'&&['practical','tech'].includes(t.id))?8:0;
    const order=desired.indexOf(t.id);const evidence=x.total?x.mentions/x.total:0;
    const fit=Math.min(99,Math.round(58+Math.max(0,12-order*5)+styleBonus+formatBonus+(budget>=est.threshold*1.5?6:1)+evidence*10));
    rows.push({...x,theme:t.id,themeName:t.name,question:t.question,qtitle:data.question?.text??t.qtitle,category:t.category,estimate:est,fit,position:index+1,top:top?{name:top.name,mentions:top.mentions,total:top.total,slug:top.slug,threshold:topEstimate?.threshold??null,excluded:!topEstimate?'guide':topEstimate.threshold>budget?'budget':null}:null,why:[t.tone,'선택한 관심사와 일치',styleBonus?'선호 분위기와 일치':null,formatBonus?'선호 선물 형태와 일치':null,budget>=est.threshold?'자체 예산 가이드 통과':null].filter(Boolean)});
  }
 }
 const sorted=rows.sort((a,b)=>b.fit-a.fit||b.mentions-a.mentions);
 // diversify: a maximum of two from each taste category, up to six.
 const picked=[],per={};for(const x of sorted){if((per[x.theme]??0)>=2||picked.some(y=>y.id===x.id))continue;per[x.theme]=(per[x.theme]??0)+1;picked.push(x);if(picked.length===6)break}
 return picked;
}

export function selectionSummary(taste,budget,results){
 let measured=0,overBudget=0,noGuide=0;
 for(const t of taste.interests.filter(x=>themeMap[x]&&!taste.avoid.includes(x)).map(x=>themeMap[x])){
  const rows=aggregateQuestion(results[t.question]);
  measured+=rows.length;
  for(const x of rows){const est=relevantEstimate(t,x.name);if(!est)noGuide++;else if(est.threshold>budget)overBudget++}
 }
 return {measured,overBudget,noGuide,avoided:taste.avoid.length}
}

// Directly compare the measured highest-mention candidate with the eligible choice.
// Avoided fields are intentionally read for evidence only; never passed into recommend().
export function contrastCases(taste,budget,data,gifts){
 const cases=[];
 for(const themeId of taste.interests){
  const t=themeMap[themeId];if(!t||taste.avoid.includes(themeId))continue;
  const ranked=aggregateQuestion(data[t.question]);const top=ranked[0];
  if(!top)continue;
  const estimate=relevantEstimate(t,top.name);
  const rejected=!estimate?'guide':estimate.threshold>budget?'budget':null;
  const alternative=gifts.find(x=>x.theme===t.id&&x.id!==top.id);
  if(rejected&&alternative&&top.mentions>=alternative.mentions){
    cases.push({kind:rejected,theme:t.id,themeName:t.name,question:t.question,qtitle:data[t.question]?.question?.text??t.qtitle,category:t.category,top:{...top,estimate},alternative,reason:rejected==='budget'?'검토 기준 '+estimate.threshold.toLocaleString('ko-KR')+'원으로 선택 예산을 초과':'자체 가격 가이드에 검토할 구성이 없어 제외'});
  }
 }
 return cases.sort((a,b)=>(b.kind==='budget')-(a.kind==='budget')||b.top.mentions-a.top.mentions);
}
export function avoidedCases(taste,data,gifts){
 const cases=[];
 for(const themeId of taste.avoid){
   const t=themeMap[themeId];if(!t)continue;const ranked=aggregateQuestion(data[t.question]);const top=ranked[0];if(!top)continue;
   cases.push({kind:'avoid',theme:t.id,themeName:t.name,question:t.question,qtitle:data[t.question]?.question?.text??t.qtitle,category:t.category,top:{...top,estimate:relevantEstimate(t,top.name)},alternative:gifts[0]??null,reason:'받는 사람이 '+t.name+' 분야를 피하고 싶다고 선택'});
 }
 return cases;
}

// Compare actual general parent-gift question against a selected preference question.
// The baseline applies only when the sender explicitly selects 부모님, not all family.
export function compareIntent(taste,relation,data,gifts){
 if(relation!=='부모님')return null;
 const base=themeMap.care;
 const desired=taste.interests.map(x=>themeMap[x]).find(t=>t&&t.id!=='care'&&!taste.avoid.includes(t.id));
 if(!desired)return null;
 const a=data[base.question],b=data[desired.question];
 if(!a||!b||!a.week_start||a.week_start!==b.week_start)return null;
 const left=aggregateQuestion(a),right=aggregateQuestion(b);if(!left.length||!right.length)return null;
 const ids=new Set(left.map(x=>x.id)),other=new Set(right.map(x=>x.id));
 const intersection=[...ids].filter(x=>other.has(x)).length;
 const topLeft=left[0],topRight=right[0];
 const top=x=>({name:x.name,slug:x.slug,mentions:x.mentions,total:x.total,modelCount:x.modelCount,modelMentions:x.models.length});
 return {week:a.week_start,intersection,union:new Set([...ids,...other]).size,left:{question:base.question,title:a.question?.text??base.qtitle,count:ids.size,success:left[0].total,top:top(topLeft)},right:{question:desired.question,title:b.question?.text??desired.qtitle,count:other.size,success:right[0].total,top:top(topRight),theme:desired.name},picked:gifts.find(x=>x.theme===desired.id)?.name??null};
}
