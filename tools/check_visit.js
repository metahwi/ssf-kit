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
for(const d of [0,1]){
 const today=dt(monday,d);
 const state=sample(today);
 apply(state,today);
 const week=state.events.filter(r=>r.date>=monday&&r.date<dt(monday,7));
 assert.deepEqual(Array.from({length:7},(_,i)=>week.filter(e=>e.date===dt(monday,i)).length),[2,2,2,2,0,0,0]);
 assert.equal(new Set(week.map(e=>e.company)).size,8);
 const event=week.find(r=>r.company===hybe);
 assert.equal(event.date,'2026-12-29');
 assert.equal(event.time,'14:00');
 assert.equal(event.done,false);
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
