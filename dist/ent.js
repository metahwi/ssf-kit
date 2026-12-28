// Public filing facts only. Customer meeting examples live in examples.js.
window.KitEnt=(()=>{
 'use strict';
 const raw=window.KIT_ENT_DATA;
 const order=['352820','122870','041510','035900'];
 const facts={
  '352820':{
   short:'HYBE',person:[['이경준','CFO']],
   bank:[['하나은행 도쿄지점','외화대출 431.58억 원 / 2028.07.18 만기'],['KDB산업은행, 신한은행, 국민은행','원화대출'],['JPMorgan Chase','보증신용장 담보']],
   policy:'영업 수익과 비용의 통화 차이, 해외 종속기업 순투자를 환위험 요인으로 구분합니다.',
   limit:'공시된 지분 관련 풋옵션으로 통화 헤지 여부를 판단할 수 없습니다.',
   sales:'북미 고객계약 매출 1조 5,366.64억 원 / 연결 매출의 41.83%',
   evidence:'Smash Capital Fund II의 잔여 출자약정 14,455,335.40달러는 향후 출자 요청에 따라 납입 예정입니다.',
   focus:'달러 환노출과 환전 예정액',question:'달러 수취액 중 달러로 지급할 비용과 기존 헤지분을 제외하면, 언제 얼마를 원화로 바꾸실 예정인가요?',
   check:'달러 입출금과 기존 헤지 내역을 확인한 뒤, 실제 환전할 금액을 기준으로 헤지 비율별 손익을 비교합니다.'
  },
  '122870':{
   short:'YG',person:[['김수경 이사','CFO / 2026년 8월부터']],
   bank:[['SBJ은행','일반자금대출 실행액 691,784,238엔'],['신한은행','금융자산 담보 제공']],
   policy:'현금흐름에 영향을 주는 외환위험을 관리합니다. 현금흐름과 무관한 해외사업 환산 위험은 특수한 경우에만 헤지할 수 있다고 밝혔습니다.',
   limit:'공시 대상 기간의 파생상품 및 풋백옵션 거래는 해당 사항 없음으로 기재했습니다.',
   sales:'수출 매출 2,344.08억 원 / 공연 수출 580.65억 원',
   evidence:'전체 외화 환율이 10% 오를 때 세전순이익 증가 추정액은 전년 말 35.54억 원에서 9월 말 43.30억 원으로 늘었습니다.',
   focus:'엔화 차입 상환과 공연 정산',question:'일본 공연 정산액 중 같은 법인의 엔화 차입 상환에 실제로 쓸 수 있는 금액과 날짜는 어떻게 되나요?',
   check:'상환 주체와 정산 계좌를 먼저 확인하고, 상계 가능한 금액을 제외한 잔액만 매수 또는 매도 대상으로 검토합니다.'
  },
  '041510':{
   short:'SM',person:[['조혁민 비등기이사','CFO']],
   bank:[['국민은행, 미쓰이스미토모은행','연결 약정 내역 기재']],
   policy:'USD, JPY, CNY를 주요 거래 통화로 밝히고 지배기업 재무 부서가 위험관리 활동을 주관합니다.',
   limit:'파생거래 손익이 기재돼 있으나 해당 금액을 통화 헤지 손익으로 특정할 수 없습니다.',
   sales:'엔터테인먼트 부문 수출 3,256.12억 원 / 부문 매출 기준',
   focus:'통화별 정산액과 매도 한도',question:'현지 비용과 환불액이 확정되기 전에도 본사가 매도할 수 있는 최소 보장액은 얼마인가요?',
   check:'정산서의 확정분과 추가 공제 가능액을 구분하고, 통화별 한도 승인 시점을 확인합니다.'
  },
  '035900':{
   short:'JYP',person:[['변상봉 부사장','CFO']],
   bank:[['하나은행','매입외환대출(외화수표) 약정 156만 달러']],
   policy:'분기보고서는 연결 주석을 참조합니다. 2025년 결산 주석은 판매, 구매, 차입의 USD, JPY, CNY, EUR 노출을 설명합니다.',
   limit:'매입외환대출 약정은 선물환 계약이나 실제 헤지 비율을 나타내지 않습니다.',
   sales:'연결 콘서트 매출 1,244.01억 원 / MD 매출 1,630.24억 원',
   focus:'공연과 상품 대금 회수 시점',question:'콘서트와 MD 판매대금의 정산 주기가 다르면 외화 매도 시점을 어떻게 나누나요?',
   check:'계약별 회수일과 매입외환대출 사용 여부를 확인하고 만기가 겹치는 금액을 구분합니다.'
  }
 };
 const label='2026년 3분기 보고서';
 const fact=code=>Object.hasOwn(facts,code)?facts[code]:null;
 const name=code=>window.KIT_ANNUAL.find(c=>c.code===code).name;
 const source=(code,key,text)=>`<a href="https://dart.fss.or.kr/${raw[code].links[key]}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
 const profileLink=code=>'#clients/'+code;
 const compareLink=code=>'#filings/compare/strategy/'+code;
 const logo=code=>`<img src="assets/logos/${code}.png" alt="" width="26" height="26">`;
 const fmt=(n,sign=true)=>(sign&&n>0?'+':'')+(n||0).toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const money=(n,sign=true)=>fmt(n/1e8,sign);
 const period=i=>`${i<2?2026:2025}년 ${i%2?'1~9월':'7~9월'}`;
 const amount=(n,unit='')=>`<b class="${n<0?'en-loss':'en-gain'}">${money(n)}${unit}</b>`;
 function netFx([gain,loss,up,down]){
  const fx=gain-loss,translation=up-down;
  return {gain,loss,up,down,fx,translation,total:fx+translation};
 }
 function figures(code,i){
  const row=raw[code].rows[i],sales=row[4],op=row[5],f=netFx(row);
  return {...f,sales,op,x:f.fx/sales*100,y:f.translation/sales*100};
 }
 // The USD reference rate is market context only. It is never used to compute P&L.
 const averages=new Map();
 function annualRate(year){
  if(!averages.has(year)){
   const daily=Object.entries(window.kitHistory.rates)
    .filter(([date,r])=>date.startsWith(year+'-')&&Number.isFinite(r.KRW)&&r.KRW>0);
   const mean=daily.reduce((sum,[,r])=>sum+r.KRW,0)/daily.length;
   averages.set(year,daily.length>=240?mean:null);
  }
  return averages.get(year);
 }
 function annualResults(code){
  return (raw[code]?.annualFx||[]).map(([year,sourceYear,...values])=>{
   const url=window.KIT_FX_BASIS[code].rows.find(r=>r.year===sourceYear).url;
   const mean=annualRate(year);
   return {year,sourceYear,url,mean,rate:mean===null?'—':fmt(mean,false)+'원',...netFx(values)};
  });
 }
 function annualFx(code){
  const years=annualResults(code);
  if(!years.length)return '';
  const peak=Math.max(...years.map(d=>Math.abs(d.total)),1);
  const rows=years.map((d,index)=>{
   const sign=d.total<0?'loss':'gain',width=Math.abs(d.total)/peak*50;
   const ref=d.sourceYear+'년 사업보고서 연결 주석 26'+(d.year===d.sourceYear?'':' 전기 비교액');
   const prev=years[index-1];
   const details=[
    `${d.year}년 외환 손익  ${money(d.total)}억 원`,
    `외환차익  ${money(d.gain,false)}억 원`,`외환차손  ${money(d.loss,false)}억 원`,
    `외화환산이익  ${money(d.up,false)}억 원`,`외화환산손실  ${money(d.down,false)}억 원`
   ];
   if(prev?.year===d.year-1){
    details.push(`전년 대비 손익  ${money(d.total-prev.total)}억 원`);
    if(d.mean!==null&&prev.mean!==null)details.push(`전년 대비 평균 환율  ${fmt(d.mean-prev.mean)}원`);
   }
   const hint=details.join('&#10;');
   return `<tr><td><a href="https://dart.fss.or.kr/${d.url}" aria-label="${d.year}년 외환 손익 / ${ref}" target="_blank" rel="noopener noreferrer">${d.year}년 ↗</a><span class="fy-mobile">${d.rate}</span></td>
    <td>${d.rate}</td><td>${money(d.fx)}</td><td>${money(d.translation)}</td>
    <td><span class="fy-total ${sign}" tabindex="0" data-ds-tip="${hint}" aria-label="${hint}" role="img">
     <span class="fy-plot" aria-hidden="true"><i style="width:${width}%"></i></span><b>${money(d.total)}</b>
    </span></td></tr>`;
  }).join('');
  return `<div class="fy-fx">
   <div class="fy-title"><h3>연간 손익</h3><span>1~12월 / 연결 / 전체 통화 / 세전 / 억 원</span>
    <a class="fy-compare" href="#clients/${code}/hedge">달러선물 헤지 비교 (2023.01~2026.09) ›</a></div>
   <div class="ds-table"><table aria-label="연도별 외환 손익과 원/달러 연평균 환율">
    <thead><tr><th scope="col">결산 연도<span class="fy-mobile">평균 환율</span></th><th scope="col">원/달러 연평균</th>
     <th scope="col">외환차손익</th><th scope="col">외화환산손익</th><th scope="col">합계</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
   <p>연결 주석 26 기준. 2022년은 2023년 사업보고서의 전기 수치입니다.</p>
   <p>원/달러는 <a href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter ↗</a> 일별 환율의 연평균입니다. 외환 손익만으로 환헤지 여부나 성과를 판단할 수 없습니다.</p>
  </div>`;
 }
 function audit(code,i){
  const a=figures(code,i);
  return `<div class="en-audit"><div class="en-head"><b>${period(i)} 연결 기준 / 억 원</b><span>${source(code,'b','연결 주석')} ${source(code,'i','연결 손익계산서')}</span></div>
   <dl>${[['외환차익',a.gain],['외환차손',a.loss],['외화환산이익',a.up],['외화환산손실',a.down],['매출액',a.sales],['영업이익',a.op]].map(([k,v])=>`<div><dt>${k}</dt><dd>${money(v,false)}</dd></div>`).join('')}</dl>
   <p>외환차손익은 외환차익에서 외환차손을, 환산손익은 외화환산이익에서 외화환산손실을 뺀 값입니다. ${code==='041510'?'SM은 기타손익과 금융손익 주석의 해당 항목을 합산했습니다. ':''}분기 중 환입 등으로 음수인 항목은 원문 부호를 유지했습니다. 원 단위 계산 후 반올림합니다.</p>
  </div>`;
 }
 function controls(i){
  return `<div class="en-tools"><select data-en-year aria-label="손익 연도"><option value="0">2026년</option><option value="2" ${i>=2?'selected':''}>2025년</option></select>
   <div>${['3분기','1~9월 누적'].map((s,j)=>`<button type="button" data-en-period="${j}" aria-pressed="${i%2===j}">${s}</button>`).reverse().join('')}</div></div>`;
 }
 function policy(code){
  const d=fact(code);
  return `<p>${d.policy} ${d.limit}</p><div class="en-links">${source(code,'r','위험관리')}${code==='035900'?`<a href="https://dart.fss.or.kr/${KIT_DART[code].links.b}" target="_blank" rel="noopener noreferrer">2025년 연결 주석 ↗</a>`:''}${source(code,'b','금융기관 약정')}</div>`;
 }
 function attach(code){return `<button class="btn" type="button" data-act="attach-ent" data-id="${code}">미팅 자료에 추가</button>`}
 // Annual USD sensitivity is distinct from the quarterly, all-currency P&L above.
 function usdEvidence(code){
  if(code!=='352820')return '';
  const {rows,basis}=window.KIT_FX_BASIS[code];
  return `<div class="en-usd"><div class="en-head"><b>달러 환율 ${rows[0].shock}% 상승 시 ${basis} 영향</b><a href="#clients/${code}/hedge/USD-down-50">환율 민감도 시나리오 ›</a></div>
   <div class="en-usd-years">${rows.map(r=>`<a href="https://dart.fss.or.kr/${r.url}" target="_blank" rel="noopener noreferrer"><small>${r.year}년 말 ↗</small><b>${fmt(r.value)}억 원</b></a>`).join('')}</div>
   <small>각 결산일 기준 공시 민감도입니다. 월별 달러 수취액과 실제 환헤지 규모는 고객 확인이 필요합니다.</small></div>`;
 }
 function profile(code,i=1,view='client'){
  const d=fact(code),a=figures(code,i),other=figures(code,(i+2)%4);
  const delta=a.total-other.total;
  const prev=window.KIT_DART[code].person[0][0].split(' ')[0];
  return `<section class="panel en en-profile" data-en="${code}" data-view="${view}" data-index="${i}">
   <div class="en-head"><h2>외환 손익과 거래 현황</h2>${controls(i)}</div>
   <div class="en-kpis" aria-live="polite">
    <div><small>${period(i)} 합산 손익</small>${amount(a.total,'억 원')}<small>${i<2?'전년 동기 대비 '+money(delta)+'억 원':'2026년 같은 기간 '+money(other.total)+'억 원'}</small></div>
    <div><small>외환차손익</small>${amount(a.fx,'억 원')}<small>매출 대비 ${fmt(a.x)}%</small></div>
    <div><small>외화환산손익</small>${amount(a.translation,'억 원')}<small>매출 대비 ${fmt(a.y)}%</small></div>
   </div>
   <small>연결 주석의 두 손익 합계입니다. 외환 거래와 환산 손익에는 헤지 외의 요인도 반영됩니다.</small>${audit(code,i)}${annualFx(code)}
   <div class="en-cut"><b>${label}</b><small>2026.09.30 기준</small></div>
   <div class="en-grid">
    <div>${source(code,'p','재무 담당 임원')}<strong>${d.person[0][0]}</strong><span>${d.person[0][1]}</span>${!d.person[0][0].startsWith(prev)?`<small>2025년 말 CFO　${prev}</small>`:''}</div>
    <div>${source(code,'b','금융기관 약정')}${d.bank.map(([bank,info])=>`<strong>${bank}</strong><span>${info}</span>`).join('')}</div>
    <div>${source(code,'r','위험관리 및 파생거래')}<p>${d.policy} ${d.limit}</p>${code==='035900'?`<a href="https://dart.fss.or.kr/${KIT_DART[code].links.b}" target="_blank" rel="noopener noreferrer">2025년 주석 ↗</a>`:''}</div>
   </div>
   ${d.evidence?`<p>${source(code,'r','9월 말 외화 정보')}　${d.evidence}</p>`:''}
   <p>${source(code,'s','1~9월 매출')}　${d.sales}</p>
   <small>약정 은행과 통화 파생상품 상대방은 구분해야 합니다. 매출 지역만으로 결제 통화를 특정할 수 없습니다.</small>
   ${usdEvidence(code)}
   <div class="en-ask"><b>미팅 질문</b>　${d.question}</div>
   <div class="en-links"><a href="${compareLink(code)}/p${i}">엔터 4사 환헤지 비교 ›</a>
    ${view==='client'?`<a href="#filings/overview/${code}">기업 공시 ›</a>`:`<a href="${profileLink(code)}">기업 관리 ›</a>`}${attach(code)}</div>
  </section>`;
 }
 function capture(code,i){
  const a=figures(code,i);
  return {kind:'엔터 업종 공시',key:'ent:'+code+':'+i,filing:compareLink(code)+'/p'+i,
   title:period(i)+' 외환 관련 손익 / '+name(code),
   note:`외환차손익 ${money(a.fx)}억 원 / 외화환산손익 ${money(a.translation)}억 원 / 합계 ${money(a.total)}억 원\n연결 주석 기준, 헤지 성과와 구분\n${label}　${fact(code).policy}`,
   question:fact(code).question};
 }
 function materials(code,selected=1){
  const years=annualResults(code);
  const periods=[selected,...[1,0,3,2].filter(i=>i!==selected)].map(i=>({label:period(i),material:capture(code,i)}));
  if(!years.length)return periods;
  const range=years[0].year+'~'+years.at(-1).year+'년 연간 비교';
  const lines=years.map(d=>`${d.year}년  ${money(d.total)}억 원  /  평균 원/달러 환율 ${d.rate}`);
  periods.push({label:range,material:{
   kind:'기업 공시',key:'ent:'+code+':annual:'+years[0].year+'-'+years.at(-1).year,filing:'#filings/overview/'+code,
   title:range+' / '+name(code)+' 외환 손익',
   note:['연결 주석 26 / 전체 통화 / 세전',...lines,'원/달러는 Frankfurter 일별 환율의 연평균입니다.'].join('\n')
  }});
  return periods;
 }
 function plot(codes,focus,i){
  const all=codes.map(c=>figures(c,i));
  const axis=k=>{
   const v=all.map(a=>a[k]), hi=Math.max(0,...v),lo=Math.min(0,...v),step=(hi-lo||1)*.17;
   return n=>12+76*(n-lo+step)/(hi-lo+2*step);
  };
  const x=axis('x'),y=axis('y');
  return `<div class="en-chart"><small>↑ 외화환산손익 / 매출액</small>
   <div class="en-map" style="--zx:${x(0)}%;--zy:${y(0)}%">
    <i>환산이익</i><i>환산손실</i><small class="en-zero">0</small>
    <span class="en-coord">${fact(focus).short}　${fmt(figures(focus,i).x)}% / ${fmt(figures(focus,i).y)}%</span>
    ${codes.map((c,j)=>{
     const a=all[j],tx=x(a.x),ty=y(a.y);
     const hint=`${name(c)} 외환차손익 ${fmt(a.x)}%, 환산손익 ${fmt(a.y)}%`;
     return `<button type="button" aria-label="${hint}" title="${hint}" aria-pressed="${focus===c}" class="en-dot" data-en-firm="${c}" style="left:${tx}%;bottom:${ty}%">${logo(c)}<span>${fact(c).short}</span></button>`;
    }).join('')}
   </div><small>외환차손익 / 매출액 →</small></div>`;
 }
 function focusPanel(code,i){
  const a=figures(code,i),d=fact(code);
  return `<div class="en-focus" aria-live="polite">
   <div class="en-head"><a class="company-link" href="${profileLink(code)}">${logo(code)}${name(code)}</a>${amount(a.total,'억 원')}</div>
   <small>${period(i)} 합산 손익 / 매출 대비 ${fmt(a.total/a.sales*100)}%</small>
   <p><b>${d.focus}</b></p>${policy(code)}
   <div class="en-ask">${d.question}</div>
   <div class="en-links">${attach(code)}<a href="#filings/overview/${code}">기업 공시 ›</a></div>
  </div>`;
 }
 function results(codes,focus,i){
  return `<div class="en-head"><h2>외환 손익 비교</h2>${controls(i)}</div>
  <p>매출 대비 손익 비중입니다. 기업을 선택하면 2026년 3분기 보고서에서 확인한 관리 방식과 미팅 질문이 표시됩니다.</p>
  <div class="en-pair">${plot(codes,focus,i)}${focusPanel(focus,i)}</div>
  <div class="en-table"><div class="en-row"><span>기업 / 억 원</span><span>외환차손익</span><span>외화환산손익</span><span>합산 손익</span><span>매출 대비</span></div>
  ${codes.map(c=>{
   const a=figures(c,i);
   return `<button class="en-row" type="button" data-en-firm="${c}" aria-pressed="${focus===c}"><span>${fact(c).short}</span>
    <span>${money(a.fx)}<small>${fmt(a.x)}%</small></span><span>${money(a.translation)}<small>${fmt(a.y)}%</small></span>
    ${amount(a.total)}<span>${fmt(a.total/a.sales*100)}%</span></button>`;
  }).join('')}</div>
  <small>외환차손익과 외화환산손익의 합계입니다. 환헤지 비율이나 성과 순위로 해석할 수 없습니다.</small>
  <div class="en-check">${audit(focus,i)}</div>`;
 }
 function stressRows(codes,year,move,ratio,unit){
  return codes.map(c=>{
   const choices=KitInsights.units(c);
   const k=choices.includes(unit)?unit:'ALL';
   const r=KitInsights.impact(c,k,move)[year-2023];
   const after=r.impact*(100-ratio)/100;
   const basis=KIT_FX_BASIS[c].basis;
   return `<article><div class="en-head"><b>${logo(c)}${fact(c).short}</b><small>${k==='ALL'?'전체 외화':k} / ${basis}</small></div>
    <div class="en-change"><span>추가 헤지 전<b>${fmt(r.impact)}</b></span><span>→</span><span>가정 적용 후<b>${fmt(after)}</b></span></div>
    <strong>${r.impact<0?'줄어든 손실':'포기한 이익'}　${fmt(Math.abs(after-r.impact),false)}억 원</strong>
    <div class="en-links"><a target="_blank" rel="noopener noreferrer" href="https://dart.fss.or.kr/${r.url}">${year}년 원문 ↗</a>
    <a href="#clients/${c}/hedge/${k==='ALL'?'USD':k}-${move<0?'down':'up'}-${ratio}">3개년 비교 ›</a></div></article>`;
  }).join('');
 }
 function stress(codes){
  const select=(key,label,rows)=>`<label>${label}<select data-en-input="${key}">${rows.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
  return `<h2>결산일 환노출에 추가 헤지를 했다면</h2>
  <div class="en-sim">${select('year','결산 연도',[2025,2024,2023].map(y=>[y,y+'년']))}
  ${select('unit','개별 통화',[['USD','USD'],['JPY','JPY']])}
  ${select('move','환율 가정',[[-5,'5% 하락'],[5,'5% 상승']])}
  <label>추가 헤지 비율 <output>50%</output><input type="range" min="0" max="100" step="10" value="50" data-en-input="ratio"></label></div>
  <p>각 사가 공시한 10% 환율 상승 민감도를 5% 변동으로 환산합니다. ${codes.includes('122870')?'YG는 전체 외화 동시 변동 기준으로만 표시합니다. ':''}세전과 세후 기준이 달라 회사 간 금액을 직접 비교하기 어렵습니다.</p>
  <div class="en-cases" aria-live="polite">${stressRows(codes,2025,-5,50,'USD')}</div>
  <small>단위 억 원 / 선택 비율만큼 손익이 상쇄된다고 가정합니다. 기존 헤지, 결제 시차, 비용을 별도로 조정하지 않았습니다. 실제 계약 금액과 헤지 비율은 미확인입니다.</small>`;
 }
 function policies(codes,focus,peer){
  const pair=[focus,peer||codes.find(c=>c!==focus)].filter(Boolean);
  const line=(title,body)=>`<div class="en-line"><strong>${title}</strong>${pair.map(c=>`<div>${body(c,fact(c))}</div>`).join('')}</div>`;
  return `<div class="en-side ${pair.length===1?'en-single':''}">
   ${line('비교 기업',(c,d)=>`<label>${logo(c)}<select data-en-side="${pair.indexOf(c)}" aria-label="비교 기업 ${pair.indexOf(c)+1}">${codes.map(k=>`<option value="${k}" ${k===c?'selected':''}>${name(k)}</option>`).join('')}</select></label>`)}
   ${line('위험관리 정책',(c,d)=>`${d.policy}<br>${source(c,'r','위험관리 원문')}${c==='035900'?` / <a href="https://dart.fss.or.kr/${KIT_DART[c].links.b}" target="_blank" rel="noopener noreferrer">연간 주석 ↗</a>`:''}`)}
   ${line('통화 헤지 근거',(c,d)=>d.limit)}
   ${line('공시에서 확인한 내용',(c,d)=>d.evidence||(c==='041510'?'달러, 엔화, 위안화로 표시된 거래가 주요 환위험 요인입니다.':'달러 외화수표 매입 약정입니다. 실제 실행액과 결제일은 별도 확인이 필요합니다.'))}
   ${line('금융기관 약정',(c,d)=>d.bank.map(b=>b.join(' / ')).join('<br>')+'<br>'+source(c,'b','연결 주석'))}
   ${line('매출 구성',(c,d)=>d.sales+'<br>'+source(c,'s','매출 원문'))}
   ${line('외환 관련 손익',c=>`1~9월　${amount(figures(c,1).total,'억 원')}<br>7~9월　${amount(figures(c,0).total,'억 원')}`)}
   ${line('미팅 확인 사항',(c,d)=>`<b>${d.focus}</b><p>${d.check}</p><div class="en-links"><button type="button" class="btn" data-act="plan-ent" data-id="${c}">영업 계획</button><a href="${profileLink(c)}">기업 관리 ›</a></div>`)}
   <small>2026년 3분기 보고서 기준 / 매출과 약정 정보는 실제 결제 통화나 헤지 비율을 뜻하지 않습니다.</small></div>`;
 }
 function compare(codes,focus,i=1,mode='reported',peer){
  codes=order.filter(c=>codes.includes(c));
  if(!codes.includes(focus))focus=codes[0];
  return `<section class="panel en en-compare" data-en="${focus}" data-view="compare" data-index="${i}" data-codes="${codes.join(',')}">
   <div class="en-head en-top"><h2>엔터테인먼트 환헤지 전략</h2><div class="en-tools"><div>
   ${[['reported','공시 손익'],['policy','관리 방식'],['stress','가상 헤지']].map(([k,t])=>`<button type="button" data-en-mode="${k}" aria-pressed="${mode===k}">${t}</button>`).join('')}</div></div></div>
   ${mode==='stress'?stress(codes):mode==='policy'?policies(codes,focus,peer):results(codes,focus,i)}
  </section>`;
 }
 function renderPeers(rows){
  const codes=rows.filter(c=>fact(c.code)).map(c=>c.code);
  if(!codes.length)return '';
  const [,,,focus,p,peer]=location.hash.split('/');
  return compare(codes,focus,/^p[0-3]$/.test(p)?Number(p[1]):1,['policy','stress'].includes(p)?p:'reported',codes.includes(peer)&&peer!==focus&&codes.includes(focus)?peer:null);
 }
 function refresh(root,b){
  let {en:focus,view,index}=root.dataset;
  const codes=root.dataset.codes?.split(',');
  let i=Number(index);
  if(b.hasAttribute('data-en-year'))i=i%2+Number(b.value);
  if(b.hasAttribute('data-en-period'))i=i-i%2+Number(b.dataset.enPeriod);
  if(b.dataset.enFirm)focus=b.dataset.enFirm;
  const comparison=view==='compare';
  const which=b.hasAttribute('data-en-year')?'[data-en-year]':b.dataset.enMode?'[data-en-mode="'+b.dataset.enMode+'"]':'[data-en-period="'+i%2+'"]';
  const container=root.parentElement;
  if(b.dataset.enFirm){
   root.dataset.en=focus;
   root.querySelectorAll('[data-en-firm]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.enFirm===focus));
   root.querySelector('.en-coord').textContent=fact(focus).short+'　'+fmt(figures(focus,i).x)+'% / '+fmt(figures(focus,i).y)+'%';
   root.querySelector('.en-focus').outerHTML=focusPanel(focus,i);
   root.querySelector('.en-check').innerHTML=audit(focus,i);
  }else{
   root.outerHTML=comparison?compare(codes,focus,i,b.dataset.enMode):profile(focus,i,view);
   container.querySelector('.en '+which)?.focus({preventScroll:true});
  }
  if(comparison&&location.hash.startsWith('#filings/compare/strategy/'))history.replaceState(null,'',compareLink(focus)+'/'+(b.dataset.enMode&&b.dataset.enMode!=='reported'?b.dataset.enMode:'p'+i));
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-en-firm],[data-en-mode],[data-en-period]');
  if(b)refresh(b.closest('[data-en]'),b);
 });
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-en-side]')){
   const root=e.target.closest('[data-en]'),codes=root.dataset.codes.split(',');
   const pair=Array.from(root.querySelectorAll('[data-en-side]'),el=>el.value);
   const side=Number(e.target.dataset.enSide);
   if(pair[0]===pair[1])pair[1-side]=e.target.querySelector('[selected]').value;
   root.dataset.en=pair[0];
   root.querySelector('.en-side').outerHTML=policies(codes,...pair);
   root.querySelectorAll('[data-en-side]')[side].focus({preventScroll:true});
   if(location.hash.startsWith('#filings/compare/strategy/'))history.replaceState(null,'',compareLink(pair[0])+'/policy/'+pair[1]);
  }
  if(e.target.matches('[data-en-year]'))refresh(e.target.closest('[data-en]'),e.target);
 });
 document.addEventListener('input',e=>{
  if(!e.target.matches('[data-en-input]'))return;
  const root=e.target.closest('[data-en]');
  const val=k=>root.querySelector('[data-en-input="'+k+'"]').value;
  root.querySelector('output').textContent=val('ratio')+'%';
  root.querySelector('.en-cases').innerHTML=stressRows(root.dataset.codes.split(','),Number(val('year')),Number(val('move')),Number(val('ratio')),val('unit'));
 });
 return {fact,order,period,figures,annualFx,annualResults,materials,profile,renderPeers,capture,label,source,compareLink,stressRows};
})();
