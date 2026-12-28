(() => {
 'use strict';
 const has=v=>v!==undefined&&v!==null&&v!=='';
 let current;
 function meetingNote(log,esc){
  const header=[log.date.replaceAll('-','.'),log.event?.time,log.owner].filter(Boolean).map(esc).join('　');
  const sections=[['미팅 내용',log.discussion],['고객 요청',log.request],['후속 조치',log.followUp]].filter(([,text])=>text);
  if(!sections.length)sections.push(['미팅 내용',log.note]);
  const task=log.followTask;
  return `<div class="kb-journal"><small>${header}</small>
   ${log.event?.title?`<h3>${esc(log.event.title)}</h3>`:''}
   <dl>${sections.map(([label,text])=>`<dt>${label}</dt><dd>${esc(text)}</dd>`).join('')}</dl>
   ${task?`<small>후속 업무　${task.done?'완료':task.due?esc(task.due)+'까지':'진행 중'}</small>`:''}
  </div>`;
 }
 function sheet(ctx,transfer){
  const {state,c,today,esc,plays}=ctx;
  const base='#clients/'+c.id;
  const profile=state.hedges[c.id]||{};

  const logs=ctx.contactHistory(c.id).filter(r=>r.date<=today).sort((a,b)=>b.date.localeCompare(a.date));
  const events=ctx.eventOrder().filter(r=>r.company===c.id);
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
  const card=(label,body,path,text)=>`<section class="panel"><div class="panel-h"><h2>${label}</h2>${path?`<a href="${base}/${path}">${text}</a>`:''}</div>${body}</section>`;
  const rows=(items,show,empty)=>items.length?items.map(show).join(''):`<small>${empty}</small>`;
  const field=(label,id,value,placeholder)=>`<label class="kb-note">${label}<textarea ${id==='handover'?'aria-label="인수인계 메모"':id==='memo'?'aria-label="준비 메모"':''} rows="${id==='handover'?10:2}" data-brief-field="${id}" maxlength="3000" placeholder="${placeholder}">${esc(value)}</textarea><span class="kb-paper">${esc(value)||'—'}</span></label>`;
  const row=(heading,body)=>`<div class="kb-line"><small>${heading}</small><p>${body}</p></div>`;
  const check=(label,group)=>{
   const id=group+':'+label;
   return `<label class="kb-tick"><input type="checkbox" data-brief-check="${esc(id)}" ${prep.checked?.includes(id)?'checked':''}><span>${esc(label)}</span></label>`;
  };
  const remaining=logs.filter(r=>r.followTask&&!r.followTask.done);
  const commitments=card('후속 업무 메모',
   (remaining.length?`<div class="remaining-follow"><a href="${base}/activity">남은 후속 조치 ${remaining.length}건 ›</a>
    ${remaining.slice(0,3).map(r=>row(esc(r.followTask.due?r.followTask.due+'까지':'기한 미정'),esc(r.followUp))).join('')}</div>`:'')+
   field('고객에게 전달할 내용','promises',saved.promises,'자료, 회신 내용과 전달 기한')+
   field('추가로 확인할 내용','issues',saved.issues,'다음 미팅에서 확인할 사항')+
   `<div class="actions"><small role="status" data-note-status>기업별 자동 저장</small><button type="button" class="btn" data-note-save>메모 저장</button></div>`);
  const code=profile.currency||'USD';
  const amount=n=>has(n)?Number(n).toLocaleString('ko-KR')+' '+esc(code):'미확인';
  const specs=[['주요 통화',esc(profile.currency)||'미확인'],['월 수취',amount(profile.inflow)],['월 지급',amount(profile.outflow)],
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
   const journal=logs.find(r=>r.kind==='미팅'&&r.loggedAt&&(r.request||r.discussion||r.followUp));
   const latest=journal?`<div class="handoff-recent"><a href="${base}/activity">최근 영업 일지　${esc(journal.date)} ›</a>
    ${[['미팅 내용',journal.discussion],['고객 요청',journal.request],['후속 조치',journal.followUp]].filter(([,v])=>v).map(([k,v])=>row(k,esc(v))).join('')}</div>`:'';
   body=ctx.planSummary(c.id,true)+`<div class="handoff-layout">${card('인수인계 메모',latest+editor+'<div class="handoff-history">'+history+'</div>')}${transfer}</div>`;
  }else{
   const select=events.length>1||draft||explicitDraft?`<select aria-label="준비할 일정" data-brief-event>
    ${draft||explicitDraft?`<option value="draft" ${!selected?'selected':''}>새 미팅을 위한 초안</option>`:''}
    ${events.map(r=>`<option value="${encodeURIComponent(r.id)}" ${r===selected?'selected':''}>${esc(r.date)} ${esc(r.time)} / ${esc(r.kind)} / ${esc(r.title)}${r.done?' (완료)':''}</option>`).join('')}</select>`:'';
   const subject=selected?`${select||`<a href="${base}/activity/${encodeURIComponent(selected.id)}">${esc(selected.date)} ${esc(selected.time)} / ${esc(selected.kind)} / ${esc(selected.title)}${selected.done?' (완료)':''}</a>`}
    ${selected.note?`<p>${esc(selected.note)}</p>`:''}`:`${select}<button class="btn" data-act="new-event" type="button">일정 등록</button>`;
   const agenda=`<div class="kb-subject"><div>${subject}
    ${selected?`<small class="meeting-people">${ctx.meetingPeople(selected)}</small>`:''}</div>
    ${selected?`<div class="actions">${ctx.button('편집','edit-event','',selected.id)}${ctx.completionButton(selected)}</div>`:''}</div>`;
   const latest=window.KitEnt.fact(c.id);
   const written=selected?.done&&logs.find(l=>l.eventId===selected.id&&l.kind==='미팅'&&!l.automatic);
   const last=written||ctx.previousMeetingLog(c.id,selected);
   const note=last?meetingNote(last,esc):'<p class="hint">지난 미팅 노트가 없습니다.</p>';
   const journal=card(written?'미팅 노트':'지난 미팅 노트',note,'activity','이력 보기 ›');
   // Calendar edits and meeting prep share the legacy text field.
   const memo=card('준비 메모',field('','memo',selected?selected.question:prep.memo,'이번 일정에 필요한 내용을 기록하세요.'));
   const sources=new Map(prep.resources?.some(r=>r.source)?ctx.ranked(c.id).map(x=>[x.id,x]):[]);
   const resources=(prep.resources||[]).map((r,i)=>{
    const item=sources.get(r.source);
    const href=r.strategy===c.id?base+'/strategy':r.filing?.startsWith('#filings/')?esc(r.filing):r.params?base+'/hedge/'+encodeURIComponent(r.params):
     item?'#signals/'+(item.points?c.id:'all')+'/'+encodeURIComponent(r.source):'';
    return `<article class="meeting-resource">
     <div><small>${esc(r.kind)}</small><button type="button" data-unpin="${i}" aria-label="${esc(r.title)} 자료 제외">제외</button></div>
     ${href?`<a href="${href}">${esc(r.title)} ›</a>`:`<strong>${esc(r.title)}</strong>`}
     <p${r.summary?' class="kb-resource-summary"':''}>${esc(r.summary||r.note)}</p>${r.summary?`<p class="kb-paper">${esc(r.note)}</p>`:''}
    </article>`;
   }).join('');
   const disclosure=latest||window.KIT_DART[c.id];
   const overview=disclosure?`<div class="brief-disclosure">
    <h3>재무 담당 임원과 거래은행</h3>
    <small>${latest?window.KitEnt.label:'2025년 사업보고서'}</small>
    ${[['재무 담당',disclosure.person],['금융기관 약정',disclosure.bank],['파생상품 상대방',disclosure.partner]].map(([k,list])=>row(k,list?.length?list.map(pair=>esc(pair.join(' / '))).join('<br>'):'미확인')).join('')}
    <p>${esc(disclosure.policy)}</p>
    <div class="resource-links"><a href="${base}">기업 개요 ›</a><a href="${window.KitFieldwork.sectorLink(c.id)}">${esc(c.sector)} 헤지 사례 ›</a></div>
   </div>`:'';
   const materials=card('준비 자료',resources+overview+
    `<div class="resource-links"><a href="#signals/${c.id}">뉴스와 행사 ›</a>${disclosure?`<a href="${base}/hedge">헤지 비교 ›</a>`:''}</div>`+check('공시와 거래 통화 검토','prep')+check('환율별 손익 비교','prep')+check('지난 미팅 요청 사항 확인','prep'));
   body=agenda+`<div class="kb-grid"><div class="kb-stack">${journal}${memo}${commitments}</div><div class="kb-stack">${materials}${strategy}${hedge}</div></div>`;
  }
  return `<article class="kit-brief">${header}${body}</article>`;
 }
 const stamp=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 function handoffRow({esc},entry,legacyTime){
  const label=entry.at?stamp.format(new Date(entry.at)):['기존 메모',legacyTime].filter(Boolean).join(' · ');
  return `<article class="handoff-entry"><time ${entry.at?'datetime="'+esc(entry.at)+'"':''}>${esc(label)}${entry.kitSample?' / 시연 예시':''}</time><p>${esc(entry.text)}</p></article>`;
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
