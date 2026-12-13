// Keyboard and map/guide integration against the shipped game, with canvas/DOM stubs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},fake=new Proxy({},{get:()=>()=>fake}),elements=new Map(),listeners={}
function el(){
 return {hidden:true,style:{},children:[],textContent:'',getContext:()=>fake,getClientRects:()=>[{}],
  addEventListener:noop,append(b){this.children.push(b)},focus:noop,setAttribute:noop,
  set innerHTML(t){this.html=t;this.children=[]},get innerHTML(){return this.html},
  querySelector(){return this.children.find(b=>b.className==='hot')},
  querySelectorAll(){return this.children},click(){this.onclick?.()}}
}
const document={getElementById:id=>{if(!elements.has(id))elements.set(id,el());return elements.get(id)},
 createElement:el,addEventListener:(event,fn)=>(listeners[event]??=[]).push(fn)}
const sandbox={document,window:{},navigator:{maxTouchPoints:2},Image:class{},THREE:require('./dist/t.js'),console,
 innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop,assert,listeners}
vm.runInNewContext(fs.readFileSync('dist/gamepad.js','utf8')+'\n'+fs.readFileSync('dist/game.js','utf8')+'\n('+verify+')()',sandbox)
function verify(){
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 let count=0
 function check(ok,message){assert(ok,message);count++}
 function key(code){
  let e={code,key:code==='Escape'?'Escape':'Unchecked',preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}}
  for(const listener of listeners.keydown)listener(e)
  if(!e.stopped)onkeydown(e)
  return e
 }
 begin();entry=0
 check(attackSlotFor('Digit2')===1&&attackSlotFor('Numpad2')===1,'central key mapping')
 check(attackSlotFor('Digit9')===-1,'unmapped key')
 for(const code of ['Digit2','Numpad2']){
  check(key(code).prevented,'prevent default '+code)
  check(control().slot===1,'press goes to the center '+code)
  check(control().slot===1,'held key repeats '+code)
  onkeyup({code});check(control().slot===-1,'released '+code)
 }
 check(!touch,'keyboard takes over on touchscreen PC')
 let middle=false
 ui.onpointerdown({pointerType:'mouse',clientX:600,clientY:350,button:1,preventDefault(){middle=true}})
 check(middle&&control().slot===1,'middle press, autoscroll suppressed')
 onpointerup({pointerType:'mouse'});check(control().slot===-1,'middle release')
 const size=controlSheet()
 check(size.includes('ホイール押し込み')&&size.includes('RB / R1'),'clear center attack in guide')
 key('KeyH');check(controlSheetOpen&&paused&&!veil.hidden,'H opens and pauses NPC battle')
 const exit=key('Escape')
 check(exit.stopped&&!controlSheetOpen&&veil.hidden&&!paused,'Esc does not pause twice')
 key('KeyM')
 check(tacticalSheetOpen&&paused&&panel.innerHTML.includes('112.6 × 112.6 m')&&panel.innerHTML.includes('20 m'),'M shows actual scaled map')
 check(!panel.innerHTML.includes('class="map-target"'),'opening overview does not show undiscovered enemies')
 key('KeyM');check(!tacticalSheetOpen&&veil.hidden&&!paused,'M closes overview')
 client=true;key('KeyM');check(!paused&&!veil.hidden,'online match does not pause for overview');key('Escape');client=false
 console.log(count+' keyboard and tactical UI checks')
}
