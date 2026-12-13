// Production geometry smoke through the shipped build with real Three.js and a stub renderer.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
const node={getContext:()=>ctx,addEventListener:noop}
const document={getElementById:()=>Object.create(node),addEventListener:noop}
const env={document,window:{},navigator:{},Image:class{},THREE:require('./dist/t.js'),console,assert,
 innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop}
vm.runInNewContext(fs.readFileSync('dist/game.js','utf8')+'\n('+verify+')()',env)

function verify(){
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 const old=17.8,nominal=old*Math.sqrt(10)
 let checks=0
 function check(condition,label){assert(condition,label);checks++}
 function reachableGround(a,b,bound){
  const dim=Math.floor(bound),size=dim*2+1,i=(x,z)=>(z+dim)*size+x+dim
  const start=[Math.round(a.x),Math.round(a.z)],end=[Math.round(b.x),Math.round(b.z)]
  const seen=new Uint8Array(size*size),queue=[start];seen[i(...start)]=1
  for(let k=0;k<queue.length;k++){
   const [x,z]=queue[k]
   if(Math.abs(x-end[0])+Math.abs(z-end[1])<=1)return true
   for(const [u,v] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
    if(Math.abs(u)>dim||Math.abs(v)>dim||seen[i(u,v)]||surface(u,v,.44)>.35)continue
    seen[i(u,v)]=1;queue.push([u,v])
   }
  }
  return false
 }
 for(stage=0;stage<3;stage++){
  begin();entry=0
  const units=players.map(p=>({...p}))
  for(const p of units){
   check(Math.max(Math.abs(p.x),Math.abs(p.z))<=nominal+1,'spawn inside '+stage)
   check(surface(p.x,p.z,.4)<=.05,'spawn clear '+stage)
  }
  const minimumEnemy=Math.min(...units.flatMap((a,i)=>units.flatMap((b,j)=>i%2!==j%2?[Math.hypot(a.x-b.x,a.z-b.z)]:[])))
  check(minimumEnemy>=65,'recon window at start '+stage)
  const p=players[0];p.x=100;p.z=100;p.y=20;p.pin=0
  travel(p,{u:0,v:0},1/60,false,0)
  const areaRatio=(Math.abs(p.x)/old)**2
  check(areaRatio>=9.7&&areaRatio<=10.3&&Math.abs(Math.abs(p.x)-Math.abs(p.z))<.02,'actual movement area '+stage)
  check(reachableGround(units[0],units[1],Math.abs(p.x)-.5),'walkable opposing spawns '+stage)
  check(reachableGround(units[2],units[3],Math.abs(p.x)-.5),'walkable opposing spawns, south route '+stage)
  check(blocks.some(b=>Math.max(Math.abs(b.x),Math.abs(b.z))>=32),'edge contains real cover '+stage)
  console.log('stage',stage,'area ×'+areaRatio.toFixed(2),'minimum opposing spawn distance',minimumEnemy.toFixed(1),'collidable structures',blocks.length)
 }
 console.log(checks+' geometry checks')
}
