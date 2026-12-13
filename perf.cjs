const fs=require('fs'),vm=require('vm'),THREE=require('three')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx}),document={getElementById:()=>({getContext:()=>ctx,addEventListener:noop}),addEventListener:noop}
const env={document,window:{},navigator:{},Image:class{},THREE,console,innerWidth:844,innerHeight:390,devicePixelRatio:1,requestAnimationFrame:noop,noop,Path2D:class{moveTo(){}lineTo(){}closePath(){}bezierCurveTo(){}},performance}
vm.runInNewContext(fs.readFileSync(process.argv[2]||'dist/game.js','utf8')+'\n('+measure+')()',env)
function measure(){
 renderer={isWebGLRenderer:true,setPixelRatio:noop,setSize:noop,render:noop}
 for(stage=0;stage<3;stage++){
  begin();entry=0;players[0].x=0;players[0].z=8
  effect([0,0,1,8,0,1,0,1,false,false,'impact',0]);draw(.016)
  let calls=0,tri=0
  scene.traverseVisible(m=>{if(!m.isMesh)return;calls++;tri+=(m.geometry.index||m.geometry.attributes.position).count*(m.isInstancedMesh?m.count:1)/3})
  console.log('mesh batches / triangles',stage,calls,tri)
 }
}
