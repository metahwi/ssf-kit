(()=>{
'use strict';
const cases={
 c1:['국내에서 정밀 부품을 생산해 미국과 유럽의 장비사에 납품하고 일부 소재와 장비를 해외에서 조달합니다.',{USD:[[['미국 장비 제조사','정밀 부품 대금',38],['북미 유통사','유지보수 부품',12]],[['미국 소재 공급사','합금 소재 결제',14],['해외 물류사','운임과 보험료',4]]],EUR:[[['독일 장비 제조사','부품 납품대금',16]],[['독일 장비 공급사','설비 구입',null]]]}],
 c2:['아시아 장비 판매와 미국 및 일본의 주요 부품 조달이 중심입니다.',{USD:[[['동남아 장비 대리점','장비 판매',25]],[['미국 제어부품 공급사','제어장치 수입',32]]],JPY:[[['일본 대리점','정비 부품 납품',170]],[['일본 모터 공급사','부품 구매',420]]]}],
 c3:['해외 원재료를 수입해 국내에서 가공하고, 국내 판매대금은 주로 원화로 받는 구조입니다.',{USD:[[['아시아 소재 거래처','일부 재수출',9]],[['중동 원료 공급사','원료 구매',36],['북미 소재 공급사','첨가제 구매',12]]],EUR:[[['유럽 유통사','시험 판매',null]],[['독일 설비 업체','가공 장비',6]]]}],
 c4:['국내에서 합성수지를 생산해 해외 가공업체에 판매하고 외화로 원료를 구매합니다.',{USD:[[['북미 가공업체','합성수지 판매',29],['동남아 유통사','합성수지 판매',18]],[['중동 원료 공급사','석유화학 원료',20]]],EUR:[[['유럽 가공업체','합성수지 판매',11]],[['유럽 촉매 공급사','촉매 구매',3]]]}],
 c5:['원재료를 수입해 국내에서 식품으로 가공하고 유통합니다. ',{USD:[[['북미 식품 유통사','일부 가공식품 수출',null]],[['미국 곡물 공급사','곡물 수입',null]]],JPY:[[['일본 유통사','가공식품 판매',null]],[['일본 포장재 공급사','포장재 구매',null]]]}]
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=new Intl.NumberFormat('ko-KR');
const sum=rows=>rows.every(([,,v])=>v!==null)?rows.reduce((n,[,,v])=>n+v,0):null;
function flowBridge(i,o,company,code){
 if(i===null||o===null||!Math.max(i,o))return '';
 const peak=Math.max(i,o),offset=Math.min(i,o);
 const arrow=(amount,label)=>`<div class="stream"><span>${label}  ${nf.format(amount)}</span>
 <svg viewBox="0 0 200 54" preserveAspectRatio="none" aria-hidden="true">
 <path fill="currentColor" d="M0 ${27-20*amount/peak} H174 V${27-26*amount/peak} L200 27 L174 ${27+26*amount/peak} V${27+20*amount/peak} H0Z"/></svg></div>`;
 return `<div class="bridge">
 <div class="streams">${arrow(i,'수취')}<strong>${esc(company.name)}<small>백만 ${code}</small></strong>${arrow(o,'지급')}</div>
 <div class="bridge-foot"><span>서로 상쇄되는 금액 <b>${nf.format(offset)}백만 ${code}</b></span>
 <span>상쇄 비율 <b>${(100*offset/peak).toFixed(1)}%</b></span>
 <span>잔여 ${i>=o?'수취':'지급'} <b>${nf.format(Math.abs(i-o))}백만 ${code}</b></span></div>
 <small>결제일이 같을 때 기준</small></div>`;
}
function detail(company,code){
 const [profile,series]=cases[company.id], [incoming,outgoing]=series[code], i=sum(incoming),o=sum(outgoing);
 const undisclosed=[...incoming,...outgoing].every(r=>r[2]===null);
 const peak=Math.max(1,...[...incoming,...outgoing].map(r=>r[2]??0));
 const money=n=>n===null?'산출 불가':nf.format(n)+' <small>백만 '+code+'</small>';
 const lane=(rows,out)=>`<section class="fx-lane"><h4>${out?'지급처':'수취처'}</h4>${rows.map(([party,reason,amt])=>`<div class="fx-counterparty"><span><b>${esc(party)}</b><small>${esc(reason)}</small></span><strong>${amt===null?'미공개':money(amt)}</strong>${amt===null?'':`<span class="fx-bar" aria-hidden="true"><i style="width:${amt/peak*100}%"></i></span>`}</div>`).join('')}</section>`;
 const net=i===null||o===null?null:i-o;
 const label=net===null?'순흐름':net>0?'순유입':net<0?'순유출':'순흐름';
 const insight=net===null?'미공개 금액이 있어 두 합계를 비교할 수 없습니다. 누락된 거래 금액을 확인하세요.':
  net>0?'수취액이 지급액보다 큽니다. 남는 외화의 원화 환전 시점을 확인하세요.':
  net<0?'지급액이 수취액보다 큽니다. 지급일 전에 확보할 수 있는 외화 잔고를 확인하세요.':'합계가 같아도 수취일과 지급일에 차이가 있는지 확인하세요.';
 const summary=undisclosed
  ? `<p class="fx-unavailable"><strong>${code} 금액 미공개</strong>수취 / 지급 금액이 공개되지 않아 유입 / 지급한 금액와 순흐름을 계산할 수 없습니다.</p>`
  : `<div class="fx-summary">${[['받은 금액',i],['지급한 금액',o],[label,net===null?null:Math.abs(net)]].map(([l,v])=>`<div><span>${l}</span><strong>${money(v)}</strong></div>`).join('')}</div>
  ${net===null||i+o===0?'':`<div class="flow-ratio"><span>총 거래액 중 유입 ${(100*i/(i+o)).toFixed(1)}%</span><span>유출 ${(100*o/(i+o)).toFixed(1)}%</span><div aria-hidden="true"><i style="width:${100*i/(i+o)}%"></i></div></div>`}
  ${flowBridge(i,o,company,code)}<p class="flow-insight">${insight}</p>`;
 return `${summary}<div class="fx-map">${lane(incoming,false)}<div class="fx-company"><b>${esc(company.name)}</b><small>${code}</small></div>${lane(outgoing,true)}</div><p class="fx-profile"><strong>사업 구조</strong> ${esc(profile)}</p>`;
}
function render(c){
 if(!c||!cases[c.id])return '';
 const codes=Object.keys(cases[c.id][1]);
 return `<section class="panel fx-panel" data-fx-company="${esc(c.id)}" data-fx-name="${esc(c.name)}"><div class="fx-header"><div><h2>${esc(c.name)}  외화 수급 흐름</h2></div><span class="badge">2026년</span></div><div class="fx-controls" role="group" aria-label="조회 통화">${codes.map((k,i)=>`<button class="btn" type="button" data-fx-code="${k}" aria-pressed="${i===0}">${k}</button>`).join('')}</div><div class="fx-detail" aria-live="polite">${detail(c,codes[0])}</div></section>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-fx-code]');if(!b)return;
 const p=b.closest('[data-fx-company]'),{fxCompany:id,fxName:name}=p.dataset;
 if(!Object.hasOwn(cases[id][1],b.dataset.fxCode))return;
 p.querySelectorAll('[data-fx-code]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 p.querySelector('.fx-detail').innerHTML=detail({id,name},b.dataset.fxCode);
});
window.KIT_FLOWS={render};
})();
