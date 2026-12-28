// HYBE actuals include any existing hedges. Simulate an incremental USD futures position,
// without inferring USD cash flows from the group's multi-currency P&L or after-tax sensitivities.
window.KitHybeHedge=(()=>{
 'use strict';
 const code='352820',lot=10000,wonPerTick=lot/10; // KRX USD 10,000 per contract, KRW 0.1 tick
 const route='#clients/'+code+'/hedge';
 const initial={side:'sell',amount:1000,ratio:50,fee:1550}; // amount in USD 10,000
 const fmt=(n,d=0)=>n.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d});
 const sign=v=>v<0?'−':v>0?'+':'';
 const won=v=>sign(v)+fmt(Math.abs(v))+'원';
 // Preserve small changes after costs, even below one hundredth of an eok.
 const money=v=>sign(v)+fmt(Math.abs(v)/1e8,v&&Math.abs(v)<5000000?(Math.abs(v)<5000?8:4):2);
 const quote=t=>fmt(t/10,1);
 const dates=d=>d.slice(0,4)+'.'+d.slice(4,6)+'.'+d.slice(6);
 const encode=s=>['futures',s.side,s.amount,s.ratio,s.fee].join('-');
 function valid(s){
  const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  return (s.side==='sell'||s.side==='buy')&&inRange(s.amount,1000000)&&s.amount>0&&inRange(s.ratio,100)&&inRange(s.fee,100000);
 }
 function parse(params){
  const m=/^futures-(sell|buy)-(\d{1,7})-(\d{1,3})-(\d{1,6})$/.exec(params);
  const s=m&&{side:m[1],amount:+m[2],ratio:+m[3],fee:+m[4]};
  return s&&valid(s)?s:{...initial};
 }
 // Prices are recovered in integer ticks from the fund's futures valuations, not its share price.
 function ticks(value,quantity100){
  const t=value/(quantity100*10);
  if(!Number.isInteger(t)||t<=0)throw new Error('Invalid futures valuation');
  return t;
 }
 function legs(year,months){
  const quotes=window.KIT_USD_MARKS.filter(([d])=>d>=year+'0102'&&d<=(months===12?(year+1)+'0102':year+'1001'));
  if(quotes.length!==months+2)throw new Error('Incomplete USD marks for '+year);
  return quotes.slice(1).map(([date,value,qty],i)=>{
   const [start,v,q,next,nq]=quotes[i];
   const enter=i===0?ticks(v,q):ticks(next,nq);
   const exit=ticks(value,qty);
   return {start,date,enter,exit};
  });
 }
 function calculate(s){
  if(!valid(s))throw new RangeError('Invalid hedge inputs');
  const contracts=Math.floor(s.amount*s.ratio/100),direction=s.side==='sell'?1:-1;
  const actual=KitEnt.annualResults(code).filter(d=>d.year>=2023&&d.year<=2025);
  if(actual.length!==3||actual.some((d,i)=>d.year!==2023+i))throw new Error('Incomplete annual FX results');
  const ytd={year:2026,total:KitEnt.figures(code,1).total,url:KIT_ENT_DATA[code].links.b,interim:true};
  const rows=[...actual,ytd].map(d=>{
   const trail=legs(d.year,d.interim?9:12);
   const open=trail[0].enter,close=trail.at(-1).exit;
   const roll=trail.slice(1).reduce((sum,r,i)=>sum+r.enter-trail[i].exit,0);
   const gross=direction*contracts*wonPerTick*(open-close+roll);
   const fees=contracts*s.fee*2*trail.length,net=gross-fees;
   return {year:d.year,url:d.url,interim:d.interim,trail,open,close,roll,gross,fees,net,actual:d.total,after:d.total+net};
  });
  const totals={};
  for(const k of ['actual','gross','fees','net','after'])totals[k]=rows.reduce((v,r)=>r.interim?v:v+r[k],0);
  return {rows,totals,contracts};
 }
 const title=r=>r.interim?'2026년 1~9월':r.year+'년';
 const action=s=>s.side==='sell'?'매도':'매수';
 const yearLink=r=>`<a href="https://dart.fss.or.kr/${r.url}" target="_blank" rel="noopener noreferrer" aria-label="${title(r)} 연결 주석">${title(r)} ↗</a>`;
 function outcome(r){
  if(!r.net)return '변화 없음';
  if(!r.after)return '손익분기';
  if(r.actual>0&&r.after<0)return '손실 전환';
  if(r.actual<0&&r.after>0)return '이익 전환';
  return r.actual<0?(r.net>0?'손실 감소':'손실 증가'):(r.net>0?'이익 증가':'이익 감소');
 }
 function summary(s,n){
  if(!n)return s.ratio?'헤지 금액이 1계약 미만입니다':'추가 헤지 없음';
  return `미국달러선물 ${fmt(n)}계약 ${action(s)} / ${fmt(n)}만 달러`;
 }
 function results(s){
  const {rows,totals,contracts}=calculate(s);
  const high=Math.max(...rows.filter(r=>!r.interim).map(r=>Math.abs(r.net)),1);
  const row=(r,total=false)=>{
   const tip=[total?'3개년 합계':title(r),'공시 외환 손익  '+won(r.actual),
    '선물 매매손익  '+won(r.gross),'수수료  '+fmt(r.fees)+'원','순손익  '+won(r.net),
    '가상 헤지 후  '+won(r.after)].join('&#10;');
   const width=Math.abs(r.net)*49/high;
   const tone=r.net<0?'negative':r.net>0?'positive':'';
   return `<tr class="${total?'hh-total':r.interim?'hh-ytd':''}">
    <th scope="row">${total?'3개년 합계':yearLink(r)}${r.interim?'<small>합계 제외</small>':''}</th>
    <td>${money(r.actual)}</td><td class="hh-after">${money(r.after)}</td>
    <td class="${tone}"><span class="hh-diff" role="img" aria-label="${tip}" tabindex="0" data-ds-tip="${tip}">
     ${total||r.interim?'':`<span class="hh-rail" aria-hidden="true"><i style="width:${width}%"></i></span>`}
     <b>${money(r.net)}</b></span></td><td class="hh-result">${outcome(r)}</td></tr>`;
  };
  return `<div class="hh-position"><strong>${summary(s,contracts)}</strong>
    <span class="hh-units">연결 / 전체 통화 / 세전 / 억 원　<a href="#filings/overview/${code}">기업 공시 ›</a></span></div>
   <div class="hh-scroll"><table class="hh-table" aria-label="하이브 공시 외환 손익과 달러선물 추가 헤지 후 손익 비교, 억 원">
    <thead><tr><th scope="col">기간</th><th scope="col">공시 손익</th><th scope="col">가상 헤지 후</th><th scope="col">차이</th><th scope="col">손익 변화</th></tr></thead>
    <tbody>${rows.filter(r=>!r.interim).map(r=>row(r)).join('')}${row(totals,true)}</tbody>
    <tbody>${row(rows.at(-1))}</tbody></table></div>
   <p class="hh-note">가상 헤지 후 손익 = 공시 외환 손익 + 달러선물 매매손익 − 수수료　(원 단위 합산 후 반올림)</p>
   <div class="hh-audit">
    <div class="hh-line"><h3>달러선물 손익 계산</h3><a href="https://www.samsungfund.com/etf/product/view.do?id=2ETF73" target="_blank" rel="noopener noreferrer">KODEX 미국달러선물 구성종목 ↗</a></div>
    <div class="hh-scroll"><table class="hh-detail" aria-label="달러선물 가격과 거래 비용">
     <thead><tr><th scope="col">기간</th><th scope="col">진입가 (원)</th><th scope="col">청산가 (원)</th><th scope="col">교체 차액 (원)</th><th scope="col">매매손익 (원)</th><th scope="col">수수료 (원)</th><th scope="col">순손익 (원)</th></tr></thead>
     <tbody>${rows.map(r=>`<tr><th scope="row">${title(r)}</th><td>${quote(r.open)}</td><td>${quote(r.close)}</td>
      <td>${r.roll>0?'+':''}${quote(r.roll)}</td><td>${sign(r.gross)}${fmt(Math.abs(r.gross))}</td><td>${fmt(r.fees)}</td><td>${sign(r.net)}${fmt(Math.abs(r.net))}</td></tr>`).join('')}</tbody>
    </table></div>
    <p>공시 외환 손익은 전체 통화 기준입니다. 공시 수치만으로 기존 헤지 여부나 달러 거래의 손익을 따로 판별할 수 없습니다.</p>
    <p>연중 달러 노출액이 일정하다고 가정합니다. 1계약은 1만 달러이며 소수 계약은 버립니다. 매년 1월물부터 시작해 매월 다음 월물로 교체하고 연말에 청산합니다. 2026년은 9월까지 계산합니다.</p>
    <p>${s.side==='sell'?'매도 손익은 (진입가 − 청산가 + 월물 교체 차액)':'매수 손익은 (청산가 − 진입가 − 월물 교체 차액)'} × 1만 달러 × 계약 수입니다. 교체 차액은 매월 차월물 가격에서 당월물 가격을 뺀 값의 합입니다.</p>
    <p>수수료는 계약당 편도 ${fmt(s.fee)}원으로 가정합니다. 연간 12회 교체 시 진입과 청산을 포함해 26회, 1~9월은 20회입니다. 증거금 조달비용과 체결 오차는 제외했습니다.</p>
   </div>`;
 }
 function capture(root){
  const s=read(root),{rows,totals,contracts}=calculate(s);
  const params=encode(s);
  const line=(label,r)=>`${label}  ${money(r.actual)} → ${money(r.after)}억 원 (차이 ${won(r.net)})`;
  return {key:'fx:'+params,params,kind:'가상 비교',
   title:`하이브 3개년 달러선물 / ${fmt(contracts)}계약 ${action(s)}`,
   note:[`달러 노출액 ${fmt(s.amount)}만 달러 가정 / ${s.ratio}% 추가 헤지 / 편도 ${fmt(s.fee)}원`,
    '연결 공시 외환 손익 → 가상 헤지 후 손익 (세전)',
    ...rows.slice(0,3).map(r=>line(title(r),r)),line('3개년 합계',totals),line('2026년 1~9월 별도',rows.at(-1)),
    '공시 손익에 선물 거래를 추가한 모의 계산입니다. 선물 가격은 KODEX 구성종목 평가액 기준입니다.'].join('\n'),
   question:s.side==='sell'?'달러 수취액에서 달러 지출액과 기존 헤지분을 빼면 얼마가 남나요?':'달러 지급액 중 보유 달러와 기존 헤지로 충당할 수 있는 금액은 얼마인가요?'};
 }

 function render(params=''){
  const s=parse(params);
  return `<section class="panel fw fw-scenario hh" data-hybe-futures>
   <header class="hh-line"><h2>3개년 달러선물 헤지 비교</h2>
    <button type="button" class="btn" data-act="attach-case">미팅 자료에 추가</button></header>
   <p class="hh-note">하이브의 외환차손익과 외화환산손익 합계에 달러선물 거래를 추가했습니다. 달러 노출액과 헤지 비율은 가정값입니다.</p>
   <div class="hh-inputs">
    <label>거래 방향<select name="side"><option value="sell">달러 수취 / 선물 매도</option><option value="buy" ${s.side==='buy'?'selected':''}>달러 지급 / 선물 매수</option></select></label>
    <label>달러 노출액 (만 달러)<input name="amount" type="number" min="1" max="1000000" step="1" required value="${s.amount}"></label>
    <label class="hh-ratio"><span>헤지 비율 <output>${s.ratio}%</output></span>
     <input type="range" min="0" max="100" step="1" name="ratio" value="${s.ratio}" aria-label="가상 헤지 비율 (%)"></label>
    <label>편도 수수료 (원/계약)<input name="fee" type="number" min="0" max="100000" step="1" required value="${s.fee}"></label>
   </div>
   <div class="hh-output" aria-live="polite">${results(s)}</div>
   <footer class="hh-sources">
    <p>선물 가격은 KODEX 구성종목 평가액에서 역산했습니다. 연초와 연말은 1월 2일, 2026년 9월 말은 10월 1일 자료로 근사해 실제 체결가와 다를 수 있습니다.</p>
    <div class="hh-line"><button class="btn" type="button" data-act="hh-marks">월물별 가격과 출처 ›</button>
     <a href="${route}/USD-down-50">환율 민감도 시나리오 ›</a></div>
   </footer>
  </section>`;
 }
 function read(root){
  const control=k=>root.querySelector('[name='+k+']');
  return {side:control('side').value,amount:control('amount').valueAsNumber,fee:control('fee').valueAsNumber,ratio:control('ratio').valueAsNumber};
 }
 function update(e){
  const root=e.target.closest('[data-hybe-futures]');
  if(!root||!e.target.matches('input,select'))return;
  const s=read(root),ok=valid(s);
  root.querySelector('output').textContent=s.ratio+'%';
  root.querySelector('[data-act=attach-case]').disabled=!ok;
  root.querySelector('.hh-output').innerHTML=ok?results(s):'<p role="alert">노출액은 1만~100억 달러 사이에서 만 달러 단위로, 수수료는 0~10만 원 사이에서 원 단위로 입력해 주세요.</p>';
  if(ok&&location.hash.startsWith(route)&&(e.target.type!=='range'||e.type==='change')){
   const url=route+'/'+encode(s);
   if(url!==location.hash)history.replaceState(history.state,'',url);
  }
 }
 function evidence(){
  const source=d=>`<a href="https://www.samsungfund.com/api/v1/kodex/product-pdf/2ETF73.do?gijunYMD=${dates(d)}" target="_blank" rel="noopener noreferrer">${dates(d)} ↗</a>`;
  return `<div class="hh-evidence"><div class="panel-h"><h2 id="dialog-title">월물별 선물 평가가격</h2><button class="btn" type="button" data-act="close">닫기</button></div>
   <p>삼성자산운용 KODEX 미국달러선물(261240) 구성종목 기준입니다. 날짜를 누르면 해당 기준일의 원자료가 열립니다.</p>
   <p>평가가격(원/달러) = 월물별 평가액(evalA) ÷ 계약 수(applyQ) ÷ 10,000</p>
   <p>연초와 전년 말에 같은 1월 2일 자료를 씁니다. 2026년 9월 말은 10월 1일 자료를 씁니다. 매월 세 번째 월요일 직전 목요일의 당월물과 차월물 가격으로 교체합니다. 휴일은 직전 공시일을 적용합니다.</p>
   <div class="hh-scroll"><table class="hh-detail"><thead><tr><th scope="col">구성종목 기준일</th><th scope="col">월물</th><th scope="col">평가가격</th><th scope="col">다음 월물</th><th scope="col">교체 차액</th></tr></thead>
   <tbody>${window.KIT_USD_MARKS.map(([date,v,q,n,nq])=>{
    const near=ticks(v,q),far=n?ticks(n,nq):null;
    return `<tr><th scope="row">${source(date)}</th><td>${Number(date.slice(4,6))}월물</td><td>${quote(near)}</td><td>${far?quote(far):'—'}</td><td>${far?quote(far-near):'—'}</td></tr>`;
   }).join('')}</tbody></table></div></div>`;
 }
 document.addEventListener('input',update);
 document.addEventListener('change',update);
 return {render,capture,calculate,parse,encode,evidence};
})();
