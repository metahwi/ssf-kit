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
 function content(code,opts={}){
  const current=find(code),rows=members(code,opts.sector);
  const manual=current?'':select('sector','비교 업종',[['','업종 선택'],...sectors.map(s=>[s,s])],opts.sector);
  const head=`<div class="sp-heading"><h2>외환 거래 및 위험관리</h2>${manual}${rows.length?`<small>${rows[0].sector} / ${rows.length}개사</small>`:''}</div>`;
  if(!rows.length)return head+'<p>등록 기업의 공시가 없습니다. 업종을 선택하면 해당 업종의 상장사 공시를 비교할 수 있습니다.</p>';
  const {mode='main',period=1,move=-5,unit='USD'}=opts;
  const entertainment=rows.every(c=>ent.fact(c.code));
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
  const tabs=Object.entries(modes).map(([key,label])=>`<button type="button" data-sp-mode="${key}" aria-pressed="${mode===key}">${label}</button>`).join('');
  let controls='',body='',note='';
  const basis=quarterly?ent.label:'2025년 사업보고서';
  if(mode==='main'){
   if(quarterly){
    controls=select('period','손익 기간',[[1,'1~9월 누적'],[0,'3분기']],period);
    const expand=`<button type="button" class="sp-breakdown" aria-expanded="${!!opts.breakdown}">외환 관련 손익 <span aria-hidden="true">${opts.breakdown?'−':'＋'}</span></button>`;
    body=line(expand,c=>{
     const f=ent.figures(c.code,period);
     return amount(f.total/1e8)+`<small>매출 대비 ${fmt(f.total/f.sales*100)}%</small>`;
    });
    if(opts.breakdown){
     body+=line('외환차손익',c=>amount(ent.figures(c.code,period).fx/1e8))
      +line('외화환산손익',c=>amount(ent.figures(c.code,period).translation/1e8));
    }
    note='외환차손익과 외화환산손익의 합계입니다. 실제 헤지 성과와 구분해 보세요.';
   }else{
    body=line('5% 하락 가정',c=>{
     const k=fx.units(c.code)[0];
     return amount(fx.impact(c.code,k,-5)[2].impact)+`<small>${k==='ALL'?'전체 외화':k} / ${window.KIT_FX_BASIS[c.code].basis}</small>`;
    });
    note='결산 시점의 환율 영향 추정치입니다. 공시 통화와 세전, 세후 기준은 기업마다 다릅니다.';
   }
   body+=line('환위험 관리',c=>c.info.policy)+line('파생상품 공시',c=>quarterly?c.info.limit:c.d.partner?.length?list(c.d.partner,true):c.d.deal.length?c.d.deal.join(' / '):window.KitFieldwork.category(c.code))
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
  return `<div class="sp-top">${head}<div class="sp-tabs" role="group" aria-label="동종 기업 비교 항목">${tabs}</div></div>
   <div class="sp-tools"><small>${mode==='impact'?'2023~2025년 사업보고서':basis}${current?'':' / 등록 기업의 공시는 미수록'}</small>${controls}${choices}</div>
   <table aria-label="${rows[0].sector} 동종 기업 ${modes[mode]}"><thead><tr><th scope="col">비교 항목</th>${titles}</tr></thead><tbody>${body}</tbody></table>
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
 return {view,members,content};
})();
