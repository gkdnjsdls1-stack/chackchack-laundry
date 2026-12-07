const handStages=['soak','lather','scrub','rinseMove','rinse'];
const handBasket={x:16,y:77,w:69,h:49},washTub={x:94,y:52,w:113,h:59},rinseTub={x:232,y:52,w:114,h:59};
function handHint(j){
  return ((j.handDone||0)+1)+'/'+j.count+'장 · '+{soak:'바구니의 옷을 왼쪽 대야에 담그기',lather:j.soapOnCloth?'옷 위의 비누를 잡고 문지르기':'빨랫비누를 잡고 젖은 옷 위에서 문지르기',scrub:'젖은 옷을 잡고 빨래판 위에서 문지르기',rinseMove:'거품 묻은 옷을 오른쪽 맑은 물로 옮기기',rinse:'물속에서 옷을 좌우로 흔들어 거품 헹구기'}[j.stage]
}
function soapBar(x,y){box(x,y+2,22,10,'#d7b06e');rect(x+2,y,18,9,'#f6db99');rect(x+4,y+2,13,1,paper);rect(x+8,y+5,6,1,'#caad76')}
function washBasin(x,c){
  ellipse(x,51,112,65,'#a38d71');box(x,58,112,47,c);rect(x+5,104,102,5,c);
  ellipse(x-2,51,116,29,ink);ellipse(x+1,53,110,25,c);ellipse(x+5,56,102,19,'#8abbbc');
  rect(x+15,60,25,2,'#c4e4d8');rect(x+58,68,21,1,'#d4eadf')
}
function handBench(t){
  windowArt(13,17,74,44);shelf(308,38);counter(10,93,375);washBasin(96,'#7a9f98');washBasin(233,'#8eacb8');
  box(121,49,53,37,'#bfa684');for(let y=53;y<85;y+=4)rect(124,y,47,1,'#917b63');
  basket(36,104,false);const j=job();if(!j||!handStages.includes(j.stage))return;
  const moving=gesture?.item?.hand&&gesture.jobId===j.id;
  const soapDrag=moving&&gesture.item.hand==='lather';
  const drop=moving&&handDropZones[gesture.item.hand];
  if(drop)drawDropZone(drop,gesture.current);
  const bx=198,by=24;box(bx-3,by+9,29,7,'#9eaaa0');if(!soapDrag&&!(j.stage==='lather'&&j.soapOnCloth))soapBar(bx,by);label('빨랫비누',bx-4,by+26,ink,7);
  let x=j.stage==='soak'?39:j.stage==='rinse'?262:130,y=j.stage==='soak'?93:61;
  if(moving&&!soapDrag){x=gesture.current.x-15;y=gesture.current.y-5;if(j.stage==='scrub'){x=Math.max(117,Math.min(155,x));y=Math.max(54,Math.min(78,y))}}
  const done=j.handDone||0;
  for(let i=j.count-1;i>done;i--)garment(j,i,36+i%2*3,101-(j.count-1-i)*3);
  for(let i=0;i<done;i++)garment(j,i,357,96-i*4);
  cloth(x,y,36,18,j.t,garmentColors[done%garmentColors.length]);
  if(j.stage==='rinse'&&moving&&inside(gesture.current,rinseTub)){
    const wobble=Math.round(Math.sin(t/100)*2);
    rect(x-6,y+13+wobble,9,1,'#def0df');rect(x+31,y+17-wobble,12,1,'#def0df')
  }
  const progress=j.rubs||0,foam=j.stage==='rinse'?Math.max(0,7-progress*2):j.stage==='lather'?progress*2:j.stage==='scrub'?4+progress:j.stage==='rinseMove'?7:0;
  for(let i=0;i<foam;i++)ellipse(x+2+(i*11)%30,y+2+(i*7)%15,4,3,paper);
  if(!soapDrag&&j.stage==='lather'&&j.soapOnCloth)soapBar(138,63);
  if(soapDrag)soapBar(gesture.current.x-11,gesture.current.y-5);
  if(rubGoal[j.stage]){const base=j.stage==='rinse'?240:103,percent=Math.min(100,Math.round(progress/rubGoal[j.stage]*100));box(base,92,91,7,ink);rect(base+1,93,Math.round(89*percent/100),5,'#f5c37b');label(({lather:'비누칠',scrub:'문지르기',rinse:'헹구기'})[j.stage]+' '+percent+'%',base,89,ink,7)}
}
function handSource(p){
  const j=job();if(room!==4||!j||!handStages.includes(j.stage))return null;
  const area={soak:handBasket,lather:j.soapOnCloth?clothGrip:{x:184,y:12,w:50,h:42},scrub:clothGrip,rinseMove:clothGrip,rinse:rinseGrip}[j.stage];
  return inside(p,area)?{hand:j.stage}:null
}
const clothGrip={x:121,y:54,w:54,h:33}, rinseGrip={x:252,y:53,w:57,h:37};
const handDropZones={soak:washTub,lather:clothGrip,rinseMove:rinseTub};
function handDrop(start,p){
  const j=job(),stage=start.item.hand,zone=handDropZones[stage];
  if(!zone)return;
  if(!inDropZone(p,zone)){
    if(stage==='lather'&&j.soapOnCloth)return;
    const target={soak:'왼쪽 대야',lather:'젖은 옷 위',rinseMove:'오른쪽 대야'}[stage];
    showDropHint(target+'에 놓아 주세요.');return
  }
  if(stage==='soak')change('lather');
  if(stage==='lather'){j.soapOnCloth=true;note='';update()}
  if(stage==='rinseMove'){j.rubs=0;change('rinse')}
}
const rubGoal={lather:3,scrub:5,rinse:4};
function handMotion(track,p){
  const j=job(),s=track.item?.hand;
  if(!j||room!==4||track.jobId!==j.id||s!==j.stage||!rubGoal[s])return;
  const area=s==='rinse'?rinseTub:s==='lather'?{x:121,y:52,w:55,h:38}:{x:112,y:46,w:81,h:53};
  if(!inside(p,area))return;
  if(s==='lather')j.soapOnCloth=true;
  if(!inside(track.current,area))return;
  const dx=p.x-track.current.x,dy=p.y-track.current.y;
  const distance=s==='scrub'?Math.max(Math.abs(dx),Math.abs(dy)):Math.hypot(dx,dy);
  if(!distance)return;
  j.rubs=(j.rubs||0)+distance/20;
  if(j.rubs<rubGoal[s]){
    // Keep pointer events light while checkpointing long strokes.
    if(Math.floor(j.rubs*4)!==track.item.checkpoint){track.item.checkpoint=Math.floor(j.rubs*4);save()}
    return
  }
  j.rubs=0;
  if(s==='lather'){track.item=null;change('scrub')}
  else{
    track.item=null;
    if(s==='scrub'){change('rinseMove');return}
    j.handDone=(j.handDone||0)+1;j.soapOnCloth=false;
    if(j.handDone<j.count){change('soak');return}
    room=1;change('wet')
  }
}
