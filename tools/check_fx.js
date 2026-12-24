// Run with node tools/check_fx.js from the project root.
const assert = require('node:assert/strict');
global.window = global;
global.document = {addEventListener() {}};
for (const file of ['annual','dart-data','history-fx','fx-basis','fieldwork']) require('../dist/'+file+'.js');
const {calculate,profile,scenario,peers} = KitFieldwork;
const close = (n, expected) => assert.ok(Math.abs(n-expected)<0.005, n+' differs from '+expected);
assert.equal(Object.keys(KIT_FX_BASIS).length,25);
assert.equal(KIT_ANNUAL.length,25);
assert.equal(new Set(KIT_ANNUAL.map(c=>c.sector)).size,9);
assert.doesNotMatch(peers(KIT_ANNUAL),/undefined|NaN/);
for(const {code} of KIT_ANNUAL) {
 const data=KIT_FX_BASIS[code];
 assert.equal(data.usd,!['122870','196170'].includes(code));
 assert.deepEqual(data.rows.map(r=>r.year),[2023,2024,2025]);
 assert.doesNotMatch(profile(code)+scenario(code),/undefined|NaN/);
 for(const r of data.rows) {
  assert.ok(Number.isFinite(r.value)&&[0,4,5,8,10].includes(r.shock));
  assert.match(r.url,/^report\/viewer.do\?rcpNo=\d{14}&dcmNo=/);
  assert.ok(KIT_DART[code].series[0].points.find(p=>p.url.includes(r.url.match(/rcpNo=\d+/)[0])));
 }
 for(const currency of code==='068270'?['EUR','USD']:['USD']){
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
