const shoeShopPrice=150000;
const shoeTypes=[
  {name:'운동화',pay:6000,rub:85,color:'#789ba4',trim:'#e1d5bc'},
  {name:'캔버스화',pay:7000,rub:100,color:'#ad7568',trim:'#efe1ba'},
  {name:'등산화',pay:10000,rub:125,color:'#9b8055',trim:'#5f6d53'}
];
let storeNumber=1;
const inShoeShop=()=>storeNumber===2;
const shoeOrder=()=>state.shoes.orders.find(order=>order.id===state.shoes.selected);
const counterQueue=()=>inShoeShop()?state.shoes.waiting:state.waiting;
const counterCapacity=()=>inShoeShop()?3:state.guestCapacity;
const shoeRoomNames={0:'솔질 작업대',1:'신발 건조대',3:'신발 접수대'};
function renderStoreSwitch(){
  const control=$('#storeSwitch');
  control.disabled=!state.shoes;
  control.textContent=inShoeShop()?'2호점':'1호점';
  const label=state.shoes?(inShoeShop()?'1호점 세탁소로 이동':'2호점 신발 세탁으로 이동'):'1호점';
  control.setAttribute('aria-label',label);control.title=label
}
$('#storeSwitch').onclick=()=>switchStore(inShoeShop()?1:2);
function switchStore(number){
  if(!state.shoes||storySceneOpen())return;
  storeNumber=number;pickup=null;queueMotion=null;
  if(inShoeShop())moveShoe(3);else move(3)
}
function openShoeShop(){
  if(state.shoes||state.money<shoeShopPrice||storySceneOpen())return false;
  state.money-=shoeShopPrice;
  state.shoes={arrivals:0,waiting:[],orders:[],selected:0,delivered:0};
  fillShoeQueue();switchStore(2);return true
}
function fillShoeQueue(){
  const shop=state.shoes;
  while(shop.waiting.length<3){
    const ticket=++shop.arrivals;
    shop.waiting.push({ticket,type:(ticket-1)%shoeTypes.length})
  }
}
function takeShoeOrder(ticket){
  if(!inShoeShop()||room!==3||guestTicket!==ticket)return;
  const shop=state.shoes,index=shop.waiting.findIndex(offer=>offer.ticket===ticket);
  if(index<0)return;
  const positions=queuePositions(),[offer]=shop.waiting.splice(index,1);
  shop.guideOrder??=ticket;
  shop.orders.push({
    id:ticket,type:offer.type,customerTicket:ticket,
    pieces:[{stage:'dirty',rub:0},{stage:'dirty',rub:0}]
  });
  shop.selected=ticket;guestTicket=null;fillShoeQueue();animateQueue(positions);
  note='신발 주문 '+ticket+'번을 받았어요.';update()
}
const shoeReady=order=>order?.pieces.every(piece=>piece.stage==='boxed');
const shoeAtBench=order=>order?.pieces.some(piece=>piece.stage==='dirty'||piece.stage==='soapy');
const shoeAtRack=order=>order?.pieces.some(piece=>['wet','drying','dry'].includes(piece.stage));
function moveShoe(r){
  if(!(r in shoeRoomNames))return;
  room=r;gesture=null;guestTicket=null;note='';
  const match=r===0?shoeAtBench:r===1?shoeAtRack:shoeReady;
  if(!match(shoeOrder())){
    const next=state.shoes.orders.find(match);
    if(next)state.shoes.selected=next.id
  }
  update()
}
function selectShoeOrder(id){
  if(!state.shoes.orders.some(order=>order.id===id))return;
  state.shoes.selected=id;gesture=null;guestTicket=null;note='';update()
}
function deliverShoeOrder(){
  const shop=state.shoes,order=shoeOrder();
  if(!inShoeShop()||room!==3||!shoeReady(order)||pickupInProgress())return;
  beginPickup(order);
  const fee=shoeTypes[order.type].pay;
  state.money+=fee;state.todayDelivered++;shop.delivered++;
  shop.orders=shop.orders.filter(other=>other!==order);
  shop.selected=(shop.orders.find(shoeReady)||shop.orders[0])?.id||0;
  note=won(fee)+' 받았어요.';update()
}
function tickShoes(){
  let changed=false;
  for(const order of state.shoes?.orders||[]){
    for(const piece of order.pieces){
      if(piece.stage==='drying'&&Date.now()>=piece.until){
        piece.stage='dry';delete piece.until;changed=true
      }
    }
  }
  return changed
}
function shoeStatus(order){
  if(shoeReady(order))return '전달';
  if(order.pieces.some(piece=>piece.stage==='dry'))return '걷기';
  if(order.pieces.some(piece=>piece.stage==='wet'))return '널기';
  if(shoeAtBench(order))return '솔질·헹굼';
  return '건조 중'
}
function renderShoes(){
  const order=shoeOrder(),actions=$('#actions'),select=$('#orders'),shop=state.shoes;
  actions.replaceChildren();
  $('#tag').textContent=shoeRoomNames[room];$('#calendar').textContent=dateLabel();
  $('#incoming').hidden=storyOpen;$('#incoming').textContent='대기 손님 '+shop.waiting.length;
  $('#rackPicker').hidden=true;$('#machines').hidden=true;
  const labels=shop.orders.map(o=>'#'+o.id+' '+shoeTypes[o.type].name+' · '+shoeStatus(o));
  const signature='shoes:'+labels.join('|');
  if(select.dataset.signature!==signature){
    select.dataset.signature=signature;
    select.replaceChildren(...labels.map((label,i)=>new Option(label,shop.orders[i].id)))
  }
  select.hidden=shop.orders.length<2;select.value=shop.selected;
  const atCounter=room===3&&!storySceneOpen();
  const offer=atCounter&&shop.waiting.find(o=>o.ticket===guestTicket);
  renderGuests(atCounter);renderShoeBaskets(atCounter);
  $('#num').textContent=offer?'손님 '+offer.ticket:order?'주문 '+order.id:'접수대';
  $('#title').textContent=offer?shoeTypes[offer.type].name+' 1켤레 · '+won(shoeTypes[offer.type].pay):
    order?shoeTypes[order.type].name+' 1켤레':'신발 세탁';
  let hint='';
  const act=(label,fn,disabled)=>{button(label,fn,actions,disabled).className='go'};
  if(offer)act('신발 받기',()=>takeShoeOrder(offer.ticket));
  else if(room===3){
    if(shoeReady(order))act('신발 건네기 · '+won(shoeTypes[order.type].pay),deliverShoeOrder,pickupInProgress());
    else if(shoeAtBench(order))act('솔질 작업대',()=>moveShoe(0));
    else if(shoeAtRack(order))act('신발 건조대',()=>moveShoe(1));
    else hint='주문을 받을 손님을 누르세요.'
  }else if(room===0){
    if(order?.pieces.some(piece=>piece.stage==='soapy'))hint='솔질한 신발을 오른쪽 물통으로 끌어 헹구기';
    else if(shoeAtBench(order))hint='신발 위를 솔로 문지르듯 드래그하기';
    if(shoeAtRack(order))act('신발 건조대',()=>moveShoe(1))
  }else{
    hint='젖은 신발은 빈 칸으로 · 마른 신발은 상자로';
    if(shoeAtBench(order))act('솔질 계속',()=>moveShoe(0))
  }
  if(room!==3&&shoeReady(order))act('접수대로',()=>moveShoe(3));
  $('#hint').textContent=note||hint;
  const quiet=room!==3&&!actions.children.length;
  $('.desk').classList.toggle('quiet',quiet);$('main').classList.toggle('immersive',quiet);
  $('main').classList.remove('guided');
  renderRoomNav();storyUI()
}
function renderShoeBaskets(visible){
  const shelf=$('#basketShelf'),orders=state.shoes.orders;
  shelf.hidden=!visible||!orders.length;
  const signature=visible?'shoes:'+orders.map(order=>order.id+'-'+shoeStatus(order)).join(','):'';
  if(shelf.dataset.signature===signature)return;
  shelf.dataset.signature=signature;shelf.replaceChildren();
  if(visible)for(const order of orders){
    const label='#'+order.id+' '+shoeTypes[order.type].name+' · '+shoeStatus(order);
    button(label,()=>selectShoeOrder(order.id),shelf)
  }
}

const shoeBench=[{x:36,y:62,w:96,h:48},{x:156,y:62,w:96,h:48}];
const rinseBasin={x:273,y:59,w:112,h:54};
const wetTray={x:26,y:104,w:124,h:37};
const shoeBox={x:255,y:104,w:117,h:38};
const dryingSlots=[52,111,170,229,288,347].map(x=>({x:x-27,y:53,w:54,h:42}));
function shoeRackItems(){
  const slots=Array(dryingSlots.length).fill(null);
  for(const order of state.shoes.orders)for(const piece of order.pieces){
    if(piece.stage==='drying'||piece.stage==='dry')slots[piece.slot]={order,piece}
  }
  return slots
}
function startShoeGesture(p,pointer){
  if(room===3)return;
  let order=shoeOrder(),piece,kind;
  if(room===0){
    const index=shoeBench.findIndex(bounds=>inside(p,bounds));
    piece=order?.pieces[index];
    if(piece?.stage==='dirty')kind='brush';
    if(piece?.stage==='soapy')kind='rinse'
  }else{
    const slot=dryingSlots.findIndex(bounds=>inside(p,bounds));
    const target=shoeRackItems()[slot];
    if(target?.piece.stage==='dry'){
      order=target.order;piece=target.piece;kind='box';
      if(order!==shoeOrder()){state.shoes.selected=order.id;note='';update()}
    }else if(inside(p,wetTray)){
      piece=order?.pieces.find(piece=>piece.stage==='wet');
      if(piece)kind='hang'
    }
  }
  if(kind)gesture={pointer,room,order,piece,kind,current:p}
}
function rubShoe(track,p){
  if(track.kind!=='brush'||track.piece.stage!=='dirty')return;
  const bounds=shoeBench[track.order.pieces.indexOf(track.piece)];
  if(!inside(p,bounds)||!inside(track.current,bounds))return;
  const piece=track.piece,type=shoeTypes[track.order.type];
  piece.rub+=Math.min(22,Math.hypot(p.x-track.current.x,p.y-track.current.y));
  if(piece.rub>=type.rub){piece.stage='soapy';track.kind='finished';note='';update()}
}
function finishShoeGesture(track,p){
  if(storyOpen||state.visit||track.room!==room||track.order!==shoeOrder())return;
  const {kind,piece}=track;
  if(kind==='brush'){save();return}
  if(kind==='rinse'&&inside(p,rinseBasin))piece.stage='wet';
  else if(kind==='box'&&inside(p,shoeBox)){piece.stage='boxed';delete piece.slot}
  else if(kind==='hang'){
    const slot=dryingSlots.findIndex(bounds=>inside(p,bounds));
    if(slot<0)return;
    if(shoeRackItems()[slot]){note='이미 신발이 놓여 있어요.';renderShoes();return}
    piece.stage='drying';piece.slot=slot;
    piece.until=Date.now()+(track.order.id===state.shoes.guideOrder?2500:42000)
  }else return;
  note='';update()
}

function drawShoe(type,x,y,scale,soapy,clean){
  const {color,trim}=shoeTypes[type];
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
  const tall=type===2?0:9;
  rect(0,29,89,19,ink);rect(4,23,15,17,color);rect(9,13,21,21,color);
  rect(19,tall,44,32,ink);rect(23,tall+3,36,29,color);
  rect(26,tall+3,13,6,trim);rect(42,13,28,24,color);
  rect(52,19,27,20,color);rect(62,25,20,14,trim);rect(76,29,10,10,trim);
  rect(3,39,83,6,trim);rect(4,45,81,3,ink);
  for(let i=0;i<3;i++)rect(42+i*6,17+i*4,12,2,paper);
  if(type===2)for(let i=7;i<81;i+=10)rect(i,47,5,3,ink);
  const dirt=[[9,28,12,6],[30,26,14,7],[54,31,11,6],[72,35,9,4],[22,39,13,4]];
  dirt.forEach(([x,y,w,h],i)=>{if(clean<1-i*.18)rect(x,y,w,h,'#79553c')});
  if(soapy)for(const [x,y,w] of [[8,26,8],[28,13,6],[51,26,7],[74,30,9]])box(x,y,w,w,'#e3f0d9');
  g.restore()
}
function drawBrush(x,y){
  box(x-11,y-4,24,7,'#b77d54');
  for(let i=-9;i<=10;i+=3)rect(x+i,y+3,2,4,'#f1d8a2')
}
function drawShoeBench(){
  windowArt(15,19,82,39);shelf(306,44);counter(13,99,373);
  box(22,54,231,52,'#c6aa86');
  box(275,65,108,47,'#7f9c9c');ellipse(273,58,112,31,ink);
  ellipse(277,61,104,24,'#86bdc0');rect(292,69,24,2,'#c8e1d5');
  label('헹굼',310,102,ink,9);
  const order=shoeOrder();
  order?.pieces.forEach((piece,i)=>{
    if(!['dirty','soapy'].includes(piece.stage))return;
    const bounds=shoeBench[i],dragging=gesture?.piece===piece&&gesture.kind==='rinse';
    const clean=piece.stage==='soapy'?1:piece.rub/shoeTypes[order.type].rub;
    if(!dragging)drawShoe(order.type,bounds.x,bounds.y,1,piece.stage==='soapy',clean);
    label(i===0?'왼쪽':'오른쪽',bounds.x+13,bounds.y-5,ink,8);
    if(piece.stage==='dirty'){rect(bounds.x,119,64,4,ink);rect(bounds.x+1,120,Math.round(clean*62),2,'#f2bc66')}
  });
  if(gesture?.kind==='brush')drawBrush(gesture.current.x,gesture.current.y);
  else drawBrush(254,112)
}
function drawShoeRack(now){
  windowArt(22,18,355,41);box(20,52,359,48,'#c5b694');
  box(wetTray.x,wetTray.y+8,wetTray.w,22,'#96b5ae');
  box(shoeBox.x,shoeBox.y+7,shoeBox.w,23,'#c69262');
  label('젖은 신발',30,142,ink,8);label('포장 상자',260,142,ink,8);
  const order=shoeOrder(),items=shoeRackItems();
  dryingSlots.forEach((bounds,i)=>{
    box(bounds.x,bounds.y,bounds.w,bounds.h,'#a59b85');
    const entry=items[i];if(!entry)return;
    const {piece,order}=entry;
    label('#'+order.id,bounds.x+4,bounds.y+10,ink,7);
    if(gesture?.piece!==piece)drawShoe(order.type,bounds.x+6,bounds.y+12,0.47,false,1);
    if(piece.stage==='dry')label('✓',bounds.x+37,bounds.y+11,'#234c44',9);
    else label(Math.max(0,Math.ceil((piece.until-now)/1000))+'초',bounds.x+30,bounds.y+10,ink,7)
  });
  order?.pieces.forEach((piece,i)=>{
    if(gesture?.piece===piece)return;
    if(piece.stage==='wet')drawShoe(order.type,wetTray.x+9+i*47,wetTray.y+7,0.52,false,1);
    if(piece.stage==='boxed')drawShoe(order.type,shoeBox.x+10+i*47,shoeBox.y+6,0.46,false,1)
  })
}
function drawShoeShop(now){
  if(room===3){drawCounter(now);return}
  if(room===0)drawShoeBench();else drawShoeRack(now);
  if(gesture&&['rinse','hang','box'].includes(gesture.kind)){
    drawShoe(gesture.order.type,gesture.current.x-23,gesture.current.y-12,0.52,gesture.kind==='rinse',1)
  }
}
