'use strict';
const $=s=>document.querySelector(s), rooms=['세탁실','건조대','개는 작업대','카운터','손빨래'], types=['수건','티셔츠','바지','니트'], dirs=[['오른쪽','위'],['오른쪽','왼쪽','위'],['오른쪽','위','위'],['오른쪽','왼쪽','위']], soaps=['일반 세제','울세제','무향 세제'], scents=['기본 유연제','라벤더 유연제'];
const originalKey='chack-laundry-shop1-v1', newKey='chack-laundry-empty-shop-v1';
let key=newKey;try{if(localStorage.getItem('laundry-selected-slot')===originalKey&&localStorage.getItem(originalKey))key=originalKey}catch{}
let state;try{state=JSON.parse(localStorage.getItem(key))}catch{}
state??={money:0,debt:1e9,washed:0,washers:0,dryers:0,wool:0,lav:0,seq:0,jobs:[],selected:0};
state.bulkLoad??=0;
state.waiting??=[];
state.guestCapacity??=3;
state.racks??=1;
let rackPage=0;
state.arrivals??=0;
state.stock??={wool:state.wool?30:0,lav:state.lav?30:0,plain:30};
state.stock.unscented??=0;
const soapStock=[null,'wool','unscented'];
const unitFees=[1000,2800,4500,5500];

state.dayIndex??=0;
state.arrears??=0;
state.todayDelivered??=0;state.washerBalance??=0;
// Wholesale lots go through a partner plant. The shop handles each client's sample order.
const tradeOffers=[
  {name:'피트니스센터',units:120,t:0,sell:1000,cost:800,need:1},
  {name:'비즈니스호텔',units:400,t:0,sell:1000,cost:800,need:3},
  {name:'유니폼 납품사',units:1000,t:1,sell:2800,cost:2450,need:6},
  {name:'지역 호텔 연합',units:12500,t:0,sell:1100,cost:700,need:9,needsSecondShop:true},
  {name:'광역 숙박 체인',units:35000,t:0,sell:1100,cost:700,need:13},
  {name:'전국 리넨 공동구매',units:90000,t:0,sell:1100,cost:700,need:18}
];
state.trade??={signed:0,deliveries:0,issuedOn:-1,settled:null};
function tradeNet(offer){return offer.units*(offer.sell-offer.cost)}
function tradeOrderDue(){
  return state.trade.signed>0&&state.trade.issuedOn!==state.dayIndex
    &&!state.jobs.some(j=>j.tradeIndex!=null)&&!state.waiting.some(o=>o.tradeIndex!=null)
}
function tradeReady(){return state.salonDelivered&&state.washers>0&&state.dryers>0}
function businessDate(){return new Date(Date.UTC(2027,0,1+state.dayIndex))}
function dateLabel(){const d=businessDate();return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'}
function closeDay(){
  const now=businessDate(),next=new Date(now.valueOf()+86400000);
  if(next.getUTCDate()===1&&state.debt>0){state.visit={due:Math.min(state.debt,30000+state.arrears)}}
  else state.dayIndex++
}
function settleMonth(){
  if(!state.visit)return;
  const due=state.visit.due,payment=Math.min(due,state.debt,state.money);
  state.money-=payment;state.debt-=payment;state.arrears=Math.min(state.debt,due-payment);
  state.dayIndex++;delete state.visit;fillCounter();note=won(payment)+' 상환'+(state.arrears?' · 다음 달 이월 '+won(state.arrears):'');update()
}
let guestTicket=null;
let room=0,note='',hits=[],gesture,washerOverview=false;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}}, won=n=>n.toLocaleString('ko-KR')+'원', job=()=>state.jobs.find(j=>j.id===state.selected), active=(stage,slot)=>state.jobs.find(j=>j.stage===stage&&j.slot===slot);
function receive(hand=false,offer=null){hand=hand||state.washers===0;const id=++state.seq;
const t=offer?.t??((id-1)%3);
const scent=hand?-1:(offer?.scent??0);
const count=offer?.count??(hand?1:id===1?3:2+id%3);
const soap=offer?.soap??(t===3?1:0);
const stockKey=soapStock[soap];
if(!hand&&stockKey)state.stock[stockKey]--;
if(scent>=0)state.stock[scent===1?'lav':'plain']--;
state.jobs.push({tradeIndex:offer?.tradeIndex,regular:!!offer?.regular,customerTicket:offer?.ticket,id,t,scent,soap,hand,stage:hand?'soak':'basket',piece:0,fold:0,count,slot:-1,pay:count*(unitFees[t]+(hand?1000:0))});state.selected=id;room=hand?4:0}
function describeOffer(order){
  order.t??=(!order.hand&&order.ticket%4===0)?3:order.ticket%3;
  order.count??=order.hand?[2,1,3,2,3,1,2][(order.ticket-1)%7]:2+order.ticket%3;
  order.soap??=order.t===3?1:!order.hand&&order.tradeIndex==null&&!order.regular&&order.ticket%5===0?2:0;
  order.scent??=order.hand||order.regular?-1:[0,1,0,-1][Math.floor(order.ticket/2)%4];
  return order
}
function suppliesText(o){return o.hand?'빨랫비누':soaps[o.soap]+' · '+(scents[o.scent]||'유연제 없이')}
function lacking(o){
  if(o.hand)return [];
  const missing=[];
  const stockKey=soapStock[o.soap];
  if(stockKey&&state.stock[stockKey]<1)missing.push(soaps[o.soap]);
  if(o.scent>=0&&state.stock[o.scent===1?'lav':'plain']<1)missing.push(scents[o.scent]);
  return missing
}
state.waiting.forEach(describeOffer);
function queueCustomer(preferred){
  if(state.waiting.length>=state.guestCapacity)return false;
  const ticket=++state.arrivals;
  if(preferred){state.waiting.push(describeOffer({ticket,...preferred}));return true}
  if(tradeOrderDue()){
    const tradeIndex=state.trade.signed-1,offer=tradeOffers[tradeIndex];
    state.waiting.push(describeOffer({ticket,tradeIndex,t:offer.t,count:3,hand:false,scent:-1}));state.trade.issuedOn=state.dayIndex
  }else if(state.washed>=1&&state.dayIndex>=1&&state.salonDay!==state.dayIndex){
    state.waiting.push(describeOffer({ticket,regular:true,t:0,count:4,hand:!state.washers}));state.salonDay=state.dayIndex
  }else state.waiting.push(describeOffer({ticket,hand:state.washers===0||ticket%2===1}));
  return true
}
function fillCounter(){
  if(storySceneOpen()||!state.seq)return false;
  if(tradeOrderDue()&&state.waiting.length>=state.guestCapacity){
    const replace=state.waiting.findLastIndex(offer=>!offer.regular&&offer.ticket!==guestTicket);
    if(replace>=0)state.waiting.splice(replace,1)
  }
  let added=false;
  while(queueCustomer())added=true;
  return added
}
function openCounter(){if(inShoeShop())moveShoe(3);else move(3)}
const firstWasherPrice=240000,firstWasherDeposit=24000;
function buyFirstWasher(){
  if(state.washers||state.money<firstWasherDeposit)return;
  if(inShoeShop())switchStore(1);
  const previous=queuePositions();
  state.money-=firstWasherDeposit;
  state.washerBalance=firstWasherPrice-firstWasherDeposit;
  state.washers=1;
  offerMachineWork();animateQueue(previous);
  $('dialog').close();
  room=3;gesture=null;guestTicket=null;
  note='첫 세탁기를 들였어요. 이제 카운터에서 기계 세탁 주문도 받을 수 있어요.';
  update()
}
function offerMachineWork(){
  if(state.waiting.length>=state.guestCapacity){
    const index=state.waiting.findLastIndex(offer=>offer.tradeIndex==null&&!offer.regular);
    if(index>=0)state.waiting.splice(index,1)
  }
  // The first machine order uses starter supplies so the new washer can run immediately.
  queueCustomer({hand:false,t:1,soap:0,scent:state.stock.plain>0?0:-1})
}
function takeCustomer(ticket){
  if(room!==3||guestTicket!==ticket)return;

  const index=state.waiting.findIndex(o=>o.ticket===ticket);if(index<0)return;
  if(lacking(state.waiting[index]).length){render();return}
  const previous=queuePositions();
  const [order]=state.waiting.splice(index,1);
  guestTicket=null;receive(order.hand,order);room=3;note='주문 '+state.selected+'번 바구니를 받았어요.';fillCounter();animateQueue(previous);update()
}
function update(){save();render()}
function foldablePieces(j){
  if(!j)return 0;
  const collected=j.collected?.length??(j.stage==='fold'?j.count:0);
  return Math.max(0,collected-(j.piece||0))
}
function canFold(j){return foldablePieces(j)>0}
function canUseRack(j){
  return !!j&&(['wet','rack','rackDone'].includes(j.stage)||handStages.includes(j.stage)&&j.handDone>0)
}
function canStartDryer(j){return j?.stage==='wet'&&j.t!==3&&!j.pegs?.some(peg=>peg>=0)&&!j.collected?.length}
function showRackFor(j){
  const slots=j?.pegs||[];
  const piece=slots.findIndex((peg,i)=>peg>=0&&!j.collected?.includes(i)&&Math.floor(peg/pegCenters.length)===rackPage);
  if(piece>=0)return;
  const peg=slots.find((slot,i)=>slot>=0&&!j.collected?.includes(i));
  if(peg!=null)rackPage=Math.floor(peg/pegCenters.length)
}
function move(r){
  gesture=null;guestTicket=null;washerOverview=false;room=r;note='';
  const current=job();
  const washerStages=['basket',...stages,'wash','dryer','dryerDone'];
  const match={0:j=>washerStages.includes(j?.stage)||canStartDryer(j),1:canUseRack,2:canFold,4:j=>handStages.includes(j?.stage)}[r];
  if(match&&!match(current)){
    const next=r===0?state.jobs.find(j=>['washed','unload','dryerDone'].includes(j.stage))||state.jobs.find(match):state.jobs.find(match);
    if(next)state.selected=next.id
  }
  if(r===1)showRackFor(job());
  if(r===3)fillCounter();
  update()
}
function readyInRoom(j,r){
  if(!j)return 0;
  if(r===0)return j.stage==='dryerDone'?dryPieces(j):
    j.stage==='washed'||j.stage==='unload'?j.count:0;
  if(r===1)return canUseRack(j)?dryPieces(j):0;
  if(r===2)return foldablePieces(j);
  return 0
}
function openWorkroom(r){
  if(inShoeShop()){moveShoe(r);return}
  const current=job();
  const ready=readyInRoom(current,r)?current:state.jobs.find(j=>readyInRoom(j,r));
  if(ready){
    state.selected=ready.id;
    if(r===1){
      const dryPeg=ready.pegs.find((peg,i)=>peg>=0&&!ready.collected?.includes(i)&&pieceDry(ready,i));
      rackPage=Math.floor(dryPeg/pegCenters.length)
    }
  }
  move(r)
}
function selectWork(j){
  state.selected=j.id;
  if(room===2&&canFold(j)){move(2);return}
  if(j.stage==='fold'){move(2);return}
  if(canUseRack(j)&&(room===1||dryPieces(j)>0)){move(1);return}
  move(workRoom(j.stage))
}
function change(stage){job().stage=stage;note='';update()}
function free(stage,n){return Array.from({length:n},(_,i)=>i).find(i=>!active(stage,i)&&!(stage==='wash'&&state.jobs.some(j=>['load','close','drawer','soap','scent','start','washed','unload'].includes(j.stage)&&j.slot===i))&&!(stage==='dryer'&&active('dryerDone',i)))}

function dose(i){const j=job(),det=j.stage==='soap';if(i!==(det?j.soap:j.scent)){note='주문표를 확인해 주세요.';render();return}change(det&&j.scent>=0?'scent':'start')}
const cycleSeconds={wash:45,dryer:35,rack:60};
function timed(stage,slot){
  const j=job(),seconds=j.id===state.guideJob?1.5:cycleSeconds[stage];
  Object.assign(j,{stage,until:Date.now()+seconds*1000,slot});update()
}
const equipmentNames={wash:'세탁기',washed:'세탁기',dryer:'건조기',dryerDone:'건조기',rack:'건조대',rackDone:'건조대'};
function dryPieces(j){
  if(j.stage==='dryerDone')return j.count-(j.collected?.length||0);
  if(!canUseRack(j))return 0;
  return (j.pegs||[]).filter((peg,i)=>peg>=0&&!j.collected?.includes(i)&&pieceDry(j,i)).length
}
function equipmentStatus(){
  if(inShoeShop()){$('#machines').hidden=true;return}
  const panel=$('#equipment');
  const jobs=state.jobs.filter(j=>equipmentNames[j.stage]||(canUseRack(j)&&j.pegs?.some((peg,i)=>peg>=0&&!j.collected?.includes(i))));
  const toggle=$('#machines'),dialog=$('#machineList');
  toggle.hidden=storyOpen||!!state.visit||!jobs.length;
  const done=jobs.filter(j=>dryPieces(j)>0||['washed','dryerDone','rackDone'].includes(j.stage)).length;
  toggle.textContent=done?'완료 '+done:'가동 '+jobs.length;
  if(!dialog.open)return;
  if(!jobs.length){dialog.close();return}
  const signature=jobs.map(j=>j.id+':'+j.stage).join(',');
  if(panel.dataset.signature!==signature){
    panel.dataset.signature=signature;panel.replaceChildren();
    for(const j of jobs)button('',()=>{dialog.close();state.selected=j.id;move(canUseRack(j)?1:workRoom(j.stage))},panel)
  }
  jobs.forEach((j,i)=>{const dry=dryPieces(j);panel.children[i].textContent=(equipmentNames[j.stage]||'건조대')+' · 주문 '+j.id+' · '+(dry?'걷기 '+dry+'장':j.until?Math.max(0,Math.ceil((j.until-Date.now())/1000))+'초':canUseRack(j)?'건조 중':'완료')})

}
function workRoom(st){return handStages.includes(st)?4:['basket','load','close','drawer','soap','scent','start','wash','washed','unload','dryer','dryerDone'].includes(st)?0:['wet','rack','rackDone'].includes(st)?1:st==='fold'?2:3}
let lastDryStatus='';
function tick(){
  let dirty=fillCounter();
  if(tickShoes())dirty=true;
  for(const j of state.jobs){
    if(j.until&&Date.now()>=j.until){
      j.stage=({wash:'washed',rack:'rackDone',dryer:'dryerDone'})[j.stage]||j.stage;
      j.until=0;dirty=true
    }
  }
  const dryStatus=state.jobs.map(j=>dryPieces(j)).join(',');
  const dryChanged=lastDryStatus!==dryStatus;
  lastDryStatus=dryStatus;
  if(dirty)update();
  else if(dryChanged||job()?.until&&room!==3&&!gesture)render();
  else equipmentStatus()
}
function fold(d){
  const j=job();
  if(room!==2||!canFold(j))return;
  if(dirs[j.t][j.fold]!==d){note='표시된 방향으로 접어 주세요.';render();return}
  if(j.fold+1===dirs[j.t].length){
    const pos=foldLayout(j);
    foldFlight={id:j.id,piece:j.piece,x:pos.x+(d==='오른쪽'?pos.n:0),y:pos.y,time:Date.now()}
  }
  j.fold++;
  if(j.fold===dirs[j.t].length){j.fold=0;j.piece++}
  if(j.piece===j.count)j.stage='done';
  note='';update()
}
function deliver(){const j=job();if(j?.stage!=='done'||pickupInProgress())return;beginPickup(j);state.money+=j.pay;state.washed++;state.jobs=state.jobs.filter(x=>x!==j);state.selected=(state.jobs.find(x=>x.stage==='done')||state.jobs[0])?.id||0;if(j.regular)state.salonDelivered=true;
let contractProfit=0;
if(j.tradeIndex!=null){
  const offer=tradeOffers[j.tradeIndex];contractProfit=tradeNet(offer);
  state.trade.deliveries++;state.money+=contractProfit;state.trade.settled={index:j.tradeIndex,date:dateLabel()}
}
state.todayDelivered++;const payment=Math.min(state.washerBalance,Math.floor((j.pay+contractProfit)/4));state.washerBalance-=payment;state.money-=payment;note=won(j.pay)+' 받았어요.'+(contractProfit?' · 위탁 정산 +'+won(contractProfit):'')+(payment?' · 기계 잔금 '+won(payment)+' 납부':'');update()}
function button(label,fn,el=$('#actions'),disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;el.append(b);return b}
function renderCash(){
  const cash=$('#cash'),guiding=!inShoeShop()&&!state.washers;
  cash.textContent=guiding?state.money.toLocaleString('ko-KR')+' / '+won(firstWasherDeposit):won(state.money);
  cash.setAttribute('aria-label',guiding?'첫 세탁기 계약금 '+won(firstWasherDeposit)+' 중 '+won(state.money)+' 보유':'보유 '+won(state.money));
  cash.title=guiding?'첫 세탁기 계약금':'보유 현금'
}
function render(){
  renderCash();
  $('#shop').classList.toggle('go',!state.washers&&state.money>=firstWasherDeposit);
  renderStoreSwitch();if(inShoeShop()){renderShoes();return}const j=job(),a=$('#actions'),sel=$('#orders');a.replaceChildren();$('#tag').textContent=rooms[room];$('#calendar').textContent=dateLabel();const orderLabels=state.jobs.map(x=>'#'+String(x.id).padStart(3,'0')+' '+types[x.t]+' · '+basketStatus(x));
const signature=orderLabels.join('|');if(sel.dataset.signature!==signature){sel.dataset.signature=signature;sel.replaceChildren(...orderLabels.map((label,i)=>new Option(label,state.jobs[i].id)))}
const incoming=$('#incoming');incoming.hidden=storyOpen||!state.waiting.length;incoming.textContent='대기 손님 '+state.waiting.length;sel.hidden=state.jobs.length<2;renderRackPicker();sel.value=state.selected;$('#num').textContent=j?'주문 '+String(j.id).padStart(3,'0'):'접수대';$('#title').textContent=j?(j.hand?'손빨래 · ':'')+types[j.t]+' '+j.count+'장 · '+(j.hand?'빨랫비누':soaps[j.soap])+(j.hand?'':' · '+(scents[j.scent]||'유연제 없음')):'다음 손님의 빨래';let msg='';
const act=(s,f,disabled=false)=>button(s,f,a,disabled).className='go';
if(j&&room===0&&(state.washers+state.dryers>1)&&(workVisible()||j.stage==='dryerDone'&&!washerOverview)){
  button('기계 목록',()=>{washerOverview=true;note='';render()});
}
const readyToFold=foldablePieces(j);
if(room!==2&&readyToFold)act('개는 작업대 · '+readyToFold+'장',()=>move(2));
if(!j){if(room!==3)act('손님 맞이하기',openCounter);msg=state.waiting.length?'손님이 빨래를 가져왔어요.':'다음 손님을 기다리는 중이에요.'}
else{const st=j.stage,target=workRoom(st);
if(room===2&&canFold(j)){
  const d=dirs[j.t][j.fold];msg=(j.piece+1)+'/'+j.count+'장 · '+d+' 방향으로 가장자리를 끌기'
}
else if(room===1&&canUseRack(j)){
  const slots=rackSlots(), dry=dryPieces(j);
  msg=nextWet(j)!=null
    ? slots.every(Boolean)?'건조대가 꽉 찼어요'+(state.racks>1?' · 다른 건조대 선택':''):'한 장씩 빈 줄에 널기'
    : '건조 중';
  if(dry)msg+=' · 마른 빨래 '+dry+'장 걷기';
  if(handStages.includes(st))act('손빨래 계속',()=>move(4));
  if(state.dryers&&canStartDryer(j)){const slot=free('dryer',state.dryers);if(slot!=null)act('건조기 넣기',()=>{room=0;timed('dryer',slot)})}
}
else if(st==='wet'&&room===0){
  act('건조대에 널기',()=>move(1));
  const slot=free('dryer',state.dryers);
  if(slot!=null&&canStartDryer(j))act('건조기 넣기',()=>timed('dryer',slot))
}
else if(room!==target){
  if(st!=='fold')act(rooms[target]+'에서 계속',()=>move(target));
}
else if(handStages.includes(st)){
  msg=handHint(j);
  if(canUseRack(j)&&(nextWet(j)!=null||dryPieces(j)))act('건조대',()=>move(1))
}
else if(washerOverview){msg='작업할 세탁기나 건조기를 누르세요.'}
else if(workStage(st)){msg=workInstruction(j);if(st==='basket'&&free('wash',state.washers)==null)msg='사용 중인 세탁기가 비면 문을 열어 주세요.'}
else if(j.until){msg=(st==='wash'?'세탁 중':'건조 중')+' · '+Math.max(0,Math.ceil((j.until-Date.now())/1000))+'초'}

else if(st==='rackDone'||st==='dryerDone'){msg='마른 빨래를 한 장씩 바구니로 옮기기 · '+(j.collected?.length||0)+'/'+j.count}
else if(st==='done'){act('바구니 건네기 · '+won(j.pay),deliver,pickupInProgress())}
}
const guestsVisible=room===3&&!storySceneOpen();
const guest=guestsVisible&&state.waiting.find(o=>o.ticket===guestTicket);
renderGuests(guestsVisible);renderBaskets(guestsVisible);
if(guest){
  a.replaceChildren();sel.hidden=true;$('#num').textContent='손님 '+guest.ticket;
  $('#title').textContent=(guest.hand?'손빨래':'기계 세탁')+' · '+types[guest.t]+' '+guest.count+'장 · '+suppliesText(guest);
  msg=guest.tradeIndex==null?won(guest.count*(unitFees[guest.t]+(guest.hand?1000:0))):tradeOffers[guest.tradeIndex].name+' · 검수분 전달 후 위탁분 정산';
  const missing=lacking(guest);
  if(missing.length)msg=missing.join(' · ')+' 재고 없음';
  button('빨래 받기',()=>takeCustomer(guest.ticket),a,!!missing.length).className='go';
  button('다음 손님',()=>{
    const previous=queuePositions();
    state.waiting=state.waiting.filter(o=>o.ticket!==guest.ticket);
    // Reissue a declined special order when another spot opens that day.
    if(guest.tradeIndex!=null)state.trade.issuedOn=-1;
    if(guest.regular)state.salonDay=-1;
    queueCustomer({hand:state.washers===0||missing.length>0||(state.arrivals+1)%2===1});
    guestTicket=null;note='';animateQueue(previous);update()
  },a);
}else if(guestsVisible){
  if(!state.washers){
    const progress='첫 세탁기 '+won(Math.min(state.money,firstWasherDeposit))+' / '+won(firstWasherDeposit);
    if(state.money>=firstWasherDeposit){
      act('첫 세탁기 사기',openLedger);
      msg=progress+' · 계약금을 다 모았어요.'
    }else{
      msg=progress+(j?.stage==='done'?' · 갠 빨래를 손님에게 건네기':' · 손님 말풍선을 눌러 빨래 받기')
    }
    if(note)msg=note+' · '+msg
  }else if(state.waiting.length&&!note&&j?.stage!=='done')msg='주문을 받을 손님을 누르세요.'
}
$('#hint').textContent=guestsVisible&&!guest&&!state.washers?msg:note||msg;syncGuide(guest?null:j,msg);
const quiet=room!==3&&!a.children.length&&j;
$('.desk').classList.toggle('quiet',!!quiet);$('main').classList.toggle('immersive',!!quiet);
equipmentStatus();renderRoomNav()
}
function renderRoomNav(){
  document.querySelectorAll('nav button').forEach((button,i)=>{
    const shoeNames={0:'솔질 작업대',1:'신발 건조대',3:'신발 접수대'};
    const name=inShoeShop()?shoeNames[i]:rooms[i];
    button.hidden=!name;
    const badge=button.lastElementChild;
    const count=!inShoeShop()&&i<=2?state.jobs.reduce((total,j)=>total+readyInRoom(j,i),0):0;
    badge.hidden=!count;
    if(count)badge.textContent=count;
    if(name){
      const task=['꺼내기','걷기','접기'][i];
      const label=count?name+' · '+task+' '+count+'장':name;
      button.title=label;button.setAttribute('aria-label',label)
    }
    if(i===0){
      const icon=button.firstElementChild;
      const design=inShoeShop()?'brush':'washer';
      if(icon.dataset.design!==design){
        drawRoomIcon(icon,design==='brush'?brushIcon:roomIcons[0]);
        icon.dataset.design=design
      }
    }
    button.classList.toggle('on',i===room);
    button.setAttribute('aria-pressed',String(i===room))
  })
}
function basketColor(j){return ['#426e99','#ac6048','#657d42','#84618f','#b17a2f'][j.id%5]}
function basketStatus(j){
  if(dryPieces(j))return '걷기 '+dryPieces(j)+'장';
  if(j.stage==='done')return '전달';
  if(canFold(j))return '접기 '+foldablePieces(j)+'장';
  if(['rackDone','dryerDone'].includes(j.stage))return '걷기';
  if(['rack','dryer'].includes(j.stage))return '건조 중';
  if(j.stage==='wet')return '널기';
  if(['washed','unload'].includes(j.stage))return '꺼내기';
  if(['soak','basket'].includes(j.stage))return '세탁 전';
  return '세탁 중'
}
function renderBaskets(visible){
  const el=$('#basketShelf');el.hidden=!visible||!state.jobs.length;
  const signature=visible?state.jobs.map(j=>j.id+'-'+basketStatus(j)).join(','):'';
  if(el.dataset.signature===signature)return;el.dataset.signature=signature;el.replaceChildren();
  if(!visible)return;
  for(const j of state.jobs){
    const b=button('#'+j.id+' '+types[j.t]+' · '+basketStatus(j),()=>{
      selectWork(j)
    },el);b.style.borderLeft='7px solid '+basketColor(j)
  }
}
function renderGuests(visible){
  const panel=$('#guests');panel.hidden=!visible;
  const guests=visible?counterQueue():[];
  panel.classList.toggle('dense',counterCapacity()>3);
  panel.style.setProperty('--guest-width',guestSpacing()/4+'%');
  const signature=(inShoeShop()?'shoes:':'laundry:')+guests.map(o=>o.ticket).join(',');
  if(panel.dataset.tickets!==signature){
    panel.replaceChildren();
    guests.forEach((o,i)=>{
      const b=button('',()=>{guestTicket=guestTicket===o.ticket?null:o.ticket;note='';render()},panel);
      b.className='guest';b.style.left=guestSpot(i)/4+'%';
      const bubble=document.createElement('span');
      if(inShoeShop()){bubble.textContent=shoeTypes[o.type].name+' 1켤레';b.append(bubble);b.setAttribute('aria-label','손님 '+o.ticket+' 선택, '+bubble.textContent);return}
      bubble.textContent=(o.tradeIndex!=null?'검수 ':o.regular?'미용실 ':'')+types[o.t]+' '+o.count+'장';
      const method=document.createElement('small');
      method.textContent=o.hand?'손빨래':'기계 세탁';
      bubble.append(method);
      if(!o.hand){
        const detail=document.createElement('small');
        detail.className='products';
        detail.textContent=suppliesText(o);
        bubble.append(detail)
      }
      b.append(bubble);
      b.setAttribute('aria-label','손님 '+o.ticket+' 선택, '+bubble.textContent)
    });
    panel.dataset.tickets=signature
  }
  [...panel.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(guests[i].ticket===guestTicket)))
}
$('#machines').onclick=()=>{$('#machineList').showModal();equipmentStatus()};
$('#closeMachines').onclick=()=>$('#machineList').close();
$('#incoming').onclick=openCounter;
const roomIcons=[
  ['.######.','.##...#.','.######.','.#.##.#.','.#.#.##.','.#.##.#.','.######.','........'],
  ['........','.######.','.#.#..#.','.#.##.#.','.#.##.#.','.#....#.','##....##','........'],
  ['........','..####..','..#..#..','.######.','........','.######.','.#....#.','........'],
  ['........','...##...','..####..','..####..','.######.','...##...','.######.','........'],
  ['........','..#.....','....###.','#.......','########','.#....#.','..####..','........']
];
const brushIcon=['......##','.....##.','....##..','...##...','.###....','#####...','#####...','.#.#....'];
function drawRoomIcon(icon,pattern){
  const context=icon.getContext('2d');
  context.clearRect(0,0,8,8);context.fillStyle='#29453f';
  pattern.forEach((row,y)=>Array.from(row).forEach((pixel,x)=>{
    if(pixel==='#')context.fillRect(x,y,1,1)
  }))
}
rooms.forEach((name,i)=>{
  const control=button('',()=>openWorkroom(i),$('nav'));
  control.title=name;control.setAttribute('aria-label',name);
  const icon=document.createElement('canvas');icon.width=icon.height=8;
  icon.setAttribute('aria-hidden','true');
  drawRoomIcon(icon,roomIcons[i]);if(i===0)icon.dataset.design='washer';
  const badge=document.createElement('span');
  badge.className='room-ready';badge.hidden=true;badge.setAttribute('aria-hidden','true');
  control.append(icon,badge)
});$('#orders').onchange=e=>{if(inShoeShop()){selectShoeOrder(+e.target.value);return}const j=state.jobs.find(x=>x.id===+e.target.value);if(j)selectWork(j)};
const queueUpgrades={3:{capacity:5,price:50000},5:{capacity:7,price:150000}};
function ledger(){const l=$('#ledger');l.replaceChildren();function row(label,s,fn,off){const r=document.createElement('div');r.className='row';const t=document.createElement('span');t.textContent=label;r.append(t);if(s)button(s,fn,r,off);l.append(r)}
if(!state.washers){
  row('첫 중고 세탁기 · 모은 돈 '+won(state.money)+' / '+won(firstWasherDeposit)
    +' · 총 '+won(firstWasherPrice)+' (잔금은 매출의 25%)',
    '계약금 '+won(firstWasherDeposit)+' 내기',buyFirstWasher,state.money<firstWasherDeposit)
}
row('1호점 목표 · '+(state.washers?'세탁기 마련 ✓':'첫 세탁기 마련')+' / '+(state.salonDelivered?'미용실 단골 ✓':'미용실 재주문 전달'));
if(tradeReady()){
  const next=tradeOffers[state.trade.signed];
  if(next){
    const remaining=Math.max(0,next.need-state.trade.deliveries);
    const missingShop=next.needsSecondShop&&!state.shoes;
    const available=!remaining&&!missingShop;
    const requirement=[remaining?'검수 '+state.trade.deliveries+'/'+next.need+'건':'',missingShop?'2호점 개점':''].filter(Boolean).join(' · ');
    row(next.name+' · 위탁 '+next.units.toLocaleString('ko-KR')+'장 · 정산 순수익 '+won(tradeNet(next)),available?'납품 계약':requirement,()=>{
      if(!available||tradeOffers[state.trade.signed]!==next)return;
      state.trade.signed++;fillCounter();update();ledger()
    },!available)
  }
  if(state.trade.signed)row(tradeOffers[state.trade.signed-1].name+' · 영업일당 검수 주문 1건');
  if(state.trade.settled){
    const {index,date}=state.trade.settled,o=tradeOffers[index];
    row(date+' 위탁분 · 매출 '+won(o.units*o.sell)+' − 처리비 '+won(o.units*o.cost)+' = '+won(tradeNet(o)))
  }
}else if(state.salonDelivered&&state.washers)row('건조기 설치 후 사업장 납품 계약 가능');
if(!state.debt)row('가족의 빚 10억 상환 완료');
if(state.franchise)row('착착 세탁소 · 첫 가맹점 계약 완료');
else{
  const goal=state.debt?'빚 10억 전액 상환':!state.shoes?'2호점 개점':!state.shoes.delivered?'2호점 첫 주문 전달':'';
  row('프랜차이즈 · 첫 가맹점',goal||'가맹 계약서 쓰기',()=>{
    if(beginFranchise())$('dialog').close()
  },!!goal)
}
row(dateLabel()+' · 오늘 전달 '+state.todayDelivered+'건','영업 마감',()=>{
  if(!state.todayDelivered||state.visit)return;
  state.todayDelivered=0;closeDay();fillCounter();$('dialog').close();update()
},!state.todayDelivered||!!state.visit);
if(state.washerBalance)row('세탁기 잔금 '+won(state.washerBalance)+' · 주문 수입과 위탁 순수익의 25% 납부');
row('말일 수금 예정 '+won(Math.min(state.debt,30000+state.arrears)));row('완료 '+state.washed+'건 · 보유 '+won(state.money));row('남은 빚 '+won(state.debt),'상환',()=>{const v=Math.min(state.debt,state.money);state.money-=v;state.debt-=v;state.arrears=Math.min(state.debt,state.arrears);update();ledger()},!state.money||!state.debt);
for(const [k,name,max,base] of [['dryers','중고 건조기',4,250000],['washers','중고 드럼세탁기',4,firstWasherPrice],['bulkLoad','한 번에 넣기',1,18000]]){const n=state[k],cost=base;if(!state.washers)continue;row(name+' '+n+'/'+max,n===max?'구매 완료':won(cost),()=>{if(state.money<cost||state[k]>=max)return;state.money-=cost;state[k]++;update();ledger()},n===max||state.money<cost)}
const expansion=queueUpgrades[state.guestCapacity];
if(expansion){
  const {capacity,price}=expansion;
  row('대기 손님 '+state.guestCapacity+'명 → '+capacity+'명',won(price),()=>{
    if(state.money<price||queueUpgrades[state.guestCapacity]!==expansion)return;
    const previous=queuePositions();
    state.money-=price;state.guestCapacity=capacity;
    fillCounter();animateQueue(previous);update();ledger()
  },state.money<price)
}else row('대기 손님 '+state.guestCapacity+'명');
if(!state.shoes){
  row('2호점 신발 세탁 · 보증금과 작업대',won(shoeShopPrice),()=>{
    if(!openShoeShop())return;
    $('dialog').close()
  },state.money<shoeShopPrice)
}else row('2호점 신발 세탁 · '+state.shoes.delivered+'켤레 전달','매장 이동',()=>{
  $('dialog').close();switchStore(inShoeShop()?1:2)
});
const rackPrice=25000;
row('건조대 '+state.racks+'개 · 한 대에 '+pegCenters.length+'장',won(rackPrice),()=>{
  if(state.money<rackPrice)return;
  state.money-=rackPrice;state.racks++;update();ledger()
},state.money<rackPrice);
row('빨랫비누 · 일반 세제 · 물','무제한',()=>{},true);
for(const [k,name,price] of [['plain','기본 유연제',6000],['lav','라벤더 유연제',8500],['wool','울세제',7000],['unscented','무향 세제',7500]]){
  row(name+' · 여유 '+state.stock[k]+'회분','30회분 '+won(price),()=>{
    if(state.money<price)return;state.money-=price;state.stock[k]+=30;
    if(k!=='plain')state[k]=1;update();ledger()
  },state.money<price)
}
const other=key===newKey?originalKey:newKey;
try{if(localStorage.getItem(other)||key===originalKey)row('저장된 가게',key===newKey?'이전 가게 열기':'폐상가 가게 열기',()=>{save();localStorage.setItem('laundry-selected-slot',other);location.reload()},false)}catch{}
}
function openLedger(){ledger();$('dialog').showModal()}
$('#shop').onclick=openLedger;$('.close').onclick=()=>$('dialog').close();setInterval(tick,400);
