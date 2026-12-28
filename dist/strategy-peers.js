// Inline DART comparison for a single account. Filters never change the active client.
window.KitStrategyPeers=(()=>{
 'use strict';
 const annual=window.KIT_ANNUAL, facts=window.KIT_DART, ent=window.KitEnt, fx=window.KitInsights;
 const sectors=[...new Set(annual.map(c=>c.sector))];
 const modes={main:'핵심 비교',contracts:'계약과 금융기관',impact:'환율 민감도'};
 const find=code=>annual.find(c=>c.code===code);
 const selected=new Map();
 const fmt=n=>Math.abs(n)<.005&&n!==0?(n<0?'−':'+')+'0.005 미만':(n>0?'+':'')+(n||0).toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const amount=n=>`<strong class="sp-number ${n<0?'en-loss':n>0?'en-gain':''}">${fmt(n)}<small>억 원</small></strong>`;
 const select=(key,label,items,value)=>`<label>${label}<select data-sp="${key}">${items.map(([id,title])=>`<option value="${id}" ${String(id)===String(value)?'selected':''}>${title}</option>`).join('')}</select></label>`;
 const link=(path,title)=>`<a target="_blank" rel="noopener noreferrer" href="https://dart.fss.or.kr/${path}">${title} ↗</a>`;
 const missing='<span class="sp-missing">미확인</span>';
 const list=(rows,details=false)=>rows?.length?rows.map(([title,info])=>`<div>${title}${details&&info?`<small>${info}</small>`:''}</div>`).join(''):missing;
 function members(code,sector){
  const rows=annual.filter(c=>c.sector===(find(code)?.sector||sector));
  const rank=c=>c.code===code?-1:ent.fact(c.code)?ent.order.indexOf(c.code):10;
  return rows.sort((a,b)=>rank(a)-rank(b));
 }
 // KT&G reports USD thousands outstanding at each quarter-end. JoongAng
 // reports one purchase, so its dates are shown on a separate time axis.
 const forwards=[
  ['25.12',27249,'report/viewer.do?rcpNo=20260318001422&dcmNo=11142664&eleId=24&offset=759751&length=3153826&dtd=dart4.xsd'],
  ['26.03',36058,'report/viewer.do?rcpNo=20260515002914&dcmNo=11388308&eleId=24&offset=574167&length=1594283&dtd=dart4.xsd'],
  ['26.06',33968,'report/viewer.do?rcpNo=20260814004174&dcmNo=11540099&eleId=24&offset=590351&length=1876863&dtd=dart4.xsd'],
  ['26.09',16592,'report/viewer.do?rcpNo=20261113001553&dcmNo=11656365&eleId=24&offset=604996&length=1903232&dtd=dart4.xsd']
 ];
 const tenThousandUSD=thousands=>(thousands/10).toLocaleString('ko-KR',{minimumFractionDigits:1,maximumFractionDigits:1});
 function forwardChart(){
  const peak=Math.max(...forwards.map(([,v])=>v));
  return `<figure class="sp-history">
   <figcaption>분기 말 약정 실행액 <small>만 달러</small></figcaption>
   <div class="sp-bars">${forwards.map(([date,value,path])=>{
    const text=tenThousandUSD(value);
    const label=`20${date} 실행액 ${text}만 달러 / DART 연결 주석 열기`;
    return `<a href="https://dart.fss.or.kr/${path}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}" style="--height:${100*value/peak}%">
     <span><strong>${text}</strong><i></i></span><time>${date}</time>
    </a>`;
   }).join('')}</div></figure>`;
 }
 function contractChart(){
  return `<figure class="sp-history">
   <figcaption>통화선물 계약 기간</figcaption>
   <div class="sp-term">
    <span><b>계약</b><time datetime="2025-06-26">2025.06.26</time></span>
    <span><b>만기 도래</b><time datetime="2026-07-16">2026.07.16</time></span>
   </div></figure>`;
 }
 function examples(){
  const row=(title,a,b)=>`<tr><th scope="row">${title}</th><td>${a}</td><td>${b}</td></tr>`;
  const [,latestAmount,latestNotes]=forwards.at(-1);
  const ktRefs=link('report/viewer.do?rcpNo=20261113001553&dcmNo=11656365&eleId=14&offset=250690&length=2541&dtd=dart4.xsd','위험관리')+' '+link(latestNotes,'연결 주석 23');
  const joRefs=link('report/viewer.do?rcpNo=20261116002155&dcmNo=11662494&eleId=14&offset=46334&length=5206&dtd=dart4.xsd','거래 내역')+' '+link('report/viewer.do?rcpNo=20261116002155&dcmNo=11662494&eleId=22&offset=208801&length=332570&dtd=dart4.xsd','재무제표 주석');
  return `<div class="sp-tools sp-as-of"><small>2026년 3분기 보고서 / 9월 말 기준</small></div>
   <table class="sp-studies" aria-label="KT&amp;G와 중앙일보의 통화 파생상품 거래 공시">
    <thead><tr><th scope="col">비교 항목</th>
     <th scope="col">KT&amp;G <small>제조업</small></th><th scope="col">중앙일보 <small>미디어</small></th>
    </tr></thead><tbody>
    ${row('거래 상품','<strong>통화선도</strong> <small>장외거래</small>','<strong>통화선물</strong> <small>거래소 거래</small>')}
    ${row('거래 상대방','하나은행 외 6곳','<b>삼성선물</b>')}
    ${row('환위험','담배 수출과 잎담배 수입에 따른 환율 변동','외화 차입금 상환 시 환율 상승')}
    ${row('공시상 목적','매매목적 <small>연결 주석 23</small>','차입금의 환율 변동 위험 회피')}
    ${row('거래 규모',`<b class="sp-number">${tenThousandUSD(latestAmount)}만 달러</b><small>2026년 9월 말 약정 실행액</small>`,
     '<b class="sp-number">450만 달러 매입</b><small>2025년 6월 계약 금액</small>')}
    ${row('거래 이력',forwardChart(),contractChart())}
    ${row('공시 근거',ktRefs,joRefs)}
   </tbody></table>
   <p>KT&amp;G는 분기 말 약정 실행액, 중앙일보는 개별 계약 금액입니다. 두 금액은 헤지 비율이나 손익을 나타내지 않습니다.</p>`;
 }
 function capture(code){
  return {key:'ent-policy:202609',kind:'동종사 공시',strategy:code,
   title:'엔터 4사 환위험 관리 비교',
   note:ent.label+' / '+members(code).map(c=>ent.fact(c.code).short+' '+ent.fact(c.code).method).join(' / ')+'\n4사의 2026년 3분기 공시에서는 선물환이나 통화선물 등 환헤지 상품의 구체적인 거래 내역을 확인하기 어렵습니다.'};
 }
 function content(code,opts={}){
  const current=find(code),rows=members(code,opts.sector);
  const entertainment=!!rows.length&&rows.every(c=>ent.fact(c.code));
  const manual=current?'':select('sector','비교 업종',[['','업종 선택'],...sectors.map(s=>[s,s])],opts.sector);
  const cross=entertainment&&opts.mode==='examples';
  const head=`<div class="sp-heading"><h2>${cross?'타 업종 통화 파생상품 거래':'외환 거래 및 위험관리'}</h2>${manual}${rows.length&&!cross?`<small>${rows[0].sector} / ${rows.length}개사</small>`:''}</div>`;
  if(!rows.length)return head+'<p>등록 기업의 공시가 없습니다. 업종을 선택하면 해당 업종의 상장사 공시를 비교할 수 있습니다.</p>';
  const {mode='main',period=1,move=-5,unit='USD'}=opts;
  const menu=entertainment?{...modes,main:'환위험 관리',examples:'타 업종 사례'}:modes;
  const quarterly=entertainment&&mode!=='impact';
  const columns=rows.map(c=>{
   const d=facts[c.code],recent=ent.fact(c.code);
   return {...c,d,info:quarterly?recent:d,paths:quarterly?window.KIT_ENT_DATA[c.code].links:d.links};
  });
  const other=columns.slice(1);
  const peer=other.find(c=>c.code===opts.peer)||other[0];
  const attrs=c=>`data-peer-code="${c.code}" class="${c.code===code?'sp-current':c===columns[0]||c===peer?'':'sp-extra'}"`;
  const line=(label,draw)=>`<tr><th scope="row">${label}</th>${columns.map(c=>`<td ${attrs(c)}>${draw(c)}</td>`).join('')}</tr>`;
  const choices=other.length>1?`<div class="sp-choose">${select('peer','비교 기업',other.map(c=>[c.code,c.name]),peer.code)}</div>`:'';
  const titles=columns.map(c=>`<th scope="col" ${attrs(c)}><div><img width="23" height="23" alt="" src="assets/logos/${c.code}.png">${c.name}</div></th>`).join('');
  const tabs=Object.entries(menu).map(([key,label])=>`<button type="button" data-sp-mode="${key}" aria-pressed="${mode===key}">${label}</button>`).join('');
  const top=`<div class="sp-top">${head}<div class="sp-tabs${entertainment?' sp-ent':''}" role="group" aria-label="기업 비교 항목">${tabs}</div></div>`;
  if(cross)return top+examples();
  let controls='',body='',note='';
  const basis=quarterly?ent.label:'2025년 사업보고서';
  if(mode==='main'){
   if(quarterly){
    if(current)controls=`<button class="sp-attach" data-act="attach-policy" data-id="${code}" type="button">＋ 미팅 자료에 추가</button>`;
    body=line('관리 방식',c=>`<b class="sp-method">${c.info.method}</b><span>${c.info.policy}</span>`)
     +line('통화선물 거래',c=>`<b>${c.info.futures}</b><small>${c.code==='122870'?'공시 대상 기간 기준':c.code==='035900'?'외화표시 화폐성 자산과 부채 기준':c.info.limit}</small>`)
     +line('공시 근거',c=>c.code==='035900'?link(c.paths.b,'연결 주석 34'):link(c.paths.r,'위험관리 및 파생거래'));
    const periodChoice=select('period','손익 기간',[[1,'1~9월 누적'],[0,'3분기']],period);
    const share=f=>f.total/f.sales*100;
    const scale=Math.max(.01,...columns.map(c=>Math.abs(share(ent.figures(c.code,period)))));
    const expand=`<button type="button" class="sp-breakdown" aria-expanded="${!!opts.breakdown}">외환 관련 손익 <span aria-hidden="true">${opts.breakdown?'−':'＋'}</span></button>`;
    body+=line(expand+periodChoice,c=>{
     const f=ent.figures(c.code,period),v=share(f);
     return amount(f.total/1e8)+`<small>매출 대비 ${fmt(v)}%</small><div class="sp-scale" aria-hidden="true"><i class="${v<0?'en-loss':'en-gain'}" style="${v<0?'right':'left'}:50%;width:${50*Math.abs(v)/scale}%"></i></div>`;
    });
    if(opts.breakdown){
     body+=line('외환차손익',c=>amount(ent.figures(c.code,period).fx/1e8))
      +line('외화환산손익',c=>amount(ent.figures(c.code,period).translation/1e8));
    }
    body+=line('재무 담당 임원',c=>list(c.info.person,true));
    note='외환 관련 손익은 외환차손익과 외화환산손익의 합계입니다. 막대는 매출 대비 비율을 나타냅니다. 이 수치만으로 헤지 성과를 판단할 수 없습니다.';
   }else{
    body=line('5% 하락 가정',c=>{
     const k=fx.units(c.code)[0];
     return amount(fx.impact(c.code,k,-5)[2].impact)+`<small>${k==='ALL'?'전체 외화':k} / ${window.KIT_FX_BASIS[c.code].basis}</small>`;
    });
    note='결산 시점의 환율 영향 추정치입니다. 공시 통화와 세전, 세후 기준은 기업마다 다릅니다.';
   }
   if(!quarterly)body+=line('환위험 관리',c=>c.info.policy)+line('파생상품 공시',c=>c.d.partner?.length?list(c.d.partner,true):c.d.deal.length?c.d.deal.join(' / '):window.KitFieldwork.category(c.code))
    +line('금융기관 약정',c=>list(c.info.bank))+line('재무 담당 임원',c=>list(c.info.person,true))
    +line('DART 원문',c=>link(c.paths.r,'위험관리')+' '+link(c.paths.b,'연결 주석'));
  }else if(mode==='contracts'){
   body=line('금융기관 약정',c=>list(c.info.bank,true))
    + (columns.some(c=>c.info.partner?.length)?line('파생상품 상대방',c=>list(c.info.partner,true)):'')
    +line(quarterly?'통화 헤지 근거':'계약 조건',c=>quarterly?c.info.limit:c.d.deal.join('<br>')||missing)
    +(quarterly?line('매출 구성',c=>c.info.sales):columns.some(c=>c.d.result?.length)?line('파생상품 손익',c=>c.d.result?.flat().join('<br>')||missing):'')
    +line('재무 담당 임원',c=>list(c.info.person,true))
    +line('DART 원문',c=>link(c.paths.b,'약정')+' '+link(c.paths.r,'파생거래')+' '+link(c.paths.p,'임원')+(quarterly?' '+link(c.paths.s,'매출'):''));
   note='대출이나 담보 약정만으로는 파생상품 거래 은행을 알 수 없습니다. 미확인은 수록 공시에서 확인되지 않은 항목입니다.';
  }else{
   const options=['USD','JPY','EUR'].filter(k=>columns.some(c=>fx.units(c.code).includes(k)));
   controls=select('unit','통화',options.map(k=>[k,k]),unit)+select('move','변동률',[-10,-5,-1,1,5,10].map(n=>[n,Math.abs(n)+'% '+(n<0?'하락':'상승')]),move);
   for(const c of columns){
    c.unit=fx.units(c.code)[0]==='ALL'?'ALL':unit;
    c.series=fx.impact(c.code,c.unit,move);
   }
   body=line('산출 기준',c=>c.series?`<b>${c.unit==='ALL'?'전체 외화':c.unit}</b><small>${window.KIT_FX_BASIS[c.code].basis}</small>`:`<span class="sp-missing">${unit} 미수록</span>`);
   for(const year of [2025,2024,2023]){
    body+=line(year+'년 말',c=>{
     const r=c.series?.find(p=>p.year===year);
     return r?link(r.url,amount(r.impact)):'—';
    });
   }
   note='결산일 외화 순자산 또는 공시 민감도를 같은 변동률로 환산했습니다. 금액을 누르면 해당 연도 공시가 열립니다.';
   if(columns.some(c=>c.unit==='ALL'))note+=' 전체 외화는 모든 외화가 동시에 변동하는 가정입니다.';
  }
  return `${top}
   <div class="sp-tools"><small>${mode==='impact'?'2023~2025년 사업보고서':basis}${current?'':' / 등록 기업의 공시는 미수록'}</small>${controls}${choices}</div>
   <table aria-label="${rows[0].sector} 동종 기업 ${menu[mode]}"><thead><tr><th scope="col">비교 항목</th>${titles}</tr></thead><tbody>${body}</tbody></table>
   <p>${note}</p>`;
 }
 function view(code){
  return `<section class="panel strategy-peers" data-sp-client="${code}">${content(code,selected.get(code)||{})}</section>`;
 }
 function update(el,key,value){
  const root=el.closest('.strategy-peers'),code=root.dataset.spClient;
  const opts=key==='sector'?{}:selected.get(code)||{};
  opts[key]=value;
  selected.set(code,opts);
  root.innerHTML=content(code,opts);
  root.querySelector(key==='breakdown'?'.sp-breakdown':key==='mode'?'[data-sp-mode][aria-pressed=true]':'[data-sp="'+key+'"]')?.focus({preventScroll:true});
 }
 document.addEventListener('click',e=>{
  const breakdown=e.target.closest('.sp-breakdown');
  if(breakdown)return update(breakdown,'breakdown',breakdown.getAttribute('aria-expanded')!=='true');
  const b=e.target.closest('[data-sp-mode]');
  if(b)update(b,'mode',b.dataset.spMode);
 });
 document.addEventListener('change',e=>{
  const el=e.target,key=el.dataset.sp;
  if(key)update(el,key,['move','period'].includes(key)?Number(el.value):el.value);
 });
 return {view,members,content,capture};
})();
