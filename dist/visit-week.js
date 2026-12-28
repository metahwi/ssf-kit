// Demo appointments only. Real entries, changed dates, completed work and meeting attachments stay in place.
(()=>{
 'use strict';
 const hybe='352820';
 const isClosed=d=>['2026-12-25','2027-01-01'].includes(d)||[0,6].includes(new Date(d).getUTCDay());
 const workday=(d,dt)=>{
  while(isClosed(d))d=dt(d,1);
  return d;
 };
 const byId=(rows,id)=>rows?.find(r=>r.id===id);
 // The first walkthrough already exists in some browsers. Refresh only known sample fields.
 function upgradeHybe(s,seed){
  const h=s.hedges[hybe];
  if(h?.currency==='JPY'&&h.inflow===180000000&&h.outflow===60000000&&h.ratio===25&&
    h.method==='은행 선물환'&&h.source==='상담 메모'&&!h.target&&!h.tenor){
    s.hedges[hybe]=seed.hedges[hybe];
  }
  if(s.interests[hybe]==='일본, 엔화, 스포츠')s.interests[hybe]=seed.interests[hybe];
  const plan=s.pipeline[hybe];
  if(plan&&!plan.updated&&!plan.action&&!plan.history?.length&&plan.strategy?.startsWith('일본 공연 티켓 정산은')){
   Object.assign(plan,seed.pipeline[hybe]);
  }
  const brief=s.briefs[hybe];
  if(brief){
   const old={promises:'공연별 입출금 달력 공유',issues:'대관료 지급 전에 쓸 수 있는 엔화 잔액이 얼마인가요?'};
   for(const [k,v] of Object.entries(old))if(brief[k]===v)brief[k]=seed.briefs[hybe][k];
   if(!brief.handoverAt&&brief.handover?.startsWith('구단 초청 경기 운영 사례에 관심.'))brief.handover=seed.briefs[hybe].handover;
  }
  const replace=(rows,defaults,id,key,prefix)=>{
   const current=byId(rows,id),fresh=byId(defaults,id);
   if(!fresh||current?.company!==hybe||!current[key]?.startsWith(prefix))return;
   if(current.loggedAt||current.followTask||current.fixing||current.closed||current.history?.length)return;
   if((current.done&&!fresh.done)||current.assignees!=null)return;
   if(current.question&&fresh.question&&current.question!==fresh.question&&
      !/^(기존 JPY 선물환|대관료 지급 전에|운영 사례 자료를 받을|공연 대관료를 먼저 지급하고)/.test(current.question))return;
   Object.assign(current,fresh);
  };
  for(const [id,title] of Object.entries({
   past1:'일본 공연 정산 일정 점검',next1:'일본 공연 정산 일정 점검','interest-2':'지역 구단 초청 경기',
   'ent-352820-past':'공연장 비용 선지급 검토','ent-352820-next':'일본 투어 정산 지연',
   'ent-352820-follow':'정산이 2주 늦어질 때'
  }))replace(s.events,seed.events,id,'title',title);
  for(const [id,text] of Object.entries({
   call1:'일본 공연 티켓',meet1:'이번 투어 정산서',memo1:'구단 초청 경기',cycle1:'14일 간격으로 연락. 일본 공연',
   'ent-352820-note':'일본 공연 입금일','ent-352820-log':'대관료는 공연 전에'
  }))replace(s.logs,seed.logs,id,'note',text);
  for(const [id,title] of Object.entries({rel1:'일본 공연 정산 확인','ent-352820-check':'투어 정산 일정 재확인','ent-352820-forum':'일본 돔 경기장'}))
   replace(s.relations,seed.relations,id,'title',title);
  for(const p of s.desks[hybe]?.people||[]){
   const fresh=byId(seed.desks[hybe].people,p.id);
   if(!fresh||p.history?.length!==1||!['엔화 지급과 공연별 입금 일정 취합','구단 초청 경기 운영 사례에 관심. 입장권 판매와 정산 사이에 며칠이 걸리는지 궁금하다고 하셨다.'].includes(p.memo))continue;
   p.history[0].memo=p.memo=fresh.memo;
  }
 }
 window.visitExamples=(s,today,dt,monday,demo,suggestions)=>{
  const day=n=>dt(monday,n);
  // The catalogue is rebuilt on navigation. Use the same dates as its saved alerts.
  const outings={
   'idea-041510':8,'idea-068270':10,'idea-352820':29,'idea-122870':16,
   'interest-0':11,'interest-1':9,'interest-2':15,'interest-3':10,
   'forum-011070':8,'forum-051910':10,'forum-003230':9,'forum-035900':14,'forum-267260':15
  };
  const launch=monday==='2026-12-28';
  if(launch||s.decemberWeek){
   for(const e of suggestions){
    if(Object.hasOwn(outings,e.id))e.date=dt('2026-12-28',outings[e.id]);
    else if(e.date>='2026-12-28')e.date=workday(e.date,dt);
   }
  }
  if(s.usdVisits&&(!launch||s.decemberWeek===3))return;
  const seed=window.salesSeed(today,dt);
  seed.ideaStart=s.ideaStart;
  window.seedEntertainment(seed,today,dt,monday);
  if(!s.usdVisits){
   if(demo)upgradeHybe(s,seed);
   else{
    const reminder=byId(s.relations,'sample-rel1');
    if(reminder?.kitSample&&reminder.title==='일본 공연 정산 확인'&&!reminder.history?.length&&!reminder.closed){
     const {title,memo}=byId(seed.relations,'rel1');
     Object.assign(reminder,{title,memo});
    }
   }
   for(const [id,old,title] of [
    ['todo1','공연별 입출금 달력 공유','달러 수취 및 지급 일정 확인'],
    ['ent-352820-task','엔화 잔액표에 대관료 선지급일 반영','엔터 4사 환위험 관리 공시 대조'],
    ['followup-352820','일본 공연 정산일 변경 여부 확인','달러 헤지 비율별 손익 비교 준비']
   ]){
    const task=byId(s.desks[hybe]?.tasks,id);
    if((demo||task?.kitSample)&&task?.title===old&&!task.done)task.title=title;
   }
   s.usdVisits=true;
  }
  if(!launch)return;
  const revisiting=!!s.decemberWeek;
  const previousWeekVersion=s.decemberWeek;
  s.decemberWeek=3;
  if(!revisiting){
   // Keep generated history before the holiday and out of the live schedule, even on a late first load.
   const history={'past1':-11,'ent-352820-past':-5,'past0':-6,'ent-122870-past':-6,
    'walk-041510-meeting2':-4,'walk-068270-meeting2':-4};
   for(const [id,n] of Object.entries(history)){
    const event=byId(s.events,id);
    if(!event?.done||event.assignees!=null||(!demo&&!event.kitSample))continue;
    if(id!=='past1'&&id!=='ent-352820-past'&&event.date<day(-3))continue;
    if(!id.startsWith('walk-')&&event.title!==byId(seed.events,id)?.title)continue;
    const log=s.logs.find(l=>l.eventId===id);
    if(!log||log.loggedAt||log.followTask)continue;
    event.date=event.completedOn=log.date=day(n);
   }
  }
  // All dates below are relative to Monday 28 December. Nothing is booked on 1–3 January.
  const appointments=[
   ['celltrion-monday','068270',0,'10:00','윤지수','유럽 법인 유로화 회수 일정 검토','회수 예정표와 유로 지급일 대조'],
   ['visit-noodle','004370',15,'15:00','서지훈','밀 수입대금과 달러 매입 시점 검토','발주가 확정된 물량의 송금일과 예산 환율 확인'],
   ['next1',hybe,1,'14:00','윤지수','달러 환노출과 환헤지 방안 검토','자금팀 미팅 / 달러 환전 예정액 확인 및 헤지 비율별 손익 비교'],
   ['ent-122870-next','122870',2,'15:00','서지훈','일본 법인 엔화 상환과 정산금 회수 검토','상환일까지 실제로 쓸 수 있는 엔화 확인'],
   ['next2','041510',3,'10:00','오현우','투어 정산금 부분 청산 검토','공연 정산액 변경에 따른 달러 매도 계약 점검'],
   ['visit-ls','010120',3,'14:00','윤지수','유럽 납품 잔금과 유로 매도 일정 확인','검수 시점에 따른 유로 입금일 확인'],
   ['next0','009150',3,'16:00','서지훈','달러 수취액과 헤지 손익 보고','부품 대금으로 다시 쓸 달러와 환전할 금액 구분'],
   ['visit-electronic','011070',14,'10:30','서지훈','북미 납품 잔금과 달러 매도 만기 검토','검수 전후 입금일에 맞춰 만기별 견적 비교']
  ];
  for(const [id,company,n,time,manager,title,note] of appointments){
   const date=day(n);
   let event=byId(s.events,id);
   // Only move untouched appointments from the previous demo. Never recreate deleted ones.
   if(revisiting){
    if(id==='visit-noodle'&&(!event?.kitSample||event.question!==note||
       s.briefs[company]?.meetings?.['event:'+id]||s.logs.some(l=>l.eventId===id)))continue;
    const original=id==='visit-noodle'?[0,'15:00']:previousWeekVersion===true&&
     {next0:[1,'10:30'],'visit-electronic':[2,'10:30']}[id];
    if(!original||event?.date!==day(original[0])||event.time!==original[1]||event.kind!=='미팅'||
       event.manager!==manager||event.note!==note||event.venue||event.assignees!=null)continue;
   }
   if(!event){
    if(s.events.some(e=>e.company===company&&e.date===date&&e.kind==='미팅'))continue;
    event={id,company,kind:'미팅',manager,date,time,title,note,kitSample:true,done:false,
     question:byId(seed.events,id)?.question||note};
    s.events.push(event);
   }
   if((!demo&&!event.kitSample)||event.done||event.company!==company||event.title!==title)continue;
   if(event.assignees!=null&&!(id==='celltrion-monday'&&event.assignees==='윤지수'))continue;
   Object.assign(event,{date,time,note});
   if(id==='next1'&&event.question===byId(seed.events,id).question)
    event.question='확정된 달러 수취액 중 원화로 바꿀 금액과 시점은 언제 정해지나요?\n이미 환율을 정해 둔 금액이나 내부 헤지 기준이 있나요?';
   if(date<today&&(demo||event.kitSample))Object.assign(event,{done:true,completedOn:date});
  }
  if(previousWeekVersion===2)return;
  // Older walkthroughs used dates relative to the first visit, sometimes in this same week.
  const overflow={'walk-041510-call':8,'walk-068270-call':9,'profile2-041510-plan1':10,'profile2-068270-plan1':11};
  for(const e of s.events){
   if(e.kitSample&&Object.hasOwn(overflow,e.id)&&!e.done&&e.assignees==null&&e.date>=monday&&e.date<day(7))
    e.date=day(overflow[e.id]);
  }
  // The personal dashboard keeps its example journals in the sample overlay.
  if(!demo){
   for(const [id,company,n] of appointments){
    if(n>4||!byId(s.events,id)?.kitSample||s.logs.some(l=>l.company===company&&l.kind==='미팅'))continue;
    if(s.events.some(e=>e.company===company&&!e.kitSample))continue;
    const entry=seed.logs.filter(l=>l.company===company&&l.kind==='미팅').sort((a,b)=>b.date.localeCompare(a.date))[0];
    if(entry)s.logs.push({...entry,id:'sample-'+entry.id,kitSample:true,eventId:undefined,date:company===hybe?day(-5):entry.date>=day(-3)?day(-6):entry.date});
   }
  }
  if(revisiting)return;
  // Keep follow-up calls, other walkthroughs and sample outings out of the holiday break.
  const defer={
   'profile2-068270-plan0':7,'profile2-041510-plan0':7,'walk-068270-next':8,'walk-041510-next':9,
   'ent-352820-follow':7,'ent-352820-next':10,'ent-122870-follow':8,
   ...outings
  };
  for(const e of s.events){
   if(!(demo||e.kitSample)||e.done||e.assignees!=null)continue;
   if(Object.hasOwn(defer,e.id))e.date=day(defer[e.id]);
   else if(e.demo||e.kitSample)e.date=workday(e.date,dt);
  }
  for(const [key,n] of Object.entries({'011070':2,'051910':3,'003230':7})){
   const plan=s.pipeline[key];
   if(demo&&plan?.action?.id==='action-'+key&&!plan.action.done&&!plan.history?.length)plan.action.due=day(n);
  }
  if(demo){
   const r=byId(s.relations,'ent-122870-check');
   if(r?.title==='일본 법인 상환일 확인'&&!r.history?.length&&!r.closed){
    const {title,memo}=byId(seed.relations,r.id);
    Object.assign(r,{title,memo});
   }
  }
  const reminders={
   rel1:1,'occasion-011070':2,'ent-122870-check':2,'occasion-051910':3,rel0:3,rel2:9,
   'ent-352820-check':7,'occasion-035900':8,'occasion-003230':9,'occasion-267260':10,'occasion-068270':11
  };
  for(const r of s.relations){
   if(!(demo||r.kitSample)||r.closed||r.history?.length)continue;
   if(!r.kitSample&&!/^rel[0-2]$/.test(r.id))continue;
   const id=r.id.replace(/^sample-/,'');
   const suggestion=r.sourceId&&suggestions.find(x=>'event-'+x.id===r.sourceId);
   if(suggestion)r.date=suggestion.date;
   else if(Object.hasOwn(reminders,id))r.date=day(reminders[id]);
   else if(r.kitSample&&r.date>=monday)r.date=workday(r.date,dt);
   if(r.annual)r.monthDay=r.date.slice(5);
  }
 };
})();
