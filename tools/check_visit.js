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
 assert.deepEqual(Array.from({length:7},(_,i)=>week.filter(e=>e.date===dt(monday,i)).length),[2,1,1,3,0,0,0]);
 assert.equal(new Set(week.map(e=>e.company)).size,7);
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
assert.equal(cached.events.filter(e=>e.date>=monday&&e.date<dt(monday,7)).length,7);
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
