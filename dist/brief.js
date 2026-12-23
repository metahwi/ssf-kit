(() => {
 'use strict';
 // Only the date is sent to the reference-rate endpoint.
 class BriefRate extends HTMLElement {
  async connectedCallback(){
   const {day,code,base}=this.dataset;
   try{
    const res=await fetch('/api/reference?date='+encodeURIComponent(day),{signal:AbortSignal.timeout(8500)});
    if(!res.ok)throw Error();
    const rate=await res.json();
    if(!Number.isFinite(rate[code]))throw Error();
    const diff=rate[code]-Number(base);
    this.textContent=rate.date+' 기준 '+rate[code].toFixed(2)+'원 ('+(diff>0?'+':'')+diff.toFixed(2)+'원)';
   }catch{this.textContent='최근 환율 조회 불가'}
  }
 }
 customElements.define('kit-brief-rate',BriefRate);

 function sixMonthsBefore(day){
  const [y,m,d]=day.split('-').map(Number);
  const lastDay=new Date(Date.UTC(y,m-6,0)).getUTCDate();
  return new Date(Date.UTC(y,m-7,Math.min(lastDay,d))).toISOString().slice(0,10);
 }
 const has=v=>v!==undefined&&v!==null&&v!=='';
 let current;
 function sheet(ctx,transfer){
  const {state,c,today,esc,ranked,questions,plays}=ctx;
  const base='#clients/'+c.id;
  const profile=state.hedges[c.id]||{};

  const logs=[...ctx.contactHistory(c.id),...state.logs.filter(r=>r.company===c.id&&r.kind==='내부 메모')].filter(r=>r.date<=today).sort((a,b)=>b.date.localeCompare(a.date));
  const events=state.events.filter(r=>r.company===c.id).sort((a,b)=>(a.date+(a.time||'24:00')).localeCompare(b.date+(b.time||'24:00')));
  const open=events.filter(r=>!r.done);
  const upcoming=open.filter(r=>r.date>=today);
  const selected=events.find(r=>encodeURIComponent(r.id)===location.hash.split('/')[3])||upcoming.find(r=>r.kind==='미팅')||upcoming[0];
  const saved=state.briefs[c.id]||{};
  const key=selected?'event:'+selected.id:'draft';
  const prep=saved.meetings?.[key]||{};
  current={ctx,key};
  const last=logs.find(r=>r.kind!=='내부 메모');
  const card=(label,body,path,text)=>`<section class="panel"><div class="panel-h"><h2>${label}</h2>${path?`<a href="${base}/${path}">${text}</a>`:''}</div>${body}</section>`;
  const rows=(items,show,empty)=>items.length?items.map(show).join(''):`<small>${empty}</small>`;
  const field=(label,id,value,placeholder)=>`<label class="kb-note">${label}<textarea rows="2" data-brief-field="${id}" maxlength="3000" placeholder="${placeholder}">${esc(value)}</textarea><span class="kb-paper">${esc(value)||'—'}</span></label>`;
  const row=(heading,body)=>`<div class="kb-line"><small>${heading}</small><p>${body}</p></div>`;
  const record=r=>row([r.date,r.kind,r.owner].filter(Boolean).map(esc).join(' / '),esc(r.note));
  const check=(label,group)=>{
   const id=group+':'+label;
   return `<label class="kb-tick"><input type="checkbox" data-brief-check="${esc(id)}" ${prep.checked?.includes(id)?'checked':''}><span>${esc(label)}</span></label>`;
  };
  const commitments=card('약속과 남은 과제',
   field('고객에게 약속한 일','promises',saved.promises,'전달할 내용과 기한')+
   field('미해결 사항','issues',saved.issues,'확인이 필요한 조건이나 요청'));
  const code=profile.currency||'USD';
  const amount=n=>has(n)?Number(n).toLocaleString('ko-KR')+' '+esc(code):'미확인';
  const specs=[['월 수취',amount(profile.inflow)],['월 지급',amount(profile.outflow)],
   ['헤지 비율',has(profile.ratio)?esc(profile.ratio)+'%':'미확인'],
   ['거래 수단',esc(profile.method)||'미확인']];
  if(transfer)for(const [label,value] of [['평균 기간',profile.tenor],['증거금 여력',profile.margin],['결제 변동',profile.variability],['확인일',profile.confirmed],['출처',profile.source]]){
   if(has(value))specs.push([label,esc(value)]);
  }
  const hedge=card('외화 거래 현황',`<dl>${specs.map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('')}</dl>`,'hedge','환헤지 프로필');
  const plan=state.pipeline[c.id]||{};
  const reviewCard=card('거래 검토 사항',rows(['process','issues','materials'].filter(k=>plan[k]),k=>row(({process:'검토 절차',issues:'추가 검토',materials:'준비 자료'})[k],esc(plan[k])),'등록된 검토 사항이 없습니다.'),'strategy','영업 전략');
  const nextStep=state.pipeline?.[c.id]?.next;
  const strategy=card('상담 방향',(nextStep?row('다음 상담 계획',esc(nextStep)):'')+rows(plays,p=>`<p class="kb-line">${esc(p)}</p>`,'확인된 고객 정보를 먼저 기록하세요.'),'strategy','영업 전략');
  const title=transfer?'인수인계':'미팅 준비';
  const header=`<div class="kb-head"><div><small>${esc(c.name)} / ${today} 작성</small><h2>${title}</h2></div>
   <div class="actions"><small role="status"></small><button class="btn primary" type="button" data-brief-print>인쇄 / PDF 저장</button></div></div>`;
  let body='';
  if(transfer){
   const history=logs.filter(r=>r.date>=sixMonthsBefore(today));
   const schedule=card('미완료와 예정 일정',rows(open,r=>row(`${r.date<today?'기한 경과 / ':''}${esc(r.date)} ${esc(r.time)}`,`<a href="${base}/meeting/${encodeURIComponent(r.id)}">${esc(r.title)}</a>${r.note?'\n'+esc(r.note):''}`),'남은 일정이 없습니다.'),'activity','일정과 이력');
   const review=card('최근 6개월 기록',rows(history,record,'최근 6개월에 등록한 기록이 없습니다.'),'activity','전체 이력');
   body=`<div class="kb-grid">${hedge}${reviewCard}${commitments}${schedule}${strategy}
    ${card('인계 메모',field('진행 중인 영업 기회','opportunity',saved.opportunity,'거래 규모와 진행 단계')+field('다음 담당자가 할 일','next',saved.next,'다음 연락 시점과 제안 내용'))}</div>${review}`;
  }else{
   const select=events.length>0?`<select aria-label="준비할 일정" data-brief-event>
    ${!selected?'<option value="">일정 선택</option>':''}
    ${events.map(r=>`<option value="${encodeURIComponent(r.id)}" ${r===selected?'selected':''}>${esc(r.date)} ${esc(r.time)} ${esc(r.title)}</option>`).join('')}</select>`:'';
   const subject=selected?`<a href="${base}/activity/${encodeURIComponent(selected.id)}">${esc(selected.date)} ${esc(selected.time)} / ${esc(selected.title)}${selected.done?' (완료)':''}</a>
    ${selected.note?`<p>${esc(selected.note)}</p>`:''}`:'<button class="btn" data-act="new-event" type="button">+ 일정 등록</button>';
   const agenda=`<div class="kb-subject"><div>${subject}</div>${select}</div>`;
   const prompts=[...new Set([selected?.question,...questions].filter(Boolean))];
   const checklist=card('이번 상담에서 확인할 내용',rows(prompts,q=>check(q,'ask'),'현재 미확인 항목이 없습니다.')+
    field('추가 질문','memo',prep.memo,'이번 일정에서 확인할 내용'));
   const materials=card('준비 자료',check('공시와 거래 통화 검토','prep')+check('환율별 손익 비교','prep')+check('지난 상담 요청사항 확인','prep')+
    `<div class="actions"><a href="#filings${ctx.filingId?'/overview/'+ctx.filingId:''}">공시 분석</a><a href="#simulator/${c.id}">시뮬레이터</a></div>`);
   const rate=last?.fixing;
   const unit=code==='JPY'?'100 JPY':code;
   const rates=Number.isFinite(rate?.[code])?row(esc(unit)+' ECB 참고환율',`${esc(rate.date)} 기준 ${rate[code].toFixed(2)}원<kit-brief-rate data-day="${today}" data-code="${esc(code)}" data-base="${rate[code]}">최근 환율 조회 중</kit-brief-rate>`):'';
   const recent=card('지난 상담',(last?record(last):'<small>접촉 기록이 없습니다.</small>')+rates+logs.filter(r=>r.kind==='내부 메모').slice(0,1).map(record).join(''),'activity','이력 보기');
   const stories=ranked(c.id).filter(r=>r.points>0&&!r.demo&&!r.eventId&&(r.kind==='뉴스'?r.date<=today&&(!last||r.date>last.date):(r.end||r.date)>=today));
   const news=card('새 소식과 예정 행사',rows(stories.slice(0,3),r=>row(esc(r.date)+' / '+esc(r.publisher),`<a href="#signals/${c.id}/${encodeURIComponent(r.id)}">${esc(r.title)}</a>`),'새로 확인된 자료가 없습니다.'),'news','관련 자료');
   body=agenda+`<div class="kb-grid">${checklist}${recent}${materials}${commitments}${hedge}${reviewCard}${strategy}${news}</div>`;
  }
  const summary=transfer&&document.documentElement.dataset.palette==='sf26v3'?
   `<div class="handoff-summary"><div>최근 접촉<b>${esc(last?.date||'기록 없음')}</b></div><div>다음 일정<b>${esc(upcoming[0]?.date||'일정 없음')}</b></div><div>미완료<b>${open.filter(r=>r.date<today).length}건</b></div></div>`:'';
  return `<article class="kit-brief">${header}${summary}${body}</article>`;
 }

 document.addEventListener('input',e=>{
  const field=e.target;
  const root=field.closest('.kit-brief');
  if(!root||!current||!field.matches('[data-brief-check],[data-brief-field]'))return;
  const {ctx,key}=current;
  const company=ctx.state.briefs[ctx.c.id]??={};
  const meetings=company.meetings??={};
  const prep=meetings[key]??={};
  const id=field.dataset.briefField;
  if(id){
   (id==='memo'?prep:company)[id]=field.value;
   field.nextElementSibling.textContent=field.value||'—';
  }else{
   const checked=new Set(prep.checked||[]);
   if(field.checked)checked.add(field.dataset.briefCheck);
   else checked.delete(field.dataset.briefCheck);
   prep.checked=[...checked];
  }
  root.querySelector('[role=status]').textContent=ctx.save()?'저장됨':'저장 실패';
 });
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-brief-event]')&&e.target.value)location.hash='clients/'+current.ctx.c.id+'/meeting/'+e.target.value;
 });
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-brief-print]'))window.print();
 });
 window.Brief={meeting:ctx=>sheet(ctx,false),handoff:ctx=>sheet(ctx,true)};
})();
