(() => {
  'use strict';
  const fields = {
    currency:['주요 통화','결제에 주로 쓰는 통화는 무엇인가요?', ['USD','EUR','JPY','CNY']],
    inflow:['월 수취액','매달 받는 외화는 얼마인가요?','number'],
    outflow:['월 지급액','매달 지급하는 외화는 얼마인가요?','number'],
    ratio:['헤지 비율 (%)','순수취액이나 순지급액의 몇 %를 헤지하나요?','number'],
    method:['헤지 수단','현재 어떤 상품으로 환위험을 관리하나요?','은행 선물환'],
    banks:['거래 금융기관','현재 주로 어느 금융기관과 거래하나요?','기관명'],
    tenor:['평균 헤지 기간','주로 몇 개월 단위로 헤지하나요?','3개월'],
    target:['목표 환율 (원)','내부 기준 환율은 얼마인가요?','number'],
    variability:['결제일 변동성','수취일이나 지급일이 자주 바뀌나요?', ['낮음','보통','높음']],
    margin:['증거금 운용 여력','증거금이나 일일정산에 쓸 수 있는 자금은 어느 정도인가요?', ['부족','제한적','충분']],
    cycle:['헤지 결정 주기','헤지 비율은 얼마나 자주 검토하나요?','월 1회'],
    source:['정보 출처','어떤 자료나 상담으로 확인했나요?','자금팀 상담'],
    confirmed:['최근 확인일','마지막으로 확인한 날짜는 언제인가요?','date'],
    name:['성명','','담당자 이름'],role:['직책','','자금팀장'],
    authority:['의사결정 역할','','최종 승인, 검토, 거래 실행 등'],
    last:['마지막 접촉일','','date'],next:['다음 접촉 예정일','','date'],
    notes:['관심사와 상담 내용','','textarea']
  };
  const numeric=['inflow','outflow','ratio','target'];
  const known=v=>v!==null && v!==undefined && String(v).trim()!=='';
  const fmt=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2});
  const hedge=({state,c})=>state.hedges[c.id]||{};
  const contacts=({state,c})=>state.people[c.id]||[];
  const recent=(date,today)=>date && date<=today && Date.parse(today)-Date.parse(date)<=90*86400000;

  function assessment(ctx){
    const h=hedge(ctx);
    const sections=[
      ['기업 정보', ['법인명','업종'].filter((_,i)=>[ctx.c.name,ctx.c.sector][i]).length,2,[],'overview'],
    ];
    for(const [title,keys] of [
      ['외화 수급',['currency','inflow','outflow','variability']],
      ['환헤지',['ratio','method','tenor','target','cycle']],
      ['자금 여력',['margin']],['거래 기관',['banks']]
    ]){
      const missing=keys.filter(k=>!known(h[k]));
      sections.push([title,keys.length-missing.length,keys.length,missing.map(k=>fields[k][1]),'hedge']);
    }
    const staff=contacts(ctx);
    const peopleChecks=[
      [staff.some(p=>known(p.name)),'외환 실무 담당자는 누구인가요?'],
      [staff.some(p=>known(p.authority)),'거래 조건을 검토하고 승인하는 사람은 누구인가요?']
    ];
    const checks=[
      [known(h.source),fields.source[1]],
      [recent(h.confirmed,ctx.today),h.confirmed?'이전에 확인한 헤지 조건에 변화가 있나요?':fields.confirmed[1]]
    ];
    for(const [title,rows,route] of [['의사결정',peopleChecks,'people'],['출처와 최신성',checks,'hedge']]){
      const missing=rows.filter(([ok])=>!ok);
      sections.push([title,rows.length-missing.length,rows.length,missing.map(([,q])=>q),route]);
    }
    return sections;
  }
  const percent=ctx=>{
    const rows=assessment(ctx);
    return Math.round(100*rows.reduce((n,r)=>n+r[1],0)/rows.reduce((n,r)=>n+r[2],0));
  };
  const questions=ctx=>assessment(ctx).flatMap(r=>r[3]);
  function overview(ctx){
    const rows=assessment(ctx), score=percent(ctx);
    return `<section class="panel kh-overview"><div class="panel-h"><h2>고객 이해도 <strong>${score}%</strong></h2>
      <small>확인한 항목 기준 / 90일마다 재확인</small></div>
      <div class="kh-checks">${rows.map(([title,n,total,missing,tab])=>{
        const label=`<span>${title} <b>${n} / ${total}</b></span><i><i style="width:${100*n/total}%"></i></i>`;
        return missing.length?`<details><summary>${label}</summary>${missing.map(q=>`<p>${q}</p>`).join('')}
        <a class="company-link" href="#clients/${ctx.c.id}/${tab}">${tab==='hedge'?'환헤지 정보 입력':'담당자 등록'}</a></details>`:`<div>${label}</div>`;
      }).join('')}</div></section>`;
  }
  function input(ctx,key,value){
    const [title,,type]=fields[key],v=value??'',esc=ctx.esc;
    const required=key==='name'?'required pattern=".*\\S.*"':'';
    let control;
    if(Array.isArray(type)){
      const choices=known(v)&&!type.includes(v)?[...type,v]:type;
      control=`<select name="${key}"><option value="">미확인</option>${choices.map(t=>`<option value="${esc(t)}" ${v===t?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
    }else if(type==='textarea'){
      control=`<textarea name="${key}" rows="3" maxlength="800">${esc(v)}</textarea>`;
    }else{
      const attr=type==='number'?`type="number" step="0.01" min="${key==='target'?0.01:0}" max="${key==='ratio'?100:9999999999999}" placeholder="미확인"`:
        type==='date'?`type="date" ${key==='next'?'':'max="'+ctx.today+'"'}`:`type="text" maxlength="160" placeholder="${type}"`;
      control=`<input name="${key}" ${attr} value="${esc(v)}" ${required}>`;
    }
    return `<label class="${key==='notes'?'kh-wide':''}"><span>${title}${key==='target'?'<small data-kh-unit></small>':''}</span>${control}</label>`;
  }
  function flow(h,esc){
    if(!h.currency||!known(h.inflow)||!known(h.outflow))return '<p class="hint">통화와 월 수취액, 지급액을 입력하면 차액을 확인할 수 있습니다.</p>';
    const i=Number(h.inflow),o=Number(h.outflow),net=Math.abs(i-o),peak=Math.max(i,o,1);
    const row=(title,n,base,cls='')=>`<div class="kh-row ${cls}"><span>${title} <b>${fmt(n)}</b></span><i><i style="width:${Math.min(100,100*n/base)}%"></i></i></div>`;
    const covered=net*Number(h.ratio)/100;
    return `<div class="kh-total"><span>${i>o?'매달 더 받는 금액':o>i?'매달 더 내는 금액':'월 차액'}</span><strong>${fmt(net)} <small>${esc(h.currency)}</small></strong></div>
      ${row('수취',i,peak)}${row('지급',o,peak,'kh-out')}
      ${known(h.ratio)&&net>0?`<hr>${row('헤지한 금액',covered,net)}${row('남은 금액',net-covered,net,'kh-out')}<small>월 차액 기준 / 결제일 차이 제외</small>`:''}`;
  }
  let active;
  function profile(ctx){
    active=ctx;
    const h=hedge(ctx);
    const group=(title,keys)=>`<fieldset><legend>${title}</legend><div class="kh-grid">${keys.map(k=>input(ctx,k,h[k])).join('')}</div></fieldset>`;
    return `<div class="kh-profile">
      <form class="panel kh-form" data-kh="profile">
      ${group('월평균 외화 거래',['currency','inflow','outflow'])}
      ${group('환헤지 조건',['ratio','method','banks','tenor','target','cycle','variability','margin'])}
      ${group('확인 기록',['source','confirmed'])}
      <div class="kh-actions"><button class="btn primary">프로필 저장</button></div></form>
      <section class="panel kh-flow"><div class="panel-h"><h2>월별 환헤지 규모</h2></div>
      <div id="kh-flow" aria-live="polite">${flow(h,ctx.esc)}</div></section></div>`.replace('data-kh-unit></small>', 'data-kh-unit>'+(h.currency==='JPY'?' / 100엔':'')+'</small>');
  }
  function personForm(ctx,p,index){
    return `<form class="kh-form" data-kh="person" data-index="${index}">
      <div class="kh-grid">${['name','role','authority','last','next','source','confirmed','notes'].map(k=>input(ctx,k,p[k])).join('')}</div>
      <div class="kh-actions">${index>=0?'<button type="button" class="btn" data-kh-remove>삭제</button>':''}<button class="btn primary">담당자 저장</button></div></form>`;
  }
  function people(ctx){
    active=ctx;
    const staff=contacts(ctx),esc=ctx.esc;
    return `<section class="panel kh-people"><div class="panel-h"><h2>의사결정 구조</h2><span class="badge">${staff.length}명</span></div>
      ${staff.map((p,i)=>`<details class="kh-person"><summary>
      <strong>${esc(p.name)} <small>${esc(p.role)}</small></strong><b>${esc(p.authority||'역할 미확인')}</b>
      <small>${p.last?'최근 '+esc(p.last):''} ${p.next?'다음 '+esc(p.next):''}</small></summary>
      ${personForm(ctx,p,i)}</details>`).join('')}
      <details class="kh-person" ${staff.length?'':'open'}><summary>+ 담당자 등록</summary>${personForm(ctx,{},-1)}</details></section>`;
  }
  const read=form=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,numeric.includes(k)&&v!==''?Number(v):v.trim()]));
  document.addEventListener('input',e=>{
    const form=e.target.closest('form[data-kh="profile"]');
    if(!form)return;
    const h=read(form);
    form.querySelector('[data-kh-unit]').textContent=h.currency==='JPY'?' / 100엔':'';
    document.getElementById('kh-flow').innerHTML=form.checkValidity()?flow(h,active.esc):'<p class="hint">입력 범위를 확인하세요.</p>';
  });
  function persist(message){
    const ok=active.save();
    active.render();
    active.toast(ok?message:'브라우저 저장이 차단되었습니다.');
  }
  document.addEventListener('submit',e=>{
    const form=e.target;
    if(!form.dataset.kh)return;
    e.preventDefault();
    const {state,c}=active, data=read(form);
    if(form.dataset.kh==='profile'){
      state.hedges[c.id]={...hedge(active),...data};
      persist('환헤지 프로필을 저장했습니다.');
    }else{
      const rows=contacts(active),idx=Number(form.dataset.index);
      if(idx<0)rows.push(data);
      else rows[idx]={...rows[idx],...data};
      state.people[c.id]=rows;
      persist('담당자를 저장했습니다.');
    }
  });
  document.addEventListener('click',e=>{
    const remove=e.target.closest('[data-kh-remove]');
    if(!remove||!confirm('이 담당자를 삭제할까요?'))return;
    contacts(active).splice(Number(remove.form.dataset.index),1);
    persist('담당자를 삭제했습니다.');
  });
  window.Hedge={profile,people,overview,questions,percent};
})();
