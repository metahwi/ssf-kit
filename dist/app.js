(function kitApp(){
'use strict';
const fieldwork=window.KitFieldwork,insights=window.KitInsights,ent=window.KitEnt;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=(d=new Date())=>d.toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
const today=date(), dayStr=(y,m,d)=>new Date(Date.UTC(y,m,d,3)).toISOString().slice(0,10), dt=(s,n)=>{const d=new Date(s+'T03:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const fmt=(s,opts={month:'long',day:'numeric',weekday:'short'})=>new Intl.DateTimeFormat('ko-KR',{...opts,timeZone:'Asia/Seoul'}).format(new Date(s+'T03:00:00Z'));
const symbols={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 dashboard:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path class="secondary" d="M3.5 9h17m-12 0v10.5"/>',
 calendar:'<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M8 3.5v4m8-4v4"/><path class="secondary" d="M3.5 11h17"/>',
 filings:'<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4"/><path class="secondary" d="M9 12h6m-6 4h6"/>',
 clients:'<path d="M8 4h10v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2Zm0 0v16"/><path class="secondary" d="M11 9h4m-4 4h4"/>',
 adaptive:'<path d="M3 3v18h18M6 15l5-6 4 3 6-8M6 19l5-5 4 2 6-7"/>',
 simulator:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8m-8 5h1m6 0h1m-8 5h1m6 0h1"/>',
 signals:'<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path class="secondary" d="M7.5 9.5h4v4h-4zm7 0h2m-2 4h2"/>',
};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${symbols[n]}</svg>`;
const tabs={dashboard:['대시보드','OVERVIEW'],clients:['기업 관리','CLIENTS'],calendar:['캘린더','SCHEDULE'],filings:['공시 데이터','DISCLOSURES'],signals:['뉴스와 행사','SIGNALS'],simulator:['시뮬레이터','SIMULATOR'],adaptive:['능동적 환헤지','ACTIVE HEDGE']};
const companies=[
['c1','가람정밀','산업재','수출 중심','120','45'],
['c2','로움기계','산업재','혼합형','56','70'],
['c3','새온소재','소재','수입 중심','28','83'],
['c4','누리합성','소재','수출 중심','62','25'],
['c5','모아푸드','식품','수입 중심',null,null]
].map(([id,name,sector,profile,asset,liability])=>({id,name,sector,profile,asset,liability,period:'2026-09-30',scope:id==='c5'?'별도':'연결'}));
const topics=['환율','골프','와인','종교','스포츠','기타 행사'];
const kinds=['미팅','전화','자료 전달','내부 준비',...topics], logKinds=['미팅','전화','이메일','내부 메모'];
const personalKey='ssf-kit-named-v3';
const mode=new URLSearchParams(location.search).get('demo');
let demo=mode==='1';
let state,warning=false,lastStored;
try{if(mode===null)demo=!localStorage.getItem(personalKey)}catch{}
const storage=demo?'ssf-kit-sales-demo-v1':personalKey;
try{
 lastStored=localStorage.getItem(storage);
 const x=JSON.parse(lastStored||'null');
 if(x&&Array.isArray(x.events)&&Array.isArray(x.logs))state=x;
}catch{warning=true}
state??=demo?window.salesSeed(today,dt):{events:[],logs:[]};
state=JSON.parse(JSON.stringify(state));
if (!state.savedSignals || !Array.isArray(state.savedSignals)) state.savedSignals=[];
const signalSource={checked:window.KIT_SIGNALS?.checked||'',items:[...(window.KIT_SIGNALS?.items||[]),...(window.KIT_RSS?.items||[])]};
let signalCompany='',signalKind='',signalFilter='all',signalFocus='';
let active='dashboard',selected=today,month=today.slice(0,7),sector='',search='',company='sem',comparison=false,noticeTimer,lastFocus;
// A visit is a contact even without a journal. Derive it so undo and later notes never duplicate it.
function reminderHistory(id){
 return (state.relations||[]).filter(r=>!id||r.company===id).flatMap(r=>
  (r.history||[]).map((h,i)=>({
   relation:r,index:i,company:r.company,date:h.on,occasion:h.occasion,
   kind:h.kind||'고객 연락',owner:h.owner??r.owner,title:h.title??r.title,
   note:h.note||h.title||r.title,loggedAt:h.loggedAt||0
  }))).sort((a,b)=>b.date.localeCompare(a.date)||b.loggedAt-a.loggedAt);
}
function contactHistory(id){
 const events=state.events.filter(e=>e.company===id);
 const linked=new Map(events.map(e=>[e.id,e]));
 const entries=state.logs.filter(l=>l.company===id&&l.kind!=='내부 메모'&&(!linked.has(l.eventId)||(linked.get(l.eventId).done&&['미팅','전화'].includes(linked.get(l.eventId).kind)))).map(l=>{
  const event=linked.get(l.eventId);
  return {...l,event,date:event?.done&&l.date>today&&l.date===event.date?event.completedOn||today:l.date};
 });
 const logged=new Set(entries.map(l=>l.eventId));
 for(const event of events){
  if(!event.done||!['미팅','전화'].includes(event.kind)||logged.has(event.id))continue;
  entries.push({event,eventId:event.id,kind:event.kind,company:id,date:event.completedOn||(event.date>today?today:event.date),note:event.title,automatic:true});
 }
 return entries.reverse().concat(reminderHistory(id)).sort((a,b)=>b.date.localeCompare(a.date)||(b.loggedAt||0)-(a.loggedAt||0)||(b.event?.time||'').localeCompare(a.event?.time||''));
}
// Unbooked example outings remain available in News & Events.
const eventOrder=()=>state.events.filter(e=>!e.demo||e.assignees!=null).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99:99').localeCompare(b.time||'99:99'));
const firm=id=>clients.find(c=>c.id===id),name=id=>firm(id)?.name||'미지정';
// Keep examples outside the user's records, including after edits or completion.
// Legacy ?demo=0 still uses personal storage, with the same sample overlay as the default dashboard.
const includeSamples=!demo;
function snapshot(){
 if(!includeSamples)return state;
 const copy=structuredClone(state);
 const samples={tasks:{}};
 for(const key of ['logs','relations','events']){
  samples[key]=copy[key].filter(r=>r.kitSample);
  copy[key]=copy[key].filter(r=>!r.kitSample);
 }
 for(const [company,d] of Object.entries(copy.desks)){
  if(!d.tasks)continue;
  samples.tasks[company]=d.tasks.filter(t=>t.kitSample);
  d.tasks=d.tasks.filter(t=>!t.kitSample);
 }
 copy.dashboardSamples=samples;
 return copy;
}
// A task, journal or memo saved from a second tab must not restore an old
// reminder. Reconcile only the alerts that changed here since the last save.
let knownAlerts;
const alertSnapshot=rows=>new Map(rows.map(r=>[r.id,JSON.stringify(r)]));
function syncAlerts(){
 const raw=localStorage.getItem(storage);
 if(!raw||raw===lastStored||!knownAlerts)return false;
 const latest=JSON.parse(raw);
 const remote=[...(latest.relations||[]),...(includeSamples?latest.dashboardSamples?.relations||[]:[])];
 const merged=new Map(remote.map(r=>[r.id,r]));
 const local=alertSnapshot(state.relations);
 for(const id of knownAlerts.keys())if(!local.has(id))merged.delete(id);
 for(const r of state.relations){
  if(local.get(r.id)!==knownAlerts.get(r.id))merged.set(r.id,r);
 }
 const changed=local.size!==merged.size||[...merged].some(([id,r])=>local.get(id)!==JSON.stringify(r));
 if(changed)state.relations=[...merged.values()];
 lastStored=raw;
 knownAlerts=alertSnapshot(remote);
 return changed;
}
function save(){
 try{
  syncAlerts();
  const raw=JSON.stringify(snapshot());
  localStorage.setItem(storage,raw);
  lastStored=raw;
  knownAlerts=alertSnapshot(state.relations);
  warning=false;
  return true;
 }catch{warning=true;return false}
}
function toast(t){$('#toast').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',3600)}
const page=(id,sub,action='')=>`<div class="page-head"><div><p class="eyebrow">${tabs[id][1]}</p><h1>${tabs[id][0]}</h1><p class="sub">${sub}</p></div>${action}</div>`;
const button=(text,action,cls='',id='')=>`<button type="button" class="btn ${cls}"${action==='prev'?' aria-label="이전 달"':action==='next'?' aria-label="다음 달"':''} data-act="${action}"${id?` data-id="${esc(id)}"`:''}>${text}</button>`;
const panel=(title,content,link='')=>`<section class="panel"><div class="panel-h"><h2>${title}</h2>${link}</div>${content}</section>`;
const empty=t=>`<p class="empty">${t}</p>`;
const publicFirm=id=>companies.find(c=>c.id===id);
state.customClients??=[];
const clients=[...window.KIT_ANNUAL.map(({code:id,name,sector,alias})=>({id,name,sector,alias})),...state.customClients];
const clientKey=value=>String(value||'').replace(/\s/g,'').toUpperCase();
const profileLink=id=>active==='clients'&&clientId===id?esc(name(id)):`<a class="company-link" href="#clients/${esc(id)}">${esc(name(id))}</a>`;
const completionLabel=r=>r.kind==='미팅'?'방문 완료':'완료';
const completionButton=r=>button(r.done?'완료 취소':completionLabel(r),'toggle-done',r.done?'completed':'',r.id);
const teammates=r=>[...new Set((r.assignees||'').split(/[,，]/).map(n=>n.trim()).filter(Boolean))];
function contactLabel(p){
 const role=p.team?.endsWith('팀')&&p.role==='팀장'?p.team+'장':[p.team,p.role].filter(Boolean).join(' ');
 return [p.person,role].filter(Boolean).join(' ');
}
const contactsOf=id=>state.desks[id]?.people||[];
function meetingContact(r){
 const person=!r.done&&r.managerId&&contactsOf(r.company).find(p=>p.id===r.managerId);
 return person?contactLabel(person):r.manager||'';
}
function meetingPeople(r){
 const manager=meetingContact(r);
 return (manager?`<span><span class="role-label">기업 담당자</span>${esc(manager)}</span>`:'')+
  (r.assignees?`<span><span class="role-label">외환영업팀 참석자</span>${esc(r.assignees)}</span>`:'');
}
function teamField(x){
 const names=[...new Set([...teammates(x),...state.events.flatMap(teammates)])];
 return `<div class="field full"><label for="attendees">외환영업팀 참석자</label><input id="attendees" name="assignees" maxlength="120" value="${esc(x.assignees||'')}" placeholder="이름을 쉼표로 구분">${names.length?`<span class="team-choices">${names.map(n=>`<button type="button" data-person="${esc(n)}" aria-pressed="${teammates(x).includes(n)}">${esc(n)}</button>`).join('')}</span>`:''}</div>`;
}
function teamLabel(r){
 const names=teammates(r);
 return names.length?`<small class="team-label" title="외환영업팀 참석자　${esc(names.join(', '))}">${esc(names.slice(0,2).join(', '))}${names.length>2?' +'+(names.length-2):''}</small>`:'';
}
const eventRow=r=>`<div class="desk-row event-entry"><div>${active==='clients'?'':profileLink(r.company)}<button class="row-title" data-act="edit-event" data-id="${esc(r.id)}">${esc(r.title)}</button><small class="event-meta"><time>${esc(r.date)} ${esc(r.time||'시간 미정')}</time><span>${esc(r.kind)}${r.done?' 완료':''}</span>${meetingPeople(r)}</small>${active==='clients'&&r.note?`<p>${esc(r.note)}</p>`:''}</div><div class="actions">${!r.done?`<a class="btn" href="#clients/${esc(r.company)}/meeting/${encodeURIComponent(r.id)}">미팅 준비</a>`:''}${active==='clients'&&r.done&&r.kind==='내부 준비'&&!state.logs.some(l=>l.eventId===r.id)?button('미팅 기록 추가','meeting-result','',r.id):''}${completionButton(r)}${button('편집','edit-event','',r.id)}</div></div>`;
// Fictional scenarios are isolated from the listed-company data and rankings.
const sampleAccounts={
 c1:[[4310,318,238,9,89,104],[4870,402,311,11,83,113],[5430,471,356,12,79,124]],
 c2:[[3600,195,131,7,115,76],[3850,207,148,8,108,86],[3720,178,108,6,121,78]],
 c3:[[2980,127,72,5,143,69],[3230,93,46,3,152,62],[3510,164,99,6,137,74]],
 c4:[[2830,148,112,7,105,92],[3140,214,159,9,92,106],[3290,225,166,9,96,109]],
 c5:[[1880,103,78,6,81,95],[2040,137,98,8,78,105],[2280,148,106,8,76,111]]
};
function reportData(c){
 const years={};
 for(const year of [2023,2024,2025]){
  let row=c[year];
  if(!c.code){
   const [매출액,영업이익,당기순이익,ROE,부채비율,당좌비율]=sampleAccounts[c.id][year-2023];
   row={매출액,영업이익,당기순이익,영업이익률:100*영업이익/매출액,ROE,부채비율,당좌비율};
  }
  years[year]={...row,순이익률:row.매출액?100*row.당기순이익/row.매출액:null};
 }
 return {...c,...years};
}
const directory=[...window.KIT_ANNUAL.map(c=>({...c,id:c.code==='009150'?'sem':c.code,profile:c.market+" / "+c.code})),...companies].map(reportData);
const industries=[...new Set(directory.map(c=>c.sector))];
const favoritesKey='kit-public-favorites';
const favorites=new Set();
try{
 const ids=JSON.parse(localStorage.getItem(favoritesKey)||'[]');
 directory.forEach(c=>{if(Array.isArray(ids)&&ids.includes(c.id))favorites.add(c.id)});
}catch{}
const weekStart=dt(today,-((new Date(today+'T03:00:00Z').getUTCDay()+6)%7));
const daysOfWeek=Array.from({length:7},(_,i)=>dt(weekStart,i));
const weekEnd=daysOfWeek[6];
const md=d=>d.slice(5).replace('-','/');

const keywords=id=>String(state.interests?.[id]||'').split(/[,，]/).map(t=>t.trim()).filter(Boolean);
const matched=(item,id)=>keywords(id).filter(t=>[item.title,item.summary,...item.tags].join(' ').toLowerCase().includes(t.toLowerCase()));

let currency='USD',span=6,bands=false,maDays=200;
try{if(localStorage.getItem('kit-ma-days')==='100')maDays=100}catch{}
const periods={1:'1개월',3:'3개월',6:'6개월',12:'1년',36:'3년',60:'5년','-7':'7일','-14':'14일'};
const levels=[2,1.5,1,.5,0,-.5,-1,-1.5,-2];
const won=v=>v.toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});
const signed=v=>(v>0?'+':'')+won(v);
const sigma=k=>k?(k>0?'+':'')+k.toFixed(1)+'σ':'MA'+maDays;
let rates,historyDates;
function loadHistory(data){
 const days=Object.keys(data).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d<=today&&['JPY','EUR','KRW'].every(c=>Number.isFinite(data[d][c])&&data[d][c]>0)).sort();
 if(days.length<1450||days[200]>String(Number(days.at(-1).slice(0,4))-5)+days.at(-1).slice(4,7)+"-01"||historyDates&&days.at(-1)<=historyDates.at(-1))return false;
 historyDates=days;
 rates={USD:days.map(d=>data[d].KRW),EUR:days.map(d=>data[d].KRW/data[d].EUR),JPY:days.map(d=>100*data[d].KRW/data[d].JPY)};
 return true;
}
loadHistory(window.kitHistory.rates);
if(historyDates.at(-1)<today){
 fetch('https://api.frankfurter.dev/v1/'+dt(today,-2300)+'..?base=USD&symbols=KRW,EUR,JPY')
 .then(r=>r.json()).then(data=>{
  if(data.base==='USD'&&loadHistory(data.rates)&&$('#rates'))refreshRates();
 }).catch(()=>{}); // Keep the dated snapshot when offline.
}
function startIndex(){
 if(span<0)return historyDates.length+span;
 const d=new Date(historyDates.at(-1)),day=d.getUTCDate();
 d.setUTCMonth(d.getUTCMonth()-span,1);
 d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));
 return Math.max(maDays-1,historyDates.findIndex(x=>x>=d.toISOString().slice(0,10)));
}
function rolling(series,i){
 const observations=series.slice(i+1-maDays,i+1);
 const mean=observations.reduce((a,b)=>a+b,0)/maDays;
 const sd=Math.sqrt(observations.reduce((a,b)=>a+(b-mean)**2,0)/maDays);
 return {mean,sd,value:series[i],date:historyDates[i]};
}
function rateChart(){
 const detail=active==='adaptive',show=detail||bands;
 const series=rates[currency],start=startIndex();
 const points=series.slice(start).map((_,i)=>rolling(series,start+i));
 const last=points.at(-1),{mean,sd,value}=last;
 const z=sd?signed((value-mean)/sd)+'σ':'—';
 const width=Math.max(260,Math.floor($('#rates .rates')?.clientWidth||800));
 const h=width<520?270:detail?400:320,right=width-(show?108:64);
 const upper=Math.max(...points.map(p=>show?Math.max(p.value,p.mean+2*p.sd):p.value));
 const lower=Math.min(...points.map(p=>show?Math.min(p.value,p.mean-2*p.sd):p.value));
 const x=i=>8+(right-8)*i/(points.length-1);
 const y=v=>14+(h-30)*(upper-v)/(upper-lower||1);
 const line=k=>points.map((p,i)=>x(i).toFixed(1)+','+y(k==null?p.value:p.mean+k*p.sd).toFixed(1));
 const paths=show ? levels.map(line) : [];
 const labels=show?levels.map(k=>({v:mean+k*sd,t:sigma(k)})):Array.from({length:5},(_,i)=>({v:upper-i*(upper-lower)/4,t:''}));
 let previous=0;
 for(const a of labels)previous=a.pos=Math.max(previous+14,y(a.v));
 let next=h+8;
 for(const a of labels.slice().reverse())next=a.pos=Math.min(next-14,a.pos);
 return `<div class="desk-head"><h2>환율 추이</h2>${detail||!bands?'':'<a href="#adaptive">능동적 환헤지 상세 ›</a>'}</div>
 ${quotes()}
 <div class="band-controls"><div class="switches">${[-7,-14,1,3,6,12,36,60].map(n=>`<button data-act="span" data-id="${n}" aria-pressed="${n===span}">${periods[n]}</button>`).join('')}</div>
 <div class="band-options">
 ${show?`<div class="switches" role="group" aria-label="이동평균 기간"><span>이동평균</span>${[100,200].map(n=>`<button data-act="ma-days" data-id="${n}" aria-pressed="${maDays===n}">${n}일</button>`).join('')}</div>`:''}
 ${detail?'':`<button data-act="bands" aria-pressed="${bands}">능동적 환헤지</button>`}</div></div>
 ${show?`<div class="band-summary">${[['현재 환율',won(value)+'원'],[maDays+'일 평균',won(mean)+'원'],['표준편차',won(sd)+'원'],['현재 위치',z]].map(([l,v])=>`<div>${l}<strong>${v}</strong></div>`).join('')}</div>`:''}
 <div class="fx-tools"></div>
 <div class="fx-plot" tabindex="0" aria-label="환율 비교, 좌우 화살표로 날짜 선택"><svg class="rates" viewBox="0 0 ${width} ${h+28}" role="img" aria-label="${currency} ${periods[span]} 환율 ${show?maDays+'일 이동평균 대비 '+z:''}">
 ${show?paths.slice(1).map((p,i)=>`<polygon points="${paths[i].join(' ')} ${p.slice().reverse().join(' ')}" fill="${i<4?'#ef8173':'#20c19e'}" opacity="${.045+.04*(Math.abs(i-3.5)-.5)}"/>`).join(''):''}
 ${labels.map(({v,t,pos},i)=>`<path d="M${show?paths[i].join(' L'):'8,'+y(v)+' H'+right}" fill="none" stroke="${!show||i===4?'currentColor':i<4?'#df7467':'#129e85'}" opacity="${show ? .65 : .18}" stroke-dasharray="${i===4&&show?'6 4':'none'}"/>
 <path d="M${right},${y(v)} L${right+7},${pos}" stroke="currentColor" opacity=".4"/>
 <text x="${right+10}" y="${pos+4}">${t}</text><text x="${width-1}" y="${pos+4}" text-anchor="end">${won(v)}</text>`).join('')}
 <polyline points="${line().join(' ')}" fill="none" stroke="#124ec7" stroke-linejoin="round" stroke-width="2.4"/>
 <circle cx="${right}" cy="${y(value)}" r="4"/>
 ${(width<520?[0,1]:[0,.25,.5,.75,1]).map(n=>`<text x="${8+n*(right-8)}" y="${h+19}" text-anchor="${n===0?'start':n===1?'end':'middle'}">${points[Math.round(n*(points.length-1))].date.slice(2).replaceAll('-','.')}</text>`).join('')}</svg>
 <i class="fx-range"></i><i class="fx-x"></i><i class="fx-y"></i><div class="fx-tip" hidden></div></div>
 <div class="band-foot"><span>${show?'실선 환율 / 점선 MA'+maDays+' / ':''}기간 변동 ${signed(value-series[start])}원</span><a href="https://frankfurter.dev/" target="_blank" rel="noopener">Frankfurter 기준환율 ${last.date}</a></div>
 ${detail?`<div class="fx-lab"></div><h2>구간별 기준환율</h2><div class="band-table"><div><b>구간</b><b>기준환율</b><b>현재가 대비</b></div>
 ${levels.map((k,i)=>{const target=mean+k*sd;return `<div><b>${sigma(k)}</b><span>${won(target)}원</span><span>${signed(target-value)}원</span></div>`}).join('')}
 </div><p>각 기준일을 포함한 최근 ${maDays}개 고시 환율의 단순평균에 모집단 표준편차의 배수를 더해 계산합니다. 현재 위치는 평균과의 차이를 표준편차로 나눈 값입니다.</p>`:''}`;
}
let labCompany='';
function mountLab(){
 window.fxLab({selected:labCompany,currency,series:rates[currency],dates:historyDates,rolling,ma:maDays,first:startIndex(),detail:active==='adaptive',clients,profiles:state.hedges,esc,
  change(code,id){currency=code;labCompany=id;refreshRates(true)}});
}
function adaptive(){return page('adaptive','')+'<section class="panel" id="rates">'+rateChart()+'</section>'}
function refreshRates(replay=false){
 $('#rates').innerHTML=rateChart();
 mountLab();
 if(replay)chartSeen=false;
 watchPlot();
 if($('.exposure'))$('.exposure').outerHTML=exposure();
}
const factors={base:'등록 일정',interest:'관심 키워드',local:'지역',history:'접촉 기록 / 메모',finance:'금융 / 외환',social:'행사 / 전시'};
const defaults={base:3,interest:3,local:2,history:2,finance:1,social:2,regions:''};
const rules=id=>state.preferences?.[id]||state.preferences?.all||defaults;
const ended=x=>x.done||(x.end||x.date)<today;
function candidates(includeHidden=false){
 const entries=[...state.events,...suggestions].filter(e=>topics.includes(e.kind)&&(!e.demo||!state.hideExamples||includeHidden)).map(e=>({
  ...e,id:'event-'+e.id,eventId:e.suggestion?null:e.id,topic:e.kind,companies:[e.company],publisher:e.demo?'관심 행사':'등록 일정',summary:(e.demo&&window.eventDescriptions[e.id])||e.note||''
 }));
 return [...signalSource.items.map(x=>({...x,companies:[]})),...entries.map(e=>({...e,kind:e.topic==='환율'?'지표':'행사',
  tags:[e.topic],label:[e.date,e.time].filter(Boolean).join(' '),reason:e.demo?'관심사와 영업 일지를 기준으로 연결했습니다.':'직접 등록한 기업 일정입니다.'}))];
}
const industryTags={
 '식품':['곡물','원재료','수입'],'전자부품':['해외 전시','수출'],'반도체':['설비','수출'],
 '전력기기':['설비'],'자동차':['수출'],'화학':['원재료','수입'],'이차전지':['원재료']
};
function fit(x,id){
 if((x.eventId||x.suggestion)&&!x.companies.includes(id))return;
 // A named company's tour or earnings release isn't news about every client sharing a keyword.
 if(x.subjectCompany&&x.subjectCompany!==id)return;
 const weights={...defaults,...rules(id)},w={...weights}, text=[x.title,x.label,x.summary,...x.tags].join(' ').toLowerCase();
 const local=w.regions.split(/[,，]/).map(s=>s.trim()).filter(s=>s&&text.includes(s.toLowerCase()));
 const terms=matched(x,id);
 const notes=contactHistory(id).concat(state.logs.filter(r=>r.company===id&&r.kind==='내부 메모')).map(r=>[r.note,r.discussion,r.request].join(' ')).join(' ').toLowerCase();
 const shared=[...new Set([...x.tags,...topics,'달러','금리','수출','수입','곡물','반도체','전시','물가','환율','설비'])]
  .filter(t=>text.includes(t.toLowerCase())&&notes.includes(t.toLowerCase()));
 const hits={base:!x.suggestion&&x.companies.includes(id),interest:terms.join(', ')||(x.suggestion?x.topic:''),history:shared.join(', '),local:local.join(', ')};
 if(x.subjectCompany&&!hits.interest)hits.interest=firm(id)?.name;
 const sector=firm(id)?.sector;
 const industry=industryTags[sector]?.find(tag=>x.tags.includes(tag));
 const units={달러:'USD',엔화:'JPY',유로:'EUR'};
 const code=units[x.tags.find(tag=>Object.hasOwn(units,tag))];
 const disclosed=code&&insights.units(id).includes(code);
 const tracked=code&&state.hedges[id]?.currency===code;
 const currencyBasis=code&&(tracked?'거래 통화 '+code:disclosed?'공시 통화 '+code:'');
 if(!hits.interest&&(industry||currencyBasis)){
  hits.interest=currencyBasis||sector+' 업종 / '+industry;
  const direct=currencyBasis?x.tags.includes('금리'):/곡물|원재료|설비/.test(industry);
  const strength=tracked ? 0.8 : direct ? 0.65 : 0.5;
  w.interest=Number((w.interest*strength).toFixed(2));
 }
 if(!Object.keys(hits).some(k=>hits[k]&&w[k]))return;
 hits.finance=x.kind==='지표'||/달러|환율|금리|외환|금융/.test(text);
 hits.social=x.kind==='행사';
 const keys=Object.keys(hits).filter(k=>hits[k]&&w[k]);
 const total=Object.keys(factors).reduce((n,k)=>n+weights[k],0);
 const points=10*keys.reduce((n,k)=>n+w[k],0)/total;
 const reason=hits.interest?(terms.length?'관심 키워드 '+hits.interest:x.subjectCompany?'기업 소식':hits.interest):hits.history?'접촉 기록 '+hits.history:hits.local?'관심 지역 '+hits.local:'등록 일정';
 const interestBasis=terms.length?factors.interest:x.subjectCompany?'보도 기업':x.suggestion?'추천 주제':'거래 / 업종 연관';
 return {id,points,reason,why:keys.map(k=>(k==='interest'?interestBasis:factors[k])+(hits[k]===true?'':' ('+hits[k]+')')+' +'+w[k]).join('  ')};
}
function ranked(scope){
 // Ties in news relevance go to clients with the nearest upcoming meeting.
 const upcoming=eventOrder().filter(e=>!e.done&&e.kind==='미팅'&&e.date>=today).map(e=>e.company);
 const order=m=>upcoming.includes(m.id)?upcoming.indexOf(m.id):upcoming.length;
 const linked=new Set(state.relations.filter(r=>r.sourceId&&r.company===scope).map(r=>r.sourceId));
 return candidates(linked.size>0).filter(x=>!state.hideExamples||!x.demo||linked.has(x.id)).map(x=>{
  const matches=(scope?[scope]:clients.map(c=>c.id)).map(id=>fit(x,id)).filter(Boolean).sort((a,b)=>b.points-a.points||(x.kind==='뉴스'?order(a)-order(b):0));
  return {...x,linked:linked.has(x.id),matches,points:matches[0]?.points||0};
 }).sort((a,b)=>Number(ended(a))-Number(ended(b))||b.points-a.points||(ended(a)?b.date.localeCompare(a.date):a.date.localeCompare(b.date)));
}
const score=x=>isV3()?`<b class="score-ring" style="--score:${x.points*10}%">${x.points.toFixed(1)}</b>`:`<b class="priority ${x.points>=5?'high':''}">${x.points.toFixed(1)}</b>`;
function preferences(scope=signalCompany){
 const id=scope||'all', w=rules(id);
 return `<section class="prefs panel" ${isV3()?'popover="auto" id="recommend" aria-label="추천 설정"':''}>${isV3()?'<button class="btn drawer-close" popovertarget="recommend" popovertargetaction="hide">닫기</button>':''}<h2>추천 설정 / ${scope?esc(name(id))+(state.preferences?.[id]?' 개별 설정':' (전체 기본값)'):'전체 기본값'}</h2>
 ${active==='signals'?`<label><input type="checkbox" id="examples" ${state.hideExamples?'':'checked'}> 관심 행사 포함</label>`:''}
 <form id="weights" data-scope="${id}"><div class="weights">${Object.entries(factors).map(([k,label])=>`<label>${label}<output>${w[k].toFixed(1)}</output><input type="range" min="0" max="3" step="0.1" name="${k}" aria-label="${label}" value="${w[k]}" style="--fill:${w[k]/3*100}%"></label>`).join('')}</div>
 <label>관심 지역<input name="regions" maxlength="120" placeholder="서울, 부산, 라스베이거스" value="${esc(w.regions)}"></label>
 <p class="hint">관심 키워드가 없으면 거래 통화와 업종에 따라 해당 가중치의 50~80%를 반영합니다. 5점 이상인 예정 행사와 경제지표는 추천 일정에 표시됩니다.</p>
 <div class="actions"><small role="status">0은 제외  최대 3.0  변경 즉시 저장</small>${scope?'<button type="button" class="btn" data-act="inherit">전체 기본값 사용</button>':'<button type="button" class="btn" data-act="override-all">기업별 설정도 전체 기본값으로 변경</button>'}</div></form></section>`;
}
const isV3=()=>document.documentElement.dataset.palette==='sf26v3';
function firmMark(id){
 const c=window.KIT_ANNUAL.find(x=>x.code===id);
 return c?`<img class="firm-mark" src="assets/logos/${c.code}.png" alt="">`:
 `<i class="firm-mark" aria-hidden="true">${esc(Array.from(name(id))[0])}</i>`;
}
// A linked task belongs to the journal. Undo, moving a meeting or removing its log
// changes its visibility everywhere without creating a second entry in the desk.
function tasksFor(id){
 const follow=contactHistory(id).filter(r=>r.followTask).map(r=>r.followTask);
 const action=state.pipeline[id]?.action;
 if(action)follow.push(action);
 return [...follow,...(state.desks[id]?.tasks||[])];
}
const byDeadline=(a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||Number(!!b.logId)-Number(!!a.logId);
function taskDue(d){
 if(!d)return '';
 if(d===today)return '오늘까지';
 if(d<today)return Math.round((Date.parse(today)-Date.parse(d))/86400000)+'일 경과';
 return md(d)+'까지';
}
function openTasks(due){
 const manual=clients.flatMap(c=>tasksFor(c.id)
  .filter(t=>!t.done).map(t=>({...t,company:c.id,manual:true})));
 const follow=manual.filter(t=>t.logId||t.planned).sort(byDeadline);
 // Surface preparation tasks for this week's next appointments first.
 const visits=new Map();
 for(const e of eventOrder()){
  if(e.kind==='미팅'&&!e.done&&e.date>=today&&e.date<=weekEnd&&!visits.has(e.company))
   visits.set(e.company,visits.size);
 }
 const other=manual.filter(t=>!t.logId&&!t.planned)
  .sort((a,b)=>(visits.get(a.company)??Infinity)-(visits.get(b.company)??Infinity));
 const urgent=follow.filter(t=>t.due&&t.due<=today);
 const later=follow.filter(t=>!t.due||t.due>today);
 const nextDay=later.filter(t=>t.logId&&t.due===dt(today,1));
 const prep=[];
 const seen=new Set();
 for(const t of other){
  if(!visits.has(t.company)||seen.has(t.company))continue;
  seen.add(t.company);
  prep.push(t);
  if(prep.length===4)break;
 }
 return [...urgent,...due.slice(0,2),...nextDay,...prep,...later.filter(t=>!nextDay.includes(t)),...due.slice(2),...other.filter(t=>!prep.includes(t))];
}
// Keep the walkthrough client visible only in the week of its sample visit.
// Reorder the dashboard preview, never the saved data, filters or calculated scores.
function demoClient(){
 return state.events.find(e=>e.id==='next1'&&e.company==='352820'&&(demo||e.kitSample)&&
  e.kind==='미팅'&&e.date>=weekStart&&e.date<=weekEnd)?.company;
}
function firstMatch(rows,match){
 const index=rows.findIndex(match);
 return index>0?[rows[index],...rows.slice(0,index),...rows.slice(index+1)]:rows;
}
function contactCards(idle,due,days){
 const focus=demoClient();
 const tasks=firstMatch(openTasks(due),r=>r.company===focus);
 const section=(title,items)=>`<section class="panel v3-brief"><div class="panel-h"><h2>${title}${title==='해야 할 일'&&items.length?`<span>${items.length}</span>`:''}</h2></div>
 ${limitedRows(items,title==='해야 할 일'?'모두 완료했습니다.':'현재 접촉 권장 기업이 없습니다.',focus?3:5,title==='접촉 권장 기업'?'개사':'건')}</section>`;
 const outreach=section('접촉 권장 기업',idle.map(({c,age})=>`<a class="check-row" href="#clients/${c.id}/activity">
 ${firmMark(c.id)}<span>${esc(c.name)}</span><i aria-hidden="true" style="--age:${Math.min(100,age/90*100)}%"></i><small>마지막 교류 <b>${age}일 전</b></small></a>`));
 const work=section('해야 할 일',tasks.map(r=>`<div class="task-row">
 <button type="button" data-act="${r.manual?'finish-task':'toggle-done'}"  data-id="${esc(r.id||'')}" data-company="${esc(r.company)}" aria-label="${esc(name(r.company)+' '+r.title)} 완료"></button>
 <a href="#clients/${r.company}/activity${r.manual?'':'/'+encodeURIComponent(r.id)}"><span>${esc(name(r.company))}</span><b>${esc(r.title)}</b><small>${esc([r.logId?'후속 조치':r.planned?'영업 계획':'',r.due?taskDue(r.due):r.date&&(-days(r.date)+'일 경과')].filter(Boolean).join(' / '))}</small></a></div>`));
 return {work,outreach};
}
function matchMarks(matches,focus){
 if(focus&&matches.length===1){
  const id=matches[0].id;
  return `<span class="match-marks event-client">${firmMark(id)}${esc(name(id))}</span>`;
 }
 const names=matches.map(m=>name(m.id)).join(', ');
 return `<span class="match-marks" title="${esc(names)}" aria-label="${esc(names)}">${matches.slice(0,2).map(m=>firmMark(m.id)).join('')}${matches.length>2?`<small>+${matches.length-2}</small>`:''}</span>`;
}
function weekly(){
 const focus=demoClient();
 const workdays=daysOfWeek.slice(0,5);
 const rows=eventOrder();
 const booked=new Set(rows.map(r=>r.date));
 const widths=workdays.map(d=>booked.has(d)?'minmax(0,1fr)':'minmax(63px,.64fr)').join(' ');
 return panel('이번 주 팀 일정',`<div class="agenda" style="--week-columns:${widths}">${workdays.map((d,i)=>`<div class="${d===today?'now':''}"><strong>${'월화수목금'[i]} <span>${+d.slice(-2)}</span></strong>
 ${rows.filter(r=>r.date===d).map(r=>`<button type="button" aria-label="${esc(name(r.company))} ${esc(r.time)} ${esc(r.assignees||'')} 일정 상세" data-act="preview" data-id="${esc(r.id)}" aria-haspopup="dialog" title="${esc(r.time)} ${esc(r.title)}" class="week-visit ${r.company===focus?'featured-visit ':''}${r.done?'finished':''}">${isV3()?firmMark(r.company):''}<span>${esc(name(r.company))}</span><time>${esc(r.time||'시간 미정')}</time>${teamLabel(r)}</button>`).join('')}</div>`).join('')}</div>`,`<a class="company-link" href="#calendar/${today}">${md(weekStart)} – ${md(workdays.at(-1))}</a>`);
}
state.relations??=[];
let reminderDay=date();
function refreshReminderDay(){
 if(document.hidden||modal.open||date()===reminderDay)return;
 if(active==='dashboard'||location.hash.endsWith('/relations')){
  if(document.activeElement?.matches('input,textarea,select'))return;
  render();
 }
 reminderDay=date();
}
setInterval(refreshReminderDay,60000);
document.addEventListener('visibilitychange',refreshReminderDay);
function relationRows(company=''){
 const now=date();
 return state.relations.filter(r=>!r.closed&&(!company||r.company===company)).map(r=>{
  const days=Math.round((Date.parse(r.date)-Date.parse(now))/86400000);
  return {...r,days,due:days<=r.lead};
 }).sort((a,b)=>a.days-b.days);
}
function relationCountdown(r){
 return r.days===0?'오늘':r.days<0?-r.days+'일 경과':'D-'+r.days;
}
function alertFeed(){
 const focus=demoClient();
 // Distant sample anniversaries remain available under 관리.
 const alerts=relationRows().filter(r=>{
  if(!r.due)return false;
  if(!focus||!r.kitSample||r.edited||r.days<=7||r.lead!==14||r.owner||r.history?.length)return true;
  return !window.customerDates.some(([id,title,,annual,memo])=>r.id==='occasion-'+id&&
   r.title===title&&r.annual===annual&&r.memo===memo);
 });
 const due=firstMatch(alerts,r=>r.company===focus);
 const rows=due.map(r=>`<button data-act="rel-record" data-id="${esc(r.id)}"><b class="${r.days<=3?'rel-now':''}">${relationCountdown(r)}</b><span>${esc(name(r.company))}</span><strong>${esc(r.title)}</strong><small>${md(r.date)}</small></button>`);
 return panel('관심 고객 알림'+(rows.length?`<span>${rows.length}</span>`:''),`<div class="relation-feed">${limitedRows(rows,'다가온 알림이 없습니다.',focus?3:5)}</div>`,`<div class="actions">${button('등록','rel-new')}<a href="#signals/all//relations">관리 ›</a></div>`);
}
function relationshipPage(company=''){
 const rows=relationRows(company);
 const history=reminderHistory(company);
 const companyLink=r=>company?'':`<a class="company-link" href="#clients/${esc(r.company)}/relations">${esc(name(r.company))} ›</a>`;
 const sources=new Set(candidates(true).map(x=>x.id));
 const relationRow=r=>`<article class="rel-row"><div><b class="${r.due&&r.days<=3?'rel-now':''}">${relationCountdown(r)}</b><small>${r.date}</small></div>
 <div>${companyLink(r)}<strong>${esc(r.title)}</strong>
 ${sources.has(r.sourceId)?`<a class="company-link" href="#signals/${esc(r.company)}/${encodeURIComponent(r.sourceId)}">자료 보기 ›</a>`:''}
 <small>${r.annual?'매년 반복 / ':''}${r.lead?r.lead+'일 전':'당일'} 알림${r.owner?' / '+esc(r.owner):''}</small>
 ${r.memo?`<p>${esc(r.memo)}</p>`:''}</div>
 <div class="actions">${button('연락 기록','rel-record','',r.id)}${button('편집','rel-edit','',r.id)}</div></article>`;
 const filter=active==='signals'?`<select id="signal-company" aria-label="고객 필터">${option('','전체 기업',company)}${clients.map(c=>option(c.id,c.name,company)).join('')}</select>`:'';
 const log=history.map(h=>`<article class="rel-row"><div>${esc(h.date)}</div><div>${companyLink(h.relation)}<strong>${esc(h.title)}</strong><small>${esc(h.kind)} / 일정 ${esc(h.occasion)}</small><p>${esc(h.note)}</p></div><div class="actions">${historyEdit(h)}${h.relation.closed?button('알림 편집','rel-edit','',h.relation.id):''}</div></article>`).join('');
 const due=rows.filter(r=>r.due),later=rows.filter(r=>!r.due);
 return `<div class="desk-stack">${panel('연락할 고객 '+due.length+'건',due.map(relationRow).join('')||empty('지금 연락할 고객이 없습니다.'),`<div class="actions">${filter}${button('기념일 등록','rel-new','primary')}</div>`)}
 ${later.length?panel('예정된 알림',later.map(relationRow).join('')):''}
 ${company&&active==='clients'?panel('관심사',`<form id="interests" class="filters"><input id="topics" aria-label="관심 키워드" maxlength="120" placeholder="골프, 와인, 클래식" value="${esc(state.interests?.[company])}"><button class="btn primary">저장</button></form>`,`<a href="#clients/${company}/news">관련 뉴스와 행사 ›</a>`):''}
 ${log?panel('연락 이력',log):''}</div>`;
}
function nextAnniversary(r,after=date()){
 let year=Number(r.date.slice(0,4));
 let next;
 do{
  year++;
  next=year+'-'+r.monthDay;
  if(r.monthDay==='02-29'&&dayStr(year,1,29)!==next)next=year+'-02-28';
 }while(next<=after);
 return next;
}
const historyEdit=h=>button('기록 수정','rel-history','',h.relation.id+'/'+h.index);
function relationDialog(act,id,item=null){
 let index;
 if(act==='rel-history'){
  const split=id.lastIndexOf('/');
  index=Number(id.slice(split+1));
  id=id.slice(0,split);
 }
 const old=id&&state.relations.find(r=>r.id===id);
 const previous=old?.history?.[index];
 const record=act==='rel-record'||!!previous;
 if(act==='rel-history'&&!previous||act==='rel-record'&&(!old||old.closed))return;
 const method=previous?.kind||'고객 연락';
 const selected=active==='clients'?clientId:active==='signals'?signalCompany:'';
 const r=old||(item?{
  sourceId:item.id,company:selected||item.matches[0]?.id||'',date:item.date<today?today:item.date,
  title:(item.kind==='행사'?item.title:item.title+' 관련 연락').slice(0,80),memo:(item.summary||'').slice(0,800),
  annual:false,lead:7,history:[]
 }:{company:selected,date:date(),annual:true,lead:14,history:[]});
 const choices=item?[...item.matches.map(m=>firm(m.id)),...clients.filter(c=>!item.matches.some(m=>m.id===c.id))]:clients;
 if(!modal.open)lastFocus=document.activeElement;
 modal.innerHTML=`<form class="rel-form"><div class="panel-h"><h2 id="dialog-title">${previous?'연락 기록 수정':record?'연락 기록':old?'고객 알림 편집':item?'관심 고객 알림에 추가':'기념일 등록'}</h2>${button('닫기','close')}</div>
 ${record?`<strong>${esc(name(r.company))} / ${esc(previous?.title??r.title)}</strong><small>${previous?.occasion||r.date} ${esc(previous?.owner??r.owner)}</small><p>${esc(r.memo)}</p>
 <label class="field">연락일<input type="date" name="on" required max="${date()}" value="${previous?.on||date()}"></label>
 <label class="field">연락 방법<select name="kind">${['고객 연락','전화','문자','이메일','미팅'].map(k=>option(k,k,method)).join('')}</select></label>
 <label class="field">연락 내용<textarea name="note" maxlength="800" placeholder="연락 내용과 고객 반응">${esc(previous?.note)}</textarea></label>`:`
 <label class="field">기업<select name="company" required ${old?'disabled':''}><option value="">기업 선택</option>${choices.map(c=>option(c.id,c.name+(item?.matches.some(m=>m.id===c.id)?' (추천)':''),r.company)).join('')}</select></label>
 <label class="field">기념일 또는 연락 목적<input name="title" required pattern=".*\\S.*" maxlength="80" value="${esc(r.title)}"></label>
 <label class="field">다음 일정<input type="date" required name="date" min="1900-01-01" max="2200-12-31" value="${r.date}"></label>
 <label><input type="checkbox" name="annual" ${r.annual?'checked':''}> 매년 반복</label>
 <label class="field">사전 알림<select name="lead">${[0,1,3,7,14,30,60].map(n=>option(n,n?n+'일 전':'당일',r.lead)).join('')}</select></label>
 <label class="field">알림 담당 영업직원<input name="owner" maxlength="50" value="${esc(r.owner)}"></label>
 <label class="field">메모<textarea name="memo" maxlength="800">${esc(r.memo)}</textarea></label>`}
 <div class="actions">${old&&!record?button('삭제','rel-delete','',id):''}<button class="btn primary">${previous?'수정 저장':record?'연락 완료':'저장'}</button></div></form>`;
 const form=modal.querySelector('form');
 if(item)form.elements.company.onchange=()=>form.elements.company.setCustomValidity('');
 form.onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  if(item&&state.relations.some(x=>x.sourceId===item.id&&x.company===data.company&&!x.closed)){
   form.elements.company.setCustomValidity('이미 이 기업에 등록한 행사입니다.');
   form.elements.company.reportValidity();
   return;
  }
  if(record){
   const contact={on:data.on,kind:data.kind,note:data.note.trim()};
   if(previous){
    Object.assign(previous,contact);
    commitRelation('연락 기록을 수정했습니다.');
    return;
   }
   r.history.unshift({...contact,loggedAt:Date.now(),occasion:r.date,title:r.title,owner:r.owner||''});
   if(r.annual)r.date=nextAnniversary(r);
   else r.closed=true;
  }else{
   if(!old||data.date!==r.date){
    r.monthDay=data.date.slice(5);
    r.closed=false;
   }
   if(data.annual)r.closed=false;
   for(const h of r.history){h.title??=r.title;h.owner??=r.owner||''}
   if(old)r.edited=true;
   Object.assign(r,data,{title:data.title.trim(),annual:!!data.annual,lead:Number(data.lead)});
   if(r.annual&&r.date<date()){
    r.date=nextAnniversary({...r,date:String(Number(date().slice(0,4))-1)},dt(date(),-1));
   }
   if(!old){r.id=crypto.randomUUID();state.relations.push(r)}
  }
  commitRelation(record?'기업 접촉 이력에 반영했습니다.':item?name(r.company)+' 뉴스와 행사에 연결했습니다.':undefined);
 };
 if(!modal.open)modal.showModal();
 else{
  modal.scrollTop=0;
  form.elements.company.focus({preventScroll:true});
 }
}
function commitRelation(message='저장했습니다.'){
 modal.close();
 const ok=save();
 // A reminder from an event only changes the dashboard's alert list.
 const alerts=active==='dashboard'&&lastFocus?.matches('.client-event')&&$('.relation-feed')?.closest('.panel');
 if(alerts&&ok)alerts.outerHTML=alertFeed();
 else render();
 toast(ok?message:'현재 화면에만 반영했습니다.');
}
function limitedRows(rows,message,limit=3,unit='건'){
 if(!rows.length)return empty(message);
 if(rows.length<=limit)return rows.join('');
 return rows.slice(0,limit).join('')+`<details class="row-more"><summary>외 ${rows.length-limit}${unit}</summary>
 ${rows.slice(limit).join('')}
 <div class="row-end"><button type="button" aria-label="목록 접기" title="접기"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M4 11l5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></details>`;
}
document.addEventListener('click',e=>{
 const end=e.target.closest('.row-end button');
 if(!end)return;
 const list=end.closest('.row-more');
 list.open=false;
 const summary=list.querySelector('summary');
 summary.focus({preventScroll:true});
 summary.scrollIntoView({block:'nearest'});
});
function dailyBrief(){
 const days=d=>Math.round((Date.parse(d)-Date.parse(today))/86400000);
 const idle=clients.map(c=>{
  const last=contactHistory(c.id).find(r=>r.date<=today)?.date;
  return {c,age:last?-days(last):null};
 }).filter(r=>r.age>=30).sort((a,b)=>b.age-a.age);
 const due=eventOrder().filter(r=>!r.done&&r.date<today);
 return contactCards(idle,due,days);
}
function newsCompanies(item,focus){
 const matches=firstMatch(item.matches,m=>m.id===focus);
 return matches.filter(m=>m.reason===matches[0].reason).slice(0,focus?1:2);
}
function companyNews(signals){
 const focus=demoClient(),limit=focus?2:3;
 const news=signals.filter(x=>x.kind==='뉴스'&&x.date<=today&&x.points>0&&x.summary?.trim()&&x.summary.trim()!==x.title)
  .sort((a,b)=>b.date.localeCompare(a.date)||b.points-a.points);
 if(!news.length)return '';
 // Prioritize a client or publisher within recent coverage, not over newer reports.
 const cutoff=dt(news[0].date,-6);
 const recent=news.filter(x=>x.date>=cutoff);
 // Show separate releases, preferring a mix of sources when several cover one decision.
 const rows=[];
 const feed=focus?firstMatch(recent,x=>x.matches.some(m=>m.id===focus)):recent;
 for(const x of feed){
  if(!rows.some(y=>y.publisher===x.publisher))rows.push(x);
  if(rows.length===limit)break;
 }
 for(const x of feed){
  if(rows.length===limit)break;
  if(!rows.includes(x))rows.push(x);
 }
 return panel('기업 맞춤 뉴스',`<div class="sales-topics">${rows.map(x=>{
  const related=newsCompanies(x,focus);
  const scope=related.length===1?related[0].id:'all';
  return `<article>
   <a href="#signals/${esc(scope)}/${encodeURIComponent(x.id)}">
    <small><span>${esc(x.publisher)}　<time datetime="${esc(x.date)}">${esc(md(x.date))}</time></span><span>${esc(related[0].reason)}</span></small>
    <strong>${esc(x.title)} ›</strong></a>
   <p>${esc(x.summary)}</p>
   <div>${related.map(m=>`<a class="company-link" data-source-id="${esc(x.id)}" href="#clients/${esc(m.id)}">${firmMark(m.id)}${esc(name(m.id))}</a>`).join('')}</div>
  </article>`;
 }).join('')}</div>`,'<a href="#signals/all">영업 자료 찾기 ›</a>');
}
// Remember which upcoming meeting the user is actively preparing in this tab.
const prepTarget=new Map();
function materialPicker(source,company,extra,periods){
 const item=source?ranked(company||'').find(x=>x.id===source):null;
 if(source&&!item)return toast('자료를 찾을 수 없습니다.');
 const matches=item?.matches.map(m=>m.id)||[];
 const ids=item?[...new Set([company,...matches,...clients.map(c=>c.id)].filter(firm))]:[company];
 let material=item?{
  key:'signal:'+item.id,kind:item.kind,title:item.title,source:item.id,
  note:[item.publisher,item.label].filter(Boolean).join(' / ')+
   (item.summary&&item.summary!==item.title?'\n'+item.summary.slice(0,220)+(item.summary.length>220?'…':''):'')
 }:extra||fieldwork.capture($('.fw-scenario'));
 if(!modal.open)lastFocus=document.activeElement;
 modal.innerHTML=`<form class="material-picker">
  <div class="panel-h"><h2 id="dialog-title">미팅 자료에 추가</h2>${button('닫기','close')}</div>
  ${periods?`<label class="field">손익 기간<select name="period">${periods.map((entry,i)=>option(i,entry.label,0)).join('')}</select></label>`:''}
  <div class="resource-summary"><strong>${esc(material.title)}</strong><small>${esc(material.note)}</small></div>
  <label class="field">기업<select name="client" required>${ids.map(id=>option(id,name(id),company)).join('')}</select></label>
  <label class="field">미팅<select name="meeting"></select></label>
  <small role="status"></small>
  <div class="actions"><button class="btn" name="next" value="stay">추가</button>
  <button class="btn primary" name="next" value="open">추가하고 미팅 준비 열기</button></div>
 </form>`;
 const form=modal.querySelector('form'),{client,meeting}=form.elements;
 const existing=()=>state.briefs[client.value]?.meetings?.[meeting.value]?.resources?.some(r=>r.key===material.key);
 function sync(){
  const added=existing();
  form.querySelector('[role=status]').textContent=added?'이미 이 미팅에 추가한 자료입니다.':meeting.value==='draft'?'이 기업의 다음 미팅을 새로 등록하면 자동으로 연결됩니다.':'';
  form.querySelector('[value=stay]').disabled=!!added;
  form.querySelector('[value=open]').textContent=added?'미팅 준비 열기':'추가하고 미팅 준비 열기';
 }
 function options(){
  const events=eventOrder().filter(r=>r.company===client.value&&r.kind==='미팅'&&!r.done&&r.date>=today);
  meeting.innerHTML=events.map(r=>option('event:'+r.id,[r.date,r.time,r.title].filter(Boolean).join(' / '))).join('')+option('draft','새 미팅을 위한 초안');
  const remembered=prepTarget.get(client.value);
  if([...meeting.options].some(o=>o.value===remembered))meeting.value=remembered;
  sync();
 }
 options();
 client.onchange=options;
 meeting.onchange=sync;
 if(periods)form.elements.period.onchange=e=>{
  material=periods[Number(e.target.value)].material;
  form.querySelector('.resource-summary strong').textContent=material.title;
  form.querySelector('.resource-summary small').textContent=material.note;
  sync();
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const id=client.value,key=meeting.value;
  if(!existing()){
   const company=state.briefs[id]??={};
   const prep=(company.meetings??={})[key]??={};
   (prep.resources??=[]).push(material);
   if(!save()){
    prep.resources.pop();
    form.querySelector('[role=status]').textContent='브라우저 저장 공간을 확인해 주세요.';
    return;
   }
  }
  prepTarget.set(id,key);
  modal.close();
  toast(name(id)+' 미팅 자료에 저장했습니다.');
  if(e.submitter?.value==='open')location.hash='clients/'+id+'/meeting/'+(key==='draft'?'draft':encodeURIComponent(key.slice(6)));
 };
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 client.focus();
}
function customerEvents(signals){
 const focus=demoClient();
 // Limit generated recommendations to this week's meeting clients. The library still lists all events.
 const visiting=focus&&new Set(eventOrder().filter(e=>e.kind==='미팅'&&e.date>=weekStart&&e.date<=weekEnd).map(e=>e.company));
 const events=signals.filter(x=>x.kind==='행사'&&!ended(x)&&!x.done&&x.points&&
  (!visiting||!x.demo||x.assignees!=null||x.companies.some(id=>visiting.has(id))||state.savedSignals.includes(x.id)||
    state.relations.some(r=>r.sourceId===x.id&&!r.closed)));
 const rows=firstMatch(events,x=>x.matches[0].id===focus).map(x=>`<button type="button" class="client-event" data-act="event-peek" data-id="${esc(x.id)}" aria-haspopup="dialog">
   <time datetime="${esc(x.date)}">${md(x.date)}</time>${score(x)}<strong>${esc(x.title)}</strong>${matchMarks(x.matches,focus)}</button>`);
 return panel('고객 맞춤 행사',`<div class="client-events">${limitedRows(rows,'예정된 맞춤 행사가 없습니다.',focus?3:5)}</div>`,'<a href="#signals/settings">추천 설정 ›</a>');
}
function economicCalendar(){
 const releases=signalSource.items.filter(r=>r.kind==='지표'&&(r.end||r.date)>=today).sort((a,b)=>a.date.localeCompare(b.date));
 const groups=new Map();
 for(const r of releases){
  const country=r.country||'미국';
  if(!groups.has(country))groups.set(country,[]);
  groups.get(country).push(r);
 }
 const focus={
  'wasde-jan':'옥수수와 대두의 기말 재고 전망을 확인합니다. 곡물 가격과 달러가 함께 오르면 수입 부담이 커집니다.',
  cpi:'식품과 에너지를 제외한 근원 물가가 예상을 웃돌면 미국 금리와 달러가 함께 오를 수 있습니다.',
  fomc:'금리 결정과 기자회견에서 다음 인하 시점에 대한 단서를 확인합니다.',
  'boj-jan':'금리 결정과 물가 전망을 함께 봅니다. 추가 인상 신호가 나오면 엔화 매입 비용이 늘 수 있습니다.',
  'ecb-feb':'서비스 물가와 임금에 대한 총재의 발언이 유로화 금리 전망을 어떻게 바꾸는지 살펴봅니다.'
 };
 const row=r=>`<a href="#signals/all/${encodeURIComponent(r.id)}"><time datetime="${r.date}">${md(r.date)}${r.end?' – '+md(r.end):''}</time><b>${esc(r.title.replace(/^미국 /,''))}</b><p>${esc(focus[r.id]||r.summary)}</p></a>`;
 return panel('주요 경제지표',`<div class="macro-grid">${[...groups].map(([country,events])=>`
  <section><h3>${esc(country)}</h3>${events.slice(0,1).map(row).join('')}
  ${events.length>1?`<div hidden>${events.slice(1).map(row).join('')}</div>
  <button type="button" class="macro-toggle" aria-expanded="false"><span>추가 일정 ${events.length-1}건</span><span>접기</span></button>`:''}</section>`).join('')||'예정된 발표 없음'}</div>`);
}
function quotes(){
 return `<div class="quotes">${Object.entries(rates).map(([code,series])=>{
  const last=series.at(-1),pct=100*(last/series.at(-2)-1);
  return `<button data-act="currency" data-id="${code}" aria-pressed="${currency===code}">${code==='JPY'?'100 ':''}${code}/KRW <b>${won(last)}</b><small>전일 ${pct>0?'+':''}${pct.toFixed(2)}%</small></button>`;
 }).join('')}</div>`;
}
function exposure(){
 const focus=demoClient();
 const delta=rates[currency].at(-1)-rates[currency][startIndex()];
 const balances=window.KIT_ANNUAL.flatMap(c=>{
  const series=insights.impact(c.code,currency);
  if(!series)return [];
  return [{id:c.code==='009150'?'sem':c.code,net:series.at(-1).impact}];
 });
 const flows=clients.flatMap(c=>{
  const h=state.hedges[c.id];
  if(h?.currency!==currency||![h.inflow,h.outflow].every(v=>v!=null&&v!==''&&Number.isFinite(+v)))return [];
  return [{id:c.id,net:h.inflow-h.outflow}];
 });
 const group=(sign,flow=false)=>{
  const rows=firstMatch(flow?flows:balances,c=>c.id===focus);
  const label=flow?(sign>0?'월 순수취':'월 순지급'):!delta?(sign>0?'환율 상승 시 이익':'환율 상승 시 손실'):sign>0?'이익 예상':'손실 예상';
  const links=rows.filter(c=>c.net*(flow?1:Math.sign(delta)||1)*sign>0).map(({id,net})=>flow?
   `<a class="company-link" href="#clients/${esc(id)}">${esc(name(id))} ${delta?Math.round(net*delta/(currency==='JPY'?100:1)/10000).toLocaleString('ko-KR',{signDisplay:'exceptZero'})+'만원':''}</a>`:
   `<a class="company-link" href="#filings/overview/${id}/${currency}/${delta<0?-5:5}">${esc(directory.find(c=>c.id===id).name)}</a>`);
  if(!links.length)return '';
  const extra=links.length-2;
  return `<div class="${sign<0?'debt':'asset'}"><strong>${label}</strong>${links.slice(0,2).join('')}
   ${extra>0?`<details class="fx-extra"><summary aria-label="${label} 기업 ${extra}곳 목록 전환"><span>+${extra}</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" stroke="currentColor" stroke-width="1.8" fill="none"/></svg></summary>${links.slice(2).join('')}</details>`:''}</div>`;
 };
 return `<section class="panel exposure"><h2>${currency} 환율 영향 <span>${periods[span]} ${won(Math.abs(delta))}원 ${delta>0?'상승':delta<0?'하락':'보합'}</span></h2>
 <article>${group(1)}${group(-1)}</article>
 <small>2025년 말 외화 잔액 또는 환율 민감도와 선택 기간의 환율 방향으로 분류 / ${balances.length}개사 / 실제 손익과 다를 수 있음　<a href="#filings/compare/impact/${currency}/${delta<0?-5:5}">5% 변동 시 기업별 비교 ›</a></small>
 ${flows.some(r=>r.net)?`<h3>월 결제액 원화 환산 영향</h3><article>${group(1,true)}${group(-1,true)}</article><small>월 수취액과 지급액의 차이 × 기간 환율 변동폭 / 헤지 전</small>`:''}</section>`;
}
function dashboard(){
 const {work,outreach}=dailyBrief(),signals=ranked('');
 const areas={work:'업무 관리',sales:'영업 기회',market:'시장 동향'};
 const heading=id=>`<h2 tabindex="-1" class="flow-title" id="area-${id}">${areas[id]}</h2>`;
 return `<div class="overview-head"><h1>대시보드</h1>${button('일정 등록','new-event','primary')}</div>
 <nav class="flow-links" aria-label="대시보드 바로가기">${Object.entries(areas).map(([id,label])=>`<button data-act="jump" aria-controls="area-${id}">${label}</button>`).join('')}</nav>
 <div class="desk-stack flow">
 ${heading('work')}${weekly()}<div class="flow-pair work-lists">${work}${alertFeed()}</div>
 ${heading('sales')}${teamBoard()}${companyNews(signals)}<div class="flow-pair">${outreach}${customerEvents(signals)}</div>
 ${radar()}${exposure()}
 ${heading('market')}<div class="flow-pair">${economicCalendar()}<kit-wire></kit-wire></div>
 <section class="panel" id="rates">${rateChart()}</section></div>`;
}
function calendar(){
 const [y,m]=month.split('-').map(Number),f=dayStr(y,m-1,1),start=dt(f,-new Date(f+'T03:00:00Z').getUTCDay());
 const actions=dueTasks();
 const arr=[...eventOrder(),...actions.map(t=>({...t,date:t.due,time:'기한'}))];
 const days=Array.from({length:42},(_,i)=>dt(start,i));
 const list=arr.filter(r=>r.date===selected&&!r.due);
 const monthly=arr.filter(r=>r.date.startsWith(month)),done=monthly.filter(r=>r.done).length;
 const summary=isV3()?`<div class="month-strip"><b>전체 ${monthly.length}건</b><span>완료 ${done}건</span><span>남은 일정과 할 일 ${monthly.length-done}건</span><progress value="${done}" max="${monthly.length||1}"></progress></div>`:'';

 const counts=Object.groupBy?Object.groupBy(arr,r=>r.date):arr.reduce((a,r)=>((a[r.date]??=[]).push(r),a),{});
 return page('calendar','영업 약속, 자료 전달, 내부 준비',button('일정 등록','new-event','primary'))+
 `<div class="grid cal-layout"><section class="panel calendar"><div class="cal-head"><h2>${y}년 ${m}월</h2><div class="actions">${button('‹','prev')}${button('오늘','today')}${button('›','next')}</div></div>${summary}<div class="cal-grid">${['일','월','화','수','목','금','토'].map(d=>`<span class="weekday">${d}</span>`).join('')}${days.map(d=>{const hits=counts[d]||[];return `<button type="button" class="day ${d.slice(0,7)!==month?'other':''} ${d===today?'today':''}" data-act="day" data-id="${d}" aria-label="${d}, 일정 ${hits.length}건, 완료 ${hits.filter(r=>r.done).length}건" aria-pressed="${d===selected}"><span>${Number(d.slice(-2))}</span>${hits.slice(0,2).map(r=>`<small class="${r.done?'completed':''}">${isV3()&&r.company?firmMark(r.company):''}${r.done?'✓ ':''}${esc(r.time)} ${esc(isV3()&&r.company?name(r.company):r.title)}</small>`).join('')}${hits.length>2?`<small>+${hits.length-2}건</small>`:''}</button>`}).join('')}</div></section>${panel(fmt(selected),(calendarTasks(actions.filter(t=>t.due===selected))+list.map(eventRow).join(''))||empty('등록된 일정이 없습니다.'),button('추가','new-event'))}</div>`;
}
let market='',filingFilter='',reportUnitCode='USD',reportMove=5,impactMode='';
function filingFilters(sectors,{includeMarket=true,includeCondition=false}={}){
 const select=(id,label,choices,current)=>`<label><select id="${id}" aria-label="${label}">${choices.map(([k,v])=>option(k,v,current)).join('')}</select></label>`;
 const conditions=[['','전체 공시'],['partner','파생상품 상대방 확인'],['cfo','CFO 명시'],['flip','전년 대비 영향 방향 전환'],['USD','USD 3개년'],['EUR','EUR 3개년'],['JPY','JPY 3개년']];
 const input=`<label class="filing-search">${icon('search')}<input id="company-search" type="search" ${includeCondition?'maxlength="60" aria-controls="filing-choices"':''} placeholder="기업, 업종, 은행, 임원, 상품 검색" aria-label="기업 검색" value="${esc(search)}"></label>`;
 return `<div class="filing-filters" role="search" aria-label="공시 검색">
  ${includeCondition?`<div class="filing-finder">
   ${input}
   <button type="button" id="filing-browse" aria-expanded="false" aria-controls="filing-choices">기업 목록 <span>${visible().length}</span></button>
   <div id="filing-choices" class="public-list" role="group" aria-label="업종별 기업" hidden></div>
  </div>`:input}
  <div class="filing-conditions">
   ${includeMarket?select('market','상장 시장',[['','전체 시장'],['코스피','코스피'],['코스닥','코스닥']],market):''}
   ${select('sector','업종 필터',[['','전체 업종'],...sectors.map(s=>[s,s])],sector)}
   ${includeCondition?select('ins-filter','공시 조건',conditions,filingFilter):''}
  </div>
 </div>`;
}
const normalizeQuery=value=>value.toLowerCase().replace(/\s/g,'');
function matchesFirm(c){
 return (!market||market===c.market)&&(!sector||sector===c.sector)&&
  [c.name,c.code,c.sector,c.profile,c.alias,c.market,insights.searchIndex(c.code)].some(v=>v&&normalizeQuery(v).includes(normalizeQuery(search)));
}
const visible=()=>directory.filter(c=>(filingMode!=='favorites'||favorites.has(c.id))&&insights.passes(c.code,filingFilter)&&matchesFirm(c));
const option=(k,v,s)=>`<option value="${esc(k)}" ${k===s?'selected':''}>${esc(v)}</option>`;
const industryGlyph={
 '엔터테인먼트':['ENT','<path d="M9 17V6l11-3v11M9 10l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>'],
 '반도체':['IC','<path d="M8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3m14-8h3m-3 8h3"/><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M10 10h4v4h-4z"/>'],
 '바이오':['BIO','<path d="M5 2c0 12 14 8 14 20M19 2C19 14 5 10 5 22M6 5h12M6 19h12M9 9h6M9 15h6"/>'],
 '화학':['CHE','<path d="M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8"/>'],
 '전력기기':['PWR','<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>'],
 '이차전지':['BAT','<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M10 2h4M9 12h6m-3-3v6"/>'],
 '자동차':['CAR','<path d="M3 11l3-7h12l3 7v7H3zM3 11h18M6 18v2m12-2v2M7 14h1m8 0h1"/>'],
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
let filingMode='overview',semCcy='USD';
function balanceView(code,asset,debt,format){
 const peak=Math.max(asset,debt,1);
 const net=asset===null||debt===null?null:asset-debt;
 const status=net===null?'자료 없음':net>0?'순자산':net<0?'순부채':'자산 / 부채 동일';
 return `<div class="balance-view" aria-live="polite">
 <div class="balance-net"><span>${code}  ${status}</span><strong>${net===null?'—':format(Math.abs(net))}</strong><small>${net===null?'자료 없음':debt>0?'자산 ÷ 부채  '+(100*asset/debt).toFixed(1)+'%':'외화 자산과 부채의 차액' }</small></div>
 <div class="balance-bars">${[['외화 자산',asset],['외화 부채',debt]].map(([label,n])=>`<div class="balance-item"><span>${label}</span><b>${n===null?'—':format(n)}</b><div class="fx-bar" aria-hidden="true">${n===null?'':`<i style="width:${n/peak*100}%"></i>`}</div></div>`).join('')}</div></div>`;
}
function semCase(){
 const [,a,b]=semFx.find(([c])=>c===semCcy);
 const thousandToEok=new Intl.NumberFormat('ko-KR',{maximumFractionDigits:2});
 const unit=n=>n<100000?koNum(n)+'천 원':thousandToEok.format(n/100000)+'억 원';
 const total=semSales.reduce((sum,[,,n])=>sum+n,0);
 const share=n=>(100*n/total).toFixed(1)+'%';
 const [first,second]=semSales.map(([,,n])=>100*n/total);
 const source=(p,l)=>`<a href="${semPdf}#page=${p}" target="_blank" rel="noopener noreferrer">${l}</a>`;
 return `<div class="evidence">

  <div class="evidence-grid">
  <section class="panel"><div class="panel-h"><h2>사업부문별 매출</h2>${source(37,'주석 3')}</div>
   <div class="sales-lead"><div class="sales-ring" aria-hidden="true" style="--first:${first}%;--second:${first+second}%"><span>2025년</span></div>
   <div><small>연결 매출 합계</small><strong>${koNum(total)}백만 원</strong><p>컴포넌트 부문이 전체 매출의 ${share(semSales[0][2])}를 차지합니다.</p></div></div>
   ${semSales.map(([sector,product,n],i)=>`<div class="evidence-row"><span><i class="evidence-dot series-${i}"></i><b>${sector}</b><small>${product}</small></span><strong>${koNum(n)}<small>백만 원 / ${(100*n/total).toFixed(1)}%</small></strong></div>`).join('')}
  </section>
  <section class="panel"><div class="panel-h"><h2>판매 지역 / 경로별 매출</h2>${source(38,'주석 3')}</div>
  <p class="hint">해외 중국 매출 비중이 ${share(semMarkets[0][1])}로 가장 큽니다.</p>
  ${semMarkets.map(([g,n])=>`<div class="evidence-market"><span>${g} <small>${share(n)}</small></span><b>${koNum(n)}백만 원</b><div class="bar"><i style="width:${n/semMarkets[0][1]*100}%"></i></div></div>`).join('')}
  </section></div>
  <section class="panel evidence-fx"><div class="panel-h"><h2>통화별 자산과 부채</h2>${source(75,'주석 26.1.2')}</div><p class="hint">2025-12-31 / 연결 / 원화 기준</p>
  <div class="fx-controls evidence-controls" role="group" aria-label="공시 잔액 통화">${semFx.map(([c])=>`<button type="button" class="btn" data-act="sem-ccy" data-id="${c}" aria-pressed="${c===semCcy}">${c}</button>`).join('')}</div>
  ${balanceView(semCcy,a,b,unit)}
  ${a!=null&&b!=null&&semCcy!=='기타'?`<div class="bridge"><b>${semCcy} 환율 변동 시 원화 가치 변화</b>
  <div class="bridge-foot">${[-5,-1,1,5].map(p=>{
    const change=(a-b)*p/100;
    return `<span>${p>0?'+':'−'} ${Math.abs(p)}% <b>${change>0?'+':change<0?'−':''}${unit(Math.abs(change))}</b></span>`;
  }).join('')}</div><small>결산일 잔액 고정  헤지 및 세금 제외. </small></div>`:''}
  <div class="evidence-table"><h3>외화 자산과 부채 차이 / 천 원</h3><div class="scroll"><table class="table"><thead><tr><th>통화</th><th>외화 자산</th><th>외화 부채</th><th>자산과 부채 차이</th></tr></thead><tbody>${semFx.map(([c,x,y])=>`<tr><th scope="row">${c}</th><td>${koNum(x)}</td><td>${koNum(y)}</td><td>${koNum(y===null?null:x-y)}</td></tr>`).join('')}</tbody></table></div></div>
  </section>
 </div>`;
}
let peerMode='annual',metric='영업이익률',shock=5;
const financialMetrics=['매출액','영업이익','영업이익률','매출 증가율','영업이익 증감','당기순이익','ROE','부채비율','당좌비율'];
const fxMetrics=['순노출액','환노출 비율','환율 영향','USD 자산','USD 부채','순수취액','수취액','지급액'];
const fmtPeer=v=>v==null?'—':v.toLocaleString('ko-KR',{maximumFractionDigits:2});
const percent=(a,b)=>b?100*a/b:null;
function financialRows(){
 return window.KIT_ANNUAL.map(c=>{
  const a=c[2025],b=c[2024];
  return {...c,...a,'매출 증가율':percent(a.매출액-b.매출액,b.매출액),'영업이익 증감':a.영업이익-b.영업이익};
 });
}
function usdRows(){
 return companies.filter(c=>c.scope==='연결'&&c.period==='2026-09-30'&&c.asset!=null&&c.liability!=null).map(c=>{
  const a=Number(c.asset),b=Number(c.liability),net=a-b;
  const [received,paid]=window.KIT_FLOWS.usd(c.id);
  return {...c,'순노출액':net,'환노출 비율':percent(Math.abs(net),a+b),'환율 영향':net*shock/100,
   'USD 자산':a,'USD 부채':b,'수취액':received,'지급액':paid,'순수취액':received==null||paid==null?null:received-paid};
 });
}
function peerUnit(key){
 if(/[률율]$|ROE/.test(key))return '%';
 return peerMode==='annual'?'억 원':'백만 USD';
}
function peerTools(){
 const annual=peerMode!=='usd';
 const sectors=[...new Set((annual?window.KIT_ANNUAL:usdRows()).map(c=>c.sector))];
 return `<div class="peer-tools">
 <div class="peer-switch">${[['annual','상장사 실적'],['impact','환율 영향'],['strategy','환헤지 전략'],['usd','모의 달러 수급']].map(([k,v])=>`<button class="btn" data-act="peer-mode" data-id="${k}" aria-pressed="${k===peerMode}">${v}</button>`).join('')}</div>
 ${filingFilters(sectors,{includeMarket:annual})}</div>`;
}
function peerView(){
 if(peerMode==='impact')return insights.matrix(window.KIT_ANNUAL.filter(matchesFirm),reportUnitCode,reportMove,impactMode);
 if(peerMode==='strategy'){
  const rows=window.KIT_ANNUAL.filter(matchesFirm);
  const focused=sector==='엔터테인먼트'||rows.length&&rows.every(c=>ent.fact(c.code));
  const extra=focused?ent.renderPeers(rows):rows.some(c=>ent.fact(c.code))?'<div class="en-launch"><a href="#filings/compare/strategy/352820">엔터테인먼트 4사 손익과 헤지 비교 ›</a></div>':'';
  return rows.length?extra+fieldwork.peers(rows):empty('검색 조건에 맞는 기업이 없습니다.');
 }
 const annual=peerMode==='annual',keys=annual?financialMetrics:fxMetrics;
 const rows=(annual?financialRows():usdRows()).filter(matchesFirm);
 if(!rows.length)return empty('검색 조건에 맞는 기업이 없습니다.');
 rows.sort((a,b)=>b[metric]-a[metric]);
 const unit=peerUnit(metric);
 const prior=annual&&Object.hasOwn(rows[0][2024],metric);
 const values=rows.flatMap(c=>prior?[c[metric],c[2024][metric]]:[c[metric]]);
 const low=Math.min(0,...values),high=Math.max(0,...values);
 const pos=v=>100*(v-low)/(high-low||1);
 const link=c=>annual?`<a href="https://m.stock.naver.com/domestic/stock/${c.code}/finance" target="_blank" rel="noopener noreferrer">${c.name}</a>`:`<a href="#filings/overview/${c.id}">${c.name}</a>`;
 const mean=rows.reduce((a,c)=>a+c[metric],0)/rows.length;
 const ranking=rows.map(c=>{
  const x=pos(c[metric]),y=pos(prior?c[2024][metric]:0);
  return `<div class="rank-line ${(annual?c.code===clientId:c.id===company)?'selected-peer':''}"><div>${isV3()&&c.code?firmMark(c.code):''}${link(c)}<small>${c.sector}${c.market?' / '+c.market:''}</small></div>
  <div class="peer-track" aria-hidden="true">${isV3()?`<u style="left:${pos(mean)}%"></u>`:''}<i style="left:${pos(0)}%"></i><span style="left:${Math.min(x,y)}%;width:${Math.abs(x-y)}%"></span>
  ${prior?`<em style="left:${y}%"></em>`:''}<b style="left:${x}%"></b></div>
  <div><strong>${fmtPeer(c[metric])}${unit==='%'?'%':''}</strong>${prior?`<small>${fmtPeer(c[2024][metric])}${unit==='%'?'%':''}</small>`:''}</div></div>`;
 });
 const sem=window.KIT_ANNUAL.find(c=>c.code==='009150')[2025];
 const net=(semFx[0][1]-semFx[0][2])/100000,impact=net*shock/100;
 const scenario=`<section class="panel peer-scenario"><div class="panel-h"><h2>달러 환율 변동 영향</h2>
 <select id="peer-shock" aria-label="달러 환율 변동률">${[-10,-5,-1,1,5,10].map(v=>option(v,Math.abs(v)+'% '+(v>0?'상승':'하락'),shock)).join('')}</select></div>
 ${annual?`<p><a href="#filings/overview/sem/USD">삼성전기</a> / 2025년 말 USD 잔액</p>
 <div class="peer-stats">${[['순노출액',fmtPeer(net)+'억 원'],['매출 대비 순노출',fmtPeer(percent(net,sem.매출액))+'%'],['세전 손익 변화',fmtPeer(impact)+'억 원'],['영업이익 대비 변화',fmtPeer(percent(impact,sem.영업이익))+'%']].map(([label,v])=>`<div>${label}<strong>${v}</strong></div>`).join('')}</div>
 <small>USD 자산에서 부채를 뺀 금액에 변동률을 적용했습니다. 영업이익은 규모를 비교하는 기준입니다. <a href="${semPdf}#page=75" target="_blank" rel="noopener">감사보고서 주석 26.1.2</a></small>`:
 `<p>환율 영향은 순노출액에 변동률을 곱한 달러 환산액입니다. 파생상품은 제외했습니다.</p>`}</section>`;
 return `<div class="desk-stack peer-view">
 ${annual?'':scenario}
 <section class="panel"><div class="panel-h"><h2>${metric} 비교</h2><span>${rows.length}개사 / ${unit}</span></div>
 <div class="peer-switch">${keys.map(k=>`<button class="btn" data-act="peer-metric" data-id="${k}" aria-pressed="${metric===k}">${k}</button>`).join('')}</div>
 <p class="peer-caption">${prior?'● 2025년　○ 2024년':annual?'2025년 실적 / 2024년 대비':'2026년 9월 말 연결 기준 / 모의 데이터'} </p>
 ${isV3()?`<div class="average">┊ ${new Set(rows.map(c=>c.sector)).size===1?'업종':'선택 기업'} 평균 ${fmtPeer(mean)}${unit}</div>${ranking.slice(0,5).join('')}${rows.length>5?`<div hidden>${ranking.slice(5).join('')}</div><button class="macro-toggle" type="button" aria-expanded="false"><span>전체 ${rows.length}개사</span><span>접기</span></button>`:''}`:ranking.join('')}
 <small>${annual?'네이버 금융 연간 실적 기준. 기업명을 누르면 재무제표가 열립니다.':'순노출액 = USD 자산 − 부채. 환노출 비율 = 순노출액의 절댓값 ÷ (USD 자산 + 부채) × 100. 수취와 지급은 기간 중 거래액입니다.'}</small></section>
 ${annual&&rows.some(c=>c.code==='009150')?scenario:''}
 <section class="panel"><div class="panel-h"><h2>지표별 상세 비교</h2></div>
 <div class="scroll"><table class="table"><thead><tr><th>기업</th>${keys.map(k=>`<th>${k}<small>${peerUnit(k)}</small></th>`).join('')}</tr></thead>
 <tbody>${rows.map(c=>`<tr><th>${link(c)}</th>${keys.map(k=>`<td class="${metric===k?'chosen':''}">${fmtPeer(c[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section></div>`;
}
const reportYears=[2023,2024,2025];
let reportMetric='매출액';
const reportUnit=k=>['EPS','BPS','주당배당금'].includes(k)?'원':['PBR','PER'].includes(k)?'배':/[률율]$|ROE/.test(k)?'%':'억 원';
const trendKeys=['매출액','영업이익','당기순이익','영업이익률','순이익률','ROE','부채비율','당좌비율'];
function performance(c){
 const k=reportMetric,unit=reportUnit(k);
 const values=reportYears.map(y=>c[y][k]);
 const bottom=Math.min(...values,0),top=Math.max(...values,0);
 const y=v=>108-88*(v-bottom)/(top-bottom||1);
 const points=values.map((v,i)=>[50+i*125,y(v)]);
 const peers=directory.filter(d=>Boolean(d.code)===Boolean(c.code)&&d.sector===c.sector).sort((a,b)=>b[2025][k]-a[2025][k]);
 const low=Math.min(0,...peers.map(d=>d[2025][k]));
 const high=Math.max(0,...peers.map(d=>d[2025][k]));
 const position=value=>100*(value-low)/(high-low||1);
 const rank=peers.findIndex(d=>d.id===c.id)+1;
 const dots=points.map(([x,h],i)=>`<circle cx="${x}" cy="${h}" r="4" fill="white" stroke="var(--blue)" stroke-width="2"/>
 <text x="${x}" y="${h-10}">${fmtPeer(values[i])}</text><text x="${x}" y="138">${reportYears[i]}</text>`).join('');
 return `<section class="panel performance"><div class="panel-h"><h2>연간 실적과 업종 비교</h2>
 <select aria-label="분석 지표" id="report-metric">${trendKeys.map(key=>option(key,key,k)).join('')}</select></div>
 <div class="performance-grid"><div><small>${k} / ${unit}</small>
 <svg viewBox="0 0 350 150" role="img" aria-label="${reportYears.map((yr,i)=>yr+'년 '+fmtPeer(values[i])+unit).join(', ')}">
 <path d="M25 ${y(0)}H325" stroke="#bccad9" stroke-dasharray="4 3"/>
 <polyline points="${points.join(' ')}" stroke="var(--blue)" stroke-width="2.8" fill="none"/>${dots}</svg></div>
 <div><small>${c.sector} / ${peers.length>1?'수록 '+peers.length+'개사 중 '+rank+'위':'비교 대상 없음'}</small>
 ${peers.map(d=>`<div class="sector-rank ${d.id===c.id?'mine':''}"><span>${d.name}</span><b>${fmtPeer(d[2025][k])}${unit}</b><i style="--zero:${position(0)}%"><i style="margin-left:${position(Math.min(0,d[2025][k]))}%;width:${Math.abs(position(d[2025][k])-position(0))}%"></i></i></div>`).join('')}</div></div></section>`;
}
function profileCharts(c){
 const ratio=c[2025].부채비율;
 const debt=100*ratio/(100+ratio);
 const pct=v=>v.toFixed(1)+'%';
 const margins=reportYears.map(y=>[y+'년',c[y].영업이익률]);
 function bars(rows,unit){
  const min=Math.min(0,...rows.map(r=>r[1])),max=Math.max(0,...rows.map(r=>r[1]));
  const scale=100/(max-min||1);
  return rows.map(([name,v])=>`<div class="mix-line"><span>${name}</span><b>${fmtPeer(v)}${unit}</b>
   <div aria-hidden="true"><i style="left:${(Math.min(v,0)-min)*scale}%;width:${Math.abs(v)*scale}%;background:${v<0?'#ba6171':'#38a7bd'}"></i><em style="left:${-min*scale}%"></em></div></div>`).join('');
 }
 const financial=`<div class="evidence-grid profile-mix">
 <section class="panel"><h2>자본과 부채 구성</h2><div class="sales-lead">
 <div aria-hidden="true" class="sales-ring" style="background:conic-gradient(#38a7bd ${100-debt}%,#657bc2 0)"><span>2025년</span></div>
 <div><small>총자산 기준</small><strong>자본 ${pct(100-debt)}</strong>부채 ${pct(debt)}</div></div></section>
 <section class="panel"><h2>영업이익률</h2>${bars(margins,'%')}</section></div>`;
 const sales=window.KIT_SALES[c.code];
 if(!sales)return financial;
 const exchange=c.market==='코스닥'?'kosdaq':'krx';
 const panels=sales.map((data,i)=>{
  const rows=Object.entries(data).sort((a,b)=>b[1]-a[1]);
  if(!rows.length)return '';
  const total=rows.reduce((s,r)=>s+r[1],0);
  const title=i?(c.code==='267260'?'지역과 제품별 매출':'지역별 매출'):'사업부문별 매출';
  const basis=Math.abs(total-c[2025].매출액)>2?'항목 합계 '+fmtPeer(total)+'억 원 / ':'';
  return `<section class="panel"><div class="panel-h"><h2>${title}</h2><a href="https://stockanalysis.com/quote/${exchange}/${c.code}/financials/metrics/" target="_blank" rel="noopener noreferrer">Stock Analysis</a></div>
  <small>${basis}2025년 / 억 원</small>${bars(rows,'')}</section>`;
 }).filter(Boolean);
 return financial+`<div class="profile-mix ${panels.length===2?'evidence-grid':''}">${panels.join('')}</div>`;
}
function fxReport(c){
 if(c.code){
  if(filingFilter==='flip'&&!insights.flipped(c.code,reportUnitCode))reportUnitCode=insights.units(c.code).find(k=>insights.flipped(c.code,k))||reportUnitCode;
  return insights.overview(c.code,reportUnitCode,reportMove);
 }
 const asset=c.asset==null?null:Number(c.asset);
 const debt=c.liability==null?null:Number(c.liability);
 const net=asset==null||debt==null?null:asset-debt;
 const ratio=net==null?null:percent(Math.abs(net),asset+debt);
 const unit='백만 USD';
 const basis=net==null?'민감도 기준 / 달러 자산이 부채보다 100만 USD 많을 때':c.period+' '+c.scope+' / '+unit;
 const balance=net==null?'':`<div class="firm-kpi">${[['달러 자산',asset],['달러 부채',debt],['순노출액',net],['환노출 비율',ratio]].map(([label,v])=>`<div>${label}<strong>${fmtPeer(v)}${label==='환노출 비율'&&v!=null?'%':''}</strong></div>`).join('')}</div>`;
 const impact=[-5,-1,1,5].map(n=>{
  const v=(net??1)*n/100;
  return `<div class="${v>0?'positive':v<0?'negative':''}">${Math.abs(n)}% ${n>0?'상승':'하락'}<strong>${v>0?'+':''}${v.toLocaleString('ko-KR',{maximumFractionDigits:4})}</strong>백만 USD 환산</div>`;
 }).join('');
 return panel(net==null?'환율 변동 영향 / 가정':'달러 환노출',`<small>${basis}</small>${balance}
 <div class="fx-impact">${net==null?'':'<h3>환율 변동 영향</h3>'}<div class="firm-kpi">${impact}</div>
 <small>${net==null?'기업별 잔액 미수록 / ':''}잔액 고정 / 헤지와 세금 제외</small></div>`);
}
function annualReport(c){
 const keys=[...trendKeys,'유보율','EPS','BPS','PER','PBR','주당배당금'];
 const metrics=keys.filter(k=>reportYears.some(y=>c[y][k]!=null)).map(k=>{
  const unit=reportUnit(k),delta=c[2025][k]==null||c[2024][k]==null?null:c[2025][k]-c[2024][k];
  return `<tr><th scope="row">${k}</th>${reportYears.map(y=>`<td>${c[y][k]==null?'—':fmtPeer(c[y][k])+unit}</td>`).join('')}<td>${delta==null?'—':(delta>0?'+':'')+fmtPeer(delta)+(unit==='%'?'%p':unit)}</td></tr>`;
 }).join('');
 return panel('연간 재무지표',`<div class="scroll"><table class="table"><thead><tr><th>지표</th>${reportYears.map(y=>`<th>${y}년</th>`).join('')}<th>전년 대비</th></tr></thead><tbody>${metrics}</tbody></table></div>`);
}
function dartReport(c){
 const d=window.KIT_DART?.[c.code];
 if(!d)return c.code?panel('외환 거래 및 위험관리','공시 자료 미확인'):'';
 const source=(path,label)=>`<a href="https://dart.fss.or.kr/${esc(path)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
 const fact=(label,content,ref,style="")=>{
  const rows=Array.isArray(content)?content.map(([name,detail])=>
   `<div class="dart-pair"><b>${esc(name)}</b>${detail?`<span>${esc(detail)}</span>`:''}</div>`).join(''):esc(content);
  return `<div><dt>${label}</dt><dd class="${style}">${rows||'<small>미확인</small>'}</dd>${rows?'<dd>'+source(d.links[ref],'<span class="dart-ref">'+label+' </span>원문 ↗')+'</dd>':''}</div>`;
 };
 const trends=d.series.map(({title,unit,points,rates})=>{
  const values=points.map(p=>p.value);
  const low=Math.min(0,...values), high=Math.max(0,...values);
  const range=high-low||1, zero=-low/range*100;
  return `<div class="dart-series"><h3>${esc(title)}<small>단위: ${esc(unit)}</small></h3><div style="--zero:${zero}%">${points.map(({value,url},i)=>{
   const rate=rates?` (+${rates[i]}%)`:'';
   const bar=`<span class="dart-track" aria-hidden="true"><i class="${value<0?'minus':''}" style="left:${(Math.min(0,value)-low)/range*100}%;width:${Math.abs(value)/range*100}%"></i></span>`;
   return source(url,`<span>${2023+i}${rate}</span>${bar}<b>${value.toLocaleString('ko-KR',{maximumFractionDigits:2})}</b><small>↗</small>`);
  }).join('')}</div></div>`;
 }).join('');
 return `<section class="panel dart-report">
  <div class="panel-h"><h2>계약과 손익 공시</h2>${source('dsaf001/main.do?rcpNo='+d.doc,'2025 사업보고서 ↗')}</div>
  <small>2025년 말 기준입니다. 임원과 계약은 보고 이후 변경될 수 있습니다.</small>
  <dl>
  ${fact('계약 조건',d.deal.map(item=>{
   const pair=item.match(/^(계약액|약정환율|만기|가중평균|평균 만기|위험회피 종료|통화스왑 종료) (.+)$/);
   return pair?pair.slice(1):[item];
   }),'r','dart-deal')}${d.result?fact('파생상품 손익',d.result,'r'):''}
  ${d.career?fact('주요 경력',d.career,'p'):''}</dl>
  <small>일반 금융 약정과 파생상품 계약은 별개입니다. ‘미확인’은 공시에서 확인하지 못한 항목입니다.</small>
  <div class="fw-links"><a href="${fieldwork.sectorLink(c.code)}">동종 업계 사례 ›</a><a href="#clients/${c.code}/hedge">3개년 가상 헤지 비교 ›</a><a href="#clients/${c.code}/meeting">미팅 준비 ›</a></div>
  ${trends}
  <small>연도별 수치를 누르면 해당 공시가 열립니다. ${c.code==='005930'?'통화선도 손익에는 헤지 대상의 손익이 포함되지 않습니다.':c.code==='068270'?'민감도 가정은 2023년 4%, 이후 8%입니다. 총액결제는 2023년 선도, 이후 선도와 옵션을 포함합니다.':d.series.some(s=>s.title.includes('손익'))?'손익 영향은 공시 가정에 따른 민감도입니다.':d.series[0].title.includes('자산 −')?'결산일 달러 자산에서 부채를 차감한 값입니다.':''}</small>
 </section>`;
}
function publicDetail(c){
 if(c.code==='352820'){
  const unit=insights.units(c.code).includes(reportUnitCode)?reportUnitCode:'USD';
  return KitDisclosures.profile(unit,reportMove,[
   ['annual','연간 실적',performance(c)+KIT_FLOWS.operating(c)+profileCharts(c)+annualReport(c)],
   ['flows','외화 수급',KIT_FLOWS.render(c)]
  ]);
 }
 const logo=c.code?`<img width="46" height="46" src="assets/logos/${c.code}.png" alt="">`:'';
 const cards=trendKeys.slice(0,4).map(k=>{
  const delta=c[2025][k]-c[2024][k],unit=reportUnit(k);
  return `<div>${k}<strong>${fmtPeer(c[2025][k])}<small>${unit}</small></strong><small>전년 대비 ${delta>0?'+':''}${fmtPeer(delta)}${unit==='%'?'%p':unit}</small>${isV3()?spark(c,k):''}</div>`;
 }).join('');
 const source=c.code?`<a class="company-link" target="_blank" rel="noopener" href="https://m.stock.naver.com/domestic/stock/${c.code}/finance">네이버 금융 재무제표</a>`:'모의 자료';
 const summary=`<section class="panel firm-summary"><header>${logo}<div><h2>${c.code?`<a class="firm-return" href="#clients/${c.code}" aria-label="${esc(c.name)} 기업 정보" aria-haspopup="dialog">${esc(c.name)} <span aria-hidden="true">›</span></a>`:esc(c.name)}</h2><small>${c.sector} / ${c.profile}</small></div><small>2025년 결산 / ${source}</small></header>${KitDisclosures.stamp(c.code)}<div class="firm-kpi">${cards}</div></section>`;
 const flows=window.KIT_FLOWS;
 const detail=flows.render(c)+(c.id==='c5'?flows.scenario(c):'')+(c.id==='sem'?semCase():'');
 if(isV3()){
  const parts=[['기업 개요',summary],['분기 공시',ent.fact(c.code)?ent.profile(c.code,1,'filing'):''],['환율 영향',fxReport(c)],['계약과 손익',dartReport(c)],['재무 실적',performance(c)+flows.operating(c)+profileCharts(c)+annualReport(c)],['외화 수급',detail]].filter(x=>x[1]);
  return '<nav class="report-tabs ds-tabs" aria-label="공시 항목">'+parts.map(([label],i)=>`<button type="button" data-report="${i}" aria-current="${i===0}">${label}</button>`).join('')+'</nav>'+parts.map(([,body],i)=>`<div class="report-part" id="report-${i}">${body}</div>`).join('');
 }
 return summary+performance(c)+flows.operating(c)+profileCharts(c)+annualReport(c)+dartReport(c)+fxReport(c)+detail;
}
document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-report]');
 if(tab)$('#report-'+tab.dataset.report)?.scrollIntoView({block:'start'});
});
function publicRow(c){
 const saved=favorites.has(c.id);
 return `<div class="public-row">
 <button type="button" class="row row-click disc-company ${c.id===company?'active':''}" aria-pressed="${c.id===company}" data-act="company" data-id="${c.id}"><span><b>${c.name}</b><small>${c.profile}</small></span></button>
 <button class="star-firm" data-act="favorite" data-id="${c.id}" aria-label="${c.name} 관심 기업" aria-pressed="${saved}" title="관심 기업 ${saved?'해제':'등록'}">${saved?'★':'☆'}</button></div>`;
}
function filingBody(all){
 if(filingMode==='favorites'&&!favorites.size&&isV3())return panel('관심 기업 추가',`<div class="quick-watch">${directory.filter(c=>c.code).slice(0,6).map(publicRow).join('')}</div><a class="company-link" href="#filings">전체 기업에서 선택</a>`);
 if(filingMode==='favorites'&&!favorites.size)return panel('관심 기업 공시','<a class="company-link" href="#filings">기업 공시에서 별표로 관심 기업을 추가하세요.</a>');
 if(!all.length)return empty('조건에 맞는 기업이 없습니다. 검색어 또는 공시 조건을 변경해 주세요.');
 const chosen=all.find(c=>c.id===company)||all[0];
 company=chosen.id;
 const favoritesView=isV3()&&filingMode==='favorites'?`<div class="watch">${all.map(c=>`<button data-act="company" data-id="${c.id}" aria-pressed="${c.id===chosen.id}"><b>${c.name}</b>매출 ${fmtPeer(c[2025].매출액)}억 원<br>영업이익률 ${fmtPeer(c[2025].영업이익률)}%${spark(c,'매출액')}</button>`).join('')}</div>`:'';
 return `${favoritesView}<div class="filing-main">${publicDetail(chosen)}</div>`;
}
function filings(){
 if(comparison)return '<div class="page-head"><h1>업종별 기업 비교</h1></div>'+peerTools()+'<div id="demo-filings">'+peerView()+'</div>';
 return `<div id="filing-body">
  <div class="page-head"><h1>${filingTabs[filingMode]}</h1>${filingFilters(industries,{includeCondition:true})}</div>
  <div id="demo-filings">${filingBody(visible())}</div></div>`;
}
// Keep the directory out of the report's layout, even on long disclosures.
function filingChoices(open,all){
 const list=$('#filing-choices');
 const browse=$('#filing-browse');
 browse.setAttribute('aria-expanded',String(open));
 list.hidden=!open;
 if(!open)return;
 all??=visible();
 list.innerHTML=[...new Set(all.map(c=>c.sector))].map(g=>{
  const rows=all.filter(c=>c.sector===g);
  return `<div class="group-title"><strong>${industryMark(g)}${g}</strong><small>${rows.length}개</small></div>${rows.map(publicRow).join('')}`;
 }).join('')||empty(filingMode==='favorites'&&!favorites.size?'등록된 관심 기업이 없습니다.':'조건에 맞는 기업이 없습니다.');
 const current=list.querySelector('.disc-company.active');
 let group=current?.parentElement;
 while(group&&!group.matches('.group-title'))group=group.previousElementSibling;
 list.scrollTop=group?Math.max(group.offsetTop,current.offsetTop+current.offsetHeight-list.clientHeight):0;
}
function refreshFilings(showMatches){
 if(comparison){$('#demo-filings').innerHTML=peerView();return}
 const all=visible();
 $('#demo-filings').innerHTML=filingBody(all);
 $('#filing-browse span').textContent=all.length;
 filingChoices(showMatches&&all.length>0,all);
 if(all.length)history.replaceState(null,'','#filings/'+filingMode+'/'+company+'/'+reportUnitCode+'/'+reportMove);
 else if(filingMode==='favorites'&&!favorites.size)history.replaceState(null,'','#filings/favorites');
}
function dismissDirectory(e){
 if(!e.target.closest('.filing-finder')&&$('#filing-choices:not([hidden])'))filingChoices(false);
}
document.addEventListener('pointerdown',dismissDirectory);
document.addEventListener('focusin',dismissDirectory);
document.addEventListener('keydown',e=>{
 if(e.isComposing||!e.target.closest('#filing-body .filing-filters'))return;
 const list=$('#filing-choices');
 if(e.key==='Escape'&&!list.hidden){
  e.preventDefault();
  filingChoices(false);
  if(list.contains(e.target))$('#filing-browse').focus({preventScroll:true});
 }else if(!e.target.closest('.filing-finder'))return;
 else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();
  if(list.hidden)filingChoices(true);
  const items=[...list.querySelectorAll('.disc-company')];
  const i=items.indexOf(e.target);
  const next=i<0?list.querySelector('.active')||items[0]:items[i+(e.key==='ArrowDown'?1:-1)];
  (next||e.target).focus();
 }else if(e.key==='Enter'&&e.target.id==='company-search'&&!list.hidden){
  (list.querySelector('.disc-company.active')||list.querySelector('.disc-company'))?.click();
 }
});
state.hedges??={};
state.calcs??={};
state.briefs??={};
state.pipeline??={};
state.interests??={};
if(demo){
 window.extendSales(state,today,dt);
 window.seedPlans(state,today,dt);
}
const priorities={size:'월 결제 차액',ratio:'헤지 여지',contact:'연락 시급성',market:'시장 이슈',stage:'영업 단계'};
state.priorityWeights??={size:2,ratio:1,contact:2,market:1,stage:3};
const stages=['발굴','상품 소개','조건 비교','내부 검토','거래 준비','거래 진행','보류'];
const reviewFields={process:'거래 검토 절차',issues:'추가 검토 사항',materials:'준비 자료'};
// One current commercial plan per company. The date and task status are shared
// by the dashboard, account, calendar and meeting sheet.
let teamFilter='active',teamOwner='';
function salesperson(id){
 return state.pipeline[id]?.owner??state.desks[id]?.owners?.[0]?.staff??
  state.events.find(e=>e.kitSample&&e.company===id&&e.sampleOwner)?.sampleOwner??'';
}
function planRows(){
 const upcoming=eventOrder().filter(e=>!e.done&&e.date>=today&&['미팅','전화','자료 전달'].includes(e.kind));
 return clients.map(c=>{
  const p=state.pipeline[c.id]||{},stage=Number(p.stage||0),owner=salesperson(c.id);
  const tasks=tasksFor(c.id).filter(t=>!t.done);
  const task=tasks.filter(t=>t.logId||t.planned).sort(byDeadline)[0];
  const event=upcoming.find(e=>e.company===c.id);
  const first=event&&(!task?.due||event.date<task.due)?event:task;
  const next=first?.title||(!p.action?.done&&p.next)||tasks[0]?.title||'다음 행동 정하기';
  const due=first?.due||first?.date||'';
  const tracked=p.stage!=null||!!(p.next||p.reason||event||tasks.length);
  return {c,p,stage,owner,next,due,tracked,late:!!due&&due<=today,missing:tracked&&!due};
 }).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||b.stage-a.stage||a.c.name.localeCompare(b.c.name,'ko'));
}
function teamBoard(){
 const rows=planRows();
 const owners=[...new Set(rows.map(r=>r.owner).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
 if(teamOwner!=='-'&&!owners.includes(teamOwner))teamOwner='';
 const selected=rows.filter(r=>!teamOwner||(r.owner||'-')===teamOwner);
 const buckets=[
  ['active','진행 중',r=>r.tracked&&r.stage<5],
  ['today','오늘까지',r=>r.late],
  ['gap','기한 미정',r=>r.missing&&r.stage!==6],
  ['live','거래 진행',r=>r.stage===5],
  ['wait','보류',r=>r.stage===6],
  ['all','전체',()=>true]
 ];
 const filtered=selected.filter(buckets.find(b=>b[0]===teamFilter)[2]);
 const focus=demoClient();
 const cards=firstMatch(filtered,r=>r.c.id===focus).map(({c,p,owner,due,next,stage,late})=>`<div class="team-line">
  <a class="company-link" href="#clients/${c.id}">${firmMark(c.id)}${esc(c.name)}</a>
  <span>${stages[p.stage]||'미확인'}</span>
  <span>${esc(owner||'미지정')}</span>
  <a class="plan-focus" href="#clients/${c.id}/strategy">${esc(next)}</a>
  ${due?`<a class="plan-date ${late?'urgent':''}" href="#calendar/${due}">${due===today?'오늘':md(due)}${due<today?' 경과':''}</a>`:'<small>미정</small>'}
  ${button('계획','plan','',c.id)}
 </div>`);
 return `<section class="panel team-board"><div class="ins-title"><h2>영업 진행 현황</h2><select id="team-owner" aria-label="영업 담당자">
 ${option('','전체 영업 담당',teamOwner)}${owners.map(o=>option(o,o,teamOwner)).join('')}${option('-','담당 미지정',teamOwner)}</select></div>
 ${demo?`<nav class="en-launch" aria-label="엔터테인먼트 기업 바로가기"><small>시연 기업</small>${['352820','122870'].map(c=>`<a href="#clients/${c}">${firmMark(c)}${name(c)}</a>`).join('')}<a href="#filings/compare/strategy/352820">엔터 4사 비교 ›</a></nav>`:''}
 <div class="team-slices">${buckets.map(([key,label,filter])=>`<button type="button" data-act="team-slice" data-id="${key}" aria-pressed="${key===teamFilter}">${label} <b>${selected.filter(filter).length}</b></button>`).join('')}</div>
 <div class="team-line team-col"><span>기업</span><span>영업 단계</span><span>영업 담당</span><span>다음 행동</span><span>기한</span><span></span></div>
 ${limitedRows(cards,'해당 조건에 맞는 기업이 없습니다.',focus?3:4,'개사')}</section>`;
}
function planSummary(id,history=false){
 const p=state.pipeline[id]||{},entries=p.history||[];
 const task=tasksFor(id).filter(t=>(t.logId||t.planned)&&!t.done).sort(byDeadline)[0]||p.action;
 const next=task?.title||p.next;
 return `<div class="plan-summary"><div><strong>${esc(stages[p.stage]||'미확인')}</strong><small>${esc(salesperson(id)||'담당 미지정')}</small>
 ${button('영업 계획','plan','',id)}</div>
 ${p.reason?`<p>${esc(p.reason)}</p>`:''}
 ${(p.refs||[]).filter(r=>/^#(filings|signals)\//.test(r.href)).map(r=>`<a class="plan-ref" href="${esc(r.href)}">${r.href.startsWith('#filings')?'공시':'자료'} 확인 / ${esc(r.title)} ›</a>`).join('')}
 ${next?`<p><b>${task?.done?'완료':'다음 행동'}</b>　${esc(next)} ${task?.due?`<a href="#calendar/${task.due}">${task.due} ›</a>`:''}</p>`:''}
 ${history&&entries.length?`<details><summary>계획 변경 이력 ${entries.length}건</summary>${entries.map(h=>`<div><small>${esc(h.date)} / ${esc(h.owner||'담당 미지정')} / ${stages[h.stage]}</small><p>${esc(h.next||h.reason||'단계 변경')} ${esc(h.due)} ${h.done?'완료':''}</p>${h.next&&h.reason?`<small>${esc(h.reason)}</small>`:''}</div>`).join('')}</details>`:''}</div>`;
}
function updatePlan(id,patch){
 const p=state.pipeline[id]||{};
 const {action,stage,owner,next,reason}=p;
 if(Object.keys(patch).every(k=>JSON.stringify(p[k])===JSON.stringify(patch[k])))return;
 const old=next||reason||stage!=null||owner;
 const history=old?[{date:p.updated||'기존 계획',owner:owner??salesperson(id),next,reason,stage:stage||0,due:action?.due,done:action?.done},...(p.history||[])]:[];
 state.pipeline[id]={...p,...patch,history,updated:today};
}
function planEditor(id,context){
 if(!firm(id))return;
 if(!modal.open)lastFocus=document.activeElement;
 const p=state.pipeline[id]||{};
 const owners=[...new Set([...clients.map(c=>salesperson(c.id)),...state.events.flatMap(teammates)].filter(Boolean))];
 const hint=context?.title||'';
 const refs=[...(p.refs||[])];
 const related=tasksFor(id).filter(t=>!t.done&&t.logId);
 modal.innerHTML=`<form id="plan-editor">
  <div class="panel-h"><h2 id="dialog-title">${esc(name(id))} 영업 계획</h2>${button('닫기','close')}</div>
  <div class="plan-pair"><label>영업 단계<select name="stage">${stages.map((v,i)=>option(i,v,p.stage||0)).join('')}</select></label>
  <label>영업 담당자<input name="owner" list="plan-owners" maxlength="60" value="${esc(salesperson(id))}" placeholder="담당자 이름"></label>
  <datalist id="plan-owners">${owners.map(o=>option(o,o)).join('')}</datalist></div>
  <label>연락 근거<textarea name="reason" rows="3" maxlength="600" placeholder="시장 변화, 고객 요청, 다시 연락할 조건">${esc(p.reason||hint)}</textarea></label>
  ${hint&&p.reason?`<button type="button" class="btn" data-basis>선택한 자료 근거 추가</button>`:''}
  ${related.length?`<small>일지에 등록한 후속 조치　${esc(related.map(t=>t.title).join(', '))}</small>`:''}
  <label>다음 행동<input name="next" maxlength="180" value="${esc(p.next)}" placeholder="예시) 7일과 14일 만기 연장 견적 전달"></label>
  <div class="plan-pair"><label>처리 기한<input name="due" type="date" min="2000-01-01" max="2100-12-31" value="${esc(p.action?.due)}"></label>
  <label class="plan-done"><input type="checkbox" name="done" ${p.action?.done?'checked':''}> 처리 완료</label></div>
  <small role="status">다음 행동은 해야 할 일에 추가됩니다. 기한을 정하면 캘린더에도 표시됩니다.</small>
  <div class="actions"><a href="#clients/${id}/strategy" data-act="close">영업 전략 ›</a><button class="btn primary">계획 저장</button><button class="btn" value="schedule">저장 후 일정 등록</button></div>
 </form>`;
 const form=$('#plan-editor'),{next,reason,done,due}=form.elements;
 next.oninput=()=>{if(next.value!==p.next)done.checked=false};
 form.querySelector('[data-basis]')?.addEventListener('click',()=>{
  if(!reason.value.includes(hint))reason.value=[reason.value,hint].filter(Boolean).join('\n');
  form.querySelector('[data-basis]').hidden=true;
  reason.scrollTop=reason.scrollHeight;
 });
 form.onsubmit=e=>{
  e.preventDefault();
  const msg=form.querySelector('[role=status]');
  const title=next.value.trim();
  if(!title&&(due.value||done.checked)){msg.textContent='기한이나 완료 상태를 지정하려면 다음 행동을 입력하세요.';next.focus();return}
  if(reason.value.length>600){msg.textContent='연락 근거를 600자 이내로 줄여 주세요.';return}
  const action=title?{planned:true,id:'action-'+id,title,due:due.value,done:done.checked}:null;
  const links=refs.filter(r=>reason.value.includes(r.title));
  if(hint&&reason.value.includes(hint)&&!links.some(r=>r.href===context.href))links.push({title:hint.split('\n')[0],href:context.href});
  updatePlan(id,{refs:links,next:title,stage:Number(form.elements.stage.value),owner:form.elements.owner.value.trim(),reason:reason.value.trim(),action});
  if(!save()){state.pipeline[id]=p;msg.textContent='저장 실패. 브라우저 저장 공간을 확인하세요.';return}
  modal.close();
  if(active!=='filings'&&active!=='signals')render();
  toast('영업 계획을 저장했습니다.');
  if(e.submitter?.value==='schedule')edit('event',null,null,false,{company:id,title:title.slice(0,80),date:due.value||today});
 };
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function dueTasks(){
 return clients.flatMap(c=>tasksFor(c.id).filter(t=>t.due).map(t=>({...t,company:c.id})));
}
function calendarTasks(list){
 return list.map(t=>`<div class="calendar-task"><small>${t.planned?'영업 계획':'후속 조치'} / ${t.done?'완료':'예정'}</small>
 <a href="#clients/${t.company}/activity"><b>${esc(name(t.company))}</b> ${esc(t.title)}</a>
 ${t.planned?button('계획','plan','',t.company):button('일지','edit-log','',t.logId)}
 ${t.done?'':`<button type="button" class="btn" data-act="finish-task" data-company="${t.company}" data-id="${esc(t.id)}">완료</button>`}</div>`).join('');
}

function review(c){
 const plan=state.pipeline[c.id]||{};
 return `<dl class="review-list">${Object.entries(reviewFields).map(([key,label])=>`<dt>${label}</dt><dd>${esc(plan[key]||'—')}</dd>`).join('')}</dl>`;
}
function context(c){
 const ctx={c,clients,state,eventOrder,prepTarget,planSummary,completionButton,button,contactHistory,previousMeetingLog,meetingPeople,today,esc,save,render,toast,ranked,filingId:directory.find(d=>d.code===c.id)?.id};
 const h=state.hedges[c.id]||{};
 const plays=[];
 if(h.margin!=='충분')plays.push(h.margin?'증거금 부담을 먼저 점검하고 자금 한도를 확인하세요.':'증거금으로 쓸 수 있는 자금과 추가 납입 한도를 확인하세요.');
 if(h.variability==='높음')plays.push('결제일 변동이 잦습니다. 만기 변경 비용과 선물 청산 비용을 비교하세요.');
 if(h.method?.includes('선물환'))plays.push('선물환 제시 가격과 통화선물의 수수료, 증거금 조달비를 같은 기간으로 비교하세요.');
 if(Number(h.ratio)>=90)plays.push('기존 헤지 비중이 높습니다. 중복 거래를 막기 위해 계약 만기와 잔액부터 확인하세요.');
 if(h.inflow!=null&&h.outflow!=null&&Math.min(h.inflow,h.outflow)>0)plays.push('수취일과 지급일을 대조해 같은 통화로 바로 결제할 수 있는 금액을 확인하세요.');
 if(!h.currency||!h.confirmed)plays.push('주요 결제 통화와 최근 한 달간 실제 입출금액부터 확인하세요.');
 if(!plays.length)plays.push('예정된 결제일과 기존 헤지 만기를 대조하세요.');
 const custom=state.pipeline[c.id]?.strategy;
 return {...ctx,defaultPlays:plays,plays:custom?custom.split(/\n+/):plays};
}
function opportunity(c){
 const h=state.hedges[c.id]||{},p=state.pipeline[c.id]||{};
 const known=x=>x!==''&&x!=null;
 const rate=rates[h.currency]?.at(-1)/(h.currency==='JPY'?100:1);
 const amount=rate&&known(h.inflow)&&known(h.outflow)?Math.abs(h.inflow-h.outflow)*rate:null;
 const last=contactHistory(c.id).find(r=>r.date<=today);
 const age=last?Math.round((Date.parse(today)-Date.parse(last.date))/86400000):0;
 const pending=eventOrder().filter(e=>e.company===c.id&&!e.done&&!topics.includes(e.kind));
 const urgent=pending.find(e=>e.date<=dt(today,3));
 const tasks=tasksFor(c.id).filter(t=>!t.done);
 const due=tasks.filter(t=>t.due&&t.due<=today).sort((a,b)=>a.due.localeCompare(b.due))[0];
 const contact=due?[10,taskDue(due.due)+' '+due.title]:urgent?[10,urgent.date<today?'기한 경과 '+urgent.title:md(urgent.date)+' '+urgent.title]:
  tasks.length?[8,'할 일 '+tasks.length+'건 / '+tasks[0].title]:
  [Math.min(7,age/7),last?'마지막 교류 '+age+'일 전':'접촉 기록 없음'];
 const signal=ranked(c.id).find(r=>r.kind==='지표'&&!ended(r)&&r.points>0&&r.date>=today&&r.date<=dt(today,30));
 const scores={
  size:[Math.min(10,(amount||0)/1e9),amount===null?'월 결제액 미확인':'월 차액 '+(amount/1e8).toFixed(1)+'억원'],
  ratio:[known(h.ratio)?(100-h.ratio)/10:0,known(h.ratio)?'헤지 비율 '+h.ratio+'%':'헤지 비율 미확인'],
  contact,
  market:[signal?.points||0,signal?md(signal.date)+' '+signal.title:'30일 내 연관 지표 없음'],
  stage:[[0,2,4,6,8,10,0][p.stage||0],stages[p.stage]||'미확인'],

 };
 const w=state.priorityWeights,keys=Object.keys(scores).filter(k=>w[k]>0);
 const total=keys.reduce((n,k)=>n+w[k],0);
 const score=total?keys.reduce((n,k)=>n+scores[k][0]*w[k],0)/total:null;
 const reasons=keys.filter(k=>scores[k][0]>0).sort((a,b)=>scores[b][0]*w[b]-scores[a][0]*w[a]).map(k=>scores[k][1]);
 return {c,score,scores,reasons};
}
const priorityLimit=5;
const prospects=()=>clients.filter(c=>![5,6].includes(Number(state.pipeline[c.id]?.stage)));
function priorityList(){
 return prospects().map(opportunity).sort((a,b)=>b.score-a.score).map(({c,score,reasons},index)=>`
 <a class="${index>=priorityLimit?'extra-rank':''}" href="#clients/${c.id}/strategy"><strong>${esc(c.name)}</strong><span>${esc(reasons.slice(0,2).join(' / ')||'영업 정보 확인 필요')}</span>
 <b>${score===null?'—':score.toFixed(1)}</b></a>`).join('');
}
document.addEventListener('click',e=>{
 const toggle=e.target.closest('.macro-toggle');
 if(!toggle)return;
 const extra=toggle.previousElementSibling;
 extra.hidden=!extra.hidden;
 toggle.setAttribute('aria-expanded',String(!extra.hidden));
 if(extra.hidden)toggle.scrollIntoView({block:'nearest'});
 else extra.querySelector('a')?.focus({preventScroll:true});
});

document.addEventListener('click',e=>{
 const toggle=e.target.closest('.priority-more');
 if(!toggle)return;
 const expanded=toggle.getAttribute('aria-expanded')==='true';
 const list=$('#priority-list');
 list.classList.toggle('expanded',!expanded);
 toggle.setAttribute('aria-expanded',String(!expanded));
 toggle.textContent=expanded?'더 보기 ('+(prospects().length-priorityLimit)+'개사)':'접기';
 if(expanded)list.closest('.radar').scrollIntoView({block:'start'});
});
function radar(){
 return `<section class="panel radar"><div class="panel-h"><h2>영업 우선순위</h2><small>거래 진행 및 보류 제외 / 10점 기준</small></div>
 <details><summary>평가 기준 조정</summary><div class="weights">${Object.entries(priorities).map(([k,label])=>`<label>${label}<output>${state.priorityWeights[k]}</output><input type="range" min="0" max="3" name="${k}" value="${state.priorityWeights[k]}"></label>`).join('')}</div>
 <p class="hint">월 결제 차액 10억원당 1점, 미헤지 10%당 1점입니다. 연락 시급성은 기한 경과 또는 3일 이내 일정 10점, 남은 할 일 8점, 그 외 마지막 교류 후 7일당 1점(최대 7점)입니다. 향후 30일 지표의 최고 적합도와 영업 단계를 더해 가중평균을 냅니다. 각 항목은 최대 10점이며 미확인은 0점입니다.</p></details>
 <div id="priority-list">${priorityList()||'<p class="empty">현재 진행할 영업 후보가 없습니다.</p>'}</div>
 ${prospects().length>priorityLimit?`<button type="button" class="btn priority-more" aria-controls="priority-list" aria-expanded="false">더 보기 (${prospects().length-priorityLimit}개사)</button>`:''}</section>`;
}
function strategy(ctx){
 const {c,plays}=ctx,p=state.pipeline[c.id]||{},r=opportunity(c);
 const comparison=window.KitStrategyPeers.view(c.id),plan=planSummary(c.id,true);
 return `<div class="desk-stack">${ent.fact(c.id)?comparison+plan:plan+comparison}<div class="account-columns">
 <section class="panel play" ><div class="panel-h"><h2>영업 전략</h2></div>
 ${isV3()?`<div class="play-read"><p>${esc(plays.join('\n'))}</p>${review(c)}</div><details class="play-edit"><summary>영업 전략 수정</summary>`:''}
 <label class="field strategy-text">영업 방향<textarea name="strategy" form="pipeline" rows="6" maxlength="3000">${esc(plays.join('\n'))}</textarea></label>
 ${Object.entries(reviewFields).map(([key,label])=>`<label class="field strategy-text">${label}<input name="${key}" form="pipeline" maxlength="240" value="${esc(p[key]||'')}"></label>`).join('')}
 ${button('추천 내용 불러오기','reset-strategy')}
 <form id="pipeline"><button class="btn primary">저장</button></form>${isV3()?'</details>':''}</section>
 <section class="panel"><div class="panel-h"><h2>${[5,6].includes(Number(p.stage))?'평가 참고 / 우선순위 제외':'영업 우선순위'}</h2><b class="kit-score ${isV3()?'score-ring':''}" style="--score:${(r.score||0)*10}%">${r.score===null?'—':r.score.toFixed(1)}</b></div>
 ${Object.entries(r.scores).map(([k,[value,reason]])=>`<div class="factor"><b>${priorities[k]}</b><span>${esc(reason)}</span><strong>${state.priorityWeights[k]?value.toFixed(1):'제외'}</strong></div>`).join('')}
 <a href="#clients/${c.id}/hedge" class="company-link">환헤지 정보 수정</a></section></div>
 ${Calc.revenue(ctx)}
 <a class="btn" href="#simulator/${c.id}">환헤지 시뮬레이터 열기</a></div>`;
}
function simulator(){
 return page('simulator','',`${isV3()?'<div class="sim-picker">'+firmMark(clientId):''}<select id="sim-company" aria-label="계산할 고객">${clients.map(c=>option(c.id,c.name,clientId)).join('')}</select>${isV3()?'</div>':''}`)+Calc.simulator(context(firm(clientId)));
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='pipeline')return;
 e.preventDefault();
 const data=new FormData(e.target);
 const strategy=data.get('strategy').trim();
 const defaults=context(clients.find(c=>c.id===clientId)).defaultPlays.join('\n');
 state.pipeline[clientId]={...state.pipeline[clientId],...Object.fromEntries(Object.keys(reviewFields).map(k=>[k,data.get(k).trim()])),strategy:strategy===defaults?'':strategy};
 const ok=save();render();toast(ok?'영업 계획을 저장했습니다.':'현재 화면에만 적용됩니다.');
});
document.addEventListener('input',e=>{
 if(!e.target.matches('.radar input'))return;
 state.priorityWeights[e.target.name]=e.target.valueAsNumber;
 e.target.previousElementSibling.value=e.target.value;
 save();$('#priority-list').innerHTML=priorityList();
});
let clientId=clients[0].id;
const profileTabs={overview:'개요',activity:'일정과 이력',relations:'고객 알림',news:'뉴스와 행사',hedge:'환헤지',strategy:'영업 전략',meeting:'미팅 준비',handoff:'인수인계',people:'기업 담당자'};
// Consolidate legacy preparation notes on their calendar events.
for(const event of state.events){
 const prior=state.briefs[event.company]?.meetings?.['event:'+event.id];
 if(prior?.memo){
  event.question=[...new Set([event.question,prior.memo].filter(Boolean))].join('\n');
  delete prior.memo;
 }
}
state.desks??={};
// Seed existing example workspaces once, preserving completed and removed tasks.
if(includeSamples){
 const saved=state.dashboardSamples;
 if(saved){
  state.logs.push(...saved.logs);
  state.events.push(...(saved.events||[]));
  state.relations.push(...saved.relations);
  for(const [id,rows] of Object.entries(saved.tasks)){
   if(rows.length)(desk(id).tasks??=[]).push(...rows);
  }
 }else{
  const seed=window.salesSeed(today,dt);
  window.extendSales(seed,today,dt);
  for(const log of seed.logs){
   if(log.kind!=='전화'||contactHistory(log.company).length)continue;
   const latest=seed.logs.find(x=>x.company===log.company&&x.kind==='미팅')||log;
   if(latest.date>dt(today,-30))continue;
   state.logs.push({...latest,eventId:undefined,id:'sample-'+latest.id,kitSample:true});
  }
  for(const r of seed.relations){
   if(!state.relations.some(x=>x.company===r.company&&x.title===r.title))
    state.relations.push({...r,id:'sample-'+r.id,kitSample:true});
  }
 }
}
state.ideaStart??=today;
const suggestions=window.customerIdeas(state.ideaStart,dt);
if(includeSamples){
 const catalog=window.salesSeed(state.ideaStart,dt);
 window.extendSales(catalog,state.ideaStart,dt);
 suggestions.push(...catalog.events.filter(e=>e.demo));
}
for(const event of suggestions)event.suggestion=true;
if(!state.customerDatesV1){
 for(const [company,title,offset,annual,memo] of window.customerDates){
  if(state.relations.some(r=>r.company===company&&r.title===title))continue;
  const day=dt(today,offset);
  state.relations.push({company,title,date:day,monthDay:day.slice(5),annual,memo,lead:14,history:[],owner:'',kitSample:true,id:'occasion-'+company});
 }
 state.customerDatesV1=true;
}
if((demo&&!state.followupsSeeded)||(includeSamples&&!state.dashboardSamples)){
 for(const [company,title] of [
  ['004370','수입 원가 관리 세미나 자료 송부'],
  ['010120','검수 지연 시 유로 선물 만기 연장 비용 비교'],
  ['068270','해외 법인 주간 유로 잔액표 전달'],
  ['352820','달러 헤지 비율별 손익 비교 준비']
 ]){
  const tasks=desk(company).tasks??=[];
  if(!tasks.some(t=>t.title===title||t.id==='followup-'+company))tasks.unshift({id:'followup-'+company,title,done:false,kitSample:includeSamples});
 }
 if(demo)state.followupsSeeded=true;
}
function desk(id=clientId){
 return state.desks[id]??={owners:[],people:[],tasks:[]};
}
window.profileExamples(state,today,dt);
window.profileFollowups(state,today,dt);
if(demo)window.seedEntertainment(state,today,dt,weekStart);
if(!state.celltrionMondayV1){
 if(!state.events.some(e=>e.company==="068270"&&e.date===weekStart&&e.kind==="미팅")){
  state.events.push({id:"celltrion-monday",company:"068270",date:weekStart,time:"10:00",kind:"미팅",title:"유럽 법인 유로화 회수 일정 검토",manager:"윤지수",assignees:"윤지수",done:false,kitSample:includeSamples});
 }
 state.celltrionMondayV1=true;
}
window.visitExamples(state,today,dt,weekStart,demo,suggestions);
window.refreshMeetingExamples(state,demo,today,dt,weekStart);
window.seedHybeTeam(state,dt,weekStart,demo);
window.assignVisitTeam(state,demo,contactLabel);
knownAlerts=alertSnapshot(state.relations);
window.addEventListener('storage',e=>{
 if(e.key!==storage||!e.newValue||modal.open)return;
 try{
  if(!syncAlerts()||document.activeElement?.matches('input,textarea,select'))return;
  if(active==='dashboard'){
   const panel=$('.relation-feed')?.closest('.panel');
   if(panel)panel.outerHTML=alertFeed();
  }else if(location.hash.endsWith('/relations'))render();
 }catch{warning=true}
});
// Preserve earlier checklist selections when the visible label changes.
for(const brief of Object.values(state.briefs)){
 for(const prep of Object.values(brief.meetings||{})){
  if(prep.checked?.includes('prep:지난 상담 요청사항 확인')){
   prep.checked=prep.checked.map(k=>k==='prep:지난 상담 요청사항 확인'?'prep:지난 미팅 요청 사항 확인':k);
  }
 }
}
function gradePanel(){
 const grades=[...(desk().grades||[]),...desk().owners.filter(o=>o.grade)];
 return panel('기업 등급 평가',`<form id="staff-form">
 <input required maxlength="50" name="staff" placeholder="평가자" aria-label="평가자">
 <select name="grade" required aria-label="기업 등급"><option value="">등급</option>${['S','A','B','C'].map(g=>option(g,g,'')).join('')}</select>
 <button class="btn">평가 저장</button></form>`+
 grades.map((o,i)=>`<div class="mini-row"><b>${i===0?'현재 ':''}${esc(o.grade)}</b><span>${esc(o.staff)}</span><small>${esc(o.date)}</small></div>`).join(''));
}
const personFields=[['person','이름'],['team','팀'],['role','직책'],['contact','전화번호']];
function personInfo(p){
 return `<dl class="person-info">${[...personFields,['memo','메모']].map(([key,label])=>
  `<div><dt>${label}</dt><dd>${esc(p[key]||'—')}</dd></div>`).join('')}</dl>`;
}
function companyPeople(){
 return panel('기업 담당자',desk().people.map(p=>`<div class="person-row">
 <div class="person-summary">${personInfo(p)}${button('수정','person','',p.id)}</div>
 ${p.image?`<details><summary>명함 보기</summary><img src="${esc(p.image)}" alt="명함"></details>`:''}
 <details><summary>변경 이력 ${p.history.length}건</summary>${p.history.map(h=>`<time>${esc(h.date)}</time>${personInfo(h)}`).join('')}</details></div>`).join('')||empty('등록된 담당자가 없습니다.'),button('담당자 등록','person','primary'));
}
async function cardImage(file){
 if(!file?.size)return '';
 const bitmap=await createImageBitmap(file);
 const canvas=document.createElement('canvas');
 const ratio=Math.min(1,1100/Math.max(bitmap.width,bitmap.height));
 canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
 canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
 const context=canvas.getContext('2d');
 context.fillStyle='white';
 context.fillRect(0,0,canvas.width,canvas.height);
 context.drawImage(bitmap,0,0,canvas.width,canvas.height);
 bitmap.close();
 return canvas.toDataURL('image/jpeg',.8);
}
function personEditor(id){
 const store=desk();
 const old=store.people.find(p=>p.id===id);
 lastFocus=document.activeElement;
 modal.innerHTML=`<form class="rel-form"><div class="panel-h"><h2 id="dialog-title">기업 담당자</h2>${button('닫기','close')}</div>
 ${personFields.map(([k,label])=>`<label class="field">${label}<input name="${k}" value="${esc(old?.[k])}" maxlength="100" ${k==='person'?'required':''}></label>`).join('')}
 <label class="field">메모<textarea name="memo" maxlength="800">${esc(old?.memo)}</textarea></label>
 <label class="field">명함 이미지<input type="file" name="card" accept="image/jpeg,image/png,image/webp"></label>
 ${old?.image?'<label><input type="checkbox" name="remove"> 기존 명함 삭제</label>':''}
 <div role="alert"></div><div class="actions">${old?'<button type="button" class="btn" data-remove>삭제</button>':''}<button class="btn primary">저장</button></div></form>`;
 const form=modal.querySelector('form');
 const error=form.querySelector('[role=alert]');
 const update=people=>{
  const before=store.people;
  store.people=people;
  if(!save()){store.people=before;error.textContent='저장 공간을 확인해 주세요.';return}
  modal.close();render();
 };
 form.querySelector('[data-remove]')?.addEventListener('click',()=>{
  if(confirm('담당자와 변경 이력을 삭제할까요?'))update(store.people.filter(p=>p!==old));
 });
 form.onsubmit=async e=>{
  e.preventDefault();
  const {card,remove,...data}=Object.fromEntries(new FormData(form));
  if(!data.person.trim()){error.textContent='이름을 입력해 주세요.';return}
  const submit=form.querySelector('.primary');
  submit.disabled=true;
  try{
   const image=await cardImage(card)||(remove?'':old?.image||'');
   if(!modal.open||!form.isConnected)return;
   const person={...data,id:id||crypto.randomUUID(),image,history:[{...data,date:date()},...old?.history||[]]};
   update(old?store.people.map(p=>p===old?person:p):[person,...store.people]);
  }catch{error.textContent='명함 이미지를 읽을 수 없습니다.'}
  finally{submit.disabled=false}
 };
 modal.showModal();
}
function todos(overdue){
 const tasks=tasksFor(clientId);
 const draw=t=>`<div class="mini-row"><label><input type="checkbox" data-todo="${esc(t.id)}" ${t.done?'checked':''}> ${esc(t.title)}</label>${t.planned?`<small>영업 계획 ${esc(taskDue(t.due))}</small>${button('계획 편집','plan','',clientId)}`:t.logId?`<small>후속 조치 ${esc(taskDue(t.due))}</small>${button('일지 편집','edit-log','',t.logId)}`:button('삭제','drop-task','',t.id)}</div>`;
 const done=tasks.filter(t=>t.done);
 return panel('해야 할 일',`<form hidden id="todo-form" class="mini-form"><input name="task" aria-label="할 일" maxlength="200" placeholder="할 일 입력" required><button class="btn">추가</button></form>`+
 tasks.filter(t=>!t.done).map(draw).join('')+overdue.map(eventRow).join('')+
 (done.length?`<details><summary>완료 ${done.length}건</summary>${done.map(draw).join('')}</details>`:''),'<button type="button" class="btn" data-act="edit-todos" aria-expanded="false" aria-controls="todo-form">편집</button>');
}
document.addEventListener('submit',e=>{
 const form=e.target;
 if(!['todo-form','staff-form','quick-note'].includes(form.id))return;
 e.preventDefault();
 const {staff,grade,task,note}=Object.fromEntries(new FormData(form));
 const id=crypto.randomUUID();
 if(!(task??note??staff).trim())return;
 if(form.id==='todo-form')desk().tasks.unshift({id,title:task.trim()});
 if(form.id==='staff-form')(desk().grades??=[]).unshift({staff:staff.trim(),grade,date:date()});
 if(form.id==='quick-note')state.logs.push({company:clientId,id,kind:'내부 메모',date:date(),note:note.trim()});
 if(save())render();else toast('저장 공간을 확인해 주세요.');
});
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-todo]'))return;
 const item=tasksFor(clientId).find(t=>t.id===e.target.dataset.todo);
 item.done=e.target.checked;
 if(!save())toast('저장 실패');
 render();
});
function spark(c,k){
 const vals=reportYears.map(y=>c[y]?.[k]).filter(Number.isFinite);
 if(vals.length<2)return '';
 const lo=Math.min(...vals),range=Math.max(...vals)-lo;
 return `<svg class="mini-line" viewBox="0 0 96 24" role="img" aria-label="${k} 추이 ${vals.join(', ')}"><polyline fill="none" stroke="#448ab7" stroke-width="2" points="${vals.map((v,i)=>[2+92*i/(vals.length-1),range?21-18*(v-lo)/range:12].join(',')).join(' ')}"/></svg>`;
}
function clientsPage(){
 const c=firm(clientId);
 const base='#clients/'+clientId;
 const requested=location.hash.split('/')[2];
 const section=Object.hasOwn(profileTabs,requested)?requested:'overview';
 const ctx=context(c);
 const route=id=>base+(id==='overview'?'':'/'+id);
 const logs=state.logs.filter(r=>r.company===clientId).reverse().sort((a,b)=>b.date.localeCompare(a.date));
 const contacts=contactHistory(clientId),notes=logs.filter(r=>r.kind==='내부 메모');
 const events=eventOrder().filter(r=>r.company===clientId);
 const covered=new Set(contacts.map(r=>r.eventId));
 const past=events.filter(r=>r.done&&(!covered.has(r.id)||!['미팅','전화'].includes(r.kind))).reverse();
 const overdue=events.filter(r=>!r.done&&r.date<today);
 const upcoming=events.filter(r=>r.date>=today&&!r.done);
 const materials=ranked(clientId);
 const items=materials.filter(x=>x.points&&!x.linked);
 const links=new Map();
 for(const r of state.relations.filter(r=>r.company===clientId&&r.sourceId).sort((a,b)=>Number(a.closed)-Number(b.closed)||a.date.localeCompare(b.date))){
  if(!links.has(r.sourceId))links.set(r.sourceId,r);
 }
 const recordBody=r=>r.discussion==null?`<p>${esc(r.note)}</p>`:
  [['미팅 내용',r.discussion],['고객 요청',r.request],['후속 조치',r.followUp]].filter(([,v])=>v)
   .map(([label,v])=>`<div class="log-detail"><strong>${label}</strong><p>${esc(v)}</p></div>`).join('');
 const recordContact=r=>{
  const person=r.owner||(r.event&&meetingContact(r.event));
  return person?(r.event?'기업 담당자　':'')+esc(person):'';
 };
 const record=r=>`<div class="desk-row history-entry"><div>
  <small>${esc(r.date)} ${esc(r.event?.time)}　${esc(r.kind)}　${recordContact(r)}</small>
  ${r.event?`<h3>${esc(r.event.title)}</h3>${r.event.assignees?`<small>외환영업팀 참석자　${esc(r.event.assignees)}</small>`:''}`:''}
  ${r.relation?`<h3>${esc(r.title)}</h3>`:''}
  ${r.automatic||r.relation&&r.note===r.title?'':recordBody(r)}
  ${r.recordedStage!=null?`<small>미팅 후 단계　${stages[r.recordedStage]}</small>`:''}
  ${r.followTask?`<small class="log-task-status">후속 조치 ${r.followTask.done?'완료':esc(taskDue(r.followTask.due)||'진행 중')}</small>`:''}
  ${r.fixing?`<div class="fixing">${esc(fixingText(r.fixing,r.date))}</div>`:''}</div>
  <div class="actions">${r.event?.done&&['미팅','전화'].includes(r.event.kind)&&section==='activity'?completionButton(r.event):''}
  ${r.relation?historyEdit(r):r.automatic?button('일지 작성','meeting-result','',r.eventId):button('편집','edit-log','',r.id)}</div></div>`;
 const more=(id,text='전체 보기')=>`<a class="company-link" href="${route(id)}">${text}</a>`;
 const list=(rows,draw,msg,limit=rows.length)=>rows.slice(0,limit).map(draw).join('')||empty(msg);
 const stories=(limit)=>list(items,x=>`<a class="news-link" href="#signals/${clientId}/${encodeURIComponent(x.id)}">${isV3()?score(x):''}<small>${isV3()?'':score(x)} ${esc(x.publisher)}  ${esc(x.date)}</small><span>${esc(x.title)}</span></a>`, '연결된 자료가 없습니다.',limit);
 const card=(label,value,caption,tab)=>`<a href="${route(tab)}"><small>${label}</small><b>${esc(value)}</b><span>${esc(caption)}</span>${isV3()&&label==='최근 접촉'&&last?`<meter min="0" max="90" value="${Math.min(90,age)}"></meter> ${age}일 전`:''}</a>`;
 const last=contacts.find(r=>r.date<=today);

 const age=last?Math.round((Date.parse(today)-Date.parse(last.date))/86400000):0;
 const filing=directory.find(d=>d.code===c.id);
 const header=`<div class="kit-tools"><form class="find-client" role="search" id="client-search">
 <input type="search" autocomplete="off" maxlength="60" placeholder="기업명 또는 업종 검색" aria-label="기업명 또는 업종 검색" aria-controls="client-results">
 <div id="client-results" hidden></div></form>${button('기업 등록','register-client')}</div><div class="account-head"><div class="identity">${isV3()?firmMark(c.id):''}
 <div><div class="picker"><h1>${esc(c.name)}</h1><select id="client-picker" aria-label="기업 전환">${clients.map(x=>option(x.id,x.name,clientId)).join('')}</select></div>
 <div class="client-meta"><small>${esc(c.sector||'직접 등록')}</small>
 ${filing?`<a class="client-filing" href="#filings/overview/${filing.id}" aria-label="${esc(c.name)} 공시 데이터 보기">
 <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2h8l4 4v12H4zM12 2v5h4M7 11h6M7 14h4"/></svg>공시 데이터 <span aria-hidden="true">›</span></a>`:''}</div></div></div>
 <div class="actions">${button('일정','new-event')}${button('메모','new-note')}${button('접촉 기록','new-log','primary')}</div></div>
`;
 function overview(){
  const next=upcoming[0];
  return `<div class="account-stats ${next?'has-next':''}" >
   ${next?card('다음 일정',md(next.date)+' '+(next.time||'시간 미정'),next.title,'activity/'+encodeURIComponent(next.id)):
   '<button type="button" data-act="new-event"><small>다음 일정 ＋</small><b>일정 없음</b><span>새 일정 등록</span></button>'}
   ${card('최근 접촉',last?.date||'기록 없음',last?[last.kind,last.title||last.event?.title||last.owner].filter(Boolean).join('  '):'접촉 기록을 추가하세요','activity')}

   ${card('관련 자료',(items.length+links.size)+'건',keywords(clientId).join('  ')||'관심 키워드 설정','news')}
  </div>
  ${planSummary(c.id)}
  ${fieldwork.profile(c.id)}
  <div class="account-columns compact-profile">
   ${panel('기업 메모',`<form id="quick-note" class="mini-form"><textarea name="note" aria-label="기업 메모" placeholder="메모 입력" rows="2" maxlength="1000" required></textarea><button class="btn">추가</button></form>`+notes.map(record).join(''))}
   ${panel('예정된 일정',list(upcoming,eventRow,'예정된 일정이 없습니다.',4),more('activity'))}
  </div>`;
 }
 function activity(){
  const target=events.find(r=>encodeURIComponent(r.id)===location.hash.split('/')[3]);
  const schedule=rows=>rows.map(r=>r===target?`<div class="selected-event">${eventRow(r)}</div>`:eventRow(r)).join('');
  return `<div class="desk-stack compact-profile">
   ${todos(overdue)}
   <div class="account-columns">
    <div class="desk-stack">${panel('접촉 이력',contacts.map(record).join('')||empty('접촉 기록이 없습니다.'))}${past.length?panel('완료한 일정',schedule(past)):''}</div>
    ${panel('예정된 일정',schedule(upcoming)||empty('예정된 일정이 없습니다.'))}
   </div></div>`;
 }
 function news(){
  return `<div class="desk-stack company-news">
  <div id="linked-stories" class="desk-stack">
  ${links.size?panel('알림에 등록한 자료',Array.from(links,([id,r])=>{
   const source=materials.find(x=>x.id===id);
   const title=esc(source?.title||r.title);
   return `<article class="desk-row"><div><small>${esc(source?.kind||'자료')} / ${r.closed?'연락 완료':'알림일 '+dt(r.date,-r.lead)}</small>
    <h3>${source?`<a href="#signals/${clientId}/${encodeURIComponent(id)}">${title} ›</a>`:title}</h3></div>
    <div class="actions">${r.closed?'':button('연락 기록','rel-record','',r.id)}${button('알림 편집','rel-edit','',r.id)}</div></article>`;
  }).join(''),`<a href="#clients/${clientId}/relations">고객 알림 ›</a>`):''}
  ${panel('추천 자료 '+items.length+'건',stories(),`<a class="company-link" href="#signals/${clientId}">전체 자료 보기 ›</a>`)}</div>
  <div class="news-tools">
  ${panel('관심 키워드',`<form id="interests" class="filters"><input id="topics" aria-label="관심 키워드" maxlength="120" placeholder="금리, 곡물, 골프" value="${esc(state.interests?.[clientId])}"><button class="btn primary">저장</button></form>`)}
  ${isV3()?'<button class="btn" popovertarget="recommend">추천 설정</button>':''}${preferences(clientId)}
  </div></div>`;
 }
 return `<div class="account">${header}<nav class="context-links" aria-label="기업 세부 메뉴">${menuLinks(profileTabs,route,section)}</nav>${(demo&&ent.fact(c.id)||c.id==='352820'&&state.hybeTeamV1)?'<small class="en-notice">담당자와 영업 기록은 시연용 예시입니다. 공시 자료는 DART 원문 기준입니다.</small>':''}${({overview,activity,people:companyPeople,relations:()=>relationshipPage(clientId),news,hedge:()=>fieldwork.scenario(c.id,location.hash.split('/')[3])+Hedge.profile(ctx),strategy:()=>strategy(ctx),meeting:()=>Brief.meeting(ctx),handoff:()=>Brief.handoff(ctx,gradePanel())})[section]()}</div>`;
}
function evidence(item){
 const rows=item.matches.map(m=>`<p>${isV3()?firmMark(m.id):''}${profileLink(m.id)}  ${m.points.toFixed(1)}<br>${esc(m.why)}</p>`);
 return limitedRows(rows,'현재 설정과 일치하는 기업이 없습니다.',2,'개사');
}
function signalProspects(item){
 const matches=item.kind==='뉴스'?[...new Set([...newsCompanies(item),...item.matches])]:item.matches;
 const firms=matches.filter(m=>m.points>0&&window.KIT_DART[m.id]).slice(0,3);
 return `<div class="fw-prospects">${firms.length?'<strong>관련 기업 공시</strong>':''}${firms.map(m=>profileLink(m.id)).join('')}${signalCompany?`<button class="btn" data-act="plan" data-id="${esc(signalCompany)}" data-source-id="${esc(item.id)}">영업 계획</button>`:''}${button('미팅 자료에 추가','attach-source','',item.id)}</div>`;
}
function signalBody(){
 const hits=ranked(signalCompany).filter(x=>
  (signalFilter!=='priority'||(x.points>=5&&!ended(x)&&x.kind!=='뉴스'))&&
  (!signalCompany||x.linked||x.points||x.companies.includes(signalCompany)&&signalFilter==='saved')&&(!signalKind||x.kind===signalKind)&&(signalFilter!=='saved'||state.savedSignals.includes(x.id)||
    state.relations.some(r=>r.sourceId===x.id&&!r.closed)));
 if(!hits.some(r=>r.id===signalFocus))signalFocus=hits[0]?.id||'';
 const current=hits.find(r=>r.id===signalFocus);
 const status=r=>r.kind==='뉴스'?'발표':ended(r)?'종료':r.date<=today?'진행일':'예정';
 return `<div class="grid signal-layout"><section class="panel signal-ledger"><div class="panel-h"><h2>${hits.length}건</h2><small>공개 자료 기준일 ${esc(signalSource.checked)}</small></div>${hits.map(x=>`<button type="button" class="wire-row ${isV3()&&x.points>=5&&!ended(x)&&x.kind!=='뉴스'?'notable':''} ${x.id===signalFocus?'selected':''}" data-act="signal-open" data-id="${x.id}" aria-pressed="${x.id===signalFocus}"><span class="wire-type wire-${x.kind==='행사'?'event':x.kind==='지표'?'metric':'news'}">${x.kind}</span><span><b>${esc(x.title)}</b><small>${esc(x.publisher)} / ${esc(x.label)}</small></span>${isV3()&&!signalCompany?matchMarks(x.matches):''}<span class="wire-status">${x.linked?'등록됨':ended(x)?status(x):score(x)}</span></button>`).join('')||empty(signalFilter==='saved'?'보관한 자료가 없습니다.':'조건에 맞는 자료가 없습니다.')}</section>
 <section class="panel wire-preview">${current?`<div class="panel-h"><span class="badge">${esc(current.kind)}</span><button type="button" class="btn jump-ledger" data-act="signal-list">목록 ${hits.length}건</button>${button(state.savedSignals.includes(current.id)?'보관 해제':'보관','signal-save','',current.id)}</div><p class="eyebrow">${esc(current.publisher)}</p><h2>${esc(current.title)}</h2><p class="hint">${current.kind==='뉴스'?esc(current.date):esc(current.label)+' / '+status(current)}</p><p class="wire-summary">${esc(current.summary===current.title?'':current.summary)}</p>${current.kind==='뉴스'||!ended(current)?`<div class="actions">${button(current.kind==='행사'?'관심 고객 알림에 추가':'연락 일정 잡기','event-remind','primary',current.id)}${state.relations.filter(r=>r.sourceId===current.id&&!r.closed).map(r=>`<a class="btn" href="#clients/${esc(r.company)}/news">${esc(name(r.company))} 알림 등록됨 ›</a>`).join('')}</div>`:''}${signalProspects(current)}${current.kind!=='지표'?`<details class="wire-why"><summary>추천 근거</summary>${evidence(current)}</details>`:`<div class="wire-why"><h3>선정 근거</h3>${evidence(current)}<p>${esc(current.reason)}</p><div class="actions">${current.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join('')}</div></div>`}${current.url?`<a class="btn source" href="${esc(current.url)}" target="_blank" rel="noopener noreferrer">공식 원문 열기</a>`:current.eventId?button('일정 편집','edit-event','',current.eventId):''}`:empty('필터를 변경하거나 기업 관리에서 관심 키워드를 추가하세요.')}</section></div>`;
}
function signals(){
 if(signalFilter==='relations')return relationshipPage(signalCompany);
 return `<div class="filters signal-tools">
 <select id="signal-company" aria-label="고객 필터">${option('','전체 고객',signalCompany)}${clients.map(c=>option(c.id,c.name,signalCompany)).join('')}</select><select id="signal-kind" aria-label="자료 종류">${option('','전체 유형',signalKind)}${['뉴스','지표','행사'].map(x=>option(x,x,signalKind)).join('')}</select>
 <select id="signal-view" aria-label="자료 범위">${Object.entries({all:'전체 자료',priority:'추천 일정 (5점 이상)',saved:'보관한 자료'}).map(([k,v])=>option(k,v,signalFilter)).join('')}</select>
 <button class="btn" data-act="go-prefs">추천 설정</button></div><div id="signal-body">${signalBody()}</div>${preferences()}`;
}
const resizeRates=new ResizeObserver(()=>{
 const svg=$('#rates .rates');
 if(svg&&svg.viewBox.baseVal.width!==Math.max(260,Math.floor(svg.clientWidth))){
  const chart=rateChart();
  svg.outerHTML=chart.slice(chart.indexOf('<svg'),chart.indexOf('</svg>')+6);
 }
});
const filingTabs={overview:'기업 공시',favorites:'관심 기업 공시',compare:'업종별 기업 비교'};
const signalTabs={all:'영업 자료 찾기',relations:'관심 고객 알림'};
const signalPath=(filter,id='')=>'#signals/'+(signalCompany||'all')+(id||filter!=='all'?'/'+encodeURIComponent(id):'')+(filter==='all'?'':'/'+filter);
function menuLinks(items,url,current){
 return Object.entries(items).map(([key,label])=>`<a href="${url(key)}"${key===current?' aria-current="page"':''}>${label}</a>`).join('');
}
const expanded=new Set();
try{
 const stored=JSON.parse(localStorage.getItem('kit-expanded')||'[]');
 for(const key of ['clients','filings','signals'])if(stored.includes(key))expanded.add(key);
}catch{}
function toggleMenu(link){
 const key=link.getAttribute('aria-controls').slice(5);
 const open=!expanded.has(key);
 if(open)expanded.add(key);else expanded.delete(key);
 link.setAttribute('aria-expanded',String(open));
 link.nextElementSibling.hidden=!open;
 try{localStorage.setItem('kit-expanded',JSON.stringify([...expanded]))}catch{}
}
$('#nav').addEventListener('keydown',e=>{
 const parent=e.target.closest('.subnav')?.previousElementSibling||e.target.closest('a[aria-controls]');
 if(parent&&(e.key==='Escape'&&parent.getAttribute('aria-expanded')==='true'||e.key===' ')){
  e.preventDefault();toggleMenu(parent);parent.focus();
 }
});
const mobileMenu=matchMedia('(max-width:960px)');
const mobileLabels={dashboard:'홈',clients:'기업',calendar:'캘린더',filings:'공시',signals:'뉴스',adaptive:'환헤지',simulator:'계산기'};
mobileMenu.addEventListener('change',()=>navigation());
function navigation(){
 const [,id,section]=location.hash.split('/');
 const pages={
  clients:[profileTabs,section,key=>'#clients/'+clientId+(key==='overview'?'':'/'+key)],
  filings:[filingTabs,id,key=>'#filings'+(key==='overview'?'':'/'+key)],
  signals:[signalTabs,signalFilter==='relations'?'relations':'all',key=>active==='signals'?signalPath(key):'#signals/all'+(key==='all'?'':'//'+key)]
 };
 const [items,requested,url]=pages[active]||[{}];
 const keys=Object.keys(items);
 const current=Object.hasOwn(items,requested)?requested:keys[0];
 const links=menuLinks(items,url,current);
 const nav=$('#nav');
 const scroll=nav.scrollTop;
 nav.innerHTML=Object.entries(tabs).map(([key,[label]])=>{
  const here=key===active;
  const path='#'+key+(['clients','simulator'].includes(key)?'/'+clientId:'');
  const children=mobileMenu.matches?null:pages[key];
  const group=children?menuLinks(children[0],children[2],here?current:null):'';
  const attrs=group?`aria-controls="menu-${key}" aria-expanded="${expanded.has(key)}"`:'';
  return `<a href="${path}" aria-label="${label}" ${attrs}${here?' aria-current="'+(group?'location':'page')+'"':''}>${icon(key)}${mobileMenu.matches?mobileLabels[key]:label}${group?'<span class="menu-chevron" aria-hidden="true"></span>':''}</a>`+
   (group?`<div id="menu-${key}" class="subnav" role="group" aria-label="${label} 하위 메뉴" ${expanded.has(key)?'':'hidden'}>${group}</div>`:'');
 }).join('');
 nav.scrollTop=scroll;
 $('#breadcrumbs').innerHTML=['KIT',tabs[active][0],items[current]].filter(Boolean).join(' <span aria-hidden="true"> / </span> ');
 return links&&active!=='clients'?`<nav class="context-links" aria-label="${tabs[active][0]} 세부 메뉴">${links}</nav>`:'';
}
// Motion v2. A new visit starts a sequence, in-place edits keep the desk still.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let motionPage='',chartSeen=false;
const chartWatch=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting||!entry.target.isConnected)continue;
  chartWatch.unobserve(entry.target);
  chartSeen=true;
  if(!reduceMotion.matches){
   const plot=entry.target;
   plot.classList.add('trace-rate');
   const stop=()=>plot.classList.remove('trace-rate');
   for(const event of ['pointermove','focusin','pointerdown'])plot.addEventListener(event,stop,{once:true});
   setTimeout(stop,1450);
  }
 }
},{threshold:.12});
function watchPlot(){
 chartWatch.disconnect();
 const plot=$('#rates .fx-plot');
 if(plot&&!chartSeen&&!reduceMotion.matches)chartWatch.observe(plot);
}
function pageMotion(){
 if(active!==motionPage){
  chartSeen=false;
  motionPage=active;
  if(active==='dashboard'&&!reduceMotion.matches){
   const desk=$('.desk-stack');
   desk.classList.add('desk-enter');
   desk.querySelectorAll('.agenda>div').forEach((day,i)=>day.style.setProperty('--beat',i*48+'ms'));
  }
 }
 watchPlot();
}
function render(){
 resizeRates.disconnect();
 const [route]=location.hash.slice(1).split('/');
 active=route==='journal'?'clients':Object.hasOwn(tabs,route)?route:'dashboard';
 const switcher=navigation();
 $('#top-date').textContent=fmt(today);
 const view={dashboard,calendar,filings,clients:clientsPage,signals,adaptive,simulator};$('#main').innerHTML=(warning?'<p role="status" class="hint">브라우저 저장이 차단되어 변경 내용은 새로고침 시 사라질 수 있습니다.</p>':'')+switcher+view[active]();
 if($('#rates')){
  labCompany=active==='adaptive'?location.hash.split('/')[1]||'':'';
  if(!firm(labCompany))labCompany='';
  const code=state.hedges[labCompany]?.currency;
  if(labCompany&&Object.hasOwn(rates,code))currency=code;
  if(labCompany)refreshRates();else mountLab();
  resizeRates.observe($('#rates'));
 }
 pageMotion();
 document.title=(active==='clients'?name(clientId)+'  ':'')+tabs[active][0]+' | 삼성선물 KIT';
}
const modal=$('#modal');
// Public office search terms from Stock Analysis company profiles. Never infer a meeting venue.
const offices={
 '000270':'서울 서초구 헌릉로 12','000660':'경기 이천시 경충대로 2091',
 '003230':'서울 삼양라운드스퀘어 사옥','004370':'서울 농심 본사',
 '005380':'서울 서초구 헌릉로 12','005930':'경기 수원시 영통구 삼성로 129',
 '006400':'경기 용인시 기흥구 공세로 150-20','009150':'경기 수원시 영통구 매영로 150',
 '010120':'경기 안양시 LS타워','011070':'서울 마곡 LG사이언스파크 LG이노텍',
 '011170':'서울 송파구 롯데월드타워','035900':'서울 강동구 JYP센터',
 '041510':'서울 성동구 SM엔터테인먼트 본사','051910':'서울 여의도 LG트윈타워',
 '068270':'인천 연수구 아카데미로 23','122870':'서울 마포구 희우정로1길 7',
 '145020':'강원 춘천시 신북로 61-20','196170':'대전 유성구 알테오젠 본사',
 '240810':'경기 평택시 진위산단로 75','247540':'충북 청주시 오창읍 2산단로 100',
 '267260':'경기 성남시 분당구 분당수서로 477','278280':'충북 충주시 중원산업로 312',
 '352820':'서울 용산구 한강대로 42','373220':'서울 영등포구 여의대로 108',
 '403870':'경기 화성시 삼성1로1길 26'
};
function eventMap(r){
 const place=r.venue||offices[r.company];
 if(!place)return button('방문 장소 추가','edit-event','',r.id);
 const query=encodeURIComponent(place);
 return `<div class="visit-map"><div><b>${r.venue?'방문 장소':'본사 위치'}</b>
 <a target="_blank" rel="noopener noreferrer" href="https://map.naver.com/p/search/${query}">네이버 지도</a></div>
 <p>${esc(place)}</p>
 ${r.venue?'<button class="btn" type="button" data-act="show-map">Google 지도 보기</button>':''}
 <iframe title="위치 지도" referrerpolicy="no-referrer" ${r.venue?'hidden data-src':'src'}="https://www.google.com/maps?output=embed&amp;hl=ko&amp;q=${query}"></iframe></div>`;
}
function companyPeek(id,trigger){
 const filing=directory.find(d=>d.id===id||d.code===id);
 const customer=firm(filing?.code||id);
 if(!customer&&!filing)return;
 lastFocus=trigger;
 const key=customer?.id;
 const last=key&&contactHistory(key).find(r=>r.date<=today);
 const next=key&&eventOrder().find(e=>e.company===key&&!e.done&&e.date>=today);
 const memo=key&&state.logs.filter(l=>l.company===key&&l.kind==='내부 메모').reverse().sort((a,b)=>b.date.localeCompare(a.date))[0];
 const h=state.hedges[key];
 const latest=ent.fact(key);
 const current=latest||window.KIT_DART[key];
 const rank=key&&trigger.closest('#priority-list')?opportunity(customer):null;
 const row=(label,text)=>`<div><dt>${label}</dt><dd>${esc(text||'—')}</dd></div>`;
 const results=filing?.[2025];
 const source=filing?.code?`<a href="https://m.stock.naver.com/domestic/stock/${filing.code}/finance" target="_blank" rel="noopener noreferrer">네이버 금융</a>`:'';
 const details=active==='filings'&&filingMode==='favorites'&&favorites.size?'favorites':'overview';
 const full=trigger.getAttribute('href')||'';
 const more=full.startsWith('#clients/'+key+'/')?full:'';
 const sourceId=trigger.dataset.sourceId||(active==='signals'&&trigger.closest('.wire-preview')?signalFocus:'');
 modal.innerHTML=`<article class="company-peek">
  <header>${key?firmMark(key):''}<div><h2 id="dialog-title">${esc((customer||filing).name)}</h2>
  <small>${esc([filing?.sector||customer?.sector,filing?.market,filing?.code].filter(Boolean).join(' / '))}</small></div>
  <button type="button" data-act="close" aria-label="닫기" autofocus>×</button></header>
  ${rank?`<details open><summary>영업 우선순위 ${rank.score?.toFixed(1)??'—'}</summary><dl class="peek-list">${Object.entries(rank.scores).map(([k,[v,why]])=>row(priorities[k],state.priorityWeights[k]?why+' ('+v.toFixed(1)+'점 × '+state.priorityWeights[k]+')':'제외')).join('')}</dl></details>`:''}
  ${results?`<div class="peek-year">2025년 결산 ${source}</div><dl class="peek-kpis">${['매출액','영업이익','영업이익률'].map(k=>row(k,results[k]==null?'—':fmtPeer(results[k])+reportUnit(k))).join('')}</dl>`:''}
  ${key&&current?`<div class="peek-year">${latest?ent.label:"2025년 사업보고서"}</div><dl class="peek-list">
   ${row('재무 담당 임원',current.person.map(x=>x.join(' / ')).join(', '))}
   ${row('금융기관 및 약정',current.bank?.length?current.bank.map(x=>x.join(' / ')).join(', '):'미확인')}
   ${row('파생상품 상대방',current.partner?.length?current.partner.map(x=>x.join(' / ')).join(', '):'미확인')}
   ${row('환위험 관리',current.policy)}</dl>`:''}
  ${key?`<dl class="peek-list">
   ${row('영업 계획',[stages[state.pipeline[key]?.stage]||'미확인',salesperson(key),state.pipeline[key]?.action?.done?'처리 완료':state.pipeline[key]?.next].filter(Boolean).join(' / '))}
   ${row('최근 접촉',last?[last.date,last.kind,last.discussion||last.note].filter(Boolean).join('  '):'기록 없음')}
   ${row('다음 일정',next?[next.date,next.time,next.title].filter(Boolean).join('  '):'일정 없음')}
   ${h?.currency?row('외화 거래',[h.currency,h.inflow!==''&&h.inflow!=null?'월 수취 '+fmtPeer(h.inflow):'',h.outflow!==''&&h.outflow!=null?'월 지급 '+fmtPeer(h.outflow):'',h.ratio!==''&&h.ratio!=null?'헤지 '+h.ratio+'%':''].filter(Boolean).join(' / ')):''}
   ${memo?row('기업 메모',memo.note):''}
   ${keywords(key).length?row('관심사',keywords(key).join(', ')):''}
  </dl>`:''}
  <div class="actions">
   ${key?`<button class="btn" data-act="plan" data-id="${esc(key)}" data-source-id="${esc(sourceId)}">영업 계획</button>`:''}
  ${key&&sourceId?`<button class="btn" data-act="attach-source" data-id="${esc(sourceId)}" data-company="${esc(key)}">미팅 자료에 추가</button>`:''}
  ${more?`<a class="btn" data-act="close" href="${esc(more)}">${more.includes('/strategy')?'영업 전략':more.includes('/relations')?'고객 알림':'일정과 이력'}</a>`:''}
   ${filing?`<a class="btn" data-act="close" href="#filings/${details}/${filing.id}${full.startsWith('#filings/overview/')&&full.split('/')[3]?'/'+esc(full.split('/').slice(3,5).join('/')):trigger.closest('.ins-matrix')?'/'+reportUnitCode+'/'+reportMove:''}">공시 보기</a>`:''}
   ${key?`<a class="btn primary" data-act="close" href="#clients/${esc(key)}">기업 프로필</a>`:''}
  </div></article>`;
 modal.showModal();
 modal.scrollTop=0;
}
$('#main').addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
 const link=e.target.closest('a.company-link[href^="#clients/"],a.firm-return,a.check-row,#priority-list a,.exposure a[href^="#filings/overview/"]');
 if(!link||link.hash.endsWith('/hedge'))return;
 e.preventDefault();
 companyPeek(link.hash.split('/')[link.hash.startsWith('#filings/')?2:1],link);
});
function previewCustomerEvent(trigger){
 const item=ranked('').find(x=>x.id===trigger.dataset.id&&x.kind==='행사');
 if(!item)return toast('행사를 찾을 수 없습니다.');
 const title=esc(item.title);
 const summary=item.summary&&item.summary!==item.title?item.summary:'상세 설명이 등록되지 않았습니다.';
 const schedule=[item.label,item.venue].filter(Boolean).join(' / ');
 const linked=new Set(state.relations.filter(r=>r.sourceId===item.id&&!r.closed).map(r=>r.company));
 const matches=item.matches.map(m=>`<li>${firmMark(m.id)}<strong>${esc(name(m.id))}</strong>
  <small>${esc(m.reason)}${linked.has(m.id)?' / 알림 등록됨':''}</small></li>`);
 lastFocus=trigger;
 modal.innerHTML=`<article class="event-peek">
  <header><span>${esc(item.demo?'예시 행사':item.publisher)}</span>
   <button type="button" data-act="close" aria-label="닫기" autofocus>×</button></header>
  <h2 id="dialog-title">${title}</h2>
  <p class="hint">${esc(schedule)}</p>
  <p class="event-intro">${esc(summary)}</p>
  ${item.url?`<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">공식 원문 열기 ↗</a>`:''}
  <h3>추천 기업</h3><ul>${matches.join('')}</ul>
  <footer><a class="btn" data-act="close" href="#signals/all/${encodeURIComponent(item.id)}">영업 자료에서 보기 ›</a>
   ${button('관심 고객 알림에 추가','event-remind','primary',item.id)}</footer>
 </article>`;
 modal.showModal();
 modal.scrollTop=0;
}
// A prior journal must predate the selected appointment. A completed
// calendar entry, reminder or phone call is not a written meeting note.
function previousMeetingLog(id,r){
 return contactHistory(id).find(l=>
  l.kind==='미팅'&&!l.relation&&!l.automatic&&l.date<=today&&
  (!l.event||l.event.kind==='미팅')&&
  [l.discussion,l.request,l.followUp,l.note].some(v=>v?.trim())&&
  (!r||l.eventId!==r.id&&(l.date<r.date||
   (l.date===r.date&&l.event?.time&&r.time&&l.event.time<r.time)))
 );
}
function previousMeeting(r){
 if(r.kind!=='미팅')return '';
 const log=previousMeetingLog(r.company,r);
 if(!log)return '<p class="hint">지난 미팅 노트가 없습니다.</p>';
 const text=log.discussion||log.request||log.followUp||log.note;
 return `<section class="previous-meeting">
  <header><b>지난 미팅 노트</b><time datetime="${esc(log.date)}">${esc(log.date.replaceAll('-','.'))}</time>
  <a class="company-link" data-act="close" href="#clients/${esc(r.company)}/activity">이력 보기 ›</a></header>
  <p>${esc(text)}</p>
  ${log.followUp&&text!==log.followUp?`<p><b>후속 조치</b>　${esc(log.followUp)}</p>`:''}
 </section>`;
}
function previewEvent(id){
 const r=state.events.find(row=>row.id===id);
 if(!r)return;
 lastFocus=document.activeElement;
 const firm=window.KIT_ANNUAL.find(c=>c.code===r.company);
 const mark=firm?`<img src="assets/logos/${firm.code}.png" width="42" height="42" alt="">`:`<span class="visit-initial" aria-hidden="true">${esc(Array.from(name(r.company))[0])}</span>`;
 modal.innerHTML=`<section class="event-preview">
  <div class="panel-h"><h2 id="dialog-title"><a class="visit-profile" data-act="close" href="#clients/${esc(r.company)}" aria-label="${esc(name(r.company))} 기업 정보">${mark}<span>${esc(name(r.company))}</span><span aria-hidden="true">›</span></a></h2>${button('닫기','close')}</div>
  <p class="hint">${esc(r.date)}  ${esc(r.time||'시간 미정')}  ${esc(r.kind)}${r.done?'  '+completionLabel(r):''}</p>
  <h3>${esc(r.title)}</h3>
  <div class="attendees"><div>${meetingPeople(r)}</div>${button(r.assignees?'일정 편집':'참석자 추가','edit-event','',r.id)}</div>
  ${r.note?`<p>${esc(r.note)}</p>`:''}
  ${previousMeeting(r)}
  ${eventMap(r)}
  ${completionButton(r)}
  <div class="actions meeting-actions"><a class="btn" data-act="close" href="#clients/${esc(r.company)}/meeting/${encodeURIComponent(id)}">미팅 준비</a>${button('미팅 결과 기록','meeting-result','primary',id)}</div>
 </section>`;
 modal.showModal();
}
function fixingText(rate,date){
 const amount=n=>n.toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});
 return `ECB 일별 참고환율  ${rate.date}${rate.date===date?'':' (직전 공표일)'}\nUSD ${amount(rate.USD)}원  EUR ${amount(rate.EUR)}원  100 JPY ${amount(rate.JPY)}원`;
}
function trackFixing(form,original){
 const day=form.elements.date, box=form.querySelector('.fixing');
 let pending,controller;
 function refresh(){
  controller?.abort();
  const date=day.value;
  const show=msg=>{box.textContent=msg;pending=Promise.resolve(null)};
  if(!date||!day.validity.valid||date>today)return show('과거 또는 오늘 날짜를 선택하면 참고환율이 기록됩니다.');
  if(original?.fixing&&original.date===date){
   box.textContent=fixingText(original.fixing,date);
   pending=Promise.resolve(original.fixing);
   return;
  }
  box.textContent='ECB 일별 참고환율 조회 중…';
  const request=controller=new AbortController();
  const timer=setTimeout(()=>request.abort(),8500);
  pending=fetch('/api/reference?date='+date,{signal:request.signal})
   .then(res=>res.ok?res.json():null).then(rate=>{
    if(controller!==request)return null;
    if(!rate||!['USD','EUR','JPY'].every(k=>Number.isFinite(rate[k])&&rate[k]>0))throw Error();
    box.textContent=fixingText(rate,date);
    return rate;
   }).catch(()=>{
    if(controller===request)box.textContent='조회 실패  기록은 환율 없이 저장됩니다. 편집 시 다시 조회합니다.';
    return null;
   }).finally(()=>clearTimeout(timer));
 }
 day.addEventListener('input',refresh);
 modal.addEventListener('close',()=>controller?.abort(),{once:true});
 refresh();
 return ()=>pending;
}
function attachDraft(item){
 const meetings=state.briefs[item.company]?.meetings;
 if(item.kind!=='미팅'||!meetings?.draft)return;
 item.question=[meetings.draft.memo,item.question].filter(Boolean).join('\n');
 meetings['event:'+item.id]={checked:meetings.draft.checked||[],resources:meetings.draft.resources||[]};
 delete meetings.draft;
 prepTarget.set(item.company,'event:'+item.id);
 if(location.hash.startsWith('#clients/'+item.company+'/meeting')){
  history.replaceState(null,'','#clients/'+item.company+'/meeting/'+encodeURIComponent(item.id));
 }
}
function syncEventLinks(original,item){
  if(original&&original.company!==item.company){
   for(const log of state.logs)if(log.eventId===item.id)log.company=item.company;
   const k='event:'+item.id;
   const before=state.briefs[original.company]?.meetings;
   if(before?.[k]){
    // A hedge comparison has an issuer-specific value and source.
    const fx=before[k].resources?.filter(r=>r.params||r.filing||r.simulator)||[];
    if(fx.length){
     const draft=before.draft??={};
     const kept=draft.resources??=[];
     for(const r of fx)if(!kept.some(item=>item.key===r.key))kept.push(r);
     before[k].resources=before[k].resources.filter(r=>!r.params&&!r.filing&&!r.simulator);
    }
    const next=state.briefs[item.company]??={};
    (next.meetings??={})[k]=before[k];
    delete before[k];
   }
  }
}
function finishMeeting(event){
 const log=state.logs.find(l=>l.eventId===event.id);
 const draft=log?undefined:window.visitJournalDraft(event,demo,stages[state.pipeline[event.company]?.stage]);
 edit('log',log?.id,event,true,draft);
}
function edit(type,id,event=null,finishing=false,seed={}){
 const isEvent=type==='event', key=isEvent?'events':'logs', original=state[key].find(x=>x.id===id);
 if(type==='log'&&original?.eventId&&!event)event=state.events.find(e=>e.id===original.eventId);
 const x=original?{...original}:{company:clientId,date:isEvent&&active==='calendar'?selected:today,kind:isEvent?'미팅':type==='note'?'내부 메모':'전화',time:'09:00',...seed};
 const field=(label,el,full=false)=>`<label class="field ${full?'full':''}">${label}${el}</label>`;
 const input=(name,type,v,more='')=>`<input name="${name}" type="${type}" value="${esc(v)}" ${more}>`;
 const area=(n,v,more='')=>`<textarea name="${n}" rows="3" maxlength="1000" ${more}>${esc(v)}</textarea>`;
 if(event)Object.assign(x,{company:event.company,date:original?.date||event.completedOn||(event.date>today?today:event.date),kind:event.kind==='전화'?'전화':'미팅'});
 if(isEvent&&!original)x.assignees??=salesperson(x.company);
 const journal=!isEvent&&x.kind==='미팅';
 const selectedStage=seed.suggestedStage?stages.indexOf(seed.suggestedStage):'';
 if(!modal.open)lastFocus=document.activeElement;
 modal.innerHTML=`<form method="dialog"><div class="panel-h"><h2 id="dialog-title">${finishing?'방문 완료':event?'미팅 결과':isEvent?'일정':x.kind==='내부 메모'?'기업 메모':'접촉 기록'} ${finishing?'':original?'편집':'등록'}</h2>${button('닫기','close')}</div><div class="form-grid">
 ${journal&&event?`<div class="full journal-title"><b>${esc(event.title)}</b>${event.assignees?`<span>외환영업팀 참석자　${esc(event.assignees)}</span>`:''}</div>`:''}
 ${isEvent?field('방문 장소',input('venue','text',x.venue,'maxlength="150" placeholder="주소 또는 건물명 (선택)"'),true):''}
 ${isEvent?field('일정 제목',input('title','text',x.title,'required maxlength="80"'),true):''}
 ${field('기업명',`<select name="company" required ${event?'disabled':''}>${clients.map(c=>option(c.id,c.name,x.company)).join('')}</select>`)}
 ${field('날짜',input('date','date',x.date,'required min="2000-01-01" max="2100-12-31"'))}
 ${field('구분',`<select name="kind" ${event?'disabled':''}>${(isEvent?kinds:logKinds).map(k=>option(k,k,x.kind)).join('')}</select>`)}
 ${isEvent?field('시간',input('time','time',x.time)):field('기업 담당자 / 부서 (선택)',input('owner','text',x.owner??(event?meetingContact(event):''),'maxlength="100"'))}
 ${isEvent?field('기업 담당자',input('manager','text',meetingContact(x),'list="company-contacts" maxlength="100" placeholder="선택 또는 직접 입력" autocomplete="off"')+'<datalist id="company-contacts"></datalist>',true)+teamField(x):''}
 ${isEvent?"":"<div class='full fixing' role='status'></div>"}
 ${!isEvent?`<div class="full journal-fields">
 ${field('미팅 내용',area('discussion',x.discussion??x.note,'placeholder="논의한 내용과 고객 반응"'),true)}
 ${field('고객 요청',area('request',x.request,'placeholder="요청 자료와 확인 사항"'))}
 ${field('후속 조치',area('followUp',x.followUp,'placeholder="예시) 만기 연장 비용 비교표 전달"'))}
 ${event&&journal?`<label class="field full">미팅 후 단계<select name="resultStage">${option('','현재 단계 유지 / '+(stages[state.pipeline[event.company]?.stage]||'미확인'),selectedStage)}${stages.map((s,i)=>option(i,s,selectedStage)).join('')}</select></label>`:''}
 <div class="full follow-control">
  <label><input name="addTask" type="checkbox" ${x.followTask||!x.followUp?'checked':''}> 후속 조치를 해야 할 일에 추가</label>
  <label>기한 ${input('due','date',x.followTask?.due,'min="2000-01-01" max="2100-12-31"')}</label>
 </div></div>`:
 field('일정 메모 (선택)',area('note',x.note),true)}
 ${isEvent?field('준비 메모 (선택)',area('question',x.question),true):''}
 ${isEvent?`<label class="full"><input name="done" type="checkbox" ${x.done?'checked':''}> ${completionLabel(x)}</label>`:event&&!finishing?`<label class="full"><input type="checkbox" name="complete" ${event.done||!original?'checked':''}> ${completionLabel(event)}</label>`:''}
 </div><div class="form-error" role="alert"></div><div class="actions">${finishing?'<button type="button" class="btn" data-skip-log>일지 없이 완료</button>':original?button('삭제','delete','danger'):''}<button type="submit" class="btn primary">${finishing?'일지 저장 후 완료':'저장'}</button></div></form>`;
 modal.showModal();
 const form=modal.querySelector('form');
 if(isEvent){
  const {assignees:input,manager,company}=form.elements;
  const list=form.querySelector('#company-contacts');
  const populate=()=>list.replaceChildren(...contactsOf(company.value).map(p=>new Option('',contactLabel(p))));
  populate();
  let previous=company.value;
  const sync=()=>form.querySelectorAll('[data-person]').forEach(b=>b.setAttribute('aria-pressed',String(teammates({assignees:input.value}).includes(b.dataset.person))));
  company.addEventListener('change',()=>{
   if(input.value===salesperson(previous))input.value=salesperson(company.value);
   previous=company.value;
   manager.value='';
   populate();
   sync();
  });
  input.addEventListener('input',sync);
  form.addEventListener('click',e=>{
   const b=e.target.closest('[data-person]');
   if(!b)return;
   e.preventDefault();
   const names=new Set(teammates({assignees:input.value}));
   const n=b.dataset.person;
   if(names.has(n))names.delete(n);else names.add(n);
   input.value=[...names].join(', ');
   sync();
  });
 }
 function commitMeeting(){
  const i=state.events.findIndex(r=>r.id===event.id);
  const completed={...event,manager:meetingContact(event),done:true,completedOn:form.elements.date.value&&form.elements.date.value<=today?form.elements.date.value:today};
  syncEventLinks(state.events[i],completed);
  if(i<0){attachDraft(completed);state.events.push(completed)}else state.events[i]=completed;
  if(active==='calendar'){selected=event.date;month=selected.slice(0,7)}
 }
 form.querySelector('[data-skip-log]')?.addEventListener('click',()=>{
  commitMeeting();
  modal.close();const ok=save();render();toast(ok?'방문 완료':'현재 화면에만 적용됩니다.');
 });
 if(!isEvent){
  const {kind,discussion,request,followUp,addTask,due}=form.elements;
  function syncFollow(){
   const visible=kind.value==='미팅'&&!!followUp.value.trim();
   form.querySelector('.follow-control').hidden=!visible;
   due.disabled=!visible||!addTask.checked;
   due.parentElement.hidden=due.disabled;
  }
  followUp.addEventListener('input',syncFollow);
  addTask.addEventListener('change',syncFollow);
  function syncKind(){
   const meeting=kind.value==='미팅';
   syncFollow();
   discussion.parentElement.firstChild.textContent=meeting?'미팅 내용':'기록 내용';
   discussion.placeholder=meeting?'논의한 내용과 고객 반응':'';
   for(const input of [request,followUp])input.parentElement.hidden=!meeting&&!input.value;
  }
  kind.addEventListener('change',syncKind);
  syncKind();
 }
 const getFixing=isEvent?null:trackFixing(form,original);
 form.addEventListener('submit',async e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(form));for(const k of Object.keys(data)) if(typeof data[k]==='string')data[k]=data[k].trim();
  if(!isEvent)data.note=[data.discussion,data.request&&'고객 요청\n'+data.request,data.followUp&&'후속 조치\n'+data.followUp].filter(Boolean).join('\n\n');
  if(!isEvent&&(event?x.kind:data.kind)!=='미팅'){
   data.discussion=data.request=data.followUp=null;
  }
  if(!isEvent&&event&&data.resultStage&&!finishing&&!data.complete){
   modal.querySelector('.form-error').textContent='영업 단계를 변경하려면 미팅을 완료해 주세요.';return;
  }
  if(!isEvent&&event&&data.resultStage&&!data.note)data.note='영업 단계 변경 / '+stages[Number(data.resultStage)];
  if(isEvent?!data.title:!data.note){modal.querySelector('.form-error').textContent=isEvent?'일정 제목을 입력해 주세요.':'기록 내용을 입력해 주세요.';return}
  if(isEvent){
   data.done=Boolean(data.done);
   data.assignees=teammates(data).join(', ');
   data.managerId=contactsOf(data.company).find(p=>contactLabel(p)===data.manager)?.id;
  }
  else{
   if(form.dataset.saving)return;
   form.dataset.saving='1';
   form.querySelectorAll('input,select,textarea,button:not([data-act=close])').forEach(el=>el.disabled=true);
   data.fixing=await getFixing();
   if(!modal.open||!form.isConnected)return;
  }
  if(event){
   data.company=event.company;
   data.kind=x.kind;
   data.eventId=event.id;
   if(finishing)commitMeeting();
   else{
    event.manager=meetingContact(event);
    event.done=Boolean(data.complete);
    if(event.done)event.completedOn=data.date>today?today:data.date;
    else delete event.completedOn;
   }
   delete data.complete;
  }
  const item={...original,...data,id:original?.id||(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2))};
  if(!isEvent){
   item.loggedAt=original?.loggedAt||Date.now();
   if(item.addTask&&item.kind==='미팅'&&item.followUp){
    item.followTask={id:'journal-'+item.id,logId:item.id,title:item.followUp,due:item.due||'',
     done:!!original?.followTask?.done&&original.followUp===item.followUp};
   }else delete item.followTask;
   delete item.due;
   delete item.addTask;
  }
  if(!isEvent&&event&&item.resultStage){
   const stage=Number(item.resultStage);
   if(finishing||event.done){
    updatePlan(event.company,{stage});
    item.recordedStage=stage;
   }
  }
  delete item.resultStage;
  if(isEvent&&original?.company!==item.company)delete item.sampleOwner;
  if(isEvent&&!item.done)delete item.completedOn;
  if(isEvent&&item.kind==='미팅'&&item.done&&!original?.done)return finishMeeting(item);
  if(isEvent)syncEventLinks(original,item);
  if(isEvent&&!original)attachDraft(item);
  state[key]=original?state[key].map(r=>r.id===id?item:r):[...state[key],item];
  if(active==='clients'&&item.company!==clientId){clientId=item.company;history.replaceState(null,'','#clients/'+clientId)}

  if(isEvent&&active==='calendar'){selected=item.date;month=item.date.slice(0,7)}
  modal.close();const ok=save();render();toast(ok?(item.followTask?'일지와 해야 할 일을 저장했습니다.':!isEvent&&!data.fixing?'환율 없이 기록을 저장했습니다.':'저장했어요.'):'현재 화면에만 반영했어요. 브라우저 저장은 차단돼 있어요.');
 });
 modal.querySelector('[data-act=delete]')?.addEventListener('click',()=>{
  const linkedLog=isEvent&&state.logs.some(l=>l.eventId===id);
  const hasResources=isEvent&&state.briefs[original.company]?.meetings?.['event:'+id]?.resources?.length;
  if(!window.confirm(original?.followTask?'이 일지와 연결된 할 일을 함께 삭제할까요?':linkedLog||hasResources?'일정과 연결된 영업 일지, 준비 자료와 후속 할 일도 함께 삭제할까요?':'이 기록을 이 브라우저에서 삭제할까요?'))return;
  if(linkedLog)state.logs=state.logs.filter(l=>l.eventId!==id);
  if(isEvent){
   const meetings=state.briefs[original.company]?.meetings;
   if(meetings)delete meetings['event:'+id];
  }
  state[key]=state[key].filter(r=>r.id!==id);modal.close();const ok=save();render();toast(ok?'삭제했어요.':'현재 화면에서만 삭제했어요. 브라우저 저장은 차단돼 있어요.');
 });
}
modal.addEventListener('click',e=>{
 if(e.target===modal&&modal.querySelector('.event-peek'))modal.close();
});
modal.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});else $('#main').focus({preventScroll:true})});
document.addEventListener('click',e=>{
 if($('#client-results')&&!e.target.matches('#client-search input'))$('#client-results').hidden=true;
 if(e.target.closest('#filing-browse'))filingChoices($('#filing-choices').hidden);
 if(e.target.matches('.filing-finder #company-search'))filingChoices(true);
 const b=e.target.closest('[data-act]');if(!b)return;const {act,id}=b.dataset;
 if(act==='jump'){
  const title=document.getElementById(b.getAttribute('aria-controls'));
  title.focus({preventScroll:true});
  title.scrollIntoView({block:'start'});
  return;
 }
 if(act==='hh-marks'){
  lastFocus=b;
  modal.innerHTML=KitHybeHedge.evidence();
  modal.showModal();
  modal.scrollTop=0;
  return;
 }
 if(act==='filing-sources'){
  lastFocus=b;
  modal.innerHTML=KitDisclosures.log(id);
  modal.showModal();
  return;
 }
 if(act==='plan-ent'){
  const d=ent.fact(id);
  return planEditor(id,{title:ent.label+' / '+d.policy,href:ent.compareLink(id)+'/policy'});
 }
 if(act==='attach-policy'&&ent.fact(id))return materialPicker('',id,KitStrategyPeers.capture(id));
 if(act==='attach-ent'){
  const profile=b.closest('.en-profile');
  if(b.hasAttribute('data-compare-periods')||profile&&KIT_ENT_DATA[id]?.annualFx){
   const periods=ent.materials(id,profile?Number(profile.dataset.index):1);
   return materialPicker('',id,periods[0].material,periods);
  }
  return materialPicker('',id,ent.capture(id,Number(b.closest('[data-en]').dataset.index)));
 }
 if(act==='attach-source')return materialPicker(id,b.dataset.company||signalCompany);
 if(act==='team-slice'){
  teamFilter=id;
  $('.team-board').outerHTML=teamBoard();
  $('.team-slices [aria-pressed=true]').focus({preventScroll:true});
  return;
 }
 if(act==='plan'){
  const root=b.closest('[data-ins]');
  const source=b.dataset.sourceId;
  const signal=source&&candidates(true).find(x=>x.id===source);
  const material=root?insights.capture(root):null;
  return planEditor(id,material?{title:material.title+'\n'+material.note,href:material.filing}:signal?{title:signal.title,href:'#signals/all/'+encodeURIComponent(signal.id)}:null);
 }
 if(act==='attach-sim'){
  const extra=Calc.capture(b.form);
  if(extra)materialPicker('',clientId,extra);
  return;
 }
 if(act==='attach-dart')return materialPicker('',id,insights.capture(b.closest('[data-ins]')));
 if(act==='attach-case')return materialPicker('',clientId);
 if(act==='person')return personEditor(id);
 if(act==='edit-todos'){
  const form=$('#todo-form');
  form.hidden=!form.hidden;
  b.setAttribute('aria-expanded',String(!form.hidden));
  b.textContent=form.hidden?'편집':'닫기';
  if(!form.hidden)form.elements.task.focus();
  return;
 }
 if(act==='drop-task'){
  desk().tasks=desk().tasks.filter(t=>t.id!==id);
  if(!save())toast('저장 실패');
  return render();
 }
 if(act==='rel-delete'){
  if(confirm('이 일정과 해당 연락 이력을 삭제할까요?')){
   state.relations=state.relations.filter(r=>r.id!==id);
   commitRelation();
  }
  return;
 }
 if(['rel-new','rel-record','rel-edit','rel-history'].includes(act))return relationDialog(act,id);
 if(act==='register-client'){
  lastFocus=b;
  modal.innerHTML=`<form><div class="panel-h"><h2 id="dialog-title">기업 등록</h2>${button('닫기','close')}</div>
   <label class="field">기업명<input name="firmName" autocomplete="off" required maxlength="64" placeholder="기업명 입력"></label>
   <div class="actions"><button class="btn primary">등록</button></div></form>`;
  modal.querySelector('form').onsubmit=ev=>{
   ev.preventDefault();
   const value=ev.target.elements.firmName.value.trim();
   if(!value)return;
   let client=clients.find(c=>[c.name,...(c.alias||"").split(" ")].some(v=>clientKey(v)===clientKey(value)));
   if(!client){
    client={id:crypto.randomUUID(),name:value};
    clients.push(client);
    state.customClients.push(client);
    if(!save())toast('현재 화면에만 적용됩니다.');
   }
   modal.close();
   location.hash='clients/'+client.id;
  };
  modal.showModal();
  return;
 }
 if(act==='override-all'&&confirm('기업별 추천 설정을 지우고 전체 기본값을 사용할까요?')){state.preferences={all:rules('all')};save();render()}
 if(act==='inherit'){delete state.preferences?.[$('#weights').dataset.scope];save();render()}
 if(act==='reset-strategy'){
  const field=$('.strategy-text textarea');
  field.value=context(clients.find(c=>c.id===clientId)).defaultPlays.join('\n');
  field.focus();
 }
 if(act==='finish-task'){
  const task=tasksFor(b.dataset.company).find(t=>t.id===id);
  if(!task)return;
  task.done=true;
  if(!save()){task.done=false;toast('저장 실패');return}
  render();
  return;
 }
 if(act==='toggle-done'||act==='meeting-result'){
  const event=state.events.find(r=>r.id===id);
  if(!event)return;
  if(act==='meeting-result')return edit('log',state.logs.find(l=>l.eventId===id)?.id,event);
  if(event.kind==='미팅'&&!event.done)return finishMeeting(event);
  event.manager=meetingContact(event);
  event.done=!event.done;
  if(!event.done)delete event.completedOn;
  else event.completedOn=event.date>today?today:event.date;
  const ok=save();
  if(modal.open)modal.close();
  render();
  toast(ok?(event.done?completionLabel(event):'완료를 취소했습니다.'):'현재 화면에만 적용됩니다.');
 }
 if(act==='show-map'){
  const frame=b.nextElementSibling;
  frame.src=frame.dataset.src;
  frame.hidden=false;
  b.remove();
 }
 if(act==='event-peek')return previewCustomerEvent(b);
 if(act==='preview')previewEvent(id);
 if(act==='close')modal.close();
 if(act==='new-note')edit('note');
 if(['currency','span','bands','ma-days'].includes(act)){
  if(act==='currency'){currency=id;labCompany=''}
  else if(act==='span')span=Number(id);
  else if(act==='ma-days'){
   maDays=Number(id);
   try{localStorage.setItem('kit-ma-days',id)}catch{}
  }else bands=!bands;
  refreshRates(true);
  $(`#rates [data-act="${act}"]`+(act==='bands'?'':'[aria-pressed=true]')).focus({preventScroll:true});
 }
 if(act==='new-event'||act==='edit-event')edit('event',id);
 if(act==='new-log'||act==='edit-log')edit('log',id);
 if(act==='day'){selected=id;month=id.slice(0,7);render();$(`.day[data-id="${id}"]`)?.focus()}
 if(act==='today'){selected=today;month=today.slice(0,7);render();$('[data-act=today]')?.focus()}
 if(act==='prev'||act==='next'){const [y,m]=month.split('-').map(Number);month=dayStr(y,m-1+(act==='prev'?-1:1),1).slice(0,7);selected=month+'-01';render();$(`[data-act=${act}]`)?.focus()}
 if(act==='peer-mode'&&peerMode!==id){
  const currentSector=sector;
  const focus=id==='strategy'&&currentSector?window.KIT_ANNUAL.find(c=>c.sector===currentSector):null;
  history.replaceState(null,'',focus?fieldwork.sectorLink(focus.code):'#filings/compare/'+id);
  readRoute();
  if(id!=='usd'&&window.KIT_ANNUAL.some(c=>c.sector===currentSector))sector=currentSector;
  render();
  $(`[data-act=peer-mode][data-id="${id}"]`).focus({preventScroll:true});
 }
 if(act==='peer-metric'){
  metric=id;$('#demo-filings').innerHTML=peerView();
  $(`[data-act=peer-metric][data-id="${id}"]`).focus({preventScroll:true});
 }
 if(act==='favorite'){
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  try{localStorage.setItem(favoritesKey,JSON.stringify([...favorites]))}catch{toast('현재 화면에만 적용됩니다.')}
  if(filingMode==='favorites'){
   refreshFilings(!!b.closest('#filing-choices'));
   ($('#filing-choices:not([hidden]) .disc-company.active')||$('#filing-browse')).focus({preventScroll:true});
  }else{
   b.closest('.public-row').outerHTML=publicRow(directory.find(c=>c.id===id));
   $(`[data-act=favorite][data-id="${id}"]`)?.focus({preventScroll:true});
  }
 }
 if(act==='company'){
  if(filingMode==='favorites'&&b.closest('.watch'))return companyPeek(id,b);
  if(b.closest('.quick-watch')){location.hash='#filings/overview/'+id;return}
  if(id==='352820'&&company!==id&&!filingFilter){reportUnitCode='USD';reportMove=-10}
  company=id;
  refreshFilings(false);
  $('#filing-browse').focus({preventScroll:true});
  if($('.filing-main').getBoundingClientRect().top<0)$('.filing-main').scrollIntoView({block:'start'});
 }
 if(act==='sem-ccy'){
  semCcy=id;
  history.replaceState(null,'','#filings/'+filingMode+'/sem/'+id);
  $('.filing-main .evidence').outerHTML=semCase();
  $(`[data-act=sem-ccy][data-id="${id}"]`)?.focus({preventScroll:true});
 }
 if(act==='go-prefs'){e.preventDefault();isV3()?$('.prefs').showPopover():$('.prefs').scrollIntoView({block:'center'});return}
 if(act==='signal-list'){
  $('.wire-row.selected')?.focus({preventScroll:true});
  $('.signal-ledger').scrollIntoView({block:'start'});
  return;
 }
 if(act==='signal-open'){signalFocus=id;history.replaceState(null,'',signalPath(signalFilter,id));$('#signal-body').innerHTML=signalBody();$('[data-act=signal-open][aria-pressed=true]')?.focus({preventScroll:true});$('.wire-preview')?.scrollIntoView({block:innerWidth<=860?'start':'nearest'})}
 if(act==='event-remind'){
  const item=ranked(active==='dashboard'?'':signalCompany).find(x=>x.id===id&&(x.kind==='뉴스'||!ended(x)));
  if(item)relationDialog(act,'',item);
  return;
 }
 if(act==='signal-save'){const saved=state.savedSignals.includes(id);state.savedSignals=saved?state.savedSignals.filter(x=>x!==id):[...state.savedSignals,id];const ok=save();render();$('[data-act=signal-save]')?.focus();toast(ok?(saved?'보관을 해제했습니다.':'자료를 보관했습니다.'):'이 화면에만 반영했습니다.')}

});
document.addEventListener('input',e=>{
 if(e.target.matches('#client-search input')){
  const q=clientKey(e.target.value);
  const section=location.hash.split('/')[2];
  const found=clients.filter(c=>[c.name,c.alias,c.sector].some(v=>clientKey(v).includes(q))).sort((a,b)=>Number(clientKey(b.name)===q)-Number(clientKey(a.name)===q));
  const box=$('#client-results');
  box.hidden=!q;
  box.innerHTML=found.map(c=>`<a href="#clients/${c.id}${Object.hasOwn(profileTabs,section)?'/'+section:''}">${esc(c.name)}</a>`).join('')||'<p>검색 결과 없음</p>';
 }
 if(e.target.id==='company-search'){search=e.target.value;refreshFilings(!!search.trim())}
});
document.addEventListener('change',e=>{
 if(e.target.id==='examples'){state.hideExamples=!e.target.checked;save();$('#signal-body').innerHTML=signalBody()}

 if(e.target.id==='team-owner'){
  teamOwner=e.target.value;
  $('.team-board').outerHTML=teamBoard();
  $('#team-owner').focus({preventScroll:true});
 }
 if(e.target.id==='sim-company')location.hash='simulator/'+e.target.value;
 if(e.target.id==='client-picker'){
  const section=location.hash.split('/')[2];
  location.hash='clients/'+e.target.value+(section?'/'+section:'');
 }
 if(e.target.id==='signal-company'){signalCompany=e.target.value;history.replaceState(null,'',signalPath(signalFilter));signalFocus='';render()}
 if(e.target.id==='signal-view'){
  signalFilter=e.target.value;
  signalFocus='';
  history.replaceState(null,'',signalPath(signalFilter));
  $('#signal-body').innerHTML=signalBody();
 }
 if(e.target.id==='signal-kind'){signalKind=e.target.value;$('#signal-body').innerHTML=signalBody()}
 if(e.target.id==='peer-shock'){
  shock=Number(e.target.value);
  if(peerMode==='usd')metric='환율 영향';
  $('#demo-filings').innerHTML=peerView();$('#peer-shock').focus({preventScroll:true});
 }
 if(e.target.id==='report-metric'){
  reportMetric=e.target.value;
  $('.performance').outerHTML=performance(directory.find(c=>c.id===company));
  $('#report-metric').focus({preventScroll:true});
 }
 if(e.target.id==='ins-filter'){
  filingFilter=e.target.value;
  if(['USD','EUR','JPY'].includes(filingFilter))reportUnitCode=filingFilter;
  refreshFilings(!!filingFilter);
 }
 if(e.target.matches('[data-ins-unit],[data-ins-pct],[data-ins-filter]')){
  const root=e.target.closest('.ins,[data-ins]');
  reportUnitCode=root.querySelector('[data-ins-unit]').value;
  reportMove=Number(root.querySelector('[data-ins-pct]').value);
  const target=e.target.hasAttribute('data-ins-unit')?'unit':e.target.hasAttribute('data-ins-filter')?'filter':'pct';
  if(comparison){
   impactMode=root.querySelector('[data-ins-filter]').value;
   root.outerHTML=peerView();
  }else if(root.classList.contains('ds-part')){
   root.innerHTML=KitDisclosures.sensitivity(reportUnitCode,reportMove);
  }else root.outerHTML=insights.overview(root.dataset.ins,reportUnitCode,reportMove);
  history.replaceState(null,'','#filings/'+(comparison?'compare/impact':filingMode+'/'+company)+'/'+reportUnitCode+'/'+reportMove);
  const focus=target==='pct'&&root.classList.contains('ds-part')?root.querySelector('[aria-pressed=true]'):$('[data-ins-'+target+']');
  focus?.focus({preventScroll:true});
 }
 if(e.target.id==='market'){market=e.target.value;refreshFilings(!!market)}
 if(e.target.id==='sector'){
  sector=e.target.value;
  if(comparison&&peerMode==='strategy'){
   const focus=window.KIT_ANNUAL.find(c=>c.sector===sector);
   history.replaceState(null,'',focus?fieldwork.sectorLink(focus.code):'#filings/compare/strategy');
  }
  refreshFilings(!!sector);
 }
});
document.addEventListener('input',e=>{
 const form=e.target.closest('#weights');
 if(!form)return;
 const scope=form.dataset.scope;
 const values={regions:form.elements.regions.value.trim()};
 for(const k in factors){
  const bar=form.elements[k];
  values[k]=bar.valueAsNumber;
  bar.style.setProperty('--fill',bar.value/3*100+'%');
  bar.previousElementSibling.textContent=values[k].toFixed(1);
 }
 state.preferences={...state.preferences,[scope]:values};
 form.querySelector('[role=status]').textContent=save()?'자동 저장됨':'저장 차단  이 화면에만 적용';
 if(scope!=='all')form.previousElementSibling.textContent='추천 설정 / '+name(scope)+' 개별 설정';
 if(active==='signals'){
  signalFocus='';
  $('#signal-body').innerHTML=signalBody();
  history.replaceState(null,'',signalPath(signalFilter));
 }else{
  const temp=document.createElement('template');
  temp.innerHTML=clientsPage();
  for(const selector of ['#linked-stories','.account-stats']){
   const dest=$(selector),src=temp.content.querySelector(selector);
   if(dest&&src)dest.replaceWith(src);
  }
 }
});
document.addEventListener('submit',e=>{
 if(e.target.id==='client-search'){
  e.preventDefault();
  if(!$('#client-results').hidden)$('#client-results a')?.click();
  return;
 }
 if(e.target.id==='weights'){e.preventDefault();return}
 if(e.target.id!=='interests')return;
 e.preventDefault();
 state.interests={...state.interests,[clientId]:$('#topics').value.trim()};
 const ok=save();render();toast(ok?'관심 키워드를 저장했습니다.':'이 화면에서만 적용됩니다.');
});
function readRoute(){
 const [route,id,focus]=location.hash.slice(1).split('/');
 if(route==='clients'&&focus==='disclosure'&&(id==='sem'||publicFirm(id))){
  const code=location.hash.split('/')[3];
  const path=id==='sem'?'sem/'+(semFx.some(([k])=>k===code)?code:'USD'):'overview/'+id;
  history.replaceState(null,'','#filings/'+path);
  return readRoute();
 }
 if(route==='filings'){
  market=sector=search=filingFilter=impactMode='';
  comparison=id==='compare';
  if(comparison){
   const mode=['usd','strategy','impact'].includes(focus)?focus:'annual';
   if(mode!==peerMode)metric=mode==='usd'?'순노출액':'영업이익률';
   peerMode=mode;
   if(mode==='strategy')sector=window.KIT_ANNUAL.find(c=>c.code===location.hash.split('/')[3])?.sector||'';
  }
  filingMode=id==='favorites'?'favorites':'overview';
  const target=id==='sem'||focus==='009150'?'sem':focus;
  if(directory.some(c=>c.id===target))company=target;
  const currencyCode=id==='sem'?focus:location.hash.split('/')[3];
  reportUnitCode=['USD','EUR','JPY','ALL'].includes(currencyCode)?currencyCode:'USD';
  const move=Number(location.hash.split('/')[4]);
  reportMove=[-10,-5,-1,1,5,10].includes(move)?move:!comparison&&company==='352820'?-10:5;
  semCcy=semFx.some(([code])=>code===currencyCode)?currencyCode:'USD';
 }
 if(['clients','journal','simulator'].includes(route)&&id&&!firm(id)){
  history.replaceState(null,'','#dashboard');
  return;
 }
 if(route==='simulator'&&firm(id))clientId=id;
 if(route==='clients'||route==='journal'){
  if(firm(id))clientId=id;
  else history.replaceState(null,'','#clients/'+clientId);

 }
 if(route==='calendar'&&/^20\d{2}-\d{2}-\d{2}$/.test(id)&&Number.isFinite(Date.parse(id))&&dt(id,0)===id){selected=id;month=id.slice(0,7)}
 if(route==='signals'){
  signalCompany=firm(id)?id:'';
  signalFocus=candidates(true).find(x=>encodeURIComponent(x.id)===focus)?.id||'';const filter=location.hash.split('/')[3];signalFilter=['relations','priority','saved'].includes(filter)?filter:'all';signalKind='';
 }
}
function showTabStart(){
 if(active==='signals'&&location.hash==='#signals/settings'){isV3()?$('.prefs').showPopover():$('.prefs').scrollIntoView({block:'center'});return}
 if(active==='signals'&&location.hash.split('/')[2]&&$('.wire-preview')){
  $('.wire-preview').scrollIntoView({block:'start'});
  return;
 }
 $('#main').focus({preventScroll:true});
 // Keep the company name visible when opening meeting notes or the comparison.
 const focus=$('[data-hybe-futures] .hh-graph,.kb-journal,.strategy-peers table,.handoff-layout,.person-row:last-child');
 const start=focus&&focus.getBoundingClientRect().bottom+scrollY>innerHeight?$('.account-head .identity'):null;
 window.scrollTo({top:start?start.getBoundingClientRect().top+scrollY-12:0,left:0,behavior:'instant'});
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
 if(link?.hasAttribute('aria-controls')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  if(link.getAttribute('aria-expanded')==='false'||e.target.closest('.menu-chevron')||link.hash===location.hash){
   e.preventDefault();
   toggleMenu(link);
   return;
  }
 }

 if(link && link.hash===location.hash && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
  e.preventDefault();
  showTabStart();
 }
});
readRoute();
render();
if((active==='signals'&&location.hash.split('/')[2])||$('[data-hybe-futures],.kb-journal,.strategy-peers table,.handoff-layout,.person-row:last-child'))showTabStart();
})();
