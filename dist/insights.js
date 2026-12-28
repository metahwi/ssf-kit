// Re-express the same year-end exposure at a common exchange-rate move.
// Signed estimates retain the issuer's reporting basis and source.
window.KitInsights=(()=>{
 'use strict';
 const fx=window.KIT_FX_BASIS,facts=window.KIT_DART;
 const units=code=>!fx[code]?[]:!fx[code].usd?['ALL']:['USD',...['EUR','JPY'].filter(k=>fx[code].rows.every(row=>Number.isFinite(row[k.toLowerCase()])))];
 const unitName=k=>k==='ALL'?'전체 외화':k;
 const filing=code=>'#filings/overview/'+(code==='009150'?'sem':code);
 const url=(path,text,suffix=" ↗")=>`<a href="https://dart.fss.or.kr/${path}" target="_blank" rel="noopener noreferrer">${text}${suffix}</a>`;
 const number=v=>v.toLocaleString('ko-KR',{maximumFractionDigits:2,minimumFractionDigits:2});
 const signed=v=>Math.abs(v)<.005&&v!==0?(v<0?'−':'+')+'0.005 미만':(v>0?'+':'')+number(v);
 const change=(v,previous)=>v*previous<0?'방향 전환':Math.abs(v)>Math.abs(previous)?'영향 확대':Math.abs(v)<Math.abs(previous)?'영향 축소':'동일';
 function impact(code,k,pct=5){
  if(!units(code).includes(k))return null;
  return fx[code].rows.map(r=>{
   const raw=['USD','ALL'].includes(k)?r.value:r[k.toLowerCase()];
   return {...r,raw,impact:raw*pct/(r.shock||100)};
  });
 }
 function basis(code){
  const d=fx[code];
  return d.rows[0].shock?d.basis+' 민감도':d.basis;
 }
 const searchIndex=code=>{
  const d=facts[code];
  if(!d)return '';
  const latest=window.KitEnt.fact(code);
  return [latest?.person,latest?.bank,latest?.policy,d.person,d.bank,d.partner,d.policy,d.deal,units(code)].flat(Infinity).join(' ').replace(/통화선도/g,'통화선도 선물환');
 };
 function flipped(code,k){
  const rows=impact(code,k);
  return !!rows&&rows[1].impact*rows[2].impact<0;
 }
 function passes(code,filter){
  if(!filter)return true;
  const d=facts[code];
  if(!d)return false;
  if(filter==='partner')return !!d.partner?.length;
  if(filter==='cfo')return d.person.some(pair=>pair.join(' ').includes('CFO'));
  if(filter==='flip')return units(code).some(k=>flipped(code,k));
  return units(code).includes(filter);
 }
 function annualChart(code,k,pct){
  const rows=impact(code,k,pct), max=Math.max(...rows.map(r=>Math.abs(r.impact)))||1;
  const [,prior,last]=rows;
  const label=change(last.impact,prior.impact);
  const sign=last.impact>0?'이익':last.impact<0?'손실':'변동 없음';
  return `<div class="ins-analysis" aria-live="polite"><div class="ins-hero">
   <div><small>2025년 말 기준 / ${unitName(k)} ${Math.abs(pct)}% ${pct>0?'상승':'하락'} 가정</small>
    <strong>${signed(last.impact)}<small>억 원</small></strong>
    <span>${label}　${label==='방향 전환'?(last.impact>0?'손실':'이익')+' → '+sign:'전년 대비 '+signed(last.impact-prior.impact)+'억 원'}</span></div>
   <div class="ins-bars">${rows.map(r=>url(r.url,`<time>${r.year} ↗</time><i><em style="${r.impact<0?'right':'left'}:50%;width:${49*Math.abs(r.impact)/max}%" class="${r.impact<0?'minus':''}"></em></i><b>${signed(r.impact)}</b>`,'')).join('')}</div>
   </div>
   <div class="ins-method"><span>${basis(code)} / 억 원</span><div class="ins-basis">
   <p>${last.shock?'환율 상승 시 공시 손익 영향액에 가정 변동률을 곱한 뒤 공시 변동률로 나눴습니다.':'결산일 화폐성 순자산에 가정 변동률을 곱했습니다. 세금과 추가 헤지 효과는 반영하지 않았습니다.'} 결산일 노출이 일정하다는 가정입니다. 실제 손익이나 매매 규모와 다릅니다.</p>
   <div class="ins-sources">${rows.map(r=>`<p>${url(r.url,r.year+'년 원문')}　${r.shock?r.shock+'% 상승 시 영향':'순자산'} ${signed(r.raw)}억 원</p>`).join('')}</div></div></div></div>`;
 }
 const actions=(code,k,pct)=>`<div class="ins-actions"><button type="button" class="btn primary" data-act="plan" data-id="${code}">영업 계획</button>
 <button type="button" class="btn" data-act="attach-dart" data-id="${code}">미팅 자료에 추가</button>
 <a href="#clients/${code}/hedge/${k==='ALL'?'USD':k}-${pct<0?'down':'up'}-50">${Math.abs(pct)===5?'가상 헤지 비교':'5% 변동 시 헤지 비교'} ›</a>
 <a href="#clients/${code}">기업 관리 ›</a></div>`;
 const selectUnit=(choices,k)=>`<select aria-label="환율 영향 통화" data-ins-unit>${choices.map(u=>`<option value="${u}" ${u===k?'selected':''}>${unitName(u)}</option>`).join('')}</select>`;
 const moves=pct=>`<select aria-label="환율 변동 가정" data-ins-pct>${[-10,-5,-1,1,5,10].map(n=>`<option value="${n}" ${pct===n?'selected':''}>${Math.abs(n)}% ${n>0?'상승':'하락'}</option>`).join('')}</select>`;
 function overview(code,unit,move=5){
  const d=facts[code];
  if(!d)return '';
  const choices=units(code),k=choices.includes(unit)?unit:choices[0];
  const col=(title,items,ref)=>`<div><small>${url(d.links[ref],title)}</small>${items?.length?items.map(([person,role])=>`<b>${person}</b><span>${role||''}</span>`).join(''):'<span>미확인</span>'}</div>`;
  return `<section class="panel ins" data-ins="${code}"><div class="ins-title"><h2>${window.KitEnt.fact(code)?'2023~2025년 결산 환율 민감도':'환위험과 거래 현황'}</h2><div>${selectUnit(choices,k)}${moves(move)}</div></div>
  ${annualChart(code,k,move)}
  ${window.KitEnt.fact(code)?'<small>2025년 말 사업보고서 기준 / 분기 공시와 기준일이 다릅니다.</small>':''}
  <div class="ins-facts">${col('재무 담당 임원',d.person,'p')}${col('금융기관 약정',d.bank,'b')}${col('파생상품 상대방',d.partner,'r')}</div>
  <p><b>환위험 관리</b>　${d.policy}</p><small>2025년 사업보고서 기준입니다. 금융기관 약정만으로 파생상품 거래처를 확인할 수 없습니다.</small>
  ${actions(code,k,move)}</section>`;
 }
 function capture(root){
  const code=root.dataset.ins,k=root.querySelector('[data-ins-unit]').value,pct=Number(root.querySelector('[data-ins-pct]').value);
  const rows=impact(code,k,pct),d=facts[code];
  return {kind:'DART 공시',key:'dart:'+k+':'+pct,filing:filing(code)+'/'+k+'/'+pct,
   title:`${unitName(k)} ${Math.abs(pct)}% ${pct>0?'상승':'하락'} 가정 / ${basis(code)}`,
   note:rows.map(r=>r.year+'년 '+signed(r.impact)+'억 원').join(' / ')+'\n결산일 기준 추정치\n'+d.policy,question:d.question};
 }
 function matrix(rows,k,pct,filter){
  const matches=rows.flatMap(c=>{
   const series=impact(c.code,k,pct);
   if(!series)return [];
   const [a,b,z]=series.map(r=>r.impact);
   if(filter==='loss'&&z>=0||filter==='gain'&&z<=0||filter==='flip'&&b*z>=0)return [];
   return [{c,a,b,z}];
  }).sort((a,b)=>a.z-b.z);
  const max=Math.max(1,...matches.map(r=>Math.abs(r.z)));
  return `<section class="panel ins ins-matrix"><div class="ins-title"><h2>공시 기준 환율 영향 <small>${matches.length}개사</small></h2><div>
  ${selectUnit(['USD','EUR','JPY','ALL'],k)}${moves(pct)}
  <select data-ins-filter aria-label="영향 구분">${[['','전체 방향'],['loss','손실 예상'],['gain','이익 예상'],['flip','전년 대비 방향 전환']].map(([key,label])=>`<option value="${key}" ${filter===key?'selected':''}>${label}</option>`).join('')}</select></div></div>
  <p>결산일 기준 추정치 / 억 원　${k==='ALL'?'통합 외화 민감도만 수록한 기업입니다.':'해당 통화의 3개년 수치가 있는 기업만 표시합니다.'} 세전과 세후, 잔액 기준이 다르므로 기업별 변화 방향을 함께 확인하세요.</p>
  ${matches.length?`<div class="ins-tab"><div class="ins-tr ins-th"><span>기업 / 산출 기준</span><span>2023</span><span>2024</span><span>2025</span><span>전년 대비</span><span>근거</span></div>
  ${matches.map(({c,a,b,z})=>`<div class="ins-tr">
    <div><a class="company-link" href="#clients/${c.code}">${c.name}</a><small>${basis(c.code)}</small></div>
    <span>${signed(a)}</span><span>${signed(b)}</span><strong>${signed(z)}<i><em class="${z<0?'minus':''}" style="${z<0?'right':'left'}:50%;width:${Math.abs(z)*49/max}%"></em></i></strong>
    <span>${change(z,b)}</span><a href="${filing(c.code)}/${k}/${pct}">공시 ›</a></div>`).join('')}</div>`:'<p class="empty">조건에 맞는 공시가 없습니다. 통화나 필터를 변경해 주세요.</p>'}</section>`;
 }
 return {impact,flipped,units,overview,matrix,capture,passes,searchIndex,filing};
})();
