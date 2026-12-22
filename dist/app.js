(function kitApp(){
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=(d=new Date())=>d.toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
const today=date(), dayStr=(y,m,d)=>new Date(Date.UTC(y,m,d,3)).toISOString().slice(0,10), dt=(s,n)=>{const d=new Date(s+'T03:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const fmt=(s,opts={month:'long',day:'numeric',weekday:'short'})=>new Intl.DateTimeFormat('ko-KR',{...opts,timeZone:'Asia/Seoul'}).format(new Date(s+'T03:00:00Z'));
const symbols={
 dashboard:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path class="secondary" d="M3.5 9h17m-12 0v10.5"/>',
 calendar:'<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M8 3.5v4m8-4v4"/><path class="secondary" d="M3.5 11h17"/>',
 filings:'<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4"/><path class="secondary" d="M9 12h6m-6 4h6"/>',
 clients:'<path d="M8 4h10v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2Zm0 0v16"/><path class="secondary" d="M11 9h4m-4 4h4"/>',
 signals:'<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path class="secondary" d="M7.5 9.5h4v4h-4zm7 0h2m-2 4h2"/>',
};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${symbols[n]}</svg>`;
const tabs={dashboard:['대시보드','OVERVIEW'],calendar:['캘린더','SCHEDULE'],filings:['공시 데이터','DISCLOSURES'],clients:['기업 관리','CLIENTS'],signals:['뉴스와 행사','SIGNALS']};
const companies=[
['c1','가람정밀','산업재','수출 중심','120','45','대출 관계만 확인','재무담당 임원','샘플 A / 연결 외화주석','외화매출채권 잔액이 늘었지만 실제 수취 시기는 공개되지 않았습니다.'],
['c2','로움기계','산업재','혼합형','56','70','미공개','미공개','샘플 B / 연결 외화주석','USD 금전성 순부채입니다. 예상 지급액을 뜻하지 않습니다.'],
['c3','새온소재','소재','수입 중심','28','83','대출 관계만 확인','미공개','샘플 C / 연결 외화주석','수입 결제 통화와 차입 통화의 일치 여부는 검토가 필요합니다.'],
['c4','누리합성','소재','수출 중심','62','25','미공개','재무담당 임원','샘플 D / 연결 외화주석','보유 잔액만 있는 사례입니다. 미래 수취 일정을 생성하지 않습니다.'],
['c5','모아푸드','식품','수입 중심',null,null,'미공개','미공개','샘플 E / 개별 사업 개요','금액은 미공개입니다. 비교 표에서는 0으로 처리하지 않습니다.']
].map(([id,name,sector,profile,asset,liability,bank,cfo,source,note])=>({id,name,sector,profile,asset,liability,bank,cfo,source,note,period:'2026-09-30',scope:id==='c5'?'별도':'연결'}));
const topics=['환율','골프','와인','종교','스포츠','기타 행사'];
const kinds=['미팅','전화','자료 전달','내부 준비',...topics], logKinds=['미팅','전화','이메일','내부 메모'];
const seed={
 events:[
 {id:'e1',title:'환노출 현황 미팅',company:'c1',date:today,time:'10:30',kind:'미팅',note:'수출대금 수취 현황 확인',question:'',done:false},
 {id:'e2',title:'업종 비교자료 전달',company:'c3',date:today,time:'15:00',kind:'자료 전달',note:'공개자료 기반 요약 공유',question:'',done:false},
 {id:'e3',title:'수입 결제 일정 확인',company:'c5',date:dt(today,-2),time:'14:00',kind:'전화',note:'가상 고객의 일정 회신 대기',question:'',done:false},
 {id:'e4',title:'차기 미팅 자료 검토',company:'c2',date:dt(today,3),time:'13:30',kind:'내부 준비',note:'기존 공시 기준 및 출처 확인',question:'',done:false}
 ],
 logs:[{id:'l1',company:'c1',date:dt(today,-1),kind:'전화',owner:'김 담당',note:'다음 미팅에서 수취 통화별 흐름을 함께 검토하기로 함.'},{id:'l2',company:'c3',date:dt(today,-3),kind:'내부 메모',owner:'박 담당',note:'같은 연결 기준의 공개자료로 비교 기업을 선정함.'}]
};
// Extra demo history is provided only when no browser records have been saved.
seed.logs.push(...[
 [0,'c2','미팅','검토 일정과 필요한 자료를 확인함.'],
 [0,'c3','이메일','업종 비교자료를 전달함.'],
 [1,'c5','전화','수입 결제 일정에 대해 문의함.'],
 [3,'c4','이메일','외화 주석 비교 기준을 전달함.'],
 [9,'c1','미팅','수출대금 결제 흐름을 확인함.'],
 [10,'c4','전화','다음 자료 전달 일정을 확인함.'],
 [10,'c2','이메일','외화 주석 자료를 전달함.'],
 [13,'c3','전화','원자재 결제 주기를 확인함.'],
 [16,'c3','미팅','수입 대금 지급 날짜를 확인함.'],
 [18,'c5','전화','공개자료 확인 범위를 정리함.'],
 [20,'c2','전화','차기 일정에 대해 의견을 나눔.'],
 [22,'c1','이메일','이전 문의에 대한 자료를 전달함.'],
 [23,'c5','미팅','수입 거래의 결제 조건을 확인함.']
].map(([offset,company,kind,note],i)=>({id:'sample-log-'+i,date:dt(today,-offset),company,kind,note,owner:''})));
const storage='ssf-kit-prototype-v1';let state,warning=false;
try{const x=JSON.parse(localStorage.getItem(storage)||'null');state=x&&Array.isArray(x.events)&&Array.isArray(x.logs)?x:seed}catch{state=seed;warning=true}
state=JSON.parse(JSON.stringify(state));
if (!state.savedSignals || !Array.isArray(state.savedSignals)) state.savedSignals=[];
const signalSource={checked:window.KIT_SIGNALS?.checked||'',items:[...(window.KIT_SIGNALS?.items||[]),...(window.KIT_RSS?.items||[])]};
let signalCompany='',signalKind='',signalFilter='all',signalFocus='';
let active='dashboard',selected=today,month=today.slice(0,7),sector='',search='',company='c1',comparison=false,noticeTimer,lastFocus;
const eventOrder=()=>[...state.events].sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99:99').localeCompare(b.time||'99:99'));
const firm=id=>clients.find(c=>c.id===id),name=id=>firm(id)?.name||'미지정';
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(state));warning=false;return true}catch{warning=true;return false}};
function toast(t){$('#toast').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',3600)}
const page=(id,sub,action='')=>`<div class="page-head"><div><p class="eyebrow">${tabs[id][1]}</p><h1>${tabs[id][0]}</h1><p class="sub">${sub}</p></div>${action}</div>`;
const button=(text,action,cls='',id='')=>`<button type="button" class="btn ${cls}"${action==='prev'?' aria-label="이전 달"':action==='next'?' aria-label="다음 달"':''} data-act="${action}"${id?` data-id="${esc(id)}"`:''}>${text}</button>`;
const panel=(title,content,link='')=>`<section class="panel"><div class="panel-h"><h2>${title}</h2>${link}</div>${content}</section>`;
const empty=t=>`<p class="empty">${t}</p>`;
const clients=[...companies,{id:'sem',name:'삼성전기',sector:'전자부품',profile:'실제 공시'}];
const profileLink=id=>active==='clients'&&clientId===id?esc(name(id)):`<a class="company-link" href="#clients/${esc(id)}">${esc(name(id))} ↗</a>`;
const eventRow=r=>`<div class="desk-row"><div>${active==='clients'?'':profileLink(r.company)}<button class="row-title" data-act="edit-event" data-id="${esc(r.id)}">${esc(r.title)}</button><small>${esc(r.date)} · ${esc(r.time||'시간 미정')} · ${r.done?'완료':esc(r.kind)}</small>${active==='clients'&&r.note?`<p>${esc(r.note)}</p>`:''}</div>${button('편집','edit-event','',r.id)}</div>`;
const industries=['산업재','소재','식품'];
const weekStart=dt(today,-((new Date(today+'T03:00:00Z').getUTCDay()+6)%7));
const daysOfWeek=Array.from({length:7},(_,i)=>dt(weekStart,i));
const weekEnd=daysOfWeek[6];
const md=d=>d.slice(5).replace('-','/');

const keywords=id=>String(state.interests?.[id]||'').split(/[,，]/).map(t=>t.trim()).filter(Boolean);
const matched=(item,id)=>keywords(id).filter(t=>[item.title,item.summary,...item.tags].join(' ').toLowerCase().includes(t.toLowerCase()));
const related=(item,id)=>item.companies.includes(id)||matched(item,id).length>0;
const weekItems=[
 ['환율','미국 물가 지표 발표','',1],['환율','주요국 금리 결정','',3],
 ['골프','장비업계 친선 라운드','c1',2],['와인','수입 와인 시음회','c5',4],
 ['스포츠','지역 기업 초청 경기','c2',5]
].map(([topic,title,id,offset])=>({topic,title,id,date:daysOfWeek[offset],demo:true}));
let currency='USD',span=14,weekDay=today;
const rates={
 USD:[1372,1376,1371,1374,1381,1384,1379,1386,1383,1388,1392,1387,1391,1394],
 EUR:[1504,1512,1510,1501,1505,1503,1511,1514,1507,1503,1508,1506,1502,1499],
 JPY:[915,918,920,916,919,917,914,919,922,927,925,924,928,926]
};
function rateChart(){
 const values=rates[currency].slice(-span),last=values.at(-1),delta=last-values[0];
 const min=Math.min(...values)-2,max=Math.max(...values)+2;
 const y=v=>12+144*(max-v)/(max-min);
 const pts=values.map((v,i)=>[10+i*500/(span-1),y(v)]);
 const line=pts.map(p=>p.join(',')).join(' ');
 const choices=(items,act,chosen)=>items.map(k=>`<button data-act="${act}" data-id="${k}" aria-pressed="${k===chosen}">${k}${act==='span'?'일':''}</button>`).join('');
 return `<div class="desk-head"><h2>환율 추이</h2><span class="badge">예시 · 실시간 아님</span></div>
 <div class="desk-head"><div class="switches">${choices(Object.keys(rates),'currency',currency)}</div><div class="switches">${choices([7,14],'span',span)}</div></div>
 <div class="quote">${last.toLocaleString('ko-KR')}<small>원 / ${currency==='JPY'?100:1} ${currency}　기간 변동 ${delta>0?'+':''}${delta}원</small></div>
 <svg class="rates" viewBox="0 0 580 186" role="img" aria-label="${currency} 최근 ${span}일 예시 환율, 원 단위 ${values.join(', ')}">
 <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#5279D6" stop-opacity=".28"/><stop offset="1" stop-color="#5279D6" stop-opacity=".01"/></linearGradient></defs>
 ${[max,Math.round((max+min)/2),min].map(v=>`<path d="M10 ${y(v)}H520" stroke="#e2e7ef"/><text x="578" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}
 <polygon points="10,156 ${line} 510,156" fill="url(#shade)"/><polyline points="${line}" fill="none" stroke="#1428A0" stroke-width="3" stroke-linejoin="round"/>
 ${pts.map(([x,h],i)=>`<circle cx="${x}" cy="${h}" r="${i===span-1?5:3}" fill="#1428A0"><title>${md(dt(today,i-span+1))} · ${values[i]}원</title></circle>`).join('')}
 <text x="10" y="182">${md(dt(today,1-span))}</text><text x="510" y="182" text-anchor="end">${md(today)}</text></svg>`;
}
function weekly(){
 const rows=eventOrder().filter(r=>daysOfWeek.includes(r.date));
 return panel('이번 주 일정',`<div class="week-strip">${daysOfWeek.map((d,i)=>{
 const count=rows.filter(r=>r.date===d).length;
 return `<button data-act="week-day" data-id="${d}" aria-pressed="${d===weekDay}"><small>${d===today?'오늘':'월화수목금토일'[i]}</small><b>${Number(d.slice(-2))}</b><small>${count?count+'건':'–'}</small></button>`;
 }).join('')}</div>${rows.filter(r=>r.date===weekDay).map(eventRow).join('')||empty('선택한 날에 일정이 없습니다.')}`,`<a class="company-link" href="#calendar/${weekDay}">월간 보기 ↗</a>`);
}
function highlights(){
 const actual=signalSource.items.filter(x=>x.kind!=='뉴스'&&x.date<=weekEnd&&(x.end||x.date)>=weekStart)
 .map(x=>({date:x.date,title:x.title,topic:x.kind==='지표'?'경제지표':'산업 행사',source:x}));
 const custom=eventOrder().filter(r=>daysOfWeek.includes(r.date)&&topics.includes(r.kind))
 .map(r=>({date:r.date,title:r.title,topic:r.kind,id:r.company,event:r}));
 const rows=[...actual,...custom,...(state.hideExamples?[]:weekItems)].sort((a,b)=>a.date.localeCompare(b.date));
 return panel('이번 주 이벤트',`<p class="hint">파랑 · 외환 및 경제　골드 · 기업 관심 행사</p><label class="example-toggle"><input type="checkbox" id="examples" ${state.hideExamples?'':'checked'}> 가상 이벤트 표시</label>${rows.length?'':empty('이번 주 등록된 이벤트가 없습니다.')}${rows.map(r=>{
 const title=r.source?`<a href="#signals/all/${esc(r.source.id)}">${esc(r.title)} ↗</a>`:r.event?`<button class="row-title" data-act="edit-event" data-id="${esc(r.event.id)}">${esc(r.title)}</button>`:esc(r.title);
 return `<div class="highlight ${['환율','경제지표'].includes(r.topic)?'':'niche'}"><span>${md(r.date)}</span><div><small>${esc(r.topic)}${r.demo?' · 가상 예시':r.event?' · 등록 일정':' · 공개자료'}</small><b>${title}</b>${r.id?profileLink(r.id):''}</div></div>`;
 }).join('')}`,`<small>${md(weekStart)} – ${md(weekEnd)}</small>`);
}
function dashboard(){
 const count=new Set(state.logs.filter(r=>r.kind!=='내부 메모'&&daysOfWeek.includes(r.date)&&r.date<=today).map(r=>r.company)).size;
 return `<div class="overview-head"><div><h1>대시보드</h1><p class="sub">${fmt(today)} · 오늘 일정 ${state.events.filter(r=>r.date===today).length}건 · 이번 주 접촉 기업 ${count}곳</p></div>${button('+ 일정 등록','new-event','primary')}</div>
 <div class="desk-grid"><div class="desk-stack"><section class="panel" id="rates">${rateChart()}</section><div id="weekly">${weekly()}</div></div><aside>${highlights()}</aside></div>`;
}
function calendar(){
 const [y,m]=month.split('-').map(Number),f=dayStr(y,m-1,1),start=dt(f,-new Date(f+'T03:00:00Z').getUTCDay());
 const arr=eventOrder();
 const days=Array.from({length:42},(_,i)=>dt(start,i));
 const list=arr.filter(r=>r.date===selected);
 const counts=Object.groupBy?Object.groupBy(arr,r=>r.date):arr.reduce((a,r)=>((a[r.date]??=[]).push(r),a),{});
 return page('calendar','영업 약속, 자료 전달, 내부 준비',button('+ 일정 등록','new-event','primary'))+
 `<div class="grid cal-layout"><section class="panel calendar"><div class="cal-head"><h2>${y}년 ${m}월</h2><div class="actions">${button('‹','prev')}${button('오늘','today')}${button('›','next')}</div></div><div class="cal-grid">${['일','월','화','수','목','금','토'].map(d=>`<span class="weekday">${d}</span>`).join('')}${days.map(d=>{const hits=counts[d]||[];return `<button type="button" class="day ${d.slice(0,7)!==month?'other':''} ${d===today?'today':''}" data-act="day" data-id="${d}" aria-label="${d}, 일정 ${hits.length}건" aria-pressed="${d===selected}"><span>${Number(d.slice(-2))}</span>${hits.slice(0,2).map(r=>`<small>${esc(r.time)} ${esc(r.title)}</small>`).join('')}${hits.length>2?`<small>+${hits.length-2}건</small>`:''}</button>`}).join('')}</div></section>${panel(fmt(selected),list.map(eventRow).join('')||empty('등록된 일정이 없습니다.'),button('+ 추가','new-event'))}</div>`;
}
const visible=()=>companies.filter(c=>(!sector||c.sector===sector)&&(!search||[c.name,c.sector,c.profile].join(' ').includes(search.trim())));
const option=(k,v,s)=>`<option value="${esc(k)}" ${k===s?'selected':''}>${esc(v)}</option>`;
const industryGlyph={
 '산업재':['IND','<path class="secondary" d="M10 17v4m4-4v4"/><path d="M10 17a7.5 7.5 0 0 1-1-14v6.5a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V3a7.5 7.5 0 0 1-1 14"/>'],
 '소재':['MAT','<path d="M8 4h8q1 0 1.6 1l3.5 6q.6 1 0 2l-3.5 6q-.6 1-1.6 1H8q-1 0-1.6-1l-3.5-6q-.6-1 0-2l3.5-6Q7 4 8 4Z"/><circle class="secondary" cx="12" cy="12" r="3.6"/>'],
 '식품':['F&B','<path class="secondary" d="M12 18C6 18 3 15 3 10c6 0 9 3 9 8Z"/><path d="M12 21v-9c0-6 3-9 9-9 0 6-3 9-9 9Z"/>'],
 '전자부품':['ELE','<path class="secondary" d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/><rect x="5" y="5" width="14" height="14" rx="3"/><circle cx="12" cy="12" r="2"/>']
};
const industryMark=(g)=>{const m=industryGlyph[g];return m?`<span class="industry-mark" aria-hidden="true"><svg viewBox="0 0 24 24">${m[1]}</svg><small>${m[0]}</small></span>`:''};
const semPdf='https://www.sem.samsung.com/resources/file/global/ir/shareholders/2025_Audit_Report.pdf';
const semFx=[['USD',3647849689,3048638818],['EUR',10127726,3321796],['JPY',3281228,74666940],['PHP',12286560,97752385],['MXN',1859733,null],['VND',3713829,31828560],['SGD',1019020,2924311],['TWD',316298,4390673],['기타',10978,12244]];
const semSales=[['컴포넌트','MLCC 등 수동소자',5198501],['패키지솔루션','반도체 패키지 기판',2301753],['광학솔루션','카메라 모듈',3814205]];
const semMarkets=[['해외 중국',4441764],['국내 수출',3021268],['해외 동남아',2368787],['국내 내수',425509],['해외 미주',422280],['해외 유럽',371139],['해외 일본',83712]];
const koNum=n=>n===null?'—':n.toLocaleString('ko-KR');
let filingMode='demo',semCcy='USD';
function semCase(){
 const [,a,b]=semFx.find(([c])=>c===semCcy),peak=Math.max(a,b||0,1);
 const thousandToEok=new Intl.NumberFormat('ko-KR',{maximumFractionDigits:2});
 const unit=n=>n===null?'—':thousandToEok.format(n/100000)+'억 원';
 const total=semSales.reduce((sum,[,,n])=>sum+n,0);
 const source=(p,l)=>`<a href="${semPdf}#page=${p}" target="_blank" rel="noopener noreferrer">${l}</a>`;
 return `<div class="evidence">
  <section class="panel evidence-intro"><div>${industryMark('전자부품')}<div><p class="eyebrow">공개 자료 / 전자부품</p><h2>${profileLink("sem")}</h2><p>컴포넌트, 패키지 기판, 카메라 모듈을 제조해 판매합니다.</p></div></div><span class="badge">2025년 연결 감사보고서</span></section>
  <div class="evidence-grid">
  <section class="panel"><div class="panel-h"><h2>사업부문별 매출</h2>${source(37,'주석 3')}</div>
   <p class="hint">2025년 / 총 ${koNum(total)}백만 원</p>
   <div class="evidence-stack" aria-hidden="true">${semSales.map(([,,n],i)=>`<i class="series-${i}" style="width:${n/total*100}%"></i>`).join('')}</div>
   ${semSales.map(([sector,product,n],i)=>`<div class="evidence-row"><span><i class="evidence-dot series-${i}"></i><b>${sector}</b><small>${product}</small></span><strong>${koNum(n)}<small>백만 원 / ${(100*n/total).toFixed(1)}%</small></strong></div>`).join('')}
  </section>
  <section class="panel"><div class="panel-h"><h2>공시 분류별 매출</h2>${source(38,'주석 3')}</div>
  <p class="hint">감사보고서 분류 / 결제 지역이나 통화를 뜻하지 않습니다.</p>
  ${semMarkets.map(([g,n])=>`<div class="evidence-market"><span>${g}</span><b>${koNum(n)}백만 원</b><div class="bar"><i style="width:${n/semMarkets[0][1]*100}%"></i></div></div>`).join('')}
  </section></div>
  <section class="panel evidence-fx"><div class="panel-h"><h2>통화별 외화금전성 잔액</h2>${source(75,'주석 26.1.2')}</div><p class="hint">2025-12-31 / 연결 / 원화환산. 외화별 연간 입출금액이 아닌 기말 장부금액입니다.</p>
  <div class="fx-controls evidence-controls" role="group" aria-label="공시 잔액 통화">${semFx.map(([c])=>`<button type="button" class="btn" data-act="sem-ccy" data-id="${c}" aria-pressed="${c===semCcy}">${c}</button>`).join('')}</div>
  <div class="evidence-balances">${[['금전성 자산',a],['금전성 부채',b]].map(([label,n])=>`<div class="evidence-market"><span>${label}</span><b>${unit(n)}</b><div class="bar">${n===null?'':`<i style="width:${n/peak*100}%"></i>`}</div></div>`).join('')}</div>
  <details class="evidence-table"><summary>원문 수치 전체 보기 / 원화환산 천 원</summary><div class="scroll"><table class="table"><thead><tr><th>통화</th><th>금전성 자산</th><th>금전성 부채</th></tr></thead><tbody>${semFx.map(([c,x,y])=>`<tr><th scope="row">${c}</th><td>${koNum(x)}</td><td>${koNum(y)}</td></tr>`).join('')}</tbody></table></div></details>
  <p class="evidence-limit"><strong>실제 거래별 외화 수급은 확인 불가.</strong> 이 자료만으로는 어느 거래처에서 어떤 통화로 얼마를 받거나 지급했는지, 결제일이 언제인지 연결할 수 없습니다.</p></section>
 </div>`;
}
function companyDetail(c){
 if(!c)return empty('검색 조건에 맞는 기업이 없어요.');
 const total=Math.max(Number(c.asset)||0,Number(c.liability)||0,1), net=c.asset===null?null:Number(c.asset)-Number(c.liability);
 const b=(label,v)=>`<div><small>${label} / ${esc(v)} 백만 USD</small><div class="bar"><i style="width:${Number(v)/total*100}%"></i></div></div>`;
 return `<div class="panel-h"><h2>${profileLink(c.id)}</h2><span class="badge">${c.sector}</span></div><p class="hint">${c.period} / ${c.scope} / 가상 공시</p><div class="facts"><div class="fact"><b>은행 역할</b>${c.bank}</div><div class="fact"><b>재무 담당</b>${c.cfo}</div></div><h3>외화금전성 잔액</h3>${net===null?'<p class="hint">미공개 / 숫자 비교에서 제외</p>':`<div class="bars">${b('자산',c.asset)}${b('부채',c.liability)}</div><p class="hint">순잔액 ${net>0?'+':''}${net} 백만 USD / 자산 − 부채. 미래 현금흐름과는 다릅니다.</p>`}<details><summary>근거와 적용 범위</summary><p class="hint">${c.source}<br>${c.note}<br>합성 샘플이며 실제 공시 원문은 아닙니다.</p></details>`;
}
function peerChart(rows){
 if(!rows.length)return '';
 const vmax=Math.max(1,...rows.map(c=>Math.abs(c.asset-c.liability)));
 return `<div class="peer-chart" aria-label="가상 기업별 USD 순잔액 비교"><div class="peer-legend"><span>순부채</span><span>0</span><span>순자산</span></div>
  ${rows.map(c=>{const n=c.asset-c.liability,w=Math.abs(n)/vmax*50;return `<div class="peer-row"><span>${industryMark(c.sector)}<b>${c.name}</b></span><div class="peer-axis" aria-hidden="true"><i style="left:${n<0?50-w:50}%;width:${w}%"></i></div><strong>${n>0?'+':''}${n}</strong></div>`}).join('')}</div>`;
}
function filingBody(){
 const all=visible();if(!all.length)return empty('검색 결과가 없습니다. 기업명이나 업종을 변경해 주세요.');
 if(!all.find(c=>c.id===company))company=all[0].id;
 const groups=[...new Set(all.map(c=>c.sector))];
 if(comparison){
  const rows=all.filter(c=>c.asset!==null&&c.scope==='연결'&&c.period==='2026-09-30').sort((a,b)=>Math.abs(Number(b.asset)-Number(b.liability))-Math.abs(Number(a.asset)-Number(a.liability)));
  return panel('비교 가능한 표본',`<p class="hint">2026-09-30 / 연결 / 백만 USD / 순잔액 절댓값 내림차순. 업종 필터가 없으면 여러 업종이 포함됩니다.</p>${peerChart(rows)}${rows.length?`<div class="scroll"><table class="table"><thead><tr><th>기업</th><th>업종</th><th>외화자산</th><th>외화부채</th><th>순잔액</th></tr></thead><tbody>${rows.map(c=>`<tr><td>${c.name}</td><td>${c.sector}</td><td>${c.asset}</td><td>${c.liability}</td><td>${Number(c.asset)-Number(c.liability)}</td></tr>`).join('')}</tbody></table></div>`:empty('같은 기준으로 비교할 값이 없어요.')}${all.length>rows.length?`<p class="hint">비교 제외 ${all.length-rows.length}개 / 미공개 또는 기준 차이</p>`:''}`);
 }
 return `<div class="grid disc-layout">${panel('업종별 기업',groups.map(g=>`<div class="group-title"><strong>${g}</strong><small>${all.filter(c=>c.sector===g).length}개</small></div>${all.filter(c=>c.sector===g).map(c=>`<button type="button" class="row row-click disc-company ${c.id===company?'active':''}" aria-pressed="${c.id===company}" data-act="company" data-id="${c.id}">${industryMark(c.sector)}<span><b>${c.name}</b><small>${c.profile}</small></span><span class="badge">${c.asset===null?'미공개':'공개'}</span></button>`).join('')}`).join('')||empty('검색 결과가 없습니다.'))}<div class="filing-main">${window.KIT_FLOWS?.render(firm(company))??''}<section class="panel">${companyDetail(firm(company))}</section></div></div>`;
}
function filings(){
 const mode=`<div class="filing-mode" role="group" aria-label="공시 자료 구분">${[['demo','가상 기업'],['verified','실제 공시 / 삼성전기']].map(([id,label])=>`<button type="button" class="btn" data-act="filing-mode" data-id="${id}" aria-pressed="${filingMode===id}">${label}</button>`).join('')}</div>`;
 const demo=`<div class="filters"><input id="company-search" type="search" maxlength="60" placeholder="기업명 또는 업종 검색" aria-label="기업 검색" value="${esc(search)}"><select id="sector" aria-label="업종 필터">${option('','전체 업종',sector)}${industries.map(x=>option(x,x,sector)).join('')}</select>${button(comparison?'기업 상세 보기':'수치 비교 보기','compare')}</div><div id="demo-filings">${filingBody()}</div>`;
 return page('filings','기업별 외화 수급과 공시 내역',mode)+`<div id="filing-body">${filingMode==='verified'?semCase():demo}</div>`;
}
let clientId='c1';
function clientsPage(){
 const c=firm(clientId);
 const logs=state.logs.filter(r=>r.company===clientId).reverse().sort((a,b)=>b.date.localeCompare(a.date));
 const history=notes=>logs.filter(r=>(r.kind==='내부 메모')===notes).map(r=>`<div class="desk-row"><div><small>${esc(r.date)} · ${esc(r.kind)} ${esc(r.owner)}</small><p>${esc(r.note)}</p></div>${button('편집','edit-log','',r.id)}</div>`).join('')||empty(notes?'등록한 메모가 없습니다.':'접촉 이력이 없습니다.');
 const events=eventOrder().filter(r=>r.company===clientId);
 const past=events.filter(r=>r.date<today||r.done);
 const relatedItems=signalSource.items.filter(x=>related(x,clientId));
 const group=clients.map(x=>`<a href="#clients/${x.id}" ${x.id===clientId?'aria-current="page"':''}>${industryMark(x.sector)}<span>${x.name}<small>${x.sector}</small></span></a>`).join('');
 const disclosure=clientId==='sem'?semCase():window.KIT_FLOWS.render(c)+`<section class="panel">${companyDetail(c)}</section>`;
 return `<div class="desk-head profile-title"><h1>기업 관리</h1><select id="client-picker" aria-label="기업 선택">${clients.map(x=>option(x.id,x.name,clientId)).join('')}</select></div>
 <div class="client-grid"><aside class="panel client-list">${group}</aside>
 <div class="desk-stack">
 <section class="panel"><div class="desk-head"><h2>${c.name}</h2><span class="badge">${c.sector} · ${c.profile}</span></div>
 <div class="actions">${button('+ 일정','new-event','primary')}${button('+ 접촉 기록','new-log')}${button('+ 메모','new-note')}</div>
 <div class="profile-links">${button('공시 데이터','jump','','disclosure')}${button('메모 '+logs.filter(r=>r.kind==='내부 메모').length,'jump','','notes')}${button('접촉 이력 '+logs.filter(r=>r.kind!=='내부 메모').length,'jump','','history')}${button('뉴스와 행사 '+relatedItems.length,'jump','','news')}</div>
 <p class="hint">기록은 이 브라우저에만 저장됩니다. 실제 고객 정보나 민감한 내용은 입력하지 마세요.</p></section>
 ${panel('일정',events.filter(r=>r.date>=today&&!r.done).map(eventRow).join('')||empty('예정된 일정이 없습니다.'))}
 ${past.length?`<details class="panel"><summary>완료·지난 일정 · ${past.length}건</summary>${past.reverse().map(eventRow).join('')}</details>`:''}
 ${panel('<span id="notes">기업 메모</span>',history(true))}
 ${panel('<span id="history">접촉 이력</span>',history(false))}
 <details id="disclosure" class="panel disclosure"><summary>공시 데이터 · ${clientId==='sem'?'실제 공시':'가상 기업'}</summary><div id="filing-body">${disclosure}</div></details>
 ${panel('<span id="news">뉴스와 행사</span>',`<form id="interests" class="filters"><label for="topics">관심 키워드</label><input id="topics" maxlength="120" placeholder="예: 금리, 곡물, 골프" value="${esc(state.interests?.[clientId])}"><button class="btn primary">저장</button></form>
 <p class="hint">쉼표로 구분하세요. 기본 연결 자료에 제목·요약·태그가 일치하는 저장된 공개자료를 추가합니다. 외부 실시간 검색은 지원하지 않습니다.</p>
 ${relatedItems.slice(0,3).map(x=>`<a class="news-link" href="#signals/${clientId}/${esc(x.id)}">${esc(x.title)} ↗</a>`).join('')||empty('연결된 자료가 없습니다.')}`,`<a class="company-link" href="#signals/${clientId}">전체 ${relatedItems.length}건 ↗</a>`)}
 </div></div>`;
}
function evidence(item){
 const ids=signalCompany?[signalCompany]:clients.filter(c=>related(item,c.id)).map(c=>c.id);
 return ids.map(id=>{
  const terms=matched(item,id);
  const reasons=[];
  if(item.companies.includes(id))reasons.push(`기본 연결 · ${firm(id).sector} / ${firm(id).profile}`);
  if(terms.length)reasons.push('키워드 일치 · '+esc(terms.join(', ')));
  return `<p>${profileLink(id)} ${reasons.join(' · ')}</p>`;
 }).join('');
}
function signalBody(){
 const hits=signalSource.items.filter(x=>(!signalCompany||related(x,signalCompany))&&(!signalKind||x.kind===signalKind)&&(signalFilter!=='saved'||state.savedSignals.includes(x.id)));
 if(!hits.some(r=>r.id===signalFocus))signalFocus=hits[0]?.id||'';
 const current=hits.find(r=>r.id===signalFocus);
 const status=r=>r.kind==='뉴스'?'발표':(r.end||r.date)<today?'종료':'예정';
 return `<div class="grid signal-layout"><section class="panel signal-ledger"><div class="panel-h"><h2>공개자료 후보</h2><span class="badge">${hits.length}건</span></div>${hits.map(x=>`<button type="button" class="wire-row ${x.id===signalFocus?'selected':''}" data-act="signal-open" data-id="${x.id}" aria-pressed="${x.id===signalFocus}"><span class="wire-type wire-${x.kind==='행사'?'event':x.kind==='지표'?'metric':'news'}">${x.kind}</span><span><b>${esc(x.title)}</b><small>${esc(x.publisher)} / ${esc(x.label)}</small></span><span class="wire-status">${status(x)}</span></button>`).join('')||empty('표시할 후보가 없습니다.')}</section>
 <section class="panel wire-preview">${current?`<div class="panel-h"><span class="badge">${esc(current.kind)}</span>${button(state.savedSignals.includes(current.id)?'보관 해제':'보관','signal-save','',current.id)}</div><p class="eyebrow">${esc(current.publisher)}</p><h2>${esc(current.title)}</h2><p class="hint">${esc(current.label)} / ${status(current)}</p><p class="wire-summary">${esc(current.summary)}</p><div class="wire-why"><h3>선정 근거</h3>${evidence(current)}<p>${esc(current.reason)}</p><div class="actions">${current.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join('')}</div></div><p class="hint">기본 연결은 샘플 기업에 지정된 예시입니다. 키워드는 각 기업 관리 화면에서 설정할 수 있습니다.</p><a class="btn source" href="${esc(current.url)}" target="_blank" rel="noopener noreferrer">공식 원문 열기</a>`:empty('필터를 변경하거나 기업 관리에서 관심 키워드를 추가하세요.')}</section></div>`;
}
function signals(){
 return page('signals','고객별로 살펴볼 기사, 발표 일정, 산업 행사.')+
 `<div class="signal-note"><span><b>공개자료 스냅샷</b> / ${signalSource.checked} 확인</span><span>배포 시점 수집 / 실시간 갱신 없음</span></div><div class="filters signal-filters"><select id="signal-company" aria-label="고객 필터">${option('','전체 고객',signalCompany)}${clients.map(c=>option(c.id,c.name,signalCompany)).join('')}</select><select id="signal-kind" aria-label="자료 종류">${option('','전체 유형',signalKind)}${['뉴스','지표','행사'].map(x=>option(x,x,signalKind)).join('')}</select><div class="seg" aria-label="보관함 범위"><button type="button" data-act="signal-filter" data-id="all" aria-pressed="${signalFilter==='all'}">전체</button><button type="button" data-act="signal-filter" data-id="saved" aria-pressed="${signalFilter==='saved'}">보관함 <b>${state.savedSignals.length}</b></button></div></div><div id="signal-body">${signalBody()}</div>`;
}
function render(){
 const [route]=location.hash.slice(1).split('/');
 active=route==='journal'?'clients':Object.hasOwn(tabs,route)?route:'dashboard';
 $('#nav').innerHTML=Object.entries(tabs).map(([k,[label]])=>`<a href="#${k}"${k===active?' aria-current="page"':''}>${icon(k)}${label}</a>`).join('');
 $('#breadcrumbs').innerHTML=`KIT <span aria-hidden="true"> / </span> <b>${tabs[active][0]}</b>`;
 $('#top-date').textContent=fmt(today);
 const view={dashboard,calendar,filings,clients:clientsPage,signals};$('#main').innerHTML=(warning?'<p role="status" class="hint">브라우저 저장이 차단되어 변경 내용은 새로고침 시 사라질 수 있습니다.</p>':'')+view[active]();
 document.title=tabs[active][0]+' | 삼성선물 KIT';
}
const modal=$('#modal');
function edit(type,id){
 const isEvent=type==='event', key=isEvent?'events':'logs', original=state[key].find(x=>x.id===id);
 const x=original||{company:active==='clients'?clientId:companies[0].id,date:isEvent&&active==='calendar'?selected:isEvent&&active==='dashboard'?weekDay:today,kind:isEvent?'미팅':type==='note'?'내부 메모':'전화',time:'09:00'};
 const field=(label,el,full=false)=>`<label class="field ${full?'full':''}">${label}${el}</label>`;
 const input=(name,type,v,more='')=>`<input name="${name}" type="${type}" value="${esc(v)}" ${more}>`;
 const area=(n,v,more='')=>`<textarea name="${n}" rows="3" maxlength="1000" ${more}>${esc(v)}</textarea>`;
 lastFocus=document.activeElement;
 modal.innerHTML=`<form><div class="panel-h"><h2 id="dialog-title">${isEvent?'일정':x.kind==='내부 메모'?'기업 메모':'접촉 기록'} ${original?'편집':'등록'}</h2>${button('닫기','close')}</div><div class="form-grid">
 ${isEvent?field('일정 제목',input('title','text',x.title,'required maxlength="80"'),true):''}
 ${field('기업',`<select name="company" required>${clients.map(c=>option(c.id,c.name,x.company)).join('')}</select>`)}
 ${field('날짜',input('date','date',x.date,'required min="2000-01-01" max="2100-12-31"'))}
 ${field('구분',`<select name="kind">${(isEvent?kinds:logKinds).map(k=>option(k,k,x.kind)).join('')}</select>`)}
 ${isEvent?field('시간',input('time','time',x.time)):field('담당자 (선택)',input('owner','text',x.owner,'maxlength="50"'))}
 ${field(isEvent?'일정 메모 (선택)':'기록 내용',area('note',x.note,isEvent?'':'required'),true)}
 ${isEvent?field('미팅 질문 (선택)',area('question',x.question),true):''}
 ${isEvent?`<label class="full"><input name="done" type="checkbox" ${x.done?'checked':''}> 완료</label>`:''}
 </div><div class="form-error" role="alert"></div><div class="actions">${original?button('삭제','delete','danger'):''}<button type="submit" class="btn primary">저장</button></div></form>`;
 modal.showModal();
 const form=modal.querySelector('form');
 form.addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(form));for(const k of Object.keys(data)) if(typeof data[k]==='string')data[k]=data[k].trim();
  if(isEvent?!data.title:!data.note){modal.querySelector('.form-error').textContent=isEvent?'일정 제목을 입력해 주세요.':'기록 내용을 입력해 주세요.';return}
  if(isEvent)data.done=Boolean(data.done);
  const item={...data,id:original?.id||(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2))};
  state[key]=original?state[key].map(r=>r.id===id?item:r):[...state[key],item];
  if(active==='clients'&&item.company!==clientId){clientId=item.company;history.replaceState(null,'','#clients/'+clientId)}
  if(isEvent&&active==='dashboard'&&daysOfWeek.includes(item.date))weekDay=item.date;
  if(isEvent&&active==='calendar'){selected=item.date;month=item.date.slice(0,7)}
  modal.close();const ok=save();render();toast(ok?'저장했어요.':'현재 화면에만 반영했어요. 브라우저 저장은 차단돼 있어요.');
 });
 modal.querySelector('[data-act=delete]')?.addEventListener('click',()=>{
  if(!window.confirm('이 기록을 이 브라우저에서 삭제할까요?'))return;
  state[key]=state[key].filter(r=>r.id!==id);modal.close();const ok=save();render();toast(ok?'삭제했어요.':'현재 화면에서만 삭제했어요. 브라우저 저장은 차단돼 있어요.');
 });
}
modal.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus();else $('#main').focus({preventScroll:true})});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const {act,id}=b.dataset;
 if(act==='close')modal.close();
 if(act==='jump'){
  const target=document.getElementById(id);
  if(id==='disclosure')target.open=true;
  target.scrollIntoView({block:'start'});
 }
 if(act==='new-note')edit('note');
 if(act==='currency'||act==='span'){
  if(act==='currency')currency=id;else span=Number(id);
  $('#rates').innerHTML=rateChart();
  $(`#rates [data-act="${act}"][aria-pressed=true]`).focus({preventScroll:true});
 }
 if(act==='week-day'){
  weekDay=id;$('#weekly').innerHTML=weekly();
  $('#weekly [aria-pressed=true]').focus({preventScroll:true});
 }
 if(act==='new-event'||act==='edit-event')edit('event',id);
 if(act==='new-log'||act==='edit-log')edit('log',id);
 if(act==='day'){selected=id;month=id.slice(0,7);render();$(`.day[data-id="${id}"]`)?.focus()}
 if(act==='today'){selected=today;month=today.slice(0,7);render();$('[data-act=today]')?.focus()}
 if(act==='prev'||act==='next'){const [y,m]=month.split('-').map(Number);month=dayStr(y,m-1+(act==='prev'?-1:1),1).slice(0,7);selected=month+'-01';render();$(`[data-act=${act}]`)?.focus()}
 if(act==='company'){company=id;$('#demo-filings').innerHTML=filingBody();$(`[data-act=company][data-id="${id}"]`)?.focus()}
 if(act==='filing-mode'){filingMode=id;render();$(`[data-act=filing-mode][data-id="${id}"]`)?.focus()}
 if(act==='sem-ccy'){semCcy=id;$('#filing-body').innerHTML=semCase();$(`[data-act=sem-ccy][data-id="${id}"]`)?.focus()}
 if(act==='compare'){comparison=!comparison;render();$('[data-act=compare]')?.focus()}
 if(act==='signal-open'){signalFocus=id;history.replaceState(null,'','#signals/'+(signalCompany||'all')+'/'+encodeURIComponent(id));$('#signal-body').innerHTML=signalBody();$('[data-act=signal-open][aria-pressed=true]')?.focus()}
 if(act==='signal-save'){const saved=state.savedSignals.includes(id);state.savedSignals=saved?state.savedSignals.filter(x=>x!==id):[...state.savedSignals,id];const ok=save();render();$('[data-act=signal-save]')?.focus();toast(ok?(saved?'보관을 해제했습니다.':'보관함에 넣었습니다.'):'이 화면에만 반영했습니다.')}
 if(act==='signal-filter'){signalFilter=id;render();$('[data-act=signal-filter][aria-pressed=true]')?.focus()}

});
document.addEventListener('input',e=>{
 if(e.target.id==='company-search'){search=e.target.value;$('#demo-filings').innerHTML=filingBody()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='examples'){state.hideExamples=!e.target.checked;save();render()}
 if(e.target.id==='client-picker')location.hash='clients/'+e.target.value;
 if(e.target.id==='signal-company'){signalCompany=e.target.value;history.replaceState(null,'','#signals/'+(signalCompany||'all'));$('#signal-body').innerHTML=signalBody()}
 if(e.target.id==='signal-kind'){signalKind=e.target.value;$('#signal-body').innerHTML=signalBody()}
 if(e.target.id==='sector'){sector=e.target.value;$('#demo-filings').innerHTML=filingBody()}
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='interests')return;
 e.preventDefault();
 state.interests={...state.interests,[clientId]:$('#topics').value.trim()};
 const ok=save();render();toast(ok?'관심 키워드를 저장했습니다.':'이 화면에서만 적용됩니다.');
});
function readRoute(){
 const [route,id,focus]=location.hash.slice(1).split('/');
 if(route==='clients'||route==='journal'){
  if(firm(id))clientId=id;
  else history.replaceState(null,'','#clients/'+clientId);
 }
 if(route==='calendar'&&daysOfWeek.includes(id)){selected=id;month=id.slice(0,7)}
 if(route==='signals'){
  signalCompany=firm(id)?id:'';
  signalFocus=signalSource.items.find(x=>encodeURIComponent(x.id)===focus)?.id||'';signalFilter='all';signalKind='';
 }
}
function showTabStart(){
 $('#main').focus({preventScroll:true});
 window.scrollTo({top:0,left:0,behavior:'instant'});
}
window.addEventListener('hashchange',()=>{
 if(location.hash==='#main')return;
 readRoute();
 render();
 showTabStart();
});
// Selecting the current tab does not fire hashchange.
document.querySelector('.sidebar').addEventListener('click',e=>{
 const link=e.target.closest('a[href]');
 if(link && link.hash===location.hash && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
  e.preventDefault();
  showTabStart();
 }
});
readRoute();
render();
})();
