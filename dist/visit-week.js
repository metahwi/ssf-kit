// Demo appointments only. Real entries, changed dates, completed work and meeting attachments stay in place.
(()=>{
 'use strict';
 const hybe='352820';
 const {treasury,settlement}=window.hybeDecember;
 const isClosed=d=>['2026-12-25','2027-01-01'].includes(d)||[0,6].includes(new Date(d).getUTCDay());
 const workday=(d,dt)=>{
  while(isClosed(d))d=dt(d,1);
  return d;
 };
 const byId=(rows,id)=>rows?.find(r=>r.id===id);
 // Keep the walkthrough draft out of the journal and task list until the user saves.
 window.visitJournalDraft=(event,demo,currentStage)=>{
  if(!(demo||event.kitSample)||event.id!=='next1'||event.company!==hybe||event.kind!=='미팅'||
     event.date!=='2026-12-29'||event.time!=='14:00'||event.done)return;
  return {
   discussion:'1월 중순에 이사회 보고',
   request:'환리스크 검토 요청',
   followUp:'이사회 보고용 환헤지 비교표 초안 작성',
   followTask:{due:'2026-12-30'},
   suggestedStage:!currentStage||currentStage==='상품 소개'?'내부 검토':''
  };
 };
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
   if(current.edited||current.loggedAt||current.followTask||current.fixing||current.closed||current.history?.length)return;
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
 // Also migrate browsers that have already applied the December walkthrough.
 function upgradeBirthday(s,today,demo){
  const r=byId(s.relations,demo?'rel1':'sample-rel1');
  if(r?.company!==hybe||(!demo&&!r.kitSample)||r.closed||r.history?.length)return;
  const oldMemo='오후 미팅 전 연말 인사와 함께 새해 첫 자금회의 일정을 확인한다. 내부 검토 자료를 받을 분도 물어볼 것.';
  if(r.memo!==oldMemo)return;
  const birthday=window.hybeBirthday(today);
  // A previously edited title alone did not set the edited flag in demo mode.
  if(r.title===birthday.title){
   r.memo=birthday.memo;
   return;
  }
  if(r.edited||!/^자금팀장님? 연말 ?인사$/.test(r.title)||r.annual||r.monthDay||r.owner!=='윤지수'||r.lead!==14)return;
  const duplicate=s.relations.some(other=>other!==r&&other.company===hybe&&
   /^자금팀장님? 생일$/.test(other.title)&&!other.closed);
  if(duplicate)s.relations=s.relations.filter(item=>item!==r);
  else Object.assign(r,birthday);
 }
 // Some saved walkthroughs have the HYBE meeting in the plan only. Run this
 // independently of decemberWeek so those browsers get the same journal.
 function upgradeHybeJournal(s,demo){
  if(s.hybeJournalV1||!s.pipeline)return;
  s.hybeJournalV1=true;
  const plan=s.pipeline[hybe];
  const oldReason='자금팀에서 달러 환헤지 비율 50% 검토 중. 실제 거래 비율은 미확인.';
  if((demo||plan?.kitSample)&&plan?.reason===oldReason)delete plan.reason;

  const id=demo?'ent-352820-log':'sample-ent-352820-log';
  const log=byId(s.logs,id);
  if(log){
   if(log.company===hybe&&log.kitSample&&log.kind==='미팅'&&!log.loggedAt&&!log.edited&&!log.followTask&&
      log.discussion==='주요 통화는 달러. 자금팀과 환헤지 방안 논의. 환율 상승과 하락 시 손익을 함께 검토하기로 함.'&&
      log.request==='달러선물 헤지 비율별 손익 비교'&&log.followUp==='공시 자료로 달러선물 50% 헤지 가정 시 손익 비교표 준비'&&
      log.note===[log.discussion,log.request,log.followUp].join('\n'))Object.assign(log,window.hybeMeetingNote());
   return;
  }
  // Older personal dashboards skipped the example if there was even an
  // internal prep appointment. Do not attach a customer visit to that task.
  const visit=byId(s.events,'next1');
  if(demo||!visit?.kitSample||visit.company!==hybe||visit.kind!=='미팅'||visit.date!=='2026-12-29'||
     s.logs.some(l=>l.company===hybe&&l.kind==='미팅'))return;
  const personal=s.events.filter(e=>e.company===hybe&&!e.kitSample);
  if(personal.length&&personal.every(e=>e.kind==='내부 준비')){
   s.logs.push({id,company:hybe,kitSample:true,kind:'미팅',date:treasury,owner:'자금팀',...window.hybeMeetingNote()});
  }
 }
 // Move only the old walkthrough dates. Preserve edits, linked log IDs and any
 // later real activity, and never recreate a deleted meeting.
 function alignHybeHistory(s,demo){
  if(s.hybeDatesV1)return;
  s.hybeDatesV1=true;
  const oldTreasury='2026-12-23',oldSettlement='2026-12-17';
  for(const [eventId,logId,old,date] of [
   ['ent-352820-past','ent-352820-log',oldTreasury,treasury],
   ['past1','meet1',oldSettlement,settlement]
  ]){
   const event=byId(s.events,eventId),log=byId(s.logs,logId);
   if(!demo||event?.company!==hybe||event.kind!=='미팅'||!event.done||event.date!==old||
      (event.completedOn&&event.completedOn!==old))continue;
   if(log&&(log.company!==hybe||log.eventId!==eventId||log.date!==old))continue;
   event.date=event.completedOn=date;
   if(log)log.date=date;
  }
  const sample=byId(s.logs,'sample-ent-352820-log');
  if(!demo&&sample?.kitSample&&sample.company===hybe&&sample.kind==='미팅'&&!sample.eventId&&sample.date===oldTreasury)
   sample.date=treasury;
  for(const note of s.briefs?.[hybe]?.handoffNotes||[]){
   if(!note.kitSample)continue;
   if(note.at===Date.parse(oldTreasury+'T16:20:00+09:00'))note.at=Date.parse(treasury+'T16:20:00+09:00');
   if(note.at===Date.parse(oldSettlement+'T11:10:00+09:00'))note.at=Date.parse(settlement+'T11:10:00+09:00');
  }
  for(const person of s.desks?.[hybe]?.people||[]){
   const fromTeam=person.kitSample&&['sample-treasury-lead','sample-cash','sample-settlement'].includes(person.id);
   if(!fromTeam&&!(demo&&person.id==='person1'))continue;
   const original=person.history?.at(-2);
   if(original?.date===oldTreasury)original.date=original.team==='글로벌정산팀'?settlement:treasury;
  }
 }
 // Earlier browsers already have the Dec 15 visit. Only update its untouched sample wording.
 function clarifyHybeExposure(s,demo){
  const log=byId(s.logs,demo?'ent-352820-log':'sample-ent-352820-log');
  if(log?.kitSample&&log.company===hybe&&log.kind==='미팅'&&log.date===treasury&&
     !log.edited&&!log.loggedAt&&!log.followTask&&log.discussion==='자금팀장님이 달러 환헤지 비율을 50% 정도로 검토 중이라고 하심.'){
   const current=window.hybeMeetingNote();
   if(log.request===current.request&&log.followUp===current.followUp&&log.note===[log.discussion,log.request,log.followUp].join('\n'))
    Object.assign(log,current);
  }
  const handoff=s.briefs?.[hybe]?.handoffNotes?.find(n=>n.kitSample&&n.at===Date.parse(treasury+'T16:20:00+09:00'));
  if(handoff&&!handoff.edited&&handoff.text==='자금팀장과 달러 환헤지 50% 검토. 비율을 적용할 금액과 기존 계약은 미확인. 보고용 표에는 환율이 올랐을 때와 내렸을 때를 함께 표시할 것.')
   handoff.text=window.hybeDecember.handoff;
 }
 window.visitExamples=(s,today,dt,monday,demo,suggestions)=>{
  upgradeBirthday(s,today,demo);
  upgradeHybeJournal(s,demo);
  const day=n=>dt(monday,n);
  // The catalogue is rebuilt on navigation. Use the same dates as its saved alerts.
  const outings={
   'idea-041510':8,'idea-068270':10,'idea-352820':29,'idea-122870':16,
   'interest-0':11,'interest-1':9,'interest-2':15,'interest-3':10,
   'forum-011070':8,'forum-051910':10,'forum-003230':9,'forum-035900':14,'forum-267260':15
  };
  const launch=monday==='2026-12-28';
  if(launch||s.decemberWeek){
   alignHybeHistory(s,demo);
   clarifyHybeExposure(s,demo);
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
    if(reminder?.kitSample&&!reminder.edited&&reminder.title==='일본 공연 정산 확인'&&!reminder.history?.length&&!reminder.closed){
     Object.assign(reminder,window.hybeBirthday(today));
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
   const history={'past1':settlement,'ent-352820-past':treasury,'past0':day(-6),'ent-122870-past':day(-6),
    'walk-041510-meeting2':day(-4),'walk-068270-meeting2':day(-4)};
   for(const [id,date] of Object.entries(history)){
    const event=byId(s.events,id);
    if(!event?.done||event.assignees!=null||(!demo&&!event.kitSample))continue;
    if(id!=='past1'&&id!=='ent-352820-past'&&event.date<day(-3))continue;
    if(!id.startsWith('walk-')&&event.title!==byId(seed.events,id)?.title)continue;
    const log=s.logs.find(l=>l.eventId===id);
    if(!log||log.loggedAt||log.followTask)continue;
    event.date=event.completedOn=log.date=date;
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
    event.question='달러 수취액과 지급액, 기존 헤지 내역 확인 후 실제 환전액 기준으로 재계산.';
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
    if(s.events.some(e=>e.company===company&&!e.kitSample&&!(company===hybe&&e.kind==='내부 준비')))continue;
    const entry=seed.logs.filter(l=>l.company===company&&l.kind==='미팅').sort((a,b)=>b.date.localeCompare(a.date))[0];
    if(entry)s.logs.push({...entry,id:'sample-'+entry.id,kitSample:true,eventId:undefined,date:company===hybe?treasury:entry.date>=day(-3)?day(-6):entry.date});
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
   if(r&&!r.edited&&r.title==='일본 법인 상환일 확인'&&!r.history?.length&&!r.closed){
    const {title,memo}=byId(seed.relations,r.id);
    Object.assign(r,{title,memo});
   }
  }
  const reminders={
   'occasion-011070':2,'ent-122870-check':2,'occasion-051910':3,rel0:3,rel2:9,
   'ent-352820-check':7,'occasion-035900':8,'occasion-003230':9,'occasion-267260':10,'occasion-068270':11
  };
  for(const r of s.relations){
   if(!(demo||r.kitSample)||r.edited||r.closed||r.history?.length)continue;
   if(!r.kitSample&&!/^rel[0-2]$/.test(r.id))continue;
   const id=r.id.replace(/^sample-/,'');
   if(id==='rel1')continue; // Birthdays do not move with the demo schedule.
   const suggestion=r.sourceId&&suggestions.find(x=>'event-'+x.id===r.sourceId);
   if(suggestion)r.date=suggestion.date;
   else if(Object.hasOwn(reminders,id))r.date=day(reminders[id]);
   else if(r.kitSample&&r.date>=monday)r.date=workday(r.date,dt);
   if(r.annual)r.monthDay=r.date.slice(5);
  }
 };
})();

// Replace only untouched demo placeholders. Free-form notes, including real
// customer questions, keep their original text in the shared calendar field.
window.refreshMeetingExamples=(s,demo,today,dt,monday)=>{
 if(s.meetingNotesV1)return;
 const eventDefaults={
  "past0":"기존 USD 선물환은 어느 달에 만기가 몰려 있나요?",
  "next0":"입금이 다음 달로 밀린 건도 기존 선물환 만기에 포함됐나요?",
  "past1":"어느 법인에서 달러 대금을 받으시나요?",
  "next1":"확정된 달러 수취액 중 원화로 바꿀 금액과 시점은 언제 정해지나요?\n이미 환율을 정해 둔 금액이나 내부 헤지 기준이 있나요?",
  "past2":"기존 USD 선물환은 어느 달에 만기가 몰려 있나요?",
  "next2":"최근 세 번의 투어에서 최소 보장액은 언제 확정됐나요?",
  "past3":"기존 USD 선물환은 어느 달에 만기가 몰려 있나요?",
  "past4":"기존 EUR 선물환은 어느 달에 만기가 몰려 있나요?",
  "past5":"기존 EUR 선물환은 어느 달에 만기가 몰려 있나요?",
  "forum-011070":"검수가 늦어져도 예정일에 받는 계약금은 얼마인가요?",
  "forum-003230":"운임까지 포함하면 월초에 필요한 달러가 얼마인가요?",
  "forum-051910":"이번 발주에서 원화 예산을 넘기는 환율을 정해 두셨나요?",
  "forum-267260":"중도금 중 지급일이 확정된 비율은 얼마인가요?",
  "forum-035900":"취소 수수료가 확정되는 날짜는 언제인가요?",
  "walk-041510-meeting0":"공연별 최소 보장액은 달러로 확정되나요?\n현지 대관료는 어느 계좌에서 지급하나요?",
  "walk-041510-meeting1":"광고비 차감 한도는 얼마인가요?\n환불분은 언제 확정되나요?",
  "walk-041510-meeting2":"기존 선물환은 어느 달에 만기가 돌아오나요?",
  "walk-041510-next":"이번 정산서에서 추가 공제가 가능한 항목은 무엇인가요?\n입금액이 20% 줄면 어느 만기부터 조정할까요?",
  "walk-068270-meeting0":"법인별 매출 회수일은 언제인가요?\n월초에 먼저 나가는 비용은 얼마인가요?",
  "walk-068270-meeting1":"현지 잔액은 본사로 바로 보낼 수 있나요?\n도매상별 결제 기한은 같은가요?",
  "walk-068270-meeting2":"입금 지연 시 단기 차입 한도는 얼마인가요?",
  "walk-068270-next":"첫째 주에 사용할 수 있는 유로 잔액은 얼마인가요?\n입금이 2주 밀리면 어떤 지급 건부터 부족해지나요?",
  "profile2-041510-plan0":"추가 광고비 차감 후에도 최소 보장액이 유지되나요?",
  "profile2-041510-plan1":"정산액 감소 시 어떤 기준으로 매도 계약을 줄일까요?",
  "profile2-068270-plan0":"현지 운영비를 제외하고 즉시 이체 가능한 잔액은 얼마인가요?",
  "profile2-068270-plan1":"입금이 2주 지연되면 기존 선물환 인도일을 조정해야 하나요?",
  "ent-352820-past":"자금팀에서는 달러 환율이 움직일 때 어떤 지표를 보고하시나요?",
  "ent-352820-next":"달러 수취액 중 달러로 지급할 비용과 기존 헤지분을 제외하면, 언제 얼마를 원화로 바꾸실 예정인가요?",
  "ent-122870-past":"일본 공연 정산액 중 같은 법인의 엔화 차입 상환에 실제로 쓸 수 있는 금액과 날짜는 어떻게 되나요?",
  "ent-122870-next":"일본 공연 정산액 중 같은 법인의 엔화 차입 상환에 실제로 쓸 수 있는 금액과 날짜는 어떻게 되나요?"
 };
 const oldIssues={
  "009150":"입금이 다음 달로 밀린 건도 기존 선물환 만기에 포함됐나요?",
  "352820":"달러로 받는 대금 중 원화로 바꿀 금액과 시점은 언제 확정되나요?",
  "041510":"최근 세 번의 투어에서 최소 보장액은 언제 확정됐나요?",
  "004370":"선적일이 확정된 발주와 미확정 발주가 각각 몇 건인가요?",
  "010120":"이번 분기 검수 예정 건 중 날짜가 확정된 건은 몇 건인가요?",
  "068270":"현지 법인이 본사에 송금하는 요일이 정해져 있나요?"
 };
 const seed=window.salesSeed(today,dt);
 for(const e of s.events){
  if(!demo&&!e.kitSample)continue;
  if(!Object.hasOwn(eventDefaults,e.id))continue;
  if(e.question===eventDefaults[e.id]||e.id==='next1'&&e.question===oldIssues['352820']){
   e.question=e.id==='next1'?"달러 수취액과 지급액, 기존 헤지 내역 확인 후 실제 환전액 기준으로 재계산.":
    seed.events.find(row=>row.id===e.id)?.question||'';
  }
 }
 if(demo){
  for(const [id,q] of Object.entries(oldIssues)){
   const prep=s.briefs[id],plan=s.pipeline[id];
   if(prep?.issues===q)prep.issues=seed.briefs[id].issues;
   const memo=seed.logs.find(r=>r.company===id&&r.kind==='전화')?.note;
   if(plan?.strategy===memo+'\n'+q)plan.strategy=seed.pipeline[id].strategy;
  }
  seed.ideaStart=s.ideaStart||today;
  window.seedEntertainment(seed,today,dt,monday);
  const original='달러 환율 변동에 따른 3개년 세후손익 비교';
  const materials=seed.briefs['352820'].promises;
  if(s.briefs['352820']?.promises===original)s.briefs['352820'].promises=materials;
  const next=s.events.find(e=>e.id==='ent-352820-next');
  if(next?.note===original)next.note=materials;
  const prev=s.logs.find(l=>l.id==='ent-352820-log');
  if(prev&&!prev.loggedAt&&!prev.followTask&&prev.discussion==='자금팀과 달러 환위험 관리 기준을 검토했다. 환율이 오를 때와 내릴 때의 손익을 함께 비교하기로 했다.'&&
   prev.request===original&&prev.followUp==='자금팀과 달러 환전 예정액 및 기존 헤지 내역 확인'&&prev.note===prev.discussion+' '+prev.followUp+'.'){
   const {discussion,request,followUp,note}=seed.logs.find(l=>l.id===prev.id);
   Object.assign(prev,{discussion,request,followUp,note});
  }
 }
 s.meetingNotesV1=true;
};

// Older examples stored the salesperson in the calendar's customer field.
// Apply this after the date migrations, which identify untouched appointments
// by the original manager and the absence of an attendance list.
window.assignVisitTeam=(s,demo,contactLabel)=>{
 if(s.visitTeamV1)return;
 const jae='이재휘',jong='유종선';
 // Salesperson, old sample name, and a contact in the company's own directory.
 const accounts={
  '068270':[jae,'윤지수','조하늘','해외재무팀 차장'],
  '352820':[jae,'윤지수','김도윤','자금팀장'],
  '122870':[jae,'서지훈','한서진','자금팀 차장'],
  '041510':[jae,'오현우','한유진','재무팀장'],
  '010120':[jong,'윤지수','김도현','해외사업팀 부장'],
  '009150':[jae,'서지훈','이서진','자금팀 차장'],
  '004370':[jong,'서지훈','박민서','원료구매팀 과장'],
  '011070':[jong,'서지훈','','재무팀'],
  '003230':[jae,'윤지수'],
  '051910':[jae,'오현우'],
  '035900':[jae,'윤지수']
 };
 const oldName=(id,n)=>accounts[id]&&(n===accounts[id][1]||id==='068270'&&n==='오현우');
 const samples=new Set();
 for(const e of s.events){
  if(!demo&&!e.kitSample||e.demo||!accounts[e.company])continue;
  if(!/^(?:past[0-5]|next[0-2]|celltrion-monday|visit-(?:noodle|ls|electronic)|(?:walk|profile2|ent)-\d{6}-(?:meeting[0-2]|call|next|plan[01]|past|follow))$/.test(e.id))continue;
  const [staff,,person,position]=accounts[e.company];
  samples.add(e.company);
  // The personal dashboard stores examples separately. Keep its default
  // salesperson on the example, without creating a personal sales plan.
  if(!demo)e.sampleOwner=staff;
  if(e.assignees==null||e.id==='celltrion-monday'&&e.assignees==='윤지수')
   e.assignees=e.id==='next1'&&e.company==='352820'?[jae,jong].join(', '):staff;
  if(!oldName(e.company,e.manager))continue;
  const contacts=s.desks[e.company]?.people||[];
  const target=e.id==='past1'?'정해원':e.id==='ent-122870-past'?'이현수':person;
  const contact=contacts.find(p=>p.person===target);
  if(contact){
   e.managerId=contact.id;
   e.manager=contactLabel(contact);
  }else e.manager=contacts.length?'':[person,position].filter(Boolean).join(' ');
 }
 for(const [id,[staff]] of Object.entries(accounts)){
  const plan=s.pipeline[id],first=s.desks[id]?.owners?.[0];
  if(!demo&&!samples.has(id))continue;
  const sampleReview=first?.grade==='A'&&s.desks[id]?.owners?.[1]?.staff==='박준호'&&
   s.desks[id].people?.some(p=>p.id?.startsWith('walk-'+id+'-'));
  if(first&&oldName(id,first.staff)&&(demo||first.kitSample||sampleReview))first.staff=staff;
  if((demo||plan?.kitSample)&&oldName(id,plan?.owner)&&!plan.history?.some(h=>h.owner!==plan.owner))plan.owner=staff;
 }
 for(const r of s.relations){
  if(!demo&&!r.kitSample||r.edited||r.closed||r.history?.length||!oldName(r.company,r.owner))continue;
  if(/^(?:(?:sample-)?rel[0-2]|(?:ent|walk)-\d{6}-(?:check|forum|event|later))$/.test(r.id))
   r.owner=accounts[r.company][0];
 }
 s.visitTeamV1=true;
};
