(()=>{
 const cases=[
 ['009150','이서진','자금팀','차장',6,14,'USD',3200000,1200000,50,'와인, 반도체, 달러',
 '지난번 자료에서 선물 평가손실만 빨간색으로 보인다고 하심. 같은 날 들어오는 달러 매출을 옆에 놓으니 실제로 얼마가 남느냐고 다시 물으셨다.',
 '월 수취 320만 달러 중 120만 달러는 부품 대금으로 바로 사용. 남은 200만 달러 중 절반은 이미 선물환 매도. 환율이 10원 내리면 남은 100만 달러의 원화 수취액은 1천만 원 줄어든다.',
 '월말 보고용으로 매출 환산액과 헤지 손익을 한 장에 정리해 달라고 함.',
 '환율 ±10원 비교표 발송','입금일이 밀린 건과 기존 선물환 만기 대조',
 '와인 공부를 시작했다고 하셨다. 프랑스산과 칠레산 가격 차이가 궁금하다고 해 수입사 시음 자료를 찾아보기로 함.'],
 ['352820','정해원','글로벌정산팀','과장',9,14,'USD',null,null,null,'달러, 미국, 공연, 해외 매출',
 '북미 매출은 지역 기준이다. 법인별로 달러로 받는 금액과 달러로 지급하는 비용을 먼저 확인할 것.',
 '해외 매출 중 달러 정산 건 논의. 입금액과 실제 환전액은 다를 수 있어 자금팀과 별도 검토 예정.',
 '달러 환율이 오르거나 내릴 때의 손익 비교',
 '달러 수취 및 지급 일정 확인','달러 환전 예정액과 기존 헤지 내역 확인',
 '외근 전 자금팀과 참석자를 확인하고, 내부 검토에 필요한 자료의 범위를 먼저 물어볼 것.'],
 ['041510','한유진','재무팀','팀장',12,21,'USD',1400000,900000,40,'달러, 공연, 미국',
 '미국 공연 정산액은 현지 비용을 뺀 뒤 확정된다. 공연 매출 전체를 기준으로 제안하면 과하게 잡힐 수 있다.',
 '지난 투어 때 현지 프로모터가 광고비를 뒤늦게 차감했다고 함. 최소 보장액과 추가 정산액을 구분해 자료를 만들기로 했다.',
 '정산액이 줄었을 때 일부 계약만 먼저 청산하는 절차 요청.',
 '부분 청산 사례 전달','투어별 최소 보장액 확정일 확인',
 '통화는 오후 4시 이후가 편하다고 함. 월말 결산 주간에는 자료부터 메일로 보낼 것.'],
 ['004370','박민서','원료구매팀','과장',38,30,'USD',200000,1700000,60,'곡물, 밀, 달러, 수입',
 '밀 단가는 계약 때 정하고 달러 송금은 선적 후에 한다. 구매팀은 밀값을 매일 보지만 환율은 송금 일주일 전부터 본다고 함.',
 '밀값이 내려도 달러가 오르면 원가 절감 효과가 줄어든다. 지난 발주서 한 건으로 원화 기준 손익분기 환율을 같이 계산해 보기로 함.',
 '다음 입찰 전 원화 원가표 요청.','밀 수입 원가표 업데이트','선적일이 정해진 밀 발주 물량 정리',
 '매달 첫 구매회의 전에 연락. 곡물 수급 발표가 있으면 재고 변화와 달러 결제 영향을 나눠 전달.'],
 ['010120','김도현','해외사업팀','부장',46,30,'EUR',850000,150000,30,'유럽, 설비, 골프',
 '변압기 납품 후 검수까지 두 달 걸린 건이 있었다고 함. 계약금보다 잔금 입금일이 자주 바뀌는 게 고민.',
 '은행 만기 연장 견적을 받은 뒤 통화선물로 결제일을 맞추는 비용과 비교하기로 했다. 견적 시각이 달라 지난번 비교표는 보류.',
 '검수 지연 시 필요한 자금 규모 문의.','유로화 만기별 견적 확인','분기 내 검수 일정이 확정된 납품 건 정리',
 '전력기기 협력사 골프 모임에 가끔 참석. 해외 납품 실무자도 오는 자리면 안내를 부탁하셨다.'],
 ['068270','조하늘','해외재무팀','차장',33,30,'EUR',2100000,800000,50,'유럽, 유로, 금리',
 '유럽 매출 대금과 현지 비용 지급일이 한 달씩 어긋난다. 분기 합계만 보면 월중 필요한 유로가 보이지 않는다.',
 '지난 분기에는 매출채권 회수가 늦어 본사에서 먼저 유로를 사서 보냈다고 함. 주차별 잔액이 가장 낮은 날을 먼저 찾기로 함.',
 '주차별 자금 부족액을 볼 수 있는 양식 문의.','유로 주간 잔액표 전달','해외 법인별 본사 송금일 정리',
 '월 1회 정산 직후 연락하고, 지급일 변경이 있으면 수시로 재확인.']
 ];
 // Fictional date for the walkthrough. The contact's personal data is not sourced from a filing.
 window.hybeBirthday=today=>({
  title:'자금팀장님 생일',date:(today>='2026-12-28'&&today<='2027-01-03'?'2026':today.slice(0,4))+'-12-29',annual:true,monthDay:'12-29',lead:3,
  memo:'당일 미팅이 있으면 뵙고 축하드리기. 방문 일정이 없으면 오전에 짧게 문자로 인사.'
 });
 window.salesSeed=(today,dt)=>{
  const day=n=>dt(today,n);
  const s={logs:[],events:[],desks:{},interests:{},hedges:{},pipeline:{},relations:[],briefs:{}};
  const managers=['서지훈','윤지수','오현우'];
  const titles=['달러 수취액과 헤지 손익 보고','달러 환노출과 환헤지 방안 검토','투어 정산금 부분 청산 검토','밀 수입 원가 재산정','유럽 납품 잔금 일정 확인','유로 결제일 조정'];
  cases.forEach(([company,person,team,role,age,cycle,currency,inflow,outflow,ratio,topics,memo,discussion,request,task,prep,detail],i)=>{
   const manager=managers[i%3],date=day(-age),prior=day(-age-cycle);
   const contact='010-0000-000'+i;
   const entry={person,team,role,contact,memo:detail};
   s.desks[company]={people:[{...entry,id:'person'+i,history:[{...entry,date:prior}]}],
    owners:[{staff:manager,date:prior,grade:['A','S','A','B','A','B'][i]}],
    tasks:i<3?[{id:'todo'+i,title:task,done:false}]:[]};
   s.interests[company]=topics;
   s.hedges[company]=company==='352820'?{currency,source:'미팅 검토 통화 / 월 수급과 헤지 조건 미확인'}:{currency,inflow,outflow,ratio,method:'은행 선물환',confirmed:date,cycle:'월 1회',variability:'높음',margin:'제한적',source:'영업 일지'};
   s.pipeline[company]={stage:company==='352820'?1:2,strategy:company==='352820'?'달러로 받는 금액에서 달러 지출과 기존 헤지분을 차감한 뒤 환전 예정액 기준으로 손익을 비교한다.':memo,materials:company==='352820'?'달러선물 헤지 비율별 손익 비교':task};
   s.briefs[company]={promises:company==='352820'?'달러선물 헤지 비율별 손익 비교':task,issues:prep,handover:detail+'\n'+request};
   const base={company,manager,time:'14:00',kind:'미팅'};
   s.events.push({...base,id:'past'+i,title:i===1?'해외 매출과 달러 수취 구조 검토':titles[i],date,done:true,completedOn:date});
   s.logs.push({company,id:'call'+i,date:prior,kind:'전화',owner:team,note:memo},
    {company,id:'meet'+i,date,kind:'미팅',eventId:'past'+i,owner:team,discussion,request,followUp:task,note:[discussion,request,task].join('\n')},
    {company,id:'memo'+i,date,kind:'내부 메모',note:detail},
    {company,id:'cycle'+i,date:prior,kind:'내부 메모',note:cycle+'일 간격으로 연락. '+memo});
   if(i<3)s.events.push({...base,id:'next'+i,date:day(i===2?1:0),time:['10:30','14:00','14:00'][i],title:titles[i],note:request,question:prep,done:false});
   if(i<3){
    const reminder=company==='352820'?window.hybeBirthday(today):i===0?
     {title:'자금팀장 취임 1주년',date:day(3),memo:'지난 취임 때 해외 매출 보고 양식을 바꾸고 싶다고 하셨다. 축하 인사와 함께 이번 비교표가 보고에 도움이 됐는지 여쭤볼 것.'}:
     {title:'분기 마감 전 자료 전달',date:day(8),memo:'마감 주에는 통화가 어렵다고 함. 부분 청산 예시를 보내고 회신 가능한 날을 물어볼 것.'};
    s.relations.push({company,id:'rel'+i,owner:manager,annual:false,lead:14,history:[],...reminder});
   }
  });
  window.salesEvents.forEach(([kind,title,company,offset,note],i)=>{
   s.events.push({id:'interest-'+i,kind,title,company,date:day(offset),time:['13:00','16:00','18:00','10:00'][i],note,demo:true,done:false});
  });
  return s;
 };
 window.salesEvents=[
 ['골프','전력기기 협력사 친선 라운드','010120',3,'지난 통화에서 해외 납품 담당자가 오는 모임을 찾으셨다. 이번 라운드에 앞서 협력사별 수출 검수 사례를 나누는 자리가 있다.','참석자 구성을 먼저 확인해 전달하고, 지난번 유럽 납품 잔금은 검수 일정이 잡혔는지 여쭤볼 것.'],
 ['와인','수입 와인 시음회','009150',2,'프랑스와 칠레 와인을 같은 가격대에서 비교하는 행사다. 지난 미팅에서 수입 가격이 환율에 바로 반영되는지 물으셨던 게 생각났다.','수입사가 발주할 때와 통관할 때 중 언제 환율을 확정하는지 알아보고 자료를 보내자. 다음 통화에서는 부품 수입대금을 달러 매출로 바로 결제할 수 있는 날짜도 확인.'],
 ['기타 행사','북미 공연 정산 실무 세미나','352820',12,'미국 공연 계약의 달러 정산 항목과 지급 절차를 다룬다.','참석 의향과 달러 정산 시 확인하고 싶은 항목을 미리 묻는다.'],
 ['기타 행사','식품 원료 구매 실무 세미나','004370',9,'수입 계약과 실제 송금 사이의 가격 변동을 다룬다. 구매팀에서 요청한 밀 발주 원가표를 같이 전달하기 좋은 시점이다.','최근 입찰 건의 달러 단가와 송금 예정일을 받아 환율 10원 변동 시 톤당 원가 차이를 표시할 것.']
 ];
})();

// Supplement existing example accounts without replacing staff edits.
window.extendSales=(s,today,dt)=>{
 if(s.outreachV2)return;
 s.outreachV2=true;
 const rows=[
 ['011070',52,'USD',4600000,1700000,35,'전자부품, 달러, CES','북미 고객 검수 후 잔금이 들어온다. 지난달엔 검수가 2주 밀려 만기 연장 비용이 발생했다.','검수 전후로 만기를 나눈 견적을 요청하셨다.','CES 협력사 수출 간담회',4,'신제품 납품 계약을 앞두고 검수 조건을 협의하는 자리다. 납기보다 잔금 확정 시점을 먼저 물어볼 것.'],
 ['003230',41,'USD',3400000,950000,60,'곡물, 수출, 달러','미국 유통사에서 대금을 분기 말에 몰아 보낸다. 밀 구매 대금은 매달 초에 나가 일시적으로 달러가 부족하다고 함.','다음 분기 송금일 전에 주별 잔액표 공유.','식품 수출기업 물류 간담회',7,'운임 정산 시점이 바뀐 사례를 다룬다. 선적일부터 입금일까지 운임을 먼저 내는 구간을 표시해 보내자.'],
 ['051910',64,'USD',2200000,5900000,30,'원재료, 수입, 달러','납사 가격을 고정한 뒤에도 송금 전까지 환율이 열려 있다. 구매팀은 예산을 넘기는 환율부터 보고 싶어 한다.','다음 선적분으로 손익분기 환율을 계산해 드리기로 함.','석유화학 원료 조달 포럼',6,'원유 가격과 달러 결제 조건을 함께 다룬다. 단가가 이미 정해진 발주서 한 건으로 환율 효과만 분리해 설명할 기회다.'],
 ['267260',36,'EUR',2800000,610000,45,'유로, 설비, 유럽','유럽 변압기 공정 대금은 단계별로 받는다. 마지막 잔금은 설치 승인 뒤라 입금일 편차가 크다고 함.','확정된 중도금만 먼저 헤지하는 안을 검토 중.','유럽 전력망 수주 설명회',11,'설치 승인 지연 사례가 안건이다. 잔금이 한 달 늦어졌을 때 필요한 증거금과 연장 비용을 따로 정리해 가자.'],
 ['035900',48,'JPY',90000000,140000000,25,'엔화, 일본, 공연','일본 대관료를 먼저 송금하고 공연 후 현지 정산액을 받는다. 취소 가능한 회차는 아직 환율을 고정하기 어렵다.','확정 회차의 선지급액부터 매수 비용 비교.','일본 공연 정산 실무 워크숍',8,'공연 취소 시 환불 규정을 다룬다. 대관료를 돌려받기 어려운 회차부터 엔화 매수 시점을 논의하자.']
 ];
 for(const [company,age,currency,inflow,outflow,ratio,terms,note,request,title,days,summary] of rows){
  const date=dt(today,-age);
  if(!s.logs.some(l=>l.company===company))s.logs.push({company,date,id:'outreach-'+company,kind:'전화',note,discussion:note,request});
  s.interests[company]??=terms;
  s.hedges[company]??={currency,inflow,outflow,ratio,confirmed:date,source:'영업 일지'};
  s.pipeline[company]??={stage:2,materials:request};
  s.events.push({company,id:'forum-'+company,date:dt(today,days),time:'14:00',kind:'기타 행사',title,note:summary,demo:true,done:false});
 }
};

// Suggested outings are not appointments until a salesperson acts on them.
window.customerIdeas=(start,dt)=>[
 ['041510','스포츠','실내 농구 구단 마케팅 데이',3,'공연과 경기 모두 티켓 취소분을 빼고 정산한다. 구단의 환불 마감일 운영 사례를 공연 정산팀에 공유해 볼 만하다.'],
 ['068270','기타 행사','유럽 의약품 유통 포럼',5,'현지 도매상의 결제 조건을 다룬다. 지난 미팅에서 언급한 유로 입금 지연과 연결해 주간 자금표를 준비하자.'],
 ['000270','골프','자동차 부품사 스크린골프 교류전',7,'협력사 구매 담당자가 모이는 자리다. 참석 의향을 물을 때 수입 부품 단가 재협상 시점도 확인하자.'],
 ['005380','기타 행사','북미 자동차 수출 물류 세미나',10,'선적 지연에 따른 운임과 대금 회수 시점을 다룬다. 달러 입금일이 늦어질 때의 만기 조정 사례를 준비하자.'],
 ['000660','기타 행사','반도체 장비 구매 실무 간담회',12,'장비 검수 조건에 따라 잔금 지급일이 달라진다. 엔화 장비 대금과 달러 수취액을 각각 나눠 볼 기회다.'],
 ['009150','와인','부르고뉴 빈티지 비교 시음회',14,'프랑스 와인 가격에 관심이 있던 담당자에게 수입 시기별 가격표를 먼저 보내고 참석 의향을 확인하자.'],
 ['122870','스포츠','프로야구 해외 팬 마케팅 포럼',16,'구단의 해외 굿즈 정산 사례가 안건이다. 공연 MD 판매대금에서 현지 수수료가 빠지는 구조와 비교하기 좋다.'],
 ['373220','기타 행사','배터리 소재 장기계약 설명회',18,'광물 가격 확정일과 달러 송금일 사이에 생기는 원가 변동을 다룬다. 구매팀에 계약별 환율 비교표를 제안하자.'],
 ['011170','기타 행사','석유화학 해상운임 전망 세미나',20,'달러 운임을 원료 대금과 따로 정산하는 사례가 나온다. 다음 발주분의 운임 예산을 묻고 원화 비용을 비교하자.'],
 ['010120','골프','전력 설비 수출사 골프 레슨',22,'해외 프로젝트 실무자가 참여하는 소규모 모임이다. 거래처 검수 지연을 겪은 담당자에게 참석 기업 명단부터 전달하자.'],
 ['004370','기타 행사','식품 바이어 수입 원두 클래스',25,'산지별 달러 계약 조건과 시음이 함께 진행된다. 원료 구매팀에 밀과 원두의 결제 조건을 비교한 자료를 보내자.'],
 ['352820','기타 행사','해외 매출과 달러 환위험 관리 포럼',28,'해외법인과 본사의 달러 자금 관리 사례를 소개한다.']
].map(([company,kind,title,offset,note])=>({id:'idea-'+company,company,kind,title,date:dt(start,offset),note,demo:true}));

window.customerDates=[
 ['011070','재무팀장 생일',1,true,'오전 결재가 끝나는 점심 무렵에 짧게 안부만 전하기.'],
 ['051910','구매팀 인사이동 후 첫 연락',2,false,'새 담당자에게 지난 원가 비교표를 전달할 이메일 주소 확인.'],
 ['035900','공연 정산 담당자 복귀',4,false,'일본 출장 중 미뤄 둔 대관료 송금 일정부터 문자로 확인.'],
 ['003230','해외영업팀 승진 축하',5,false,'지난 분기 미국 수출 프로젝트를 함께 맡았던 팀원들에게도 안부 전하기.'],
 ['267260','유럽 지사 개소 기념일',6,true,'첫 프로젝트 때 도와준 현지 팀에 축하 메일 보내기.'],
 ['068270','자금팀 월말 보고 전 연락',7,false,'유로 잔액표에서 본사 송금일과 현지 회수일을 구분했는지 확인.'],
 ['000270','담당자 첫 거래 기념일',9,true,'첫 거래 이후 달라진 보고 절차와 불편했던 점을 물어보기.'],
 ['005380','재무팀장 취임 2주년',11,false,'축하 인사 후 다음 분기 간담회 참석 가능 여부 확인.'],
 ['010120','협력사 모임 참석 회신',13,false,'지난번 요청한 해외 납품사 참석 여부를 확인하고 연락.']
];

// Public-facing descriptions are separate from private preparation notes.
window.eventDescriptions={
 'interest-0':'전력기기 제조사와 협력사 임직원이 함께하는 친선 골프 모임입니다. 해외 납품과 설비 조달을 담당하는 실무자들이 조를 이뤄 라운드에 참여합니다.',
 'interest-1':'같은 가격대의 프랑스산 와인과 칠레산 와인을 비교하는 시음회입니다. 산지와 품종에 따라 향과 산미가 어떻게 달라지는지 살펴봅니다.',
 'interest-2':'북미 공연 주최사와 기획사 사이의 정산 절차를 다룹니다. 달러로 지급하는 수수료와 공연 대금의 정산서 반영 시점을 설명합니다.',
 'interest-3':'식품 원료 구매 담당자를 위한 수입 원가 계산 세미나입니다. 밀 수입 사례를 바탕으로 계약일과 송금일 사이의 환율 변동이 톤당 원화 매입 원가에 미치는 영향을 살펴봅니다.',
 'forum-011070':'CES 참가 기업과 전자부품 협력사가 북미 시장의 신제품 공급 조건을 논의하는 간담회입니다. 납품 일정과 검수 기준, 잔금 지급 조건을 다룹니다.',
 'forum-003230':'식품 수출기업의 물류 담당자들이 해상운임 정산 사례를 공유합니다. 선적부터 수출대금 회수까지 운임을 누가 언제 부담하는지 계약 조건별로 비교합니다.',
 'forum-051910':'석유화학 원료의 가격 결정 방식과 달러 결제 조건을 다루는 포럼입니다. 납사 매입 사례로 국제 유가와 환율이 원화 조달 비용에 미치는 영향을 구분해 살펴봅니다.',
 'forum-267260':'유럽 전력망 사업에 참여하는 설비 공급사를 위한 설명회입니다. 변압기 납품부터 현장 설치와 승인까지 단계별 대금 지급 조건과 검수 지연 사례를 소개합니다.',
 'forum-035900':'일본 공연장 대관 계약과 공연 수익 정산 절차를 다루는 워크숍입니다. 공연 취소 시점에 따른 대관료 환불 범위와 위약금 계산 방식을 비교합니다.',
 'idea-041510':'프로농구 구단의 티켓 판매와 환불 관리 방식을 소개하는 행사입니다. 예매 취소분을 반영해 경기별 판매 수익을 확정하는 과정을 다룹니다.',
 'idea-068270':'유럽 의약품 유통업체와 제약사가 도매 거래의 결제 조건을 논의하는 포럼입니다. 매출채권 회수가 지연된 사례와 현지 법인의 자금 관리 방식을 소개합니다.',
 'idea-000270':'자동차 제조사와 부품 협력사의 구매 담당자들이 스크린골프 경기를 통해 교류하는 행사입니다.',
 'idea-005380':'북미 지역으로 자동차를 수출하는 기업의 물류 실무자를 위한 세미나입니다. 선적 지연에 따른 추가 운임과 수출대금 회수 일정의 변화를 다룹니다.',
 'idea-000660':'반도체 장비 발주부터 검수까지 단계별 지급 조건을 공유하는 간담회입니다. 장비 인도일과 검수 완료일을 기준으로 잔금을 지급하는 계약을 비교합니다.',
 'idea-009150':'프랑스 부르고뉴 지역에서 생산한 와인을 포도 수확 연도별로 비교하는 시음회입니다. 해마다 달라지는 기후와 숙성 기간이 와인의 향과 맛에 미치는 영향을 살펴봅니다.',
 'idea-122870':'프로야구 구단의 해외 팬 대상 상품 판매 사례를 소개합니다. 현지 판매 수수료와 반품 금액을 반영해 최종 판매대금을 정산하는 절차를 다룹니다.',
 'idea-373220':'배터리 소재 장기 공급계약의 가격 결정 방식과 결제 조건을 설명합니다. 광물 가격 확정일부터 달러 송금일까지 환율이 달라질 때의 원가 변동을 사례로 살펴봅니다.',
 'idea-011170':'석유화학 원료 운송에 쓰이는 주요 항로의 해상운임 전망을 다루는 세미나입니다. 원료 대금과 운임을 별도로 정산하는 계약 사례를 소개합니다.',
 'idea-010120':'전력 설비 수출기업의 해외 프로젝트 담당자들이 함께 참여하는 소규모 골프 강습입니다. 골프 레슨과 업계 실무자 교류로 구성됩니다.',
 'idea-004370':'식품 구매 담당자가 산지별 커피 원두를 시음하고 수입 거래 조건을 비교하는 수업입니다. 원두의 달러 표시 단가와 대금 지급 시점을 함께 살펴봅니다.',
 'idea-352820':'미국 달러로 매출과 비용이 발생하는 기업을 위한 포럼입니다. 법인별 자금 관리 방식과 환율 변동에 따른 손익 분석 사례를 소개합니다.'
};

// Fictional walkthroughs. These figures are sales scenarios, not disclosures.
window.profileExamples=(s,today,dt)=>{
 if(s.profileWalkthroughV1)return;
 const day=n=>dt(today,n);
 const seed=window.salesSeed(today,dt);
 for(const id of ['041510','068270']){
  const sm=id==='041510',choose=(a,b)=>sm?a:b;
  const manager=choose('오현우','윤지수');
  const d=s.desks[id]??={people:[],owners:[],tasks:[]};
  const prefix='walk-'+id+'-';
  const add=(rows,key,data)=>rows.push({...data,id:prefix+key,company:id,kitSample:true});
  const update=(bucket,values)=>bucket[id]={...values,...bucket[id]};
  const person=seed.desks[id].people[0];
  const contact=choose(
   {person:'서지안',team:'공연정산팀',role:'과장',contact:'010-0000-0415',memo:'현지 프로모터 정산서 수령 담당. 투어별 공제 항목은 이메일로 먼저 공유.'},
   {person:'이도윤',team:'유럽사업관리팀',role:'차장',contact:'010-0000-0682',memo:'유럽 법인 입금 예상표 취합. 매주 목요일 오후에 다음 주 회수 일정을 확정.'});
  for(const p of [person,contact]){
   if(d.people.some(x=>x.person===p.person))continue;
   const {person:name,team,role,contact:phone,memo}=p;
   add(d.people,name,{person:name,team,role,contact:phone,memo,history:[{person:name,team,role,contact:phone,memo,date:day(-49)}]});
  }
  if(!d.owners.length)d.owners.push({staff:manager,date:day(-42),grade:'A'});
  if(d.owners.length===1)d.owners.push({staff:'박준호',date:day(-180),grade:'B'});
  const materials=choose('공연별 공제 내역표, 정산액 20% 감소 시 계약 조정표','주차별 유로 잔액표, 매출 회수 2주 지연 시 자금 부족액 비교표');
  const issue=choose('최소 보장액에서 광고비를 추가로 공제할 수 있는지 계약서 확인','현지 보유 유로 중 본사 송금에 사용할 수 있는 금액 확인');
  const plan=choose('정산서 확정 전후의 달러 매도 물량을 구분해 재무팀과 검토','해외재무팀과 주차별 자금 부족 구간을 확인한 뒤 만기별 견적 비교');
  s.interests[id]??=seed.interests[id];
  update(s.hedges,{...seed.hedges[id],confirmed:day(-4),tenor:choose('2개월','3개월'),target:choose(1380,1480),source:choose('재무팀 미국 투어 정산표','해외재무팀 유럽 법인 자금계획표')});
  update(s.pipeline,{stage:3,process:choose('공연정산팀 정산서 검토 후 재무팀에서 월별 매도 한도 승인','유럽 법인 회수 예정표 취합 후 본사 자금회의에서 만기별 한도 결정'),issues:issue,materials,next:plan,
   strategy:choose('월 순수취 50만 달러 중 기존 선물환 20만 달러를 먼저 반영한다. 추가 매도는 최소 보장액과 현지 비용이 확정된 뒤 검토한다.','월 순수취는 130만 유로지만 월초 지급이 먼저다. 현지 잔액으로 충당할 금액을 확인하고 실제 입금일에 맞춰 헤지 만기를 나눈다.')});
  update(s.briefs,{promises:materials+' 전달',issues:issue,handover:choose('공연정산팀에서 최종 공제 내역을 받으면 재무팀에 비교표 발송. 오후 4시 이후 통화가 편하다. 선물 손익과 매출 환산액을 같은 표에 보여드릴 것.','목요일에 유럽 법인 입금표 확인 후 금요일 오전에 해외재무팀과 통화. 지급일이 앞서는 구간을 먼저 설명하고 기존 선물환 만기와 대조할 것.')});
  const history=[
   [-46,choose('미국 투어 계약 조건 확인','유럽 법인 결제 구조 확인'),choose('최소 보장액과 추가 매출이 별도로 정산된다. 현지 비용은 달러로 지급한다.','유럽 매출은 월말에 몰리고 물류비는 월초에 먼저 송금한다.')],
   [-19,choose('현지 비용 공제 검토','매출 회수 지연 점검'),choose('광고비와 환불액이 정산서에 늦게 반영됐다. 예상 매출 전체를 매도하면 초과 헤지가 생길 수 있다.','두 거래처의 입금이 늦어져 현지 잔액으로 물류비를 충당했다. 월별 합계로는 부족 시점을 알기 어렵다.')],
   [-4,choose('달러 매도 물량 재검토','유로 결제 만기 협의'),choose('월 수취 140만 달러에서 지급 90만 달러를 뺀 50만 달러가 기준이다. 기존 선물환은 20만 달러다.','월 수취 210만 유로와 지급 80만 유로를 확인했다. 순수취 130만 유로 중 65만 유로는 이미 선물환으로 매도했다.')]
  ];
  history.forEach(([offset,title,discussion],i)=>{
   const date=day(offset),key='meeting'+i;
   add(s.events,key,{kind:'미팅',date,time:'14:00',manager,title,done:true,completedOn:date});
   const followUp=[choose('투어별 정산서 양식 요청','법인별 회수표 요청'),issue,materials+' 전달'][i];
   add(s.logs,'log'+i,{kind:'미팅',date,eventId:prefix+key,owner:person.team,discussion,followUp,note:discussion+' '+followUp});
  });
  for(const [i,title] of [issue,choose('정산액 감소 시 부분 청산 비용표 발송','유로 입금 지연 시 부족액 계산')].entries())add(d.tasks,'task'+i,{title,done:false});
  add(s.logs,'memo',{kind:'내부 메모',date:day(-3),note:s.briefs[id].handover});
  add(s.logs,'memo2',{kind:'내부 메모',date:day(-11),note:contact.memo});
  add(s.events,'next',{kind:'미팅',date:day(sm?4:5),time:choose('16:30','10:00'),manager,title:choose('미국 투어 최종 정산액 검토','유럽 법인 주간 자금계획 검토'),note:plan,done:false});
  add(s.events,'call',{kind:'전화',date:day(9),time:'16:00',manager,title:choose('선물환 만기 조정 회신','주간 잔액표 적용 결과 확인'),question:issue,note:materials,done:false});
  const meetings=s.briefs[id].meetings??={};
  for(const e of s.events.filter(e=>e.company===id&&!e.done&&e.date>=today&&['미팅','전화'].includes(e.kind))){
   meetings['event:'+e.id]??={checked:['prep:공시와 거래 통화 검토','prep:지난 미팅 요청 사항 확인']};
  }
  const sourceId='event-idea-'+id;
  if(!s.relations.some(r=>r.company===id&&r.sourceId===sourceId))
   add(s.relations,'event',{sourceId,title:choose('실내 농구 구단 마케팅 데이','유럽 의약품 유통 포럼'),date:dt(s.ideaStart,sm?3:5),lead:7,owner:manager,memo:choose('티켓 취소분 정산 세션 안내 후 참석 여부 확인.','도매상별 회수 조건 세션 자료 전달.'),annual:false,history:[]});
  add(s.relations,'later',{title:choose('북미 투어 정산 담당자 귀국 인사','유럽 법인 결산 보고 후 연락'),date:day(21),lead:3,owner:manager,memo:plan,annual:false,history:[]});
  add(s.relations,'previous',{title:choose('정산서 수신 확인','유럽 법인 자금표 수신 확인'),date:day(-6),lead:1,owner:manager,closed:true,annual:false,history:[{occasion:day(-6),on:day(-6),note:choose('공제 항목을 표시한 파일을 받았다.','월별 합계 대신 주별 자료를 받았다.')}]});
 }
 s.profileWalkthroughV1=true;
};

// Incremental additions for browsers that already saved the first walkthrough.
window.profileFollowups=(s,today,dt)=>{
 if(s.profileFollowupsV2)return;
 const businessDay=n=>{
  let date=dt(today,n);
  while([0,6].includes(new Date(date).getUTCDay()))date=dt(date,1);
  return date;
 };
 for(const id of ['041510','068270']){
  const sm=id==='041510';
  const d=s.desks[id],manager=sm?'오현우':'윤지수';
  const person=sm?
   {person:'김하린',team:'글로벌사업팀',role:'대리',contact:'010-0000-0416',memo:'북미 프로모터 계약 변경과 공연별 입금 예정일 취합. 변경된 정산서에는 버전 날짜를 표시해 달라고 요청.'}:
   {person:'최민재',team:'자금운용팀',role:'과장',contact:'010-0000-0683',memo:'본사 유로 잔액과 만기별 선물환 관리. 금요일 자금회의 전날 오후까지 비교표 수신 희망.'};
  const add=(list,key,data)=>list.push({...data,id:'profile2-'+id+'-'+key,company:id,kitSample:true});
  if(!d.people.some(p=>p.person===person.person))add(d.people,'contact',{...person,history:[{...person,date:dt(today,-28),memo:sm?'북미 투어 계약 변경 업무 인수':'본사 유로화 자금 담당으로 변경'}]});
  if(!d.owners.length)d.owners.push({staff:manager,date:dt(today,-42),grade:'A'});
  if(!d.owners.some(o=>o.staff==='이수현'))d.owners.push({staff:'이수현',date:dt(today,-270),grade:'C'});
  const notes=sm?[
   '미국 공연 매출이 140만 달러에서 20% 줄고 현지 비용이 90만 달러로 유지되면 순수취액은 22만 달러다. 기존 매도분 20만 달러를 빼면 추가로 매도할 수 있는 금액은 2만 달러뿐이다.',
   '재무팀은 선물 평가손실만 따로 보고하기 어렵다고 했다. 다음 자료에는 같은 날짜의 공연대금 환산액과 선물 손익을 한 줄에 나란히 표시할 것.'
  ]:[
   '월초 지급액 80만 유로 중 50만 유로가 첫 주에 집중된다. 현지 가용 잔액이 30만 유로라면 첫 입금 전까지 20만 유로가 부족하다. 실제 잔액은 목요일에 확인 예정.',
   '해외재무팀 요청으로 회수표에 계약상 입금일과 실제 입금일을 따로 표시했다. 월말에 몰리는 두 거래처는 다음 회의에서 지연 일수를 비교하기로 했다.'
  ];
  notes.forEach((note,i)=>add(s.logs,'memo'+i,{kind:'내부 메모',date:dt(today,-1-i*5),note}));
  const plans=sm?[
   [1,'16:30','전화','북미 공연 정산서 변경분 확인','김하린 대리와 광고비 차감 내역 및 변경된 입금일 대조'],
   [11,'15:00','미팅','재무팀 월말 보고 양식 검토','한유진 팀장과 공연대금 및 헤지 합산 손익표 검토']
  ]:[
   [1,'10:30','전화','유럽 법인 가용 잔액 확인','최민재 과장과 본사 송금 가능액 및 첫 주 지급액 대조'],
   [12,'14:30','미팅','매출 회수 지연 시나리오 검토','조하늘 차장과 7일 및 14일 지연 시 유로 조달 비용 비교']
  ];
  plans.forEach(([offset,time,kind,title,note],i)=>add(s.events,'plan'+i,{date:businessDay(offset),time,kind,title,note,manager,done:false}));
  const brief=s.briefs[id]??={};
  const extra=sm?'김하린 대리에게 최신 정산서를 받아 서지안 과장과 공제 내역을 대조한다. 한유진 팀장에게는 매출 20% 감소 시 남는 달러와 기존 매도 계약을 함께 표시한 표를 보낸다.':'목요일 오후 이도윤 차장에게 회수 예정표를 받고 최민재 과장에게 본사 가용액을 확인한다. 금요일 자금회의 전 조하늘 차장에게 7일과 14일 지연안을 함께 전달한다.';
  brief.handover=[brief.handover||[brief.opportunity,brief.next].filter(Boolean).join('\n'),extra].filter(Boolean).join('\n\n');
 }
 s.profileFollowupsV2=true;
};

// Enrich untouched demo accounts once. Never write sales assumptions into personal plans.
window.seedPlans=(s,today,dt)=>{
 if(s.planExamples)return;
 s.planExamples=true;
 for(const [id,stage,owner,next,days] of [
  ['011070',3,'서지훈','북미 고객 검수 전후로 나눈 만기별 견적 전달',1],
  ['003230',1,'윤지수','다음 분기 밀 구매일과 달러 입금일 대조',4],
  ['051910',4,'오현우','납사 송금액 중 예산 환율을 넘는 구간 확인',2],
  ['035900',6,'윤지수','공연 회차 확정 후 엔화 지급 일정 재확인',null]
 ]){
  const plan=s.pipeline[id];
  if(!plan||plan.stage!==2||Object.keys(plan).some(k=>!['stage','materials'].includes(k)))continue;
  const reason=s.logs.find(l=>l.id==='outreach-'+id)?.note;
  if(!reason)continue;
  Object.assign(plan,{owner,stage,reason,next,updated:today,
   action:days?{id:'action-'+id,planned:true,title:next,due:dt(today,days),done:false}:null});
 }
};

// The settlement team spoke first. The treasury visit must be the latest
// journal shown when preparing the Dec 29 meeting.
window.hybeDecember=Object.freeze({
 settlement:'2026-12-10',treasury:'2026-12-15',
 handoff:'자금팀장과 달러 노출액의 50%를 헤지하는 방안 논의. 실제 노출액과 기존 계약은 미확인. 보고용 표에는 환율이 올랐을 때와 내렸을 때를 함께 표시할 것.'
});

// The percentage was discussed at the previous meeting. It is not a trade or a pipeline field.
window.hybeMeetingNote=()=>{
 const discussion='자금팀장님이 환헤지 규모를 달러 노출액의 50% 정도로 검토 중이라고 하심.';
 const request='환율이 오를 때와 내릴 때의 손익 비교';
 const followUp='달러선물 헤지 비율별 손익 비교표 준비';
 return {discussion,request,followUp,note:[discussion,request,followUp].join('\n')};
};

// Only used in the demo workspace. These scenarios are independent of filing data.
window.seedEntertainment=(s,today,dt,weekStart)=>{
 if(s.entWalkthrough)return;
 const day=n=>dt(today,n);
 for(const id of ['352820','122870']){
  const hybe=id==='352820',pick=(a,b)=>hybe?a:b;
  const prefix='ent-'+id+'-',manager=pick('윤지수','서지훈');
  const add=(rows,key,row)=>rows.push({company:id,id:prefix+key,kitSample:true,...row});
  const update=(bucket,row)=>bucket[id]={...row,...bucket[id]};
  const detail=KitEnt.fact(id);
  const d=s.desks[id]??={};
  d.owners??=[];d.tasks??=[];d.people??=[];
  if(!d.owners.length)d.owners.push({staff:manager,date:day(-42),grade:'A'});
  const contacts=hybe?
   [['박민서','자금팀','차장','달러 수취 및 지급 일정 확인, 내부 보고 자료 검토']]:
   [['한서진','자금팀','차장','일본 법인 자금표와 상환일 확인'],['이현수','해외공연팀','과장','공연 정산서의 수수료와 환불 확정일 확인']];
  contacts.forEach(([person,team,role,note],i)=>{
   const p={person,team,role,memo:note,contact:'010-0000-'+pick('3528','122'+i)};
   if(!d.people.some(x=>x.person===person))add(d.people,'person'+i,{...p,history:[{...p,date:day(-34)}]});
  });
  const title=pick('달러 환헤지 검토 결과 확인','일본 법인 엔화 상환과 정산금 회수 검토');
  const issue=pick('자금팀과 달러 환전 예정액 및 기존 헤지 내역 확인','일본 법인 차입과 공연 정산금의 귀속 법인이 같은지 확인');
  const materials=pick('달러선물 헤지 비율별 손익 비교','상환일 기준 엔화 잔액표와 정산 지연 시 부족액 비교표');
  const note=pick('2025년 말 달러 환율 10% 상승 시 세후이익 영향은 +793.43억 원. 실제 달러 수취액과 헤지 비율은 별도 확인 필요.',
   '공시의 엔화 대출 실행액은 전체 잔액이다. 이번 달 상환액은 별도로 요청하고, 현지 비용을 제외한 정산금과 같은 계좌에서 상계되는지 확인할 것.');
  s.interests[id]??=pick('달러, 미국, 공연, 해외 매출','엔화, 일본, 공연, 해외 정산, 스포츠');
  update(s.pipeline,{stage:1,reason:hybe?'':note,next:issue,owner:manager,materials,process:pick('자금팀 검토 후 CFO 보고에 필요한 항목 확인','정산팀 일정 확인 후 자금팀과 만기 검토'),strategy:detail.check});
  if(!hybe)update(s.hedges,{currency:'JPY',inflow:85000000,outflow:100000000,
   cycle:'월별 정산 후',variability:'높음',source:'시연용 가정 / 공시 잔액과 별도',confirmed:day(-6)});
  update(s.briefs,{promises:materials+' 전달',issues:issue,handover:note+' '+detail.check});
  add(s.logs,'note',{date:day(-3),kind:'내부 메모',note});
  add(s.events,'past',{kind:'미팅',manager,date:day(-6),completedOn:day(-6),time:'14:00',done:true,title:pick('달러 환위험 관리 기준 확인','일본 공연 정산 내역 검토')});
  const discussion='공연별 정산서에 현지 수수료와 환불액이 뒤늦게 반영된다. 정산 예정액과 은행 입금액의 차이를 먼저 맞춰 보기로 했다.';
  const journal=hybe?window.hybeMeetingNote():{discussion,request:materials,followUp:issue,note:[discussion,materials,issue].join('\n')};
  add(s.logs,'log',{kind:'미팅',date:day(-6),eventId:prefix+'past',owner:contacts[0][1],...journal});
  add(d.tasks,'task',{title:pick('엔터 4사 환위험 관리 공시 대조','일본 법인 상환 예정표 요청'),done:false});
  const next=hybe?day(4):[dt(weekStart,1),dt(weekStart,3),dt(weekStart,4)].find(x=>x>=today)||today;
  add(s.events,'next',{kind:'미팅',date:next,time:pick('11:00','16:00'),manager,done:false,title,note:materials});
  add(s.events,'follow',{kind:'전화',date:day(8),time:'10:00',manager,done:false,title:issue,note:detail.check});
  add(s.relations,'check',{title:pick('자금팀 내부 검토 일정 확인','해외공연팀 귀국 인사'),date:day(hybe?6:4),lead:7,owner:manager,memo:pick('내부 검토에 필요한 환율 구간과 다음 연락 시점 확인.','해외 출장 후 복귀 인사를 전하고 일본 공연 정산 담당자와 통화할 시간 확인.'),annual:false,history:[]});
  const sourceId='event-idea-'+id;
  if(!s.relations.some(x=>x.company===id&&x.sourceId===sourceId))
   add(s.relations,'forum',{title:pick('해외 매출과 달러 환위험 관리 포럼','프로야구 해외 팬 마케팅 포럼'),sourceId,date:dt(s.ideaStart,hybe?28:16),lead:7,owner:manager,memo:materials,annual:false,history:[]});
 }
 s.entWalkthrough=true;
};

// One-time upgrade for the HYBE walkthrough. Never replace a saved journal,
// contact edit, handoff draft or completed task when reloading the demo.
window.seedHybeTeam=(s,dt,monday,demo)=>{
 const id='352820';
 if(s.hybeTeamV1)return;
 const plan=s.pipeline[id];
 if(!demo){
  if(!s.events.some(e=>e.id==='next1'&&e.kitSample&&e.company===id))return;
  const existing=s.desks[id],brief=s.briefs[id]||{};
  if(existing?.people?.length||existing?.owners?.length||brief.handover||brief.handoffDraft||brief.handoffNotes?.length||plan||
     s.logs.some(l=>l.company===id&&!l.kitSample))return;
 }
 const d=s.desks[id]??={people:[],owners:[],tasks:[]};
 const people=d.people??=[];
 const brief=s.briefs[id]??={};
 s.hybeTeamV1=true;
 const day=n=>dt(monday,n);
 const {treasury,settlement}=s.decemberWeek?window.hybeDecember:{treasury:day(-5),settlement:day(-11)};
 const addPerson=(key,person,team,role,last,memo,previous)=>{
  if(people.some(p=>p.person===person||p.id===key))return;
  const item={person,team,role,contact:'010-0000-'+last,memo};
  const date=team==='글로벌정산팀'?settlement:treasury;
  people.unshift({...item,id:key,kitSample:true,history:[{...item,date},{...item,date:day(-25),memo:previous}]});
 };
 if(!demo){
  addPerson('sample-settlement','정해원','글로벌정산팀','과장','0001','북미 공연별 정산서 담당. 달러로 공제된 비용과 입금 확정일 확인.','공연별 정산 일정 공유');
  addPerson('sample-cash','박민서','자금팀','차장','3528','법인별 달러 입출금 취합. 비교표 초안은 박 차장에게 먼저 공유.','본사 자금 현황 취합');
  (d.owners??=[]).push({staff:'윤지수',date:day(-25),grade:'S',kitSample:true});
 }else{
  const old=people.find(p=>p.id==='person1');
  if(old?.person==='정해원'&&old.history?.length===1&&old.memo==='외근 전 자금팀과 참석자를 확인하고, 내부 검토에 필요한 자료의 범위를 먼저 물어볼 것.'){
   old.memo='북미 공연별 정산서 담당. 달러로 공제된 비용과 입금 확정일 확인.';
   old.history.unshift({person:old.person,team:old.team,role:old.role,contact:old.contact,memo:old.memo,date:settlement});
  }
 }
 if(!people.some(p=>p.team==='자금팀'&&p.role==='팀장'))
  addPerson('sample-treasury-lead','김도윤','자금팀','팀장','3529','환헤지 검토와 CFO 보고 담당. 환율이 오를 때와 내릴 때의 손익을 한 표로 요청.','해외 매출 관련 환위험 검토 총괄');
 const oldDefault='외근 전 자금팀과 참석자를 확인하고, 내부 검토에 필요한 자료의 범위를 먼저 물어볼 것.\n달러 환율이 오르거나 내릴 때의 손익 비교';
 if(!brief.handoverAt&&brief.handover===oldDefault)delete brief.handover;
 const notes=brief.handoffNotes??=[];
 if(!brief.handover&&!notes.length&&!brief.opportunity&&!brief.next){
  for(const [date,time,text] of [
   [treasury,'16:20',window.hybeDecember.handoff],
   [settlement,'11:10','글로벌정산팀에서 공연별 입금일을 취합하고 자금팀에서 달러로 쓸 비용을 확인한다. 보고용 표에는 실제 환전할 금액을 따로 표시할 것.'],
   [day(-25),'15:40','자금팀에서 먼저 검토한 뒤 CFO에게 보고. 자료는 자금팀 실무자에게 먼저 보내고 팀장 미팅에서 검토 의견을 듣기로 함.']
  ])notes.push({at:Date.parse(date+'T'+time+':00+09:00'),text,kitSample:true});
 }
 if(!plan)s.pipeline[id]={stage:1,owner:'윤지수',kitSample:true};
 const p=s.pipeline[id];
 if(!p.updated&&!p.history?.length&&!p.action){
  if(!plan||p.strategy==='달러로 받는 금액에서 달러 지출과 기존 헤지분을 차감한 뒤 환전 예정액 기준으로 손익을 비교한다.')
   p.strategy='달러로 받을 금액에서 달러 지출과 기존 헤지분을 제외한다. 남은 금액의 50%를 헤지할 경우 환율 상승기와 하락기에 손익이 각각 얼마나 달라지는지 비교한다.';
  if(!plan||p.materials==='달러선물 헤지 비율별 손익 비교'||p.materials==='달러 환율 민감도 3개년 비교')
   p.materials='엔터 4사 환위험 관리 방식과 달러선물 50% 추가 헤지 비교표';
  if(!plan)p.next='자금팀과 달러 환전 예정액 및 기존 헤지 내역 확인';
 }
};
