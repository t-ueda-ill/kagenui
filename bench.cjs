// Generate temporary benchmark pages only. Remove with node bench.cjs clean before packaging.
const fs=require('node:fs'),cp=require('node:child_process')
const file='dist/bench.html',frame='dist/run.html',base='dist/baseline.js'
if(process.argv[2]==='clean'){for(const f of [file,frame,base])fs.rmSync(f,{force:true});process.exit()}
fs.writeFileSync(base,cp.execFileSync('git',['show','d061462:dist/game.js']))
fs.writeFileSync(file,`<body style="margin:0;background:#121522;color:white"><iframe width=844 height=390 style="border:0"></iframe><pre style="font-size:17px"></pre>
<script>
const versions=location.search.includes('compare')?['baseline','game']:location.search.includes('pair')?['baseline','game','game','baseline']:location.search.includes('old')?['baseline']:['game']
const frame=document.querySelector('iframe'),out=document.querySelector('pre')
function next(){if(versions.length)frame.src='run.html?'+versions.shift()+(location.search.includes('diff')?'&diff':'')+(location.search.includes('raf')?'&raf':'')+'&id='+versions.length;else out.textContent+='Done'}
const shots=new Map()
onmessage=e=>{if(e.source===frame.contentWindow){
 if(e.data.data){
  const {idx,data}=e.data
  if(!shots.has(idx))shots.set(idx,data)
  else{
   const old=shots.get(idx)
   let changed=0,total=0,peak=0
   for(let i=0;i<data.length;i++){let d=Math.abs(old[i]-data[i]);total+=d;peak=Math.max(peak,d);if(d)changed++}
   out.textContent+=[idx,changed,(total/data.length).toFixed(6),peak].join(' ')+'\\n'
  }
  return
 }
out.textContent+=e.data+'\\n';if(e.data==='finished')next()}}
next()</script>`)
const index=fs.readFileSync('dist/index.html','utf8')
fs.writeFileSync(frame,index.replace('<script src="game.js"></script>',`<script>
const version=location.search.startsWith('?baseline')?'baseline':'game'
let seed=0
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
document.write('<script src="'+version+'.js"><\\/script>')
</script><script>
window.onload=()=>{
 touch=true;mute=true
 const raf=location.search.includes('raf'),count=raf?16:120
 const layers=['backdrop','world','ui'].map(id=>document.getElementById(id))
 const composited=document.createElement('canvas');composited.width=844;composited.height=390
 const c=composited.getContext('2d',{willReadFrequently:true})
 const channel=new MessageChannel()
 channel.port1.onmessage=frame
 const schedule=()=>raf?requestAnimationFrame(frame):channel.port2.postMessage(0)
 let n,intervals,drawTimes,prev,run=0,hash
 function init(){
  paused=playing=false;seed=381;stage=run;team=[0,1,2,3];clock=0;begin();entry=0;paused=true
  players[0].x=0;players[0].z=8;players[1].x=0;players[1].z=-4;players[3].z=3;players[3].x=-3
  hash=0;n=raf?-5:-30;intervals=[];drawTimes=[];schedule()
 }
 function frame(){
  const start=performance.now()
  if(n>0)intervals.push(start-prev)
  prev=start
  if(n===count){
   const total=intervals.reduce((x,y)=>x+y,0),p95=intervals.sort((a,b)=>a-b)[Math.ceil(count*.95)-1]
   const check=players.map(b=>[b.h,b.x.toFixed(2),b.z.toFixed(2)]).flat().join(',')
   parent.postMessage([version,renderer.isWebGLRenderer?'webgl':'canvas',W,H,run,(1000*count/total).toFixed(2),p95.toFixed(1),(drawTimes.reduce((a,b)=>a+b,0)/count).toFixed(2),hash,check].join(' '),'*')
   if(++run<(raf?1:3))init();else parent.postMessage('finished','*')
   return
  }
  const dt=1/60
  clock+=dt;stick={x:72,y:310,u:.44*cos(.046*n),v:.21};tap=n%17===0?0:-1
  jump=n===34;dash=n===91
  follow(dt);step(dt);events=[];draw(dt)
  if(!raf){
   for(const layer of layers)c.drawImage(layer,0,0)
   const data=new Uint32Array(c.getImageData(0,0,844,390).data.buffer)
   if(n%30===0&&location.search.includes('diff'))parent.postMessage({idx:run+'_'+n,data:new Uint8Array(data.buffer)},'*')
   if(n%30===0)for(let v of data)hash=Math.imul(hash^v,16777619)
  }
  if(n>=0)drawTimes.push(performance.now()-start)
  n++;schedule()
 }
 init()
}
</script>`))
