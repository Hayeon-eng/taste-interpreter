import {themeMap,styles,formats,budgetChoices} from './catalog.mjs';
import {icon} from './ui.mjs';
import {allocationClient} from './allocation.mjs';
const iconStrings=Object.fromEntries(Object.keys(themeMap).map(k=>[k,icon(k)]));
export const CLIENT='const THEMES='+JSON.stringify(themeMap)+';const ICONS='+JSON.stringify(iconStrings)+';const BUDGETS='+JSON.stringify(budgetChoices)+';'+allocationClient+String.raw`
const $=(s,root=document)=>root.querySelector(s);
const esc=(v='')=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const money=n=>Number(n).toLocaleString('ko-KR')+'원';
const lnk=(url,label,cls='')=>'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noreferrer">'+esc(label)+'</a>';
function status(id,text,error=false){let v=$(id);if(!v)return;v.classList.toggle('error',error);v.classList.add('on');v.innerHTML=text}
async function api(route,body){const r=await fetch('/api/index?_action='+route,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body)});let payload;try{payload=await r.json()}catch{throw new Error('서버 응답을 불러올 수 없어요. 잠시 후 다시 시도해 주세요.')};if(!r.ok)throw new Error(payload.error||'잠시 후 다시 시도해 주세요.');return payload}
function readSaved(){try{return JSON.parse(localStorage.getItem('taste-drawer-v1')||'[]')}catch{return []}}
function storeCard(card){try{const list=readSaved().filter(x=>x.id!==card.id);list.unshift({...card,savedAt:Date.now()});localStorage.setItem('taste-drawer-v1',JSON.stringify(list))}catch{}}
function forget(id){try{localStorage.setItem('taste-drawer-v1',JSON.stringify(readSaved().filter(x=>x.id!==id)))}catch{}}
function copy(value){if(navigator.clipboard)return navigator.clipboard.writeText(value);let el=document.createElement('textarea');el.value=value;document.body.append(el);el.select();document.execCommand('copy');el.remove();return Promise.resolve()}
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{let old=b.textContent;try{await copy(document.getElementById(b.dataset.copy).textContent);b.textContent='복사 완료';setTimeout(()=>b.textContent=old,1400)}catch{b.textContent='링크를 길게 눌러 복사해 주세요.'}}));
const c=$('#create-form');
if(c)c.addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(c);const btn=c.querySelector('button[type=submit]');btn.disabled=true;status('#create-status','<span class="spinner"></span>비밀 링크 준비 중');try{const a=await api('create',Object.fromEntries(fd));const rp=location.origin+'/card/'+a.id;const sp=location.origin+'/result/'+a.id+'#'+a.secret;$('#recipient-link').textContent=rp;const sh=$('#share-taste');if(sh&&navigator.share){sh.classList.remove('hidden');sh.onclick=()=>navigator.share({title:'너의 취향이 궁금해',text:'요즘 좋아하는 것만 골라줘!',url:rp}).catch(()=>{});}$('#sender-link').textContent=sp;$('#view-result').href=sp;storeCard({id:a.id,alias:fd.get('alias'),url:sp,recipient:rp,budget:Number(fd.get('budget'))});c.classList.add('hidden');$('#create-done').classList.remove('hidden');$('#create-done').scrollIntoView({behavior:'smooth',block:'start'});}catch(e){status('#create-status',esc(e.message),true)}finally{btn.disabled=false}});
const tf=$('#taste-form');
if(tf){
 ['interests','avoid'].forEach(k=>tf.addEventListener('change',e=>{if(e.target.name===k&&tf.querySelectorAll('[name='+k+']:checked').length>3){e.target.checked=false;status('#taste-status','최대 3개까지 선택할 수 있어요.')}}));
 tf.addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(tf);const interests=fd.getAll('interests');if(!interests.length){status('#taste-status','좋아하는 분야를 최소 하나 선택해 주세요.',true);return}const avoid=fd.getAll('avoid');if(avoid.some(x=>interests.includes(x))){status('#taste-status','좋아하는 분야와 피하는 분야는 겹치지 않도록 골라 주세요.',true);return}let birthday='';if(fd.get('month')||fd.get('day')){const m=Number(fd.get('month')),d=Number(fd.get('day')),date=new Date(Date.UTC(2028,m-1,d));if(!(m>0&&m<13&&d>0&&date.getUTCMonth()===m-1&&date.getUTCDate()===d)){status('#taste-status','생일 날짜를 정확하게 골라 주세요.',true);return}birthday=String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
 const btn=tf.querySelector('button[type=submit]');btn.disabled=true;status('#taste-status','<span class="spinner"></span>취향 전달 중');try{await api('answer',{id:tf.dataset.id,taste:{nickname:fd.get('nickname'),interests,avoid,style:fd.get('style'),format:fd.get('format'),note:fd.get('note'),birthday},consent:fd.get('consent'),shareGroup:fd.get('shareGroup')});tf.classList.add('hidden');$('#taste-done').classList.remove('hidden');$('#taste-done').scrollIntoView({behavior:'smooth'})}catch(e){status('#taste-status',esc(e.message),true)}finally{btn.disabled=false}});
}
const df=$('#demo-form');
if(df)df.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(df);location.href='/demo/result?sample='+encodeURIComponent(f.get('sample'))+'&budget='+encodeURIComponent(f.get('budget'))});
const AI=[['ChatGPT','openai/'],['네이버 AI 브리핑','serpapi/naver-ai-overview'],['네이버 AI탭','serpapi/naver-ai-mode'],['Claude','anthropic/'],['Gemini','google/gemini'],['구글 AI 개요','serpapi/google-ai-overview']];
function modelBadges(x){return AI.map(([name,prefix])=>{
 const available=(x.availableModels??[]).some(id=>id.startsWith(prefix)),mentioned=x.models.some(id=>id.startsWith(prefix));const model=x.sourceModels?.find(m=>m.id.startsWith(prefix));
 const status=mentioned?'언급':available?'미언급':'응답 없음';
 return '<div class="model-pill '+(mentioned?'on':available?'':'na')+'" title="'+esc((model?.name??name)+' · '+status)+'" aria-label="'+esc(name+' '+status)+'"><i class="model-dot" aria-hidden="true"></i><span>'+esc(name)+'</span><span class="status-label" style="margin-left:auto">'+status+'</span></div>'
 }).join('')}

function v5ModelGrid(x){return '<div class="v5-model-table" aria-label="6개 AI 실제 응답 내 후보 순위">'+AI.map(([name,prefix])=>{const m=(x.modelDetails??[]).find(d=>d.modelId.startsWith(prefix)),available=!!m||(x.availableModels??[]).some(d=>d.startsWith(prefix)),hit=!!m?.mentions||(x.models??[]).some(d=>d.startsWith(prefix));const rank=m?.rank?m.rank+'위':hit?'언급':available?'미언급':'응답 없음';return '<div class="v5-model '+(hit?'on':available?'':'na')+'" aria-label="'+esc(name+' '+rank)+'"><span class="modelname">'+esc(name)+'</span><span class="modelrank">'+esc(rank)+'</span></div>'}).join('')+'</div>'}
function pickThree(gifts){const chosen=[],themes=new Set();for(const x of gifts){if(!themes.has(x.theme)){chosen.push(x);themes.add(x.theme)}if(chosen.length===3)return chosen}for(const x of gifts){if(!chosen.some(y=>y.id===x.id))chosen.push(x);if(chosen.length===3)break}return chosen}
function v6source(x){return '<p class="v6-source">측정 주 '+esc(x.week||'미확인')+' · 실제 성공 응답 '+x.total+'건 중 이 후보 언급 '+x.mentions+'건<br>'+esc(x.qtitle||'')+'<br>'+lnk('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(x.question),'GenRank 질문 원문')+' · '+lnk('https://www.genrank.com/ko-kr/e/'+encodeURIComponent(x.slug),'브랜드 원문')+' · '+lnk('/category/'+encodeURIComponent(x.category),'카테고리')+'</p>'}
function item(x,budget,index){
 const t=THEMES[x.theme];const why=x.why.filter(y=>y!=='선택한 관심사와 일치'&&y!=='자체 예산 가이드 통과').join(' · ');
 const search='https://search.shopping.naver.com/search/all?query='+encodeURIComponent(x.name+' '+x.estimate.format)+'&maxPrice='+budget;
 return '<article class="v6-gift"><img src="/photos/'+esc(x.theme)+'.jpg" alt="'+esc(t.name)+' 분야 예시 이미지" width="200" height="100"><span class="v6-gift-label">생성된 분야 예시 사진</span><div class="v6-gift-main"><span class="v6-tag">'+(index===0?'가장 먼저 추천 · ':'')+esc(t.name)+'</span><h2>'+esc(x.name)+'</h2><p class="v6-format">'+esc(x.estimate.format)+'</p><p class="v6-amount"><strong>검토 기준 '+money(x.estimate.threshold)+'부터</strong><br>실제 판매가는 구매처 확인 필요</p></div><p class="v6-reason"><strong>이 취향에 어울리는 이유</strong><br>'+esc(why)+'</p><div class="v6-ai">측정 AI '+x.modelCount+'곳 중 '+x.models.length+'곳 언급</div>'+lnk(search,'예산 맞춰 판매가 확인 ›','cta')+'<details><summary>6개 AI의 실제 추천 근거</summary>'+v5ModelGrid(x)+v6source(x)+'<p class="v6-source">언급 수와 실제 응답 순위는 품질·구매 확률이 아닙니다. 미언급은 낮은 품질을 뜻하지 않습니다.</p></details></article>';
}
function intentProof(a){const x=a.intentComparison;if(!x)return '';const left=x.left,right=x.right;return '<section class="v6-change"><h3>부모님 선물이라는 일반 질문만으로는 몰랐던 취향</h3><p>평소 부모님 선물 질문의 후보 '+left.count+'개와, 실제 '+esc(right.theme)+' 취향 질문의 후보 '+right.count+'개 중 같은 후보는 <b>'+x.intersection+'개</b>였어요. (합집합 '+x.union+'개)</p><p><b>일반 질문 1위 · '+esc(left.top.name)+'</b> — AI '+left.top.modelMentions+'/'+left.top.modelCount+'곳 언급<br><b>선택한 취향 질문 1위 · '+esc(right.top.name)+'</b> — AI '+right.top.modelMentions+'/'+right.top.modelCount+'곳 언급'+(x.picked?'<br>취향통역소 예산 적용 후 후보: '+esc(x.picked):'')+'</p><p class="v6-source">동일 완료 측정 주 '+esc(x.week)+' · 일반 질문 성공 응답 '+left.success+'건 / 취향 질문 성공 응답 '+right.success+'건. 같은 GenRank 엔터티 ID만 비교. 실제 구매·선호 확률이 아닌 공개 AI 응답의 차이입니다.</p><p class="v6-source">'+lnk('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(left.question),'부모님 선물 질문 원문')+' · '+lnk('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(right.question),'선택한 취향 질문 원문')+'</p></section>'}
function changeProof(a,chosen){
 const cases=[...(a.avoided??[]),...(a.contrasts??[])];const c=cases.find(x=>x.top&&x.alternative);if(!c)return '';
 const dest=chosen.find(x=>x.id===c.alternative.id)??chosen[0];if(!dest)return '';
 const lead=c.kind==='avoid'?'AI 추천 상위보다 상대 취향을 우선했어요.':'AI 추천 상위라도 내 예산에 맞지 않으면 제외했어요.';
 const reason=c.kind==='avoid'?'받는 사람이 '+c.themeName+' 분야를 피하고 싶다고 선택했어요.':c.reason;
 return '<section class="v6-change"><h3>인기만 보고 골랐다면 달라졌을 선물</h3><p>'+esc(lead)+'</p><p><b>제외 · '+esc(c.top.name)+'</b> — 해당 질문 실제 AI '+c.top.models.length+'/'+c.top.modelCount+'곳 언급, '+esc(reason)+'</p><p><b>추천 · '+esc(dest.name)+'</b> — '+esc(dest.themeName)+' 선호 분야 · 실제 AI '+dest.models.length+'/'+dest.modelCount+'곳 언급</p><p class="v6-source">제외 근거: '+esc(c.top.week||'')+' · '+lnk('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(c.question),'제외 후보 질문 원문')+' · '+lnk('https://www.genrank.com/ko-kr/e/'+encodeURIComponent(c.top.slug),'제외 브랜드')+'<br>추천 근거: '+esc(dest.week||'')+' · '+lnk('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(dest.question),'추천 후보 질문 원문')+' · '+lnk('https://www.genrank.com/ko-kr/e/'+encodeURIComponent(dest.slug),'추천 브랜드')+'</p><p class="v6-source">'+(c.kind==='avoid'?'서로 다른 질문의 AI 언급 수를 직접 순위 비교하지 않고, 상대가 피한 분야를 제외합니다.':'동일한 질문의 실제 언급과 자체 예산 가이드로 비교합니다.')+'</p></section>';
}
function viewResults(panel,a,secret=''){
 const t=a.taste;const name=t.nickname||a.alias||'받는 사람';const budget=a.budget;const chosen=pickThree(a.gifts);
 const choiceText=t.interests.map(x=>'<span class="v6-tag">'+esc(THEMES[x]?.name)+'</span>').join('')+t.avoid.map(x=>'<span class="v6-tag no">피하기 · '+esc(THEMES[x]?.name)+'</span>').join('');
 const body='<div class="v6-results"><header class="v6-result-lead"><div class="kicker">'+(a.demo?'가상 취향으로 체험':'나만 보는 비밀 추천')+'</div><h1>'+esc(name)+'의 취향을 담은<br>선물 '+(chosen.length?chosen.length+'가지':'찾기')+'</h1><p>입력한 관심사와 내가 정한 예산으로 추린 후보예요. 상대에게는 이 결과가 보이지 않아요.</p><div class="v6-tagwrap">'+choiceText+'</div><p>'+esc([t.style,t.format,t.note].filter(Boolean).join(' · '))+'</p><div class="v6-budget"><label for="new-budget">내 예산</label><select id="new-budget">'+BUDGETS.map(x=>'<option value="'+x.max+'"'+(x.max===budget?' selected':'')+'>'+x.label+'</option>').join('')+'</select><button id="recalc" class="ghost">다시 고르기</button></div></header>'+(a.stale?'<div class="note">새 측정 주 확인 전이라 직전 완료 주 데이터를 표시합니다.</div>':'')+(a.errors?.length?'<div class="note">'+esc(a.errors.join(' · '))+'</div>':'')+(chosen.length?'<div class="v6-result-cards">'+chosen.map((x,i)=>item(x,budget,i)).join('')+'</div>':'<div class="note"><h3>이 예산으로 검토할 실제 추천 후보가 아직 없어요.</h3><p>가격을 임의로 만들지 않았습니다. 위에서 예산을 바꾸어 다시 확인해 보세요.</p>'+(a.demo?'<a href="/demo">예시 취향 바꾸기 ›</a>':'')+'</div>')+intentProof(a)+changeProof(a,chosen)+(a.selection?'<details class="v6-more"><summary>전체 추천 후보를 걸러낸 기준</summary><p>AI 언급 후보 '+a.selection.measured+'건 · 자체 가격 가이드 미등록 '+a.selection.noGuide+'건 · 검토 예산 초과 '+a.selection.overBudget+'건 · 피하는 분야 '+a.selection.avoided+'개 제외.</p><p>좋아하는 분야를 우선하여 가능한 한 다른 분야의 선물을 최대 3개 보여줍니다. <a href="/method">계산 방법 및 공식 API</a></p></details>':'')+(a.gifts.length>chosen.length?'<details class="v6-more"><summary>다른 후보 '+(a.gifts.length-chosen.length)+'개 더 보기</summary><div class="v6-result-cards">'+a.gifts.filter(x=>!chosen.some(y=>y.id===x.id)).map((x,i)=>item(x,budget,i+1)).join('')+'</div></details>':'')+'<p class="v6-result-note">실제 GenRank 측정 데이터와 자체 가격 검토 가이드입니다. 결제 전에는 판매처에서 실제 가격과 재고를 확인하세요.</p>'+(secret?'<div class="v6-save-actions"><button id="save-taste" class="ghost">이 취향 저장하기</button>'+(t.birthday?'<button id="birthday-reminder" class="ghost">생일 7일 전 알림</button>':'')+'</div><details class="v6-more"><summary>옵션 · 다른 친구와 함께 선물 고르기</summary>'+(a.shareGroup?'<p>받는 사람이 공동 선물방 공유를 선택했습니다. 별명·생일·메모는 초대 친구에게 전달되지 않아요. 각자 다른 선물을 고를 수 있습니다.</p><button id="create-real-group" class="ghost wide">비밀 선물방 열기</button><div class="status" role="status" id="real-group-status"></div>':'<p>이 분은 공동 선물방 공유를 선택하지 않았어요. 나만 보는 선물 추천은 그대로 이용할 수 있습니다.</p>')+'</details><details class="v6-more"><summary>개인정보 관리</summary><button id="delete-card" class="ghost">서버의 이 취향 카드 삭제하기</button></details>':'<div class="v6-save-actions"><a class="cta" href="/create">내 취향 링크 만들기</a><a class="ghost" href="/demo">다른 가상 취향 보기</a></div>')+'</div>';
 panel.innerHTML=body;
 $('#recalc').addEventListener('click',async()=>{const max=Number($('#new-budget').value);if(a.demo){location.href='/demo/result?sample='+encodeURIComponent(a.sample)+'&budget='+max+(a.relation==='부모님'?'&relation=parent':'');return}await renderPrivate(max)});
 if(secret&&a.shareGroup&&$('#create-real-group'))$('#create-real-group').onclick=()=>createActualGroup(a.id,secret);
 if(secret){$('#save-taste').addEventListener('click',()=>{storeCard({id:a.id,alias:a.alias||name,url:location.href,recipient:location.origin+'/card/'+a.id,budget,birthday:t.birthday,taste:{interests:t.interests,style:t.style}});$('#save-taste').textContent='취향 저장 완료';});const rem=$('#birthday-reminder');if(rem)rem.addEventListener('click',()=>calendar(name,t.birthday));$('#delete-card').addEventListener('click',async()=>{if(!confirm('취향 카드와 응답을 삭제할까요? 삭제하면 복구할 수 없어요.'))return;try{await api('delete',{id:a.id,secret});forget(a.id);location.href='/saved'}catch(e){alert(e.message)}})}
}
function calendar(name,md){const [m,d]=md.split('-').map(Number);const now=new Date();let y=now.getFullYear();if(new Date(y,m-1,d)<new Date(now.getFullYear(),now.getMonth(),now.getDate()))y++;if(m===2&&d===29)while(new Date(y,1,29).getMonth()!==1)y++;
 const dval=String(y)+String(m).padStart(2,'0')+String(d).padStart(2,'0');const label=String(name).replace(/[\r\n,;\\]/g,' ');const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Taste Interpreter//KO','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@taste-interpreter','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+dval,'RRULE:FREQ=YEARLY','SUMMARY:'+label+' 생일 · 선물 준비','DESCRIPTION:취향통역소에서 저장된 취향을 확인하세요.','BEGIN:VALARM','TRIGGER:-P7D','ACTION:DISPLAY','DESCRIPTION:생일 일주일 전입니다.','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='birthday-reminder.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const root=$('#result-root');const secret=decodeURIComponent(location.hash.slice(1));
async function renderPrivate(budget){const panel=$('#result-content'),st=$('#result-status');if(!root)return;st.classList.add('on');st.innerHTML='<span class="spinner"></span>GenRank 추천 데이터를 불러오는 중';panel.innerHTML='';try{if(!secret)throw new Error('비밀 결과 링크의 토큰이 없어요. 발신자에게 받은 또는 보관된 전체 링크를 열어주세요.');const a=await api('result',{id:root.dataset.id,secret,budget});st.classList.remove('on');if(a.waiting){panel.innerHTML='<div class="note"><h2>취향 답변을 기다리고 있어요.</h2><p>상대에게 아래 링크만 보내세요. 답변을 보내면 추천 선물이 표시됩니다.</p><p class="link-box" id="waiting-share">'+esc(location.origin+'/card/'+a.id)+'</p><button class="cta wide" id="copy-waiting">취향 링크 복사</button><button class="ghost wide" id="refresh-result" style="margin-top:8px">답변 확인하기</button></div>';$('#copy-waiting').onclick=async()=>{try{await copy($('#waiting-share').textContent);$('#copy-waiting').textContent='복사 완료'}catch{}};$('#refresh-result').onclick=()=>renderPrivate(budget);return}viewResults(panel,a,secret)}catch(e){status('#result-status',esc(e.message),true);panel.innerHTML='<button class="ghost" id="retry-result">다시 확인하기</button>';$('#retry-result').onclick=()=>renderPrivate(budget)}}
if(root)renderPrivate();
const demo=$('#demo-root');if(demo){const data=JSON.parse($('#demo-payload').textContent);viewResults(demo,data)}
const sl=$('#saved-list');if(sl){const draw=()=>{const list=readSaved();sl.innerHTML=list.length?list.map((x,i)=>'<div class="saved-item"><div><strong>'+esc(x.alias)+'</strong><p class="small" style="margin:4px 0">'+(x.birthday?'생일 '+esc(x.birthday.replace('-','월 ')+'일'):'생일 미저장')+(x.taste?' · '+esc(x.taste.interests.map(t=>THEMES[t]?.name??t).join(', ')):' · 응답 확인 필요')+'</p></div><div class="button-row"><a class="ghost" href="'+esc(x.url)+'">결과 보기</a>'+(x.birthday?'<button class="ghost" data-cal="'+i+'">생일 알림</button>':'')+'<button class="ghost" data-forget="'+i+'">서랍에서 제거</button></div></div>').join(''):'<p>아직 저장한 취향 카드가 없어요. 첫 카드를 만들어 보세요.</p>';sl.querySelectorAll('[data-cal]').forEach(b=>b.onclick=()=>{const x=list[Number(b.dataset.cal)];calendar(x.alias,x.birthday)});sl.querySelectorAll('[data-forget]').forEach(b=>b.onclick=()=>{forget(list[Number(b.dataset.forget)].id);draw()})};draw()}

function roomMember(id){
 let value;try{value=localStorage.getItem('gift-room-member:'+id)}catch{}
 if(!/^[a-f0-9]{64}$/.test(value||'')){value=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('gift-room-member:'+id,value)}catch{}}
 return value;
}
function newRoomURL(a){return location.origin+'/group/'+a.id+'#'+a.invite+'.'+a.ownerSecret}
async function createActualGroup(id,ownerToken){const b=$('#create-real-group');b.disabled=true;status('#real-group-status','<span class="spinner"></span>실측 후보와 방을 준비하고 있어요.');try{const a=await api('groupCreate',{demo:false,cardId:id,ownerToken});location.href=newRoomURL(a)}catch(e){status('#real-group-status',esc(e.message),true)}finally{b.disabled=false}}
const gdf=$('#group-demo-form');if(gdf)gdf.addEventListener('submit',async e=>{e.preventDefault();const b=gdf.querySelector('button[type=submit]');b.disabled=true;status('#group-demo-status','<span class="spinner"></span>실측 후보를 준비하고 있어요.');try{const a=await api('groupCreate',{demo:true,sample:new FormData(gdf).get('sample')});location.href=newRoomURL(a)}catch(e){status('#group-demo-status',esc(e.message),true)}finally{b.disabled=false}});
const gr=$('#group-root');
if(gr){
 const id=gr.dataset.id,[invite,ownerSecret='']=location.hash.slice(1).split('.');const friendDemo=new URLSearchParams(location.search).get('demo')==='friend';const member=roomMember(id+(friendDemo?':friend':''));const params={id,invite,ownerSecret,member};let room,currentBudget=50000,busy=false,currentMode='balance';
 const share=location.origin+'/group/'+id+'#'+invite;
 function groupStatus(msg,error=false){status('#group-status',msg,error)}
 async function refreshRoom(quiet=false){
  if(busy)return;busy=true;
  if(!quiet)groupStatus('<span class="spinner"></span>친구들이 고른 선물을 확인 중');
  try{const prior=room?JSON.stringify(room.claims):'';room=await api('groupView',params);if(!quiet||!$('#group-status').classList.contains('error'))$('#group-status').classList.remove('on');if(!quiet||prior!==JSON.stringify(room.claims)||!$('#group-content .v5-room-panel'))drawRoom()}
  catch(e){groupStatus(esc(e.message),true);$('#group-content').innerHTML='<button class="ghost" id="group-retry">다시 확인</button> <a href="/group">새 체험방</a>';$('#group-retry').onclick=()=>refreshRoom();}
  finally{busy=false}
 }
 async function change(type,giftId){
  if(busy)return;busy=true;$('#group-status').classList.remove('on','error');let message='';
  for(const b of gr.querySelectorAll('[data-change]'))b.disabled=true;
  try{await api('groupChange',{...params,type,giftId})}catch(e){message=e.message}
  busy=false;await refreshRoom(true);
  if(message)groupStatus(esc(message),true)
 }

 function groupCard(x,best=false){
  const state=room.claims[x.id]||'free',mine=Object.values(room.claims).includes('mine');
  const view=state==='taken'?'다른 친구 찜 완료':state==='mine'?'내가 찜한 후보':best?'다음 추천 후보':'선택할 수 있어요';
  const reason=state==='taken'?'동일 GenRank ID는 중복 선택 불가':state==='mine'?'내가 고른 후보 · 다른 친구에게는 잠겨요':x.newTheme?'아직 준비되지 않은 '+x.themeName+' 분야 · 새로운 질문×AI 근거 '+x.additional+'개':x.additional?'기존 분야지만 아직 포함되지 않은 질문×AI 근거 '+x.additional+'개':'기존 선택과 관측 근거가 겹쳐요';
  return '<article class="g-card '+esc(state)+(best?' hero-pick':'')+'">'+(best?'<span class="v5-pick">'+(currentMode==='balance'?'다른 취향을 채우는 다음 추천':currentMode==='consensus'?'여러 AI가 언급한 후보':'소수 AI도 발견한 후보')+'</span>':'')+'<div class="g-card-top"><img src="/photos/'+esc(x.theme)+'.jpg" alt="'+esc(x.themeName)+' 선물 분야 예시" width="82" height="82" loading="lazy"><div><span class="g-badge">'+view+'</span><h3>'+esc(x.name)+'</h3><small>'+esc(x.estimate.format)+' · 검토 '+money(x.estimate.threshold)+'부터</small></div></div><div class="v5-reason">'+esc(reason)+'</div>'+v5ModelGrid(x)+'<p class="g-note" style="margin:4px 0">같은 측정 주 '+esc(x.week)+' · 실제 '+x.mentions+'/'+x.total+' 응답 언급</p><button class="'+(state==='mine'?'ghost':'cta')+' wide" data-change="'+(state==='mine'?'release':'reserve')+'" data-id="'+esc(x.id)+'" '+(state==='taken'||(mine&&state==='free')?'disabled':'')+'>'+(state==='mine'?'내 선택 취소':state==='taken'?'이미 다른 친구가 골랐어요':mine?'기존 선택을 먼저 취소':'이 후보 찜하기')+'</button>'+(state==='mine'?lnk('https://search.shopping.naver.com/search/all?query='+encodeURIComponent(x.name+' '+x.estimate.format)+'&maxPrice='+currentBudget,'실제 판매가 확인 ›','g-buy'):'')+'<details><summary>실제 질문과 데이터 원문</summary><p>'+esc(x.qtitle)+'</p><p>'+lnk('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(x.question),'질문 원문')+' · '+lnk('https://www.genrank.com/ko-kr/e/'+encodeURIComponent(x.slug),'후보 원문')+' · '+lnk('https://www.genrank.com/ko-kr/c/'+encodeURIComponent(x.category),'카테고리')+'</p></details></article>';
 }
 function drawRoom(){
  const claims=Object.values(room.claims),coverage=room.coverage??[],week=room.week;
  const plan=allocate(room.gifts,room.claims,coverage,week,currentBudget,currentMode);
  const visible=[...plan.rows,...room.gifts.filter(x=>room.claims[x.id]==='mine'&&!plan.rows.some(y=>y.id===x.id)).map(x=>({...x,newTheme:false,additional:0}))];
  const groups=room.taste.interests.map(k=>THEMES[k]?.name).filter(Boolean).join(' · ');
  const progress=plan.possible?Math.min(100,Math.round(plan.covered.length/plan.possible*100)):0;
  $('#group-content').innerHTML='<section class="v5-room-panel"><span class="v5-badge">'+(room.demo?'예시 취향으로 체험 중':'받은 취향')+'</span><h2 style="margin:4px 0 6px;font-size:24px">함께 준비하는 선물</h2><p class="v5-subtitle">'+esc(groups)+' · '+new Date(room.expiresAt).toLocaleDateString('ko-KR')+'까지</p><div class="v5-room-grid"><div class="v5-room-stat"><strong>'+claims.length+'개</strong><small>친구들이 찜한 후보</small></div><div class="v5-room-stat"><strong>'+plan.covered.length+'/'+plan.possible+'</strong><small>관측된 질문×AI 조합</small><div class="v5-room-meter" aria-label="이미 선택한 후보의 관측 근거"><i style="width:'+progress+'%"></i></div></div></div><p class="g-note">같은 측정 주 '+esc(week||'미확인')+'의 실제 질문·모델 언급 조합입니다. 이 범위는 당첨/구매 성공 확률이 아니에요. 아직 선택되지 않은 선호 분야와 새로운 근거를 채우는 추천을 보여줍니다.</p><div class="g-info"><div id="group-invite-link" class="g-link">'+esc(share)+'</div><button class="ghost" id="copy-group-link">친구 초대 링크 복사</button></div><div class="g-select"><label for="room-budget">내 예산</label><select id="room-budget">'+BUDGETS.map(x=>'<option value="'+x.max+'"'+(x.max===currentBudget?' selected':'')+'>'+esc(x.label)+'</option>').join('')+'</select><button id="group-refresh" class="ghost">상태 갱신</button></div><p class="g-note">내 예산은 내 기기에서만 필터링합니다.</p>'+(room.demo?'<p class="g-note">체험방 전용: <a href="'+esc(location.origin+'/group/'+id+'?demo=friend#'+invite)+'" target="_blank" rel="noopener noreferrer">친구 화면을 별도 탭으로 열기 ›</a></p>':'')+'</section><h2 class="v5-section-title">내가 고를 선물 '+visible.length+'개</h2><div class="v5-mode" aria-label="후보 정렬 기준">'+[['balance','남은 취향 채우기'],['consensus','여러 AI의 합의'],['discover','소수 AI의 발견']].map(([k,n])=>'<button data-mode="'+k+'" aria-pressed="'+(currentMode===k?'true':'false')+'">'+n+'</button>').join('')+'</div><p class="v5-subtitle">'+(currentMode==='balance'?'친구들이 아직 고르지 않은 선호 분야와 근거부터 추천합니다.':currentMode==='consensus'?'동일 질문에서 언급한 AI의 비율이 높은 후보를 먼저 보여줍니다.':'취향·예산을 통과하고 소수 AI가 언급한 후보를 우선 탐색합니다.')+'</p><div class="v5-room-cards g-cards" style="display:grid">'+(visible.length?visible.map(x=>groupCard(x,plan.best?.id===x.id)).join(''):'<div class="note">해당 예산에서 실제 추천 후보가 없어요. 예산을 변경해 주세요.</div>')+'</div><p class="v5-fine">사진은 생성 예시 이미지이며, 검토 금액은 예상 가이드입니다. 실제 구매 여부·가격을 보장하지 않습니다. AI 응답 내 순위: 각 모델이 반환한 엔터티 순위(여러 응답이 있을 때 최상위 실제 순위)입니다.</p>'+(room.owner?'<button id="close-group" class="ghost">이 선물방 닫기</button>':'')+'<p><a href="/insights">AI 추천 겹침 지도 및 공식 데이터 출처 ›</a></p>';
  $('#copy-group-link').onclick=async()=>{try{await copy(share);$('#copy-group-link').textContent='복사 완료'}catch{$('#copy-group-link').textContent='주소를 길게 눌러 복사'}};
  $('#room-budget').onchange=e=>{currentBudget=Number(e.target.value);drawRoom()};
  $('#group-refresh').onclick=()=>refreshRoom();
  gr.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{currentMode=b.dataset.mode;drawRoom()});
  gr.querySelectorAll('[data-change]').forEach(b=>b.onclick=()=>change(b.dataset.change,b.dataset.id));
  if(room.owner)$('#close-group').onclick=async()=>{if(!confirm('친구들도 더 이상 이 선물방을 볼 수 없어요. 닫을까요?'))return;try{await api('groupClose',params);location.href='/group'}catch(e){groupStatus(esc(e.message),true)}};
 }

 refreshRoom();
 // Recheck on return to the tab, and when another friend might have chosen. No background network while hidden.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRoom(true)});
 setInterval(()=>{if(!document.hidden)refreshRoom(true)},18000);
}

for(const form of document.querySelectorAll('[data-wizard]')){
 const kind=form.dataset.wizard,blocks=[...form.querySelectorAll(':scope>.form-block')],submit=form.querySelector('button[type=submit]'),statusEl=form.querySelector('.status');
 if(!submit||!blocks.length)continue;
 const heading=form.closest('.ticket').querySelector('h1'),lead=form.closest('.ticket').querySelector('.lead');
 const originalHeading=heading.textContent,steps=kind==='create'?['누구에게 묻고 싶나요?','어떤 날을 준비하나요?','링크를 보내기 전에']:['좋아하는 것을 골라주세요','내가 피하고 싶은 것','내 취향을 전달하기'];
 const bounds=kind==='create'?[2,4]:[2,5];let step=0;
 blocks.forEach((x,i)=>x.dataset.wizStep=i<bounds[0]?'0':i<bounds[1]?'1':'2');
 for(const x of [...form.children])if(!x.classList.contains('form-block')&&x!==submit&&x!==statusEl)x.dataset.wizStep='2';
 const cap=document.createElement('div');cap.className='v5-stepcaption';const bar=document.createElement('div');bar.className='v5-stepbar';bar.innerHTML='<i></i><i></i><i></i>';form.prepend(cap,bar);
 const nav=document.createElement('div');nav.className='v5-stepnav';nav.innerHTML='<button type="button" class="ghost" data-back>이전</button><button type="button" class="cta" data-next>다음</button>';
 form.insertBefore(nav,submit);const back=nav.querySelector('[data-back]'),next=nav.querySelector('[data-next]');
 function draw(){
  form.querySelectorAll('[data-wiz-step]').forEach(x=>x.hidden=Number(x.dataset.wizStep)!==step);
  cap.textContent=(step+1)+' / 3 단계'+(kind==='taste'?' · '+originalHeading:'');[...bar.children].forEach((x,i)=>x.classList.toggle('active',i<=step));
  heading.textContent=steps[step];back.hidden=step===0;next.hidden=step===2;nav.hidden=step===2&&step===0;submit.hidden=step!==2;
  if(kind==='taste')lead.textContent=step===0?'좋아하는 분야를 골라주세요. 고른 취향만 전달돼요.':step===1?'피하고 싶은 것도 골라주세요.':'내가 고른 정보만 전달됩니다.';
  else lead.textContent=step===0?'받는 사람에게는 선물 후보와 예산이 보이지 않아요.':step===1?'내 예산은 나만 볼 수 있습니다.':'동의하면 두 개의 비밀 링크를 만들어 드려요.';
 }
 function checkStep(){
  for(const input of form.querySelectorAll('[data-wiz-step="'+step+'"] input,[data-wiz-step="'+step+'"] textarea'))if(!input.checkValidity()){input.reportValidity();return false}
  if(kind==='taste'&&step===0&&!form.querySelector('[name=interests]:checked')){status('#taste-status','좋아하는 분야를 한 가지 이상 선택해 주세요.',true);return false}
  if(kind==='taste'&&step===1){const a=[...form.querySelectorAll('[name=interests]:checked')].map(x=>x.value),b=[...form.querySelectorAll('[name=avoid]:checked')].map(x=>x.value);if(b.some(x=>a.includes(x))){status('#taste-status','좋아하는 분야와 피하는 분야는 겹치지 않도록 선택해 주세요.',true);return false}}
  if(statusEl)statusEl.classList.remove('on','error');return true;
 }
 back.onclick=()=>{if(step>0){step--;draw()}};
 next.onclick=()=>{if(step<2&&checkStep()){step++;draw()}};
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&step<2&&e.target.tagName!=='TEXTAREA'){e.preventDefault();if(checkStep()){step++;draw()}}});
 draw();
}
`;
