// Local operations are self-contained: no network or dependency download.
const ShadowOps=(()=>{
 const names={duel:'討伐戦',hold:'影陣争奪',signal:'残響回収'}
 const brief={
  duel:'敵機を破損させて得点。規定数か制限時間の時点で勝敗が決まる。',
  hold:'陣の輪に入って２秒留まると制圧。敵も輪に入ると制圧も加点も止まる。敵陣の奪取には時間がかかる。敵機を倒すだけでは得点できない。',
  signal:'指定方角へ進み、近くで索敵すると残響を発見。接触して回収し、２個持って蒼組の出撃地点へ戻る。破損すると未搬送の残響を落とす。'
 }
 const deck=[
  ['暮れ六つ',['朱壁の先','西翼の灯','残響の初便'],[0,0,0],[3,24,4],[[3,0,2],[2,1,3],[0,4,3]],['朱壁を挟んで初戦。夜鴉を捕捉してから仕掛ける。','最初の陣を取ったら、敵のいない外周へ回る。','残響を拾っただけでは達成にならない。帰路の体力も残す。']],
  ['白夜の峠',['氷上の双影','霜の境界','雪に沈む声'],[1,1,1],[4,32,4],[[1,3,4],[1,2,3],[4,2,1]],['ダッシュの回転が速い氷原。正面だけでなく高台も見る。','中央の高台に拘らず、低地の陣を２つつなぐ。','氷柱を避け、見通しがよい場所から索敵する。']],
  ['赤熱の番所',['火砕の追手','火口の輪番','熔けない記録'],[2,2,2],[5,38,4],[[2,0,3],[0,3,2],[3,0,4]],['８秒ごとの噴火を利用し、相手の射線と足元を同時に読む。','輪の外でも噴火が起きる。長居せずに次の陣へ移る。','帰路を先に決めてから回収する。噴火直前の近道は危険。']],
  ['薄明の反転',['鴉と狐の襲来','氷の背面','遠雷の残響'],[0,1,0],[6,42,3],[[0,1,3],[3,4,1],[1,0,3]],['敵の間合いが異なる編成。孤立した機体を見極める。','陣の配置が前の作戦と反転。高台の反対側を探る。','敵破損数では競わない。通り道で捕捉されないように動く。']],
  ['夜明けの終局',['桜と鬼灯','火口の全権','夜明けを運ぶ'],[1,2,2],[7,48,3],[[4,0,2],[2,3,0],[4,1,2]],['長期戦になるほど救援の価値が上がる。僚機の位置を追う。','乙は僚機に任せ、甲か丙を先に奪う。２陣を維持して逃げ切る。','３点を順に見ると帰路が長い。２つ拾ったらすぐ搬送する。']]
 ]
 const missions=deck.flatMap(([chapter,titles,maps,goals,teams,notes],group)=>titles.map((title,i)=>({
  id:group*3+i,chapter,title,stage:maps[i],goal:goals[i],unit:teams[i],note:notes[i],
  mode:['duel','hold','signal'][i],mirror:group>=3,medalTime:i===1?85:i===2?88:70
 })))
 const kit=[
  ['標準','索敵の再使用は12秒。標準の制圧・搬送。',12,1,1],
  ['踏査','索敵の再使用は８秒。陣の制圧にかかる時間が25%長くなる。',8,.8,1],
  ['駐陣','陣の制圧は35%速い。索敵の再使用は16秒。',16,1.35,1],
  ['搬送','残響の搬送中に速度が18%上がる。索敵の再使用は16秒。',16,1,1.18]
 ]
 const base=[[0,18],[-24,-18],[24,18]]
 const ex={x:-10,z:45,r:6,label:'搬送地点'}
 const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const inside=(a,b)=>!!a&&!a.dead&&!a.hidden&&a.y<2.5&&hypot(a,b)<=b.r
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 function make(m,k=0){
  return {m,k:kit[k]?k:0,nodes:base.map(([x,z],i)=>({label:'甲乙丙'[i],x:m.mirror?-x:x,z:m.mirror?-z:z,r:5.5,owner:-1,progress:0,contested:false,shown:m.mode==='hold',taken:false})),carry:0,done:false,tick:0,points:[0,0],kills:[0,0],lost:0,scan:0,captured:[],signal:'',end:null}
 }
 function kill(s,winner,down){
  s.kills[winner]++
  if(s.m.mode==='signal'&&down===0&&s.carry){
   s.carried.forEach(b=>{b.taken=false});s.carried=[];s.carry=0;s.lost++
   s.signal='搬送中の残響を失った。再回収できます。'
  }
 }
 function ping(s,p){
  s.scan++
  if(s.m.mode!=='signal')return 0
  let n=0
  for(const a of s.nodes)if(!a.shown&&hypot(p,a)<=25){a.shown=true;n++}
  if(n)s.signal='索敵で残響を発見　'+n+'地点'
  return n
 }
 function step(s,players,dt){
  if(s.end!==null)return
  if(s.m.mode==='hold'){
   for(const a of s.nodes){
    const a0=inside(players[0],a),a1=inside(players[2],a),b0=inside(players[1],a),b1=inside(players[3],a)
    const ally=a0||a1,foe=b0||b1
    a.contested=ally&&foe
    if(ally===foe)continue
    a.progress=clamp(a.progress+(ally?1:-1)*dt*.5*(ally&&a0?kit[s.k][3]:1),-1,1)
    const owner=a.progress>=1?0:a.progress<=-1?1:a.owner
    if(owner!==a.owner){a.owner=owner;if(owner===0&&!s.captured.includes(a.label))s.captured.push(a.label);s.signal='影陣 '+a.label+' を'+(owner?'朱組':'蒼組')+'が制圧'}
   }
   s.tick+=dt
   while(s.tick>=1-1e-8){s.tick-=1;for(const a of s.nodes)if(a.owner>=0&&!a.contested)s.points[a.owner]++}
  }else if(s.m.mode==='signal'){
   const p=players[0]
   s.carried??=[]
   if(!p?.dead){
    for(const a of s.nodes)if(s.carry<2&&a.shown&&!a.taken&&inside(p,a)){a.taken=true;s.carried.push(a);s.carry++;s.signal=s.carry===2?'残響２個確保。蒼組へ帰還せよ':'残響を確保　１ / ２'}
    if(s.carry>=2&&inside(p,ex)){s.done=true;s.signal='残響の搬送完了'}
   }
  }
 }
 function finish(s,score,time){
  const {mode,goal}=s.m
  if(mode==='duel')return score[0]>=goal?1:score[1]>=goal?-1:time<=0?Math.sign(score[0]-score[1]):null
  if(mode==='hold')return Math.max(...s.points)>=goal||time<=0?Math.sign(s.points[0]-s.points[1]):null
  return s.done?1:s.kills[1]>=goal||time<=0?-1:null
 }
 function target(s,i,p,players){
  if(s.m.mode==='duel')return null
  if(s.m.mode==='signal'){
   const node=s.nodes.filter(a=>!a.taken)[i===3?1:0]
   return s.carry>=2&&i%2===1?{x:-10,z:27}:i===2?{x:p.x*.55,z:14}:node||{x:0,z:18}
  }
  const side=i%2,other=players[i^2]
  const ordered=s.nodes.map(a=>[a,hypot(a,p)+(a.owner===side?21:0)+(i>1&&hypot(a,other)<13?17:0)]).sort((a,b)=>a[1]-b[1])
  return ordered[0][0]
 }
 const valid=id=>Number.isInteger(id)&&id>=0&&id<missions.length
 function profile(storage){
  let raw={};try{raw=JSON.parse(storage?.getItem('kagenui-operations-v1'))||{}}catch{}
  const ranks={};for(const [key,n] of Object.entries(raw.ranks||{}))if(valid(+key)&&[1,2,3].includes(n))ranks[key]=n
  return {ranks,fit:kit[raw.fit]&&Number.isInteger(raw.fit)?raw.fit:0,hull:Number.isInteger(raw.hull)&&raw.hull>=0&&raw.hull<5?raw.hull:0}
 }
 function save(p,storage){try{storage?.setItem('kagenui-operations-v1',JSON.stringify(p))}catch{}}
 function open(p,id){return valid(id)&&(id===0||!!p.ranks[id-1])}
 function award(s,score,time,winner){
  if(winner!==1)return 0
  const detail=s.m.mode==='duel'?score[1]<=2:s.m.mode==='hold'?s.captured.length>=2:s.lost===0
  return 1+Number(detail)+Number(time>=s.m.medalTime)
 }
 return {names,brief,missions,kit,ex,make,kill,ping,step,finish,target,profile,save,open,award}
})()
if(typeof module!=='undefined')module.exports=ShadowOps
