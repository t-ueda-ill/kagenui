// node balance.cjs shardIndex shardCount fps seed [mode] > results.csv
const fs=require('node:fs')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
const document={getElementById:()=>({getContext:()=>ctx,addEventListener:noop}),addEventListener:noop}
let state=1
const math=Object.create(Math)
math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
const sandbox={document,window:{},navigator:{},Image:class{},THREE:require('./dist/t.js'),console,Math:math,
 innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop,seed:n=>state=n,args:process.argv.slice(2)}
let source=fs.readFileSync(process.env.GAME_SOURCE||'dist/game.js','utf8').replaceAll('i!==0&&!inputs[i]','true').replace('i===0?control():bot?', 'bot?')
new Function(...Object.keys(sandbox),source+'\n;('+run+')()')(...Object.values(sandbox))
function run(){
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 emit=noop;me=-1;W=1280;H=720
 const [part=0,count=1,fps=30,base=1,mode=0]=args.map(Number)
 const dt=1/fps
 for(stage=0;stage<3;stage++){
  team=[0,1,2,3];setupStage()
  if(!blocks.length)throw Error('missing map')
  for(let n=part;n<625;n+=count){
   team=[1,5,25,125].map(d=>Math.floor(n/d)%5)
   if(mode===1&&new Set(team).size<4)continue
   if(mode===2&&n>=10)continue
   const rev=team[1]+team[0]*5+team[3]*25+team[2]*125
   seed((base*897371+stage*93787+min(n,rev)*987613)>>>0)
   time=DURATION;score=[0,0];bolts=[];players=[0,1,2,3].map(spawn);clock=0;eruption=-1
   let ticks=0
   while(!finished()&&ticks<fps*DURATION){clock+=dt;step(dt);ticks++}
   console.log([stage,...team,...score,(ticks/fps).toFixed(3)].join(','))
  }
 }
}
