// node recon-test.cjs — gameplay, input, shared sightings and packet privacy.
// Uses the shipped client, real Three.js transforms and a mocked canvas only.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({},{get:(obj,k)=>obj[k]??(()=>ctx)})
const document={getElementById:()=>({getContext:()=>ctx,addEventListener:noop,setPointerCapture:noop}),addEventListener:noop}
const env={document,window:{},navigator:{},Image:class{},THREE:require('./dist/t.js'),console,assert,
 innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:noop,noop}
vm.runInNewContext(fs.readFileSync('dist/game.js','utf8')+'\n('+verify+')()',env)
function verify(){
 renderer={setPixelRatio:noop,setSize:noop,render:noop}
 let checks=0
 function check(ok,label){assert(ok,label);checks++}
 const cmd={a:0,p:.11,u:0,v:0,aspect:1.6}
 function frozen(){
  team=[0,1,2,3];stage=0;me=0;touch=false;client=false;begin();entry=0;blocks=[]
  inputs={1:{...cmd},2:{...cmd},3:{...cmd}}
  players.forEach((p,i)=>Object.assign(p,{x:i<2?0:49,z:[0,-42,51,-52][i],safe:0}))
 }
 const frame=()=>({players,events,score,time,bolts})
 const wire=i=>JSON.parse(JSON.stringify(packetFor(i,frame())))
 const countDiamonds=()=>{
  let n=0
  ctx.strokeRect=()=>n++
  minimap()
  return n/2
 }
 frozen()
 const [p,e,ally]=players
 observe();draw(.016)
 check(!chart(0)[1]&&!chart(0)[3]&&countDiamonds()===0,'empty chart at range')
 check(!actors[1].p.visible&&!actors[1].shade.visible,'no remote actor or shadow')
 check(acquire(0,cmd)===-1&&!reachable(1),'no remote lock')
 check(wire(0).players[1].hidden&&wire(1).players[0].hidden,'packet visibility is bidirectional')
 const a=ai(p,0)
 e.x=-33
 check(JSON.stringify(ai(p,0))===JSON.stringify(a),'patrol independent of hidden positions')
 e.x=0
 onkeydown({code:'KeyQ'});step(.016)
 check(p.sweep?.count===1&&scanReadyIn(p)===12,'Q fires one limited sweep')
 check(chart(0)===chart(2)&&chart(0)[1].z===-42&&!chart(0)[1].live&&countDiamonds()===1,'team has one stationary echo')
 check(!chart(1)[0]&&!chart(3)[0],'no cross-team reports')
 check(wire(2).contacts[1].z===-42&&wire(2).players[1].hidden&&!wire(2).contacts[1].a,'snapshot, no live facing or actor')
 check(wire(1).players[0].sweep===undefined,'enemy cannot inspect sweeps')
 check(acquire(0,cmd)<0,'snapshot alone does not lock')
 e.x=10;onkeydown({code:'KeyQ'});step(.03)
 check(chart(0)[1].x===0&&scanReadyIn(p)<12,'moving target does not move echo; cooldown enforced')
 check(ai(p,0).a===0&&!ai(p,0).target,'AI walks toward echo, not live target')
 time-=ECHO_LIFE;observe()
 check(!chart(0)[1]&&!chart(2)[1]&&countDiamonds()===0,'expired echoes disappear for both')
 time-=6;e.x=0;e.z=-58;scanArea(0);observe()
 check(scanReadyIn(p)===12&&chart(0)[1].z===-58,'sweep recharges and includes range boundary')
 e.z=-28;observe()
 check(chart(0)[1].live&&acquire(0,cmd)===1&&reachable(1),'direct sight boundary')
 e.z=-28.1;observe()
 check(!chart(0)[1].live&&!reachable(1)&&acquire(0,cmd)<0,'outside sight boundary')
 e.z=-15;blocks=[{x:0,z:-8,w:6,d:2,h:6}];observe();draw(.016)
 check(!actors[1].p.visible&&!chart(0)[1].live&&!reachable(1)&&acquire(0,cmd)<0,'cover hides actor and prevents lock')
 time-=13;scanArea(0);observe()
 check(chart(0)[1].z===-15&&!chart(0)[1].live&&acquire(0,cmd)===-1,'scan through cover is snapshot only')
 Object.assign(ally,{x:7,z:-15})
 observe();draw(.016)
 check(chart(0)[1].live&&wire(0).players[1].x===0&&countDiamonds()===0,'ally grants live map contact')
 check(!actors[1].p.visible&&!reachable(1)&&acquire(0,cmd)===-1,'ally does not grant vision through cover')
 const hidden=wire(0)
 check(!hidden.players[1].sweep&&wire(1).players[0].hidden,'no reciprocal position leak')
 ally.dead=3;e.x=-1;observe()
 check(!chart(0)[1].live&&chart(0)[1].x===0&&wire(0).players[1].hidden,'loss of spotter freezes position')
 const ev=[1,-1,1,-15,0,1,0,0,false,false,'beam',1]
 const packet=packetFor(0,{...frame(),events:[ev,[1,-1,1,-15,-1,1,-15,-1,false,false,'launch',0]]})
 check(packet.events.length===1&&packet.events[0][3]===0&&packet.events[0][10]==='impact','unseen origin redacted, impact preserved')
 players=packet.players;intelligence.set(players,[packet.contacts,[]])
 draw(.016)
 check(!actors[1].p.visible&&acquire(0,cmd)===-1,'redacted guest frame draws safely')
 frozen()
 check(!chart(0).length&&!players[0].sweep,'rematch clears contacts and sweep state')
 touch=true
 for(const [w,h] of [[390,844],[844,390],[320,568],[667,320]]){
  W=w;H=h;reset()
  const {left,size,top,footer}=mapFrame()
  const x=left+size/2,y=top+size+footer/2
  ui.onpointerdown({pointerType:'touch',clientX:x,clientY:y,pointerId:55})
  const q=control()
  check(q.scan&&!q.f&&!stick&&!look&&!control().scan,'one tap no aim/movement '+w)
  check(size>60&&onChart(x,top+1)&&!onChart(x,top+size+footer+1),'touch bounds '+w)
 }
 frozen()
 // Real host decoder, no RTCPeerConnection: preserve a tap until the next simulation tick.
 const peer={i:1},ch={readyState:'open',bufferedAmount:0,send:noop}
 peers=[peer];bind(peer,ch)
 for(const bit of [true,false])ch.onmessage({data:JSON.stringify({q:{...cmd,scan:bit}})})
 step(.016)
 check(players[1].sweep?.count===1&&chart(1)[0]?.z===0&&!inputs[1].scan,'guest tap survives packet coalescing')
 let data
 ch.send=s=>data=JSON.parse(s);send(frame())
 check(data.contacts[0].z===0&&data.players[0].hidden&&!data.players[0].x,'guest receives own team chart')
 peers=[];inputs={}
 console.log(checks+' reconnaissance checks')
}
