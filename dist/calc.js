(() => {
 'use strict';
 const lot=10000;
 const number=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2});
 const won=n=>number(Math.round(n))+'원';
 const signed=n=>(Math.round(n)>0?'+':'')+won(n);
 const metric=(label,value)=>`<div><span>${label}</span><b>${value}</b></div>`;
 const contexts={};
 const usdProfile=ctx=>{
   const h=ctx.state.hedges[ctx.c.id]||{};
   const valid=n=>n!==''&&n!=null&&Number.isFinite(+n)&&+n>=0;
   if(h.currency!=='USD'||![h.inflow,h.outflow].every(valid))return null;
   const net=h.inflow-h.outflow;
   return {amount:Math.round(Math.abs(net)*100)/100,side:net<0?'pay':'receive',ratio:valid(h.ratio)?+h.ratio:null};
 };
 const fields={
   revenue:[
    ['amount','월 헤지 대상 (USD)',0,1e13,0.01,25000000],
    ['fee','편도 수수료 (원)',0,100000,1,1550],
    ['ratio','예상 헤지 비율',0,100,0.01,70,true],
    ['capture','예상 확보율',0,100,1,30,true],
    ['close','청산 거래 포함', [['0','진입만'],['1','진입과 청산']]],
    ['rolls','건별 롤오버 횟수',0,24,1,0]
   ],
   simulator:[
    ['side','결제 방향',[['receive','달러 수취 / 선물 매도'],['pay','달러 지급 / 선물 매수']]],
    ['amount','결제 금액 (USD)',0,1e13,0.01,10000000],
    ['entry','선물 진입가 (원)',1,10000,0.01,1350],
    ['mid','중간 선물가 (원)',1,10000,0.01,1450],
    ['end','만기 환율 (원)',1,10000,0.01,1400],
    ['date','결제일'],
    ['ratio','헤지 비율',0,100,0.01,100,true],
    ['margin','초기 증거금률',0,100,0.1,5,true]
   ]
 };
 function defaults(ctx,key){
   const profile=usdProfile(ctx);
   const v={};
   for(const [name,,min,,,base] of fields[key]){
     v[name]=profile?.[name]??base??(Array.isArray(min)?min[0][0]:null);
   }
   if(!profile&&ctx.c.id==='352820')v.amount='';
   if(key==='simulator')v.date=new Date(Date.parse(ctx.today)+90*864e5).toISOString().slice(0,10);
   return v;
 }
 function field([name,label,min,max,step,,slider],v,ctx){
   const val=ctx.esc(v[name]);
   let control;
   if(Array.isArray(min))control=`<select name="${name}">${min.map(([k,text])=>`<option value="${k}" ${v[name]===k?'selected':''}>${text}</option>`).join('')}</select>`;
   else if(name==='date')control=`<input type="date" required min="${ctx.today}" max="2100-12-31" name="date" value="${val}">`;
   else control=`<input type="${slider?'range':'number'}" required name="${name}" min="${min}" max="${max}" step="${step}" value="${val}" ${name==='amount'?'placeholder="금액 입력"':''}>`;
   return `<label>${label}${slider?`<output>${val}%</output>`:''}${control}</label>`;
 }
 function revenue(v){
   const sides=1+Number(v.close)+2*v.rolls;
   const estimate=share=>{
     const contracts=Math.floor(Math.round(v.amount*100)*Math.round(v.ratio*100)*share/(lot*1e8));
     const monthly=contracts*v.fee*sides;
     return {contracts,monthly,annual:monthly*12};
   };
   const {contracts,monthly,annual}=estimate(v.capture);
   const shares=[...new Set([10,30,50,v.capture])].sort((a,b)=>a-b);
   const peak=estimate(shares.at(-1)).annual||1;
   return `<div class="calc-stats">${metric('연간 예상 수수료',won(annual))}${metric('월 예상 수수료',won(monthly))}${metric('월 신규 계약',number(contracts)+'계약')}${metric('월 거래 금액',number(contracts*lot)+' USD')}</div>
   <h3>확보율별 연간 수수료</h3>
   ${shares.map(s=>`<div class="calc-share ${s===v.capture?'is-active':''}"><span>${s}%</span><div><i style="width:${estimate(s).annual/peak*100}%"></i></div><b>${won(estimate(s).annual)}</b></div>`).join('')}
   <p>월 신규 계약 × ${sides}회 × ${won(v.fee)} × 12개월</p>
   <small>1계약 10,000 USD 미만은 제외합니다. 롤오버 1회는 청산과 재진입 두 건으로 계산합니다.</small>`;
 }
 function comparison(v,quantity,contracts,total,side){
   const fees=contracts*v.commission*(1+Number(v.exit)+2*v.rollCount);
   const cost=fees+v.rollCost*contracts*v.rollCount;
   const bank=v.bank?(v.amount-quantity)*v.end+quantity*v.bank:null;
   return `<div class="settlement">
    ${metric('미헤지',won(v.amount*v.end))}
    ${metric('은행 선물환',bank===null?'견적 입력':won(bank))}
    ${metric('통화선물 비용 반영',won(total(v.end)-side*cost))}
    </div><small>동일 헤지 금액 ${number(quantity)} USD / 은행 제시 환율 기준 / 수수료 ${won(fees)} / 롤오버 추가 비용 ${won(cost-fees)}</small>`;
 }
 function position(v){
   const receive=v.side==='receive',side=receive?1:-1;
   const contracts=Math.floor(Math.round(v.amount*100)*Math.round(v.ratio*100)/(lot*1e6));
   const quantity=contracts*lot;
   const pnl=rate=>(v.entry-rate)*quantity*side;
   const total=rate=>v.amount*rate+side*pnl(rate);
   return {receive,side,contracts,quantity,pnl,total};
 }
 function capture(form){
   if(!form.reportValidity())return null;
   const v=values(form);
   const {receive,contracts,pnl,total}=position(v);
   return {kind:'미국달러선물 모의 계산',key:'sim:'+JSON.stringify(v),simulator:true,
    title:`${v.date} / ${number(v.amount)} USD ${receive?'수취':'지급'} / 목표 헤지 ${v.ratio}%`,
    note:`진입 ${number(v.entry)}원 → 만기 ${number(v.end)}원 / ${receive?'매도':'매수'} ${number(contracts)}계약
선물 손익 ${signed(pnl(v.end))} / ${receive?'수취':'지급'} 금액 ${won(v.amount*v.end)} → ${won(total(v.end))}
거래 비용 차감 전 / 자료 추가 시점의 가정`};
 }
 function simulator(v,ctx){
   const {receive,side,contracts,quantity,pnl,total}=position(v);
   const deposit=quantity*v.entry*v.margin/100;
   const dayGap=Math.round((Date.parse(v.date)-Date.parse(ctx.today))/864e5);
   const middle=dayGap>=2;
   const halfway=new Date(Date.parse(ctx.today)+Math.floor(dayGap/2)*864e5).toISOString().slice(0,10);
   const peak=Math.max(0,-pnl(v.end),middle?-pnl(v.mid):0);
   const cash=receive?'수취액':'지급액';
   const rows=[-100,-50,0,50,100].map(x=>+(v.end+x).toFixed(2)).filter(x=>x>0);
   const milestone=(day,title,amount)=>`<div><small>${day}</small><span>${title}</span><b>${amount}</b></div>`;
   return `<div class="calc-stats">${metric('헤지 후 '+cash,won(total(v.end)))}${metric('헤지 전 '+cash,won(v.end*v.amount))}${metric('선물 손익',signed(pnl(v.end)))}${metric(receive?'매도':'매수',number(contracts)+'계약')}</div>
   ${v.commission!=null?comparison(v,quantity,contracts,total,side):''}
   <h3>날짜별 자금 흐름</h3>
   <div class="calc-steps">
    ${milestone(ctx.today,'초기 증거금',won(deposit))}
    ${middle?milestone(halfway,'중간 누적 손익',signed(pnl(v.mid))):''}
    ${milestone(v.date,'최종 누적 손익',signed(pnl(v.end)))}
   </div>
   <p>가정한 시점 중 최대 누적 정산손실 <b>${won(peak)}</b></p>
   <small>추가 납입액은 계좌 여유자금과 일별 가격 경로에 따라 달라집니다. 증거금은 비용에서 제외합니다.</small>
   <h3>환율별 ${cash} 비교</h3>
   <div class="calc-scroll" tabindex="0" role="region" aria-label="환율별 ${cash} 표"><table><thead><tr><th>만기 환율</th><th>헤지 전</th><th>선물 손익</th><th>헤지 후</th></tr></thead><tbody>
   ${rows.map(r=>`<tr class="${r===v.end?'is-active':''}"><th>${number(r)}</th><td>${won(v.amount*r)}</td><td>${signed(pnl(r))}</td><td>${won(total(r))}</td></tr>`).join('')}
   </tbody></table></div>
   <small>1계약 10,000 USD 기준으로 소수 계약은 버립니다. 결제일과 만기가 같고 현선물 가격이 일치한다고 가정합니다. 환율별 표와 선물 손익은 비용 차감 전입니다.</small>`;
 }
 function values(form){
   const v={};
   for(const el of form.elements)if(el.name)v[el.name]=el.name==='bank'&&!el.value?null:['number','range'].includes(el.type)?el.valueAsNumber:el.value;
   return v;
 }
 function output(key,v,ctx){
   return key==='simulator'?simulator(v,ctx):revenue(v);
 }
 function view(ctx,key){
   contexts[key]=ctx;
   const saved=ctx.state.calcs[ctx.c.id]?.[key];
   const v={...defaults(ctx,key),...saved};
   if(key==='simulator'){
     if(document.documentElement.dataset.palette==='sf26v3')Object.assign(v,{commission:v.commission??1550,exit:v.exit??'0',rollCount:v.rollCount??0,rollCost:v.rollCost??0});
     else delete v.commission;
   }
   if(v.date<ctx.today)v.date=defaults(ctx,key).date;
   const sim=key==='simulator';
   const source=usdProfile(ctx)?'USD 프로필 기준':'계산 예시 / 고객 거래액 미확인';
   return `<form class="panel calc" data-calc="${key}">
    <div class="panel-h"><h2>${sim?'미국달러선물':'영업 기회 계산기'}</h2>
    ${sim?`<a href="#clients/${ctx.c.id}/strategy">영업 전략</a>`:'<span class="badge">미국달러선물</span>'}</div>
    <div class="calc-fields">${fields[key].map(f=>field(f,v,ctx)).join('')}</div>
    ${sim&&document.documentElement.dataset.palette==='sf26v3'?`<details class="costs"><summary>은행 견적과 거래 비용 설정</summary><div class="calc-fields">
    <label>은행 선물환율 (원)<input name="bank" type="number" min="1" max="10000" step="0.01" placeholder="제시 환율" value="${ctx.esc(v.bank||'')}"></label>
    ${[['commission','계약당 편도 수수료 (원)',0,100000,1,1550],['exit','청산 수수료',[['0','진입만'],['1','진입과 청산']],null,null,'0'],['rollCount','롤오버 횟수',0,60,1,0],['rollCost','계약당 회당 추가 비용 (원)',0,1e8,1,0]].map(f=>field(f,{[f[0]]:v[f[0]]??f[5]},ctx)).join('')}</div></details>`:''}
    <div class="calc-actions"><small>${saved?'저장한 가정':source}</small><button type="button" class="btn" data-calc-reset>${usdProfile(ctx)?'프로필 불러오기':'기본값 불러오기'}</button>${sim?'<button type="button" class="btn" data-act="attach-sim">미팅 자료에 추가</button>':''}<button class="btn primary" type="submit">가정 저장</button></div>
    <div class="calc-output">${v.amount===''?'<p role="status">확인한 달러 금액이나 가정할 금액을 입력하세요.</p>':output(key,v,ctx)}</div>
   </form>`;
 }
 function refresh(form){
   const key=form.dataset.calc;
   for(const output of form.querySelectorAll('output'))output.textContent=output.nextElementSibling.value+'%';
   form.querySelector('.calc-actions small').textContent='저장 전';
   form.querySelector('.calc-output').innerHTML=form.matches(':valid')?output(key,values(form),contexts[key]):'<p role="status">입력 범위와 날짜를 확인하세요.</p>';
 }
 document.addEventListener('input',e=>{
   if(e.target.form?.dataset.calc)refresh(e.target.form);
 });
 document.addEventListener('click',e=>{
   const form=e.target.closest('[data-calc-reset]')?.form;
   if(!form)return;
   const key=form.dataset.calc;
   if(form.elements.commission)for(const [key,value] of Object.entries({bank:'',commission:1550,exit:'0',rollCount:0,rollCost:0}))form.elements[key].value=value;
   for(const [name,value] of Object.entries(defaults(contexts[key],key)))form.elements.namedItem(name).value=value;
   refresh(form);
 });
 document.addEventListener('submit',e=>{
   const form=e.target,key=form.dataset.calc;
   if(!key)return;
   e.preventDefault();
   const ctx=contexts[key],id=ctx.c.id;
   ctx.state.calcs[id]={...ctx.state.calcs[id],[key]:values(form)};
   const ok=ctx.save();
   form.querySelector('.calc-actions small').textContent=ok?'저장한 가정':'현재 화면만 반영';
   ctx.toast(ok?'계산 가정을 저장했습니다.':'브라우저 저장이 차단되었습니다.');
 });
 window.Calc={capture,revenue:ctx=>view(ctx,'revenue'),simulator:ctx=>view(ctx,'simulator')};
})();
