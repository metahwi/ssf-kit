// DART annual figures and the bundled historical spot series remain independent of CRM data.
window.KitFieldwork = (() => {
 'use strict';
 const facts=window.KIT_DART, inputs=window.KIT_FX_BASIS;
 const prices=window.kitHistory.rates;
 const days=Object.keys(prices).filter(d=>prices[d].KRW>0).sort();
 const companies=window.KIT_ANNUAL;
 const firm=code=>companies.find(c=>c.code===code);
 const source=(url,text)=>`<a href="https://dart.fss.or.kr/${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
 const link=(code,part)=>'#clients/'+code+(part?'/'+part:'');
 const sectorLink=code=>'#filings/compare/strategy/'+code;
 const number=n=>n.toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const signed=n=>(n>=.005?'+':'')+number(Math.abs(n)<.005?0:n);
 const prompts={
  '전자부품':'매출채권 회수와 부품 대금 지급 사이에 남는 달러는 얼마인가요?',
  '전력기기':'수출 프로젝트 검수가 늦어지면 선물환 만기도 조정하나요?',
  '화학':'원재료 수입과 외화차입 상환이 겹치는 달에는 어떻게 달러를 확보하나요?',
  '식품':'곡물 매입 가격과 송금 환율은 각각 언제 확정하나요?',
  '엔터테인먼트':'공연 정산에서 현지 비용을 빼고 본사로 송금할 금액은 언제 확정되나요?',
  '반도체':'장비 대금과 수출 대금을 상계한 뒤에도 남는 외화가 있나요?',
  '이차전지':'해외 설비 투자와 원재료 매입의 헤지 기준이 다른가요?',
  '바이오':'기술료나 수출대금의 입금이 늦어지면 어떤 결제부터 영향을 받나요?',
  '자동차':'해외 판매대금과 금융 자회사의 외화차입을 별도로 관리하나요?'
 };
 // Evidence type, not an assumption about current hedging or a market share.
 const groups=[
  ['계약 또는 손익 공시','011070 010120 267260 051910 011170 003230 005930 000660 373220 068270 005380 000270'],
  ['관리 수단 명시','145020 247540 403870'],
  ['해당사항 없음 기재','004370 122870 240810 278280']
 ];
 const category=code=>groups.find(([,list])=>list.split(' ').includes(code))?.[0]||'계약 미확인';
 function peers(rows){
  const sectors=[...new Set(rows.map(c=>c.sector))];
  return `<div class="fw fw-peers"><div class="fw-context"><h2>연간 환위험 관리 공시</h2><span>2025년 사업보고서 / ${sectors.length}개 업종 / ${rows.length}개사</span></div>
   <p class="fw-muted">수록 기업의 공시 사례입니다. 관리 수단만 기재했거나 계약이 확인되지 않은 경우 실제 거래 여부는 고객에게 확인하세요.</p>
   ${sectors.map(s=>{
    const list=rows.filter(c=>c.sector===s);
    return `<section class="panel"><div class="panel-h"><h2>${s}</h2><small>${list.length}개사</small></div>
     <div class="fw-ask"><strong>업종 공통 질문</strong> ${prompts[s]}</div>
     ${list.map(({code,name})=>{
      const d=facts[code];
      return `<div class="fw-peer"><div><a class="company-link" href="${link(code)}">${name}</a><small>${category(code)}</small></div>
        <div>${d.policy}${window.KitEnt.fact(code)?`<small>미팅 확인 사항　${window.KitEnt.fact(code).check}</small>`:''}${d.partner?.length?`<small>${d.partner.map(x=>x.join(' / ')).join('<br>')}</small>`:''}</div>
        <div>${source(d.links.r,'원문')}<a href="${link(code,'hedge')}">헤지 비교 ›</a></div></div>`;
     }).join('')}</section>`;
   }).join('')}</div>`;
 }
 function profile(code){
  if(window.KitEnt.fact(code))return window.KitEnt.profile(code);
  const d=facts[code];
  if(!d)return '';
  const col=(label,items,k)=>`<div><small>${source(d.links[k],label)}</small>${items?.length?items.map(([a,b])=>`<div><b>${a}</b>${b?`<span>${b}</span>`:''}</div>`).join(''):'<span>미확인</span>'}</div>`;
  return `<section class="panel fw fw-profile">
   <div class="fw-context"><h2>재무 담당 임원과 거래 금융기관</h2>${source('dsaf001/main.do?rcpNo='+d.doc,'2025년 사업보고서')}</div>
   <div class="fw-columns">${col('재무 담당 임원',d.person,'p')}${col('금융기관 및 약정',d.bank,'b')}${col('파생상품 상대방',d.partner,'r')}</div>
   <div class="fw-policy"><b>환위험 관리</b> ${d.policy}</div>
   <div class="fw-links"><a href="${sectorLink(code)}">${firm(code).sector} 헤지 사례 ›</a><a href="${link(code,'hedge')}">3개년 헤지 비교 ›</a><a href="${link(code,'meeting')}">미팅 준비 ›</a></div></section>`;
 }
 function calculate(code,ratio,mode,currency='USD'){
  const data=inputs[code];
  const quote=d=>prices[d].KRW*(currency==='JPY'?100:1)/(currency==='USD'?1:prices[d][currency]);
  return data.rows.map(point=>{
   const row=currency==='USD'?point:{...point,value:point[currency.toLowerCase()]};
   if(!Number.isFinite(row.value))return {...row,missing:true};
   const match=row.url.match(/rcpNo=(\d{4})(\d{2})(\d{2})/);
   const report=match.slice(1).join('-');
   const test=mode==='up'||mode==='down';
   const i=days.findIndex(d=>d>report);
   const start=days[i],end=days[i+Number(mode)];
   if(!test&&(!data.usd||i<0||!end))return {...row,report,missing:true};
   const a=test?null:quote(start),b=test?null:quote(end);
   if(!test&&!(a>0&&b>0&&Number.isFinite(a+b)))return {...row,report,missing:true};
   const move=test?(mode==='up' ? .05 : -.05):b/a-1;
   const before=row.value*move/(row.shock?row.shock/100:1);
   const after=before*(1-ratio/100);
   return {...row,report,start,end,a,b,move,before,after,diff:after-before};
  });
 }
 function totals(rows){
  const valid=rows.filter(r=>!r.missing);
  const reduced=valid.reduce((s,r)=>s+Math.max(0,r.diff),0);
  const forgone=valid.reduce((s,r)=>s+Math.max(0,-r.diff),0);
  return {valid,reduced,forgone};
 }
 const disclaimer='실제 손익이나 거래 실적이 아닌 가상 비교입니다. 기존 헤지 효과가 공시에 포함될 수 있습니다.';
 function result(code,ratio,mode,currency='USD'){
  const data=inputs[code],rows=calculate(code,ratio,mode,currency);
  const historic=mode==='63'||mode==='126';
  const {valid,reduced,forgone}=totals(rows);
  if(!valid.length)return '<p>기간 환율이 부족합니다. 환율 상승 또는 하락 가정을 선택해 주세요.</p>';
  const peak=Math.max(...valid.map(r=>Math.abs(r.before)))||1;
  const bar=v=>`<i style="width:${Math.abs(v)/peak*50}%;${v<0?'right':'left'}:50%"></i>`;
  return `<div class="fw-summary">
   <div>줄어든 손실<b>${number(reduced)}<small>억 원</small></b></div>
   <div>포기한 이익<b>${number(forgone)}<small>억 원</small></b></div>
   <div>${valid.length}개 구간 순효과<b>${signed(reduced-forgone)}<small>억 원</small></b></div></div>
   <div class="fw-table"><small class="fw-key">금액 단위는 억 원입니다. 회색은 추가 헤지 전, 파란색은 헤지 후입니다. 가운데 0선 기준 왼쪽은 손실, 오른쪽은 이익입니다.</small><div class="fw-head"><span>결산 연도</span><span>환율 변동</span><span>추가 헤지 전</span><span>${ratio}% 헤지 후</span><span>차이 (억 원)</span></div>
   ${rows.map(r=>r.missing?`<p>${r.year}년 환율 부족으로 합계에서 제외</p>`:`<div class="fw-period">
    <span>${source(r.url,r.year+'년')}</span><span>${signed(r.move*100)}%</span>
    <span>${signed(r.before)}</span><span>${signed(r.after)}</span>
    <b>${signed(r.diff)}</b>
    <div class="fw-bars" aria-hidden="true">${bar(r.before)}${bar(r.after)}</div>
    <small>${historic?r.start+' ~ '+r.end+' / '+(currency==='JPY'?'100엔당 ':'')+number(r.a)+'원 → '+number(r.b)+'원':'동일 변동률 적용'}</small></div>`).join('')}</div>
   <div class="fw-basis"><h3>계산 근거와 공시 원문</h3>
    <p>${data.usd?(currency==='JPY'?'100 JPY':currency)+'/KRW':'전체 외화'} 기준 / ${data.basis}. ${historic?'각 보고서 접수일 다음 첫 고시일부터 '+mode+'개 고시일이 지난 시점까지의 변동률을 사용했습니다. 정정본은 해당 접수일을 적용합니다.':'각 연도 말에 동일한 환율 충격을 적용했습니다. 실제 환율 경로와 다릅니다.'}</p>
    ${rows.map(r=>`<p>${source(r.url,r.year+'년')} (${r.report} 접수) / ${r.shock?r.shock+'% 상승 시 영향':'순자산'} ${signed(r.value)}억 원</p>`).join('')}
    <p>${data.rows[0].shock?'공시 손익 영향액 × 적용 변동률 ÷ 공시 변동률':'원화 환산 순자산 × 적용 변동률'}로 비교 전 손익을 구합니다. 헤지 후 손익은 이 금액에 미헤지 비중을 곱합니다. 음수는 손실, 양수는 이익입니다.</p>
    <p>결산일 노출이 유지되고 선택 비중만큼 환율 효과가 정확히 상쇄된다고 가정합니다. 선물환 포인트, 수수료, 자금 비용, 결제 시차와 비선형 효과는 제외했습니다. 각 구간은 독립적이며 연간 누적 손익과 다릅니다.</p>
    ${historic?'<a href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter 기준환율 ↗</a>':''}
   </div>`;
 }
 function capture(root){
  if(root.hasAttribute('data-hybe-futures'))return KitHybeHedge.capture(root);
  const code=root.dataset.case;
  const value=k=>root.querySelector('[name='+k+']')?.value;
  const period=value('period'),ratio=value('ratio'),currency=value('currency')||'USD';
  const params=[currency,period,ratio].join('-');
  const {valid:rows,reduced:loss,forgone:gain}=totals(calculate(code,Number(ratio),period,currency));
  const recent=rows.at(-1);
  const summary=recent?`${recent.year}년 공시 기준 ${signed(recent.before)}억 원 → ${signed(recent.after)}억 원`:'환율 자료 부족';
  const label=root.querySelector('[name=period] option:checked').textContent;
  return {kind:'가상 비교',key:'fx:'+params,params,
   title:`${inputs[code].usd?currency:'전체 외화'} ${ratio}% 헤지 / ${label}`,
   note:`2023~2025년 공시 기준 / ${rows.length}개 구간 합산\n줄어든 손실 ${number(loss)}억 원 / 포기한 이익 ${number(gain)}억 원\n${summary}\n거래 비용 제외, 실제 거래 손익과 다름`,
   question:window.KitEnt.fact(code)?.question||facts[code].question};
 }
 function scenario(code,params=''){
  const data=inputs[code];
  if(!data)return '';
  const hybe=code==='352820';
  if(hybe&&(!params||params.startsWith('futures-')))return KitHybeHedge.render(params);
  const [unit,period,pct]=params.split('-');
  const periods={...(data.usd?{'63':'공시 후 63일 (고시일 기준)','126':'공시 후 126일 (고시일 기준)'}:{}),down:'5% 하락 가정',up:'5% 상승 가정'};
  const mode=Object.hasOwn(periods,period)?period:Object.keys(periods)[0];
  const ratio=/^(100|[1-9]0|0)$/.test(pct)?Number(pct):50;
  const choices=window.KitInsights.units(code);
  const currency=data.usd&&choices.includes(unit)?unit:'USD';
  return `<section class="panel fw fw-scenario" data-case="${code}">
   <div class="fw-context"><h2>${hybe?'3개년 환율 민감도 시나리오':'3개년 가상 헤지 비교'}</h2>
   ${hybe?`<a href="${link(code,'hedge')}">공시 손익과 달러선물 비교 ›</a>`:''}<a href="${sectorLink(code)}">동종 업계 사례 ›</a></div>
   <p class="fw-muted">${data.usd?'2023~2025년 결산 공시 기준 / '+(choices.length>1?'':'USD / ')+data.basis:'전체 외화 민감도만 사용해 동일한 환율 충격을 비교합니다. 개별 통화로 환산하지 않습니다.'}</p>
   <div class="fw-controls">
    ${choices.length>1?`<label>거래 통화 <select name="currency">${choices.map(k=>`<option value="${k}" ${currency===k?'selected':''}>${k}</option>`).join('')}</select></label>`:''}
    <label>비교 구간 <select name="period">${Object.entries(periods).map(([k,v])=>`<option value="${k}" ${k===mode?'selected':''}>${v}</option>`).join('')}</select></label>
    <label>가상 헤지 비율 <select name="ratio">${[0,10,20,30,40,50,60,70,80,90,100].map(n=>`<option value="${n}" ${n===ratio?'selected':''}>${n}%</option>`).join('')}</select></label>
    <button class="btn" data-act="attach-case" type="button">미팅 자료에 추가</button></div>
   <div class="fw-output" aria-live="polite">${result(code,ratio,mode,currency)}</div>
   <p class="fw-muted">${disclaimer} 거래 비용은 제외했습니다.</p>
   <div class="fw-ask"><strong>미팅 질문</strong> ${window.KitEnt.fact(code)?.question||facts[code].question} <a href="${link(code,'meeting')}">미팅 준비 ›</a></div>
  </section>`;
 }
 document.addEventListener('change',e=>{
  const root=e.target.closest('[data-case]');
  if(root)root.querySelector('.fw-output').innerHTML=result(root.dataset.case,Number(root.querySelector('[name=ratio]').value),root.querySelector('[name=period]').value,root.querySelector('[name=currency]')?.value);
 });
 return {category,profile,peers,scenario,calculate,sectorLink,capture};
})();
