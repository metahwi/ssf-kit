// DART filing dates refer to the receipt, not to the period end or the data refresh.
window.KitDisclosures=(()=>{
 'use strict';
 const HYBE='352820';
 const hybe=window.KIT_ENT_DATA[HYBE];
 const {i,b:q,p,r}=hybe.links;
 const refs={
  i,q,p,r,
  a:'report/viewer.do?rcpNo=20260320000802&dcmNo=11156995&eleId=21&offset=292502&length=32711&dtd=dart4.xsd',
  q1:'report/viewer.do?rcpNo=20260515001930&dcmNo=11385496&eleId=24&offset=281612&length=2696487&dtd=dart4.xsd',
  iq1:'report/viewer.do?rcpNo=20260515001930&dcmNo=11385496&eleId=21&offset=154851&length=38208&dtd=dart4.xsd',
  h1:'report/viewer.do?rcpNo=20260814004127&dcmNo=11539873&eleId=24&offset=406627&length=2807141&dtd=dart4.xsd',
  ih1:'report/viewer.do?rcpNo=20260814004127&dcmNo=11539873&eleId=21&offset=283770&length=38283&dtd=dart4.xsd',
  ...Object.fromEntries(window.KIT_FX_BASIS[HYBE].rows.map(d=>[d.year,d.url]))
 };
 const dart=(path,title)=>`<a href="https://dart.fss.or.kr/${path}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
 const link=(k,s)=>dart(refs[k],s);
 function documents(code){
  const reports=[];
  function add(title,end,path){
   const id=path?.match(/rcpNo=(\d{14})/)?.[1];
   if(!id)return;
   const filed=[id.slice(0,4),id.slice(4,6),id.slice(6,8)].join('.');
   reports.push({title,end,filed,link:dart('dsaf001/main.do?rcpNo='+id,title)});
  }
  add('2026년 3분기보고서','2026.09.30',window.KIT_ENT_DATA[code]?.links.b);
  if(code===HYBE){
   add('2026년 반기보고서','2026.06.30',refs.h1);
   add('2026년 1분기보고서','2026.03.31',refs.q1);
  }
  const annual=window.KIT_FX_BASIS[code]?.rows||[];
  for(const row of [...annual].reverse())add(row.year+'년 사업보고서',row.year+'.12.31',row.url);
  return reports;
 }
 function stamp(code){
  const reports=documents(code);
  if(!reports.length)return '';
  const latest=reports[0];
  // Snapshot refresh dates are fixed. Never infer freshness from the browser clock.
  const updated=code===HYBE?'2026.12.28':'2026.12.24';
  return `<div class="ds-stamp"><div>${latest.link}<button type="button" data-act="filing-sources" data-id="${code}" aria-haspopup="dialog">반영 공시 ${reports.length}건</button></div>
   <div><span>재무 기준일 ${latest.end}</span><span>공시일 ${latest.filed}</span><span>업데이트 ${updated}</span></div></div>`;
 }
 function log(code){
  return `<div class="ds-log"><div class="panel-h"><h2 id="dialog-title">반영 공시 내역</h2><button type="button" class="btn" data-act="close">닫기</button></div>
   <table><thead><tr><th>정기보고서</th><th>재무 기준일</th><th>공시일</th></tr></thead>
   <tbody>${documents(code).map(d=>`<tr><td>${d.link}</td><td>${d.end}</td><td>${d.filed}</td></tr>`).join('')}</tbody></table>
   <p>금융감독원 전자공시시스템 DART에서 확인한 보고서입니다. 보고서명을 누르면 원문이 열립니다.</p></div>`;
 }

 const fmt=(x,n=2)=>Math.abs(x).toLocaleString('ko-KR',{minimumFractionDigits:n,maximumFractionDigits:n});
 const signed=(x,pos=false,n=2)=>(x<0?'−':pos&&x>0?'+':'')+fmt(x,n);
 // HYBE financial statement amounts below are in thousands of won. KIT_ENT_DATA uses won.
 const money=(x,pos=false)=>signed(x/1e5,pos);
 const qRows=hybe.rows.map(row=>row.map(n=>n/1000));
 const choices=(key,title,values,selected)=>`<div class="ds-options" role="group" aria-label="${title}">${values.map(([value,label])=>`<button type="button" data-ds="${key}" value="${value}" aria-pressed="${selected===value}">${label}</button>`).join('')}</div>`;
 const heading=(title,caption,controls='')=>`<div class="ds-head"><div><h2>${title}</h2><p>${caption}</p></div>${controls}</div>`;
 const table=(headers,rows,cls='')=>`<div class="ds-table"><table class="${cls}"><thead><tr>${headers.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
 const foot=text=>`<p class="ds-note">${text}</p>`;
 const svg=(w,h,aria,s)=>`<svg role="group" aria-label="${aria}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
 const line=(x,y,x2,y2,c='#dee5ef',d='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.3" stroke-dasharray="${d||'none'}"/>`;
 const label=(x,y,v,size=16,weight=560,cls='')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="middle" font-size="${size}" font-weight="${weight}">${v}</text>`;
 const rect=(x,y,w,h,c)=>`<rect class="mark" x="${x-w/2}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="4"/>`;
 const mark=(tip,v)=>`<g tabindex="0" data-ds-tip="${tip}" aria-label="${tip}">${v}</g>`;
 const color='var(--ds-blue)',light='var(--ds-light)',teal='var(--ds-teal)';
 const ytd=[[qRows[3][4],qRows[1][4]],[qRows[3][5],qRows[1][5]],[17815288,-35579033]];
 const fy=[[2178088207,2255648536,2649870246],[295643307,184045287,49318276],[183449559,-3431847,-254385318]];
 const q26=[[698348369,1449997504,qRows[0][4]],[-196574552,170924507,qRows[0][5]],[-156669837,109765053,11325752]];
 function earnings(k='ytd'){
  const cumulative=k==='ytd',quarter=k==='2026q', data=quarter?q26:cumulative?ytd:fy;
  const years=quarter?['1분기','2분기','3분기']:cumulative?['2025년','2026년']:['2023년','2024년','2025년'];
  const period=quarter?'2026년 분기별':cumulative?'각 연도 1~9월':'각 연도 1~12월';
  const sources=quarter?link('iq1','1분기')+link('ih1','반기')+link('i','3분기'):link(cumulative?'i':'a','손익계산서');
  const controls=choices('earn','실적 기간',[['ytd','1~9월 누적'],['2026q','2026년 분기별'],['fy','연간']],k);
  const meta=period+' / 연결 / 억 원'+sources;
  const plots=data.map((series,i)=>{
   const name=['매출액','영업이익','당기순손익'][i],max=Math.max(0,...series),min=Math.min(0,...series),scale=118/(max-min),zero=40+max*scale,step=332/years.length;
   const chart=line(6,zero,326,zero,'#b9c9dd')+series.map((v,j)=>{
    const x=(j+.5)*step, top=zero-scale*v;
    const msg=(quarter?'2026년 '+years[j]:years[j]+(cumulative?' 1~9월':' 연간'))+'&#10;'+name+'  '+money(v)+'억 원'+(i?'&#10;'+(i===1?'영업이익률':'순이익률')+'  '+signed(v/data[0][j]*100)+'%':'');
    return mark(msg,rect(x,Math.min(top,zero),Math.min(76,step*.53),Math.abs(scale*v),j===years.length-1?color:light)+label(x,top+(v>=0?-10:21),money(v),17,650)+label(x,209,years[j],15,500,'axis'));
   }).join('');
   return '<div><h3>'+name+'</h3>'+svg(332,218,name,chart)+'</div>';
  }).join('');
  return heading('실적 추이',meta,controls)+'<div class="ds-income">'+plots+'</div>';
 }
 const rg=[['국내',514336234,766921059],['아시아',776125800,874441410],['북미',469329855,1536664266],['기타 국가',163865042,495455315]];
 function regions(mode='ratio'){
  const plots=rg.map(([title,...values])=>`<div class="ds-region"><h3>${title}</h3>${values.map((v,i)=>{
  const ratio=v/ytd[0][i]*100, amt=money(v)+'억 원';
  return `<div tabindex="0" data-ds-tip="${title}　${2025+i}년 1~9월&#10;고객계약 매출  ${amt}&#10;연결 매출 대비  ${fmt(ratio)}%"><div class="ds-regnum">${mode==='ratio'?fmt(ratio)+'%':amt}<span>${2025+i}</span></div><div class="ds-track"><div class="ds-fill" style="width:${mode==='ratio'?ratio*2:v/1.65e9*100}%;--bar:${i?color:light}"></div></div></div>`;
  }).join('')}</div>`).join('');
  const controls=choices('areas','지역별 매출 단위',[['ratio','매출 비중'],['amount','금액']],mode);
  return heading('지역별 매출','각 연도 1~9월 / 고객계약 매출'+link('q','연결 주석'),controls)
   +'<div class="ds-regions">'+plots+'</div>'
   +foot('비중은 연결 매출액을 기준으로 계산했습니다. 매출 지역과 결제 통화는 다를 수 있습니다.');
 }
 function receivables(){
  const ar=[['25.12',297611344,14053813,'2025'],['26.03',324227707,15139933,'q1'],['26.06',643550311,21549191,'h1'],['26.09',681917463,18590365,'q']];
  const rows=ar.map(([period,g,l,k])=>'<tr><td>'+link(k,period)+'</td><td>'+money(g)+'</td><td>'+money(-l)+'</td><td><b>'+money(g-l)+'</b></td></tr>').join('');
  const arPts=ar.map(([,g,l],j)=>[60+j*160,193-(g-l)/4.45e6]);
  const plot=svg(600,237,'분기 말 매출채권 순액',line(30,193,567,193)+line(30,105,567,105,'#e2e9f4','4 5')+
  '<path d="M'+arPts.map(q=>q.join(',')).join(' L')+' V193 H60 Z" fill="var(--ds-shade)"/><polyline points="'+arPts.map(q=>q.join(',')).join(' ')+'" fill="none" stroke="var(--ds-blue)" stroke-linejoin="round" stroke-width="3"/>'+
  ar.map(([period,g,l],j)=>{
   const [x,y]=arPts[j],v=g-l,prev=j?ar[j-1][1]-ar[j-1][2]:0;
   return mark('20'+period+' 말&#10;매출채권 순액  '+money(v)+'억 원'+(j?'&#10;직전 분기 대비  '+signed(100*(v/prev-1),true)+'%':''),`<circle cx="${x}" cy="${y}" r="6" fill="white" stroke="var(--ds-blue)" stroke-width="3"/>`+label(x,y-17,money(v),18,650)+label(x,220,period,16,500,'axis')+`<rect x="${x-55}" y="15" width="110" height="179" fill="transparent"/>`);
  }).join(''));
  return heading('매출채권','분기 말 순액 / 전체 통화 / 억 원'+link('q','연결 주석 5'),
    `<div class="ds-links"><a href="#clients/${HYBE}/hedge/futures-sales-50-1550">북미 매출 비중을 적용한 달러선물 비교 ›</a></div>`)
   +'<div class="ds-pair">'+plot+table(['분기 말','매출채권','손실충당금','순액'],rows)+'</div>';
 }
 const fx={
  q1:['1~3월',21726336,13783641,59640122,4493851,'q1'],
  q2:['4~6월',27283516,6604338,-4848151,-457856,'h1'],
  half:['1~6월',49009853,20387979,54791971,4035995,'h1'],
  third:['7~9월',...qRows[0].slice(0,4),'q'],
  cum:['1~9월',...qRows[1].slice(0,4),'q']
 };
 function yearComparison(){
  const rows=[1,0].map(i=>{
   const now=KitEnt.figures(HYBE,i).total,prior=KitEnt.figures(HYBE,i+2).total;
   const format=value=>signed(value/1e8,true);
   return `<tr><td>${i?'1~9월 누적':'3분기'}</td><td>${format(prior)}</td><td>${format(now)}</td><td>${format(now-prior)}</td></tr>`;
  }).join('');
  return `<div class="ds-compare"><h3>전년 동기 비교</h3><span>외환 손익 합계 / 억 원</span></div>`
   +table(['기간','2025년','2026년','증감'],rows)
   +foot('증감은 원 단위로 계산한 뒤 반올림했습니다.');
 }
 function currency(key='quarter'){
  const periods=key==='half'?['half','third','cum']:['q1','q2','third','cum'];
  const n=periods.length,step=588/n,width=step*.5,z=122,scale=81/8e7;
  let running=0,chart=line(4,z,596,z,'#a5b8ce');
  const rows=periods.map((p,j)=>{
   const [t,g,l,up,dn,k]=fx[p],a=g-l,b=up-dn,net=a+b;
   const start=p==='cum'?0:running,end=start+net;
   const cx=6+step*(j+.5),y1=z-start*scale,y2=z-end*scale;
   if(j<n-1)chart+=line(cx+width/2,y2,cx+step-width/2,y2,'#8d9fb8','4 4');
   running=end;
   const note=t+' 합계  '+money(net,true)+'억 원&#10;외환차손익  '+money(a,true)+'억 원&#10;외화환산손익  '+money(b,true)+'억 원';
   const valueY=p==='third'?y1-12:y2+(net>0?-12:25);
   chart+=mark(note,rect(cx,Math.min(y1,y2),width,Math.abs(y2-y1),p==='cum'?color:net>0?teal:'var(--ds-light)')+label(cx,valueY,money(net,true),18,670,'')+label(cx,238,t+(p==='cum'?' 누적':''),16,500,'axis'));
   return `<tr class="${p==='cum'?'tot':''}"><td>${link(k,t)}</td><td>${money(a,true)}</td><td>${money(b,true)}</td><td>${money(net,true)}</td></tr>`;
  }).join('');
  const plot=svg(600,252,'기간별 외환차손익과 외화환산손익의 누적 변동',chart);
  const controls=choices('currency','외환 손익 기간',[['quarter','분기별'],['half','상반기와 3분기']],key);
  return '<h2>외환 손익</h2>'+KitEnt.annualFx(HYBE)
   +`<div class="ds-head ds-quarter-head"><div><h3>2026년 1~9월</h3><p>연결 / 전체 통화 / 세전 / 억 원${link('q','연결 주석 26')}</p></div>${controls}</div>`
   +'<div class="ds-pair">'+plot+table(['기간','외환차손익','외화환산손익','합계'],rows)+'</div>'
   +foot('외환차손익은 외환차익에서 외환차손을, 외화환산손익은 외화환산이익에서 외화환산손실을 뺀 값입니다.')
   +yearComparison()
   +`<div class="ds-links"><a href="${KitEnt.compareLink(HYBE)}/p1">엔터 4사 비교 ›</a>
    <button class="btn" type="button" data-act="attach-ent" data-compare-periods data-id="${HYBE}">미팅 자료에 추가</button></div>`;
 }

 function sensitivity(unit,move){
  const currency=unit==='JPY'?'엔':'달러';
  const controls=`<div class="ds-shock"><select data-ins-unit aria-label="환율 영향 통화">${KitInsights.units(HYBE).map(u=>`<option ${u===unit?'selected':''}>${u}</option>`).join('')}</select>
   <input type="hidden" data-ins-pct value="${move}">${choices('shock','환율 변동률',[-10,-5,-1,1,5,10].map(n=>[n,signed(n,true,0)+'%']),move)}</div>`;
  const meta='2025.12.31 기준 / 2026.03.20 공시 / 억 원'+link('2025','환율변동위험')+link('a','손익계산서');
  const points=KitInsights.impact(HYBE,unit,move);
  const max=Math.max(...points.map(row=>Math.abs(row.raw)));
  const rows=points.map(({year,impact})=>{
   const profit=fy[2][year-2023]/1e5;
   return `<tr><td>${link(year,year+'년')}</td><td>${signed(profit)}</td>
    <td><div class="ds-track"><div class="ds-fill" style="width:${100*Math.abs(impact)/max}%"></div></div></td>
    <td><b>${signed(impact,true)}</b></td><td>${profit>0?fmt(Math.abs(impact)*100/profit,1)+'%':'—'}</td></tr>`;
  }).join('');
  const note=Math.abs(move)===10?'환율 10% 변동 시 공시된 세후손익 영향입니다.':'공시된 10% 민감도를 '+Math.abs(move)+'%로 비례 환산한 추정치입니다.';
  return heading(currency+' 환율 민감도',meta,controls)
   +foot('2026년 1분기, 반기, 3분기 보고서에는 '+currency+' 환율 민감도 수치가 없습니다.')
   +table(['결산 연도','당기순손익','손익 변동 폭','세후손익 변동액','순이익 대비'],rows,'ds-impact')
   +foot(note+' 순이익 대비 비율은 변동액의 절댓값으로 계산합니다. 순손실 연도는 제외합니다.')
   +`<div class="ds-links"><button class="btn" type="button" data-act="plan" data-id="${HYBE}">영업 계획</button>
    <button class="btn" type="button" data-act="attach-dart" data-id="${HYBE}">미팅 자료에 추가</button>
    <a href="#clients/${HYBE}/hedge/${unit}-${move<0?'down':'up'}-50">환율 5% ${move<0?'하락':'상승'} 시나리오 ›</a></div>`;
 }
 function institutions(){
  const facts=KitEnt.fact(HYBE);
  const bank=[['KDB산업은행','산업운영자금대출 외'],['신한은행','일반자금대출'],['국민은행','기업일반운전자금대출 외'],[facts.bank[0][0],'기업운전일반자금대출<br><small>'+facts.bank[0][1]+'</small>'],['JPMorgan Chase Bank','한도대출, 보증신용장']];
  const officer=[['이름',facts.person[0][0]],['담당 업무',facts.person[0][1]],['주요 경력','MCM Fashion Group, 김앤장법률사무소 외']];
  const block=(name,cols,data)=>`<div><h3>${name}</h3>${table(cols,data.map(([l,v])=>`<tr><td>${l}</td><td>${v}</td></tr>`).join(''))}</div>`;
  return heading('금융기관 및 임원','2026.09.30 기준 / 2026.11.16 공시'+link('q','금융기관 약정')+link('p','임원 현황'))
   +'<div class="ds-banks">'+block('여신 약정',['금융기관','공시 항목'],bank)+block('재무 담당 임원',['구분','공시 내용'],officer)+'</div>'
   +foot('공시된 여신 약정 중 일부입니다. 여신 약정만으로는 환헤지 거래 상대방을 확인할 수 없습니다.')
   +`<dl class="ds-terms">
    <dt>${link('r','환위험 관리')}</dt><dd>${facts.policy} ${facts.limit}</dd>
    <dt>${link('q','달러 출자약정')}</dt><dd>${facts.evidence}</dd>
   </dl>
    <div class="ds-links"><a href="#clients/${HYBE}">기업 관리 ›</a><a href="#clients/${HYBE}/meeting">미팅 준비 ›</a></div>`;
 }
 const draws={earn:earnings,areas:regions,receivable:receivables,currency,shock:sensitivity,banks:institutions};
 function profile(unit,move,additional=[]){
  const parts=[['earn','실적 추이'],['areas','지역별 매출'],['receivable','매출채권'],['currency','외환 손익'],['shock','환율 민감도'],['banks','금융기관 및 임원']];
  return `<div class="ds-report">
   <header class="ds-identity"><div><img width="42" height="42" src="assets/logos/${HYBE}.png" alt="">
    <div><h2><a class="firm-return" href="#clients/${HYBE}" aria-haspopup="dialog">하이브 ›</a></h2>
     <a href="https://m.stock.naver.com/domestic/stock/${HYBE}/finance" target="_blank" rel="noopener noreferrer">코스피 / ${HYBE} / 네이버 금융 ↗</a></div></div>${stamp(HYBE)}</header>
   <nav class="report-tabs ds-tabs" aria-label="하이브 공시 항목">${[...parts,...additional].map(([key,label],i)=>`<button type="button" data-report="${key}" aria-current="${i===0}">${label}</button>`).join('')}</nav>
   ${parts.map(([key])=>`<section id="report-${key}" class="ds-part" ${key==='shock'?`data-ins="${HYBE}"`:''}>${key==='shock'?sensitivity(unit,move):draws[key]()}</section>`).join('')}
   ${additional.map(([key,,body])=>`<div class="report-part" id="report-${key}">${body}</div>`).join('')}
  </div>`;
 }
 // Delegation survives company changes, favorites and live search replacing the report.
 document.addEventListener('click',event=>{
  const b=event.target.closest('[data-ds]');
  if(!b||b.getAttribute('aria-pressed')==='true')return;
  const section=b.closest('.ds-part');
  if(b.dataset.ds==='shock'){
   const field=section.querySelector('[data-ins-pct]');
   field.value=b.value;
   field.dispatchEvent(new Event('change',{bubbles:true}));
  }else{
   section.innerHTML=draws[b.dataset.ds](b.value);
   section.querySelector('button[aria-pressed=true]').focus({preventScroll:true});
  }
 });
 function syncTab(){
  const nav=document.querySelector('.ds-tabs');
  if(!nav)return;
  const parts=[...nav.parentNode.querySelectorAll(':scope > :is(.ds-part,.report-part)')];
  const limit=nav.getBoundingClientRect().bottom+75;
  const atEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;
  const section=atEnd?parts.at(-1):parts.filter(el=>el.getBoundingClientRect().top<=limit).pop()||parts[0];
  const active=nav.querySelector('[data-report="'+section.id.slice(7)+'"]');
  if(!active||active.getAttribute('aria-current')==='true')return;
  nav.querySelector('[aria-current=true]').setAttribute('aria-current','false');
  active.setAttribute('aria-current','true');
  const bounds=nav.getBoundingClientRect(), rect=active.getBoundingClientRect();
  if(rect.left<bounds.left||rect.right>bounds.right)nav.scrollLeft+=rect.left-bounds.left-8;
 }
 let tooltip;
 function hide(){if(tooltip)tooltip.hidden=true}
 function show(target,x,y){
  if(!tooltip){
   tooltip=document.createElement('div');
   tooltip.className='ds-tip';
   tooltip.setAttribute('role','tooltip');
   document.body.append(tooltip);
  }
  tooltip.textContent=target.dataset.dsTip;
  tooltip.hidden=false;
  tooltip.style.left=Math.max(8,Math.min(x+12,innerWidth-tooltip.offsetWidth-12))+'px';
  tooltip.style.top=(y+tooltip.offsetHeight+14>innerHeight?Math.max(5,y-tooltip.offsetHeight-10):y+12)+'px';
 }
 function hover(e){
  const target=e.target.closest('[data-ds-tip]');
  if(target)show(target,e.clientX,e.clientY);else hide();
 }
 document.addEventListener('pointermove',hover);
 document.addEventListener('pointerdown',hover);
 document.addEventListener('focusin',e=>{
  const el=e.target.closest('[data-ds-tip]');
  if(el){const r=el.getBoundingClientRect();show(el,r.left+r.width/2,r.top+r.height/2)}
  else hide();
 });
 document.addEventListener('focusout',hide);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 document.documentElement.addEventListener('pointerleave',hide);
 addEventListener('hashchange',hide);
 addEventListener('scroll',()=>{hide();syncTab()},{passive:true});
 return {stamp,log,profile,sensitivity,documents};
})();
