// Standard gamepad layout. Poll fresh snapshots; a browser can reuse gamepad
// objects and mutate their buttons in place. Keep edge state as a bit mask.
const padControls=(()=>{
 const A=0,B=1,X=2,Y=3,LB=4,RB=5,LT=6,RT=7,VIEW=8,START=9,L3=10,R3=11,UP=12,DOWN=13,LEFT=14,RIGHT=15
 const fire=[RT,RB,LT]
 const bit=(mask,n)=>(mask&(1<<n))!==0
 let index=-1,previous=0,blocked=0,slot=-1,moveX=0,moveY=0,tracking=false
 let active=false,status='idle',marked=null,direction=0,repeatAt=0,waitForCenter=false
 function unmark(){
  marked?.removeAttribute('data-pad-focus')
  marked=null
 }
 function resetPad(){
  moveX=moveY=direction=0;slot=-1;tracking=false
  // Do not fire, jump or open a new dialog with a button held through a transition.
  blocked=previous
 }
 function yieldToPointer(){
  if(!active)return
  if(tracking)focusId=-1
  active=false;resetPad();unmark();waitForCenter=true
 }
 document.addEventListener('pointerdown',yieldToPointer,true)
 document.addEventListener('keydown',yieldToPointer,true)
 document.addEventListener('mousemove',e=>{
  if((document.pointerLockElement||e.buttons)&&(e.movementX||e.movementY))yieldToPointer()
 },true)
 function setStatus(s){
  if(status===s)return
  status=s
  if(document.dispatchEvent&&typeof Event==='function')document.dispatchEvent(new Event('kagenui-pad'))
 }
 function disconnectPad(s){
  if(index>=0){
   const pauseGame=active&&playing&&veil.hidden
   yieldToPointer()
   index=-1;previous=blocked=0
   if(pauseGame)pause()
  }
  setStatus(s)
 }
 function stickPair(axes,n,dead,curve){
  const x=Number.isFinite(axes[n])?axes[n]:0,y=Number.isFinite(axes[n+1])?axes[n+1]:0
  const r=Math.hypot(x,y)
  if(r<=dead)return [0,0]
  const gain=((Math.min(1,r)-dead)/(1-dead))**curve/r
  return [x*gain,y*gain]
 }
 function buttons(p,old){
  let mask=0
  for(let n=0;n<16;n++){
   const b=p.buttons[n]
   if(!b)continue
   const analog=n===LT||n===RT
   if(b.pressed||b.value>=(analog&&bit(old,n)?.22:.48))mask|=1<<n
  }
  return mask
 }
 function selectPad(list){
  let current=null,candidate=null,start=false
  for(const p of list){
   if(!p||p.connected===false||p.mapping!=='standard'||!p.axes||!p.buttons)continue
   if(p.index===index)current=p
   if(!candidate)candidate=p
   if(!start&&(buttons(p,0)||p.axes.slice(0,4).some(v=>Math.abs(v)>.27))){
    candidate=p;start=true
   }
  }
  // The first pad to play owns the session until it disconnects. Do not
  // unexpectedly bind actions from another controller mid-match.
  return active&&index>=0?current:(start?candidate:current||candidate)
 }
 function highlight(el,scroll){
  if(marked!==el){
   unmark();marked=el
   el.setAttribute('data-pad-focus','')
   el.focus({preventScroll:true})
  }
  if(scroll)el.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'instant'})
 }
 function navigate(nodes,current,dir){
  // Group visual rows, not DOM order: character, arena and showroom rows
  // change width and wrap differently on short windows.
  const boxes=nodes.map(el=>{
   const b=el.getBoundingClientRect()
   return {el,x:b.left+b.width/2,y:b.top+b.height/2}
  }).sort((a,b)=>a.y-b.y)
  const rows=[]
  for(const b of boxes){
   if(!rows.length||b.y-rows.at(-1)[0].y>10)rows.push([])
   rows.at(-1).push(b)
  }
  const n=rows.findIndex(row=>row.some(b=>b.el===current))
  const row=rows[n].sort((a,b)=>a.x-b.x),i=row.findIndex(b=>b.el===current)
  const step=dir===LEFT||dir===UP?-1:1
  if((dir===LEFT||dir===RIGHT)&&row.length>1)return row[(i+step+row.length)%row.length].el
  if(rows.length===1)return row[(i+step+row.length)%row.length].el
  const next=rows[(n+step+rows.length)%rows.length],x=row[i].x
  return (next.find(b=>b.el.getAttribute('aria-pressed')==='true')
   ||next.sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]).el
 }
 function menus(now,dt,held,edge,x,y,scroll){
  const scope=exhibit?$('showroom'):veil.hidden?menu:panel
  if(!scope||scope.hidden||!scope.querySelectorAll)return
  const dir=[UP,DOWN,LEFT,RIGHT].find(n=>bit(held,n))||
   (Math.max(Math.abs(x),Math.abs(y))<.48?0:Math.abs(x)>Math.abs(y)?(x<0?LEFT:RIGHT):(y<0?UP:DOWN))
  if(scroll&&scope===panel){
   const sheet=scope.querySelector('.input-sheet')
   const delta=scroll*600*dt,prev=sheet?.scrollTop
   if(sheet)sheet.scrollTop+=delta
   if(!sheet||sheet.scrollTop===prev)scope.scrollTop+=delta
  }
  const move=dir&&(direction!==dir||now>=repeatAt)
  if(move)repeatAt=now+(direction===dir?145:360)
  direction=dir
  if(!edge&&!move&&marked&&scope.contains(marked)&&!marked.hidden)return
  const nodes=[...scope.querySelectorAll('button,summary,input,textarea,a[href]')].filter(el=>
   !el.disabled&&!el.hidden&&el.getClientRects().length)
  if(!nodes.length){unmark();return}
  if(bit(edge,B)||bit(edge,START)||(bit(edge,VIEW)&&tacticalSheetOpen)){
   const resume=nodes.find(el=>el.textContent.trim()==='再開')
   const back=nodes.find(el=>/^(戻る|閉じる|もどる|中止|退出|部屋を閉じる|タイトルへ|対戦に戻る|メニューへ戻る)$/.test(el.textContent.trim()))
   const target=resume||((bit(edge,B)||bit(edge,VIEW))&&back)
   if(target){unmark();target.click()}
   return
  }
  let el=nodes.includes(document.activeElement)?document.activeElement:
   nodes.find(b=>b.getAttribute('aria-pressed')==='true'&&b.id!=='sound')||nodes[0]
  if(move)el=navigate(nodes,el,dir)
  highlight(el,move)
  if(bit(edge,A))el.click()
 }
 function poll(now,dt){
  if(typeof navigator.getGamepads!=='function'){disconnectPad('unsupported');return}
  let list
  try{list=Array.from(navigator.getGamepads()||[])}catch{disconnectPad('blocked');return}
  const pad=selectPad(list)
  if(!pad){disconnectPad(list.some(p=>p?.connected!==false&&p&&p.mapping!=='standard')?'nonstandard':'idle');return}
  if(pad.index!==index){
   previous=blocked=0;index=pad.index
   waitForCenter=playing&&veil.hidden
  }
  setStatus('connected')
  const raw=buttons(pad,previous),edge=raw&~previous
  blocked&=raw;previous=raw
  const held=raw&~blocked
  const [x,y]=stickPair(pad.axes,0,.18,1)
  const [rx,ry]=stickPair(pad.axes,2,.16,1.55)
  if(document.hidden||document.hasFocus?.()===false){
   resetPad();waitForCenter=true;return
  }
  if(waitForCenter){
   if(!x&&!y&&!rx&&!ry)waitForCenter=false
   else if(!edge)return
   else waitForCenter=false
  }
  if(!active){
   if(!edge&&!x&&!y&&!rx&&!ry)return
   active=true;touch=false
  }
  if(!playing||!veil.hidden||exhibit){
   moveX=moveY=0;slot=-1;tracking=false
   menus(now,dt,held,edge,x,y,ry)
   return
  }
  unmark()
  if(bit(edge,START)){pause();return}
  if(bit(edge,VIEW)){tacticalHelp();return}
  const self=players[me]
  if(entry>0||!self||self.dead){resetPad();return}
  moveX=x;moveY=-y
  if(rx||ry){
   tracking=false;focusId=-1
   yaw+=rx*3.5*dt
   pitch=clamp(pitch+ry*2.2*dt,-.42,1.04)
  }else if(bit(edge,R3)){
   cycleEnemy();tracking=focusId>=0
  }
  const pressed=fire.findIndex(n=>bit(edge,n))
  if(pressed>=0){slot=pressed;tap=slot}
  else if(slot<0||!bit(held,fire[slot]))slot=fire.findIndex(n=>bit(held,n))
  if(bit(edge,A))jump=true
  if(bit(edge,B))dash=true
  if(bit(edge,X))scan=true
  if(bit(edge,Y))skill=true
  if(bit(edge,UP))link=true
 }
 function apply(q){
  if(!active||!veil.hidden||entry>0||document.hidden||document.hasFocus?.()===false)return
  const held=previous&~blocked
  if(!q.u&&!q.v){q.u=moveX;q.v=moveY}
  if(!q.f&&slot>=0){q.f=true;q.slot=slot}
  if(bit(held,LB))q.guard=true
  if(bit(held,L3))q.low=true
 }
 return {poll,apply,reset:resetPad,
  get active(){return active},
  get tracking(){return active&&tracking&&focusId>=0},
  get connected(){return status==='connected'},
  get status(){return status}}
})()
