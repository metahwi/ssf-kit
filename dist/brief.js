(() => {
 'use strict';
 const has=v=>v!==undefined&&v!==null&&v!=='';
 let current;
 function sheet(ctx,transfer){
  const {state,c,today,esc,plays}=ctx;
  const base='#clients/'+c.id;
  const profile=state.hedges[c.id]||{};

  const logs=ctx.contactHistory(c.id).filter(r=>r.date<=today).sort((a,b)=>b.date.localeCompare(a.date));
  const events=state.events.filter(r=>r.company===c.id).sort((a,b)=>(a.date+(a.time||'24:00')).localeCompare(b.date+(b.time||'24:00')));
  const open=events.filter(r=>!r.done);
  const upcoming=open.filter(r=>r.date>=today);
  const draft=state.briefs[c.id]?.meetings?.draft;
  const route=location.hash.split('/')[3];
  const remembered=!route&&!transfer&&ctx.prepTarget.get(c.id);
  const explicitDraft=route==='draft'||(!route&&draft&&remembered==='draft');
  const selected=explicitDraft?null:events.find(r=>encodeURIComponent(r.id)===route)
   ||upcoming.find(r=>'event:'+r.id===remembered)||upcoming.find(r=>r.kind==='미팅')
   ||(draft?null:upcoming[0]||open.at(-1)||events.at(-1));
  const saved=state.briefs[c.id]||{};
  const key=selected?'event:'+selected.id:'draft';
  if(!transfer&&(explicitDraft||(selected?.kind==='미팅'&&!selected.done)))ctx.prepTarget.set(c.id,key);
  const prep=saved.meetings?.[key]||{};
  current={ctx,key,selected};
  const last=logs.find(r=>r.kind!=='내부 메모'&&(!selected||r.eventId!==selected.id&&r.date<=selected.date));
  const card=(label,body,path,text)=>`<section class="panel"><div class="panel-h"><h2>${label}</h2>${path?`<a href="${base}/${path}">${text}</a>`:''}</div>${body}</section>`;
  const rows=(items,show,empty)=>items.length?items.map(show).join(''):`<small>${empty}</small>`;
  const field=(label,id,value,placeholder)=>`<label class="kb-note">${label}<textarea ${id==='handover'?'aria-label="인수인계 메모"':''} rows="${id==='handover'?10:2}" data-brief-field="${id}" maxlength="3000" placeholder="${placeholder}">${esc(value)}</textarea><span class="kb-paper">${esc(value)||'—'}</span></label>`;
  const row=(heading,body)=>`<div class="kb-line"><small>${heading}</small><p>${body}</p></div>`;
  const record=r=>row([r.date,r.kind,r.owner].filter(Boolean).map(esc).join(' / '),esc(r.note));
  const check=(label,group)=>{
   const id=group+':'+label;
   return `<label class="kb-tick"><input type="checkbox" data-brief-check="${esc(id)}" ${prep.checked?.includes(id)?'checked':''}><span>${esc(label)}</span></label>`;
  };
  const remaining=logs.filter(r=>r.followTask&&!r.followTask.done);
  const commitments=card('후속 업무 메모',
   (remaining.length?`<div class="remaining-follow"><a href="${base}/activity">남은 후속 조치 ${remaining.length}건 ›</a>
    ${remaining.slice(0,3).map(r=>row(esc(r.followTask.due?r.followTask.due+'까지':'기한 미정'),esc(r.followUp))).join('')}</div>`:'')+
   field('고객에게 전달할 내용','promises',saved.promises,'자료, 회신 내용과 전달 기한')+
   field('추가로 확인할 내용','issues',saved.issues,'다음 상담에서 확인할 사항')+
   `<div class="actions"><small role="status" data-note-status>기업별 자동 저장</small><button type="button" class="btn" data-note-save>메모 저장</button></div>`);
  const code=profile.currency||'USD';
  const amount=n=>has(n)?Number(n).toLocaleString('ko-KR')+' '+esc(code):'미확인';
  const specs=[['월 수취',amount(profile.inflow)],['월 지급',amount(profile.outflow)],
   ['헤지 비율',has(profile.ratio)?esc(profile.ratio)+'%':'미확인'],
   ['거래 수단',esc(profile.method)||'미확인']];
  const hedge=card('외화 거래 현황',`<dl>${specs.map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('')}</dl>`,'hedge','환헤지 프로필');
  const strategy=card('영업 전략',ctx.planSummary(c.id)+rows(plays,p=>`<p class="kb-line">${esc(p)}</p>`,'확인된 고객 정보를 먼저 기록하세요.'),'strategy','수정');
  const title=transfer?'인수인계':'미팅 준비';
  const header=`<div class="kb-head"><div><h2>${title}</h2></div>
   <div class="actions">${transfer?'':'<small role="status"></small>'}<button class="btn primary" type="button" data-brief-print>인쇄 / PDF 저장</button></div></div>`;
  let body='';
  if(transfer){
   const note=saved.handover??[saved.opportunity,saved.next].filter(Boolean).join('\n');
   const draft=saved.handoffDraft||'';
   const editor=`<div class="handoff-editor">${field('','handover',draft,'진행 중인 안건과 다음 담당자가 확인할 내용을 적어 주세요')}
    <div class="actions"><small role="status">${draft?'초안 불러옴':'작성 중인 초안은 자동 저장됩니다.'}</small><button type="button" class="btn primary" data-note-save ${draft.trim()?'':'disabled'}>메모 저장</button></div></div>`;
   const history=(saved.handoffNotes||[]).map(entry=>handoffRow(ctx,entry)).join('')+
    (note.trim()?handoffRow(ctx,{text:note},saved.handoverAt):'');
   body=ctx.planSummary(c.id,true)+`<div class="handoff-layout">${card('인수인계 메모',editor+'<div class="handoff-history">'+history+'</div>')}${transfer}</div>`;
  }else{
   const select=events.length>1||draft||explicitDraft?`<select aria-label="준비할 일정" data-brief-event>
    ${draft||explicitDraft?`<option value="draft" ${!selected?'selected':''}>새 미팅을 위한 초안</option>`:''}
    ${events.map(r=>`<option value="${encodeURIComponent(r.id)}" ${r===selected?'selected':''}>${esc(r.date)} ${esc(r.time)} / ${esc(r.kind)} / ${esc(r.title)}${r.done?' (완료)':''}</option>`).join('')}</select>`:'';
   const subject=selected?`${select||`<a href="${base}/activity/${encodeURIComponent(selected.id)}">${esc(selected.date)} ${esc(selected.time)} / ${esc(selected.kind)} / ${esc(selected.title)}${selected.done?' (완료)':''}</a>`}
    ${selected.note?`<p>${esc(selected.note)}</p>`:''}`:`${select}<button class="btn" data-act="new-event" type="button">+ 일정 등록</button>`;
   const agenda=`<div class="kb-subject"><div>${subject}
    ${selected?.manager?`<small>담당자 ${esc(selected.manager)}</small>`:''}</div>
    ${selected?`<div class="actions">${ctx.button('편집','edit-event','',selected.id)}${ctx.completionButton(selected)}</div>`:''}</div>`;
   const past=events.filter(r=>r!==selected&&(r.done||r.date<today)&&(!selected||r.date<=selected.date)).reverse()
    .flatMap(r=>(r.question||'').split(/\n/).map(q=>({date:r.date,q:q.trim()}))).filter(x=>x.q).slice(0,5);
   const latest=window.KitEnt.fact(c.id);
   const suggestion=latest?.question||window.KIT_DART[c.id]?.question;
   const ask=q=>`<p>${esc(q)}</p><button class="btn" type="button" data-use-question="${esc(q)}">질문에 추가</button>`;
   const checklist=card('이번 상담에서 확인할 내용',
    field('','memo',selected?selected.question:prep.memo,'질문을 한 줄씩 입력하세요')+
    (suggestion?`<div class="fw-ask"><strong>공시 기반 질문</strong>${ask(suggestion)}</div>`:'')+
    `<details class="fw-standards"><summary>IFRS 18 도입 관련 질문</summary>
      <p>2027년 1월 1일 이후 시작하는 회계연도부터 영업손익 등 손익계산서 표시 기준이 달라집니다. 기준서가 환헤지를 의무화하지는 않습니다. <a href="https://www.ifrs.org/issued-standards/list-of-standards/ifrs-18-presentation-and-disclosure-in-financial-statements/" target="_blank" rel="noopener noreferrer">IFRS 재단 원문 ↗</a></p>
      ${ask('IFRS 18 적용을 준비하면서 외환손익의 보고 방식이나 환위험 관리 기준을 다시 검토하고 계신가요?')}</details>`+
    (past.length?'<small>지난 질문</small>'+past.map(r=>row(esc(r.date),esc(r.q))).join(''):''));
   const sources=new Map(prep.resources?.some(r=>r.source)?ctx.ranked(c.id).map(x=>[x.id,x]):[]);
   const resources=(prep.resources||[]).map((r,i)=>{
    const item=sources.get(r.source);
    const href=r.filing?.startsWith('#filings/')?esc(r.filing):r.params?base+'/hedge/'+encodeURIComponent(r.params):
     item?'#signals/'+(item.points?c.id:'all')+'/'+encodeURIComponent(r.source):'';
    return `<article class="meeting-resource">
     <div><small>${esc(r.kind)}</small><button type="button" data-unpin="${i}" aria-label="${esc(r.title)} 자료 제외">제외</button></div>
     ${href?`<a href="${href}">${esc(r.title)} ›</a>`:`<strong>${esc(r.title)}</strong>`}
     <p>${esc(r.note)}</p>
     ${r.question&&r.question!==suggestion?ask(r.question):''}
    </article>`;
   }).join('');
   const disclosure=latest||window.KIT_DART[c.id];
   const overview=disclosure?`<details class="brief-disclosure">
    <summary>재무 담당 임원과 거래은행</summary>
    <small>${latest?window.KitEnt.label:'2025년 사업보고서'}</small>
    ${[['재무 담당',disclosure.person],['금융기관 약정',disclosure.bank],['파생상품 상대방',disclosure.partner]].map(([k,list])=>row(k,list?.length?list.map(pair=>esc(pair.join(' / '))).join('<br>'):'미확인')).join('')}
    <p>${esc(disclosure.policy)}</p>
    <div class="resource-links"><a href="${base}">기업 개요 ›</a><a href="${window.KitFieldwork.sectorLink(c.id)}">${esc(c.sector)} 헤지 사례 ›</a></div>
   </details>`:'';
   const materials=card('준비 자료',resources+overview+
    `<div class="resource-links"><a href="#signals/${c.id}">뉴스와 행사 ›</a>${suggestion?`<a href="${base}/hedge">헤지 비교 ›</a>`:''}</div>`+check('공시와 거래 통화 검토','prep')+check('환율별 손익 비교','prep')+check('지난 상담 요청사항 확인','prep'));
   const recent=card('지난 상담',last?record(last):'<small>접촉 기록이 없습니다.</small>','activity','이력 보기');
   body=agenda+`<div class="kb-grid">${checklist}${materials}${recent}${commitments}${strategy}${hedge}</div>`;
  }
  return `<article class="kit-brief">${header}${body}</article>`;
 }
 const stamp=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 function handoffRow({esc},entry,legacyTime){
  const label=entry.at?stamp.format(new Date(entry.at)):['기존 메모',legacyTime].filter(Boolean).join(' · ');
  return `<article class="handoff-entry"><time ${entry.at?'datetime="'+esc(entry.at)+'"':''}>${esc(label)}</time><p>${esc(entry.text)}</p></article>`;
 }
 function saveHandoff(root,field,manual){
  const {ctx}=current;
  const company=ctx.state.briefs[ctx.c.id]??={};
  const status=root.querySelector('[role=status]');
  const button=root.querySelector('[data-note-save]');
  const text=field.value.trim();
  button.disabled=!text;
  company.handoffDraft=field.value;
  if(!manual||!text){
   status.textContent=ctx.save()?(field.value?'초안 자동 저장됨':'작성 중인 초안은 자동 저장됩니다.'):'초안 저장 실패 · 브라우저 저장 공간을 확인해 주세요.';
   return;
  }
  const entry={text,at:new Date().toISOString()};
  (company.handoffNotes??=[]).unshift(entry);
  company.handoffDraft='';
  if(!ctx.save()){
   company.handoffNotes.shift();
   company.handoffDraft=field.value;
   status.textContent='메모 저장 실패 · 브라우저 저장 공간을 확인해 주세요.';
   return;
  }
  root.querySelector('.handoff-history').insertAdjacentHTML('afterbegin',handoffRow(ctx,entry));
  field.value='';
  button.disabled=true;
  status.textContent='메모를 저장했습니다.';
  field.focus();
 }
 document.addEventListener('input',e=>{
  const field=e.target;
  const root=field.closest('.kit-brief');
  if(!root||!current||!field.matches('[data-brief-check],[data-brief-field]'))return;
  if(field.dataset.briefField==='handover')return saveHandoff(root,field,false);
  const {ctx,key}=current;
  const company=ctx.state.briefs[ctx.c.id]??={};
  const meetings=company.meetings??={};
  const prep=meetings[key]??={};
  const id=field.dataset.briefField;
  if(id){
   if(id==='memo'&&current.selected)current.selected.question=field.value;
   else (id==='memo'?prep:company)[id]=field.value;
   field.nextElementSibling.textContent=field.value||'—';
  }else{
   const checked=new Set(prep.checked||[]);
   if(field.checked)checked.add(field.dataset.briefCheck);
   else checked.delete(field.dataset.briefCheck);
   prep.checked=[...checked];
  }
  const ok=ctx.save();
  root.querySelector('[role=status]').textContent=ok?'자동 저장됨':'저장 실패';
  if(id==='promises'||id==='issues')root.querySelector('[data-note-status]').textContent=ok?'자동 저장됨':'저장 실패';

 });
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-brief-event]')&&e.target.value)location.hash='clients/'+current.ctx.c.id+'/meeting/'+e.target.value;
 });
 document.addEventListener('click',e=>{
  if(e.target.matches('[data-unpin]')&&current){
   const {ctx,key}=current;
   const rows=ctx.state.briefs[ctx.c.id].meetings[key].resources;
   const index=Number(e.target.dataset.unpin);
   const [removed]=rows.splice(index,1);
   if(!ctx.save()){
    rows.splice(index,0,removed);
    return ctx.toast('저장 실패');
   }
   ctx.render();
   ctx.toast('이 미팅의 준비 자료에서 제외했습니다.');
   return;
  }
  if(e.target.closest('[data-use-question]')&&current){
   const root=e.target.closest('.kit-brief');
   const field=root.querySelector('[data-brief-field="memo"]');
   const q=e.target.closest('[data-use-question]').dataset.useQuestion;
   const value=[field.value.trimEnd(),q].filter(Boolean).join('\n');
   if(field.value.includes(q))return current.ctx.toast('이미 추가한 질문입니다.');
   if(value.length>field.maxLength)return current.ctx.toast('질문 입력란의 남은 공간이 부족합니다.');
   field.value=value;
   field.dispatchEvent(new Event('input',{bubbles:true}));
   field.focus();
   return;
  }
  const button=e.target.closest('[data-note-save]');
  if(button&&current){
   const root=button.closest('.kit-brief');
   const handoff=root.querySelector('[data-brief-field="handover"]');
   if(handoff)return saveHandoff(root,handoff,true);
   const {ctx}=current;
   const company=ctx.state.briefs[ctx.c.id]??={};
   for(const key of ['promises','issues'])company[key]=root.querySelector('[data-brief-field="'+key+'"]').value;
   const ok=ctx.save();
   root.querySelector('[role=status]').textContent=ok?'저장됨':'저장 실패';
   root.querySelector('[data-note-status]').textContent=ok?'메모 저장 완료':'저장 실패';
  }
  if(e.target.closest('[data-brief-print]'))window.print();
 });
 window.Brief={meeting:ctx=>sheet(ctx,false),handoff:(ctx,staff)=>sheet(ctx,staff)};
})();
