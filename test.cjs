// Run with node test.cjs. Real Three.js transforms, no GPU, sound or network.
const vm=require('node:vm'),fs=require('node:fs')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
const document={getElementById:()=>({getContext:()=>ctx,addEventListener:noop}),addEventListener:noop}
const sandbox={document,window:{},navigator:{},Image:class{},THREE:require('./dist/t.js'),console,
 innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop}
vm.runInNewContext(fs.readFileSync(process.argv[2]||'dist/game.js','utf8')+'\n('+verify+')()',sandbox)
function verify(){
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 let checks=0,failures=[],rings=0,make=mesh
 mesh=(parent,type,color,x,y,z,w,...rest)=>{
  if(type==='ring'&&w===1.17)rings++
  return make(parent,type,color,x,y,z,w,...rest)
 }
 function check(ok,msg){checks++;if(!ok)failures.push(msg)}
 for(let k=0;k<5;k++)for(let map=0;map<3;map++){
  chosen=k;stage=map;team=[k,(k+1)%4,(k+2)%4,(k+3)%4];begin()
  check(typeof pilots==='undefined'&&entry===ENTRY,'no pilot skeleton')
  for(let t of [.1,.5,.92])entrance(0,t)
  check(time===DURATION&&players.every(a=>a.h===MAX_HP),'pre-match')
  check(shadowHand(k,.4).every(pt=>pt.every(Number.isFinite)),'thread anchors')
  players[0].safe=0;check(harm(1,0,300,0)&&players[0].dead===5,'down')
  players[0].dead=4.6;draw(.02)
  check(!actors[0].p.visible&&actors[0].rig.p.visible,'detach')
  check(!harm(1,0,MAX_HP,0)&&score[1]===1,'safe')
  players[0].dead=2;check(spectator(players[0])[0]===2,'ally')
  players[2].dead=1;check(spectator(players[0])[0]===0,'both')
  players[0].dead=1;draw(.01)
  check(spectator(players[0])[0]===0&&actors[0].rig.parts.every(g=>Number.isFinite(g.node.position.x)),'rebuild')
  players[0].dead=.08;draw(.02)
  check(actors[0].rig.parts.every(g=>g.node.position.distanceTo(g.center)<.001),'assembled')
  players[0].dead=.02;step(.03);draw(.03)
  check(!players[0].dead&&players[0].h===MAX_HP&&actors[0].p.visible&&!actors[0].rig.p.visible,'respawn')
 }
 stage=0;rings=0;begin()
 let p=players[0];p.safe=0;harm(1,0,MAX_HP,0)
 for(let i=0;i<300;i++){p.dead=5-i/60;draw(1/60)}
 console.log('halo meshes',rings)
 check(rings===0,'no pilot halo')
 p.dead=5-BREAK+.01;check(spectator(p)[0]===0,'finish break before spectating')
 p.dead=5-BREAK-.01;check(spectator(p)[0]===2,'watch after break')
 p.dead=WEAVE;check(spectator(p)[0]===0,'weave camera')
 score=[8,0];players[1].safe=0;check(!harm(0,1,100,0),'score limit')
 score=[0,0];time=0;check(!harm(0,1,100,0),'timeout')
 // COMBAT
 function arena(){
  stage=0;team=[0,1,2,3];begin();blocks=[];time=99
  players.forEach((a,i)=>Object.assign(a,{x:i<2?0:12,z:i%2?-12:0,safe:0}))
 }
 const cmd={a:0,p:0,u:0,v:0,aspect:1.6}
 arena()
 check(acquire(0,cmd)===1,'auto lock')
 blocks=[{x:0,z:-6,w:5,h:5,d:1}]
 check(acquire(0,cmd)!==1,'cover')
 blocks=[];check(acquire(0,{...cmd,a:pi})===-1,'behind')
 for(let k=0;k<5;k++)for(let s=0;s<3;s++){
  arena();team[0]=k;let a=players[0],b=players[1],w=arts[k][s]
  a.energy[s]=w.cost-1;attackSlot(0,cmd,false,s,1)
  check(!a.shot&&!bolts.length,'insufficient')
  a.energy[s]=100;b.guard=true;attackSlot(0,s===1?{...cmd,a:-Math.asin(.96/12),p:.05}:cmd,false,s,1)
  check(a.energy[s]===100-w.cost&&a.shot>0,'cost')
  if(a.wind)resolveAttack(0)
  for(let n=0;n<90;n++)advanceBolts(1/60)
  check(b.h<MAX_HP,'shoot through guard '+k+s)
  let health=[]
  for(let guard of [false,true]){
   arena();team[0]=k;players[1].z=-2;players[1].guard=guard
   players[0].energy.fill(0);attackSlot(0,cmd,false,s,1)
   resolveAttack(0)
   health.push(players[1].h)
   check(players[0].melee&&players[0].energy.every((e,n)=>e===(k===0&&s===2&&!guard&&n===0?18:0)),'free melee')
  }
  check(health[0]<health[1]&&health[1]<MAX_HP,'guard')
 }
 arena();players[2].x=1;players[2].h=30
 rescue(0,false);check(players[0].h===MAX_HP,'no accidental drain')
 rescue(0,true);check(players[2].h===85&&players[0].h===85&&players[0].energy.every(e=>!e),'share')
 arena();Object.assign(players[2],{x:1,dead:4,h:0});rescue(0,false)
 check(!players[2].dead&&players[2].h===70&&players[0].h===70,'revive')
 arena();Object.assign(players[0],{x:11,dead:4,h:0});rescue(2,true)
 check(players[0].dead===4,'leader')
 arena();players[0].energy.fill(0);step(.05)
 check(players[0].energy.every((e,i)=>e===arts[0][i].regen*.05),'recharge')
 // movement
 arena();players[1].x=0;attackSlot(0,cmd,false,1,1)
 check(players[1].h===MAX_HP,'centre does not home')
 arena();attackSlot(0,cmd,false,2,1)
 for(let n=0;n<55;n++){players[1].x+=.05;advanceBolts(1/60)}
 check(players[1].h<MAX_HP,'moving target')
 arena();blocks=[{x:0,z:-6,w:10,h:10,d:1}];attackSlot(0,cmd,false,0,1)
 for(let n=0;n<60;n++)advanceBolts(1/60)
 check(players[1].h===MAX_HP,'blocked projectile')
 arena();inputs={1:{...cmd},2:{...cmd},3:{...cmd}};players[2].h=31;link=true
 for(let n=0;n<30&&players[2].h===31;n++)step(1/60)
 check(players[0].h===86&&players[2].h===85&&players[0].energy.every(v=>v===0),'dash contact')
 arena();keys.KeyC=1;tap=0;step(.016)
 check(players[0].low&&players[0].shot>0,'low shot')
 arena();dash=true;tap=2;step(.016)
 check(players[0].cd>0&&players[0].energy[2]===22,'dash shot')
 arena();jump=true;step(.03);keys.KeyC=1;step(.01)
 check(players[0].vy<0,'descend')
 arena();players[2].dead=WEAVE-.1;players[2].x=1;players[2].h=0;rescue(0,true)
 check(players[2].dead>0,'too late')
 inputs={}
 for(stage=0;stage<3;stage++){
  begin();held=0
  for(let n=0;n<500&&!finished();n++){
   step(.04)
   if(n%24===0)draw(.04)
   updateParticles(.04);events=[]
  }
  check(players.every(a=>Number.isFinite(a.x+a.y+a.z+a.h)&&a.energy.every(v=>v>=0&&v<=100)),'bot match')
 }
 // Heavy armor, recovery and interruptions
 arena();let tank=players[2]
 harm(1,2,50,0);check(tank.h===110&&tank.reserve===12,'salvage')
 tank.guard=true;repairHull(tank,2);check(tank.h===110,'wait')
 for(let n=0;n<60;n++)repairHull(tank,1/60)
 check(tank.h===116&&tank.reserve===6,'repair rate')
 harm(1,2,5,0,true);repairHull(tank,1)
 check(tank.h===111&&tank.reserve===6,'piercing interrupts')
 tank.guard=false;repairHull(tank,3);check(tank.h===111,'guard required')
 tank.guard=true;repairHull(tank,3);check(tank.h===117&&!tank.reserve,'limited recovery')
 harm(1,2,150,0);check(tank.reserve===28,'reserve cap')
 harm(1,2,100,0);check(!tank.reserve&&tank.dead,'lost armor')
 arena();harm(1,0,20,0);check(!players[0].reserve,'ordinary armor')
 // roster
 for(let k=0;k<5;k++){
  arena();team[1]=k;harm(0,1,40,0)
  check(players[1].h===[100,96,116,88,100][k],'armor '+k)
 }
 arena();team[1]=2;players[1].buff=3;harm(0,1,40,0,true);check(players[1].h===100,'piercing')
 arena();team[0]=1;let a=players[0]
 cast(0,cmd);check(!a.dive,'ground')
 a.grounded=false;a.y=3;a.energy[1]=99;cast(0,cmd);check(!a.dive,'not full')
 a.energy.fill(100);players[1].grounded=false;players[3].dead=2;cast(0,cmd);check(!a.dive,'air target')
 players[1].grounded=true;cast(0,cmd);check(a.dive&&a.energy.every(e=>!e),'commit')
 harm(1,0,99,1);check(a.h===MAX_HP&&!a.pin,'invulnerable')
 for(let n=0;n<50&&a.dive;n++)diveStep(0,.02)
 check(!a.dive&&players[1].h===54&&!a.stun,'land')
 arena();team[0]=1;a=players[0];a.y=3;a.grounded=false;cast(0,cmd);players[1].grounded=false
 diveStep(0,.02);check(a.stun>1&&!a.dive,'miss')
 arena();team[0]=4;a=players[0];a.h=70;check(!hyper(0),'threshold');a.h--;check(hyper(0),'hyper')
 arena();team[0]=3;attackSlot(0,cmd,false,0,1)
 for(let n=0;n<50;n++)advanceBolts(.016)
 check(players[1].seal>0,'seal')
 arena();team[0]=2;players[1].z=-1.6;attackSlot(0,cmd,false,0,1)
 check(players[1].h===MAX_HP&&players[0].wind,'slow startup')
 // character mechanics
 for(let hp of [70,69]){
  arena();team[0]=4;players[0].h=hp;attackSlot(0,cmd,false,2,1)
  check(bolts.length===(hp===70?3:5),'heart count')
 }
 arena();team[0]=4;attackSlot(0,{...cmd,a:-Math.asin(.96/12),p:.05},false,1,1)
 check(players[1].stun>.7,'heart stun')
 arena();team[0]=3;players[0].low=true;attackSlot(0,{...cmd,u:1},false,0,1)
 check(players[0].kx>10&&players[0].slide>0,'slide')
 arena();players[0].seal=1;attackSlot(0,cmd,false,2,1)
 check(players[0].energy[2]===100&&!bolts.length,'sealed fire')
 arena();team[0]=2;players[1].z=-1.6;attackSlot(0,cmd,false,0,1);players[1].z=-3
 resolveAttack(0);check(players[1].h===MAX_HP,'step away')
 for(let k=0;k<5;k++){
  arena();team[0]=k;dash=true
  for(let n=0;n<15;n++)step(.02)
  check(Math.abs(-players[0].z-specs[k][3]*specs[k][4])<.001,'dash distance '+k)
 }
 arena();touch=true;yaw=0;pitch=.115;W=844;H=390
 follow(.016)
 check(focusId===1,'mobile lock')
 players[3].x=0;players[1].x=6
 follow(.016)
 check(acquire(0,control())===1,'crossing')
 cycleEnemy();check(focusId===3,'swap')
 players[3].dead=2;follow(.016)
 check(focusId===1,'retarget')
 players[1].z=10
 for(let i=0;i<32;i++)follow(.016)
 check(acquire(0,control())===1&&yaw>1.9,'turn behind')
 players[1].y=5;for(let i=0;i<30;i++)follow(.016)
 check(pitch<-.18,'height')
 blocks=[{x:3,z:5,w:8,h:10,d:1}];follow(.016)
 check(focusId===1&&acquire(0,control())===-1,'cover hold')
 for(let i=0;i<40;i++)follow(.016)
 check(focusId===-1,'cover release')
 blocks=[];players[1].y=0;players[1].z=-10;yaw=0;pitch=.1
 ui.setPointerCapture=noop
 function pressAt(x,y,id){ui.onpointerdown({pointerType:'touch',clientX:x,clientY:y,pointerId:id})}
 for(let [w,h] of [[844,390],[390,844],[667,320],[320,568]]){
  W=w;H=h;reset();follow(.016)
  pressAt(50,h-65,1);let [x,y]=pad(6);pressAt(x,y,2)
  let old=yaw;ui.onpointermove({pointerId:2,clientX:x+5,clientY:y-3})
  check(control().slot===0&&stick?.id===1&&old===yaw,'thumb drift '+w)
  pressAt(...aimPad(0),3);follow(.04)
  check(!autoCam&&yaw===old,'manual '+w)
  pressAt(...aimPad(1),4)
  check(autoCam&&focusId===1,'recapture '+w)
 }
 touch=false;reset()
 // Verify time to contact, recovery, and interruption on the simulation clock.
 for(let k=0;k<5;k++)for(let s=0;s<3;s++){
  arena();team[0]=k;players[1].z=-1.55
  inputs={1:{...cmd},2:{...cmd},3:{...cmd}}
  const p=players[0],b=players[1]
  attackSlot(0,cmd,false,s,1)
  check(p.wind&&b.h===MAX_HP,'telegraph '+k+s)
  const start=p.wind.t
  step(start-.005)
  check(b.h===MAX_HP,'early contact '+k+s)
  step(.006)
  check(b.h<MAX_HP&&!p.wind&&mobility(p)<1,'contact '+k+s)
  let damage=MAX_HP-b.h
  for(let n=0;n<65;n++)step(.02)
  check(!p.shot&&mobility(p)===1&&MAX_HP-b.h===damage,'recovered '+k+s)
  arena();team[0]=k;players[1].z=-1.55
  attackSlot(0,cmd,false,s,1);players[0].stun=.6;step(.03)
  check(!players[0].wind&&players[1].h===MAX_HP,'interrupted '+k+s)
 }
 for(let k of [2,3]){
  arena();team[0]=k
  attackSlot(0,{...cmd,a:-Math.asin(.96/12),p:.05},false,1,1)
  check(players[1].h===MAX_HP&&players[0].wind,'beam windup')
  players[1].x=4
  for(let j=0;j<18;j++)step(.02)
  check(!players[0].wind&&players[1].h===MAX_HP,'evade beam')
 }
 // Run mixed human/NPC rounds with the real pose and particle pipeline.
 for(let k=0;k<5;k++){
  arena();team=[k,(k+1)%5,(k+2)%5,(k+3)%5];setupStage();blocks=[];inputs={}
  players[1].z=-2;players[3].x=2;players[3].z=-6;entry=0
  for(let n=0;n<300&&!finished();n++){
   tap=Math.floor(n/33)%3
   step(1/60)
   if(n%10===0){draw(.075);events=[]}
  }
  check(players.every(p=>[p.x,p.h,p.z,p.y,p.shot].every(Number.isFinite))&&JSON.stringify(players).length<12000,'round '+k)
 }
 for(stage=0;stage<3;stage++){
  begin();const count=scene.children.length,old=clock
  weather(.01);const a=dust.geometry.attributes.position.array.slice()
  clock+=.4;weather(.04);const b=dust.geometry.attributes.position.array
  check(b.every(Number.isFinite)&&b.some((v,n)=>v!==a[n]),"weather motion")
  check((stage===2?1:-1)*(b[1]-a[1])>0,"wind")
  check(scene.children.length===count,"stable scene")
  check(scene.fog.density>0&&scene.children.some(m=>m.isPointLight),"stage lights")
  clock=old
 }
 // Exercise real Three.js batch objects without a hardware context.
 renderer.isWebGLRenderer=true
 document.createElement=()=>({getContext:()=>ctx})
 for(stage=0;stage<3;stage++){
  begin();draw(.016)
  check(scene.children.some(m=>m.userData.baked&&m.material.map?.isCanvasTexture),'floor texture')
  check(dust.material.map.isCanvasTexture&&dust.geometry.attributes.position.count===600,'particle sprite')
  check(scene.children.some(m=>m.isInstancedMesh&&m.count>5),'instancing')
  effect([0,0,1,8,0,1,0,-1,false,false,'impact',0])
  const bright=climate.flash.intensity;weather(.06)
  check(bright>0&&climate.flash.intensity<bright,'flash decay')
  renderScene()
  let batches=0
  scene.traverseVisible(o=>{if(o.isMesh)batches++})
  check(batches<75,'stage draw budget')
  updateParticles(2)
  for(let i=0;i<75;i++)fx.push({m:box(scene,i%2?0x33ffff:0xff2211,i,1,2,1,1,1),t:1})
  renderScene()
  const pile=effectsByShape.get(geos.box),mat=new T.Matrix4(),color=new T.Color()
  check(pile.count===75&&pile.visible,'effect overflow')
  check(fx.every(({m},i)=>{
   pile.getMatrixAt(i,mat);pile.getColorAt(i,color)
   return !m.visible&&mat.elements[12]===i&&color.getHex()===m.material.color.getHex()
  }),'instance positions and colors')
  updateParticles(2);renderScene()
  check(!pile.visible&&pile.count===0,'expired instances')
 }
 console.log(checks-failures.length,'/',checks,failures)
 if(failures.length)throw Error(failures.join(', '))
}
