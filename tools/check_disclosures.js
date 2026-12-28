// Run with node tools/check_disclosures.js. Uses the same filing records as the site.
const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){},documentElement:{addEventListener(){}}};
global.addEventListener=()=>{};
for(const key of ['dart-data','fx-basis','ent-data','ent','insights','disclosures'])require('../dist/'+key+'.js');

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
const down=d.sensitivity('USD',-5);
assert.ok(down.includes('−396.71')&&down.includes('7.9%')&&down.includes('추정치'));
assert.equal((down.match(/<td>—<\/td>/g)||[]).length,2);
assert.ok(d.sensitivity('JPY',5).includes('66.35'));
assert.doesNotMatch(report,/NaN|undefined/);
console.log('Checked filing receipts for all 25 issuers and HYBE linked amounts.');
