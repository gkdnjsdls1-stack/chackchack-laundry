let pour=null;
const stages=['basket','load','close','drawer','soap','scent','start','washed','unload'];
const workStage=s=>stages.includes(s);
const workVisible=()=>room===0&&!washerOverview&&workStage(job()?.stage)&&(job().stage!=='basket'||free('wash',state.washers)!=null);
const bounds={
  door:{x:160,y:45,w:82,h:72}, open:{x:120,y:47,w:37,h:70},
  drawer:{x:147,y:20,w:63,h:23}, soap:{x:148,y:22,w:32,h:32},
  scent:{x:180,y:22,w:32,h:32}, start:{x:243,y:20,w:25,h:21},
  basket:{x:16,y:78,w:91,h:47}
};
function inside(p,r){return p.x>=r.x&&p.y>=r.y&&p.x<=r.x+r.w&&p.y<=r.y+r.h}
function workInstruction(j){
  return {basket:'동그란 세탁기 문을 눌러 열어 줘.',load:state.bulkLoad?'바구니의 남은 빨래를 통째로 끌어 넣어 줘.':'바구니에서 한 장씩 통에 넣어 줘. ('+(j.loaded||0)+'/'+j.count+')',close:'왼쪽으로 열린 문을 눌러 닫아 줘.',drawer:'세탁기 왼쪽 위, 손잡이가 달린 서랍을 열어 봐.',soap:'주문한 '+soaps[j.soap]+' 병을 Ⅱ 표시가 있는 칸으로 끌어 봐.',scent:scents[j.scent]+'는 꽃 표시 칸에 부어 줘.',start:'이제 오른쪽 위의 초록색 시작 단추를 눌러 봐.',washed:'다 돌아갔네. 문을 열어 보렴.',unload:'젖은 빨래를 통에서 왼쪽 바구니로 옮겨 줘.'}[j.stage]
}
const bottleColors=[['#5c968a','#729ab1','#c19764'],['#d28a91','#a98cc0']];
const bottleLabels=[['일반','울','무향'],['기본','라벤더']];
function supplies(){
  const detergents=[0];
  if(state.wool||job().soap===1)detergents.push(1);
  if(state.unscented||job().soap===2)detergents.push(2);
  const softeners=state.lav||job().scent===1?[0,1]:[0];
  return [detergents,softeners].flatMap((indexes,row)=>indexes.map((index,column)=>({
    kind:row?'scent':'soap',index,x:279+column*40,y:15+row*50,w:38,h:40
  })))
}
function sourceAt(p){const s=job().stage;if(s==='load'&&inside(p,bounds.basket))return {kind:'load'};
  if(s==='unload'&&inside(p,bounds.door))return {kind:'unload'};
  if(['soap','scent'].includes(s))return supplies().find(v=>inside(p,v));return null}
const stationDropZones={load:bounds.door,unload:bounds.basket,soap:bounds.soap,scent:bounds.scent};
function handleStation(start,p){
  const j=job(),s=j.stage,part=start.item;
  const tapped=r=>inside(start,r)&&inside(p,r);
  if(s==='basket'&&tapped(bounds.door)){const slot=free('wash',state.washers);if(slot!=null){j.slot=slot;change('load')}}
  else if(s==='load'&&part?.kind==='load'){
    if(!inDropZone(p,stationDropZones.load)){showDropHint('빨래를 열린 세탁기 통에 놓아 주세요.');return}
    j.loaded=state.bulkLoad?j.count:(j.loaded||0)+1;change(j.loaded===j.count?'close':'load');
  }
  else if(s==='close'&&tapped(bounds.open))change('drawer');
  else if(s==='drawer'&&tapped(bounds.drawer))change('soap');
  else if((s==='soap'||s==='scent')&&part){
    if(part.kind===s&&inDropZone(p,stationDropZones[s],3)){
      if(part.index===j[s])pour={kind:s,index:part.index,id:j.id,at:Date.now()};
      dose(part.index);
    }
    else {note=workInstruction(j);render()}
  }else if(s==='start'&&tapped(bounds.start))timed('wash',j.slot);
  else if(s==='washed'&&tapped(bounds.door))change('unload');
  else if(s==='unload'&&part?.kind==='unload'){
    if(!inDropZone(p,stationDropZones.unload)){showDropHint('젖은 빨래를 왼쪽 바구니에 놓아 주세요.');return}
    j.slot=-1;change('wet')
  }
}
function glass(x,y,w,h){ellipse(x,y,w,h,ink);ellipse(x+2,y+2,w-4,h-4,'#a1b9b1');ellipse(x+5,y+5,w-10,h-10,'#47666b');ellipse(x+8,y+8,w-16,h-16,'#60838a');rect(x+9,y+h*.34,3,10,'#c1d7c8')}
function jug(x,y,k,i){const c=bottleColors[k][i];box(x+3,y+7,16,18,c);box(x+8,y+1,8,7,c);rect(x+7,y,10,3,ink);rect(x+4,y+8,14,3,c);box(x+1,y+6,6,9,c);rect(x+3,y+8,2,5,'#e2cbb0');rect(x+6,y+14,11,7,paper);label(k?'✿':'Ⅱ',x+8,y+20,ink,7)}
function marker(r,t){const x=r.x+r.w/2,y=r.y-4+Math.round(Math.sin(t/230));rect(x-5,y-4,10,2,'#ab5b40');rect(x-3,y-2,6,2,'#ab5b40');rect(x-1,y,2,2,'#ab5b40')}
function laundryPile(x,y){cloth(x,y+5,32,14,0,'#94b6ae');cloth(x+5,y,25,10,0,'#e3a384')}
const garmentColors=['#92b5ac','#de9f83','#bec197','#a2adcb'];
function garment(j,i,x,y){cloth(x,y,29,12,j.t,garmentColors[i%garmentColors.length])}
function drawStation(t){
  const j=job(),s=j.stage,open=['load','close','unload'].includes(s),pulled=['soap','scent'].includes(s);
  windowArt(13,18,94,46);counter(6,111,99);box(140,14,134,118,'#a4b8aa');box(144,17,126,106,'#e0e5cc');
  rect(145,42,124,2,'#a4b4a7');rect(146,120,122,4,'#95ac9e');box(149,22,60,16,'#becaba');rect(158,28,40,4,ink);
  box(218,23,18,11,ink);label(String((j.slot<0?free('wash',state.washers):j.slot)+1).padStart(2,'0'),221,31,'#b9d7a4',8);box(247,23,16,13,'#609577');label('▶',251,32,paper,8);
  glass(161,46,78,69);
  if(open){ellipse(166,51,68,59,'#30464a');ellipse(172,57,56,47,'#476366');glass(121,48,33,65);rect(152,77,10,4,ink)}
  const dragging=gesture?.item;
  if(['close','drawer','soap','scent','start','washed','unload'].includes(s)&&dragging?.kind!=='unload')laundryPile(184,82);
  if(s==='load'){for(let i=0;i<(j.loaded||0);i++)garment(j,i,182+i%2*6,90-i*4)}
  if(!open)box(234,72,5,14,'#b7c8b7');
  box(26,97,65,24,'#ca946c');for(let x=30;x<90;x+=8){rect(x,104,5,3,'#946b53');rect(x,112,5,3,'#946b53')}if(['basket','load'].includes(s)){const loaded=j.loaded||0;for(let i=j.count-1;i>=loaded;i--){if((state.bulkLoad||i===loaded)&&dragging?.kind==='load')continue;const level=j.count-1-i;garment(j,i,41+level%2*6,91-level*4)}}
  box(22,96,73,5,'#e7b783');
  for(const b of supplies()){const k=b.kind==='scent'?1:0;rect(b.x,b.y+37,b.w,3,'#a38263');if(dragging?.kind!==b.kind||dragging.index!==b.index)jug(b.x+9,b.y,k,b.index);label(bottleLabels[k][b.index],b.x+4,b.y+34,ink,7)}
  const pouring=pour&&pour.id===j.id&&Date.now()-pour.at<520;
  if(pulled||pouring){box(147,25,67,27,'#9dafa4');box(150,27,28,19,s==='scent'?'#94c2ba':'#cfdbc7');box(181,27,29,19,'#e4c1bd');label('Ⅱ',159,40,ink,10);label('✿',190,40,ink,10);rect(148,47,65,4,'#e3dfc6')}
  const focus={basket:'door',load:'door',close:'open',drawer:'drawer',soap:'soap',scent:'scent',start:'start',washed:'door',unload:'basket'}[s];if(focus)marker(bounds[focus],t);
  if(dragging&&stationDropZones[s]&&dragging.kind===s)drawDropZone(stationDropZones[s],gesture.current,s==='soap'||s==='scent'?3:6);
  if(pouring){const k=pour.kind==='scent'?1:0,x=k?196:165;rect(x,19,2,14,k?'#ce94a3':'#75b3a5');g.save();g.translate(x-2,20);g.rotate(-1.1);jug(-11,-20,k,pour.index);g.restore()}
  if(dragging){const {x,y}=gesture.current;if(dragging.kind==='load'&&state.bulkLoad)laundryPile(x-14,y-6);else if(dragging.kind==='load')garment(j,j.loaded||0,x-14,y-6);else if(dragging.kind==='unload')laundryPile(x-12,y-6);else jug(x-10,y-12,dragging.kind==='scent'?1:0,dragging.index)}
}
