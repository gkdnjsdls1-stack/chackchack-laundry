const canvas=$('canvas'),g=canvas.getContext('2d'),ink='#394c45',paper='#ffefcc',teal='#558b7e',rust='#be7157';
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function inDropZone(p,r,padding=6){
  return p.x>=r.x-padding&&p.y>=r.y-padding&&p.x<=r.x+r.w+padding&&p.y<=r.y+r.h+padding
}
function showDropHint(message){note=message;render()}
function drawDropZone(r,p,padding=6){
  const color=inDropZone(p,r,padding)?'#f9d676':'#fff2bb';
  rect(r.x,r.y,r.w,r.h,'#fff1a622');
  rect(r.x,r.y,r.w,2,color);rect(r.x,r.y+r.h-2,r.w,2,color);
  rect(r.x,r.y,2,r.h,color);rect(r.x+r.w-2,r.y,2,r.h,color)
}
function box(x,y,w,h,c){rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,c)}
function label(t,x,y,c=ink,size=6){g.fillStyle=c;g.font='bold '+size+'px monospace';g.fillText(t,x,y)}
function ellipse(x,y,w,h,c){for(let i=0;i<h;i++){const n=Math.round(w*(1-Math.sqrt(1-((i+.5-h/2)/(h/2))**2))/2);rect(x+n,y+i,w-n*2,1,c)}}
function windowArt(x,y,w,h){box(x-2,y-2,w+4,h+5,'#d3ab7b');rect(x,y,w,h,'#a5d4d5');for(let i=0;i<w;i+=11){let bh=6+((i*17)%17);rect(x+i,y+h-bh,10,bh,'#88afb0');for(let k=0;k<bh-3;k+=5)rect(x+i+2,y+h-bh+k+2,2,2,'#c4d8c8')}for(let i=10;i<w;i+=24){rect(x+i,y,2,h,'#f2e5c4');rect(x+i+2,y,1,h,ink)}rect(x,y+h/2,w,2,paper);rect(x-4,y+h,w+8,3,'#92765d')}
function plant(x,y){for(const [dx,dy] of [[-5,-6],[0,-10],[4,-10],[7,-6],[-7,-10]]){rect(x+dx,y+dy,4,6,'#48705a');rect(x+dx,y+dy,2,2,'#9ca970');rect(x+Math.round(dx/2),y-6,2,7,teal)}box(x-5,y,12,9,rust);rect(x-6,y,14,2,'#dea17a')}
function bottle(x,y,c){rect(x+2,y,4,2,ink);box(x,y+2,8,12,c);rect(x+1,y+7,6,3,paper)}
function shelf(x,y){rect(x,y,49,4,'#906c53');rect(x+3,y+4,3,3,ink);rect(x+43,y+4,3,3,ink);[teal,'#b7bf82','#df9374','#abb6bf'].forEach((c,i)=>bottle(x+3+i*11,y-14,c))}
function floor(){rect(0,0,400,150,'#f2dfb6');for(let y=0;y<96;y+=10){rect(0,y,400,1,'#e4d2ae');for(let x=(y%20?5:18);x<400;x+=27)rect(x,y,1,10,'#e4d2ae')}rect(0,88,400,9,'#8fa998');rect(0,96,400,2,ink);rect(0,98,400,52,'#c8b698');for(let y=99;y<150;y+=10){for(let x=-12+(y%20?0:12);x<400;x+=24)rect(x,y,23,9,((x+y)%3)?'#e0d0b1':'#d7c6a6')}for(let i=0;i<400;i+=12){rect(i,0,12,5,i%24?teal:'#e2b57e');rect(i+1,5,10,2,i%24?'#44776b':'#c59365')}}
function person(x,y){rect(x+3,y,11,2,ink);rect(x+1,y+2,15,6,'#604f44');rect(x,y+6,4,9,'#604f44');rect(x+4,y+5,11,11,'#edbc91');rect(x+11,y+8,2,2,ink);rect(x+13,y+12,3,1,'#a36556');rect(x+6,y+16,7,3,'#d19b75');box(x,y+18,19,14,paper);rect(x+4,y+18,3,13,teal);rect(x+13,y+18,3,12,teal);rect(x+4,y+23,12,9,teal);rect(x+7,y+24,4,2,paper)}
function counter(x,y,w){box(x,y,w,22,'#ca946c');rect(x+2,y+3,w-4,2,'#e3b78b');for(let i=5;i<w;i+=12)rect(x+i,y+6,1,14,'#b78360');box(x-2,y-2,w+4,5,'#f8ddb4')}
function basket(x,y,filled=true){if(filled){rect(x+5,y-4,17,5,'#a9bec0');rect(x+10,y-6,10,4,paper)}box(x,y,29,13,'#d29a67');for(let i=3;i<27;i+=5){rect(x+i,y+4,3,2,'#916849');rect(x+i,y+8,3,2,'#916849')}rect(x-1,y,31,3,'#f0c088')}
function machine(x,y,i,dry,time){const st=state.jobs.find(j=>j.slot===i&&(dry?['dryer','dryerDone']:['load','close','drawer','soap','scent','start','wash','washed','unload']).includes(j.stage));const busy=!!st?.until;
rect(x+3,y+38,41,3,'#9b9984');box(x,y,44,39,dry?'#d3a785':'#b1c3b5');rect(x+2,y+2,40,32,dry?'#efc69d':'#e3e6cf');rect(x+2,y+34,40,3,dry?'#d0a07e':'#a2b5a7');box(x+3,y+3,11,4,'#b6bca5');box(x+29,y+3,10,4,ink);rect(x+31,y+4,4,1,busy?'#f7c56e':'#a2d0a4');ellipse(x+10,y+9,25,24,ink);ellipse(x+12,y+11,21,20,'#859b8e');ellipse(x+14,y+13,17,16,'#476769');ellipse(x+15,y+14,14,12,'#617f7c');rect(x+16,y+16,3,4,'#a6c3b1');if(st){rect(x+17+(busy?Math.round(Math.sin(time/300)*2):0),y+21,10,4,'#d99579');rect(x+20,y+24,7,2,paper)}rect(x+32,y+18,3,7,ink);label(String(i+1),x+4,y+34);hits.push({x,y,w:44,h:39,fn:()=>{if(st){state.selected=st.id;washerOverview=false;note='';update()}else if(!dry&&job()?.stage==='basket'){job().slot=i;washerOverview=false;change('load')}else if(dry&&canStartDryer(job()))timed('dryer',i)}})}
function roomWash(t){windowArt(12,23,82,39);box(113,16,78,20,teal);label('LAUNDRY',121,30,paper,13);shelf(129,61);person(35,68);counter(7,94,86);basket(64,86);plant(110,103);if(state.washers<3)windowArt(304,22,74,37);for(let i=0;i<4;i++){const x=192+50*i;if(i<state.washers)machine(x,72,i,false,t);if(i<state.dryers)machine(x,32,i,true,t)}rect(155,120,126,11,'#8da699');rect(155,121,126,1,'#bbc5a8');rect(155,128,126,1,'#bbc5a8')}
function cloth(x,y,w,h,type,c){if(type===1||type===3){rect(x,y+2,w,Math.round(h*.32),c);x+=Math.round(w*.18);w=Math.round(w*.64)}rect(x,y,w,h,c);if(type===2)rect(x+Math.floor(w/2)-1,y+h*.46,3,Math.ceil(h*.54),'#a98f70');rect(x+2,y+2,w-4,1,'#ffffff70');rect(x+2,y+h-3,w-4,1,'#00000025')}
const rackBasket={x:26,y:85,w:85,h:48};
const pegCenters=[56,112,168,224,280,336];
function rackSlots(page=rackPage){
  const slots=Array(pegCenters.length).fill(null);
  const first=page*pegCenters.length;
  for(const j of state.jobs){
    if(!canUseRack(j))continue;
    (j.pegs||[]).forEach((slot,piece)=>{
      if(!j.collected?.includes(piece)&&slot>=first&&slot<first+slots.length)slots[slot-first]={j,piece}
    })
  }
  return slots
}
function renderRackPicker(){
  const picker=$('#rackPicker');
  picker.hidden=room!==1||state.racks<2||storyOpen||!!state.visit;
  if(picker.hidden)return;
  const pages=Array.from({length:state.racks},(_,page)=>{
    const slots=rackSlots(page),used=slots.filter(Boolean).length;
    const ready=slots.filter(entry=>entry&&pieceDry(entry.j,entry.piece)).length;
    return '건조대 '+(page+1)+' · '+used+'/'+slots.length+(ready?' · 걷기 '+ready:'')
  });
  const signature=pages.join('|');
  if(picker.dataset.signature!==signature){
    picker.dataset.signature=signature;
    picker.replaceChildren(...pages.map((label,page)=>new Option(label,page)))
  }
  picker.value=rackPage
}
$('#rackPicker').onchange=e=>{rackPage=+e.target.value;gesture=null;note='';render()};
function pieceDry(j,piece){return (j.readyAt?.[piece]||j.until||0)<=Date.now()}
// Resolve overlapping pegs from saves made with private racks. Only overflow goes back in the basket.
function migrateRack(){
  if(state.sharedRack)return;
  const used=new Set();
  for(const j of state.jobs){
    if(!['wet','rack','rackDone'].includes(j.stage))continue;
    j.pegs??=j.stage==='wet'?[]:Array.from({length:j.count},(_,i)=>i);
    j.readyAt=[];
    j.pegs=j.pegs.map((old,i)=>{
      if(j.collected?.includes(i))return -1;
      const slot=used.has(old)?pegCenters.findIndex((_,n)=>!used.has(n)):old;
      if(slot<0)return -1;
      used.add(slot);j.readyAt[i]=j.until|| (j.stage==='rackDone'?1:Date.now()+60000);return slot
    });
    if(j.pegs.some((slot,i)=>slot<0&&!j.collected?.includes(i))){j.stage='wet';j.until=0}
  }
  state.sharedRack=true;save()
}
function washedCount(j){return handStages.includes(j.stage)?j.handDone||0:j.count}
function nextWet(j){
  for(let i=0;i<washedCount(j);i++){
    if(!(j.pegs?.[i]>=0)&&!j.collected?.includes(i))return i
  }
}
const rackHangZone={x:25,y:34,w:346,h:46};
function hangOne(j,p){
  if(!canUseRack(j))return;
  if(!inDropZone(p,rackHangZone)){showDropHint('빨랫줄의 빈 집게 가까이 놓아 주세요.');return}
  const slot=pegCenters.reduce((best,x,i)=>Math.abs(x-p.x)<Math.abs(pegCenters[best]-p.x)?i:best,0);
  if(rackSlots()[slot]){note='이미 빨래가 걸려 있어요.';render();return}
  const i=nextWet(j);if(i==null)return;
  j.pegs??=[];j.readyAt??=[];j.pegs[i]=rackPage*pegCenters.length+slot;
  const guided=j.id===state.guideJob||(j.hand&&!state.washers);
  j.readyAt[i]=Date.now()+(guided?1500:60000);
  if(j.stage==='wet'&&nextWet(j)==null){j.stage='rack';j.until=Math.max(...j.readyAt.filter(Boolean))}
  note='';update()
}
function rackHit(p){
  if(room!==1)return null;
  return rackSlots().find((entry,i)=>entry&&inside(p,{x:pegCenters[i]-19,y:49,w:39,h:35}))
}
function rack(){
  windowArt(24,17,351,46);
  for(const x of [19,378])box(x,50,4,62,'#a88365');
  rect(20,54,360,2,ink);
  const j=job();rackSlots().forEach((entry,i)=>{
    const x=pegCenters[i];if(entry){
      const {j:owner,piece}=entry;
      if(!(gesture?.jobId===owner.id&&gesture?.item?.piece===piece))cloth(x-16,55,34,26,owner.t,garmentColors[piece%4]);
      label('#'+owner.id,x-9,47,ink,7);
      rect(x-2,52,5,7,basketColor(owner));
      if(pieceDry(owner,piece))label('✓',x+5,53,ink,7)
    }else rect(x-2,52,4,6,'#9a7553')
  });
  basket(50,113,false);plant(352,105);
  if(gesture?.item?.kind==='hang')drawDropZone(rackHangZone,gesture.current);
  if(gesture?.item?.kind==='collect')drawDropZone(rackBasket,gesture.current);
  if(!j||!canUseRack(j)&&!canFold(j))return;
  rect(51,115,6,5,basketColor(j));drawCollection(j,50,108);
  if(!canUseRack(j))return;
  const first=nextWet(j),washed=washedCount(j);
  for(let i=washed-1;i>=0;i--){
    if(j.collected?.includes(i)||j.pegs?.[i]>=0||(i===first&&gesture?.item?.kind==='hang'))continue;
    garment(j,i,49+i%2*3,103-(washed-1-i)*4)
  }
  if(gesture?.item?.kind==='hang')garment(j,first,gesture.current.x-14,gesture.current.y-6)
}
function drawCollection(j,x,y){
  (j.collected||[]).slice(j.piece||0).forEach((piece,i)=>garment(j,piece,x+i%2*2,y-i*3));
  if(gesture?.item?.kind==='collect')garment(j,gesture.item.piece,gesture.current.x-14,gesture.current.y-7)
}
function dryerEmptying(){
  const j=job();windowArt(12,18,90,45);box(137,17,137,112,'#d1a785');box(142,22,127,99,'#edc59e');
  label('DRY '+(j.slot+1),150,36,ink,8);glass(157,42,85,74);ellipse(164,48,72,63,'#465858');glass(121,46,33,66);
  for(let i=j.count-1;i>=0;i--)if(!j.collected?.includes(i)&&gesture?.item?.piece!==i)garment(j,i,182+i%2*4,77+i*4);
  basket(50,113,false);
  if(gesture?.item?.kind==='collect')drawDropZone(rackBasket,gesture.current);
  drawCollection(j,50,108)
}
function collectSource(j,p){
  if(room===0&&!washerOverview&&j?.stage==='dryerDone'&&inside(p,bounds.door)){
    for(let i=0;i<j.count;i++)if(!j.collected?.includes(i))return {kind:'collect',piece:i}
  }
  const entry=rackHit(p);
  if(entry&&entry.j===j&&pieceDry(j,entry.piece))return {kind:'collect',piece:entry.piece};
  return null
}
function collectPiece(j,piece){
  j.collected??=[];if(j.collected.includes(piece))return;
  j.collected.push(piece);
  if(j.collected.length===j.count){
    j.until=0;
    j.slot=-1;
    j.stage='fold'
  }
  note='';update()
}
function table(){
  windowArt(12,16,75,38);shelf(323,42);counter(16,68,367);box(24,35,351,83,'#d8b58b');
  const j=job();if(!j||!j.piece&&!canFold(j))return;
  for(let i=0;i<j.piece;i++){
    const img=foldedSheet({...j,piece:j.collected?.[i]??i,fold:dirs[j.t].length});
    let x=293,y=95-img.height-i*4;
    if(foldFlight?.id===j.id&&foldFlight.piece===i){
      const blend=Math.min(1,(Date.now()-foldFlight.time)/180);
      x=foldFlight.x+(x-foldFlight.x)*blend;y=foldFlight.y+(y-foldFlight.y)*blend
    }
    g.drawImage(img,Math.round(x),Math.round(y))
  }
  if(canFold(j))drawFold(j)
}
const guestSpacing=()=>350/counterCapacity();
const guestSpot=index=>15+(index+0.5)*guestSpacing();
const pickupSpot=index=>index===counterCapacity()-1?440:guestSpot(index+1);
const guestCoats=['#947580','#728e9c','#8a9463','#bc835e'];
const farewellLines=['감사합니다!','깨끗하게 잘 됐네요.','다음에도 올게요!','잘 가져갈게요.'];
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let pickup=null,queueMotion=null;
const progress=(elapsed,duration)=>Math.max(0,Math.min(1,elapsed/duration));
function interpolate(from,to,fraction){
  const eased=fraction*fraction*(3-2*fraction);
  return from+(to-from)*eased
}
function pickupInProgress(){return pickup!==null}
function beginPickup(job){
  const ticket=job.customerTicket??job.id;
  pickup={ticket,type:job.type,line:farewellLines[ticket%farewellLines.length],started:Date.now()};
  queueMotion=null
}
function queuePositions(){
  const now=Date.now();
  return new Map(counterQueue().map((order,i)=>[order.ticket,waitingPosition(order,i,now)]))
}
function animateQueue(positions){
  const now=Date.now();
  let entrants=0;
  for(const order of counterQueue()){
    if(!positions.has(order.ticket))positions.set(order.ticket,430+45*entrants++)
  }
  queueMotion={started:now,positions}
}
function waitingPosition(order,index,now){
  if(pickup){
    const elapsed=now-pickup.started;
    if(reducedMotion.matches)return elapsed<1500?pickupSpot(index):guestSpot(index);
    if(elapsed<180)return interpolate(guestSpot(index),pickupSpot(index),progress(elapsed,180));
    return interpolate(pickupSpot(index),guestSpot(index),progress(elapsed-1500,480))
  }
  if(queueMotion&&!reducedMotion.matches){
    const start=queueMotion.positions.get(order.ticket)??430;
    return interpolate(start,guestSpot(index),progress(now-queueMotion.started,460))
  }
  return guestSpot(index)
}
function drawGuest(ticket,center,walking,carrying,time){
  if(center<-12||center>412)return;
  const x=Math.round(center)-9,y=91-(walking?Math.round(Math.abs(Math.sin(time/85))*2):0);
  person(x,y);
  const coat=guestCoats[ticket%guestCoats.length];
  rect(x+4,y+23,12,9,coat);
  const stride=walking?Math.round(Math.sin(time/68)*2):0;
  rect(x+4+stride,y+32,4,3,ink);rect(x+11-stride,y+32,4,3,ink);
  if(inShoeShop()){
    const type=carrying?pickup.type:counterQueue().find(o=>o.ticket===ticket)?.type;
    drawShoe(type??0,x+15,y+22,0.28,false,1);
  }else if(carrying){cloth(x+14,y+24,15,5,0,'#a9bec0');cloth(x+14,y+20,14,5,0,paper)}
  else basket(x+12,y+27)
}
function drawCounter(now){
  windowArt(22,21,97,49);shelf(303,47);person(183,51);counter(101,80,193);
  if(inShoeShop())drawShoe(0,125,64,0.34,false,1);else basket(132,69);
  box(241,67,19,12,teal);label('PAY',245,75,paper);plant(332,99);
  const panel=$('#guests');
  counterQueue().forEach((order,i)=>{
    const x=waitingPosition(order,i,now);
    const moving=Math.abs(waitingPosition(order,i,now-16)-x)>0.15;
    drawGuest(order.ticket,x,moving,false,now);
    const control=panel.children[i];
    if(control){
      control.style.left=x/4+'%';
      control.hidden=x>382
    }
  });
  if(!pickup)return;
  const elapsed=now-pickup.started;
  if(elapsed<1500&&(!reducedMotion.matches||elapsed<1120)){
    const x=reducedMotion.matches?guestSpot(0):elapsed<180
      ? interpolate(-20,guestSpot(0),progress(elapsed,180))
      : interpolate(guestSpot(0),-25,progress(elapsed-1120,380));
    drawGuest(pickup.ticket,x,!reducedMotion.matches&&(elapsed<180||elapsed>=1120),true,now)
  }
}
function draw(t){
  const now=Date.now(), farewell=$('#farewell');
  if(pickup&&now-pickup.started>=1980){pickup=null;render()}
  if(queueMotion&&now-queueMotion.started>=460)queueMotion=null;
  const speaking=room===3&&!storySceneOpen()&&pickup&&now-pickup.started>=180&&now-pickup.started<1120;
  farewell.hidden=!speaking;
  if(speaking&&farewell.textContent!==pickup.line)farewell.textContent=pickup.line;
  hits=[];floor();
  if(storySceneOpen())drawChapter();
  else if(inShoeShop())drawShoeShop(now);
  else if(workVisible())drawStation(t);
  else if(room===0&&!washerOverview&&job()?.stage==='dryerDone')dryerEmptying();
  else if(room===0)roomWash(t);
  else if(room===1)rack();
  else if(room===2)table();
  else if(room===4)handBench(t);
  else drawCounter(now);
  requestAnimationFrame(draw)
}
function pos(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*400/r.width,y:(e.clientY-r.top)*150/r.height}}
canvas.onpointerdown=e=>{
  if(storySceneOpen()||gesture)return;
  canvas.setPointerCapture(e.pointerId);
  const p=pos(e);
  if(inShoeShop()){startShoeGesture(p,e.pointerId);return}
  const entry=rackHit(p);if(entry&&entry.j.id!==state.selected){state.selected=entry.j.id;note='';update()}
  gesture={...p, pointer:e.pointerId,jobId:job()?.id, stage:job()?.stage, room, item:handSource(p)||foldSource(job(),p)||collectSource(job(),p)||(room===1&&canUseRack(job())&&nextWet(job())!=null&&inside(p,rackBasket)?{kind:'hang'}:workVisible()?sourceAt(p):null), current:p};
};
canvas.onpointermove=e=>{if(gesture?.pointer===e.pointerId){const p=pos(e);if(inShoeShop())rubShoe(gesture,p);else handMotion(gesture,p);gesture.current=p}};
canvas.onpointercancel=e=>{if(gesture?.pointer===e.pointerId)gesture=null};
canvas.onpointerup=e=>{
  if(gesture?.pointer!==e.pointerId)return;
  const start=gesture,p=pos(e);gesture=null;
  if(inShoeShop()){finishShoeGesture(start,p);return}
  if(storySceneOpen()||start.jobId!==job()?.id||start.room!==room)return;
  if(start.stage!==job()?.stage&&start.item?.kind!=='collect')return;
  if(start.item?.hand){handDrop(start,p);return}
  if(start.item?.kind==='hang'){hangOne(job(),p);return}
  if(workVisible()){handleStation(start,p);return}
  if(start.item?.kind==='collect'){
    if(inDropZone(p,rackBasket))collectPiece(job(),start.item.piece);
    else showDropHint('마른 빨래를 밝게 표시된 바구니에 놓아 주세요.');
    return
  }
  if(start.item?.kind==='fold'){
    if(foldFraction(start,p)>=foldCommitAt)fold(start.item.direction);
    else showDropHint('옷자락이 노란 점선에 닿을 때까지 끌어 주세요.');
    return
  }
  if(room===2&&canFold(job())){showDropHint('밝게 표시된 옷자락을 잡아 주세요.');return}
  if(room===0){const h=hits.find(h=>inside(p,h));if(h)h.fn()}
};
