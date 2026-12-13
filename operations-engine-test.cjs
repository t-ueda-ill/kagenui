const fs=require('node:fs'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx}),els={}
const elem=id=>els[id]??={getContext:()=>ctx,addEventListener:noop,style:{},setAttribute:noop,querySelectorAll:()=>[],focus:noop}
const document={getElementById:elem,addEventListener:noop}
const env={document,window:{},navigator:{},Image:class{},THREE:require('./dist/t.js'),console,Math,assert,innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop}
const src=['operations.js','game.js','ops-ui.js'].map(f=>fs.readFileSync('dist/'+f,'utf8')).join('\n')
new Function(...Object.keys(env),src+'\n;('+run+')()')(...Object.values(env))
function run(){
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 assert.equal(ShadowOps.ex.x,spawn(0).x);assert.equal(ShadowOps.ex.z,spawn(0).z)
 for(const m of ShadowOps.missions){
  operation=ShadowOps.make(m,0);stage=m.stage;team=[0,...m.unit];setupStage()
  for(const a of [...operation.nodes,ShadowOps.ex]){
   assert.equal(surface(a.x,a.z,.45),0,'blocking terrain '+m.title+' '+a.label)
   if(stage===2)assert(lava.every(([x,z])=>hypot(x-a.x,z-a.z)>=5.7),'hazard at point '+m.title)
  }
 }
 stage=0;team=[0,3,2,4];me=0;setupStage()
 let m=ShadowOps.missions[2]
 operation=ShadowOps.make(m,1);score=[0,0];time=DURATION;players=[0,1,2,3].map(spawn);playing=true
 buildOperationMarks();assert(operation.meshes.filter(a=>a.ring.visible).map(a=>a.label).join()==='帰')
 for(const a of operation.nodes.slice(0,2)){
  Object.assign(players[0],{x:a.x,z:a.z,y:0,safe:0})
  scanArea(0);assert(a.shown)
  assert(scanReadyIn(players[0])===8)
  step(.01);time-=8.1
 }
 assert.equal(operation.carry,2)
 Object.assign(players[0],ShadowOps.ex);step(.01);assert(finished())
 assert.equal(ShadowOps.finish(operation,score,time),1)
 let h=ShadowOps.missions[1];operation=ShadowOps.make(h,2);score=[0,0];time=DURATION;players=[0,1,2,3].map(spawn)
 const a=operation.nodes[0];Object.assign(players[0],{x:a.x,z:a.z,y:0});for(let n=0;n<70;n++)step(1/30)
 assert.equal(a.owner,0);assert(operation.points[0]>0)
 assert.equal(score[0],0);assert(!finished())
 assert(tacticalOverview().includes('>甲<'))
 operation=null;score[0]=8;assert(finished())
 console.log('Engine integration: 15 terrain-safe missions, hidden world markers, real scan/step and extraction, full map, and standard duel isolation')
}
