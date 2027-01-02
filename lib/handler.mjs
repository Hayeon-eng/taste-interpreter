import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {themes,themeMap,questions,categories,budgetChoices,rels,occasions,sampleProfiles,normalizeTaste,safeText,aggregateQuestion,recommend,selectionSummary,contrastCases,avoidedCases,compareIntent} from './catalog.mjs';
import {questionRead,categoryRead,brandRead,sourceQuestion,sourceCategory,sourceBrand,safeError} from './genrank.mjs';
import {getJson,setJson,deleteJson} from './store.mjs';
import * as UI from './ui.mjs';
import {CLIENT} from './client.mjs';
import {ogPNG} from './og.mjs';
import {loadOverlap} from './overlap.mjs';
import {createRoom,viewRoom,changeRoom,closeRoom,GroupError} from './group.mjs';
const idRegex=/^[a-f0-9]{32}$/;
const secretRegex=/^[a-f0-9]{64}$/;
const hash=s=>createHash('sha256').update(s).digest('hex');
const origin=()=>process.env.VERCEL_ENV==='preview'&&process.env.VERCEL_URL?'https://'+process.env.VERCEL_URL:(process.env.APP_ORIGIN??'https://taste-interpreter.vercel.app');
const ownerPath=id=>'cards/'+id+'/owner.json';
const responsePath=id=>'cards/'+id+'/response.json';
const parseBody=async req=>{
 if(req.body!==undefined){if(typeof req.body==='object')return req.body;if(typeof req.body==='string'&&req.body.length<16384)return JSON.parse(req.body);throw Error('BODY_INVALID')}
 let arr=[],size=0;for await (const part of req){size+=part.length;if(size>16384)throw Error('BODY_INVALID');arr.push(part)}
 return JSON.parse(Buffer.concat(arr).toString('utf8')||'{}')
};
const publicBudget=b=>{const n=Number(b);return budgetChoices.some(x=>x.max===n)?n:50000};
class AppError extends Error{constructor(code,msg){super(msg);this.code=code}}
const bad=(code,msg)=>{throw new AppError(code,msg)};
async function card(id){if(!idRegex.test(id??''))bad(404,'링크를 찾을 수 없어요.');const data=await getJson(ownerPath(id));if(!data)bad(404,'카드가 없거나 삭제되었어요.');return data}
async function authorize(id,secret){if(!secretRegex.test(secret??''))bad(403,'발신자 전용 비밀 링크가 필요해요.');const data=await card(id);if(!timingSafeEqual(Buffer.from(hash(secret)),Buffer.from(data.secretHash)))bad(403,'발신자 전용 비밀 링크가 필요해요.');return data}
async function create(p){
 if(p.consent!=='on'||!p.alias||!safeText(p.alias,24))bad(400,'호칭과 이용 동의를 확인해 주세요.');
 if(!rels.includes(p.relation)||!occasions.includes(p.occasion))bad(400,'관계와 기념일을 선택해 주세요.');
 const id=randomBytes(16).toString('hex'),secret=randomBytes(32).toString('hex');
 await setJson(ownerPath(id),{id,secretHash:hash(secret),alias:safeText(p.alias,24),relation:p.relation,occasion:p.occasion,budget:publicBudget(p.budget),createdAt:Date.now()});
 return {id,secret};
}
async function answer(p){
 await card(p.id);if(p.consent!=='on')bad(400,'취향 공유 동의가 필요해요.');
 const taste=normalizeTaste(p.taste);if(!taste.interests.length)bad(400,'좋아하는 분야를 한 가지 이상 선택하세요.');
 const existing=await getJson(responsePath(p.id));if(existing)bad(409,'이 취향 카드는 이미 전달되었어요. 중복 작성하지 않아도 됩니다.');
 try{await setJson(responsePath(p.id),{taste,shareGroup:p.shareGroup==='on',createdAt:Date.now()})}catch(e){if(await getJson(responsePath(p.id)))bad(409,'이 취향 카드는 이미 전달되었어요.');throw e}
 return {ok:true}
}
async function compute(taste,budget,extra={}){
 const keys=[...new Set(taste.interests.filter(x=>themeMap[x]&&!taste.avoid.includes(x)).map(x=>themeMap[x].question))].slice(0,3);
 const evidenceKeys=[...new Set([...keys,...taste.avoid.slice(0,1).filter(x=>themeMap[x]).map(x=>themeMap[x].question),...(extra.relation==='부모님'?[themeMap.care.question]:[])])];
 const reads=await Promise.allSettled(evidenceKeys.map(x=>questionRead(x)));
 const resultMap={},errors=[];let stale=false;
 reads.forEach((r,i)=>{if(r.status==='fulfilled'){resultMap[evidenceKeys[i]]=r.value.data;stale||=r.value.stale}else errors.push(safeError(r.reason))});
 const gifts=recommend(taste,budget,resultMap);const coverage=keys.filter(q=>resultMap[q]).map(q=>({question:q,week:resultMap[q].week_start,success:(resultMap[q].responses??[]).filter(r=>r.status==='ok').length,models:[...new Set((resultMap[q].responses??[]).filter(r=>r.status==='ok').map(r=>r.model_id))]}));return {taste,budget,gifts,coverage,contrasts:contrastCases(taste,budget,resultMap,gifts),avoided:avoidedCases(taste,resultMap,gifts),selection:selectionSummary(taste,budget,resultMap),intentComparison:compareIntent(taste,extra.relation,resultMap,gifts),errors:[...new Set(errors)],stale,...extra};
}
async function result(p){
 const owner=await authorize(p.id,p.secret),pref=await getJson(responsePath(p.id));
 if(!pref)return {waiting:true,id:owner.id};
 return compute(pref.taste,p.budget===undefined?owner.budget:publicBudget(p.budget),{alias:owner.alias,id:owner.id,relation:owner.relation,occasion:owner.occasion,shareGroup:pref.shareGroup===true})
}
async function erase(p){await authorize(p.id,p.secret);await deleteJson(responsePath(p.id));await deleteJson(ownerPath(p.id));return {ok:true}}
const send=(res,code,content,type='text/html; charset=utf-8',cache='no-store',sameOriginFrame=false)=>{
 res.statusCode=code;res.setHeader('Content-Type',type);res.setHeader('Cache-Control',cache);res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options',sameOriginFrame?'SAMEORIGIN':'DENY');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 if(type.includes('text/html'))res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors "+(sameOriginFrame?"'self'":"'none'")+"; form-action 'self'");
 res.end(content);
}
const html=(res,opts,status=200,cache='no-store')=>send(res,status,UI.page({origin:origin(),...opts}),'text/html; charset=utf-8',cache,!opts.privatePage&&(opts.path==='/'||opts.path?.startsWith('/?')));
const json=(res,status,o)=>send(res,status,JSON.stringify(o),'application/json; charset=utf-8');
const esc=UI.esc;
const noData=(message)=>'<div class="note"><strong>실측 데이터 대기</strong><p>'+esc(message)+'</p><p class="small">잠시 뒤 브라우저를 새로고침해 주세요.</p></div>';
const sourceLink=(url,text)=>'<a target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc(text)+'</a>';
const internalLink=(path,text)=>'<a href="'+esc(path)+'">'+esc(text)+'</a>';
const brandLink=e=>internalLink('/brand/'+encodeURIComponent(e.slug),e.name);
const categoryLink=k=>internalLink('/category/'+encodeURIComponent(k),k);
const pageSlug=s=>typeof s==='string'&&s.length<=150&&/^[\p{L}\p{N}_.\-]+$/u.test(s);
const jsonSafe=x=>JSON.stringify(x).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
async function qPage(res,slug){
 if(!questions.includes(slug))return html(res,{title:'찾을 수 없는 질문',desc:'지원하는 선물 질문을 골라 주세요.',path:'/question/'+encodeURIComponent(slug),content:'<div class="data-wrap"><h1>지원하는 선물 질문이 아니에요.</h1><a href="/method">지원 질문 보기</a></div>'},404);
 const t=themes.find(x=>x.question===slug);let title=t.qtitle,body,week,stale;
 try{
  const r=await questionRead(slug);title=r.data.question?.text??title;week=r.week;stale=r.stale;let rows=aggregateQuestion(r.data);
  body='<p>이 질문의 실제 성공 응답 '+(rows[0]?.total??0)+'건 중 언급 수를 자체 집계했습니다. 공식 GenRank 점수 순위와는 다른 정렬입니다.</p><ul class="data-list">'+rows.slice(0,18).map(x=>'<li><div>'+brandLink(x)+'<br><span>'+x.models.length+'개 AI 서비스 언급</span></div><strong>'+x.mentions+'/'+x.total+'</strong></li>').join('')+'</ul>'+(rows.length?'':'<p>아직 성공 응답에 브랜드가 집계되지 않았어요.</p>')+'<p>카테고리: '+internalLink('/category/'+t.category,t.categoryName)+' · '+sourceLink(sourceCategory(t.category),'GenRank 카테고리 원문')+'</p>';
 }catch(e){body=noData(safeError(e))}
 return html(res,{title,desc:t.name+' 선물을 위한 GenRank.com 실제 한국 질문 응답과 언급 근거.',path:'/question/'+slug,content:UI.dataView(title,body,week,sourceQuestion(slug),stale)},200,'public, s-maxage=300, stale-while-revalidate=60');
}
async function cPage(res,slug){
 if(!categories.includes(slug))return html(res,{title:'카테고리 없음',desc:'지원하는 카테고리를 확인하세요.',path:'/category/'+encodeURIComponent(slug),content:'<div class="data-wrap"><h1>카테고리를 찾지 못했어요.</h1><a href="/method">데이터 목록</a></div>'},404);
 const t=themes.find(x=>x.category===slug);let title=t.categoryName,body,week,stale;
 try{const r=await categoryRead(slug);week=r.week;stale=r.stale;title=r.data.category?.name_ko??title;body='<p>GenRank.com 공식 카테고리 순위 · 해당 질문들의 종합 지표입니다.</p><ul class="data-list">'+(r.data.rankings??[]).map(x=>'<li><div><strong>'+x.rank+'위</strong> '+brandLink(x)+'</div><span>공식 점수 '+Number(x.score).toFixed(1)+'</span></li>').join('')+'</ul>'}catch(e){body=noData(safeError(e))}
 body+='<h3>선물 질문 찾아보기</h3><ul class="data-list">'+themes.filter(x=>x.category===slug).map(t=>'<li>'+internalLink('/question/'+t.question,t.qtitle)+'</li>').join('')+'</ul>';
 return html(res,{title:title+' 선물 데이터',desc:title+' GenRank.com 공개 카테고리 측정 순위 및 관련 선물 질문.',path:'/category/'+slug,content:UI.dataView(title,body,week,sourceCategory(slug),stale)},200,'public, s-maxage=300, stale-while-revalidate=60');
}
async function bPage(res,slug){
 if(!pageSlug(slug))return html(res,{title:'브랜드 없음',desc:'브랜드를 찾을 수 없어요.',path:'/brand',content:'<div class="data-wrap"><h1>올바른 브랜드 주소가 아니에요.</h1><a href="/method">데이터 찾아보기</a></div>'},404);
 let title=slug,body,week,stale;
 try{const r=await brandRead(slug);const e=r.data.entity;if(!e)throw Error('BRAND_EMPTY');title=e.name;week=r.week;stale=r.stale;
 body='<p>'+esc(e.description??'GenRank.com에서 측정한 브랜드 데이터입니다.')+'</p><div class="note">최근 4주 실제 언급 '+esc(e.score_summary?.mentions_4w??'미집계')+'회 · 질문 '+esc(e.score_summary?.questions??'미집계')+'개</div><h3 style="margin-top:25px">관련 카테고리</h3><ul class="data-list">'+(e.categories??[]).slice(0,12).map(c=>'<li><span>'+esc(c.name_ko)+'</span>'+sourceLink(sourceCategory(c.key),'GenRank 카테고리')+'</li>').join('')+'</ul>';
 if(e.website&&/^https?:\/\//i.test(e.website))body+='<p>'+sourceLink(e.website,'브랜드 공식 홈페이지')+'</p>';
 }catch(e){body=noData(safeError(e))}
 return html(res,{title:title+' 선물 근거',desc:title+' GenRank.com 브랜드 언급 근거와 관련 카테고리를 살펴보세요.',path:'/brand/'+encodeURIComponent(slug),content:UI.dataView(title,body,week,sourceBrand(slug),stale)},200,'public, s-maxage=300, stale-while-revalidate=60');
}
export default async function handler(req,res){
 try{
 const url=new URL(req.url??'/',origin());let path=url.pathname;
 const route=req.query?.route??url.searchParams.get('route');if(path.startsWith('/api/index')&&route!==null&&route!==undefined)path='/'+String(route).replace(/^\/+/, '');
 const action=req.query?._action??url.searchParams.get('_action');
 if(action){
  if(req.method!=='POST')return json(res,405,{error:'POST만 지원합니다.'});
  if(req.headers.origin&&req.headers.origin!==origin()&&req.headers.origin!=='https://'+req.headers.host&&!(process.env.USE_LOCAL_STORE==='1'&&!process.env.VERCEL&&req.headers.origin==='http://'+req.headers.host))return json(res,403,{error:'잘못된 요청입니다.'});
  try{const p=await parseBody(req);const deps={authorizeCard:authorize,readResponse:id=>getJson(responsePath(id))};const methods={create,answer,result,delete:erase,groupCreate:p=>createRoom({...p,...deps}),groupView:p=>viewRoom(p,deps),groupChange:p=>changeRoom(p,deps),groupClose:p=>closeRoom(p,deps)};if(!methods[action])return json(res,404,{error:'지원하지 않는 요청입니다.'});return json(res,200,await methods[action](p))}
  catch(e){const code=(e instanceof AppError||e instanceof GroupError)?e.code:503;return json(res,code,{error:code===503?'서버 저장소 연결이 원활하지 않아요. 잠시 뒤 다시 시도해 주세요.':e.message})}
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'GET만 지원합니다.'});
 if(/^\/photos\/(hero|ritual|home|practical|coffee|jewel|tech|care|group|celebrate)\.jpg$/.test(path)){const filename=path.split('/').at(-1);return send(res,200,await readFile(new URL('../photos/'+filename,import.meta.url)),'image/jpeg','public,max-age=86400');}
 if(path==='/style.css')return send(res,200,UI.CSS,'text/css; charset=utf-8','public, max-age=86400');
 if(path==='/app.js')return send(res,200,CLIENT,'text/javascript; charset=utf-8','public, max-age=86400');
 if(path==='/og')return send(res,200,ogPNG(safeText(url.searchParams.get('label'),80)),'image/png','public, max-age=86400');
 if(path==='/robots.txt')return send(res,200,'User-agent: *\nAllow: /\nSitemap: '+origin()+'/sitemap.xml\n','text/plain','public, max-age=86400');
 if(path==='/sitemap.xml'){const pages=['/','/create','/demo','/group','/insights','/method','/evidence','/brand/ilkwang-lighting','/brand/ck-one','/brand/byredo-blanche',...questions.map(x=>'/question/'+x),...categories.map(x=>'/category/'+x)];return send(res,200,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+esc(origin()+p)+'</loc></url>').join('')+'</urlset>','application/xml','public, max-age=3600')}
 if(path==='/'){
 const key=Object.hasOwn(sampleProfiles,url.searchParams.get('sample'))?url.searchParams.get('sample'):'cozy';
 const b=publicBudget(url.searchParams.get('budget'));const result=await compute(sampleProfiles[key],b,{demo:true,sample:key});
 const canonical=key==='cozy'&&b===50000?'/':'/?sample='+key+'&budget='+b;
 return html(res,{title:canonical==='/'?'취향통역소':result.taste.nickname+' · '+b.toLocaleString('ko-KR')+'원 추천',desc:'친구에게 취향 링크만 보내고, 답변이 오면 예산에 맞는 선물 후보 세 가지를 나만 확인하세요. 실제 GenRank AI 추천 데이터를 근거로 고릅니다.',path:canonical,content:UI.homeV6(result)},200,'public, s-maxage=300, stale-while-revalidate=60');
 }
 if(path==='/create')return html(res,{title:'비밀 취향 카드 만들기',desc:'선물 받는 사람의 취향을 비밀 카드로 모으고 나만의 추천 결과를 확인하세요.',path,content:UI.createFormV6()});
 if(path==='/demo')return html(res,{title:'30초 미리 체험',desc:'가상의 취향 프로필로 예산별 실제 GenRank 선물 추천을 체험하세요.',path,content:UI.demoForm()});
 if(path==='/demo/result'){
 const key=Object.hasOwn(sampleProfiles,url.searchParams.get('sample'))?url.searchParams.get('sample'):'cozy';const b=publicBudget(url.searchParams.get('budget'));const relation=url.searchParams.get('relation')==='parent'?'부모님':'';const result=await compute(sampleProfiles[key],b,{demo:true,sample:key,relation});
 const primary=[];for(const x of result.gifts){if(!primary.some(y=>y.theme===x.theme))primary.push(x);if(primary.length===3)break}for(const x of result.gifts){if(primary.length===3)break;if(!primary.some(y=>y.id===x.id))primary.push(x)}
 const body='<div class="result-wrap v6-result-shell"><section id="demo-root" aria-live="polite"><div class="ticket"><h1>'+esc(result.taste.nickname)+' 예시 추천 결과</h1><p>'+esc(result.taste.note)+'</p><h2>추천 후보 '+primary.length+'건</h2><ul class="data-list">'+primary.map(x=>'<li><a href="/brand/'+encodeURIComponent(x.slug)+'">'+esc(x.name)+'</a><span>언급 응답 '+x.mentions+'/'+x.total+' / 측정 주 '+esc(x.week)+'</span><p>'+esc(x.why.join(' · '))+' · 검토 기준 '+x.estimate.threshold.toLocaleString('ko-KR')+'원 (실제 판매가 확인 필요)</p><p>'+sourceLink(sourceQuestion(x.question),'GenRank 질문 원문')+' · '+sourceLink(sourceBrand(x.slug),'GenRank 브랜드 원문')+' · <a href="https://search.shopping.naver.com/search/all?query='+encodeURIComponent(x.name+' '+x.estimate.format)+'&amp;maxPrice='+b+'" target="_blank" rel="noreferrer">판매가 확인</a></p></li>').join('')+'</ul>'+result.errors.map(e=>'<p>'+esc(e)+'</p>').join('')+'<p>출처: GenRank.com</p><a href="/demo">다른 가상 취향 체험</a></div></section><script id="demo-payload" type="application/json">'+jsonSafe(result)+'</script></div>';
 return html(res,{title:result.taste.nickname+' 예시 추천 결과',desc:'가상의 취향과 예산을 결합한 실제 GenRank API 근거 기반 추천.',path:'/demo/result?sample='+key+'&budget='+b+(relation?'&relation=parent':''),content:body});
 }
 if(path==='/insights'){
  const a=await loadOverlap();return html(res,{title:'AI 추천 겹침 지도',desc:'7개 GenRank 공식 질문의 같은 측정 주 응답을 교차 비교하는 추천 겹침 지도',path,content:UI.overlapPage(a)},200,'public, s-maxage=300, stale-while-revalidate=60');
 }
 if(path==='/group')return html(res,{title:'비밀 선물방 체험',desc:'친구들과 비밀 선물의 중복 후보를 피하고 각자 선물 후보를 찜하세요.',path,content:UI.groupIntroV5()});
 if(path.startsWith('/group/')){
  const id=path.split('/')[2];if(idRegex.test(id))return html(res,{title:'비밀 선물방',desc:'초대받은 선물 준비 친구만 사용하는 비공개 선물방.',path,privatePage:true,content:UI.groupShellV5(id)});
 }
 if(path==='/saved')return html(res,{title:'나의 취향 서랍',desc:'저장한 취향 카드와 생일 알림을 모아보세요.',path,privatePage:true,content:UI.saved()});
 if(path==='/mobile-review'){
 const desktop=url.searchParams.get('size')==='desktop',w=desktop?1440:390,h=desktop?900:844;
 return send(res,200,'<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>'+w+'×'+h+' 실제 반응형 화면</title><meta name="robots" content="noindex"></head><body style="margin:0;min-width:'+w+'px;background:#edf1f7;display:flex;justify-content:center"><iframe title="'+w+'×'+h+' 실제 취향통역소 메인" src="/" style="flex:0 0 '+w+'px;width:'+w+'px;height:'+h+'px;border:0;background:white"></iframe></body></html>','text/html; charset=utf-8','no-store');
 }
 if(path==='/evidence')return html(res,{title:'공식 데이터·화면 검증',desc:'취향통역소 실제 측정 데이터와 모바일·SSR 검증 근거.',path,content:UI.evidencePageV6()});
 if(path==='/method')return html(res,{title:'추천 방법과 개인정보',desc:'GenRank 실측 데이터, 취향 적합도, 예산 가이드, 비밀 링크, 생일 알림을 설명합니다.',path,content:UI.methodV5()});
 if(path.startsWith('/card/')){
 const id=path.split('/')[2];try{const c=await card(id);const r=await getJson(responsePath(id));return html(res,{title:'당신에게 온 취향 카드',desc:'좋아하는 취향과 선물 형태를 가볍게 선택해 주세요.',path,privatePage:true,content:r?'<div class="form-wrap"><div class="ticket"><h1>취향이 이미 전해졌어요.</h1><p>선물은 여전히 비밀이에요. 중복 작성하지 않아도 됩니다.</p><a class="ghost" href="/">홈으로</a></div></div>':UI.tasteFormV6(id,c.alias)})}catch(e){return html(res,{title:'취향 카드 열 수 없음',desc:'카드가 삭제되었거나 현재 저장소에 접속하기 어렵습니다.',path,privatePage:true,content:'<div class="form-wrap"><div class="ticket"><h1>카드를 열 수 없어요.</h1><p>'+esc(e instanceof AppError?e.message:'잠시 후 다시 시도해 주세요.')+'</p><a href="/">홈으로</a></div></div>'},e.code??503)}
 }
 if(path.startsWith('/result/')){const id=path.split('/')[2];if(idRegex.test(id))return html(res,{title:'발신자 전용 결과',desc:'비밀 결과 링크를 가진 발신자만 취향과 추천을 확인할 수 있습니다.',path,privatePage:true,content:UI.resultShellV6(id)});}
 if(path.startsWith('/question/'))return qPage(res,decodeURIComponent(path.slice(10)));
 if(path.startsWith('/category/'))return cPage(res,decodeURIComponent(path.slice(10)));
 if(path.startsWith('/brand/'))return bPage(res,decodeURIComponent(path.slice(7)));
 return html(res,{title:'페이지 없음',desc:'취향통역소의 홈으로 이동하세요.',path,content:'<div class="data-wrap"><h1>이 페이지는 아직 없어요.</h1><a class="cta" href="/">홈으로 돌아가기</a></div>'},404);
 }catch(e){return html(res,{title:'잠시 후 다시',desc:'서버 연결 상태를 확인하고 다시 시도해 주세요.',path:'/',content:'<div class="form-wrap"><div class="ticket"><h1>잠시 연결이 어려워요.</h1><p>입력한 정보를 다시 확인하기 전에 기존 링크를 보관해 주세요.</p><a href="/">홈으로 돌아가기</a></div></div>'},503)}
}
