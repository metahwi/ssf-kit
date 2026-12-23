(()=>{
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
const dev=a=>{const m=avg(a);return Math.sqrt(avg(a.map(v=>(v-m)**2)))};
const money=v=>Math.round(v).toLocaleString('ko-KR')+'원';
const pnl=v=>(Math.round(v)>0?'+':'')+money(v);
const pct=v=>v.toFixed(1)+'%';
const settings={USD:1000000,EUR:1000000,JPY:100000000};
let company='',side=1,fixed=50,targets=[0,20,40,60,80,100],months=60,fee=1550;
const table=(headers,rows)=>`<div class="fx-scroll"><table><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function samples(data,from){
 const cache=new Map();
 return z=>{
  if(!Number.isFinite(z))return '';
  const sign=z<0?-1:1;
  const k=Math.min(2,Math.floor(Math.abs(z)*2)/2);
  const key=sign+'_'+k;
  if(cache.has(key))return cache.get(key);
  const hits=data.filter((p,i)=>i&&p.date>=from&&p.z*sign>=k&&data[i-1].z*sign<k);
  const rows=[5,21,63,126].map(n=>{
   const changes=hits.filter(p=>data[p.index+n]).map(p=>data[p.index+n].value-p.value);
   if(!changes.length)return [n+'일',0,'—','—','—','—'];
   return [n+'일',changes.length,avg(changes).toFixed(2),pct(changes.filter(v=>v<0).length/changes.length),Math.min(...changes).toFixed(2),Math.max(...changes).toFixed(2)];
  });
  const text=(k?(sign>0?'+':'−')+k.toFixed(1)+'σ':'평균선')+(sign>0?' 상향':' 하향')+' 돌파';
  const result={text,rows,summary:`5년간 ${text} 후 21거래일<br>평균 ${rows[1][2]}원 / 하락 ${rows[1][3]} (${rows[1][1]}건)`};
  cache.set(key,result);
  return result;
 };
}
function compare(data,amount,unit,lot){
 const series=data.slice(1).filter((p,i)=>data[i].date.slice(0,7)!==p.date.slice(0,7));
 const periods=series.slice(0,-1).map((p,i)=>[data[p.index-1],p,data[series[i+1].index-1]]).slice(-months);
 if(!periods.length)return '';
 const strategies=['무헤지','고정 '+fixed+'%','능동적 헤지'];
 const rows=strategies.map((name,i)=>{
  const history=periods.map(([signal,open,end])=>{
   const band=Math.max(0,Math.min(5,1+Math.floor(signal.z*side*2)));
   const ratio=[0,fixed,targets[band]][i];
   const count=Math.floor(amount*ratio/100/lot);
   const cost=count*fee*2;
   const hedge=side*(open.value-end.value)*count*lot/unit-cost;
   const effective=end.value+side*hedge*unit/amount;
   return {effective,cost,hedge,change:side*(end.value-open.value)*amount/unit+hedge};
  });
  const rates=history.map(x=>x.effective);
  const sum=k=>history.reduce((s,x)=>s+x[k],0);
  return [name,avg(rates).toFixed(2),dev(rates).toFixed(2),money(Math.max(0,...history.map(x=>-x.change))),money(sum('cost')),pnl(sum('hedge'))];
 });
 return `<small>${periods[0][1].date} ~ ${periods.at(-1)[2].date} / ${periods.length}개월 / 매월 ${amount.toLocaleString('ko-KR')} 결제</small>`+
 table(['전략','평균 실효환율','실효환율 표준편차','최대 월 손실','총 수수료','무헤지 대비 누적 손익'],rows);
}
window.fxLab=function({selected,currency:code,series,dates,rolling,ma,first,detail,clients,profiles,esc,change}){
 const applyProfile=selected!==company;
 company=selected;
 const root=document.querySelector('#rates'),plot=root.querySelector('.fx-plot');
 const q=s=>root.querySelector(s);
 const unit=code==='JPY'?100:1,lot=10000*unit;
 const last=dates.at(-1);
 const from=(Number(last.slice(0,4))-5)+last.slice(4);
 const start=Math.max(ma,dates.findIndex(d=>d>=from.slice(0,7)+"-01"));
 const data=series.slice(start-1).map((_,index)=>{
  const p=rolling(series,start-1+index);
  return {...p,index,z:p.sd?(p.value-p.mean)/p.sd:0};
 });
 const recent=data.at(-1),base=first-start+1;
 const similar=samples(data,from);
 const options=(values,chosen)=>values.map(([v,t])=>`<option value="${esc(v)}" ${chosen===v?'selected':''}>${esc(t)}</option>`).join('');
 const manual=`<label>거래 금액 (${code})<input id="fx-amount" type="number" min="0.01" step="0.01" max="10000000000000" value="${settings[code]}"></label>`;
 const sizes=[10,50,100].map(n=>n*10000*unit);
 q('.fx-tools').innerHTML=`${manual}<div class="fx-sizes">${sizes.map(n=>`<button type="button" data-size="${n}">${n>=1e8?n/1e8+'억':n/10000+'만'}</button>`).join('')}</div>
 <small>${detail?'드래그로 구간 선택 / 클릭으로 해제':'차트에 마우스를 올리거나 터치해 보세요'}</small>`;
 const amount=q('#fx-amount');

 let picked=null,drag=null,locked=false;
 const tip=q('.fx-tip');
 const inspect=(a,b,event)=>{
  if(!amount.checkValidity()||!amount.value){tip.hidden=true;return}
  const p=data[a],end=data[b],delta=end.value-p.value;
  const result=delta*Number(amount.value)/unit;
  const svg=q('.rates'),xy=svg.querySelector('polyline').points;
  const pt=xy.getItem(a-base),w=svg.viewBox.baseVal.width,h=svg.viewBox.baseVal.height;
  const x=100*pt.x/w;
  q('.fx-x').style.left=x+'%';
  q('.fx-y').style.top=100*pt.y/h+'%';
  const area=q('.fx-range');
  area.style.left=x+'%';
  area.style.width=locked||drag!==null?100*(xy.getItem(b-base).x-pt.x)/w+'%':'0';
  plot.classList.add('inspecting');
  tip.hidden=false;
  if(picked?.[0]!==a||picked[1]!==b||!event)tip.innerHTML=`<strong>${p.date} → ${end.date}</strong><div>${Math.round((Date.parse(end.date)-Date.parse(p.date))/86400000)}일 / ${code} ${Number(amount.value).toLocaleString()}</div>
   <div>${p.value.toFixed(2)} → ${end.value.toFixed(2)}원 (${pct(delta/p.value*100)})</div>
   <div>MA${ma}　${p.mean.toFixed(2)}원　${p.z.toFixed(2)}σ</div>
   <div>매도 <b>${pnl(-result)}</b></div><div>매수 <b>${pnl(result)}</b></div>
   <small>기준환율 차액 / 비용 제외</small><hr>${similar(p.z).summary}`;
  const rect=plot.getBoundingClientRect(),bounds=svg.getBoundingClientRect();
  const px=(event?.clientX??(bounds.left+pt.x/w*bounds.width))-rect.left;
  const py=(event?.clientY??(bounds.top+pt.y/h*bounds.height))-rect.top;
  const gap=16,tw=tip.offsetWidth,th=tip.offsetHeight;
  const right=px+gap+tw<=rect.width,left=px-gap>=tw;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const beside=right||left;
  const tx=right?px+gap:left?px-gap-tw:px-tw/2;
  const ty=beside?py-26:rect.top+py>th+gap?py-th-gap:py+gap;
  tip.style.left=clamp(tx,0,rect.width-tw)+'px';
  tip.style.bottom='auto';
  tip.style.top=clamp(ty,8-rect.top,innerHeight-rect.top-th-8)+'px';
  picked=[a,b];
  if(detail)stats(p);
 };
 function clear(){
  picked=null;drag=null;locked=false;tip.hidden=true;plot.classList.remove('inspecting');
  if(detail)stats(recent);
 }
 function index(e){
  const svg=q('.rates'),r=svg.getBoundingClientRect(),pts=svg.querySelector('polyline').points;
  const x=(e.clientX-r.left)*svg.viewBox.baseVal.width/r.width;
  return base+Math.round(Math.min(1,Math.max(0,(x-8)/(pts.getItem(pts.length-1).x-8)))*(pts.length-1));
 }
 plot.onpointermove=e=>{
  if(locked&&drag===null)return;
  const i=index(e);
  if(drag!==null&&i!==drag)inspect(Math.min(i,drag),Math.max(i,drag),e);
  else inspect(i,recent.index,e);
 };
 plot.onpointerdown=e=>{
  if(locked||e.pointerType==='touch'&&picked&&Math.abs(picked[0]-index(e))<=1){clear();return}
  const i=index(e);
  if(detail){drag=i;plot.setPointerCapture(e.pointerId)}
  inspect(i,recent.index,e);
 };
 plot.onpointerup=e=>{
  if(drag===null)return;
  const i=index(e);
  locked=i!==drag;
  if(locked)inspect(Math.min(i,drag),Math.max(i,drag),e);
  drag=null;
 };
 plot.onpointercancel=clear;
 plot.onpointerleave=e=>{if(!locked&&drag===null&&e.pointerType==='mouse')clear()};
 plot.onkeydown=e=>{
  if(e.key==='Escape')clear();
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();locked=false;
   inspect(Math.max(base,Math.min(recent.index,(picked?.[0]??recent.index)+(e.key==='ArrowLeft'?-1:1))),recent.index);
  }
 };
 function stats(p){
  const info=similar(p.z);
  if(q('.fx-stats').dataset.label===info.text)return;
  q('.fx-stats').dataset.label=info.text;
  q('.fx-stats').innerHTML=`<h2>최근 5년 유사 구간 / ${info.text}</h2>`+
   table(['경과 거래일','표본','평균 변동(원)','하락 비율','최저 변동(원)','최고 변동(원)'],info.rows)+
   '<small>최근 고시일 기준 5년 동안 기준선을 새로 돌파한 날부터 각 기간 말까지의 변동입니다. 연속 체류일과 경과 기간이 부족한 사례는 제외합니다. 표본 간 기간은 겹칠 수 있습니다.</small>';
 }
 function update(){
  const valid=amount.value&&amount.checkValidity();
  if(valid)settings[code]=Number(amount.value);
  if(!valid)clear();
  else if(picked)inspect(...picked);
  if(!detail)return;
  const value=Number(amount.value);
  const net=value*(1-fixed/100);
  q('.fx-risk').textContent=valid?`미헤지 ${code} ${net.toLocaleString('ko-KR')} / 환율 10원 ${side===1?'하락':'상승'} 시 ${money(net*10/unit)} 손실`:'금액을 확인해 주세요.';
  q('.fx-results').innerHTML=valid&&q('#fx-fee').checkValidity()&&q('#fx-fee').value?compare(data,value,unit,lot):'';
  root.querySelectorAll('[data-level]').forEach((el,i)=>{
   el.previousElementSibling.textContent=(i===0?'평균 미만':i===1?'평균':(side===1?'+':'−')+(i-1)/2+'σ').replace('평균 미만',side===1?'평균 미만':'평균 초과');
  });
 }
 amount.oninput=update;
 root.querySelectorAll('[data-size]').forEach(el=>el.onclick=()=>{amount.value=el.dataset.size;amount.oninput()});
 if(!detail)return;
 q('.fx-lab').innerHTML=`<section class="fx-stats"></section>
 <section><h2>기업별 환노출</h2>
 <div class="fx-tools">
 <label>기업<select id="fx-company">${options([['','직접 입력'],...clients.map(c=>[c.id,c.name])],company)}</select></label>
 <label>거래 방향<select id="fx-side">${options([[1,'수취 / 매도'],[-1,'지급 / 매수']],side)}</select></label>
 <label>월 결제액 (${code})<input id="fx-month" type="number" min="0.01" step="0.01" max="10000000000000" value="${amount.value}"></label>
 <label>고정 헤지 비율 <output>${fixed}%</output><input type="range" min="0" max="100" step=".01" id="fx-fixed" value="${fixed}"></label>
 </div><p class="fx-source"></p><p class="fx-risk"></p></section>
 <section><h2>월별 헤지 전략 비교</h2>
 <div class="fx-tools"><label>분석 기간<select id="fx-years">${options([[12,'1년'],[36,'3년'],[60,'5년']],months)}</select></label>
 <label>계약당 편도 수수료 (원)<input id="fx-fee" type="number" min="0" max="100000" value="${fee}"></label></div>
 <h3>구간별 목표 헤지 비율</h3>
 <div class="fx-levels">${targets.map((v,i)=>`<label><span></span><input type="range" min="0" max="100" step="5" data-level="${i}" value="${v}"><output>${v}%</output></label>`).join('')}</div>
 <div class="fx-results"></div>
 <small>기준환율 모의 계산 / 전월 마지막 고시일의 MA${ma} 구간으로 비율을 정해 월초 진입, 월말 정산합니다. 매월 동일 금액, 계약당 ${lot.toLocaleString('ko-KR')} ${code}로 가정하고 소수 계약은 버립니다. 최대 월 손실은 월초 대비 결제 손실과 헤지 손익을 합산한 최악의 달 기준입니다. 왕복 수수료 포함, 선물 베이시스와 롤오버 비용 제외. 진행 중인 마지막 달은 제외합니다.</small></section>`;
 const monthly=q('#fx-month');
 monthly.oninput=()=>{amount.value=monthly.value;update()};
 amount.oninput=()=>{monthly.value=amount.value;update()};
 function profile(apply){
  const h=profiles[company],link=`<a href="#clients/${esc(company)}/hedge">환헤지 프로필 ›</a>`;
  const ok=h&&h.currency===code&&[h.inflow,h.outflow,h.ratio].every(x=>x!==''&&x!=null&&Number.isFinite(+x));
  const net=ok?h.inflow-h.outflow:0;
  q('.fx-source').innerHTML=!company?'':!ok?'선택 통화의 수취액, 지급액, 헤지 비율을 확인하세요. 직접 입력 기준입니다. '+link:
   `월 수취 ${Number(h.inflow).toLocaleString()} / 지급 ${Number(h.outflow).toLocaleString()} / 등록 헤지 ${Number(h.ratio)}%　${link}`;
  if(apply&&company){
   amount.value=monthly.value=ok&&net?Math.abs(net):'';
   side=net<0?-1:1;fixed=ok?Number(h.ratio):50;
   q('#fx-side').value=side;
   q('#fx-fixed').value=fixed;
   q('#fx-fixed').previousElementSibling.textContent=fixed+'%';
  }
  if(ok&&!net)q('.fx-source').prepend('월 순노출 없음 / ');
  update();
 }
 q('#fx-company').onchange=e=>{
  const id=e.target.value;
  const curr=profiles[id]?.currency;
  change(Object.hasOwn(settings,curr)?curr:code,id);
 };
 q('#fx-side').onchange=e=>{side=+e.target.value;update()};
 q('#fx-years').onchange=e=>{months=+e.target.value;update()};
 q('#fx-fee').oninput=e=>{if(e.target.checkValidity()&&e.target.value)fee=+e.target.value;update()};
 q('#fx-fixed').oninput=e=>{fixed=+e.target.value;e.target.previousElementSibling.textContent=fixed+'%';update()};
 root.querySelectorAll('[data-level]').forEach((el,i)=>el.oninput=()=>{targets[i]=+el.value;el.nextElementSibling.textContent=el.value+'%';update()});
 stats(recent);
 profile(applyProfile&&Boolean(company));

};
})();
