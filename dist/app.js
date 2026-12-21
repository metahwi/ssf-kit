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
 journal:'<path d="M8 4h10v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2Zm0 0v16"/><path class="secondary" d="M11 9h4m-4 4h4"/>',
 signals:'<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path class="secondary" d="M7.5 9.5h4v4h-4zm7 0h2m-2 4h2"/>',
};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${symbols[n]}</svg>`;
const tabs={dashboard:['대시보드','OVERVIEW'],calendar:['캘린더','SCHEDULE'],filings:['공시 데이터','DISCLOSURES'],journal:['영업 일지','ACTIVITY'],signals:['뉴스와 행사','SIGNALS']};
const companies=[
['c1','가람정밀','산업재','수출 중심','120','45','대출 관계만 확인','재무담당 임원','샘플 A / 연결 외화주석','외화매출채권 잔액이 늘었지만 실제 수취 시기는 공개되지 않았습니다.'],
['c2','로움기계','산업재','혼합형','56','70','미공개','미공개','샘플 B / 연결 외화주석','USD 금전성 순부채입니다. 예상 지급액을 뜻하지 않습니다.'],
['c3','새온소재','소재','수입 중심','28','83','대출 관계만 확인','미공개','샘플 C / 연결 외화주석','수입 결제 통화와 차입 통화의 일치 여부는 검토가 필요합니다.'],
['c4','누리합성','소재','수출 중심','62','25','미공개','재무담당 임원','샘플 D / 연결 외화주석','보유 잔액만 있는 사례입니다. 미래 수취 일정을 생성하지 않습니다.'],
['c5','모아푸드','식품','수입 중심',null,null,'미공개','미공개','샘플 E / 개별 사업 개요','금액은 미공개입니다. 비교 표에서는 0으로 처리하지 않습니다.']
].map(([id,name,sector,profile,asset,liability,bank,cfo,source,note])=>({id,name,sector,profile,asset,liability,bank,cfo,source,note,period:'2026-09-30',scope:id==='c5'?'별도':'연결'}));
const kinds=['미팅','전화','자료 전달','내부 준비'], logKinds=['미팅','전화','이메일','내부 메모'];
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
let active='dashboard',selected=today,month=today.slice(0,7),sector='',search='',company='c1',comparison=false,logQuery='',logKind='',noticeTimer,lastFocus;
const eventOrder=()=>[...state.events].sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99:99').localeCompare(b.time||'99:99'));
const firm=id=>companies.find(c=>c.id===id),name=id=>firm(id)?.name||'미지정';
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(state));warning=false;return true}catch{warning=true;return false}};
function toast(t){$('#toast').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',3600)}
const page=(id,sub,action='')=>`<div class="page-head"><div><p class="eyebrow">${tabs[id][1]}</p><h1>${tabs[id][0]}</h1><p class="sub">${sub}</p></div>${action}</div>`;
const button=(text,action,cls='',id='')=>`<button type="button" class="btn ${cls}"${action==='prev'?' aria-label="이전 달"':action==='next'?' aria-label="다음 달"':''} data-act="${action}"${id?` data-id="${esc(id)}"`:''}>${text}</button>`;
const eventRow=r=>`<button type="button" class="schedule-row" data-act="edit-event" data-id="${esc(r.id)}">
 <span class="schedule-time">${r.time?`<time datetime="${esc(r.time)}">${esc(r.time)}</time>`:'미정'}</span>
 <span class="schedule-name"><b>${esc(r.title)}</b><small>${esc(name(r.company))}</small></span>
 <span class="schedule-kind">${r.done?'완료':esc(r.kind)}</span></button>`;
const panel=(title,content,link='')=>`<section class="panel"><div class="panel-h"><h2>${title}</h2>${link}</div>${content}</section>`;
const empty=t=>`<p class="empty">${t}</p>`;
const shortDate=d=>fmt(d,{month:'numeric',day:'numeric'});
const channels=['미팅','전화','이메일'];
const industries=['산업재','소재','식품'];
const weekStart=dt(today,-((new Date(today+'T03:00:00Z').getUTCDay()+6)%7));
const weeks=Array.from({length:4},(_,i)=>dt(weekStart,7*(i-3)));
let dashWeek=weekStart,dashIndustry='';
const isoShort=d=>d.slice(5).split('-').map(Number).join('/');
const within=(r,start,end)=>r.date>=start&&r.date<=end;
const contactRecords=()=>state.logs.filter(r=>channels.includes(r.kind)&&r.date<=today);
const weekRecords=(records,start)=>records.filter(r=>within(r,start,dt(start,6)));
function dashboardCharts(){
 const records=contactRecords(), weekly=weeks.map(start=>weekRecords(records,start)), current=weekly.at(-1);
 const chosen=weekRecords(records,dashWeek);
 const unique=rs=>new Set(rs.map(r=>r.company)).size;
 const max=Math.max(4,Math.ceil(Math.max(...weekly.map(rs=>rs.length))/4)*4);
 const ticks=[max,max*.75,max*.5,max*.25,0];
 const groups=industries.map(label=>[label,unique(chosen.filter(r=>firm(r.company)?.sector===label))]);
 const maxGroup=Math.max(1,...groups.map(([,n])=>n));
 const shown=chosen.filter(r=>!dashIndustry||firm(r.company)?.sector===dashIndustry).sort((a,b)=>b.date.localeCompare(a.date));
 const period=`${isoShort(dashWeek)} ~ ${isoShort(dashWeek===weekStart?today:dt(dashWeek,6))}`;
 const stats=`<div class="crm-metrics">
  <a class="panel crm-metric metric-accent" href="#agenda" data-act="dash-agenda"><span>${icon('calendar')}오늘 일정</span><strong>${state.events.filter(r=>r.date===today).length}<small>건</small></strong><span>시간순으로 보기</span></a>
  <div class="panel crm-metric"><span>${icon('filings')}이번 주 접촉 기업</span><strong>${unique(current)}<small>곳</small></strong><span>기업별 중복 제외</span></div>
  <div class="panel crm-metric"><span>${icon('journal')}이번 주 접촉 기록</span><strong>${current.length}<small>건</small></strong><span>미팅, 전화, 이메일</span></div>
 </div>`;
 const chart=`<section class="panel crm-chart"><div class="crm-heading"><h2>주간 접촉</h2><span>최근 4주</span></div>
  <div class="crm-legend">${channels.map((c,i)=>`<span><i class="series-${i}"></i>${c}</span>`).join('')}</div>
  <div class="crm-plot"><div class="crm-axis" aria-hidden="true">${ticks.map(n=>`<span>${n}</span>`).join('')}</div>
   <div class="crm-plot-body"><div class="crm-gridlines" aria-hidden="true"></div>
   <div class="crm-columns">${weekly.map((rows,i)=>{const start=weeks[i],parts=channels.map(c=>rows.filter(r=>r.kind===c).length);
     return `<button class="crm-week" type="button" data-act="dash-week" data-id="${start}" aria-pressed="${start===dashWeek}" aria-label="${isoShort(start)} 주, ${rows.length}건" title="${channels.map((c,j)=>c+' '+parts[j]+'건').join(', ')}">
     <span class="crm-column-slot"><span class="crm-column" style="--height:${rows.length/max*100}%">${parts.map((n,j)=>n?`<i class="series-${j}" style="flex:${n}"></i>`:'').join('')}</span></span><span class="crm-week-name">${isoShort(start)}</span></button>`;
   }).join('')}</div></div>
  </div>
 </section>`;
 const sectorChart=`<section class="panel crm-sectors"><div class="crm-heading"><h2>업종별 접촉 기업</h2><span>${period}</span></div>
  <div class="crm-sector-list">${groups.map(([g,n])=>`<button type="button" class="crm-sector" data-act="dash-sector" data-id="${g}" aria-pressed="${dashIndustry===g}" aria-label="${g}, ${n}곳">
  <span class="sector-name">${industryMark(g)}${g}</span><strong>${n}<small>곳</small></strong><span class="crm-track"><i style="width:${n/maxGroup*100}%"></i></span></button>`).join('')}</div>
 </section>`;
 const details=`<section class="panel crm-details" aria-label="선택한 접촉 기록"><div class="crm-heading"><h2>${dashIndustry||'접촉 기록'}</h2><span>${period} / ${shown.length}건</span></div>
  ${shown.length?`<div class="crm-records">${shown.map(r=>`<button type="button" class="crm-record" data-act="edit-log" data-id="${esc(r.id)}"><time datetime="${esc(r.date)}">${isoShort(r.date)}</time><b>${esc(name(r.company))}</b><span>${esc(r.kind)}</span><small>${esc(r.note)}</small></button>`).join('')}</div>`:empty('이 기간에 등록된 접촉 기록이 없습니다.')}
 </section>`;
 return {stats,chart,sectorChart,details};
}
function dashboard(){
 const viz=dashboardCharts();
 const until=dt(today,6), groups=new Map([[today,[]]]);
 for(const r of eventOrder()){
  if(r.date<today||r.date>until)continue;
  if(!groups.has(r.date))groups.set(r.date,[]);
  groups.get(r.date).push(r);
 }
 const agenda=[...groups].map(([day,items])=>`<section class="agenda-day">
  <h3><time datetime="${day}">${fmt(day)}</time>${day===today?'<span>오늘</span>':''}</h3>
  <div class="agenda-events">${items.length?items.map(eventRow).join(''):empty('오늘 등록된 일정이 없습니다.')}</div>
 </section>`).join('');
 return `<div class="overview-head"><div><p class="eyebrow">KIT / KEEP IN TOUCH</p><h1>대시보드</h1><p class="sub">${fmt(today,{year:'numeric',month:'long',day:'numeric',weekday:'long'})}</p></div>${button('+ 일정 등록','new-event','primary')}</div>
 ${viz.stats}<div class="crm-layout"><div class="crm-left">${viz.chart}${viz.details}</div><div class="crm-right"><section class="panel agenda" id="agenda" tabindex="-1" aria-labelledby="agenda-title"><div class="agenda-head"><div><h2 id="agenda-title">일정</h2><p>${shortDate(today)} ~ ${shortDate(until)}</p></div><a href="#calendar">전체 캘린더</a></div>
 ${agenda}${groups.size===1?'<p class="agenda-note">이후 6일간 등록된 일정이 없습니다.</p>':''}</section>${viz.sectorChart}</div></div>`;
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
  <section class="panel evidence-intro"><div>${industryMark('전자부품')}<div><p class="eyebrow">공개 자료 / 전자부품</p><h2>삼성전기</h2><p>컴포넌트, 패키지 기판, 카메라 모듈을 제조해 판매합니다.</p></div></div><span class="badge">2025년 연결 감사보고서</span></section>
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
 return `<div class="panel-h"><h2>${c.name}</h2><span class="badge">${c.sector}</span></div><p class="hint">${c.period} / ${c.scope} / 가상 공시</p><div class="facts"><div class="fact"><b>은행 역할</b>${c.bank}</div><div class="fact"><b>재무 담당</b>${c.cfo}</div></div><h3>외화금전성 잔액</h3>${net===null?'<p class="hint">미공개 / 숫자 비교에서 제외</p>':`<div class="bars">${b('자산',c.asset)}${b('부채',c.liability)}</div><p class="hint">순잔액 ${net>0?'+':''}${net} 백만 USD / 자산 − 부채. 미래 현금흐름과는 다릅니다.</p>`}<details><summary>근거와 적용 범위</summary><p class="hint">${c.source}<br>${c.note}<br>합성 샘플이며 실제 공시 원문은 아닙니다.</p></details>`;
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
function logRows(){
 const rows=[...state.logs].filter(r=>(!logKind||logKind===r.kind)&&(!logQuery||[name(r.company),r.owner,r.note].join(' ').includes(logQuery.trim()))).sort((a,b)=>b.date.localeCompare(a.date));
 return rows.length?`<div class="scroll"><table class="table"><thead><tr><th>날짜</th><th>기업</th><th>채널</th><th>담당자</th><th>기록</th><th>관리</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(name(r.company))}</td><td><span class="badge soft">${esc(r.kind)}</span></td><td>${esc(r.owner||'미지정')}</td><td class="log-notes">${esc(r.note)}</td><td><button type="button" class="text-link" data-act="edit-log" data-id="${esc(r.id)}">편집</button></td></tr>`).join('')}</tbody></table></div>`:empty('조건에 맞는 기록이 없어요.');
}
function journal(){return page('journal','고객 접촉과 미팅 기록',button('+ 일지 작성','new-log','primary'))+panel('영업 기록',`<div class="filters"><input id="log-search" type="search" maxlength="60" placeholder="기업명, 담당자, 내용 검색" aria-label="영업 일지 검색" value="${esc(logQuery)}"><select id="log-kind" aria-label="연락 채널">${option('','전체 채널',logKind)}${logKinds.map(x=>option(x,x,logKind)).join('')}</select></div><div id="log-body">${logRows()}</div>`)}
function signalBody(){
 const hits=signalSource.items.filter(x=>(!signalCompany||x.companies.includes(signalCompany))&&(!signalKind||x.kind===signalKind)&&(signalFilter!=='saved'||state.savedSignals.includes(x.id)));
 if(!hits.some(r=>r.id===signalFocus))signalFocus=hits[0]?.id||'';
 const current=hits.find(r=>r.id===signalFocus);
 const status=r=>r.kind==='뉴스'?'발표':(r.end||r.date)<today?'종료':'예정';
 return `<div class="grid signal-layout"><section class="panel signal-ledger"><div class="panel-h"><h2>공개자료 후보</h2><span class="badge">${hits.length}건</span></div>${hits.map(x=>`<button type="button" class="wire-row ${x.id===signalFocus?'selected':''}" data-act="signal-open" data-id="${x.id}" aria-pressed="${x.id===signalFocus}"><span class="wire-type wire-${x.kind==='행사'?'event':x.kind==='지표'?'metric':'news'}">${x.kind}</span><span><b>${esc(x.title)}</b><small>${esc(x.publisher)} / ${esc(x.label)}</small></span><span class="wire-status">${status(x)}</span></button>`).join('')||empty('표시할 후보가 없습니다.')}</section>
 <section class="panel wire-preview">${current?`<div class="panel-h"><span class="badge">${esc(current.kind)}</span>${button(state.savedSignals.includes(current.id)?'보관 해제':'보관','signal-save','',current.id)}</div><p class="eyebrow">${esc(current.publisher)}</p><h2>${esc(current.title)}</h2><p class="hint">${esc(current.label)} / ${status(current)}</p><p class="wire-summary">${esc(current.summary)}</p><div class="wire-why"><h3>연결 이유</h3><p>${esc(current.reason)}</p><div class="actions">${current.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join('')}</div></div><p class="hint">업종과 환노출 유형을 기준으로 연결한 가상 예시입니다. 실제 관심사나 연락 필요성이 확인된 것은 아닙니다.</p><a class="btn source" href="${esc(current.url)}" target="_blank" rel="noopener noreferrer">공식 원문 열기</a>`:empty('왼쪽에서 자료를 선택하세요.')}</section></div>`;
}
function signals(){
 return page('signals','고객별로 살펴볼 기사, 발표 일정, 산업 행사.')+
 `<div class="signal-note"><span><b>공개자료 스냅샷</b> / ${signalSource.checked} 확인</span><span>배포 시점 수집 / 실시간 갱신 없음</span></div><div class="filters signal-filters"><select id="signal-company" aria-label="고객 필터">${option('','전체 고객',signalCompany)}${companies.map(c=>option(c.id,c.name,signalCompany)).join('')}</select><select id="signal-kind" aria-label="자료 종류">${option('','전체 유형',signalKind)}${['뉴스','지표','행사'].map(x=>option(x,x,signalKind)).join('')}</select><div class="seg" aria-label="보관함 범위"><button type="button" data-act="signal-filter" data-id="all" aria-pressed="${signalFilter==='all'}">전체</button><button type="button" data-act="signal-filter" data-id="saved" aria-pressed="${signalFilter==='saved'}">보관함 <b>${state.savedSignals.length}</b></button></div></div><div id="signal-body">${signalBody()}</div>`;
}
function render(){
 active=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'dashboard';
 $('#nav').innerHTML=Object.entries(tabs).map(([k,[label]])=>`<a href="#${k}"${k===active?' aria-current="page"':''}>${icon(k)}${label}</a>`).join('');
 $('#breadcrumbs').innerHTML=`KIT <span aria-hidden="true"> / </span> <b>${tabs[active][0]}</b>`;
 $('#top-date').textContent=fmt(today);
 const view={dashboard,calendar,filings,journal,signals};$('#main').innerHTML=(warning?'<p role="status" class="hint">브라우저 저장이 차단되어 변경 내용은 새로고침 시 사라질 수 있습니다.</p>':'')+view[active]();
 document.title=tabs[active][0]+' | 삼성선물 KIT';
}
const modal=$('#modal');
function edit(type,id){
 const isEvent=type==='event', key=isEvent?'events':'logs', original=state[key].find(x=>x.id===id);
 const x=original||{company:companies[0].id,date:isEvent&&active==='calendar'?selected:today,kind:isEvent?'미팅':'전화',time:'09:00'};
 const field=(label,el,full=false)=>`<label class="field ${full?'full':''}">${label}${el}</label>`;
 const input=(name,type,v,more='')=>`<input name="${name}" type="${type}" value="${esc(v)}" ${more}>`;
 const area=(n,v,more='')=>`<textarea name="${n}" rows="3" maxlength="1000" ${more}>${esc(v)}</textarea>`;
 lastFocus=document.activeElement;
 modal.innerHTML=`<form><div class="panel-h"><h2 id="dialog-title">${isEvent?'일정':'영업 일지'} ${original?'편집':'등록'}</h2>${button('닫기','close')}</div><div class="form-grid">
 ${isEvent?field('일정 제목',input('title','text',x.title,'required maxlength="80"'),true):''}
 ${field('기업',`<select name="company" required>${companies.map(c=>option(c.id,c.name,x.company)).join('')}</select>`)}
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
  if(isEvent&&active==='calendar'){selected=item.date;month=item.date.slice(0,7)}
  modal.close();const ok=save();render();toast(ok?'저장했어요.':'현재 화면에만 반영했어요. 브라우저 저장은 차단돼 있어요.');
 });
 modal.querySelector('[data-act=delete]')?.addEventListener('click',()=>{
  if(!window.confirm('이 기록을 이 브라우저에서 삭제할까요?'))return;
  state[key]=state[key].filter(r=>r.id!==id);modal.close();const ok=save();render();toast(ok?'삭제했어요.':'현재 화면에서만 삭제했어요. 브라우저 저장은 차단돼 있어요.');
 });
}
modal.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus();else $('#main').focus()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const {act,id}=b.dataset;
 if(act==='close')modal.close();
 if(act==='dash-agenda'){e.preventDefault();$('#agenda').focus();$('#agenda').scrollIntoView({block:'nearest'})}
 if(act==='dash-week'||act==='dash-sector'){
  if(act==='dash-week'){dashWeek=id;dashIndustry=''}else{dashIndustry=dashIndustry===id?'':id}
  render();document.querySelectorAll('[data-act='+act+']').forEach(el=>{if(el.dataset.id===id)el.focus()});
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
 if(act==='signal-open'){signalFocus=id;$('#signal-body').innerHTML=signalBody();$('[data-act=signal-open][aria-pressed=true]')?.focus()}
 if(act==='signal-save'){const saved=state.savedSignals.includes(id);state.savedSignals=saved?state.savedSignals.filter(x=>x!==id):[...state.savedSignals,id];const ok=save();render();$('[data-act=signal-save]')?.focus();toast(ok?(saved?'보관을 해제했습니다.':'보관함에 넣었습니다.'):'이 화면에만 반영했습니다.')}
 if(act==='signal-filter'){signalFilter=id;render();$('[data-act=signal-filter][aria-pressed=true]')?.focus()}
 if(act==='open-sector'){filingMode='demo';sector=id;search='';comparison=false;location.hash='filings'}
});
document.addEventListener('input',e=>{
 if(e.target.id==='company-search'){search=e.target.value;$('#demo-filings').innerHTML=filingBody()}
 if(e.target.id==='log-search'){logQuery=e.target.value;$('#log-body').innerHTML=logRows()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='signal-company'){signalCompany=e.target.value;$('#signal-body').innerHTML=signalBody()}
 if(e.target.id==='signal-kind'){signalKind=e.target.value;$('#signal-body').innerHTML=signalBody()}
 if(e.target.id==='sector'){sector=e.target.value;$('#demo-filings').innerHTML=filingBody()}
 if(e.target.id==='log-kind'){logKind=e.target.value;$('#log-body').innerHTML=logRows()}
});
function showTabStart(){
 $('#main').focus({preventScroll:true});
 window.scrollTo({top:0,left:0,behavior:'instant'});
}
window.addEventListener('hashchange',()=>{
 if(location.hash==='#main')return;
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
render();
})();
