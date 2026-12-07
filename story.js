const lines=[
 ['office','나','아빠 책상 서랍이 반쯤 열려 있었다. 밀어 넣으려는데 빨간 딱지가 손등에 걸렸다. 복사기에도, 내가 숙제하던 접이식 탁자에도 같은 종이가 붙어 있었다.'],
 ['office','아빠','그냥 둬. 볼펜 하나만 찾아 줄래? 이력서에 전화번호를 안 썼네.'],
 ['office','사채업자','사장님, 전화가 안 돼서 올라왔습니다. 장부 한번 보시죠. 밑에 남은 금액, 십억. 맞습니까?'],
 ['office','나','아빠가 고개를 끄덕였다. 남자는 벽에 걸린 달력의 마지막 날짜에 동그라미를 쳤다. 뚜껑을 닫는 소리가 유난히 컸다.'],
 ['office','사채업자','매달 말일에 오겠습니다. 이번 달은 삼만 원부터 준비해 두세요.'],
 ['street','아빠','아빠 면접 다녀올게. 주유소에서도 사람 구한다니까 거기도 들러 보고. 너 밥은 꼭 챙겨 먹어.'],
 ['street','나','아빠는 이력서 봉투를 옆구리에 끼고 버스에 올랐다. 나는 정류장 맞은편, 몇 달째 비어 있는 가게의 매매 전단을 떼었다.'],
 ['shop','나','편의점 야간이랑 주말 설거지로 모은 돈이었다. 잔금을 보내고 통장을 다시 열었다. 0원. 이제 이 가게로 우리 집을 살려야 했다.'],
 ['shop','나','수도꼭지를 돌리자 녹물이 조금, 그러고는 맑은 물이 나왔다. 집에서 가져온 대야에 물을 받고 비누를 얹었다. 유리문에 쓴 「손빨래 받습니다」의 먹이 아직 덜 말랐다.'],
 ['shop','첫 손님','저기요, 오늘 문 여신 거죠? 앞집 미용실인데, 수건 한 장만 먼저 맡겨 볼게요.']
];
const hasPlayed=state.seq>0;
let chapter=state.introEdition===2?(state.chapter||0):0;
let storyOpen=chapter<lines.length;
state.introEdition=2;state.chapter=chapter;save();
const endingLines=[
  ['franchise','아빠','완납 영수증이야. 마지막 줄에 남은 돈이 0원이라고 적혀 있더라. 숫자 하나 보려고 여기까지 왔네.'],
  ['franchise','가맹점주','계약서에 도장 찍었어요. 저희 동네에도 착착 세탁소 간판을 달게 됐네요.'],
  ['franchise','나','첫 가게 유리문에는 매직으로 이름을 써 붙였는데, 이번엔 내 가게 이름이 다른 동네 간판에 올라간다.'],
  ['franchise','아빠','사장님, 이 수건은 어디에 놓을까요? 아빠가 갠 건데 오늘은 모서리도 잘 맞췄어.']
];
function endingOpen(){return !!state.franchise&&state.franchise.chapter<endingLines.length}
function storySceneOpen(){return storyOpen||!!state.visit||endingOpen()}
function beginFranchise(){
  if(storySceneOpen()||state.franchise||state.debt!==0||!state.shoes?.delivered)return false;
  state.franchise={chapter:0,date:dateLabel()};
  gesture=null;guestTicket=null;note='';update();return true
}
function storyUI(){
  const show=storySceneOpen();
  $('main').classList.toggle('chapter',show);$('#speech').hidden=!show;
  if(!show)return;
  const visit=!!state.visit&&!storyOpen,ending=!storyOpen&&!visit&&endingOpen();
  const [place,who,line]=storyOpen?lines[chapter]:ending?endingLines[state.franchise.chapter]:
    ['shop','사채업자','오늘이 '+dateLabel()+'이네요. 장부 보시죠. 이번 수금액은 '+won(state.visit.due)+'입니다. 지금 받을 수 있는 돈은 '+won(Math.min(state.money,state.visit.due))+'이군요.'];
  $('#speaker').textContent=who;$('#line').textContent=line;
  $('#nextLine').textContent=visit?'말일 정산':ending
    ?state.franchise.chapter===endingLines.length-1?'영업 계속하기':'다음'
    :chapter===lines.length-1?(hasPlayed?'영업 이어가기':'손빨래 시작'):'다음 ▸';
  $('#tag').textContent=visit?'말일 · 카운터':{office:'폐업일 · 아빠의 사무실',street:'구직 면접 가는 길',shop:'내 첫 가게',franchise:'착착 세탁소 · 첫 가맹점'}[place]
}
function openGuideWasher(){
  const j=job();
  if(!j||j.id!==state.guideJob||j.stage!=='basket')return;
  const slot=free('wash',state.washers);
  if(slot!=null){j.stage='load';j.slot=slot;save()}
}
function advance(){
  if(!storyOpen){
    if(state.visit){settleMonth();return}
    if(endingOpen()){state.franchise.chapter++;update()}
    return
  }
  chapter++;state.chapter=chapter;storyOpen=chapter<lines.length;
  if(!storyOpen){if(!hasPlayed){receive(true);state.guideJob=job()?.id}fillCounter();room=handStages.includes(job()?.stage)?4:0}
  save();render();storyUI()
}
function syncGuide(j,msg){
  const guide=j&&state.guideJob===j.id&&!state.washers;
  $('main').classList.toggle('guided',!!guide);
  if(guide){
    $('#num').textContent='첫 주문 · '+String(j.id).padStart(3,'0');
    const advice={wash:'첫 세탁은 빨리 감아 볼게. 영업할 땐 이 시간에 다른 빨래를 개면 돼.',wet:room===1?'빈 줄에 한 장씩 널기':'건조대로 옮기기',rack:'건조 시간도 빨리 감을게. 다 마르면 작업대로 가져가렴.',dryer:'첫 주문은 건조 시간도 빨리 감을게.',rackDone:'한 장씩 바구니로',fold:room===2?'밝게 표시된 옷자락을 잡아 봐.':'걷은 빨래는 개는 작업대에서 접을 수 있어.',done:'잘 갰네! 카운터에서 바구니를 내게 건네주렴.'}[j.stage];
    if(advice&&!note&&room!==3)$('#hint').textContent=advice+(j.until||j.stage==='fold'?' '+msg:'');
  }
  storyUI()
}
function poly(c,points){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function portrait(who){
  const dad=who==='아빠',owner=who==='첫 손님',hair=dad?'#555052':owner?'#694d47':'#3f4149',light=dad?'#998e82':owner?'#a27961':'#65636b',coat=who==='사채업자'?'#424550':dad?'#697c85':owner?'#c57b61':'#6f9e93';
  g.save();g.translate(132,6);
  // Layer the shoulders, face and fringe into a square-edged bust.
  const head=[[38,17],[45,10],[70,10],[79,17],[84,32],[82,51],[77,63],[65,71],[54,70],[42,62],[36,50],[32,34]];
  poly('#363e40',[[6,145],[10,103],[18,91],[43,77],[48,65],[72,65],[78,76],[101,87],[112,99],[120,145]]);
  poly(coat,[[9,145],[13,105],[20,94],[47,80],[72,76],[99,90],[109,101],[117,145]]);
  poly('#e9b18b',[[48,61],[71,58],[72,78],[61,92],[47,79]]);poly('#c38871',[[48,61],[69,59],[70,69],[54,76],[48,71]]);
  poly('#374146',head);g.save();g.translate(1,1);poly('#efbe97',head.map(([x,y])=>[x*.981,y*.975]));g.restore();
  poly('#dba187',[[37,43],[42,43],[46,55],[50,61],[62,67],[72,64],[64,70],[54,68],[42,60]]);
  poly(hair,[[31,47],[28,31],[31,18],[38,10],[47,9],[51,5],[70,7],[77,11],[84,20],[87,33],[82,47],[78,40],[77,28],[69,22],[62,29],[60,24],[49,33],[50,25],[40,37],[39,48]]);
  if(owner){ellipse(24,23,16,21,hair);rect(26,30,3,6,light);rect(77,49,3,4,'#e6c876')}
  poly(light,[[34,22],[40,14],[53,11],[57,12],[42,17],[36,24]]);
  for(const x of [45,66]){rect(x,36,9,2,hair);rect(x+2,42,6,3,'#423e41');rect(x+3,42,1,1,paper)}
  if(who==='사채업자'){rect(42,39,16,7,'#303c40');rect(64,39,14,7,'#303c40');rect(57,40,8,2,ink)}
  if(dad||owner){for(const x of [43,64]){rect(x,39,13,1,ink);rect(x,40,1,7,ink);rect(x+12,40,1,7,ink);rect(x+1,47,11,1,ink)}rect(56,40,8,1,ink)}
  rect(59,47,2,5,'#bd856f');rect(55,57,10,1,'#935f59');if(owner)rect(65,56,2,1,'#935f59');
  if(owner){poly('#48766d',[[29,90],[35,87],[40,104],[85,104],[88,86],[94,90],[91,145],[32,145]]);box(51,112,24,14,'#659184');rect(36,76,8,9,'#eab47b')}
  else{poly('#e7dfc6',[[44,78],[60,89],[73,75],[78,79],[64,105],[56,105]]);if(dad){poly('#555665',[[58,91],[65,91],[64,98],[68,124],[59,135],[55,124],[60,98]])}rect(24,111,2,34,'#4c6869')}
  g.restore()
}
function drawChapter(){
 const [place,who]=storyOpen?lines[chapter]:state.visit?['shop','사채업자']:endingLines[state.franchise.chapter];
 if(place==='office'){
   rect(0,0,400,150,'#a5a89d');windowArt(14,13,93,62);rect(0,95,400,55,'#85837b');rect(0,93,400,3,'#63655e');
   rect(277,18,89,21,'#c1c1ac');for(const x of [279,362])rect(x,20,2,2,'#888b82');
   for(const [x,y,w,h] of [[20,100,46,29],[52,117,42,24],[300,90,63,34],[327,118,50,26]]){box(x,y,w,h,'#bc9676');rect(x+w/2-3,y+1,7,h-2,'#d6b594');rect(x+5,y+h-7,10,2,'#846b59')}
   box(284,50,71,42,'#93a39c');box(294,38,50,13,'#b6c2b4');for(const [x,y] of [[302,60],[31,106],[340,124]]){rect(x,y,17,10,'#ae3e37');rect(x+3,y+3,10,1,'#f2b397');rect(x+3,y+6,7,1,'#f2b397')}
 }else if(place==='street'){rect(0,0,400,150,'#c8d6ca');windowArt(22,23,98,61);box(252,24,113,85,'#a89580');box(261,35,95,58,'#678b88');box(246,12,124,21,teal);label('상가 급매',274,27,paper,12);for(let y=39;y<91;y+=6)rect(262,y,92,2,'#526d6a');rect(0,106,400,44,'#a59d8b')}
 else if(place==='franchise'){
   windowArt(16,17,101,60);counter(12,105,374);plant(345,92);
   box(264,27,111,22,'#548e7c');label('착착 세탁소',272,42,paper,11);
   box(278,76,65,25,paper);label('가맹 계약서',284,90,ink,8);
   rect(291,93,34,1,'#a39776');rect(324,90,7,7,'#b85a47');
   for(let i=0;i<3;i++)cloth(47,99-i*5,28,5,0,['#8eb1a5','#c6a383','#b0b78a'][i])
 }
 else{windowArt(12,20,96,53);box(321,77,7,18,'#849087');rect(316,76,15,4,ink);if(chapter>=6){rect(15,52,105,1,ink);washBasin(19,'#869e95')}if(chapter>=7){box(264,22,79,21,paper);label('손빨래 받습니다',267,36,ink,9)}if(storyOpen&&chapter===8){box(274,81,106,30,paper);label('빚 10억 갚기',279,93,ink,8);label('우리 간판으로 2호점',279,104,ink,7)}}
 portrait(who)
}
$('#nextLine').onclick=advance;
document.addEventListener('keydown',e=>{if(storySceneOpen()&&(e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();advance()}});
canvas.addEventListener('click',()=>{if(storyOpen||endingOpen())advance()});
if(!storyOpen){openGuideWasher();if(handStages.includes(job()?.stage))room=4}
migrateRack();if(fillCounter())save();render();storyUI();requestAnimationFrame(draw);
