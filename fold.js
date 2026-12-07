// Each fold mirrors the moving strip across its crease while the far side stays still.
let foldFlight=null;
const foldCache=new Map();
function sheet(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function foldSize(img,direction,type,step){
  const length=direction==='위'?img.height:img.width;
  const side=(type===1||type===3)&&step<2;
  return Math.max(1,Math.round(length*(side&&step===0?0.25:side?1/3:0.5)))
}
function paintFold(ctx,img,d,n,f){
  const vertical=d==='위',left=d==='오른쪽';
  const length=vertical?img.height:img.width,hinge=left?n:length-n;
  const fixedX=left?n:0,fixedW=vertical?img.width:img.width-n,fixedH=vertical?img.height-n:img.height;
  ctx.drawImage(img,fixedX,0,fixedW,fixedH,fixedX,0,fixedW,fixedH);
  const scale=Math.cos(Math.PI*f);if(Math.abs(scale)<0.015)return;
  ctx.save();ctx.translate(vertical?0:hinge,vertical?hinge:0);
  ctx.scale(vertical?1:scale,vertical?scale:1);
  const x=vertical||left?0:hinge,y=vertical?hinge:0,w=vertical?img.width:n,h=vertical?n:img.height;
  ctx.drawImage(img,x,y,w,h,left?-n:0,0,w,h);ctx.restore()
}
function foldedSheet(j){
  const key=[j.t,j.piece%4,j.fold].join('/');
  if(foldCache.has(key))return foldCache.get(key);
  let img=sheet(112,56),ctx=img.getContext('2d');const color=garmentColors[j.piece%4];
  const block=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  block(0,0,112,56,color);block(2,3,108,2,'#ffffff66');block(2,51,108,2,'#394c4545');
  if(j.t===1||j.t===3){ctx.clearRect(0,20,22,36);ctx.clearRect(90,20,22,36);ctx.clearRect(45,0,22,6)}
  if(j.t===2)ctx.clearRect(53,21,6,35);
  for(let i=0;i<j.fold;i++){
    const d=dirs[j.t][i],n=foldSize(img,d,j.t,i),v=d==='위';
    const next=sheet(img.width-(v?0:n),img.height-(v?n:0)),c=next.getContext('2d');
    if(d==='오른쪽')c.translate(-n,0);
    paintFold(c,img,d,n,1);img=next
  }
  foldCache.set(key,img);return img
}
function foldLayout(j){
  const sheetJob={...j,piece:j.collected?.[j.piece]??j.piece};
  const img=foldedSheet(sheetJob),d=dirs[j.t][j.fold],n=foldSize(img,d,j.t,j.fold);
  let x=132;for(let i=0;i<j.fold;i++){if(dirs[j.t][i]==='오른쪽'){const prev=foldedSheet({...sheetJob,fold:i});x+=foldSize(prev,'오른쪽',j.t,i)}}
  return {img,d,n,x,y:47}
}
function foldSource(j,p){
  if(room!==2||!canFold(j))return null;
  const {img,d,n,x,y}=foldLayout(j),band=Math.min(n,17),upper=d==='위',left=d==='오른쪽';
  const grab={x:upper?x:x+(left?0:img.width-band),y:y+(upper?img.height-band:0),w:upper?img.width:band,h:upper?band:img.height};
  if(inside(p,{x:grab.x-3,y:grab.y-3,w:grab.w+6,h:grab.h+6}))return {kind:'fold',direction:d,distance:2*n};
  return null
}
const foldCommitAt=0.58;
function foldFraction(start,p){
  const d=start.item.direction,travel=d==='위'?start.y-p.y:d==='오른쪽'?p.x-start.x:start.x-p.x;
  return Math.min(1,Math.max(0,travel/start.item.distance))
}
function drawFold(j){
  const {img,d,n,x,y}=foldLayout(j),v=d==='위',left=d==='오른쪽',f=gesture?.item?.kind==='fold'?foldFraction(gesture,gesture.current):0;
  g.save();g.translate(x,y);g.imageSmoothingEnabled=false;paintFold(g,img,d,n,f);
  const pivot=left?n:v?img.height-n:img.width-n;
  for(let i=2;i<(v?img.width:img.height);i+=6)rect(v?i:pivot,v?pivot:i,v?3:1,v?1:3,'#405c57');
  const drag=gesture?.item?.kind==='fold'?gesture:null;
  if(drag){
    const reach=drag.item.distance*foldCommitAt;
    const target=Math.round(v?drag.y-y-reach:drag.x-x+(left?reach:-reach));
    const axis=v?img.height:img.width;
    const marker=Math.max(0,Math.min(axis-2,target));
    const color=f>=foldCommitAt?'#315f50':'#ffe399';
    for(let i=2;i<(v?img.width:img.height);i+=7)rect(v?i:marker,v?marker:i,v?4:2,v?2:4,color)
  }
  if(!f){
    const edge=left?1:v?img.height-3:img.width-3;
    const sleeve=(j.t===1||j.t===3)&&j.fold<2;
    const mid=!v&&sleeve?10:Math.round((v?img.width:img.height)/2);
    rect(v?mid-9:edge,v?edge:mid-9,v?18:2,v?2:18,'#fff3b5');
    label(v?'↑':left?'→':'←',v?mid-3:left?edge+3:edge-11,v?edge-3:mid+3,ink,10)
  }
  g.restore()
}
