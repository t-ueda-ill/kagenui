let opsStorage
try{opsStorage=localStorage}catch{}
const opProgress=ShadowOps.profile(opsStorage),opBadges=['未達成','銅','銀','金']
const opStore=()=>ShadowOps.save(opProgress,opsStorage)
function operationsMenu(page=0){
 const chapters=ShadowOps.missions.filter(m=>m.id%3===0)
 const medals=Object.values(opProgress.ranks).reduce((n,v)=>n+v,0)
 dialog('影の作戦録','<p class="ops-meta">独立したNPC作戦　｜　証章 '+medals+' / '+(ShadowOps.missions.length*3)+'</p>'+
 '<div class="ops-chapters" role="group" aria-label="作戦の章">'+chapters.map((m,j)=>'<button type="button" data-ops-page="'+j+'" aria-pressed="'+(j===page)+'">'+(j+1)+'</button>').join('')+'</div>'+
 '<h3>'+chapters[page].chapter+'</h3><div class="op-list">'+ShadowOps.missions.slice(page*3,page*3+3).map(m=>{
 const opened=ShadowOps.open(opProgress,m.id),label=opened?opBadges[opProgress.ranks[m.id]||0]:'前の作戦で解放'
 return '<button type="button" data-ops-id="'+m.id+'" '+(opened?'':'disabled')+'><span><small>'+String(m.id+1).padStart(2,'0')+' ／ '+ShadowOps.names[m.mode]+'</small><strong>'+m.title+'</strong></span><em>'+label+'</em></button>'
 }).join('')+'</div>',[['自由作戦',()=>operationFree()],['戻る',()=>{veil.hidden=true;$('operations')?.focus?.({preventScroll:true})}]])
 panel.querySelectorAll('[data-ops-page]').forEach(b=>b.onclick=()=>{const j=+b.dataset.opsPage;operationsMenu(j);panel.querySelector('[data-ops-page="'+j+'"]').focus()})
 panel.querySelectorAll('[data-ops-id]').forEach(b=>b.onclick=()=>operationBrief(ShadowOps.missions[+b.dataset.opsId]))
}
function operationFree(){
 dialog('自由作戦','<p>戦場と勝利条件を選べます。作戦録の証章とは別の練習用です。</p><div class="op-free">'+maps.map(([name],stage)=>'<section><h3>'+name+'</h3>'+['hold','signal'].map((mode,i)=>'<button data-free="'+stage+':'+i+'">'+ShadowOps.names[mode]+'</button>').join('')+'</section>').join('')+'</div>',[['戻る',operationsMenu]])
 panel.querySelectorAll('[data-free]').forEach(b=>b.onclick=()=>{
  const [stage,i]=b.dataset.free.split(':').map(Number)
  operationBrief({id:-1,title:maps[stage][0]+' ／ '+ShadowOps.names[i?'signal':'hold'],stage,mode:i?'signal':'hold',goal:i?4:32,unit:[3,2,4],note:'自由に機体と調整枠を選べます。'})
 })
}
function operationBrief(m){
 if(!m||m.id>=0&&!ShadowOps.open(opProgress,m.id))return
 const back=m.id>=0?()=>operationsMenu(Math.floor(m.id/3)):operationFree
 const goal=m.mode==='duel'?'目標 '+m.goal+' 機':m.mode==='hold'?'目標 '+m.goal+' 点':'残響２個を搬送 ／ 敵が '+m.goal+' 機破損させると敗北'
 const medal=m.id<0?'': '<p class="ops-meta">証章：勝利、'+(m.mode==='duel'?'相手の得点２以下':m.mode==='hold'?'２つ以上の陣を制圧':'搬送品の取り落としなし')+'、残り'+m.medalTime+'秒以上（追加２件は勝利時に加算）</p>'
 dialog(m.title,'<p class="ops-meta">'+maps[m.stage][0]+'　／　'+ShadowOps.names[m.mode]+'　／　'+goal+'</p>'+
 '<p><b>'+m.note+'</b><br>'+ShadowOps.brief[m.mode]+'</p>'+medal+
 '<div class="op-fits" role="group" aria-label="自機"><h3>自機</h3>'+roles.map((r,j)=>'<button data-ops-hull="'+j+'" aria-pressed="'+(opProgress.hull===j)+'">'+r[0]+'</button>').join('')+'</div>'+
 '<div class="op-fits" role="group" aria-label="調整枠"><h3>調整枠</h3>'+ShadowOps.kit.map(([name,detail],j)=>'<button data-ops-fit="'+j+'" aria-pressed="'+(opProgress.fit===j)+'" title="'+detail+'">'+name+'</button>').join('')+'</div><p class="ops-meta" id="op-fit-detail">'+ShadowOps.kit[opProgress.fit][1]+'</p>',
 [['作戦開始',()=>startOperation(m)],['戻る',back]])
 for(const [attr,key] of [['hull','hull'],['fit','fit']]){
  const buttons=[...panel.querySelectorAll('[data-ops-'+attr+']')]
  buttons.forEach((b,j)=>b.onclick=()=>{
   opProgress[key]=j;opStore();buttons.forEach((x,i)=>x.setAttribute('aria-pressed',i===j))
   $('op-fit-detail').textContent=ShadowOps.kit[opProgress.fit][1]
  })
 }
}
function startOperation(m){
 disconnect();stage=m.stage;chosen=opProgress.hull
 team=[chosen,...m.unit]
 operation=ShadowOps.make(m,opProgress.fit);begin()
}
function endOperation(){
 stopSong()
 const {m}=operation,winner=ShadowOps.finish(operation,score,time),points=operationScore()
 const rank=ShadowOps.award(operation,score,time,winner)
 if(m.id>=0&&rank){opProgress.ranks[m.id]=Math.max(opProgress.ranks[m.id]||0,rank);opStore()}
 playing=false;reset()
 const next=m.id>=0&&winner===1&&ShadowOps.open(opProgress,m.id+1)?ShadowOps.missions[m.id+1]:null
 const back=()=>{home();m.id<0?operationFree():operationsMenu(Math.floor(m.id/3))}
 const progress=()=>{home();operationBrief(next)}
 const retry=()=>{home();operationBrief(m)}
 let description=m.mode==='signal'?(winner===1?'残響２個を搬送した。':'搬送できなかった。次は索敵位置と帰路を見直そう。'):
  '蒼組 '+points[0]+'　／　朱組 '+points[1]+(m.mode==='hold'?'　（陣の得点）':'　（破損数で得点）')
 dialog(winner===1?'作戦達成':winner===0?'引き分け':'作戦失敗',
  '<p class="ops-meta">'+m.title+' ／ '+ShadowOps.names[m.mode]+'</p><p>'+description+'</p>'+(m.id>=0?'<p>今回の証章：<b>'+opBadges[rank]+'</b></p>':''),
  [next?['次の作戦へ',progress]:[m.id<0?'自由作戦へ':'作戦録へ',back],['再挑戦（編成へ）',retry],...(next?[['作戦録へ',back]]:[]),['タイトルへ',home]])
}
function operationScore(){
 const {m,points,carry,kills}=operation
 return m.mode==='hold'?points:m.mode==='signal'?[carry,kills[1]]:score
}
function operationMarkers(){
 const {m,nodes}=operation
 const marks=nodes.filter(a=>a.shown&&!a.taken).map(a=>({...a,color:m.mode==='signal'?'#ffe28c':a.contested?'#ffe28c':a.owner===0?'#62f4ef':a.owner===1?'#ff866d':'#d2b4ed'}))
 if(m.mode==='signal')marks.push({...ShadowOps.ex,label:'帰',color:'#77efef'})
 return marks
}
function buildOperationMarks(){
 operation.meshes=(operation.m.mode==='duel'?[]:[...operation.nodes,...operation.m.mode==='signal'?[{...ShadowOps.ex,label:'帰'}]:[]]).map(a=>{
  const y=surface(a.x,a.z),ring=mesh(scene,'ring',0xffffff,a.x,y+.14,a.z,a.r*2,a.r*2,2)
  ring.material=ring.material.clone();ring.userData.operationPaint=true;ring.rotation.x=-Math.PI/2
  const pillar=mesh(scene,'cone',0xffffff,a.x,y+2.15,a.z,.34,3.9,.34)
  pillar.material=ring.material;pillar.userData.operationPaint=true
  return {label:a.label,ring,pillar}
 })
 updateOperationMarks()
}
function updateOperationMarks(){
 const marks=operationMarkers()
 for(const o of operation.meshes){
  const a=marks.find(m=>m.label===o.label)
  o.ring.visible=o.pillar.visible=!!a
  if(a)o.ring.material.color.set(a.color)
 }
}
function drawOperationHints(){
 const {m,nodes,carry}=operation,p=players[0]
 if(m.mode==='duel'){label('討伐戦　'+m.goal+'機',W/2,touch?50:73,13,'#fdecac');return}
 const closest=(ls)=>ls.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
 let text, target
 if(m.mode==='hold'){
  const here=nodes.find(a=>Math.hypot(a.x-p.x,a.z-p.z)<=a.r)
  target=here||closest(nodes.filter(a=>a.owner!==0))||closest([...nodes])
  text=here?(here.contested?'陣 '+here.label+'　競合中':here.owner===0?'陣 '+here.label+'　制圧済み':'陣 '+here.label+'　制圧 '+Math.round((here.progress+1)*50)+'%'):'影陣争奪　'+m.goal+'点先取'
 }else{
  target=carry>=2?ShadowOps.ex:closest(nodes.filter(a=>!a.taken))
  text=carry>=2?'残響２個 → 蒼組へ搬送':target?.shown?'残響 '+carry+' / ２　マーカーに接触':'残響 '+carry+' / ２　反応方向で索敵'
 }
 if(target){
  const bearing=atan2(target.x-p.x,p.z-target.z)-yaw
  const distance=Math.hypot(target.x-p.x,target.z-p.z)
  const arrow=distance<4?'◆':Math.cos(bearing)<-.6?'↓':Math.abs(Math.sin(bearing))<.33?'↑':Math.sin(bearing)>0?'→':'←'
  text+='　'+arrow+((m.mode==='hold'||target.shown||carry>=2)?' '+Math.ceil(distance)+'m':'')
 }
 const y=touch?52:72,width=min(W-14,420)
 ctx.fillStyle='#0e1123ee';ctx.fillRect((W-width)/2,y-17,width,23)
 label(text,W/2,y,min(14,max(10,W/29)),'#ffe9ac')
}
function operationMove(p,i){
 const target=ShadowOps.target(operation,i,p,players)
 if(!target)return searchLane(p,i)
 const distance=Math.hypot(target.x-p.x,target.z-p.z)
 if(distance<3.3){
  const q=searchLane(p,i)
  return {...q,u:0,v:0,d:false,jump:false}
 }
 let a=atan2(target.x-p.x,p.z-target.z)
 const floor=angle=>surface(p.x+sin(angle)*1.9,p.z-cos(angle)*1.9,.33)
 if(floor(a)>p.y+2.25){
  const sides=[.82,1.4,2.07].flatMap(d=>[d,-d]).sort((x,y)=>floor(a+x)-floor(a+y))
  a+=sides[0]
 }
 return {a,p:.1,u:0,v:1,jump:p.grounded&&floor(a)>p.y+.18,d:distance>17&&floor(a)<=p.y+.12,scan:!scanReadyIn(p)&&distance<38}
}
$('operations').onclick=()=>operationsMenu(0)
