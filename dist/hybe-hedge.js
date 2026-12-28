// Add hypothetical USD futures P&L to the reported all-currency result, including any existing hedges.
window.KitHybeHedge=(()=>{
 'use strict';
 const code='352820',lot=10000,wonPerTick=lot/10; // KRX USD 10,000 per contract, KRW 0.1 tick
 const route='#clients/'+code+'/hedge';
 const fmt=(n,d=0)=>n.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d});
 const sign=v=>v<0?'−':v>0?'+':'';
 const won=v=>sign(v)+fmt(Math.abs(v))+'원';
 // Preserve small changes after costs, even below one hundredth of an eok.
 const money=v=>sign(v)+fmt(Math.abs(v)/1e8,v&&Math.abs(v)<5000000?(Math.abs(v)<5000?8:4):2);
 const absolute=v=>money(Math.abs(v)).replace(/^\+/,'');
 const quote=t=>fmt(t/10,1);
 const dates=d=>d.slice(0,4)+'.'+d.slice(4,6)+'.'+d.slice(6);
 // A sensitivity-equivalent USD amount is not a cash balance. Keep the two
 // lenses separate, since monetary assets may already include receivables.
 const reports=window.KIT_ENT_DATA[code];
 const annual=[...reports.earlierSensitivity,...window.KIT_FX_BASIS[code].rows];
 const rateDays=Object.keys(window.kitHistory.rates).filter(d=>window.kitHistory.rates[d].KRW>0).sort();
 const sources=reports.exposureInputs.map(([period,ar,northAmerica,revenue])=>{
  const year=+period.slice(0,4),annualEnd=period.endsWith('12');
  const fx=annualEnd?annual.find(r=>r.year===year):null;
  const url=annualEnd?fx.url:reports.links.b;
  const filed=url.match(/rcpNo=(\d{8})/)[1];
  const rateDay=rateDays.filter(d=>d.replaceAll('-','').startsWith(period)).at(-1);
  const spot=window.kitHistory.rates[rateDay].KRW;
  const sensitivity=fx?Math.round(fx.value*1e8):null;
  const risk=fx?sensitivity/(fx.shock/100)/spot:null;
  const sales=ar*1000*(northAmerica/revenue)/spot;
  return {period,year,url,filed,rateDay,spot,sensitivity,risk,ar,northAmerica,revenue,sales};
 });
 // Only annual observations enter the historical simulation. The latest
 // quarter was published after its last leg and is for discussion only.
 const annualSources=sources.filter(d=>d.risk!==null);
 const methods={risk:'달러 자산과 부채의 민감도',sales:'매출채권과 북미 매출 비중',manual:'직접 입력'};
 const initial={basis:'risk',ratio:50,fee:1550};
 const encode=s=>['futures',...(s.basis==='manual'?[s.side,s.amount]:[s.basis]),s.ratio,s.fee].join('-');
 function valid(s){
  const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  return Object.hasOwn(methods,s.basis)&&inRange(s.ratio,100)&&inRange(s.fee,100000)&&
   (s.basis!=='manual'||((s.side==='sell'||s.side==='buy')&&inRange(s.amount,1000000)&&s.amount>0));
 }
 function parse(params){
  const m=/^futures-(risk|sales|(sell|buy)-(\d{1,7}))-(\d{1,3})-(\d{1,6})$/.exec(params);
  if(m){
   const source=m[2]?{basis:'manual',side:m[2],amount:+m[3]}:{basis:m[1]};
   const s={...source,ratio:+m[4],fee:+m[5]};
   if(valid(s))return s;
  }
  return {...initial};
 }
 const signedLots=(usd,ratio)=>Math.trunc(usd*ratio/(100*lot))||0;
 function position(s,start){
  if(s.basis==='manual'){
   const usd=(s.side==='sell'?1:-1)*s.amount*lot;
   return {usd,lots:signedLots(usd,s.ratio)};
  }
  // No look-ahead: a release on the roll date itself is not yet usable.
  const source=annualSources.filter(d=>d.filed<start).at(-1);
  if(!source)throw new Error('No filing available at '+start);
  const usd=source[s.basis];
  return {source,usd,lots:signedLots(usd,s.ratio)};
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
 const period='2023.01~2026.09';
 function reported(){
  const actual=KitEnt.annualResults(code).filter(d=>d.year>=2023&&d.year<=2025);
  if(actual.length!==3||actual.some((d,i)=>d.year!==2023+i))throw new Error('Incomplete annual FX results');
  return [...actual,{year:2026,...KitEnt.figures(code,1),url:reports.links.b,interim:true}];
 }
 // Each filing adds a disjoint period. Do not annualize the last nine months.
 function accumulate(rows){
  const running={};
  let months=0;
  return rows.map(r=>{
   months+=r.interim?9:12;
   for(const k of ['actual','gross','fees','net','after']){
    if(r[k]!=null)running[k]=(running[k]??0)+r[k];
   }
   return {months,date:r.year+(r.interim?'.09':'.12'),...running};
  });
 }
 function calculate(s){
  if(!valid(s))throw new RangeError('Invalid hedge inputs');
  const rows=reported().map(d=>{
   const trail=legs(d.year,d.interim?9:12).map(leg=>{
    const pos=position(s,leg.start);
    const gross=(leg.enter-leg.exit)*wonPerTick*pos.lots;
    return {...leg,...pos,gross,fees:Math.abs(pos.lots)*s.fee*2};
   });
   const open=trail[0].enter,close=trail.at(-1).exit;
   const roll=trail.slice(1).reduce((sum,r,i)=>sum+r.enter-trail[i].exit,0);
   const gross=trail.reduce((v,r)=>v+r.gross,0),fees=trail.reduce((v,r)=>v+r.fees,0),net=gross-fees;
   return {year:d.year,url:d.url,interim:d.interim,fx:d.fx,translation:d.translation,trail,open,close,roll,gross,fees,net,actual:d.total,after:d.total+net};
  });
  const cumulative=accumulate(rows);
  return {rows,cumulative,contracts:s.basis==='manual'?Math.abs(rows[0].trail[0].lots):null};
 }
 const title=r=>r.interim?'2026년 1~9월':r.year+'년';
 const lotsLabel=n=>n?fmt(Math.abs(n))+(n>0?'계약 매도':'계약 매수'):'0계약';
 function amountLabel(v){
  const units=Math.round(Math.abs(v)/lot),big=Math.floor(units/10000);
  return [big?fmt(big)+'억':'',units%10000?fmt(units%10000)+'만':'','달러'].filter(Boolean).join(' ');
 }
 function effectivePosition(s,rows){
  const trail=rows.at(-1).trail;
  const last=trail.at(-1),start=trail.find(l=>l.source===last.source).start;
  return dates(start)+' 적용 / '+positionText(s,last);
 }
 const sourceName=d=>d.period.slice(0,4)+'.'+d.period.slice(4);
 const sourceLink=(d,label)=>`<a href="https://dart.fss.or.kr/${d.url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
 function positionText(s,leg){
  if(s.basis==='manual')return `직접 입력  ${amountLabel(leg.usd)} / ${lotsLabel(leg.lots)}`;
  return `${sourceName(leg.source)} 추정액  ${amountLabel(leg.usd)} / ${lotsLabel(leg.lots)}`;
 }
 function summary(s,rows){
  const last=rows.at(-1).trail.at(-1);
  if(!s.ratio)return '선물 거래 추가 없음';
  if(s.basis==='manual')return last.lots?`미국달러선물 ${lotsLabel(last.lots)} / ${fmt(Math.abs(last.lots))}만 달러`:'헤지 금액이 1계약 미만입니다';
  return effectivePosition(s,rows);
 }
 function methodNote(s){
  if(s.basis==='manual')return '전 기간에 같은 달러 금액을 적용합니다. 같은 기간의 달러 수취와 지급을 상계한 뒤 기존 헤지분을 제외하고 입력하세요.';
  if(s.basis==='sales')return '매출채권 순액 중 북미 매출 비중만큼을 달러로 받는다고 가정합니다. 대금 회수와 달러 지출은 별도 확인이 필요합니다.';
  return '달러 노출액은 원/달러 환율 10% 상승 시 세후손익 변동액으로 추정했습니다. 이 추정치는 선물 계약 수를 정하는 데만 사용했습니다.';
 }
 function basisTable(s,rows){
  if(s.basis==='manual')return '';
  const risk=s.basis==='risk';
  const allLegs=rows.flatMap(r=>r.trail);
  const evidence=sources.slice().reverse().map(d=>{
   const leg=allLegs.find(l=>l.source===d);
   const pct=d.northAmerica/d.revenue;
   return `<tr><th scope="row">${sourceLink(d,sourceName(d))}<small>${dates(d.filed)} 공시</small></th>
    ${risk?`<td>${d.risk==null?'미공시':money(d.sensitivity)}</td>`:
    `<td>${fmt(d.ar/1e5,2)}</td><td>${fmt(pct*100,2)}%</td>`}
    <td title="${d.rateDay}">${fmt(d.spot,2)}</td><td class="hh-after">${d[s.basis]==null?'—':fmt(d[s.basis]/lot,1)}</td>
    <td>${leg?dates(leg.start):'기간 외'}</td><td>${leg?lotsLabel(leg.lots):'—'}</td></tr>`;
  }).join('');
  const q=sources.at(-1);
  const last=annualSources.at(-1);
  const d=risk?last:q;
  const example=risk?
   `${sourceName(d)}　${fmt(d.sensitivity/1e8,2)}억 원 ÷ 10% ÷ ${fmt(d.spot,2)}원 ≈ ${amountLabel(d.risk)}`:
   `${sourceName(d)} 참고용　${fmt(d.ar/1e5,2)}억 원 × ${fmt(100*d.northAmerica/d.revenue,2)}% ÷ ${fmt(d.spot,2)}원 ≈ ${amountLabel(d.sales)}`;
  return `<div class="hh-audit hh-basis">
   <div class="hh-line"><h3>달러 환산액 산출 근거</h3><span class="hh-units">하이브 연결 주석 / 결산월 클릭 시 DART 원문</span></div>
   <p><b>${example}</b></p>
   <p>${risk?'연결 주석의 달러 민감도는 화폐성 자산과 부채를 반영합니다. 세후손익 변동액과 같은 변화를 내는 달러 금액을 추정해 양수면 매도, 음수면 매수합니다.':'북미 고객계약 매출을 연결 매출로 나눈 비율을 전체 통화 매출채권 순액에 적용했습니다. 지역별 회수 비중과 매출 비중이 같고 북미분을 달러로 받는 경우입니다. 지급액은 차감하지 않았습니다.'}</p>
   <div class="hh-scroll"><table class="hh-detail" aria-label="하이브 결산기별 달러 환산액과 공시 후 첫 적용일">
    <thead><tr><th scope="col">결산월</th>${risk?'<th scope="col">USD +10%<br>세후손익 (억 원)</th>':'<th scope="col">매출채권<br>순액 (억 원)</th><th scope="col">북미 비중</th>'}
    <th scope="col">기말 환율<br>(원/달러)</th><th scope="col">환산액<br>(만 달러)</th><th scope="col">첫 적용일</th><th scope="col">추가 거래</th></tr></thead>
    <tbody>${evidence}</tbody></table></div>
   <p>매출채권은 화폐성 자산에 포함될 수 있어 두 추정치를 합산하지 않습니다. 2026년 9월 말 매출채권 순액은 ${fmt(q.ar/1e5,2)}억 원입니다. 11월 공시이므로 9월까지의 거래에는 반영하지 않았습니다.</p>
   <p><a href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter ↗</a> 기말 마지막 고시 환율 기준입니다. 매년 사업보고서 공시 다음 월물 교체일부터 수량을 조정합니다. 첫 거래에는 그 전에 공시된 최신 연간 자료를 적용합니다. 계산은 반올림 전 수치 기준입니다.</p>
  </div>`;
 }
 function outcome(r){
  if(!r.net)return '변화 없음';
  if(!r.after)return '손익분기';
  if(r.actual>0&&r.after<0)return '손실 전환';
  if(r.actual<0&&r.after>0)return '이익 전환';
  return r.actual<0?(r.net>0?'손실 감소':'손실 증가'):(r.net>0?'이익 증가':'이익 감소');
 }
 // The baseline is the reported FX result. The only difference is the
 // hypothetical USD futures trade, net of both sides of the commission.
 function periodTip(r){
  const changes=r.trail.filter((l,i)=>!i||l.lots!==r.trail[i-1].lots);
  const facts=[title(r)+' / 연결 세전 손익',
   '외환차손익  '+won(r.fx),'외화환산손익  '+won(r.translation),'공시 외환 손익  '+won(r.actual)];
  return [...facts,
   '달러선물 매매손익  '+won(r.gross),
   '거래 수수료  '+fmt(r.fees)+'원',
   '추가 헤지 후  '+won(r.after),
   '차이  '+won(r.net),
   '진입 '+quote(r.open)+'원 / 청산 '+quote(r.close)+'원 / 교체 차액 합계 '+quote(r.roll)+'원',
   ...changes.map(l=>dates(l.start)+'  '+lotsLabel(l.lots))].join('&#10;');
 }
 function effect(r){
  if(!r.net)return '변화 없음';
  if(r.actual<0&&r.after<=0)return '손실 '+absolute(r.net)+'억 원 '+(r.net>0?'감소':'증가');
  if(r.actual>0&&r.after>=0)return '이익 '+absolute(r.net)+'억 원 '+(r.net>0?'증가':'감소');
  return outcome(r)+' ('+money(r.net)+'억 원)';
 }
 function spread(years,key){
  const values=years.map(r=>r[key]);
  return Math.max(...values)-Math.min(...values);
 }
 const tone=v=>v>0?'positive':v<0?'negative':'';
 function metrics(s,last){
  const valid=last.after!=null;
  const same=valid&&!last.net;
  const loss=valid&&last.actual<0&&last.after<=0&&!same;
  const pct=loss?100*Math.abs(last.net/last.actual):0;
  const pctText=pct>0&&pct<.1?'0.1% 미만':fmt(pct,1)+'%';
  const change=loss?(last.net>0?'누적 손실 감소':'누적 손실 증가'):'누적 손익 차이';
  const label=valid?(s.basis==='manual'?'입력액':'추정 노출액')+'의 '+s.ratio+'% 헤지 가정':'추가 헤지 조건 입력 필요';
  return `<figcaption class="hh-summary" role="status" aria-atomic="true">
   <div class="hh-reported"><span>공시 누적 손익 (추가 헤지 없음)</span><strong>${money(last.actual)}<small>억 원</small></strong></div>
   <div class="hh-modeled"><span>${label}</span><strong>${valid?money(last.after)+'<small>억 원</small>':'—'}</strong></div>
   <div class="hh-effect ${tone(last.net)}"><span>${change}</span><strong>${valid?(loss?absolute:money)(last.net)+'<small>억 원</small>':'—'}</strong>
    ${valid?'<em>'+(loss?pctText:outcome(last))+'</em>':''}</div>
  </figcaption>`;
 }
 function lineChart(points){
  const last=points.at(-1),paired=last.after!=null;
  const values=points.flatMap(p=>[p.actual,p.after??p.actual]).map(v=>v/1e8);
  const lo=Math.min(0,...values),hi=Math.max(0,...values);
  const raw=(hi-lo)/4||1,base=10**Math.floor(Math.log10(raw));
  const step=[1,2,2.5,5,10].find(n=>n*base>=raw)*base;
  const min=Math.floor(lo/step)*step,max=Math.ceil(hi/step)*step;
  const y=v=>100*(max-v/1e8)/(max-min);
  const x=p=>100*p.months/last.months;
  const ticks=[];
  for(let v=min;v<=max;v+=step){
   ticks.push(`<span class="hh-grid${v?'':' hh-zero'}" style="top:${y(v*1e8)}%"><span>${fmt(v)}</span></span>`);
  }
  const series=(key,style)=>{
   const coords=['0,'+y(0),...points.map(p=>x(p)+','+y(p[key]))];
   return `<polyline class="${style}" points="${coords.join(' ')}" vector-effect="non-scaling-stroke"/>`;
  };
  const point=(v,style,above)=>`<span class="hh-node ${style}${above?' hh-above':''}" style="top:${y(v)}%"><b>${money(v)}</b></span>`;
  const stops=points.map((p,i)=>{
   const tip=[p.date+' / '+p.months+'개월 누적','공시 손익  '+won(p.actual)];
   if(paired)tip.push('추가 헤지 가정  '+won(p.after),'차이  '+won(p.net),'수수료 합계  '+fmt(p.fees)+'원');
   const left=(x(p)+(i?x(points[i-1]):0))/2;
   const right=i===points.length-1?100:(x(p)+x(points[i+1]))/2;
   const info=tip.join('&#10;');
   const position=p===last?' hh-close':p===points.at(-2)?' hh-pre-close':'';
   return `<div class="hh-stop${position}" style="left:${x(p)}%">
    ${point(p.actual,'hh-reported',!paired||p.actual>=p.after)}
    ${!paired||p.after===p.actual?'':point(p.after,'hh-modeled',p.after>p.actual)}
    <span class="hh-date">${p.date}</span>
   </div><div class="hh-hit" style="left:${left}%;width:calc(${right-left}% + ${p===last?'10px':'0px'})" role="img" tabindex="0" aria-label="${info}" data-ds-tip="${info}"></div>`;
  }).join('');
  return `<div class="hh-trend">
   <div class="hh-line"><h3>누적 외환 손익</h3><span class="hh-units">연결 / 전체 통화 / 세전 / 억 원</span></div>
   <div class="hh-plot">
    ${ticks.join('')}
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
     ${series('actual','hh-reported')}${paired?series('after','hh-modeled'):''}
    </svg>
    <span class="hh-origin" style="top:${y(0)}%"></span><span class="hh-date">2023.01</span>
    ${stops}
   </div>
  </div>`;
 }
 function chart(s,data){
  // Incomplete input must never leave an old scenario on screen.
  const points=data?.cumulative??accumulate(reported().map(r=>({...r,actual:r.total})));
  const last=points.at(-1);
  return `<figure class="hh-graph">
   ${metrics(s,last)}
   ${lineChart(points)}
   <div class="hh-explain">${!data?'공시 손익만 표시 중':!data.rows.some(r=>r.trail.some(l=>l.lots))?
    '추가 선물 거래가 없어 두 선이 일치합니다.':
    `<span>2023~2025년 <b>${effect(points.at(-2))}</b></span>
     <span>2026년 1~9월 <b>${effect(data.rows.at(-1))}</b></span>`}
   </div>
  </figure>`;
 }
 function periodTable(s,rows){
  const annual=rows.filter(r=>!r.interim);
  return `<div class="hh-audit hh-periods">
   <div class="hh-line"><h3>기간별 외환 손익</h3><span class="hh-units">연도 선택 시 DART 연결 주석 / 억 원</span></div>
   <div class="hh-scroll"><table class="hh-detail" aria-label="기간별 공시 손익과 달러선물 추가 가정 비교">
    <thead><tr><th scope="col">기간</th><th scope="col">공시 손익</th><th scope="col">${s.ratio}% 추가 헤지 가정</th><th scope="col">손익 차이</th><th scope="col">결과</th></tr></thead>
    <tbody>${rows.map(r=>{
     const tip=periodTip(r);
     return `<tr data-ds-tip="${tip}"><th scope="row">${sourceLink(r,title(r))}</th><td>${money(r.actual)}</td>
      <td class="hh-modeled">${money(r.after)}</td><td class="${tone(r.net)}" tabindex="0" aria-label="${tip}" data-ds-tip="${tip}">${money(r.net)}</td>
      <td>${outcome(r)}</td></tr>`;
    }).join('')}</tbody>
   </table></div>
   <p>2023~2025년 연간 손익 범위(최고 − 최저)　공시 ${absolute(spread(annual,'actual'))}억 원 / 추가 헤지 가정 ${absolute(spread(annual,'after'))}억 원</p>
  </div>`;
 }
 function details(s,{rows}){
  return `<p class="hh-note">${methodNote(s)}</p>
   ${periodTable(s,rows)}
   <p class="hh-note">공시 외환 손익은 외환차손익과 외화환산손익의 합계입니다. 2026년은 1~9월 실적만 더했습니다. 원 단위로 계산한 뒤 반올림했습니다.</p>
   ${basisTable(s,rows)}
   <div class="hh-audit">
    <div class="hh-line"><h3>달러선물 손익 계산</h3><a href="https://www.samsungfund.com/etf/product/view.do?id=2ETF73" target="_blank" rel="noopener noreferrer">KODEX 미국달러선물 구성종목 ↗</a></div>
    <p>마지막 구간 가정　${summary(s,rows)}</p>
    <div class="hh-scroll"><table class="hh-detail" aria-label="달러선물 가격과 거래 비용">
     <thead><tr><th scope="col">기간</th><th scope="col">연초 계약</th><th scope="col">공시 반영일</th><th scope="col">변경 계약</th><th scope="col">매매손익 (원)</th><th scope="col">수수료 (원)</th><th scope="col">순손익 (원)</th></tr></thead>
     <tbody>${rows.map(r=>{
      const first=r.trail[0],change=r.trail.find(l=>l.source!==first.source);
      return `<tr><th scope="row">${title(r)}</th><td>${lotsLabel(first.lots)}</td>
      <td>${change?dates(change.start):'—'}</td><td>${change?lotsLabel(change.lots):'—'}</td><td>${sign(r.gross)}${fmt(Math.abs(r.gross))}</td><td>${fmt(r.fees)}</td><td>${sign(r.net)}${fmt(Math.abs(r.net))}</td></tr>`}).join('')}</tbody>
    </table></div>
    <p>공시 외환 손익은 전체 통화 기준입니다. 공시 수치만으로 기존 헤지 여부나 달러 거래의 손익을 따로 판별할 수 없습니다.</p>
    <p>1계약은 1만 달러입니다. 각 구간의 환산액에 헤지 비율을 곱해 계약 단위 미만은 버립니다. 매월 다음 월물로 교체하며 연말 청산 후 연초 재진입을 가정합니다. 그래프는 각 결산일과 2026년 9월 말의 누적 손익을 연결했습니다.</p>
    <p>매도 손익은 월물별 (진입가 − 청산가) × 1만 달러 × 해당 계약 수의 합계입니다. 매수는 가격 차이의 부호를 반대로 적용합니다.</p>
    <p>수수료는 계약당 편도 ${fmt(s.fee)}원으로 가정합니다. 연간 12회 교체 시 진입과 청산을 포함해 26회, 1~9월은 20회입니다. 증거금 조달비용과 체결 오차는 제외했습니다.</p>
   </div>`;
 }
 function capture(root){
  const s=read(root),{rows,cumulative}=calculate(s);
  const total=cumulative.at(-1);
  const params=encode(s);
  const line=(label,r)=>`${label}  ${money(r.actual)} → ${money(r.after)}억 원 (차이 ${won(r.net)})`;
  const last=rows.at(-1).trail.at(-1);
  const manual=s.basis==='manual';
  return {key:'fx:'+params,params,kind:'가상 비교',
   title:`하이브 달러선물 ${period} / ${manual?lotsLabel(last.lots):(s.basis==='risk'?'민감도':'매출채권')+' 기준 '+s.ratio+'% 헤지'}`,
   note:[`${methods[s.basis]} / ${s.ratio}% 추가 헤지 / 편도 ${fmt(s.fee)}원`,
    manual?positionText(s,last):methodNote(s)+'\n사업보고서 공시 후 첫 월물 교체일부터 반영 / '+effectivePosition(s,rows),
    '전체 통화 세전 외환 손익 / 공시 기준 → 달러선물 추가 가정',
    line(period+' 누적',total),effect(total),
    ...rows.map(r=>line(title(r),r)),line('2023~2025년 합계',cumulative.at(-2)),
    '연간 손익 차이 (최고 − 최저)  '+absolute(spread(rows.slice(0,3),'actual'))+' → '+absolute(spread(rows.slice(0,3),'after'))+'억 원',
    '공시만으로 기존 헤지 여부를 확인할 수 없습니다. 선물 가격은 KODEX 구성종목 평가액 기준입니다.'].join('\n'),
   summary:`전체 통화 세전 손익 / 공시 기준 → 추가 헤지 가정\n${money(total.actual)}억 원 → ${money(total.after)}억 원\n${effect(total)}`};
 }
 function render(params=''){
  const s=parse(params),data=calculate(s);
  return `<section class="panel fw fw-scenario hh" data-hybe-futures>
   <header class="hh-line"><h2>달러선물 헤지 비교 <span class="hh-units">${period} (45개월)</span></h2>
    <a class="hh-company" href="#filings/overview/${code}">기업 공시 ›</a>
    <button type="button" class="btn" data-act="attach-case">미팅 자료에 추가</button></header>
   <div class="hh-overview">${chart(s,data)}</div>
   <p class="hh-note hh-assumption">공시 손익에 달러선물 매매손익을 더하고 수수료를 뺀 가상 비교입니다. 공시만으로 기존 헤지 여부를 확인할 수 없습니다.</p>
   <div class="hh-inputs">
    <label>달러 금액 산정 기준<select name="basis">${Object.entries(methods).map(([k,v])=>`<option value="${k}" ${s.basis===k?'selected':''}>${v}</option>`).join('')}</select></label>
    <label class="hh-ratio"><span>헤지 비율 <output>${s.ratio}%</output></span>
     <input type="range" min="0" max="100" step="1" name="ratio" value="${s.ratio}" aria-label="가상 헤지 비율 (%)"></label>
    <label>편도 수수료 (원/계약)<input name="fee" type="number" min="0" max="100000" step="1" required value="${s.fee}"></label>
    <label class="hh-manual" ${s.basis==='manual'?'':'hidden'}>거래 방향<select name="side"><option value="sell">달러 수취 / 선물 매도</option><option value="buy" ${s.side==='buy'?'selected':''}>달러 지급 / 선물 매수</option></select></label>
    <label class="hh-manual" ${s.basis==='manual'?'':'hidden'}>환전 예정액 (만 달러)<input name="amount" type="number" min="1" max="1000000" step="1" placeholder="금액 입력" value="${s.amount??''}"></label>
   </div>
   <div class="hh-output">${details(s,data)}</div>
   <footer class="hh-sources">
    <p>선물 가격은 KODEX 구성종목 평가액에서 역산했습니다. 연초와 연말은 1월 2일, 2026년 9월 말은 10월 1일 자료로 근사해 실제 체결가와 다를 수 있습니다.</p>
    <div class="hh-line"><button class="btn" type="button" data-act="hh-marks">월물별 가격과 출처 ›</button>
     <a href="${route}/USD-down-50">환율 민감도 시나리오 ›</a></div>
   </footer>
  </section>`;
 }
 function read(root){
  const control=k=>root.querySelector('[name='+k+']');
  const basis=control('basis').value;
  const s={basis,fee:control('fee').valueAsNumber,ratio:control('ratio').valueAsNumber};
  if(basis==='manual')return {...s,side:control('side').value,amount:control('amount').valueAsNumber};
  return s;
 }
 function update(e){
  const root=e.target.closest('[data-hybe-futures]');
  if(!root||!e.target.matches('input,select'))return;
  const s=read(root),ok=valid(s);
  if(e.target.name==='basis'){
   for(const field of root.querySelectorAll('.hh-manual'))field.hidden=s.basis!=='manual';
  }
  root.querySelector('output').textContent=s.ratio+'%';
  root.querySelector('[data-act=attach-case]').disabled=!ok;
  const data=ok?calculate(s):null;
  root.querySelector('.hh-overview').innerHTML=chart(s,data);
  root.querySelector('.hh-output').innerHTML=ok?details(s,data):`<p role="alert">${s.basis==='manual'&&!(Number.isInteger(s.amount)&&s.amount>0&&s.amount<=1000000)?'환전 예정액을 1만~100억 달러 사이에서 만 달러 단위로 입력해 주세요.':'수수료는 0~10만 원 사이에서 원 단위로 입력해 주세요.'}</p>`;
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
