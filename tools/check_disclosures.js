// Run with node tools/check_disclosures.js. Uses the same filing records as the site.
const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){},documentElement:{addEventListener(){}}};
global.addEventListener=()=>{};
for(const key of ['annual','history-fx','dart-data','fx-basis','ent-data','ent','insights','disclosures'])require('../dist/'+key+'.js');

const d=KitDisclosures,code='352820';
assert.equal(d.stamp(undefined),'');
for(const issuer of Object.keys(KIT_DART)){
 const reports=d.documents(issuer);
 assert.equal(reports.length,issuer===code?6:KIT_ENT_DATA[issuer]?4:3);
 for(const [i,r] of reports.entries()){
  assert.ok(r.filed>r.end);
  assert.ok(i===0||r.filed<reports[i-1].filed);
  assert.ok(r.link.includes('rcpNo='+r.filed.replaceAll('.','')));
 }
}
assert.deepEqual(d.documents(code).map(r=>r.filed),['2026.11.16','2026.08.14','2026.05.15','2026.03.20','2025.03.21','2024.03.22']);
const report=d.profile('USD',-10,[['annual','연간 실적','연간 재무지표'],['flows','외화 수급','외화 수급 흐름']]);
assert.doesNotMatch(report,/<details\b|<summary\b/);
for(const section of ['annual','flows']){
 assert.ok(report.includes('data-report="'+section+'"'));
 assert.ok(report.includes('id="report-'+section+'"'));
}
assert.match(report,/전년 동기 비교/);
assert.match(report,/−212.83<\/td><td>−669.85<\/td><td>−457.03/);
assert.match(report,/\+202.57<\/td><td>−1,463.63<\/td><td>−1,666.21/);
assert.equal((report.match(/data-act="attach-ent"/g)||[]).length,1);
for(const v of ['2026.09.30','2026.11.16','2026.12.28','36,740.21','1,628.52','−355.79','41.83%','6,633.27','−1,463.63','−669.85','−793.43','이경준'])assert.ok(report.includes(v),v);
// HYBE note 26, consolidated actuals in KRW. FY2022 is the prior year in the FY2023 filing.
const history=KitEnt.annualResults(code);
assert.deepEqual(history.map(d=>[d.year,d.sourceYear,d.fx,d.translation,d.total,d.rate]),[
 [2022,2023,43441772000,-38866191000,4575581000,'1,292.98원'],
 [2023,2023,17055182000,-6034559000,11020623000,'1,306.85원'],
 [2024,2024,31019794000,6580682000,37600476000,'1,363.53원'],
 [2025,2025,-7277865000,5784782000,-1493083000,'1,421.52원']
]);
assert.ok(history[0].url.includes('20240322001002'));
assert.ok(history[3].url.includes('20260320000802'));
assert.ok(report.indexOf('연간 손익')<report.indexOf('2026년 1~9월</h3>'));
const profile=KitEnt.profile(code);
for(const page of [report,profile]){
 assert.match(page,/전년 대비 손익  -390.94억 원/);
 assert.match(page,/전년 대비 평균 환율  \+57.99원/);
 assert.match(page,/2022년은 2023년 사업보고서/);
}
const choices=KitEnt.materials(code,2);
assert.equal(choices[0].material.key,KitEnt.capture(code,2).key);
assert.equal(choices.at(-1).label,'2022~2025년 연간 비교');
assert.match(choices.at(-1).material.note,/2025년  -14.93억 원/);
assert.equal(KitEnt.annualFx('122870'),'');
const down=d.sensitivity('USD',-5);
assert.ok(down.includes('−396.71')&&down.includes('7.9%')&&down.includes('추정치'));
assert.equal((down.match(/<td>—<\/td>/g)||[]).length,2);
assert.ok(d.sensitivity('JPY',5).includes('66.35'));
assert.doesNotMatch(report,/NaN|undefined/);
console.log('Checked filing receipts for all 25 issuers and HYBE linked amounts.');
