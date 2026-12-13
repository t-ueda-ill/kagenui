// node gamepad-test.cjs — replay standard Gamepad snapshots through the actual
// menu actions, frame loop and combat controls. No physical device required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
const listeners={},elements={}
class Element {
 constructor(id='',left=0,top=0){
  Object.assign(this,{id,left,top,attrs:{},nodes:[],hidden:false,textContent:'',scrollTop:0})
 }
 getContext(){return ctx}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(){}
 getBoundingClientRect(){return {left:this.left,top:this.top,width:70,height:24}}
 getClientRects(){return this.hidden?[]:[this.getBoundingClientRect()]}
 contains(n){return this.nodes.includes(n)}
 focus(){document.activeElement=this}
 click(){this.onclick?.()}
 set innerHTML(html){
  this.nodes=[]
  if(this.id!=='panel')return
  this.roles=[];this.arenas=[]
  if(html.includes('class=portraits')){
   this.roles=Array.from({length:5},(_,n)=>new Element('role'+n,n*100,10))
   this.arenas=Array.from({length:3},(_,n)=>new Element('map'+n,n*160,50))
   this.nodes.push(...this.roles,...this.arenas,new Element('summary',0,90))
  }
 }
 querySelectorAll(q){
  return q==='.portraits button'?this.roles:q==='.arenas button'?this.arenas:this.nodes
 }
 querySelector(){return null}
 append(n){n.top=100+this.nodes.length*40;this.nodes.push(n)}
}
const document={
 getElementById:id=>elements[id]??=new Element(id),createElement:()=>new Element(),
 addEventListener:(type,fn)=>(listeners[type]??=[]).push(fn),
 trigger:(type,e)=>listeners[type]?.forEach(fn=>fn(e)),
 hasFocus:()=>!document.blurred
}
document.getElementById('veil').hidden=true
document.getElementById('menu').nodes=['npc','online','help','sound'].map((id,i)=>{
 const b=document.getElementById(id);b.top=40*i;return b
})
const env={document,window:{},navigator:{},Image:class{},THREE:require('./dist/t.js'),console,assert,
 innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop}
vm.createContext(env)
for(const f of ['gamepad','game'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),env,{filename:f+'.js'})
vm.runInContext('('+verify+')()',env)
function verify(){
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 let checks=0,now=0
 function check(ok,msg){assert(ok,msg);checks++}
 const pad={index:1,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))}
 const press=(n,value=1)=>Object.assign(pad.buttons[n],{value,pressed:value===1})
 const tick=(ms=16)=>controller.poll(now+=ms,ms/1000)
 function push(n){press(n);tick();press(n,0);tick()}
 tick();check(controller.status==='unsupported','unsupported API')
 navigator.getGamepads=()=>{throw Error('permissions')}
 tick();check(controller.status==='blocked','denied API')
 navigator.getGamepads=()=>[]
 tick();check(controller.status==='idle','no pads')
 navigator.getGamepads=()=>[null,pad]
 pad.mapping='';tick();check(controller.status==='nonstandard','no guessing nonstandard bindings')
 pad.mapping='standard';tick()
 check(controller.connected&&!gamepadHintsActive(),'detected without hijacking PC input')
 pad.axes=[.1,.1,.08,.1];tick()
 check(!gamepadHintsActive(),'small diagonal drift ignored')
 pad.axes.fill(0)
 push(13)
 check(document.activeElement.id==='online'&&gamepadHintsActive(),'menu navigation')
 push(12);push(0)
 check(!veil.hidden&&document.activeElement.id==='role0','open selection')
 push(15);push(0)
 check(chosen===1,'choose role')
 push(13);push(15);push(0)
 check(stage===1,'choose arena')
 push(13);push(13)
 check(document.activeElement.textContent==='出撃','reach sortie')
 push(0)
 check(playing&&entry>0&&veil.hidden,'launch')
 entry=0;reset();blocks=[]
 players.forEach((p,i)=>Object.assign(p,{x:i<2?0:10,z:i%2?-14:0}))
 pad.axes=[.59,0,.88,-.6]
 const y0=yaw,p0=pitch
 tick()
 const q=control()
 check(Math.abs(q.u-.5)<1e-6&&q.v===0&&yaw>y0&&pitch<p0,'rescaled movement and camera')
 pad.axes=[1,-1,0,0];tick()
 const diagonal=control()
 check(Math.abs(Math.hypot(diagonal.u,diagonal.v)-1)<1e-6&&diagonal.v>0,'diagonal normalization')
 pad.axes.fill(0);tick()
 for(const [button,slot] of [[7,0],[5,1],[6,2]]){
  press(button);tick()
  const f=control()
  check(f.f&&f.slot===slot,'attack slot '+slot)
  tick();check(control().slot===slot,'held slot '+slot)
  press(button,0);tick();check(!control().f,'release slot '+slot)
 }
 press(7,.6);tick();control();press(7,.29);tick();check(control().slot===0,'trigger hysteresis')
 press(5);tick();check(control().slot===1,'RB central overrides held RT')
 press(5,0);tick();check(control().slot===0,'restore held trigger')
 press(7,.15);tick();check(!control().f,'release under threshold')
 for(const [button,action] of [[0,'jump'],[1,'d'],[2,'scan'],[3,'s'],[12,'link']]){
  press(button);tick();check(control()[action],action+' on press')
  tick();check(!control()[action],action+' does not repeat')
  press(button,0);tick()
 }
 for(const [button,action] of [[4,'guard'],[10,'low']]){
  press(button);tick();control();tick();check(control()[action],action+' hold')
  press(button,0);tick();check(!control()[action],action+' release')
 }
 yaw=0;pitch=.115;push(11);follow(.01)
 check(controller.tracking&&focusId===1,'explicit R3 focus')
 push(11);follow(.01);check(focusId===3,'R3 cycle')
 pad.axes[2]=-.8;tick();follow(.01)
 check(focusId<0&&!controller.tracking,'manual stick releases focus')
 pad.axes.fill(0);tick()
 push(8);check(tacticalSheetOpen&&paused,'view opens map')
 push(8);check(!tacticalSheetOpen&&!paused,'view closes map')
 push(9);check(paused&&!veil.hidden,'start pause')
 push(9);check(!paused&&veil.hidden,'start resume')
 push(9);push(1);check(!paused&&!control().d,'B to return without dash')
 press(5);tick();control();push(9);push(9)
 check(!control().f,'held input across pause blocked')
 press(5,0);tick()
 document.blurred=true;press(5);tick()
 check(!control().f,'ignore background input')
 document.blurred=false;tick();check(!control().f,'background edge not replayed')
 press(5,0);tick()
 document.trigger('keydown',{code:'KeyW'})
 check(!gamepadHintsActive()&&!controller.tracking,'keyboard regains HUD and free aim')
 press(5);loop(now+16)
 check(gamepadHintsActive()&&players[0].slot===1,'central attack through real frame')
 pad.connected=false;tick()
 check(paused&&!gamepadHintsActive()&&!controller.connected&&!control().f,'active disconnect cleared and paused')
 console.log(checks+' standard gamepad checks passed')
}
