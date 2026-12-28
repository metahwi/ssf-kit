// Run with node tools/check_fx.js from the project root.
const assert = require('node:assert/strict');
global.window = global;
global.document = {addEventListener() {}};
for (const file of ['annual','dart-data','history-fx','fx-basis','ent-data','ent','insights','usd-marks','hybe-hedge','fieldwork','strategy-peers']) require('../dist/'+file+'.js');
const {calculate,profile,scenario,peers} = KitFieldwork;
const close = (n, expected) => assert.ok(Math.abs(n-expected)<0.005, n+' differs from '+expected);
assert.equal(Object.keys(KIT_FX_BASIS).length,25);
assert.equal(KIT_ANNUAL.length,25);
assert.equal(new Set(KIT_ANNUAL.map(c=>c.sector)).size,9);
assert.doesNotMatch(peers(KIT_ANNUAL),/undefined|NaN/);
for(const [unit,count] of Object.entries({USD:23,EUR:13,JPY:13,ALL:2})){
 assert.equal(KIT_ANNUAL.filter(({code})=>KitInsights.passes(code,unit)).length,count);
}
assert.ok(KitInsights.searchIndex('068270').includes('이호섭'));
assert.equal(KitInsights.impact('196170','USD'),null);
assert.ok(KitInsights.flipped('068270','JPY'));
close(KitInsights.impact('068270','EUR',-5)[2].impact,-1374.99);
close(calculate('068270',50,'63','JPY')[2].a,935.63);
for(const {code} of KIT_ANNUAL) {
 for(const k of KitInsights.units(code)){
  const markup=KitInsights.overview(code,k,-5);
  assert.doesNotMatch(markup,/undefined|NaN/);
  const stress=calculate(code,50,'down',k==='ALL'?'USD':k);
  KitInsights.impact(code,k,-5).forEach((row,i)=>{
   close(row.impact,stress[i].before);
   close(row.impact,-KitInsights.impact(code,k,5)[i].impact);
  });
 }
 const data=KIT_FX_BASIS[code];
 assert.equal(data.usd,!['122870','196170'].includes(code));
 assert.deepEqual(data.rows.map(r=>r.year),[2023,2024,2025]);
 assert.doesNotMatch(profile(code)+scenario(code),/undefined|NaN/);
 for(const r of data.rows) {
  assert.ok(Number.isFinite(r.value)&&[0,4,5,8,10].includes(r.shock));
  assert.match(r.url,/^report\/viewer.do\?rcpNo=\d{14}&dcmNo=/);
  assert.ok(KIT_DART[code].series[0].points.find(p=>p.url.includes(r.url.match(/rcpNo=\d+/)[0])));
 }
 for(const currency of data.usd?KitInsights.units(code):['USD']){
  for(const period of ['63','126','up','down']){
   for(const pct of [0,50,100]) {
    const rows=calculate(code,pct,period,currency);
    for(const r of rows){
     if(!data.usd&&Number(period)){assert.ok(r.missing);continue;}
     assert.ok(!r.missing);
     if(Number(period)) assert.ok(r.start>r.report && r.end>r.start);
     close(r.after,r.before*(100-pct)/100);
     close(r.before+r.diff,r.after);
     assert.ok(r.before*r.diff<=0);
    }
   }
  }
 }
}
const cell=calculate('068270',50,'63');
assert.deepEqual(cell.map(r=>r.shock),[4,8,8]);
close(cell[1].before,-225.88);
close(cell[1].diff,112.94);
close(-cell[0].diff-cell[2].diff,173.63);
close(cell.reduce((s,r)=>s+r.diff,0),-60.69);
close(calculate('068270',50,'63','EUR')[2].after,349.44);
close(calculate('068270',50,'down','EUR')[2].diff,687.49);
// Opening a saved comparison restores all three inputs without trusting the hash.
const saved=scenario('068270','EUR-down-70');
assert.match(saved,/value="EUR" selected/);
assert.match(saved,/value="down" selected/);
assert.match(saved,/value="70" selected/);
assert.ok(saved.includes('-412.50'));
assert.equal(scenario('068270','invalid-nope-103'),scenario('068270'));
assert.equal(scenario('196170','EUR-126-50'),scenario('196170'));
console.log('25 issuers / 75 DART reports / 9 industries / scenario checks passed');

// 2026.09 consolidated notes. Spot-check signs, quarterly reversals and KRW scaling.
for (const [code,doc,quarter,ytd] of [
 ['352820','20261116001746',-146363349000,-66985499000],
 ['122870','20261116000477',-3049967236,395458134],
 ['041510','20261113001370',-29806591000,-13900581000],
 ['035900','20261113001566',-11625931000,-5156488000]
]){
 const data=KIT_ENT_DATA[code];
 for(const k of 'ibrps')assert.ok(data.links[k].startsWith('report/viewer.do?rcpNo='+doc+'&'));
 assert.equal(KitEnt.figures(code,0).total,quarter);
 assert.equal(KitEnt.figures(code,1).total,ytd);
 for(let i=0;i<4;i++){
  const a=KitEnt.figures(code,i);
  assert.ok(data.rows[i].every(Number.isSafeInteger));
  assert.ok(a.sales>0);
  close(a.x+a.y,100*a.total/a.sales);
  assert.doesNotMatch(KitEnt.profile(code,i),/NaN|undefined/);
  assert.ok(KitEnt.capture(code,i).filing.endsWith('/'+code+'/p'+i));
 }
}
assert.match(KitInsights.searchIndex('122870'),/김수경/);
assert.match(KitInsights.searchIndex('352820'),/도쿄지점/);
for(const year of [2023,2024,2025])for(const unit of ['USD','JPY']){
 const html=KitEnt.stressRows(KitEnt.order,year,-5,100,unit);
 assert.doesNotMatch(html,/NaN|undefined|-0\.00</);
 assert.match(html,/전체 외화 \/ 세전손익/);
}
console.log('Entertainment filings / 4 issuers / 16 periods and FX scenarios passed');

// Account strategy uses the same filing data, with the active company first.
const {members,content}=KitStrategyPeers;
for(const {code,sector} of KIT_ANNUAL){
 const rows=members(code);
 assert.equal(rows[0].code,code);
 assert.deepEqual(rows.map(r=>r.code).sort(),KIT_ANNUAL.filter(r=>r.sector===sector).map(r=>r.code).sort());
 for(const mode of ['main','contracts','impact']){
  const html=content(code,{mode});
  assert.doesNotMatch(html,/undefined|NaN|Infinity/);
  assert.match(html,/https:\/\/dart\.fss\.or\.kr\//);
  assert.equal(html.match(/scope="col" data-peer-code/g).length,rows.length);
  assert.match(html,new RegExp('scope="col" data-peer-code="'+code+'" class="sp-current"'));
 }
}
assert.equal(members('352820')[1].code,'122870');
assert.equal(members('122870')[1].code,'352820');
const q3=content('352820',{period:0,breakdown:true});
for(const value of ['-1,463.63','-30.50','외환차손익','외화환산손익','김수경 이사','이경준'])assert.ok(q3.includes(value));
const jpy=content('122870',{mode:'impact',unit:'JPY',move:-5});
for(const value of ['전체 외화','JPY','2023년 말','2025년 말'])assert.ok(jpy.includes(value));
assert.ok(content('009150',{mode:'contracts'}).includes('신한은행'));
assert.ok(content('custom',{sector:'식품'}).includes('삼양식품'));
assert.ok(content('custom').includes('업종 선택'));
console.log('Inline strategy comparisons / 25 accounts / 3 modes passed');

// Reported consolidated FX P&L stays fixed. Only the additional futures position changes.
{
 const h=KitHybeHedge, base=h.parse('');
 const {rows,totals,contracts}=h.calculate(base);
 assert.equal(contracts,500);
 assert.deepEqual(rows.map(r=>[r.year,r.actual,r.after,r.net]),[
  [2023,11020623000,10780473000,-240150000],
  [2024,37600476000,36526826000,-1073650000],
  [2025,-1493083000,-1491733000,1350000],
  [2026,-66985499000,-66605499000,380000000]
 ]);
 assert.equal(totals.actual,47128016000);
 assert.equal(totals.after,45815566000);
 assert.equal(totals.net,-1312450000);
 assert.equal(totals.fees,60450000);
 assert.equal(KIT_USD_MARKS.length,50);
 assert.deepEqual(rows.map(r=>[r.open,r.close,r.roll]),[
  [12640,12873,-207],[12873,14716,-264],[14716,14402,-271],[14402,13537,-74]
 ]);
 const buy=h.calculate({...base,side:'buy'}),zero=h.calculate({...base,ratio:0});
 const full=h.calculate({...base,ratio:100,fee:0});
 for(const [i,r] of rows.entries()){
  assert.equal(r.trail.length,r.interim?10:13);
  // Independently sum each same-contract price difference in ticks.
  let ticks=0;
  for(const [j,leg] of r.trail.entries()){
   if(j)assert.equal(leg.start,r.trail[j-1].date);
   assert.ok(leg.start<leg.date);
   if(j<r.trail.length-1)assert.equal(+leg.date.slice(4,6),j+1);
   ticks+=leg.enter-leg.exit;
  }
  assert.equal(ticks*1000*contracts,r.gross);
  assert.equal(r.fees,(r.interim?20:26)*1550*contracts);
  assert.equal(r.after,r.actual+r.gross-r.fees);
  assert.equal(buy.rows[i].gross,-r.gross);
  assert.equal(buy.rows[i].fees,r.fees);
  assert.equal(full.rows[i].net,r.gross*2);
  assert.equal(zero.rows[i].after,r.actual);
  assert.equal(zero.rows[i].fees,0);
  assert.match(r.url,/^report\/viewer.do\?rcpNo=\d{14}&dcmNo=/);
 }
 assert.equal(h.calculate({...base,amount:3}).contracts,1);
 assert.equal(h.calculate({...base,amount:1}).contracts,0);
 for(const settings of [{amount:0},{amount:10.5},{ratio:101},{fee:-1},{side:'x'}]){
  assert.throws(()=>h.calculate({...base,...settings}),RangeError);
  assert.deepEqual(h.parse(h.encode({...base,...settings})),base);
 }
 const params='futures-buy-752-65-1240';
 assert.equal(h.encode(h.parse(params)),params);
 assert.doesNotMatch(h.evidence()+scenario('352820',params),/undefined|NaN|Infinity/);
 assert.match(scenario('352820'),/data-hybe-futures/);
 assert.match(scenario('352820','USD-down-50'),/data-case="352820"/);
 assert.match(scenario('122870'),/data-case="122870"/);
 assert.match(scenario('352820',params),/488계약 매수/);
 console.log('HYBE reported FX P&L, 45 monthly rolls, 3 full years and separate interim period passed');
}
