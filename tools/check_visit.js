// Run with node tools/check_visit.js. No browser storage or network required.
const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){}};
for(const file of ['ent-data','ent','examples','visit-week'])require('../dist/'+file+'.js');
const monday='2026-12-28',hybe='352820';
const dt=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
function sample(today){
 const state=salesSeed(today,dt);
 extendSales(state,today,dt);
 seedPlans(state,today,dt);
 state.ideaStart=today;
 profileExamples(state,today,dt);
 profileFollowups(state,today,dt);
 seedEntertainment(state,today,dt,monday);
 return state;
}
const apply=(state,today)=>visitExamples(state,today,dt,monday,true,customerIdeas(state.ideaStart,dt));
for(const d of [0,1,2,3,4,5,6]){
 const today=dt(monday,d);
 const state=sample(today);
 apply(state,today);
 const week=state.events.filter(r=>r.date>=monday&&r.date<dt(monday,7));
 assert.deepEqual(Array.from({length:7},(_,i)=>week.filter(e=>e.date===dt(monday,i)).length),[1,1,1,3,0,0,0]);
 assert.equal(new Set(week.map(e=>e.company)).size,6);
 const event=week.find(r=>r.company===hybe);
 assert.equal(event.date,'2026-12-29');
 assert.equal(event.time,'14:00');
 assert.equal(event.done,d>1);
 assert.deepEqual(week.filter(e=>e.date===dt(monday,3)).map(e=>e.time).sort(),['10:00','14:00','16:00']);
 for(const e of week){
  assert.equal(e.kind,'미팅');
  assert.ok(state.logs.some(l=>l.company===e.company&&l.kind==='미팅'&&l.date<monday));
 }
 assert.match(event.question,/달러/);
 assert.equal(state.hedges[hybe].currency,'USD');
 for(const k of ['inflow','outflow','ratio','method'])assert.ok(state.hedges[hybe][k]==null);
 const history=[...state.logs,...state.events,...state.relations].filter(r=>r.company===hybe);
 assert.doesNotMatch(JSON.stringify([...history,state.pipeline[hybe],state.briefs[hybe],state.desks[hybe]]),/엔화|JPY|일본 공연/);
 assert.ok(state.relations.some(r=>r.company===hybe&&r.date===event.date));
 assert.ok(state.relations.every(r=>r.date<'2027-01-01'||r.date>'2027-01-03'));
 assert.ok(Object.values(state.pipeline).every(p=>!p.action||p.action.due<'2027-01-01'||p.action.due>'2027-01-03'));
 event.done=true;
 state.desks[hybe].tasks[0].done=true;
 const saved=structuredClone(state);
 apply(state,today);
 assert.deepEqual(state,saved);
}
// Reopen the previous version of the demo, including an older set of sample follow-ups.
const cached=sample(dt(monday,-9));
apply(cached,monday);
cached.decemberWeek=true;
const lookup=(s,id)=>s.events.find(e=>e.id===id);
Object.assign(lookup(cached,'next0'),{date:dt(monday,1),time:'10:30'});
lookup(cached,'visit-electronic').date=dt(monday,2);
lookup(cached,'profile2-041510-plan1').date=monday;
lookup(cached,'walk-068270-call').date=dt(monday,1);
const edited=structuredClone(cached);
lookup(edited,'next0').time='09:15';
lookup(edited,'profile2-041510-plan1').assignees='직접 수정';
lookup(edited,'walk-068270-call').done=true;
lookup(edited,'visit-electronic').assignees='추가 참석자';
edited.events=edited.events.filter(e=>e.id!=='next2');
const before=structuredClone(edited.events);
apply(edited,monday);
assert.deepEqual(edited.events,before);
apply(cached,monday);
assert.equal(lookup(cached,'next0').date,dt(monday,3));
assert.equal(lookup(cached,'visit-electronic').date,'2027-01-11');
assert.equal(cached.events.filter(e=>e.date>=monday&&e.date<dt(monday,7)).length,6);
const v2=sample(monday);
apply(v2,monday);
v2.decemberWeek=2;
lookup(v2,'visit-noodle').date=monday;
const modified=structuredClone(v2);
lookup(modified,'visit-noodle').note='직접 수정한 일정';
apply(modified,monday);
assert.equal(lookup(modified,'visit-noodle').date,monday);
apply(v2,monday);
assert.equal(lookup(v2,'visit-noodle').date,'2027-01-12');
assert.equal(lookup(v2,'next1').time,'14:00');
const old=sample(monday);
const edit={id:'user',company:hybe,title:'직접 입력',date:'2027-01-02',kind:'전화'};
old.events.push({...edit});
old.hedges[hybe]={currency:'EUR',inflow:123};
old.events.find(e=>e.id==='next1').assignees='동행';
old.events.find(e=>e.id==='next1').time='15:45';
old.briefs[hybe].meetings={'event:next1':{resources:[{title:'개별 자료'}]}};
apply(old,monday);
assert.deepEqual(old.events.find(e=>e.id==='user'),edit);
assert.equal(old.events.find(e=>e.id==='next1').time,'15:45');
assert.equal(old.hedges[hybe].currency,'EUR');
assert.equal(old.briefs[hybe].meetings['event:next1'].resources[0].title,'개별 자료');
console.log('HYBE USD, holiday schedule, reminders and user edits passed');

// Meeting prep should show the journal and keep handwritten calendar notes.
const notes=sample(monday);
apply(notes,monday);
const prepare=state=>refreshMeetingExamples(state,true,monday,dt,monday);
const eventFor=(s,id)=>s.events.find(e=>e.id===id);
const lastNote=notes.logs.find(l=>l.id==='ent-352820-log');
assert.match(lastNote.discussion,/자금팀장.*달러 노출액의 50% 정도로 검토 중/);
assert.equal(lastNote.note,[lastNote.discussion,lastNote.request,lastNote.followUp].join('\n'));
assert.equal(lastNote.date,'2026-12-15');
assert.equal(lastNote.eventId,'ent-352820-past');
assert.ok(!notes.pipeline[hybe].reason);
assert.equal(notes.hedges[hybe].ratio,undefined);
for(const e of notes.events)assert.doesNotMatch(e.question||'',/\?/);
for(const p of Object.values(notes.pipeline))assert.doesNotMatch(p.strategy||'',/\?/);
const original='확정된 달러 수취액 중 원화로 바꿀 금액과 시점은 언제 정해지나요?\n이미 환율을 정해 둔 금액이나 내부 헤지 기준이 있나요?';
const clean=structuredClone(notes);
eventFor(clean,'next1').question=original;
prepare(clean);
assert.equal(eventFor(clean,'next1').question,eventFor(notes,'next1').question);
eventFor(notes,'next1').question=original+'\n담당자 기록';
notes.briefs[hybe].issues='입금 확인 후 전달';
lastNote.discussion='입금일 확인';
prepare(notes);
assert.equal(eventFor(notes,'next1').question,original+'\n담당자 기록');
assert.equal(notes.briefs[hybe].issues,'입금 확인 후 전달');
assert.equal(lastNote.discussion,'입금일 확인');
console.log('Meeting note defaults and calendar edits passed');

// Internal prep is not customer contact. Older personal snapshots could have
// a sample plan and next appointment but no journal at all.
{
 const oldReason='자금팀에서 달러 환헤지 비율 50% 검토 중. 실제 거래 비율은 미확인.';
 const prep={id:'private',company:hybe,date:'2026-12-22',kind:'내부 준비',done:true,title:'엔터테인먼트 실적 비교'};
 const stage={stage:1,owner:'이재휘',next:'기존 헤지 내역 확인',kitSample:true};
 const existing=()=>({
  usdVisits:true,decemberWeek:3,hybeTeamV1:true,meetingNotesV1:true,
  events:[{...prep},{id:'next1',company:hybe,kind:'미팅',date:'2026-12-29',kitSample:true}],
  logs:[],relations:[],pipeline:{[hybe]:{...stage,reason:oldReason}}
 });
 const upgrade=(s,demo=false)=>visitExamples(s,monday,dt,monday,demo,[]);
 const s=existing();
 upgrade(s);
 assert.deepEqual(s.pipeline[hybe],stage);
 assert.deepEqual(s.events[0],prep);
 assert.equal(s.logs.length,1);
 const journal=s.logs[0];
 assert.ok(journal.kitSample&&!journal.eventId);
 assert.equal(journal.date,'2026-12-15');
 assert.match(journal.discussion,/달러 노출액의 50%.*검토 중/);
 const saved=structuredClone(s);
 upgrade(s);
 assert.deepEqual(s,saved);
 s.logs.length=0;
 upgrade(s);
 assert.equal(s.logs.length,0);
 const custom=existing();
 custom.pipeline[hybe].reason='직접 입력한 근거';
 custom.logs.push({id:'manual',kind:'미팅',company:hybe,note:'직접 입력한 일지'});
 const original=structuredClone(custom);
 upgrade(custom);
 assert.deepEqual(custom.logs,original.logs);
 assert.deepEqual(custom.pipeline,original.pipeline);
 for(const demo of [true,false]){
  const data=existing();
  const discussion='주요 통화는 달러. 자금팀과 환헤지 방안 논의. 환율 상승과 하락 시 손익을 함께 검토하기로 함.';
  const request='달러선물 헤지 비율별 손익 비교',followUp='공시 자료로 달러선물 50% 헤지 가정 시 손익 비교표 준비';
  data.logs.push({...journal,id:(demo?'':'sample-')+'ent-352820-log',discussion,request,followUp,note:[discussion,request,followUp].join('\n')});
  const edited=structuredClone(data);
  edited.logs[0].discussion='자금팀과 통화 후 수정';
  upgrade(edited,demo);
  assert.equal(edited.logs[0].discussion,'자금팀과 통화 후 수정');
  upgrade(data,demo);
  assert.equal(data.logs.length,1);
  assert.equal(data.logs[0].discussion,journal.discussion);
  assert.equal(data.logs[0].note,journal.note);
  assert.deepEqual(data.pipeline[hybe],stage);
  const old=structuredClone(data);
  const prev=old.logs[0];
  prev.discussion='자금팀장님이 달러 환헤지 비율을 50% 정도로 검토 중이라고 하심.';
  prev.note=[prev.discussion,prev.request,prev.followUp].join('\n');
  const custom=structuredClone(old);
  custom.logs[0].note+='\n직접 덧붙인 내용';
  const before=structuredClone(custom);
  upgrade(custom,demo);
  assert.deepEqual(custom,before);
  upgrade(old,demo);
  assert.deepEqual(old,data);
 }
}
console.log('HYBE journal, internal prep and saved plan migration passed');

// The Dec 15 treasury discussion should be last, even in browsers that have
// already loaded the Dec 17 settlement and Dec 23 treasury examples.
{
 const s=sample('2026-12-29');
 apply(s,'2026-12-29');
 seedHybeTeam(s,dt,monday,true);
 const meetingDates=state=>state.logs.filter(l=>l.company===hybe&&l.kind==='미팅')
  .sort((a,b)=>b.date.localeCompare(a.date)).map(l=>[l.id,l.date]);
 const expected=[['ent-352820-log','2026-12-15'],['meet1','2026-12-10']];
 assert.deepEqual(meetingDates(s),expected);
 const handoffs=s.briefs[hybe].handoffNotes;
 assert.equal(handoffs[0].at,Date.parse('2026-12-15T16:20:00+09:00'));
 assert.equal(handoffs[1].at,Date.parse('2026-12-10T11:10:00+09:00'));
 const current=structuredClone(s);
 delete s.hybeDatesV1;
 s.hybeJournalV1=true;
 for(const [id,date] of [['past1','2026-12-17'],['ent-352820-past','2026-12-23']]){
  const e=lookup(s,id);
  e.date=e.completedOn=s.logs.find(l=>l.eventId===id).date=date;
 }
 for(const p of s.desks[hybe].people)if(p.history.length===2)p.history[0].date='2026-12-23';
 handoffs[0].at=Date.parse('2026-12-23T16:20:00+09:00');
 handoffs[1].at=Date.parse('2026-12-17T11:10:00+09:00');
 const edited=structuredClone(s);
 const log=edited.logs.find(l=>l.id==='ent-352820-log');
 log.date='2026-12-21';
 lookup(edited,log.eventId).date=lookup(edited,log.eventId).completedOn=log.date;
 apply(edited,monday);
 assert.equal(log.date,'2026-12-21');
 assert.equal(lookup(edited,log.eventId).completedOn,log.date);
 apply(s,monday);
 assert.deepEqual(s,current);
 const personal={usdVisits:true,decemberWeek:3,hybeJournalV1:true,events:[],relations:[],
  logs:[{company:hybe,kind:'미팅',id:'sample-ent-352820-log',date:'2026-12-23',kitSample:true,note:'보존할 내용'},
   {company:hybe,kind:'미팅',id:'user',date:'2026-12-23',note:'직접 작성'}]};
 visitExamples(personal,monday,dt,monday,false,[]);
 assert.equal(personal.logs[0].date,'2026-12-15');
 assert.equal(personal.logs[0].note,'보존할 내용');
 assert.equal(personal.logs[1].date,'2026-12-23');
}
console.log('HYBE Dec 15 meeting, earlier settlement discussion and saved history passed');

// Existing browsers may already have the original one-off alert and all
// walkthrough version flags. Only the unchanged example is converted.
const priorReminder={company:hybe,id:'rel1',title:'자금팀장 연말 인사',date:'2026-12-29',
 memo:'오후 미팅 전 연말 인사와 함께 새해 첫 자금회의 일정을 확인한다. 내부 검토 자료를 받을 분도 물어볼 것.',
 annual:false,lead:14,owner:'윤지수',history:[]};
for(const demo of [true,false]){
 const id=demo?'rel1':'sample-rel1';
 const saved={...priorReminder,id,kitSample:!demo};
 const upgrade=(...relations)=>{
  const current={usdVisits:true,decemberWeek:3,relations:structuredClone(relations)};
  visitExamples(current,monday,dt,monday,demo,[]);
  return current.relations;
 };
 const [updated]=upgrade(saved);
 assert.equal(updated.title,'자금팀장님 생일');
 assert.equal(updated.annual,true);
 assert.equal(updated.monthDay,'12-29');
 assert.equal(updated.lead,3);
 assert.doesNotMatch(updated.memo,/연말/);
 assert.deepEqual(upgrade(updated),[updated]);
 assert.deepEqual(upgrade(),[]);
 for(const edit of [{title:'직접 기록한 일정'},{memo:'변경한 메모'},{closed:true},
   {date:'2026-12-30',monthDay:'12-30'},{history:[{on:monday}]},{edited:true,owner:'다른 담당자'}]){
  const r={...saved,...edit};
  assert.deepEqual(upgrade(r),[r]);
 }
 const manual={...saved,id:'mine',title:'자금팀장님 생일',memo:'직접 작성'};
 assert.deepEqual(upgrade(saved,manual),[manual]);
}
console.log('HYBE reminder migration, edited values, contact history and duplicates passed');

// A demo upgrade must not restore edited or deleted contacts or handover notes.
{
 const s=sample('2026-12-29');
 apply(s,'2026-12-29');
 seedHybeTeam(s,dt,monday,true);
 const people=s.desks[hybe].people,notes=s.briefs[hybe].handoffNotes;
 assert.equal(people.length,3);
 assert.equal(notes.length,3);
 assert.ok(notes[0].at>notes[1].at&&notes[1].at>notes[2].at);
 assert.match(notes[0].text,/달러 노출액의 50%/);
 notes[0].text='자금팀장과 달러 환헤지 50% 검토. 비율을 적용할 금액과 기존 계약은 미확인. 보고용 표에는 환율이 올랐을 때와 내렸을 때를 함께 표시할 것.';
 apply(s,'2026-12-29');
 assert.equal(notes[0].text,hybeDecember.handoff);
 people.shift();
 people[0].memo='직접 수정';
 notes.splice(1,1);
 notes[0].text='신규 메모';
 const saved=structuredClone(s);
 seedHybeTeam(s,dt,monday,true);
 assert.deepEqual(s,saved);
 const empty=()=>({desks:{[hybe]:{people:[],owners:[]}},briefs:{[hybe]:{}},logs:[],pipeline:{},events:[{id:'next1',company:hybe,kitSample:true}]});
 const personal=empty();
 personal.desks[hybe].people.push({person:'실무자'});
 const before=structuredClone(personal);
 seedHybeTeam(personal,dt,monday,false);
 assert.deepEqual(personal,before);
 const examples=empty();
 seedHybeTeam(examples,dt,monday,false);
 assert.equal(examples.desks[hybe].people.length,3);
 assert.equal(examples.briefs[hybe].handoffNotes.length,3);
}
console.log('HYBE contacts and handover migration passed');

// The schedule counts internal attendees. Customer contacts do not affect
// attendance, and edits to stored calendar entries survive later loads.
{
 const make=()=>{
  const s=sample('2026-12-29');
  apply(s,'2026-12-29');
  seedHybeTeam(s,dt,monday,true);
  return s;
 };
 const label=p=>p.person;
 const s=make();
 const mon=lookup(s,'celltrion-monday');
 mon.assignees=mon.manager;
 assignVisitTeam(s,true,label);
 const week=s.events.filter(e=>e.date>=monday&&e.date<dt(monday,7));
 const roster=week.flatMap(e=>e.assignees.split(', '));
 assert.equal(roster.filter(n=>n==='이재휘').length,5);
 assert.equal(roster.filter(n=>n==='유종선').length,2);
 assert.equal(roster.length,7);
 for(const e of week){
  assert.ok(s.desks[e.company].people.some(p=>p.id===e.managerId&&p.person===e.manager));
  assert.ok(!roster.includes(e.manager));
 }
 const meeting=lookup(s,'next1');
 assert.equal(meeting.manager,'김도윤');
 assert.equal(meeting.assignees,'이재휘, 유종선');
 assert.equal(s.pipeline[hybe].owner,'이재휘');
 assert.equal(s.relations.find(r=>r.id==='rel1').title,'자금팀장님 생일');
 const active=Object.entries(s.pipeline).filter(([id,p])=>p.stage<5).map(([id,p])=>p.owner??s.desks[id]?.owners?.[0]?.staff);
 assert.equal(active.filter(n=>n==='이재휘').length,7);
 assert.equal(active.filter(n=>n==='유종선').length,3);
 Object.assign(meeting,{manager:'직접 변경',assignees:''});
 const saved=structuredClone(s);
 assignVisitTeam(s,true,label);
 assert.deepEqual(s,saved);
 const modified=make();
 Object.assign(lookup(modified,'next1'),{manager:'새 담당자',assignees:'동행 직원'});
 modified.pipeline[hybe].owner='기존 직원';
 const personal={id:'personal',company:hybe,manager:'윤지수',assignees:'유종선'};
 modified.events.push({...personal});
 assignVisitTeam(modified,true,label);
 assert.equal(lookup(modified,'next1').manager,'새 담당자');
 assert.equal(lookup(modified,'next1').assignees,'동행 직원');
 assert.equal(modified.pipeline[hybe].owner,'기존 직원');
 assert.deepEqual(lookup(modified,'personal'),personal);
}
console.log('Customer contacts, weekly attendance, sales assignments and manual edits passed');
{
 const today=dt(monday,1),s=sample(today);
 apply(s,today);
 const meeting=lookup(s,'next1');
 const before=structuredClone(s);
 const draft=visitJournalDraft(meeting,true,'상품 소개');
 assert.deepEqual(draft,{
  discussion:'1월 중순에 이사회 보고',request:'환리스크 검토 요청',
  followUp:'이사회 보고용 환헤지 비교표 초안 작성',followTask:{due:'2026-12-30'},suggestedStage:'내부 검토'
 });
 assert.deepEqual(s,before);
 assert.deepEqual(visitJournalDraft({...meeting,kitSample:true},false,'상품 소개'),draft);
 assert.equal(visitJournalDraft({...meeting,kitSample:false},false,'상품 소개'),undefined);
 for(const changed of [{done:true},{id:'custom'},{company:'122870'},{kind:'전화'},{date:'2026-12-30'},{time:'14:30'}])
  assert.equal(visitJournalDraft({...meeting,...changed},true,'상품 소개'),undefined);
 for(const stage of ['내부 검토','거래 진행','보류'])
  assert.equal(visitJournalDraft(meeting,true,stage).suggestedStage,'');
}
console.log('HYBE visit draft, appointment scope and stage preservation passed');
