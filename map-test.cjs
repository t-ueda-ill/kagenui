// node map-test.cjs — deterministic geometry tests, no git history or browser required.
// These exercise real scene graphs with a stub renderer, not GPU performance.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
const document={getElementById:()=>({getContext:()=>ctx,addEventListener:noop}),addEventListener:noop}
const sandbox={document,window:{},navigator:{},Image:class{},THREE:require('./dist/t.js'),console,Math,assert,
 innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop}
const src=fs.readFileSync(path.join(__dirname,'dist/game.js'),'utf8')
new Function(...Object.keys(sandbox),src+'\n;('+run+')()')(...Object.values(sandbox))
function run(){
 let state=0x5eed
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 // Reference: full scan of all rectangles from the original 1abaa2d build.
 function oldRay(x,y,z,dx,dy,dz,limit,pad=0){
  let ix=1/(dx||1e-10),iz=1/(dz||1e-10),iy=1/(dy||1e-10)
  for(const b of blocks){
   let l=(b.x-x-b.w/2-pad)*ix,r=(b.x-x+b.w/2+pad)*ix,f=(b.z-z-b.d/2-pad)*iz,g=(b.z-z+b.d/2+pad)*iz,u=(-y-.05)*iy,v=(b.h+pad-y)*iy
   let near=max(0,min(l,r),min(f,g),min(u,v)),far=min(max(l,r),max(f,g),max(u,v))
   if(near<limit&&far>max(near,.00001))limit=near
  }
  return limit
 }
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 const check=(ok,msg)=>assert(ok,msg)
 for(stage=0;stage<3;stage++){
  for(let webGL of [false,true]){
   renderer.isWebGLRenderer=webGL
   setupStage()
   const start=spawn(0)
   cam.position.set(start.x,3,start.z)
   weather(.01)
   let instances=0,shown=0
   scene.traverse(m=>{if(m.isInstancedMesh)instances+=m.count;if(!webGL&&m.isMesh)instances++})
   scene.traverseVisible(m=>{if(m.isInstancedMesh)shown+=m.count;if(!webGL&&m.isMesh)shown++})
   check(shown>0&&shown<instances,'detail culling at spawn')
   check(courtDetails.some(d=>d.node.visible),'near ornaments missing')
   console.log('stage',stage,webGL?'instanced':'software','meshes or instances before frustum culling',shown,'/',instances)
  }
  for(let i=0;i<4;i++){
   const p=spawn(i)
   check(surface(p.x,p.z,1.5)===0,'spawn overlap')
   for(let j=18;j<=45;j+=.25)check(surface(p.x,Math.sign(p.z)*j,.5)===0,'spawn blocked')
  }
  for(let x of [-24,0,24])for(let z of [-18,0,18]){
   if(!x&&!z&&stage===1)continue
   check(surface(x,z,.45)===0,'blocked '+[stage,x,z])
  }
  for(let i=0;i<blocks.length;i++){
   const b=blocks[i]
   for(let j=0;j<i;j++){
    const c=blocks[j]
    check(abs(b.x-c.x)>=(b.w+c.w)*.5||abs(b.z-c.z)>=(b.d+c.d)*.5,'overlap '+[stage,i,j])
   }
  }
  let n=0,m=0
  if(stage===2)for(const [x,z] of lava)check(surface(x,z,.4)===0,'vent inside a platform '+[x,z])
  for(let i=0;i<25000;i++){
   let [x,z]=[random()*120-60,random()*120-60],pad=random()*.5,y=0
   for(const b of blocks)if(abs(x-b.x)<=b.w/2+pad&&abs(z-b.z)<=b.d/2+pad)y=max(y,b.h)
   check(surface(x,z,pad)===y,'surface');n++
   const args=[x,random()*8,z,random()*2-1,random()*.3-.15,random()*2-1,random()*128,pad]
   check(ray(...args)===oldRay(...args),'ray');m++
  }
  const edge=Math.floor(ARENA_LIMIT)
  let valid=0,vis=new Set,queue=[[0,18]]
  for(let x=-edge;x<=edge;x++)for(let z=-edge;z<=edge;z++)if(!surface(x,z,.33))valid++
  while(queue.length){
   const [x,z]=queue.pop(),id=(x+edge)*(2*edge+1)+(z+edge)
   if(abs(x)>edge||abs(z)>edge||vis.has(id)||surface(x,z,.33))continue
   vis.add(id)
   for(let v of [-1,1])queue.push([x+v,z],[x,z+v])
  }
  check(valid===vis.size,'unreachable area: '+(valid-vis.size))
  let corners=0
  for(let x of [-1,1])for(let z of [-1,1])for(let j=0;j<24;j++){
   const a=j*pi/12,p={...spawn(0),x:x*ARENA_LIMIT,z:z*ARENA_LIMIT}
   const [camera]=view(p,a,.1)
   check(abs(camera.x)<ARENA_HALF&&abs(camera.z)<ARENA_HALF,'edge');corners++
  }
  console.log('stage',stage,{valid,reachable:vis.size,surfaces:n,rays:m,corners})
 }
}
