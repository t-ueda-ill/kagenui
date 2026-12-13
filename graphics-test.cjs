// node graphics-test.cjs — no GPU, browser storage or physical controller needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
const storage=new Map(),listeners={},nodes=new Map()
class Element {
 constructor(id='',textContent='',left=0,top=0){
  Object.assign(this,{id,textContent,left,top,attrs:{},children:[],hidden:false})
 }
 getContext(){return ctx}
 addEventListener(){}
 getClientRects(){return [{}]}
 getBoundingClientRect(){return {left:this.left,top:this.top,width:88,height:42}}
 contains(el){return this.children.includes(el)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 removeAttribute(k){delete this.attrs[k]}
 focus(){document.activeElement=this}
 click(){this.onclick?.()}
 set innerHTML(s){
  this.children=[];this.html=s
  if(!s.includes('class="visual-options"'))return
  for(const [,text] of s.matchAll(/<button type="button">([^<]+)<\/button>/g)){
   const n=this.children.length
   this.children.push(new Element('',text,(n%3)*90,Math.floor(n/3)*50))
  }
 }
 append(el){el.top=120+this.children.length*45;this.children.push(el)}
 querySelector(){return null}
 querySelectorAll(sel){return sel==='.visual-options button'?this.children.slice(0,6):this.children}
}
const document={
 getElementById(id){if(!nodes.has(id))nodes.set(id,new Element(id));return nodes.get(id)},
 createElement:()=>new Element(),addEventListener:(key,fn)=>(listeners[key]??=[]).push(fn)
}
const media={matches:false,addEventListener(k,fn){this.change=fn}}
const memory={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const THREE=require('./dist/t.js')
let count=0
function check(v,message){assert(v,message);count++}
function boot(localStorage=memory){
 nodes.clear()
 for(const k of Object.keys(listeners))listeners[k]=[]
 document.getElementById('veil').hidden=true
 const env=vm.createContext({localStorage,document,window:{matchMedia:()=>media},navigator:{},Image:class{},
  THREE,innerWidth:1280,innerHeight:720,devicePixelRatio:2,requestAnimationFrame:noop,noop,check,media,listeners,console})
 for(const src of ['gamepad','game'])vm.runInContext(fs.readFileSync('dist/'+src+'.js','utf8'),env,{filename:src+'.js'})
 return code=>vm.runInContext(code,env)
}
function controls(){
 check(graphics.preset==='auto'&&!reduceEffects(),'factory defaults')
 $('graphics').click()
 const prefs=panel.querySelectorAll('.visual-options button')
 check(prefs.length===6&&prefs[0].getAttribute('aria-pressed')==='true','initial selection')
 media.matches=true;media.change()
 check(reduceEffects()&&$('graphic-state').textContent.includes('軽減：オン'),'system motion changes')
 const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
 navigator.getGamepads=()=>[pad]
 let now=0
 const push=n=>{for(const pressed of [true,false]){pad.buttons[n].pressed=pressed;controller.poll(now+=16,.016)}}
 push(15);push(0)
 check(graphics.preset==='eco'&&prefs[1].getAttribute('aria-pressed')==='true','D-pad then A selects eco')
 push(1)
 check(veil.hidden&&document.activeElement===$('graphics'),'B closes title settings and restores focus')
 const r=software()
 renderer=r;cam=new THREE.PerspectiveCamera()
 resize()
 check($('world').width===960&&$('world').height===540,'canvas low resolution backing buffer')
 check(ui.width===1280&&ui.height===720,'HUD remains at logical resolution')
 renderer={isWebGLRenderer:true,setPixelRatio(v){this.ratio=v},setSize:noop,render:noop}
 begin();entry=0
 weather(.016)
 check(!dust.visible&&climate.flash.intensity===0,'reduced motion suppresses weather and flash')
 pause()
 panel.children.find(b=>b.textContent==='描画設定').click()
 const options=panel.querySelectorAll('.visual-options button')
 options[5].click();weather(.016)
 check(!reduceEffects()&&dust.visible&&dust.geometry.drawRange.count===150,'override OS and cap particles')
 options[2].click()
 check(renderer.ratio===2&&dust.geometry.drawRange.count===600,'WebGL high detail applied')
 check(worldRatio(8192,8192,true)**2*8192**2<=6220801,'large surface budget')
 check(playing&&paused&&time===DURATION&&score.every(s=>s===0),'no match progress in settings')
 let stopped=false
 for(const fn of listeners.keydown)fn({code:'Escape',preventDefault:noop,stopPropagation(){stopped=true}})
 check(stopped&&!veil.hidden&&paused&&panel.children.some(b=>b.textContent==='再開'),'Esc returns to pause')
}
boot()('('+controls+')()')
boot()("check(graphics.preset==='high'&&graphics.motion==='normal'&&!reduceEffects(),'persistent preferences')")
storage.set('kagenui-graphics-v1','{')
boot()("check(graphics.preset==='auto'&&graphics.motion==='system','malformed data fallback')")
storage.set('kagenui-graphics-v1','{"preset":4,"motion":"false"}')
boot()("check(graphics.preset==='auto'&&graphics.motion==='system','unknown values ignored')")
const denied=()=>{throw Error('Storage denied')}
boot({getItem:denied,setItem:denied})("graphicsMenu();panel.children[1].click();check(graphics.preset==='eco'&&$('graphic-state').textContent.includes('保存不可'),'private storage fallback')")
console.log(count+' graphics preference checks passed')
