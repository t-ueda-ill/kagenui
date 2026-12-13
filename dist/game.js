const $=id=>document.getElementById(id),menu=$('menu'),veil=$('veil'),panel=$('panel'),ui=$('ui'),ctx=ui.getContext('2d'),T=THREE,V=T.Vector3,pi=Math.PI,{sin,cos,hypot,atan2,abs,min,max,random}=Math,clamp=(x,a,b)=>min(b,max(a,x))

let audio,mute=false
try{mute=localStorage.getItem('kagenui-muted-v1')==='1'}catch{}
function tone(f,d=.15,g=.05,end=f,type='sine'){
 if(!audio||mute)return
 let o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);a.gain.value=g;a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(audio.destination);o.start();o.stop(t+d)
}
document.addEventListener('pointerdown',()=>{if(window.AudioContext){audio??=new AudioContext();audio.resume()}},{capture:true})
const scores=['score0.mp3','score1.mp3','score2.mp3'],titles=['宵祭り・屋根走り','雪月の乱舞','火焔太鼓']
let song,volume,trackToken=0,cut=null,alerts=[],album=[]
function stopSong(){
 trackToken++
 if(song){song.stop();song.disconnect();volume.disconnect();song=null}
}
async function startSong(){
 stopSong();cut=null;alerts=[]
 if(!audio)return
 let id=trackToken,file=scores[stage],index=stage
 try{
 let buffer=await (album[index]??=fetch(file).then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)))
 if(id!==trackToken||!playing)return
 volume=audio.createGain();volume.connect(audio.destination)
 song=audio.createBufferSource();song.buffer=buffer;song.loop=true;song.connect(volume)
 volume.gain.value=mute||paused?0:.42;song.start()
 }catch{album[index]=null}
}
function mix(duck=false){
 if(!song)return
 let t=audio.currentTime,g=volume.gain;g.cancelScheduledValues(t)
 g.setTargetAtTime(mute||paused?0:duck?.095:.42,t,.025)
 if(duck&&!mute&&!paused)g.setTargetAtTime(.42,t+.46,.24)
}
function sting(k){
 if(k===4){tone(784,.24,.08,1175,'sine');tone(1568,.44,.047,2349,'triangle');k=1}
 if(!audio||mute)return
 mix(true)
 const notes=[[294,440,587,880],[659,988,1319,1976],[164,110,82,55],[1244,466,932,233]][k]
 tone(k===2?175:115,.52,.22,31)
 notes.forEach((f,j)=>{
 let t=audio.currentTime+j*[.053,.087,.098,.047][k],o=audio.createOscillator(),g=audio.createGain()
 o.type=['triangle','sine','triangle','sawtooth'][k]
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*[1.06,1.002,.47,.31][k],t+.36)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime([.12,.082,.19,.045][k],t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+(k===1?.92:.43))
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+1)
 })
}
function announce(i){
 const k=team[i]
 if(i===me){cut={k,start:clock};sting(k)}
 else alerts=[{i,k,start:clock},...alerts].slice(0,2)
}
function stripe(k,x,y,w,h,alpha,age,who){
 let C=ctx,r=roles[k],color=r[5],pic=$(k===4?'sakura':'art'),small=who!==me
 C.save();C.globalAlpha=alpha;C.translate(x,y)
 C.transform(1,-.036,0,1,0,w*.018)
 function poly(points,col){
 C.beginPath();for(let j=0;j<points.length;j+=2)C.lineTo(w*points[j],h*points[j+1]);C.closePath();C.fillStyle=col;C.fill()
 }
 poly([0,.03,.94,0,.89,.17,1,.12,.88,.57,.95,.51,.83,.99,0,1.06],color)
 poly([0,.05,.91,.015,.86,.2,.97,.145,.84,.61,.925,.54,.805,.975,0,1.035],'#110f1d')
 C.clip()
 let grad=C.createLinearGradient(0,0,w,0);grad.addColorStop(0,color);grad.addColorStop(.64,'#100c1d');grad.addColorStop(1,color)
 C.fillStyle=grad;C.fillRect(0,0,w,h*1.05)
 if(pic?.naturalWidth){
 let u=pic.naturalWidth/(k===4?1:4),dw=w*.44,sh=min(pic.naturalHeight,h*1.07/dw*u)
 C.drawImage(pic,k===4?1:k*u+1,clamp(pic.naturalHeight*[.448,.41,.401,.421,.39][k]-sh/2,0,pic.naturalHeight-sh),u-2,sh,0,0,dw,h*1.07)
 }
 poly([.405,0,.385,.33,.419,.28,.339,1.1,.9,1.1,1,0],'#0b0a18')
 if(!small){
 C.save();C.translate(w*.602,h*.5);C.rotate(age*(k===2?-.32:.44));C.globalAlpha*=.21
 C.strokeStyle=color;C.lineWidth=h*.012
 for(let r of [.44,.50,.55]){C.beginPath();for(let n=0;n<=12;n++)C.lineTo(h*r*cos(n*pi/6),h*r*sin(n*pi/6));C.stroke()}
 for(let n=0;n<36;n++){C.rotate(pi/18);C.fillStyle=color;C.fillRect(h*.56,0,h*(n%3?.038:.18),h*.01)}
 C.restore()}
 poly([.402,0,.385,.33,.419,.28,.339,1.1,.36,.6,.34,.63],color)
 for(let j=0;j<28;j++){
 let xx=((j*.619+age*1.4)%1),yy=(j*.317)%1
 if(yy>.2&&yy<.8&&xx<.75)continue
 poly([xx,yy,xx+.14,yy-.018,xx+.02,yy+.012],j%3?color:'#fff1cc')
 }
 let font=min(h*.49,w*.395/r[3].length)
 C.textAlign='center';C.fillStyle=color;C.font='bold '+min(h*.164,w*.052)+'px serif'
 C.fillText(small?(who%2===me%2?'味方　':'敵　')+r[0]:'操者　'+r[0],w*.606,h*.308)
 C.font='900 '+font+'px "Yu Mincho","Hiragino Mincho ProN",serif';C.shadowColor=color;C.shadowBlur=small?2:9;C.fillStyle='#fff6dc'
 C.fillText(r[3],w*.601,h*.77)
 C.restore()
}
function signature(k,w,h,y,t,a){
 const c=ctx,col=roles[k][5],p=min(1,t*3.8),reach=1-(1-p)**3
 c.save();c.translate(0,y);c.globalAlpha=a
 c.shadowColor=col;c.shadowBlur=8;c.lineCap='round'
 function stroke(points,weight,ink){
  c.beginPath();for(let [x,z] of points)c.lineTo(x*w,z*h)
  c.strokeStyle=ink;c.lineWidth=weight;c.stroke()
 }
 const size=clamp(h/90,1,3)
 if(k===3){
  for(let j=0;j<3;j++){
   let pts=[],row=[.005,.925,.47][j],start=[.42,.44,.88][j]
   for(let l=0;l<=16;l++){
    let u=l/16,x=start+u*reach*(1-start),z=row+.116*sin(43*l+7*j+Math.floor(t*8))+(j===2?u*.46:0)
    pts.push([x,z])
    if(l%5===2&&(j!==1||x>.76||x<.45))stroke([[x,z],[x+.033,z-.1],[x+.02,z-.14],[x+.07,z-.23]],size*.84,col)
   }
   stroke(pts,2.9*size,'#9d34ef');stroke(pts,size,'#fffaff')
  }
 }
 if(k===0){
  for(let j=0;j<7;j++){
   let path=new Path2D(),z=j%2?.91:.04
   path.moveTo(.31*w,z*h)
   let end=w*(.63+.064*j)*reach,dy=(j%2?1:-1)*(.12+.065*sin(t*10+j))*h
   path.bezierCurveTo(.58*w,z*h+dy*2,.78*w,z*h-dy,end,z*h+dy)
   path.bezierCurveTo(.73*w,z*h,.57*w,z*h+dy*3,.31*w,z*h)
   c.fillStyle=['#ff5728','#ffb52b','#fff4b7'][j%3];c.fill(path)
  }
 }
 for(let j=0;j<26;j++){
  let q=(j*.61803+t*.44)%1,r=h*(.017+.053*(.5+.5*sin(9*j)))*(1-q*.45)
  let x=(.35+.67*q)*w,z=h*((j%2?.89:.045)+(.07+.21*q)*sin(38*j+t*5))
  if(j%4===0){x=w*(.91+.08*sin(j*4+t*6));z=h*(.1+.83*q)}
  if(z>h*1.09||z<-h*.22||x>w*.44&&x<w*.78&&z>h*.04&&z<h*.85)continue
  c.save();c.translate(x,z);c.rotate(t*(k===2?3:1.8)+j);c.globalAlpha=a*(.9-q*.38)
  c.lineWidth=size*.77;c.strokeStyle=col;c.fillStyle=j%3?col:'#fff5d5'
  if(k===1){
   for(let l=0;l<6;l++){
    c.rotate(pi/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*1.9);c.moveTo(-r*.45,-r*1.29);c.lineTo(0,-r*.9);c.lineTo(r*.45,-r*1.29);c.stroke()
   }
  }else if(k===2){
   c.beginPath();for(let l=0;l<6;l++)c.lineTo(1.55*r*cos(l*pi/3),1.55*r*sin(l*pi/3));c.closePath()
   if(j%3)c.stroke();else c.fill()
  }else{c.beginPath();c.moveTo(-r*2,0);c.lineTo(r,-r*.43);c.lineTo(r*.56,r*.46);c.fill()}
  c.restore()
 }
 c.restore()
}

function cutIn(){
 alerts=alerts.filter(t=>clock-t.start<1.32)
 let w=min(W*.39,H*.36,284),h=w*.29
 alerts.forEach(({i,k,start},n)=>{let t=clock-start;if(!cut)stripe(k,0,Math.max(62,H*.12)+n*(h+6),w,h,min(1,(1.32-t)*5,t*10),t,i)})
 if(!cut)return
 let {k,start}=cut,t=clock-start
 if(t>1.28){cut=null;return}
 let a=min(1,(t+.05)/.14,(1.28-t)/.19),width=min(W*.97,H*1.54),height=min(H*.245,width*.294),y=H*.258-height*.5
 let impact=reduceEffects()?0:max(0,1-t/.28)
 let dy=k===2?impact*sin(t*101)*height*.082:0
 ctx.save();ctx.translate(0,dy)
 if(impact>0){
 let g=ctx.createLinearGradient(0,0,0,H*.46)
 g.addColorStop(0,roles[k][5]);g.addColorStop(1,'transparent')
 ctx.globalAlpha=impact*.52;ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.46);ctx.globalAlpha=1}
 stripe(k,reduceEffects()?0:-width*(1-a)**3,y,width,height,a,reduceEffects()?.3:t,me)
 if(!reduceEffects())signature(k,width,height,y,t,a)
 ctx.restore()
}
function soundIcon(){$('sound').setAttribute?.('aria-pressed',String(mute));$('sound').setAttribute?.('aria-label',mute?'音をオン':'音をオフ');$('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z '+(mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')+'"/></svg>'}soundIcon()
$('sound').onclick=()=>{
 mute=!mute
 try{localStorage.setItem('kagenui-muted-v1',mute?'1':'0')}catch{}
 mix();soundIcon();tone(660)
}
// Pixel budgets apply to the world only. The HUD, input, and visibility use CSS pixels.
const graphicsStore='kagenui-graphics-v1'
const presets=['auto','eco','high'],presetLabels=['自動','軽量','高精細']
const motionQuery=window.matchMedia?.('(prefers-reduced-motion: reduce)')
let graphics={preset:'auto',motion:'system'},graphicsClose=null,graphicsUpdate=null
try{
 const stored=JSON.parse(localStorage.getItem(graphicsStore))
 if(presets.includes(stored?.preset))graphics.preset=stored.preset
 if(['system','reduced','normal'].includes(stored?.motion))graphics.motion=stored.motion
}catch{}
const reduceEffects=()=>graphics.motion==='reduced'||(graphics.motion==='system'&&!!motionQuery?.matches)
motionQuery?.addEventListener?.('change',()=>graphicsUpdate?.())
function worldRatio(w,h,isGL){
 const dpr=clamp(Number(devicePixelRatio)||1,.5,4)
 const [ratio,pixels]=graphics.preset==='eco'?[min(.75,dpr),1152000]:
  graphics.preset==='high'?[isGL?clamp(dpr,1.5,2):1.25,isGL?6220800:3240000]:
  [isGL?min(1.5,dpr):1,isGL?3110400:2073600]
 return min(ratio,Math.sqrt(pixels/max(1,w*h)),4096/max(1,w,h))
}
function graphicsMenu(fromPause=false){
 const message=fromPause&&!paused?'<p>オンライン対戦は進行中です。</p>':''
 const close=()=>{
  graphicsClose=graphicsUpdate=null
  veil.hidden=true
  if(fromPause&&playing){pause();return}
  $('graphics').focus?.({preventScroll:true})
 }
 dialog('描画設定',message+
  '<section class="visual-options"><h3>画質</h3><div role="group" aria-label="画質">'+
  presetLabels.map(label=>'<button type="button">'+label+'</button>').join('')+
  '</div><p id="quality-desc"></p><h3>演出を抑える</h3><div role="group" aria-label="演出を抑える">'+
  ['端末に従う','オン','オフ'].map(label=>'<button type="button">'+label+'</button>').join('')+
  '</div><p>光の点滅と奥義の揺れを抑え、舞い散る花びらや雪を非表示にします。</p>'+
  '<p id="graphic-state" role="status" aria-live="polite"></p></section>',[['戻る',close]])
 graphicsClose=close
 const buttons=[...panel.querySelectorAll('.visual-options button')]
 const motions=['system','reduced','normal']
 let persistence=''
 graphicsUpdate=()=>{
  const i=presets.indexOf(graphics.preset),j=motions.indexOf(graphics.motion)
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i||n===j+3)))
  $('quality-desc').textContent=[
   '画面の大きさや解像度に合わせて描画します。',
   '3Dの解像度と粒子の数を下げます。表示が重いときに。',
   '輪郭をなめらかに描きます。処理に余裕のある端末向けです。'
  ][i]
  $('graphic-state').textContent='画質：'+presetLabels[i]+'　演出軽減：'+(reduceEffects()?'オン':'オフ')+persistence
 }
 buttons.forEach((b,n)=>b.onclick=()=>{
  const old=graphics.preset
  if(n<3)graphics.preset=presets[n]
  else graphics.motion=motions[n-3]
  try{localStorage.setItem(graphicsStore,JSON.stringify(graphics));persistence='　保存済み'}
  catch{persistence='　この画面を閉じるまで有効です（保存不可）'}
  if(old!==graphics.preset&&playing)resize()
  graphicsUpdate();tone(490)
 })
 graphicsUpdate()
}
$('graphics').onclick=()=>graphicsMenu()
document.addEventListener('keydown',e=>{
 if(graphicsClose&&!veil.hidden&&e.code==='Escape'){
  e.preventDefault();e.stopPropagation();graphicsClose()
 }
})
function dialog(title,body,actions){
 graphicsClose=graphicsUpdate=null
 if(title!=='操作一覧')controlSheetOpen=false
 if(!title.startsWith('戦場全図'))tacticalSheetOpen=false
 document.exitPointerLock?.();veil.hidden=false;panel.innerHTML='<h2 id="panel-title">'+title+'</h2>'+body
 actions.forEach(([label,fn],i)=>{let b=document.createElement('button');b.type='button';b.textContent=label;if(!i)b.className='hot';b.onclick=()=>{tone(490);fn()};panel.append(b)})
 panel.scrollTop=0;panel.focus?.({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(veil.hidden||e.key!=='Tab')return
 const available=[...panel.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),a[href],summary')].filter(el=>el.getClientRects().length)
 if(!available.length){e.preventDefault();return}
 const index=available.indexOf(document.activeElement)
 if(index<0||e.shiftKey&&index===0||!e.shiftKey&&index===available.length-1){
  e.preventDefault();available[e.shiftKey?available.length-1:0].focus()
 }
})
const ATTACK_TITLES=['左攻撃','中央攻撃','右攻撃']
const PC_ATTACK=['1 / 左クリック','2 / ホイール押し込み','3 / 右クリック']
const PAD_ATTACK=['RT / R2','RB / R1','LT / L2']
const attackSlotFor=code=>/^(?:Digit|Numpad)[123]$/.test(code)?Number(code.slice(-1))-1:-1
const controlMatrix=[
 ['移動','WASD','左スティック'],['視点','マウス','右スティック'],
 ['左攻撃',PC_ATTACK[0],PAD_ATTACK[0]],['中央攻撃',PC_ATTACK[1],PAD_ATTACK[1]],['右攻撃',PC_ATTACK[2],PAD_ATTACK[2]],
 ['跳躍','Space','A / ×'],['ダッシュ','Shift','B / ○'],['しゃがみ・下降','C','左スティック押し込み'],
 ['格闘ガード（長押し）','F','LB / L1'],['奥義','E','Y / △'],['索敵','Q','X / □'],['救援','R','十字キー上'],
 ['捕捉・切替','視界内の敵に照準を合わせる','右スティック押し込み'],
 ['戦場全図','M','View / Create'],['対戦メニュー','Esc','Menu / OPTIONS'],['操作一覧','H','メニュー → 操作一覧']
]
function controlSheet(){
 const hot=typeof gamepadHintsActive==='function'&&gamepadHintsActive()
 const status=typeof controller==='undefined'?'idle':controller?.status||'idle'
 const advice=status==='connected'?'標準配列のパッドを検出しました。':status==='nonstandard'?'標準配列として認識されないパッドには対応していません。':status==='blocked'||status==='unsupported'?'この表示環境ではパッドを利用できません。ブラウザーでゲームを直接開き直してください。':'パッドを接続したら、ゲーム画面でボタンを一度押してください。'
 return '<p class="center-help"><b>中央攻撃</b>　<kbd>2</kbd> または <kbd>ホイール押し込み</kbd><br>パッドは <kbd>RB / R1</kbd>。ホイールを回す操作ではありません。</p>'+
 '<div class="input-sheet" tabindex="0" role="region" aria-label="操作一覧"><table><thead><tr><th scope="col">操作</th><th scope="col">キー・マウス</th><th scope="col">ゲームパッド</th></tr></thead><tbody>'+
 controlMatrix.map(([name,pc,pad])=>'<tr'+(name===ATTACK_TITLES[1]?' class="featured-input"':'')+'><th scope="row">'+name+'</th><td>'+pc+'</td><td>'+pad+'</td></tr>').join('')+
 '</tbody></table></div><p class="input-note">'+advice+(hot?' 表示はパッド入力に切り替わっています。':'')+' メニューは十字キーか左スティックで移動、A / × で決定、B / ○ で戻ります。</p>'
}
let controlSheetOpen=false,tacticalSheetOpen=false
function controlsHelp(fromPause=false){
 if(controlSheetOpen)return
 const wasPlaying=playing
 if(wasPlaying&&!fromPause){reset();paused=!client&&!peers.length;mix()}
 controlSheetOpen=true
 dialog('操作一覧',controlSheet(),[['戻る',()=>{
  controlSheetOpen=false;veil.hidden=true
  if(wasPlaying&&playing){
   if(fromPause){pause();return}
   paused=false;mix();lock()
  }else if(!menu.hidden)$('inputsHelp')?.focus?.({preventScroll:true})
 }]])
}
function tacticalOverview(){
 const extent=ARENA_LIMIT,side=(extent*2).toFixed(1)
 const mark=(x,z,r,style)=>'<circle class="'+style+'" cx="'+x.toFixed(2)+'" cy="'+z.toFixed(2)+'" r="'+r+'"/>'
 const terrain=blocks.map(b=>'<rect class="map-terrain" opacity="'+Math.min(.94,.38+b.h*.054).toFixed(2)+'" x="'+(b.x-b.w/2)+'" y="'+(b.z-b.d/2)+'" width="'+b.w+'" height="'+b.d+'" rx=".55"/>').join('')
 const guides=[-40,-20,0,20,40].map(a=>'<path d="M '+a+' -56V56M-56 '+a+'H56"/>').join('')
 const known=chart(me).flatMap((p,j)=>p&&j%2!==me%2?[mark(p.x,p.z,p.live?2.1:1.7,p.live?'map-target':'map-echo')]:[]).join('')
 const party=[mark(players[me^2].x,players[me^2].z,2.1,'map-ally'),mark(players[me].x,players[me].z,2.8,'map-self')]
 const from=players[me],spawnDistance=90
 const goals=operation?operationMarkers().map(a=>'<circle cx="'+a.x+'" cy="'+a.z+'" r="3.2" fill="none" stroke="'+a.color+'" stroke-width="1.1"/><text x="'+a.x+'" y="'+(a.z-5)+'" text-anchor="middle">'+a.label+'</text>').join(''):''
 return '<div class="map-facts"><b>'+side+' × '+side+' m</b><span>移動範囲は旧版の約10倍</span><span>敵側の出撃地点まで最低 '+spawnDistance+' m</span></div>'+
 '<svg class="tactical-overview" viewBox="-60 -60 120 120" role="img" aria-label="'+maps[stage][0]+'の全図。1マスは20メートル">'+
 '<rect class="map-border" x="'+(-extent)+'" y="'+(-extent)+'" width="'+(extent*2)+'" height="'+(extent*2)+'" rx="2"/>'+
 '<g class="map-grid">'+guides+'</g>'+terrain+
 '<circle class="map-sight" cx="'+from.x+'" cy="'+from.z+'" r="'+VISION+'"/>'+goals+known+party.join('')+
 '<path class="map-ruler" d="M-52 50v3m0-1.5h20m0-1.5v3"/><text x="-42" y="48.5" text-anchor="middle">20 m</text></svg>'+
 '<p class="map-key">白：自機　水色：僚機　赤：視認中　橙：最後の反応<br>開いた時点の戦況。未発見の敵は表示しません。</p>'
}
function tacticalHelp(fromPause=false){
 if(tacticalSheetOpen||!playing||!players[me])return
 if(!fromPause){reset();paused=!client&&!peers.length;mix()}
 tacticalSheetOpen=true
 dialog('戦場全図　｜　'+maps[stage][0],tacticalOverview(),[['戻る',()=>{
  tacticalSheetOpen=false;veil.hidden=true
  if(!playing)return
  if(fromPause){pause();return}
  paused=false;mix();lock()
 }]])
}
$('inputsHelp').onclick=()=>controlsHelp()
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.matches?.('input,textarea,[contenteditable]'))return
 if(veil.hidden&&!exhibit&&e.code==='KeyH'&&(playing||!menu.hidden)){
  e.preventDefault();e.stopPropagation();controlsHelp()
 }else if(veil.hidden&&!exhibit&&e.code==='KeyM'&&playing){
  e.preventDefault();e.stopPropagation();tacticalHelp()
 }else if(controlSheetOpen&&(e.code==='KeyH'||e.code==='Escape')||tacticalSheetOpen&&(e.code==='KeyM'||e.code==='Escape')){
  e.preventDefault();e.stopPropagation();panel.querySelector('button.hot')?.click()
 }
})
const introBriefing='<div class="briefing"><b>まずは敵を見つける</b><ol><li>開幕は敵の位置がわかりません。高台や通路から近づき、遮るもののない約28m以内で敵を見つけます。</li><li>反応がなければ <strong>Q</strong>、スマホなら <strong>左上のミニマップをタップ</strong>。半径58mを索敵し、味方と結果を共有します。再使用は12秒後です。</li><li>橙の残像は最後に見えた地点で、最長7秒残ります。直接視認できる位置からロックしましょう。</li></ol></div>'
$('help').onclick=()=>dialog('作戦ガイド',introBriefing+
 '<p><b>勝利条件</b>　敵機1機で1点。先に'+WIN+'点を取るか、'+DURATION/60+'分で得点が多い組の勝利です。</p>'+
 '<p><b>PC</b>　WASD 移動、マウス 視点、Q 索敵。Space 跳躍、C しゃがみ・下降、Shift ダッシュ。攻撃は 左・中・右クリック または 1・2・3。E 奥義、F ガード、R 救援、Esc メニュー。</p>'+
 '<p><b>スマホ</b>　左半分で移動、右側をドラッグして視点操作。左上のミニマップで索敵し、捕捉・切替で視認中の敵を選択します。下段の左・中・右で攻撃。守・技・救でガード・奥義・救援。横画面推奨。</p>'+
 '<details><summary>影縫い・壁走り・格闘</summary><p>敵機の足元から伸びる影に命中すると動きを封じます。ダッシュで解除できます。空中で壁と平行に移動して壁走り。もう一度ジャンプすると壁を蹴れます。</p><p>左右の攻撃は視界内を追尾、中央は無誘導。機体ごとの間合いに入ると格闘に切り替わりゲージを使いません。金線は構え、橙線は攻撃後の減速。ガードは格闘に有効です。</p></details>'+
 '<details><summary>破損・復帰・味方の救援</summary><p>破損から'+REPAIR+'秒後に再構築。観戦中は移動・攻撃できません。Rまたは救援ボタンで味方に接触すると耐久を折半し、救援側のゲージを使います。隊長が再構築前の僚機に触れると復活できますが、相手の得点は戻りません。</p><p>金剛丸は最後の被弾から2秒後、ガード中に金色の回復可能分を修復します。貫通による損傷は対象外です。</p></details>',
 [['戻る',()=>{veil.hidden=true;$('help').focus?.({preventScroll:true})}]])
let renderer,scene,cam,W,H,actors=[],blocks=[],fx=[],dust,sky,clock=0
const colors=['#51faff','#ff5637'],names=['蒼月','朱雀','白波','紅蓮'],black=0x151329,gold=0xf8af49
function group(parent,x=0,y=0,z=0){let m=new T.Group();parent.add(m);m.position.set(x,y,z);return m}
let mats={},geos={}
function mesh(parent,type,c,x,y,z,w,h,d,lit=false){
 let g=geos[type]??=type==='box'?new T.BoxGeometry():type==='ball'?new T.IcosahedronGeometry(.5,1):type==='ring'?new T.TorusGeometry(.5,.014,5,48):new T.CylinderGeometry(type==='cone'?0:type==='roof'?.27:.5,.5,1,type==='roof'?4:10)
 let mat=mats[c+'_'+lit]??=lit?new T.MeshLambertMaterial({color:c}):new T.MeshBasicMaterial({color:c})
 let m=new T.Mesh(g,mat);parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
}
const box=(p,c,...v)=>mesh(p,'box',c,...v)
function build(studio=false){
 if(!renderer)try{renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:true})}catch{renderer=software()};scene=new T.Scene();cam=new T.PerspectiveCamera(65,1,.05,220);resize()
 scene.fog=new T.FogExp2(0xfa6740,.022);scene.add(new T.HemisphereLight(0xffeed9,0x8876ba,1.9));let l=new T.DirectionalLight(0xffda8a,2.4);l.position.set(4,7,-5);scene.add(l)
 sky=group(scene)
 scene.fog.density=.016
 if(studio)scene.fog.density=0
 else buildArena()
 team.forEach((k,i)=>actors.push(avatar(i,k)))
}
// One baked surface per arena. Geometry, shadows and pools of light share world coordinates.
// Same avatar, tile, jump and camera scales. Only the arena footprint expands.
const ARENA_LIMIT=17.8*Math.sqrt(10),ARENA_HALF=18.5*Math.sqrt(10),ARENA_SIDE=2*ARENA_HALF
const ARENA_RAIL=ARENA_LIMIT+.52,ARENA_GATE=ARENA_HALF+.5
let climate=null
// Keep the silhouette at every distance, but draw the small ornamentation
// near the camera only. WebGL batches it by court, not by individual panel.
const courtDetails=[]
function trackCourt(node,x,z,r){
 courtDetails.push({node,x,z,range2:r*r})
}
function arenaSurface(floor){
 if(!document.createElement)return
 const size=renderer.isWebGLRenderer?2048:1536,cv=document.createElement('canvas')
 cv.width=cv.height=size
 const c=cv.getContext('2d'),u=size/ARENA_SIDE
 c.translate(size/2,size/2);c.scale(u,u)
 const rnd=n=>((sin(n*73.13)*4731)%1+1)%1
 const tile=['#382b41','#436da4','#261725'][stage]
 const edge=Math.ceil(ARENA_HALF)+1
 c.fillStyle=tile;c.fillRect(-edge,-edge,2*edge,2*edge)
 for(let i=-edge;i<edge;i++)for(let j=-edge;j<edge;j++){
  let seed=i*113+j,shift=stage===0&&i%2?.5:0
  c.fillStyle='rgba(0,0,18,'+(.07+rnd(seed)*.25)+')'
  c.fillRect(i,j+shift,1,1)
  c.fillStyle=['#ffb87833','#bef6ff55','#ff67462a'][stage]
  c.fillRect(i+.02,j+shift,.94,.026)
  for(let k=0;k<3;k++){
   c.fillStyle=k%2?'#ffeeb412':'#10091e33'
   c.fillRect(i+rnd(87*seed+k)*.98,j+shift+rnd(seed+53*k)*.72,.027,.21)
  }
 }
 function pool(x,z,r,col){
  const g=c.createRadialGradient(x,z,0,x,z,r)
  g.addColorStop(0,col);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
 }
 for(let j=0;j<4;j++){
  c.rotate(pi/2)
  for(let x of [-40,-9,9,40])pool(x,-ARENA_RAIL+.7,6,['#ff712a9e','#65f7ff99','#ff522782'][stage])
 }
 // Inlaid approach tracks point home-to-centre. Broken rings mark the two
 // cross-roads and link the side courts even when the central keep is hidden.
 c.save()
 const goldLine=['#ffc279','#9bffff','#ff9054'][stage]
 c.strokeStyle=goldLine;c.lineWidth=.09
 for(let j=0;j<4;j++){
  c.rotate(pi/2)
  c.globalAlpha=.55
  for(let r of [17.6,18.05,34.5,ARENA_LIMIT]){
   c.beginPath();c.moveTo(-r,r);c.lineTo(r,r);c.stroke()
  }
  for(let x of [-10,10]){
   c.globalAlpha=.18;c.fillStyle=goldLine
   c.fillRect(x-1.9,18,3.8,28)
   c.globalAlpha=.78
   for(let t of [-1,1])c.fillRect(x+1.91*t,18,.08,28)
   for(let z of [21,29,37,45]){
    c.beginPath();c.moveTo(x-1.04,z);c.lineTo(x,z-.56);c.lineTo(x+1.04,z);c.stroke()
   }
   if(j%2===1){
    pool(x,45,6,j===3?'#4ddfff55':'#ff815555')
    for(let r of [2.6,3.04]){c.beginPath();c.arc(x,45,r,0,pi*2);c.stroke()}
   }
  }
 }
 c.restore()
 for(const {x,z,w,d,h} of blocks){
  const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2,dx=-h*.54,dz=h*1.15
  c.beginPath()
  for(let [i,j] of [[l,t],[r,t],[r,b],[r+dx,b+dz],[l+dx,b+dz],[l+dx,t+dz]])c.lineTo(i,j)
  c.closePath();c.fillStyle=stage===1?'#141c544f':'#0b031977'
  c.shadowBlur=16;c.shadowColor='#0c0525';c.fill();c.shadowBlur=0
  c.strokeStyle=['#ffa33677','#9effff9a','#ff5a197a'][stage];c.lineWidth=.085
  c.shadowColor=c.strokeStyle;c.shadowBlur=12;c.strokeRect(l,t,w,d);c.shadowBlur=0
 }
 if(stage===2)for(const [x,z] of lava)pool(x,z,5,'#ff4b00c0')
 for(let n=0;n<1300;n++){
  const x=rnd(n+6)*ARENA_SIDE-ARENA_HALF,z=rnd(n*17+86)*ARENA_SIDE-ARENA_HALF
  if(!stage){
   c.fillStyle=n%3?'#ffbb9677':'#ff7599aa'
   c.beginPath();c.ellipse(x,z,.09,.044,n,0,pi*2);c.fill()
  }else{
   c.beginPath();c.moveTo(x,z)
   for(let i=1;i<=5;i++)c.lineTo(x+i*.34*sin(n)+rnd(i+n)*.39,z+i*.34*cos(n))
   c.lineWidth=.032;c.strokeStyle=stage===1?'#a8fdff5a':'#ff62234c';c.stroke()
  }
 }
 if(renderer.isWebGLRenderer){
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  floor.material=new T.MeshBasicMaterial({map})
  floor.userData.baked=true
 }else{
  const dst=document.createElement('canvas')
  climate.surface={pixels:new Uint32Array(c.getImageData(0,0,size,size).data.buffer),dst,size}
  floor.userData.baked=true
 }
}
// Software path samples the same texture using the Three camera's world-space rays.
function paintGround(c,f){
 const surface=climate?.surface
 if(!surface)return
 const {pixels,dst,size}=surface,scale=max(1,Math.ceil(W/(graphics.preset==='eco'?540:820))),w=Math.ceil(W/scale),h=Math.ceil(H/scale)
 const g=dst.getContext('2d')
 if(dst.width!==w||dst.height!==h){
  dst.width=w;dst.height=h;surface.frame=g.createImageData(w,h)
  surface.out=new Uint32Array(surface.frame.data.buffer)
 }
 const {frame,out}=surface,m=cam.matrixWorld.elements,k=size/ARENA_SIDE
 out.fill(0)
 for(let y=0;y<h;y++){
  const v=(H/2-(y+.5)*scale)/f,dy=v*m[5]-m[9]
  if(dy>=-.0001)continue
  const depth=-(m[13]+.025)/dy
  const step=depth*scale/f*k,dx=m[0]*step,dz=m[2]*step
  let x0=(ARENA_HALF+m[12]+depth*(v*m[4]-m[8]))*k-dx*w*.5
  let z0=(ARENA_HALF+m[14]+depth*(v*m[6]-m[10]))*k-dz*w*.5
  for(let x=0;x<w;x++,x0+=dx,z0+=dz)
   if(x0>=0&&x0<size&&z0>=0&&z0<size)out[y*w+x]=pixels[(z0|0)*size+(x0|0)]
 }
 g.putImageData(frame,0,0);c.drawImage(dst,0,0,W,H)
}
function atmosphere(floor){
 const rim=new T.DirectionalLight([0xff925a,0x8dfbff,0xff5426][stage],1.55)
 rim.position.set(-6,3,-8)
 const flash=new T.PointLight(0xffcc66,0,7,1.6)
 scene.add(rim,flash)
 climate={flash,lamps:[]}
 arenaSurface(floor)
 for(let side=0;side<4;side++){
  const a=side*pi/2
  for(const x of stage===2?[-15,-10,-5,0,5,10,15]:[-9,-3.7,3.7,9])
   climate.lamps.push(new V(x*cos(a)-ARENA_GATE*sin(a),stage===2?3:stage===1?3.3:abs(x)>5?4:5,-ARENA_GATE*cos(a)-x*sin(a)))
 }
 if(stage===2)for(let [x,z] of lava)climate.lamps.push(new V(x,.3,z))
 scene.fog.color.setHex([0xda776b,0x729cd9,0xaf4437][stage])
 scene.fog.density=[.021,.024,.023][stage]
 dust.material.color.setHex([0xffc4bd,0xdaffff,0xff9b36][stage])
 dust.material.size=[.165,.103,.143][stage]
 if(renderer.isWebGLRenderer&&document.createElement){
  const sprite=document.createElement('canvas');sprite.width=sprite.height=32
  const c=sprite.getContext('2d')
  c.fillStyle='#fff';c.shadowBlur=5;c.shadowColor='#fff'
  c.beginPath();c.ellipse(16,16,stage===2?4:12,stage===0?6:12,stage===0?-.62:.32,0,pi*2);c.fill()
  Object.assign(dust.material,{map:new T.CanvasTexture(sprite),transparent:true,depthWrite:false,opacity:.86})
 }
 dust.frustumCulled=false
}
const wind=Array.from({length:600},(_,j)=>[.72+.43*sin(j*59),1+.35*sin(j*21),j*17.243%44-22,j*7.698%44-22])
function weather(dt){
 for(const d of courtDetails){
  const x=cam.position.x-d.x,z=cam.position.z-d.z
  d.node.visible=x*x+z*z<d.range2
 }
 const attr=dust.geometry.attributes.position,speed=[-1.14,-2.35,2.7][stage]
 const count=graphics.preset==='eco'?150:attr.count
 dust.geometry.setDrawRange(0,count)
 dust.visible=!reduceEffects()
 if(!dust.visible){climate.flash.intensity=0;return}
 for(let j=0;j<count;j++){
  const row=wind[j],t=clock*row[0]+j
  const y=((j*5.517+8+clock*speed*row[1])%17+17)%17
  const x=row[2]+sin(t)*(stage===1?4:1.4)
  const z=row[3]+cos(t*.7)
  // Wrap a fixed particle budget around the view in world space.
  attr.setXYZ(j,x+44*Math.round((cam.position.x-x)/44),y,z+44*Math.round((cam.position.z-z)/44))
 }
 attr.needsUpdate=true
 climate.flash.intensity*=Math.exp(-dt*12)
}
function airLight(){
 const v=new V(),eye=cam.position,c=ctx
 c.save();c.globalCompositeOperation='destination-over'
 const vignette=c.createRadialGradient(W/2,H*.46,H*.24,W/2,H*.46,hypot(W,H)*.55)
 vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'#08021981')
 c.fillStyle=vignette;c.fillRect(0,0,W,H)
 function glow(pt,col,size,alpha){
  if(eye.distanceToSquared(pt)>43*43)return
  v.copy(pt).project(cam)
  if(abs(v.x)>1.45||abs(v.y)>1.45||abs(v.z)>1||!clearPath(eye,pt))return
  const x=W*(1+v.x)*.5,y=H*(1-v.y)*.5,r=min(H*.55,size*H/max(1,eye.distanceTo(pt)))
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col+'a8');g.addColorStop(.24,col+'53');g.addColorStop(1,col+'00')
  c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const light=climate.flash
 if(light.intensity>.5)glow(light.position,'#'+light.color.getHexString(),1.8,min(.8,light.intensity*.05))
 climate.lamps.forEach((p,i)=>glow(p,['#ffad45','#88eaff','#ff6718'][stage],stage===1?3.8:2.35,reduceEffects()?.68:.68+.17*sin(i+clock*(stage===2?9:2))))
 if(!renderer.isWebGLRenderer&&dust.visible){
  const attr=dust.geometry.attributes.position
  for(let j=0;j<dust.geometry.drawRange.count;j++){
   v.fromBufferAttribute(attr,j)
   const d2=v.distanceToSquared(eye)
   if(d2<1||d2>676)continue
   v.project(cam)
   if(abs(v.x)>1||abs(v.y)>1||abs(v.z)>1)continue
   const dist=Math.sqrt(d2),r=clamp(H*.078/dist,1,4.5),x=W*(1+v.x)*.5,y=H*(1-v.y)*.5
   c.globalAlpha=(1-dist/29)*.93;c.fillStyle=['#ffcaba','#daffff','#ffb346'][stage]
   c.beginPath();c.ellipse(x,y,r,stage===1?r:stage===2?r*2:r*.49,stage===2?.25:clock+j,0,pi*2);c.fill()
  }
 }
 c.restore()
}
function buildArena(){
 const floor=box(scene,0x292039,0,-.65,0,ARENA_SIDE,1.25,ARENA_SIDE,true)
 for(let r of [7,7.35,16,34])mesh(scene,'ring',0xc37e48,0,.002,0,r,r,1).rotation.x=pi/2
 for(let i=0;i<4;i++){let p=group(scene);p.rotation.y=i*pi/2
 for(let y of [.22,.68])box(p,0x9e2018,0,y,-ARENA_RAIL,2*ARENA_RAIL,.13,.15,true)
 for(let x=-56;x<=56;x+=4){box(p,black,x,.46,-ARENA_RAIL,.28,1,.28);box(p,gold,x,1,-ARENA_RAIL,.31,.1,.31)}
 if(stage===2)continue
 p=group(p,0,0,19-ARENA_GATE)
 for(let x of [-5,5]){mesh(p,'tube',0xc32c14,x,4,-19,.8,8,.8,true);mesh(p,'tube',black,x,1,-19,.91,2,.91);mesh(p,'ball',0xffb638,x*.74,5,-19,1.1,1.7,1.1)}
 box(p,0xbe2318,0,6,-19,14,.48,.48);box(p,black,0,7.7,-19,16,.6,.97);box(p,gold,0,7.3,-19,16,.12,.84);box(p,black,0,6.7,-18.7,1.35,2,.3)}
 architecture()
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(1800),3).setUsage(T.DynamicDrawUsage));dust=new T.Points(geo,new T.PointsMaterial({color:0xffc765,size:.068}));scene.add(dust)
 scenery();atmosphere(floor)
 // The arena is rigid. Store world transforms once, including nested towers.
 scene.updateMatrixWorld()
 if(renderer.isWebGLRenderer){
  const groups=new Map()
  scene.traverseVisible(m=>{
   if(!m.isMesh||m.material.map)return
   const b=m.userData.panel||m.userData.deck
   const region=b?'_'+Math.floor(b.x/24)+'_'+Math.floor(b.z/24):''
   const key=m.geometry.id+'_'+m.material.type+region
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(m)
  })
  for(const parts of groups.values()){
   if(parts.length<2)continue
   const first=parts[0],lit=!!first.material.isMeshLambertMaterial
   const inst=new T.InstancedMesh(first.geometry,whiteMaterial(lit),parts.length)
   parts.forEach((m,i)=>{
    inst.setColorAt(i,m.material.color);inst.setMatrixAt(i,m.matrixWorld);m.removeFromParent()
   })
   if(first.userData.panel||first.userData.deck){
    inst.computeBoundingSphere()
    const {center,radius}=inst.boundingSphere
    trackCourt(inst,center.x,center.z,33+radius)
   }
   scene.add(inst)
  }
 }
 scene.matrixAutoUpdate=false
 for(const child of scene.children)if(child!==sky&&!child.isLight)child.matrixWorldAutoUpdate=false
}
function whiteMaterial(lit){
 return mats['rig'+lit]??=lit?new T.MeshLambertMaterial():new T.MeshBasicMaterial()
}
// Reuse per-geometry buffers across frames. Overflow grows instead of dropping particles.
const effectsByShape=new Map()
function batchEffects(){
 for(const inst of effectsByShape.values())inst.count=0
 for(const {m} of fx){
  if(!m.material.isMeshBasicMaterial||m.material.transparent||m.material.map||m.material.side!==T.FrontSide||m.parent!==scene)continue
  let inst=effectsByShape.get(m.geometry)
  if(!inst||inst.count===inst.instanceMatrix.count){
   const old=inst
   inst=new T.InstancedMesh(m.geometry,whiteMaterial(false),old?old.count*2:32)
   inst.count=0;inst.frustumCulled=false
   inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
   inst.setColorAt(0,m.material.color);inst.instanceColor.setUsage(T.DynamicDrawUsage)
   if(old){
    inst.instanceMatrix.array.set(old.instanceMatrix.array)
    inst.instanceColor.array.set(old.instanceColor.array)
    inst.count=old.count;old.removeFromParent();old.dispose()
   }
   effectsByShape.set(m.geometry,inst);scene.add(inst)
  }
  m.visible=false;m.matrixWorldAutoUpdate=false;m.updateMatrix()
  inst.setMatrixAt(inst.count,m.matrix);inst.setColorAt(inst.count++,m.material.color)
 }
 for(const inst of effectsByShape.values()){
  inst.visible=inst.count>0
  if(inst.visible){inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true}
 }
}
// Joint hierarchy in metres. Front is local -Z, so positive arm flexion reaches forward.
function batchRig(p){
 let groups=new Map()
 if(!renderer.isWebGLRenderer)return []
 p.traverse(m=>{
  if(!m.isMesh||m.material.map)return
  let key=m.geometry.id+'_'+m.material.type
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(m)
 })
 let batches=[]
 for(let parts of groups.values()){
  if(parts.length<3)continue
  let first=parts[0],lit=first.material.isMeshLambertMaterial
  let material=whiteMaterial(lit)
  let inst=new T.InstancedMesh(first.geometry,material,parts.length)
  inst.frustumCulled=false;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parts.forEach((part,i)=>{inst.setColorAt(i,part.material.color);part.visible=false})
  scene.add(inst);batches.push({inst,parts})
 }
 return batches
}
// Local reconstruction is staged in silhouette so nearby platforms cannot occlude the puppet.
function moonStage(k){
 const cv=$('backdrop'),art=$('horizon'),key=['moon',k,stage,W,H,art.naturalWidth].join('/')
 if(backKey===key)return
 backKey=key;cv.width=W;cv.height=H
 const c=cv.getContext('2d'),col=roles[k][5],x=W*.55,y=H*.465,r=min(H*.345,W*.42)
 c.fillStyle='#0c071c';c.fillRect(0,0,W,H)
 if(art.naturalWidth){
  c.globalAlpha=.45;c.drawImage(art,0,stage*418+4,1254,410,(W-H*3.06)/2,0,H*3.06,H);c.globalAlpha=1
 }
 const wash=c.createLinearGradient(0,0,0,H)
 wash.addColorStop(0,'#08071a');wash.addColorStop(.57,'#0908229e');wash.addColorStop(1,'#050515')
 c.fillStyle=wash;c.fillRect(0,0,W,H)
 c.save();c.translate(x,y)
 let glow=c.createRadialGradient(0,0,0,0,0,r*1.7)
 glow.addColorStop(0,col+'61');glow.addColorStop(.54,col+'3c');glow.addColorStop(1,col+'00')
 c.fillStyle=glow;c.fillRect(-2*r,-2*r,4*r,4*r)
 c.strokeStyle=col+'77';c.lineWidth=1
 for(let n of [1,1.036,1.18]){c.beginPath();c.arc(0,0,r*n,0,2*pi);c.stroke()}
 for(let j=0;j<96;j++){
  c.rotate(pi/48);c.fillStyle=j%4?col+'75':'#ffdfa3bc';c.fillRect(1.048*r,-1,j%4?r*.024:r*.064,1.6)
  if(j%8===0){c.save();c.translate(r*1.18,0);c.rotate(pi/4);c.fillRect(-4,-4,8,8);c.restore()}
 }
 c.restore()
 c.globalAlpha=.42;c.strokeStyle=col;c.lineWidth=1
 for(let n=0;n<23;n++){
  let dx=W*(.04+.923*(n*.618%1)),dy=H*(.14+.75*(n*.79%1))
  c.beginPath();c.moveTo(dx,-5);c.lineTo(dx,dy);c.stroke()
  c.save();c.translate(dx,dy);c.rotate(pi/4);c.fillStyle='#ffdaa0';c.fillRect(-2,-2,4,4);c.restore()
 }
 c.globalAlpha=1
}
function renderScene(stageFrame){
 if(stageFrame)moonStage(stageFrame.r.k)
 else panorama()
 for(let {p,batches} of [...actors,...actors.map(a=>a.rig).filter(Boolean)]){
  if(!batches.length)continue
  // Explicitly update the rig once. The renderer must not traverse it again.
  p.matrixWorldAutoUpdate=false
  if(p.visible)p.updateWorldMatrix(false,true)
  for(let {inst,parts} of batches){
   inst.visible=p.visible
   if(!inst.visible)continue
   for(let i=0;i<parts.length;i++)inst.setMatrixAt(i,parts[i].matrixWorld)
   inst.instanceMatrix.needsUpdate=true
  }
 }
 if(!stageFrame&&renderer.isWebGLRenderer)batchEffects()
 if(!stageFrame){renderer.render(scene,cam);return}
 const keep=new Set(),hidden=[]
 for(let actor of [stageFrame.rig]){
  keep.add(actor.p)
  for(let {inst} of actor.batches)keep.add(inst)
 }
 for(let child of scene.children){
  if(child.visible&&!child.isLight&&!keep.has(child)){child.visible=false;hidden.push(child)}
 }
 try{renderer.render(scene,cam)}finally{for(let child of hidden)child.visible=true}
}
const machines=['白焔','六花','金剛丸','黒羽','花鈴'],ink=0x121420,brass=0xfab950
// Chamfered sections with a raised central ridge, in local joint coordinates.
function forge(kind){
 let profile={
  cuirass:[[-.5,.27,.31],[-.23,.42,.45],[.34,.5,.5],[.5,.31,.34]],
  greave:[[-.5,.49,.49],[-.32,.5,.5],[.26,.32,.32],[.5,.27,.32]],
  blade:[[-.5,.015,.05],[.19,.5,.5],[.5,.38,.32]],
  helm:[[-.5,.28,.34],[-.15,.49,.46],[.29,.46,.5],[.5,.24,.28]],
  wedge:[[-.5,.42,.47],[-.34,.5,.5],[.29,.5,.42],[.5,.32,.32]],
  flare:[[-.5,.5,.38],[.24,.39,.5],[.5,.18,.27]]
 }[kind]
 let vs=[],faces=[],geo=new T.BufferGeometry()
 for(let [y,w,d] of profile)for(let [a,b] of [[0,-1],[.76,-.77],[1,-.34],[1,.54],[.65,.95],[-.65,.95],[-1,.54],[-1,-.34],[-.76,-.77]])vs.push(new V(w*a,y,d*b))
 let N=9,top=N*(profile.length-1)
 for(let r=0;r<top;r+=N)for(let j=0;j<N;j++){
  let l=r+j,h=r+(j+1)%N
  faces.push([l,l+N,h+N,h])
 }
 faces.push(Array.from({length:N},(_,j)=>j),Array.from({length:N},(_,j)=>top+N-1-j))
 let data=[]
 for(let face of faces)for(let j=1;j<face.length-1;j++)for(let id of [face[0],face[j],face[j+1]])data.push(...vs[id].toArray())
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3));geo.computeVertexNormals()
 geo.userData={v:vs,faces};return geo
}
function avatar(i,k=team[i]){
 let p=group(scene),root=group(p,0,1.12),body=group(root),head=group(body,0,.801,-.026)
 let shell,base
 let light=[0xff5621,0x7cffff,0xffaf23,0xd17aff,0xff438b][k],trim,dark=0x252937

 let arms=[],legs=[],tails=[],wings=[],ribs=[],coats=[],jets=[],strings=[],brush,fan,pearl
 function plate(g,t,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  geos[t]??=forge(t)
  let part=mesh(g,t,c,x,y,z,w,h,d,true);part.rotation.set(rx,ry,rz);return part
 }
 function line(g,c,x,y,z,w,h,d,rz=0){let m=box(g,c,x,y,z,w,h,d);m.rotation.z=rz;return m}
 function bearing(g,x,y,z,d,l=0){
  let m=mesh(g,'tube',ink,x,y,z,d,d*.55,d);m.rotation.z=pi/2
  for(let a of [-1,1]){
   mesh(g,'tube',trim,x+a*d*.29,y,z,d*.64,d*.08,d*.64).rotation.z=pi/2
   mesh(g,'tube',l||dark,x+a*d*.34,y,z,d*.39,d*.085,d*.39).rotation.z=pi/2
  }
 }
 function badge(g,x,y,z,w,c){
  line(g,ink,x,y,z,w,w,.032,pi/4)
  line(g,trim,x,y,z+Math.sign(z)*.018,w*.78,w*.78,.02,pi/4)
  line(g,c,x,y,z+Math.sign(z)*.032,w*.48,w*.48,.02,pi/4)
 }
 function eyelet(g,x,y,z){
  mesh(g,'ring',trim,x,y,z,.078,.078,.06)
  strings.push(group(g,x,y+.036,z))
 }
 function bloom(g,x,y,z,r){
   for(let n=0;n<5;n++){
    let a=n*2*pi/5
    plate(g,'blade',trim,x+sin(a)*r*.54,y+cos(a)*r*.54,z,r*.61,r*1.11,.011,0,0,-a)
   }
   line(g,base,x,y,z+Math.sign(z)*.007,r*.4,r*.4,.014,pi/4)
 }
 const rose=k===4,fox=k===0,ice=k===1||rose,oni=k===2,crow=k===3
 const pick=(a,b,c,d)=>[a,b,c,d][rose?1:k]
 const thigh=pick(.455,.485,.397,.49),shin=pick(.768,.735,.481,.66),heel=pick(.114,.164,.158,.174)
 const shoulder=pick(.34,.214,.38,.25),high=pick(.326,.327,.481,.355),arm=pick(.318,.29,.36,.349),fore=pick(.344,.29,.345,.372)
 const joint=pick(.122,.069,.192,.108),wide=pick(.225,.051,.31,.158),frame=0x211b29
 const lacquer=rose?0xe13064:pick(0xbf1826,0x407bbb,0x971d19,0x653384)
 shell=pick(0xfff4d9,0xe2faff,0x352634,0x372847);base=pick(0x761528,0x1f4073,0x461822,0x170f26)
 if(rose){shell=0xfff6ee;base=0x711139}
 trim=ice&&!rose?0x88dcff:0xf1a637
 const white=pick(0xfff8ea,0xf5ffff,0xffdc86,0x995ac2)
 const mid=rose?0xf17091:pick(0xc48340,0x549dd5,0x9b5723,0x634272)
 const P=(g,c,x,y,z,w,h,d,rz=0,type='blade',rx=0,ry=0)=>plate(g,type,c,x,y,z,w,h,d,rx,ry,rz)
 const W=(g,c,x,y,z,w,h,d,rz=0)=>P(g,c,x,y,z,w,h,d,rz,'wedge')
 const point=(g,c,x,y,z,w,h,d,rz=0)=>P(g,c,x,y,z,w,h,d,rz,'blade',pi)
 const cut=(g,c,x,y,z,w,h,d,rz=0)=>P(g,c,x,y,z,w,h,d,rz,'flare')
 const spine=pick(.144,.092,.221,.098)
 head.position.set(0,high+pick(.211,.188,.195,.172),crow?-.085:-.026)
 W(body,ink,0,high+.064,0,spine*.76,.199,spine*.74)
 W(body,frame,0,high-.014,0,shoulder*2+.01,.092,.105)
 W(root,ink,0,0,0,joint*2+.111,.139,.192)
 W(body,frame,0,high*.42,0,spine,high*.91,spine*.89)
 P(body,shell,0,high-.053,0,shoulder*1.56,high*.69,shoulder*.79,0,'cuirass')
 P(head,oni?lacquer:ink,0,0,0,pick(.164,.144,.224,.171),pick(.217,.18,.24,.231),pick(.19,.17,.24,.201),0,'helm')
 if(crow){
  P(head,shell,0,.025,.041,.336,.26,.313,0,'flare')
  P(head,ink,0,-.082,-.163,.082,.271,.099,0,'blade',.85)
 }
 for(let s of [-1,1]){
  if(fox)point(head,shell,s*.075,.135,0,.071,.243,.064,s*.234)
  if(oni){
   let horn=group(head,s*.061,.049,-.072)
   for(let j=0;j<6;j++){
    let a=s*(.99-j*.29),l=.046
    let node=group(horn);node.rotation.z=-a
    let d=.071-j*.01
    if(j===5)point(node,trim,0,.032,0,d,.073,d)
    else W(node,trim,0,l/2,0,d,l*1.36,d)
    horn=group(horn,l*sin(a),l*cos(a),0)
   }
  }
  if(ice)for(let j=0;j<3;j++)point(head,mid,s*(.011+j*.052),.117-j*.021,-.02,.048,.224-j*.031,.058,s*(.076+.373*j))
  let hip=group(root,joint*s,0),knee=group(hip,0,-thigh),foot=group(knee,0,-shin)
  legs.push({hip,knee,foot,s})
  let L=pick(.146,.095,.231,.115)
  W(hip,ink,0,-thigh*.49,0,L*.91,thigh,L)
  P(hip,shell,0,-thigh*.42,0,L*1.13,thigh*.8,L*1.2,0,'cuirass')
  W(knee,frame,0,-shin*.49,0,L*.68,shin,L*.68)
  P(knee,ink,0,0,0,L,.137,L,0,'helm')
  if(fox){
   cut(knee,shell,.026*s,-.362,0,.296,.695,.28,s*.099)
   P(knee,shell,s*.114,-.464,.001,.17,.472,.233,s*.274)
  }
  if(ice)P(knee,shell,0,-.288,0,.119,.708,.114)
  if(oni)cut(knee,shell,0,-.193,0,.312,.393,.28)
  if(crow)P(knee,shell,s*.049,-.081,0,.164,.325,.148,s*.35)
  if(fox||oni)W(foot,frame,0,-heel*.39,-.039,oni?.344:.222,heel*1.17,oni?.413:.305)
  if(ice)P(foot,mid,0,-.039,-.021,.076,.248,.092,0,'blade',.23)
  if(crow)for(let q=-1;q<=1;q++)P(foot,ink,q*.066,-.096,-.102,.056,.244,.067,q*.52,'blade',.82)
  let pad=group(body,s*shoulder,high,0)
  let upper=group(body,s*shoulder,high-.033),elbow=group(upper,0,-arm),hand=group(elbow,0,-fore),prop=group(hand)
  arms.push({upper,elbow,hand,prop,s})
  let D=pick(.08,.053,.17,.065)
  W(upper,ink,0,-arm*.48,0,D,arm,D)
  W(elbow,ink,0,-fore*.5,0,D,fore,D)
  P(elbow,oni?lacquer:shell,0,-fore*.53,-.011,D*1.61,fore*.96,D*1.38,0,'greave')
  W(hand,ink,0,-.054,0,D*1.27,.135,D*1.19)

  if(ice)point(pad,shell,.007*s,0,0,.111,.199,.15,s*.62)
  if(oni)cut(upper,shell,s*.055,-.113,0,.332,.44,.413,s*.083)
  if(!rose&&(ice||crow)){
   let wing=group(body,s*(ice?.19:.148),high-.032,.123);wings.push(wing)
   for(let j=0;j<(ice?5:7);j++){
    let len=ice?.524-j*.042:.28+.18*j
    let pen=group(wing,s*.023*j,-j*.04,.027*j)
    pen.rotation.z=s*(ice?2.59-.411*j:1.85-.285*j)
    P(pen,ice?mid:base,0,-len*.46,0,ice?.116:.157,len,.091)
    for(let z of [-1,1]){
     P(pen,ice?shell:j%2?mid:shell,0,-len*.417,z*.029,ice?.086:.117,len*.856,.055)
     P(pen,ice?trim:lacquer,0,-len*.401,z*.056,ice?.052:.041,len*.66,.016)
    }
   }
  }
  if(ice&&!rose)for(let j=0;j<3;j++){
   let fin=group(root,s*.12,-.021,.084*j);fin.rotation.z=s*(.598-.125*j)
   P(fin,shell,0,-.301-j*.088,-.026,.086,.66+j*.158,.058)
   P(fin,mid,0,-.33-j*.088,0,.131,.71+j*.17,.074)
  }
  eyelet(pad,0,.062,0)
   // Optical visor, crown and masks
  let face=pick(.103,.091,.126,.166)
  if(fox){
   point(head,lacquer,s*.077,.135,-.024,.037,.173,.036,s*.234)
   P(head,shell,s*.057,.006,-.067,.068,.151,.079,-s*.24)
   P(head,trim,s*.088,-.026,.002,.051,.103,.043,s*.81)
  }
  if(ice){
   P(head,shell,.038*s,-.009,-.057,.075,.183,.088,-s*.125)
   for(let j=0;j<3;j++)point(head,white,s*(.011+j*.052),.122-j*.021,-.044,.019,.16-j*.023,.024,s*(.076+.373*j))
  }
  if(oni){
   for(let j=0;j<5;j++)P(head,frame,s*(.155+.006*j),.081-.049*j,.099,.102,.285,.141,s*(1.98-j*.267))
   point(head,white,s*.05,-.076,-.112,.031,.074,.034,s*.22)
   P(head,lacquer,s*.079,-.02,-.068,.076,.114,.089,s*.35)
   mesh(head,'ring',trim,s*.111,-.081,-.014,.058,.078,1)
  }
  if(crow){
   if(s===1)P(head,ink,0,.002,-.106,.247,.222,.102,0,'helm')
   line(head,trim,s*.081,.061,-.151,.014,.199,.021,s*.83)
   P(head,mid,s*.136,.006,-.101,.066,.162,.091,s*.33)
  }
  line(head,ink,s*.036,.002,-face,.087,.046,.026,s*.4)
  line(head,light,s*.036,.002,-face-.016,.073,.016,.013,s*.4)
  line(head,white,s*.033,.002,-face-.024,.034,.007,.007,s*.4)
  // A separate inclined breastplate and hip tassets
  if(!oni){
   P(body,crow?mid:shell,s*shoulder*.459,high-.037,-shoulder*.293,shoulder*.45,.232,.105,-s*.67)
   line(body,fox?lacquer:trim,s*shoulder*.39,high-.037,-shoulder*.293-.055,.024,shoulder*.55,.016,-s*.73)
   P(body,frame,s*spine*.42,.137,-spine*.29,.062,.191,.087,-s*.32)
   P(hip,base,s*.044,-.131,-L*.48,L*1.56,.342,.079,s*.288)
   P(hip,shell,s*.047,-.116,-L*.58,L*1.37,.313,.078,s*.288)
   line(hip,trim,s*.068,-.132,-L*.58-.039,.012,.189,.012,s*.28)
  }
  bearing(knee,0,0,0,L*1.09,mid)
  bearing(elbow,0,0,0,D*1.17,mid)
  bearing(upper,0,0,0,D*1.4)
  for(let j=0;j<3;j++){
   W(hand,oni?lacquer:frame,s*D*.42,-.086,(j-1)*D*.368,D*.63,.093,D*.31,s*.14)
   P(hand,oni?ink:dark,s*D*.31,-.143,(j-1)*D*.368,D*.39,.082,D*.274,-s*.36)
  }
  W(elbow,trim,0,-fore*.9,0,D*1.65,.028,D*1.48)
  if(fox){
   P(pad,trim,s*.012,-.023,0,.159,.337,.226,s*pi/2)
   P(pad,shell,s*.009,.015,0,.167,.333,.242,s*pi/2)
   for(let z of [-.116,.116])bloom(pad,0,.017,z,.039)
   P(elbow,shell,s*.05,-.111,0,.093,.323,.095,s*.22+pi)
   W(knee,lacquer,0,-.382,0,.148,.762,.199)
   for(let z of [-1,1]){
    P(knee,base,s*.035,-.563,z*.106,.132,.316,.078,s*.11)
    P(knee,shell,s*.065,-.453,z*.103,.137,.396,.099,s*.19)
    P(knee,shell,-s*.023,-.418,z*.101,.109,.429,.091,-s*.127)
    line(knee,trim,s*.012,-.398,z*.153,.009,.36,.01,s*.073)
    bloom(knee,s*.035,-.473,z*.157,.032)
    bloom(knee,-s*.008,-.414,z*.153,.019)
   }
   point(knee,base,0,.019,-.087,.147,.23,.11)
   point(knee,lacquer,0,.012,-.126,.089,.17,.052)
   for(let j=-1;j<=1;j++){
    W(foot,lacquer,j*.07,-.064,-.152,.064,.089,.147)
    W(foot,shell,j*.07,-.013,-.108,.064,.059,.11)
   }
   for(let j=0;j<2;j++){
    let joint=group(j?root:pad,s*(j?.151:.091),j?-.012:-.065,j?.124:.038)
    let pieces=[]
    for(let n=0;n<6;n++){
     let len=j?.185:.116,node=group(joint,0,n?-len:0)
     pieces.push(node);joint=node
     P(node,n>4?base:lacquer,0,-len/2,0,j?.106:.069,len*1.28,.028,0,n===5?'blade':'wedge')
     if(n===4)bloom(node,0,-len*.38,.019,.021)
    }
    tails.push(pieces)
   }
  }
  if(ice){
   point(elbow,shell,s*.041,-.119,0,.073,.281,.07,s*.27)
   P(knee,mid,0,-.049,-.053,.081,.197,.06)
   point(knee,shell,0,.009,-.079,.06,.151,.041)
   W(knee,shell,0,-.504,0,.051,.378,.065)
   P(foot,shell,0,.072,0,.107,.206,.116)
   badge(foot,0,.061,-.056,.05,light)
   for(let j=0;j<2;j++)point(foot,mid,(j-.5)*.071,.096,0,.037,.123,.045,(j-.5)*.54)
  }
  if(oni){
   for(let j=0;j<4;j++){
    let y=.045-j*.111,d=.282+j*.021
    W(upper,frame,s*.055,y,0,d,.144,.448,s*.074)
    W(upper,trim,s*.055,y+.05,0,d+.01,.026,.465,s*.074)
    for(let z of [-1,1])for(let q of [-1,1])line(upper,lacquer,s*.055+q*.077,y,z*.22,.019,.102,.016,s*.075)
   }
   W(upper,trim,s*.055,-.346,0,.369,.05,.463,s*.074)
   for(let j=0;j<3;j++){
    W(hip,shell,s*.044,-.029-j*.099,0,.278+j*.019,.154,.342,s*.171)
    W(hip,trim,s*.044,-.063-j*.099,0,.292+j*.019,.023,.353,s*.171)
    line(hip,lacquer,s*.045,-.025-j*.099,-.173,.028,.091,.022)
   }
   W(elbow,frame,0,-.154,0,.269,.067,.261)
   W(elbow,trim,0,-.185,0,.285,.028,.276)
   W(knee,trim,0,-.342,0,.32,.046,.303)
   point(knee,trim,0,-.019,-.107,.207,.278,.159)
   point(knee,ink,0,-.025,-.137,.168,.246,.128)
   P(knee,lacquer,0,-.234,-.129,.121,.318,.107)
   W(foot,trim,0,.006,-.045,.334,.085,.32)
   for(let q=-1;q<=1;q++)W(foot,q?lacquer:trim,q*.103,-.086,-.184,.093,.126,.192)
   for(let j=0;j<6;j++)mesh(body,'ball',j%2?lacquer:trim,.199*s,high-.059*j,-.137,.058,.086,.06)
   P(body,lacquer,s*.199,high-.413,-.148,.079,.186,.062,0,'greave')
  }
  if(crow){
   point(elbow,mid,.045*s,-.137,0,.091,.294,.103,s*.22)
   P(hip,mid,s*.075,-.282,0,.11,.404,.119,s*.22)
   P(knee,mid,0,-.045,-.065,.144,.24,.097)
   point(knee,trim,0,-.018,-.112,.086,.161,.027)
   point(knee,shell,0,-.018,-.127,.061,.121,.027)
   W(foot,frame,0,-.024,0,.104,.11,.11)
   point(foot,mid,0,.061,0,.108,.173,.118)
   for(let q=-1;q<=1;q++)P(foot,trim,q*.103,-.131,-.189,.034,.111,.037,q*.22,'blade',.28)
  }

 }
 badge(head,0,.061,-pick(.103,.091,.126,.166),.032,ice?mid:trim)
 for(let j=0;j<3;j++)W(body,j===1?base:frame,0,.061+j*high*.151,0,spine*1.19+j*.024,.053,spine*1.12)
 if(oni){
  for(let j=0;j<3;j++){
   W(body,j===0?mid:ink,0,high-.051-j*.089,0,.538-j*.067,.133,.342-j*.029)
   W(body,trim,0,high-.01-j*.089,0,.542-j*.067,.02,.352-j*.029)
  }
  bloom(body,0,high-.043,-.184,.061)
  W(root,frame,0,-.144,0,.221,.36,.31)
  W(root,trim,0,-.3,0,.22,.027,.321)
 }else{
  P(body,ice?mid:base,0,high-.091,-shoulder*.366,.131,.235,.103)
  P(body,shell,0,high-.065,-shoulder*.366-.027,.102,.187,.102)
  badge(body,0,high-.045,-shoulder*.366-.079,.056,light)
 }
 W(root,mid,0,0,0,joint*2.09,.053,.236)
 badge(root,0,0,-.123,.086,light)
 P(root,fox||oni?lacquer:mid,0,-.232,.119,.117,fox?.524:.327,.045)
 let back=shoulder*.41
 W(body,frame,0,high-.086,back,.193,.203,.126)
 for(let j=0;j<3;j++)mesh(body,'tube',[trim,ink,colors[i%2]][j],0,high-.082,back+.07+j*.013,.193-j*.049,.024,.193-j*.049).rotation.x=pi/2
 for(let s of [-1,1]){
  let nozzle=group(body,s*.075,high-.19,back+.024)
  W(nozzle,ink,0,0,0,.056,.109,.083)
  jets.push(mesh(nozzle,'cone',light,0,-.06,0,.034,.1,.035))
 }

 if(fox){
  brush=arms[1].prop
  mesh(brush,'tube',ink,0,.194,0,.067,1.11,.067)
  for(let y of [-.342,.301,.673,.759])mesh(brush,'tube',trim,0,y,0,.106,.055,.106)
  plate(brush,'wedge',base,0,.602,0,.113,.13,.116)
  plate(brush,'greave',shell,0,.846,0,.183,.167,.173,pi)
  mesh(brush,'cone',light,0,1.01,0,.182,.272,.187)
 }else if(k===1){
  fan=arms[1].prop
  for(let j=-7;j<=7;j++){
   let rib=group(fan);ribs.push(rib)
   line(rib,ink,0,.26,0,.018,.546,.02)
   plate(rib,'blade',j%2?base:shell,0,.394,.01,.089,.319,.038)
   line(rib,light,0,.478,.01,.085,.034,.049)
  }
 }else if(k===3){
  pearl=group(arms[1].prop,0,.18,0)
  mesh(pearl,'ball',light,0,0,0,.171,.171,.171)
  mesh(pearl,'ring',trim,0,0,0,.291,.291,1)
 }
 const petals=[],locks=[]
 if(fox){
  for(let s of [-1,1]){
   P(head,trim,s*.13,.11,-.116,.044,.331,.029,-s*.96)
   P(body,shell,s*.325,.38,.219,.145,.68,.096,-s*.91)
   P(body,lacquer,s*.382,.34,.251,.076,.59,.07,-s*.91)
  }
 }
 if(oni){
  for(let s of [-1,1]){
   let bank=group(body,s*.416,.664,.013)
   W(bank,frame,0,0,0,.256,.256,.74)
   W(bank,lacquer,0,.107,.02,.27,.086,.63)
   for(let j=0;j<3;j++)W(bank,trim,0,.154,.21-j*.116,.218,.02,.05)
   for(let j=0;j<5;j++){
    const d=[.265,.224,.18,.116,.061][j]
    mesh(bank,'tube',[trim,ink,0x713042,light,0xffffda][j],0,0,-.386-.051*j,d,.049,d).rotation.x=pi/2
   }
   for(let n of [-1,1])W(bank,trim,.139*n,0,-.18,.024,.16,.34)
  }
  let drum=arms[1].hand
  mesh(drum,'tube',ink,0,.021,-.69,.197,.042,.197).rotation.x=pi/2
  mesh(drum,'tube',0xb73c25,0,.021,-.73,.083,.016,.083).rotation.x=pi/2
  mesh(drum,'tube',frame,0,.021,-.234,.248,.806,.248).rotation.x=pi/2
  for(let z of [-.63,-.54,.09])mesh(drum,'tube',brass,0,.021,z,.276,.048,.276).rotation.x=pi/2
 }
 if(crow){
  let pole=arms[1].prop
  mesh(pole,'tube',ink,0,.129,0,.054,1.84,.054)
  for(let i=0;i<12;i++){
   let a=i*.126,x=.95*sin(a),y=1.04-.91*(1-cos(a))
   const edge=.113-i*.008
   W(pole,0x592d6e,x,y,0,.155,edge*1.75,.048,-a)
   line(pole,0xe488ff,x-sin(a)*edge,y-cos(a)*edge,0,.148,.038,.071,-a)
   line(pole,0xffeaff,x-sin(a)*(edge+.019),y-cos(a)*(edge+.019),0,.14,.016,.078,-a)
   line(pole,trim,x+sin(a)*edge*.78,y+cos(a)*edge*.78,0,.144,.014,.058,-a)
  }
  mesh(pole,'ring',trim,0,1,0,.203,.203,1)
  for(let s of [-1,1])P(head,0xf4e6ce,s*.068,-.038,-.135,.047,.142,.063,s*.41)
 }
 if(rose){
  for(let s of [-1,1]){
   let hair=group(head,s*.128,.077,.039);locks.push(hair)
   bloom(hair,0,0,-.101,.088)
   for(let j=0;j<8;j++){
    let t=j/7
    P(hair,j%2?0xed316a:0xff7199,s*(.085+.304*t+.075*sin(t*pi*2)),.065-t*.885,.044+t*.32,.188-.098*t,.296-.09*t,.159-.06*t,s*(.75+.63*cos(6*t)))
   }
   for(let j=0;j<4;j++){
    let wing=group(body,s*.134,.232,.125);petals.push(wing)
    P(wing,j%2?0xffbfcf:light,s*.114,.2,0,.134,.53,.045,-s*.51)
    P(wing,white,s*.111,.181,-.023,.053,.431,.03,-s*.51)
   }
   P(head,lacquer,s*.049,.065,-.081,.116,.134,.051,-s*.44)
   P(body,light,s*.036,.289,-.144,.092,.145,.048,-s*.53)
  }
  for(let j=0;j<14;j++){
   let skirt=group(root);skirt.rotation.y=j*2*pi/14
   P(skirt,j%2?lacquer:shell,0,-.109,-.186,.147,.334,.073,0,'flare',.49)
   W(skirt,trim,0,-.235,-.254,.135,.025,.058)
  }
  fan=arms[1].prop
  mesh(fan,'ring',trim,0,.11,0,.264,.178,1)
  W(fan,trim,0,.176,0,.295,.035,.054)
  P(fan,white,0,.614,0,.052,.923,.049)
  P(fan,light,0,.65,-.021,.024,.98,.025)
 }
 let shade=group(scene);mesh(shade,'tube',0x0a0817,0,.025,0,1.12,.024,4.6);mesh(shade,'ring',colors[i%2],0,.046,1.48,.63,.63,1).rotation.x=pi/2
 p.traverse(m=>{if(m.isMesh){m.userData.actor=true;m.userData.player=i}})
 return {p,locks,petals,batches:batchRig(p),thigh,shin,heel,wide,root,body,head,arms,legs,tails,wings,ribs,coats,brush,fan,pearl,shade,k,phase:0,pace:0,strings,jets}
}
function pose(r,b,dt){
 let {thigh,shin,heel,wide,root,body,head,arms,legs,coats,wings,brush,fan,ribs,tails,pearl}=r
 const k=r.k===4?1:r.k
 r.locks.forEach((o,j)=>o.rotation.set(-.22-.56*r.pace+.11*sin(clock*5),0,(j?1:-1)*.083*sin(clock*4)))
 r.petals.forEach((o,j)=>{
  const open=b.h<MAX_HP/2||b.buff||b.casting<1
  o.rotation.z=(j<4?1:-1)*(open?(j%4)*.62-.46:.67)
  o.scale.setScalar(open?1.46+.12*sin(clock*9):.38)
 })
 r.pace+=(b.run-r.pace)*(1-Math.exp(-dt*14))
 let run=r.pace,phase=r.phase+=dt*[13,6,9,8][k]*(.55+.45*run)
 let step=sin(phase)*run,up=abs(step),idle=sin(clock*3.3),drift=sin(phase*.5),dash=b.cd?1:0
 let elapsed=b.attack??2,castAge=b.casting??3
 const slot=b.slot??0,prep=b.wind?unit(1-b.wind.t/b.prep):0
 const span=(b.recover??.15)*1.32+(b.melee?.17:.115)
 let f=clamp(elapsed/span,0,1),attack=b.wind?0:sin(pi*Math.pow(f,.57))
 const sweepSide=slot===0?-1:1,stab=slot===1||r.k===4&&slot===2,thrust=stab?attack:0
 const slash=b.melee&&!stab?attack*sweepSide:0
 const brace=(b.melee?1:.74)*(b.wind?prep:b.prep?unit(1-elapsed/.065):0)
 let t=clamp(castAge/[1.04,1.22,1.17,1.27][k],0,1),power=sin(t*pi),rise=sin(pi*min(1,t*2.5)),finish=sin(pi*clamp((t-.32)/.68,0,1))
 let turn=b.side||0,back=b.reverse?-1:1
 let neutral=clamp(1-run-attack*2-power*2-dash-brace*2,0,1)
 let lean=.055*neutral+[-.43,-.075,-.245,-.31][k]*run-.38*dash

 let twist=step*[.21,.12,.3,.16][k]+turn*.18

 if(k===0){twist+=attack*.52*(b.swing||1)+.34*sin(2*pi*t);lean-=.2*attack+.35*rise}
 if(k===1){twist-=attack*.72+power*.47;lean+=.2*power}
 if(k===2){twist+=attack*.5*(b.swing||1);lean+=.23*rise-.37*finish-.115*attack}
 if(k===3){twist+=.42*attack;lean+=.43*power-.2*attack}
 twist+=sweepSide*(brace*.66-thrust*.28)+slash*(r.k===3?1.15:.57)
 lean+=brace*.21-thrust*(b.melee?.4:-.18)
 if(r.k===4){twist-=.53*slash;lean-=.19*attack}
 root.position.set(step*[.025,.062,.068,.044][k],0,0)
 root.rotation.y=k===0?2*pi*t*t*(3-2*t):0
 body.rotation.set(lean,twist,-turn*.18+step*.063)
 head.rotation.set(-.17*neutral-lean*.74+(b.aim||0)*.55-.14*rise,-.52*twist-.086*neutral,.015*idle)
 for(let {hip,knee,foot,s} of legs){
  let stride=step*s,flex=max(0,-s*cos(phase))*run
  hip.rotation.set(.126+stride*back*[.73,.2,.59,.19][k]+.22*flex,0,s*(wide*(1-.64*run))+.29*step*s*turn)
  knee.rotation.x=-.243-flex*[.82,.23,.74,.26][k]
  if(k===1||k===3){hip.rotation.x-=run*.19+.22*power;knee.rotation.x-=run*(s===1?.55:.16)+power*.33}
  if(k===2){hip.rotation.x+=.53*power;knee.rotation.x-=1.02*power}
  if(k===0){hip.rotation.x+=s*.53*power;knee.rotation.x-=.42*power}
  hip.rotation.x+=s*thrust*.32+brace*.2
  knee.rotation.x-=brace*.46+(s<0?.32:0)*thrust
  foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert()
  foot.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(-.4*flex,-s*(.33-.23*run),0)))
 }
 {
  let footY=legs.map(({hip,knee,foot})=>foot.position.clone().applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(hip.quaternion).y)
  root.position.y=heel-min(...footY)+[.16*power,.16*run+.25*power,0,.19*run+.27*power][k]
 }
 for(let {a,hem} of coats){hem.rotation.x=-.31-.32*run-.22*power+.11*sin(phase+a)*run-.24*max(0,-cos(a))*up}
 for(let {upper,elbow,hand,prop,s} of arms){
  let right=s>0,hitArm=s===(b.swing||1),sweep=sin(2*pi*f)*attack
  let x=.14,z=.14*s,e=.46,y=0
  hand.rotation.set(0,0,0);prop.rotation.set(0,0,0)
  if(k===0){
   x=(right?.1:-.17)-run*(.86+step*s*.23)+attack*(right?1.45:.47)+.71*power
   e=right?.81-.37*attack:.5+.3*attack
   z=s*(.21+.22*run+1.16*power)+(right?sweep*.96:0)
   y=right?-.84*attack*(b.swing||1):.12
   if(right)prop.rotation.set(-x-e-.28-.45*attack,0,-.57+sweep*1.7-power*.74)
  }else if(k===1){
   x=.13-step*s*.18+(right?.89*attack:.2)+power*1.31
   z=s*((right?.57:.39)+.43*run+.87*power)+(right?.76*sweep:0)
   y=right?-.97*attack+.45*sweep:0;e=right?.85:.39
   prop.quaternion.copy(upper.quaternion).multiply(elbow.quaternion).invert()
   prop.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(-.16+.32*power,.48*attack,-.34+sweep*.95-.32*power)))
  }else if(k===2){
   let jab=hitArm?attack:0
   x=.18-step*s*.54+.29*run+jab*1.23+rise*.66-finish*.31
   z=s*(.265+.22*power+finish*.69);y=s*(.24-.4*power);e=1.02-.93*jab+.63*rise-.9*finish
  }else{
   x=-.16-.46*run+(right?1.41:.48)*attack+1.52*power
   z=s*(.44+.46*run+power*.54+.14*drift)+sweep*.53
   y=s*.34*attack;e=right?.96-.66*attack:.47
   prop.rotation.x=-x-e
  }
  if(right){
   x+=brace*(slot===2?1.38:-.48)+thrust*.26
   z+=brace*.64+slash*.49
   y+=brace*.86*sweepSide-slash*.42
   e+=brace*.58-thrust*.32
   if(r.k===4){x+=.38*attack;y+=.6*thrust;prop.rotation.z+=.9*slash}
  }else{
   z-=slot===2?.65*attack:.32*brace
   x+=slot===2?.68*attack:brace*.42
  }
  let still=neutral*(b.grounded===false?0:1)
  upper.rotation.set(x*(1-still)-.116*still,y*(1-still),z*(1-still)+s*[.245,.326,.282,.237][k]*still,'YZX');elbow.rotation.x=e*(1-still)+.242*still
  if(right&&k<2){
   const carry=upper.quaternion.clone().multiply(elbow.quaternion).invert()
   carry.multiply(new T.Quaternion().setFromEuler(new T.Euler(.12,0,k===0?-2.41:-2.01)))
   prop.quaternion.slerp(carry,still)
  }
 }
 for(let jet of r.jets){jet.scale.y=.035+.13*run+.36*dash+.19*power;jet.position.y=-.057-jet.scale.y*.5}
 if(brush)brush.scale.y=1+.21*attack
 if(fan)ribs.forEach((rib,j)=>rib.rotation.z=(j-7)*(.116+.078*attack+.085*power+.01*idle))
 tails.forEach((chain,n)=>chain.forEach((joint,j)=>{
  let wave=sin(clock*(5+3*run)-.77*j+n*.25)
  joint.rotation.set(j===0?-.22-.82*run-.62*power:.038*wave,.048*wave,(j===0?(n<2?-1:1)*(.46+.18*run+.24*power):.043*wave)+turn*.045)
 }))
 wings.forEach((wing,j)=>{let s=j?1:-1;wing.rotation.set(-.08-.57*run,-s*(.15+.1*drift),s*(.22*run+.05*drift+.34*attack+.96*power))})
 if(pearl){pearl.rotation.y=clock*5;pearl.position.y=.18+.035*idle;pearl.scale.setScalar(1+.64*attack+power)}
 if(b.grounded===false){
  let air=clamp(b.vy/12,-1,1)
  root.rotation.z=b.wall?-b.wall*.78:-.09*air;body.rotation.x-=.18
  root.position.y=thigh+shin;if(b.wall)root.position.x+=b.wall*.18
  for(let {hip,knee,s} of legs){
   hip.rotation.x=b.wall?.64+s*.73*sin(clock*19):s===1?1.16+.33*air:.28+.36*air
   knee.rotation.x=b.wall?-.92-.49*cos(clock*19)*s:s===1?-1.32:-.69
  }
  arms[0].upper.rotation.z-=b.wall?.72:.48
 }else root.rotation.z=0
 if(b.low){root.position.y-=.37;body.rotation.x-=.23;for(let leg of legs){leg.hip.rotation.x+=.91;leg.knee.rotation.x-=1.46}}
 if(b.guard){for(let arm of arms){arm.upper.rotation.x=1.22;arm.upper.rotation.z*=.18}body.rotation.x-=.14}
 if(b.melee&&attack){body.rotation.y+=(b.slot-1)*attack*.23;arms[b.slot===0?0:1].upper.rotation.x+=attack*.82;root.position.z-=attack*.37}
 if(b.dive)body.rotation.x=-1.28
 if(b.slide){root.position.y-=.25;body.rotation.x=.5}
 if(r.k===4&&attack)arms[1].prop.rotation.x-=attack*1.48
 if(k===3&&b.melee)arms[1].prop.rotation.z=attack*1.89;else if(k===3)arms[1].prop.rotation.z=-.19
 let emitter=k===0?brush:k===1?fan:k===3?pearl:arms[b.swing===1?1:0].hand
 let tip=emitter.localToWorld(new V(0,r.k===4?1.1:[1.11,.46,0,0][k],0))
 if(r.origin&&r.origin.distanceTo(tip)<1.4&&(attack>.08||power>.08)&&(!exhibit||exhibit.action>=2)){
  let len=tip.distanceTo(r.origin)
  if(len>.032){
   let streak=box(scene,roles[r.k][5],...tip.clone().lerp(r.origin,.5).toArray(),.036,.036,len)
   streak.lookAt(tip);fx.push({m:streak,t:.137,fade:true})
  }
 }
 r.origin=tip
}
let exhibit=null
// Time-normalized 2D animation. Fingertips and strings share the same screen coordinates.
const ENTRY=2.45
let entry=0
function shadowHand(k,t){
 const c=ctx,s=min(W*.33,H*.49),col=roles[k][5]
 const grab=ease((t-.32)/.41),lift=sin(t*pi),x=W*.233-s*(.15*grab+.12*(1-ease(t*6))),y=H*.742-s*.255*lift
 const tips=[]
 c.save();c.translate(x,y);c.scale(s,s)
 c.lineJoin=c.lineCap='round'
 function ink(points,fill,edge,width){
  c.beginPath();for(const [u,v] of points)c.lineTo(u,v)
  c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=width;c.stroke()
 }
 ink([[-.9,.12],[-.27,-.067],[-.21,.135],[-.9,.43]],'#100c1e',col,.007)
 for(let n=0;n<3;n++){
  let a=-.35-.04*n
  ink([[a,-.04],[a+.012,-.044],[a+.07,.158],[a+.055,.164]],n===1?col:'#fcdf93',col,.003)
 }
 const dark='#120e1d'
 ink([[-.29,-.054],[-.086,-.134],[.064,-.093],[.094,.041],[-.08,.098],[-.24,.113]],dark,col,.006)
 for(let j=3;j>=0;j--){
  const phase=t*9+j*.8+k*.6,fold=.14+.17*sin(phase)+.69*grab
  let u=.017-j*.014,v=-.084+j*.041
  let dir=-.62+j*.265-.28*lift+.13*sin(phase)
  let joints=[[u,v]]
  for(let l=0;l<3;l++){
   const L=[.146,.098,.078][l]*(j===3?.74:j===1?1.09:1)
   u+=L*cos(dir);v+=L*sin(dir);joints.push([u,v])
   dir+=fold*(l===0?1.21:.88)+.076
  }
  for(let l=0;l<3;l++){
   const [a,b]=joints[l],[d,e]=joints[l+1]
   c.beginPath();c.moveTo(a,b);c.lineTo(d,e)
   c.strokeStyle=col;c.lineWidth=.045-l*.006;c.stroke()
   c.strokeStyle=dark;c.lineWidth=.036-l*.006;c.stroke()
  }
  const [a,b]=joints[1]
  c.fillStyle='#ffdf8c';c.fillRect(a-.009,b-.026,.015,.047)
  tips.push([x+s*u,y+s*v])
 }
 ink([[-.18,.074],[-.072,.05],[.018,.11],[.105,.096],[.135,.108],[.034,.153],[-.11,.14]],dark,col,.005)
 c.restore()
 return tips
}
function portrait(k,t,mode){
 const c=ctx,art=$(k===4?'sakura':'art'),col=roles[k][5],intro=mode==='entry',broken=mode==='break'
 const enter=ease(t*(broken?4:7)),leave=ease((t-(intro?.76:broken?.83:.66))/(intro?.21:broken?.17:.19))
 const w=min(W*(broken?.58:.44),H*.54),h=min(H*.86,w*2.08),y=H*.46-h*.5
 const edge=w*(enter-leave),pitch=.19*w
 c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1
 c.translate(edge-w,0)
 const mask=()=>{
  c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.lineTo(w-pitch,y+h);c.lineTo(0,y+h);c.closePath()
 }
 mask();c.fillStyle='#120c21';c.fill()
 c.save();c.clip()
 if(art.naturalWidth){
  const sw=art.naturalWidth/(k===4?1:4),sh=art.naturalHeight
  const scale=max(w/sw,h/sh)*(1.04+.22*(1-enter)+t*.082)
  const dw=sw*scale,dh=sh*scale
  const top=clamp(y+h*.416-dh*[.416,.406,.408,.413,.376][k],y+h-dh,y)
  c.drawImage(art,k===4?1:sw*k+1,0,sw-2,sh,w*.456-dw*.5,top,dw,dh)
 }
 const wash=c.createLinearGradient(0,y,0,y+h)
 wash.addColorStop(0,'#0b0717a8');wash.addColorStop(.36,'#0b071700');wash.addColorStop(.56,'#0b071716');wash.addColorStop(.88,'#090616f5')
 c.fillStyle=wash;c.fillRect(0,y,w,h)
 for(let n=0;n<21;n++){
  let a=(n*.618+t*.84)%1
  c.fillStyle=n%2?col:'#ffe8ac';c.globalAlpha=.8*sin(a*pi)
  c.save();c.translate(w*((n*.417+t*.31)%1),y+h*(1-a));c.rotate(t*6+n)
  c.fillRect(-w*.012,-w*.003,w*.024,w*.008);c.restore()
 }
 c.globalAlpha=1
 if(intro||broken){
  c.textAlign='left';c.shadowColor='#070413';c.shadowBlur=7
  c.fillStyle=col;c.font='bold '+min(w*.057,22)+'px serif'
  c.fillText(broken?'影　糸　断　絶':'操　者　　'+roles[k][0],w*.1,y+h*.696)
  c.fillStyle='#fff7de';c.font='900 '+w*(broken?.15:.194)+'px serif'
  c.fillText(broken?roles[k][0]:machines[k],w*.097,y+h*.814)
  c.fillStyle=col;c.fillRect(w*.1,y+h*.85,w*.53*ease(t*3),2)
  c.font='bold '+w*.041+'px system-ui'
  c.fillText(broken?'機 体 破 損':specs[k][0]+'　／　出 陣',w*.1,y+h*.903)
 }
 c.restore()
 for(let j=0;j<3;j++){
  c.beginPath();c.moveTo(w+5*j,y);c.lineTo(w-pitch+5*j,y+h)
  c.strokeStyle=j===1?'#fff3bf':col;c.lineWidth=j===0?5:1.5;c.stroke()
 }
 c.restore()
}
function entrance(i,t){
 const r=actors[i],k=r.k,col=roles[k][5],c=ctx,wide=W/H
 const end=ease((t-.68)/.29),start=ease(t*2.65)
 actors.forEach(a=>{a.p.visible=a===r;a.shade.visible=false;if(a.rig)a.rig.p.visible=false})
 const dist=max(3.39,2.77/wide)+.55*(1-start)
 r.p.position.set(dist*.217*wide*(1-end),1.9*(1-start),0)
 r.p.rotation.set(0,pi+.41-.56*start+.27*end,0)
 pose(r,{run:0,attack:2,casting:3,grounded:true},.034)
 cam.position.set(0,.8+.51*start,dist);cam.lookAt(0,1.16,0);cam.updateMatrixWorld();sky.position.copy(cam.position)
 renderScene({r,rig:r})
 c.clearRect(0,0,W,H);c.save()
 c.fillStyle='#0d081c';c.globalAlpha=1-ease(t*9);c.fillRect(0,0,W,H);c.globalAlpha=1
 const x=W*(.67-.17*end),y=H*.5,d=min(H,W)*.351
 for(let j=0;j<7;j++){
  let u=(.5+sin(j*23)*.39)*d
  c.beginPath();c.moveTo(x+u-d*.5,0);c.lineTo(x+(j-3)*d*.19,H*(.36+.3*start))
  c.strokeStyle=col;c.globalAlpha=.6*(1-end);c.lineWidth=1.3;c.stroke()
 }
 c.save();c.translate(x,H*.77);c.scale(1,.16)
 for(let j=0;j<3;j++){c.globalAlpha=(1-end)*start;circle(0,0,d*(.36+((t*2+j/3)%1)*.96),j===1?'#fff1bc':col)}
 c.restore()
 c.globalAlpha=1
 portrait(k,t,'entry')
 for(let j=0;j<50;j++){
  const a=j*2.4,l=d*(.65+((t*1.33+j*.61)%1)*1.4)
  c.globalAlpha=(1-end)*start*.83;c.strokeStyle=j%3?col:'#fff2a4'
  c.beginPath();c.moveTo(x+l*cos(a),y+l*sin(a));c.lineTo(x+1.074*l*cos(a),y+1.074*l*sin(a));c.stroke()
 }
 c.globalAlpha=1;c.fillStyle='#0b0816'
 let band=H*.074*(1-end)
 c.fillRect(0,0,W,band);c.fillRect(0,H-band,W,band)
 c.globalAlpha=Math.exp(-(((t-.377)/.043)**2))*.83+ease((t-.94)/.06)*.95
 c.fillStyle='#fff1c4';c.fillRect(0,0,W,H);c.restore()
}
function inspectRole(mode){
 let pane=$('showroom')
 menu.hidden=veil.hidden=true;pane.hidden=false
 team=roles.map((_,i)=>i);setupStage(true)
 exhibit={mode,rot:pi+.235,action:0,age:0}
 pane.innerHTML='<div id="castList">'+roles.map(r=>'<button>'+r[0]+'</button>').join('')+'</div><div id="motions">'+['立ち姿','移動','攻撃','奥義','反転','戻る'].map(x=>'<button>'+x+'</button>').join('')+'</div>'
 pane.insertAdjacentHTML('beforeend','<div id="switcher"><button>機体</button><button>登場</button><button>三面図</button><button>破損・復帰</button></div><aside id="blueprint" hidden></aside>')
 const cast=[...pane.querySelectorAll('#castList button')]
 const motion=[...pane.querySelectorAll('#motions button')]
 const modes=[...pane.querySelectorAll('#switcher button')]
 const sheet=$('blueprint')
 function paint(){
  const film=exhibit.entry||exhibit.replay
  const modeIndex=exhibit.entry?1:exhibit.sheet?2:exhibit.replay?3:0
  cast.forEach((b,n)=>b.setAttribute('aria-pressed',n===chosen))
  modes.forEach((b,n)=>b.setAttribute('aria-pressed',n===modeIndex))
  modes[2].hidden=chosen===4
  sheet.hidden=!exhibit.sheet
  sheet.style.backgroundImage=exhibit.sheet?'url("robots.png")':''
  sheet.style.backgroundPosition=(chosen%2?'100%':'0%')+' '+(chosen<2?'0%':'100%')
  motion.forEach((b,n)=>{
   b.hidden=n>0&&n<5&&(film||exhibit.sheet)
   b.setAttribute('aria-pressed',!modeIndex&&n===exhibit.action)
  })
  motion[0].textContent=exhibit.sheet||film?'機体に戻る':'立ち姿'
 }
 function select(n,action=0){
  Object.assign(exhibit,{entry:n===1,sheet:n===2&&chosen!==4,replay:n===3,rot:n===3?pi:pi+.145,action,age:0,lastMove:-1})
  actors[chosen].origin=null;actors[chosen].cue=null;paint()
 }
 cast.forEach((b,n)=>b.onclick=()=>{chosen=n;select(exhibit.entry?1:exhibit.replay?3:exhibit.sheet?2:0)})
 modes.forEach((b,n)=>b.onclick=()=>select(n))
 motion.forEach((b,n)=>b.onclick=()=>{
  if(n===5){pane.hidden=true;menu.hidden=false;exhibit=null;selectMode(mode);return}
  if(n===4){exhibit.rot+=pi;actors[chosen].origin=null;return}
  select(0,n)
 })
 paint()
 let lastX=null
 pane.onpointerdown=e=>{if(e.target===pane){lastX=e.clientX;pane.setPointerCapture(e.pointerId)}}
 pane.onpointermove=e=>{if(lastX!==null){exhibit.rot+=(e.clientX-lastX)*.012;lastX=e.clientX}}
 pane.onpointerup=pane.onpointercancel=()=>lastX=null
}
function threads(r,opacity){
 let pos=new V()
 ctx.save();ctx.globalAlpha=opacity
 for(let [j,g] of r.strings.entries()){
  g.getWorldPosition(pos).project(cam)
  if(abs(pos.z)>1)continue
  let x=W*(1+pos.x)*.5,y=H*(1-pos.y)*.5
  if(y<2)continue
  let grad=ctx.createLinearGradient(x,y,x,0)
  grad.addColorStop(0,'#fff5c8');grad.addColorStop(.62,roles[r.k][5]);grad.addColorStop(1,'transparent')
  ctx.strokeStyle=grad;ctx.lineWidth=1.4;ctx.shadowColor=roles[r.k][5];ctx.shadowBlur=6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x-W/2)*.38+sin(clock+j)*8,0);ctx.stroke()
  ctx.fillStyle='#fff2b4';ctx.beginPath();ctx.arc(x,y,3,0,pi*2);ctx.fill()
 }
 ctx.restore()
}
function hangar(){
 let cv=$('backdrop'),c=cv.getContext('2d'),key='studio'+exhibit.replay+exhibit.sheet+exhibit.entry+chosen+'_'+W+'_'+H
 if(key===backKey)return
 backKey=key;cv.width=W;cv.height=H
 let color=roles[chosen][5],x=W/2,y=H*.47,r=min(H*.355,W*.42)
 let glow=c.createRadialGradient(x,y,0,x,y,r*1.9)
 glow.addColorStop(0,color+'55');glow.addColorStop(.62,'#1b1c2b');glow.addColorStop(1,'#090912')
 c.fillStyle=glow;c.fillRect(0,0,W,H)
 c.save();c.translate(x,y)
 c.strokeStyle=color+'69';c.lineWidth=1
 for(let a of [.84,.89,1.05]){c.beginPath();c.arc(0,0,r*a,0,pi*2);c.stroke()}
 for(let i=0;i<96;i++){
  c.rotate(pi/48);c.fillStyle=i%8?color+'55':color;c.fillRect(r*.9,0,r*(i%8?.02:.12),i%8?1:2)
 }
 c.restore()
 for(let i of [.9,1,1.04]){c.beginPath();c.ellipse(x,H*.805,r*i,r*.139*i,0,0,pi*2);c.strokeStyle=color+'88';c.stroke()}
 if(W>H*1.16&&!exhibit.replay&&!exhibit.entry&&!exhibit.sheet){
  let left=W*.064;c.textAlign='left';c.fillStyle=color;c.font='bold 15px system-ui';c.fillText('操 者　／　'+roles[chosen][0],left,H*.406)
  c.font='900 '+min(58,W*.046)+'px serif';c.fillStyle='#fff1d5';c.fillText(machines[chosen],left,H*.5)
  c.font='bold 15px system-ui';c.fillStyle='#f1d9b9';c.fillText(specs[chosen][0]+' カラクリ',left,H*.553)
 }
}
function showroom(dt){
 if(exhibit.sheet){ctx.clearRect(0,0,W,H);hangar();return}
 let {action,rot}=exhibit,r=actors[chosen],age=exhibit.age+=dt
 if(exhibit.entry){entrance(chosen,min(.93,(age%(ENTRY+.84))/ENTRY));return}
 actors.forEach((obj,j)=>{obj.p.visible=j===chosen;obj.shade.visible=false})
 for(let a of actors)if(a.rig)a.rig.p.visible=false
 if(exhibit.replay){
  for(let a of actors)a.p.visible=false
  const start=BREAK+.62,slow=2.7,t=age%(start+slow+.9)
  const remaining=t<start?REPAIR-t:WEAVE*unit(1-(t-start)/slow)
  let frame=rebuild(chosen,{x:0,y:0,z:13.6},remaining,true)
  let dist=max(3.72,2.95*H/W)+.93*sin(unit(t/BREAK)*pi)
  cam.position.set(0,1.31,13.6+dist);cam.lookAt(0,1.13,13.6);cam.updateMatrixWorld();sky.position.copy(cam.position)
  ctx.clearRect(0,0,W,H);hangar();renderScene(frame.inward?frame:null)
  if(remaining>0)ritualArt(frame,true)
  label(t<BREAK?'機体破損':!frame.inward?roles[chosen][0]:frame.t<.87?'影糸再構築':machines[chosen]+'　復帰',W/2,H-(H<520?59:89),18,'#ffedb5')
  return
 }
 let attackSpan=1.15,move=Math.floor(age/attackSpan)%6,slot=move%3,melee=move>=3
 let b={h:chosen===4&&action===3?49:100,run:+(action===1),attack:action===2?age%attackSpan:2,casting:action===3?age%1.62:3,swing:Math.floor(age/attackSpan)%2?1:-1}
 if(action===2){
  const [start,,rest,kick,charge=0]=rhythm[chosen][slot],prep=melee?start:charge
  Object.assign(b,{slot,melee,prep,recover:melee?rest:kick,swing:slot===0?-1:1})
  if(b.attack<prep)b.wind={t:prep-b.attack}
  b.attack=max(0,b.attack-prep)
  const origin=new V(0,1.19,13.6),axis=new V(-sin(rot),0,-cos(rot))
  if(b.wind)chargeLight({...b,x:0,y:0,z:13.6,a:-rot},chosen)
  else if(exhibit.lastMove!==move){
   exhibit.lastMove=move
   flourish(chosen,slot,origin.clone().addScaledVector(axis,.48),origin.clone().addScaledVector(axis,1.42),melee)
  }
 }
 r.p.position.set(0,0,13.6);r.p.rotation.y=rot;pose(r,b,dt);updateParticles(dt)
 let distance=max(action===2?4.15:H<530?3.52:action===3?3.42:2.92,(action===3?3.35:[2.36,1.92,1.56,2.09,2.38][chosen])*H/W)
 cam.position.set(0,.85,13.6+distance);cam.lookAt(0,1.17,13.6);cam.updateMatrixWorld();sky.position.copy(cam.position)
 ctx.clearRect(0,0,W,H);hangar();renderScene();threads(r,1)
 let base=H-(H<520?59:89)
 label(machines[chosen]+'　／　'+(['立ち姿','移動',arts[chosen][slot][melee?'close':'name'],chosen===4?'満開・ハイパーモード':roles[chosen][3]][action]),W/2,base,17)
}
function resize(){W=ui.width=innerWidth;H=ui.height=innerHeight;if(cam){cam.aspect=W/H;cam.updateProjectionMatrix();renderer.setPixelRatio(worldRatio(W,H,renderer.isWebGLRenderer));renderer.setSize(W,H,false);if(playing&&paused)draw(.001)}}onresize=resize;resize()
let playing=false,paused=false,me=0,players=[],score,time,yaw=0,pitch=.115,keys={},dash=false,stick=null,look=null,touch=navigator.maxTouchPoints>0,hit=0,red=0,flash='',ft=0,client=false,peers=[],inputs={},events=[],last=0
let operation=null
const MAX_HP=140,REPAIR_CAP=28
function damageHull(b,k,amount,pierce=false,floor=0){
 const lost=min(b.h-floor,amount)
 if(lost<=0)return
 b.h-=lost
 if(k!==2)return
 b.breakTime=2;b.repairTick=0
 if(!pierce)b.reserve=min(REPAIR_CAP,b.reserve+Math.floor(lost*.4))
 if(!b.h)b.reserve=0
}
function repairHull(p,dt){
 const active=max(0,dt-p.breakTime)
 p.breakTime=max(0,p.breakTime-dt)
 if(!p.guard||!p.reserve||p.wind||p.dead)return
 p.repairTick+=active*6
 const gain=min(Math.floor(p.repairTick+1e-8),p.reserve,MAX_HP-p.h)
 p.h+=gain;p.reserve-=gain;p.repairTick=max(0,p.repairTick-gain)
 if(!p.reserve)p.repairTick=0
}
function spawn(i){return {energy:[100,100,100],link:0,y:0,vy:0,grounded:true,jumpBuffer:0,grace:0,detach:0,wall:0,wallLeft:1.05,kx:0,kz:0,x:i<2?-10:10,z:i%2?-45:45,a:i%2?pi:0,h:MAX_HP,reserve:0,repairTick:0,breakTime:0,attack:2,casting:3,swing:-1,sp:0,buff:0,dead:0,pin:0,cool:0,shot:0,safe:1.6,run:0,cd:0}}
function setupStage(studio=false){
 if(scene)scene.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.userData.operationPaint&&m.geometry===geos.ring)m.material.dispose();if(m.userData.baked&&m.material.map){m.material.map.dispose();m.material.dispose()}if(m===dust){m.material.map?.dispose();m.geometry.dispose();m.material.dispose()}})
 effectsByShape.clear();courtDetails.length=0;terrainGrid=null;climate=null;actors=[];blocks=[];fx=[]
 build(studio)}
function begin(){
 try{setupStage()}catch(e){renderer=null;dialog('3D描画を開始できません','<p>WebGL対応のブラウザで開いてください。</p>',[['戻る',home]]);return}
 entry=ENTRY;bolts=[];players=[0,1,2,3].map(spawn);score=[0,0];time=DURATION;playing=true;if(operation)buildOperationMarks();paused=false;menu.hidden=veil.hidden=true;yaw=players[me].a;pitch=.115;hit=red=0;events=[];reset();startSong();notice(operation?operation.m.title:maps[stage][0]+'　｜　112.6m四方　／　'+machines[team[me]]);tone(220,.5,.12,880);lock()
}
// Optional in the headless battle/geometry harnesses.
const controller=typeof padControls==='undefined'?null:padControls
function gamepadHintsActive(){return !!controller?.active}
function reset(){controller?.reset();focusId=-1;manualTime=hiddenTime=0;jump=skill=link=dash=scan=false;keys={};held=tap=-1;fingers={};stick=look=null}
function lock(){if(!touch&&!gamepadHintsActive()&&navigator.userActivation?.isActive)try{ui.requestPointerLock?.()?.catch(()=>{})}catch{}}
function home(){operation=null;stopSong();playing=false;paused=false;reset();disconnect();menu.hidden=veil.hidden=true;menu.hidden=false;ctx.clearRect(0,0,W,H);document.exitPointerLock?.()}
$('npc').onclick=()=>{disconnect();begin()}
function notice(t){flash=t;ft=1.65}
let showFPS=false,fpsSince=0,fpsFrames=0,fpsText='…'
function pause(){if(!playing||!veil.hidden)return;reset();paused=!client&&!peers.length;mix();dialog('対戦メニュー',paused?'':'<p>オンライン対戦は進行中です。</p>',[['再開',()=>{veil.hidden=true;paused=false;mix();lock()}],['操作一覧',()=>controlsHelp(true)],['戦場全図',()=>tacticalHelp(true)],['描画設定',()=>graphicsMenu(true)],['FPS表示を'+(showFPS?'オフ':'オン'),()=>{showFPS=!showFPS;fpsSince=0;fpsText='…';veil.hidden=true;paused=false;mix();lock()}],['タイトルへ',home]])}
function end(){if(operation){endOperation();return}stopSong();
 playing=false;reset();let diff=score[me%2]-score[1-me%2];tone(diff>0?330:220,.8,.12,diff>0?990:75)
 dialog(diff===0?'引き分け':diff>0?'勝利　／　夕焼けを奪った':'敗北　／　日没', '<h2 style="color:#51faff">蒼組 '+score[0]+'　<span style="color:#ff6845">朱組 '+score[1]+'</span></h2>'+(client?'<p>親の再戦操作を待っています。</p>':''),[...client?[]:[['再戦',startHost],...peers.length?[]:[['機体・ステージ変更',()=>{home();selectMode('npc')}]]],['タイトルへ',home]])
}
function turn(x,y){yaw+=x*.004;pitch=clamp(pitch+y*.003,-.42,1.04)}
onkeydown=e=>{if(!playing)return;if(e.code==='Escape')pause();if(!veil.hidden)return;touch=false;keys[e.code]=1;if(!e.repeat){if(e.code==='KeyQ')scan=true;if(e.code==='KeyR')link=true;const slot=attackSlotFor(e.code);if(slot>=0){e.preventDefault?.();tap=slot}}if(e.code==='KeyE'&&!e.repeat)skill=true;if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump=true}if(e.code.startsWith('Shift')&&!e.repeat)dash=true}
onkeyup=e=>delete keys[e.code];onblur=reset
onmousemove=e=>{if(playing&&veil.hidden&&(document.pointerLockElement||e.buttons))turn(e.movementX,e.movementY)}
// Keep the selected enemy while the camera turns. Only acquire() authorizes a hit.
let focusId=-1,autoCam=true,hiddenTime=0,manualTime=0
function aimPad(n){const r=radius();return [W-(4.67-3.06*n)*r,H-7.32*r]}
function reachable(j){
 const p=players[me],b=players[j]
 return b&&!b.dead&&j%2!==me%2&&inView(p,b)
}
function cycleEnemy(){
 const pool=players.map((_,j)=>j).filter(reachable)
 const old=autoCam?focusId:-1
 if(old<0)pool.sort((a,b)=>gap(players[me],players[a])-gap(players[me],players[b]))
 autoCam=true;manualTime=hiddenTime=0
 focusId=pool.find(j=>j!==old)??pool[0]??-1
 if(focusId<0)notice('捕捉できる敵がいません')
}
function follow(dt){
 const p=players[me]
 if(!(touch&&autoCam||controller?.tracking)||!veil.hidden||p.dead||p.dive){focusId=-1;return}
 if(look?.drag||manualTime>0){manualTime=max(0,manualTime-dt);focusId=-1;return}
 if(focusId>=0&&!reachable(focusId)){
  hiddenTime+=dt
  if(!players[focusId].dead&&hiddenTime<.45)return
  focusId=-1
 }
 hiddenTime=0
 if(focusId<0)focusId=acquire(me,{a:yaw,p:pitch})
 if(focusId<0)return
 const b=players[focusId],dx=b.x-p.x,dz=p.z-b.z,dist=hypot(dx,dz)
 const diff=atan2(dx,dz)-yaw,angle=atan2(sin(diff),cos(diff))
 const tilt=clamp(atan2(p.y+1.81-core(b).y,max(2,dist)),-.42,.92)
 const rate=dist<4?16:10
 if(dist>.24)yaw+=clamp(angle*(1-Math.exp(-rate*dt)),-8*dt,8*dt)
 pitch+=(tilt-pitch)*(1-Math.exp(-8*dt))
}
function aimButtons(target){
 const r=radius()
 ;[autoCam?'自動':'手動',!autoCam||focusId<0?'捕捉':'切替'].forEach((name,n)=>{
  const [x,y]=aimPad(n),c=n?(target>=0?'#ffe593':'#fff2df'):autoCam?'#7ef5ff':'#fff2df'
  ctx.beginPath();ctx.roundRect(x-r*1.44,y-r*.81,r*2.88,r*1.62,r*.43)
  ctx.fillStyle='#0c101ff0';ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.6;ctx.stroke()
  label(name,x,y+r*.19,min(17,r*.56),c)
 })
}
const radius=()=>min(42,H*.086,W*.088)
const pads=['guard','skill','rescue','low','jump','dash','0','1','2']
let fingers={},held=-1,tap=-1,link=false,scan=false
function pad(n){
 let r=radius()
 return [W-(5.18-2.04*(n%3))*r,H-(5.38-2.04*Math.floor(n/3))*r]
}
ui.oncontextmenu=e=>e.preventDefault()
ui.onpointerdown=e=>{
 if(!playing||!veil.hidden)return
 let x=e.clientX,y=e.clientY,id=e.pointerId
 if(!document.pointerLockElement&&(touch?x>W-48&&abs(y-70)<24:x>W-65&&y<65)){pause();return}
 if(!document.pointerLockElement&&!players[me].dead&&onChart(x,y)){scan=true;return}
 if(e.pointerType==='mouse'){touch=false;if(e.button===1)e.preventDefault?.();if(e.button<=2)tap=held=e.button;lock();return}
 touch=true;ui.setPointerCapture(id)
 if(players[me].dead)return
 for(let n=0;n<2;n++){
  const [a,b]=aimPad(n)
  if(abs(x-a)<radius()*1.51&&abs(y-b)<radius()*.89){
   if(n)cycleEnemy()
   else{autoCam=!autoCam;focusId=-1;manualTime=0;notice(autoCam?'視点追尾 ON':'手動視点')}
   return
  }
 }
 let key=pads.find((_,n)=>{let [a,b]=pad(n);return hypot(x-a,y-b)<radius()})
 if(key){
  fingers[id]=key
  if(key==='skill')skill=true
  if(key==='jump')jump=true
  if(key==='dash')dash=true
  if(key==='rescue')link=true
  if(+key>=0){tap=+key;if(!look)look={x,y,id,zone:14}}
 }else if(x<W*.44)stick={x,y,id,u:0,v:0}
 else if(!look)look={x,y,id,zone:6}
}
ui.onpointermove=e=>{if(stick?.id===e.pointerId){let x=e.clientX-stick.x,y=e.clientY-stick.y,s=max(radius(),hypot(x,y));stick.u=x/s;stick.v=-y/s}
 if(look?.id===e.pointerId){const dx=e.clientX-look.x,dy=e.clientY-look.y,len=hypot(dx,dy)
  if(!look.drag&&len<look.zone)return
  const gain=look.drag?1:1-look.zone/len
  look.drag=true;manualTime=.42;focusId=-1
  turn(dx*1.55*gain,dy*1.55*gain);look.x=e.clientX;look.y=e.clientY}}
onpointerup=onpointercancel=e=>{if(e.pointerType==='mouse')held=-1;delete fingers[e.pointerId];if(e.pointerId===stick?.id)stick=null;if(e.pointerId===look?.id)look=null}
function control(){
 const down=Object.values(fingers),s=tap>=0?tap:held>=0?held:[0,1,2].find(n=>keys['Digit'+(n+1)]||keys['Numpad'+(n+1)]||down.includes(String(n)))??-1
 const q={a:yaw,p:pitch,focus:focusId,aspect:W/H,u:stick?.u||(+!!keys.KeyD-!!keys.KeyA),v:stick?.v||(+!!keys.KeyW-!!keys.KeyS),f:s>=0,slot:s,d:dash,s:skill,jump,link,scan,low:!!keys.KeyC||down.includes('low'),guard:!!keys.KeyF||down.includes('guard')}
 controller?.apply(q)
 jump=skill=dash=link=scan=false;tap=-1
 return players[me]?.dead?{a:yaw,p:pitch,u:0,v:0,f:false}:q
}
const terraces=[
 [[-4,9.3,4,3.4,1.65],[4,9.3,4,3.4,1.65],[-8.9,4.6,3.9,11.8,4.35],[13.9,5,4.6,7,2.45],[3.25,1.65,3.9,4.6,2.8],[-13.9,13,4.4,4,1.15]],
 [[-4,9.5,3.5,3.5,1.45],[4,9.5,3.5,3.5,1.45],[-9.3,6.8,3.5,7.8,3.85],[12.8,7.3,4.4,4.4,2.4],[4.1,3.2,3.4,4.3,2.65],[-12.5,0,4.2,4.6,5.3]],
 [[-4,9.8,3.5,3.5,1.95],[4,9.8,3.5,3.5,1.95],[-5.4,1.7,3.7,10.1,4.2],[12.2,0,5.2,4.4,2.25],[-13,11,4.1,5,2.6],[0,5.3,3,2.1,1.4]]
]
let jump=false,backKey=''
function panorama(){
 let cv=$('backdrop'),pic=$('horizon')
 if(!cv?.getContext||!pic?.naturalWidth)return
 if(exhibit)return
 const forward=cam.getWorldDirection(new V())
 let a=atan2(forward.x,-forward.z),b=-Math.asin(clamp(forward.y,-1,1))
 let key=[stage,W,H,a,b].join(':')
 if(key===backKey)return
 backKey=key
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 let c=cv.getContext('2d'),f=H/1.274,w=pi*f,h=w/3,y=H*.5-f*Math.tan(b)-h*(stage===1?.592:.715)
 let shift=((a/pi+.5)%2+2)%2-.5
 let x=W*.5-w*(.5+shift)+[.084,-.13,-.035][stage]*w
 c.fillStyle=['#721727','#10133b','#241332'][stage];c.fillRect(0,0,W,H)
 for(let j=-3;j<5;j++){
  if(x+(j+1)*w<0||x+j*w>W)continue
  c.save();c.translate(x+j*w+(j%2?w:0),y);c.scale(j%2?-1:1,1)
  c.drawImage(pic,0,stage*418+3,1254,410,0,0,w+1,h)
  c.restore()
 }
 let fade=c.createLinearGradient(0,y,0,y+h*.16)
 fade.addColorStop(0,['#721727','#10133b','#241332'][stage]);fade.addColorStop(1,'transparent')
 c.fillStyle=fade;c.fillRect(0,y-1,W,h*.16+2)
}
function makePlatform(x,z,w,d,h){
 let b={x,z,w,d,h};blocks.push(b)
 let base=[0x441d2c,0x184477,0x301828][stage],rim=[0xffb14d,0x99faff,0xff5e18][stage],top=[0x39314b,0x78bddd,0x463547][stage]
 let layer=(c,y,width,height,depth)=>{let m=box(scene,c,x,y,z,width,height,depth);m.userData.platform=b;return m}
 layer(base,h*.5,w,h,d)
 layer(top,h-.072,w+.06,.15,d+.06)
 layer(rim,h-.168,w+.11,.056,d+.11)
 layer(stage===1?0x4083c0:0x1d1729,h-.31,w+.085,.19,d+.085)
 layer(rim,.105,w+.035,.046,d+.035)
 const detail=group(scene)
 if(!renderer.isWebGLRenderer)trackCourt(detail,x,z,24+hypot(w,d)*.5)
 for(let sign of [-1,1]){
  for(let axis of [0,1]){
   let len=axis?d:w,face=group(detail,x+(axis?sign*w/2:0),0,z+(axis?0:sign*d/2))
   face.rotation.y=axis?sign*pi/2:sign<0?pi:0
   let count=Math.max(1,Math.round(len/2.15)),size=len/count
   function strip(color,u,v,width,height,angle=0,offset=.024){
    let m=box(face,color,u,v,offset,width,height,.035);m.rotation.z=angle;m.userData.panel=b;return m}
   for(let j=0;j<count;j++){
    let u=-len*.5+size*(j+.5),y=h*.5-.12
    strip([0x971e17,0x387ebe,0x5a3044][stage],u-size*.5+.05,h*.5,.106,h-.1)
    if(!stage){
     strip(0x652330,u,y,size-.17,h-.57,0,.021)
     for(let v of [-.22,0,.22])strip(0xc55832,u+v*size,y,.037,h-.59,0,.044)
     strip(0x291729,u,y,.46,.46,pi/4,.064)
     strip(rim,u,y,.31,.31,pi/4,.089)
     strip(base,u,y,.19,.19,pi/4,.115)
    }else if(stage===1){
     for(let a of [-1,1])strip(a>0?0x64cafa:0x306fa8,u+a*.24,y,.25,h*.68,a*.25,.034)
     strip(0xd1ffff,u,y,.16,.54,0,.07)
    }else{
     strip(0x161321,u,y,size-.24,h-.61,0,.02)
     for(let n=0;n<3;n++)strip(n===1?0xffba43:rim,u+(n-1)*.21,y,.079,h*.41,.21,.046)
    }
   }
   if(h>3&&len>3.6){
    strip(0x181625,0,h-.685,len-.1,.58,0,.084)
    for(let side of [-1,1])for(let n=0;n<2;n++)for(let dir of [-1,1])
     strip(0xfff3ad,side*(.54+n*.497),h-.682+dir*.098,.069,.304,side*dir*.807,.126)
    for(let side of [-1,1])strip(rim,side*len*.34,h-.69,len*.24,.05,0,.12)
   }
  }
 }
 for(let s of [-1,1]){
  let g=box(detail,rim,x+s*(w/2-.17),h+.012,z,.042,.02,d-.25);g.userData.deck=b
  g=box(detail,rim,x,h+.012,z+s*(d/2-.17),w-.25,.02,.042);g.userData.deck=b
 }
 for(let j=1;j<d;j++){
  let m=box(detail,stage===1?0xaae9ff:0x211a30,x,h+.008,z-d/2+j,w-.52,.014,.032)
  m.userData.deck=b
 }
}
// Rows are [x,z,width,depth,height]. A half-turn gives both teams the
// same route choices. The original duel court remains intact inside the loop.
const outerCourts=[
 // Long running walls and paired landing steps.
 [[0,32,8,12,4.65],[-18,29,5,17,4.4],[18,27,6,11,2.5],
  [20,39,7,5,1.7],[-19,43,8,5,2.15],[0,22,7,4,2.45],
  [-28,29,10,4,2.8],[33,22,4,15,4.8],[34,34,7,4,2.4]],
 // Split pillars and a wider entry to the ice field.
 [[0,37,7,5,2.55],[0,27,6,8,5.15],[-17,24,5,5,2.25],
  [-18,34,6,7,5.1],[18,31,6,8,4.25],[19,41,8,5,2],
  [27,25,5,5,2.25],[-33,22,7,8,4.8],[-33,33,5,6,2.65]],
 // Low shelves around the vents and crenellated outer keeps.
 [[0,29,11,7,4.15],[-20,32,9,6,4.6],[19,24,8,6,4.25],
  [20,35,9,6,2.1],[-19,42,8,6,1.85],[0,38,7,4,1.55],
  [-28,20,7,4,2.8],[33,23,6,11,4.05],[33,34,5,5,1.95]]
]
const sideCourts=[
 [21,8,5,9,2.5],[30,2,5,14,4.8],[36,-11,8,4,2.35],
 [43,6,7,6,2.55],[-44,21,6,12,4.45],[46,26,6,8,2.2],
 [-43,39,8,7,2.7],[41,45,12,5,4.6],[-29,47,6,6,1.8]
]
// Suspended crests above the two side courts. The sun, snow crystal and
// caldera remain legible above the walls, well beyond a normal jump.
function crest(x,z){
 const p=group(scene,x,13,z)
 p.rotation.y=pi/2
 const accent=[0xffc166,0x9fffff,0xff5724][stage]
 const light=[0xfff4b9,0xf1ffff,0xffd268][stage]
 for(let r of [5.7,6.1])mesh(p,'ring',accent,0,0,0,r,r,1)
 if(!stage){
  mesh(p,'ball',light,0,0,0,2.9,2.9,.32)
  for(let i=-1;i<=1;i++)
   box(p,0xff7626,i*.66,0,0,.09,4.74-abs(i)*.4,.51)
 }else if(stage===1){
  for(let i=0;i<6;i++){
   const arm=group(p);arm.rotation.z=i*pi/3
   box(arm,light,0,1.3,0,.15,2.5,.15)
   for(let k of [-1,1])box(arm,accent,k*.28,1.7,0,.17,.84,.17).rotation.z=-k*pi/4
  }
 }else{
  for(let i=0;i<3;i++){
   const side=group(p);side.rotation.z=i*2*pi/3
   box(side,light,0,-1.15,0,4,.21,.2)
  }
  mesh(p,'ball',accent,0,0,0,1.2,1.2,1.2)
 }
 for(let i of [-1,1])for(let n=0;n<3;n++)
  box(p,n===1?light:accent,i*2.7,-2.6-n*.76,0,.4,.4,.14).rotation.z=pi/4
}
function architecture(){
 for(let [x,z,w,d,h] of [...terraces[stage],...outerCourts[stage],...sideCourts])
  for(let s of [1,-1])makePlatform(x*s,z*s,w,d,h)
 if(stage===1)makePlatform(0,0,3.85,4,5.05)
 indexTerrain()
 for(let s of [-1,1])crest(30*s,2*s)
 for(let side=0;side<4;side++){
  const border=group(scene);border.rotation.y=side*pi/2
  let g=group(border,0,0,19-ARENA_GATE)
  const skyline=group(g);skyline.userData.far=true
  for(let j=-2;j<=2;j++){
   const x=j*24+6,z=-34-4*cos(j*18+side),h=11+5*sin(8*j+side)
   if(stage===0){
    const tower=group(skyline,x,h,z);tower.userData.far=true
    box(tower,0x3b162d,0,-7,0,3.2,14,3.2)
    for(let n=0;n<4;n++){
     const span=8.8-n*1.15
     box(tower,0x78313b,0,n*1.62-1,0,span*.57,1.9,span*.57)
     box(tower,0xffad57,0,n*1.62-.81,0,span*.6,.28,span*.6)
     mesh(tower,'roof',0x24172b,0,n*1.62,0,span,1.58,span).rotation.y=pi/4
    }
    mesh(tower,'cone',gold,0,7,0,.44,4,.44)
   }else{
    for(let m=0;m<3;m++){
     const shard=mesh(skyline,'cone',stage===1?[0x448dcc,0x6bc8ff,0x255191][m]:[0x491527,0x291932,0x501f32][m],x+m*4,h*.47-3,z+m*2,9,h*(m===1?2.8:2),10,true)
     shard.rotation.z=sin(j+m)*.32
    }
   }
  }
  if(!stage){
   for(let s of [-1,1]){
    let tree=group(g,16*s,0,-20)
    mesh(tree,'tube',0x231425,0,2,0,.54,5,.43).rotation.z=.13*s
    for(let j=0;j<5;j++){
     let u=(j-2)*1.31,v=4.6+.46*cos(j*3.9)-abs(j-2)*.41
     box(tree,0x25142a,u*.56,v-.75,0,.17,1.7+abs(u)*.4,.15).rotation.z=-u*.42
     for(let n=0;n<5;n++)mesh(tree,'ball',[0xf26367,0xffab98,0xd63554,0xff9286,0xffc8a0][n],u+sin(n*7.3)*.71,v+n*.24,cos(n*9)*.78,2.3,1.4,1.8,true)
    }
   }
   for(let sign of [-1,1]){
    let x=sign*12.7
    box(g,0xa32416,x,3,-19,.24,6,.24)
    for(let n=0;n<8;n++){
     let r=(n+.5)/8,u=sign*(5+7.7*r),v=6-1.5*sin(r*pi)
     box(g,0x321631,u,v,-19,1.06,.047,.05).rotation.z=-sign*.53*cos(r*pi)
     mesh(g,'ball',n%2?0xff7f1b:0xffd273,u,v-.49,-19,.47,.75,.47)
     for(let t of [-.32,.32])mesh(g,'tube',ink,u,v-.49+t,-19,.31,.085,.31)
    }
    for(let n=0;n<5;n++)box(g,0x232033,sign*15,1.6+n*.72,-21,5-n*.42,.2,2)
    box(g,0x671f22,sign*15,2.2,-21,3,4.2,1.8)
   }
  }else if(stage===1){
   for(let j=-9;j<=9;j++){
    let height=2.4+4.7*(sin(j*7.13)**2)
    let m=mesh(g,'cone',j%2?0x508bd6:0x87dfff,j*2,height*.28,-21,1.26,height,1.35,true)
    m.rotation.z=.3*sin(j*3.67)
    mesh(g,'cone',0xdbffff,j*2,.6,-19.2,1.45,2.5,1.41,true)
   }
  }else{
   for(let j=-3;j<=3;j++){
    let x=j*5
    box(g,0x251821,x,1.33,-19,.58,2.66,.58)
    mesh(g,'tube',0xff6e14,x,2.51,-19,.88,.19,.88)
    mesh(g,'cone',0xffce44,x,3,-19,.55,1.08,.55)
   }
  }
 }
}
// Static grid for repeated foot, landing and shadow samples. Expanded
// cells include the avatar radius; custom/training layouts use the full list.
let terrainGrid=null
function indexTerrain(){
 const cells=Array.from({length:256},()=>[])
 for(const b of blocks){
  const x0=Math.floor((b.x-b.w/2-.5+64)/8),x1=Math.floor((b.x+b.w/2+.5+64)/8)
  const z0=Math.floor((b.z-b.d/2-.5+64)/8),z1=Math.floor((b.z+b.d/2+.5+64)/8)
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)cells[z*16+x].push(b)
 }
 terrainGrid={layout:blocks,cells}
}
function surface(x,z,pad=0){
 let y=0
 const list=terrainGrid?.layout===blocks&&pad<=.5&&abs(x)<64&&abs(z)<64?
  terrainGrid.cells[Math.floor((z+64)/8)*16+Math.floor((x+64)/8)]:blocks
 for(let b of list)if(abs(x-b.x)<=b.w/2+pad&&abs(z-b.z)<=b.d/2+pad)y=max(y,b.h)
 return y
}
function ray(x,y,z,dx,dy,dz,limit,pad=0){
 let ix=1/(dx||1e-10),iz=1/(dz||1e-10),iy=1/(dy||1e-10)
 // Skip distant courts before the more expensive three-axis intersection.
 const endX=x+dx*limit,endZ=z+dz*limit
 const x0=min(x,endX)-pad,x1=max(x,endX)+pad,z0=min(z,endZ)-pad,z1=max(z,endZ)+pad
 for(let b of blocks){
  if(b.x+b.w/2<x0||b.x-b.w/2>x1||b.z+b.d/2<z0||b.z-b.d/2>z1)continue
  let l=(b.x-x-b.w/2-pad)*ix,r=(b.x-x+b.w/2+pad)*ix,f=(b.z-z-b.d/2-pad)*iz,g=(b.z-z+b.d/2+pad)*iz,u=(-y-.05)*iy,v=(b.h+pad-y)*iy
  let near=max(0,min(l,r),min(f,g),min(u,v)),far=min(max(l,r),max(f,g),max(u,v))
  if(near<limit&&far>max(near,.00001))limit=near
 }
 return limit
}
function view(p,a,b,aspect=W/H){
 let dx=sin(a)*cos(b),dz=-cos(a)*cos(b),dy=-sin(b),headY=p.y+1.46
 let offset=p.wall?p.wall*min(1.49,aspect*1.32):min(.96,aspect*1.18)
 let eye=new V(p.x,headY,p.z),dir=new V(dx,dy,dz)
 let best=0,delta
 for(let side of [offset,-offset*.59,0]){
  let drift=new V(-dx*3.93+side*cos(a),max(-1.04,-dy*3.93+.35),-dz*3.93+side*sin(a))
  let s=ray(p.x,headY,p.z,...drift.toArray(),1,.19)
  // The gates lie beyond the rail. Keep the shoulder camera on this side.
  for(let axis of ['x','z']){
   const v=drift[axis]
   if(v)s=min(s,(Math.sign(v)*(ARENA_HALF-.45)-p[axis])/v)
  }
  if(s>best){best=s;delta=drift}
  if(s>=.99)break
 }
 return [eye.addScaledVector(delta||new V(),max(0,best-.022)),dir]
}
function wallNear(p,mx,mz){
 let best=.94,wall=null
 function consider(gap,nx,nz){
  let along=abs(nz*mx-nx*mz)
  if(gap<-.02||gap>best||along<.39||mx*nx+mz*nz>.56)return
  best=gap;wall={nx,nz}
 }
 for(let b of blocks){
  if(b.h<p.y+.49)continue
  let x=p.x-b.x,z=p.z-b.z
  if(abs(z)<b.d/2+.17)consider(abs(x)-b.w/2,Math.sign(x),0)
  if(abs(x)<b.w/2+.17)consider(abs(z)-b.d/2,0,Math.sign(z))
 }
 return wall
}
function travel(p,q,dt,bot,i){
 let u=clamp(q.u,-1,1),v=clamp(q.v,-1,1);if(p.cd&&!u&&!v)v=1
 let mag=max(1,hypot(u,v)),mx=(u*cos(p.a)+v*sin(p.a))/mag,mz=(u*sin(p.a)-v*cos(p.a))/mag
 p.jumpBuffer=q.jump?.145:max(0,p.jumpBuffer-dt);q.jump=false
 let ox=p.x,oz=p.z,was=p.grounded,oldWall=p.wall
 let n=Math.ceil(dt*120),h=dt/n
 for(let tick=0;tick<n;tick++){
  p.grace=p.grounded?.105:max(0,p.grace-h)
  p.detach=max(0,p.detach-h)
  let wall=!p.grounded&&p.y>.3&&!p.detach&&!p.pin&&p.wallLeft>0&&p.vy<7?wallNear(p,mx,mz):null
  if(p.jumpBuffer&&!p.pin&&(wall||p.grace)){
   p.vy=wall?11.3:team[i]===1?13.6:11.85
   if(wall){p.kx=wall.nx*8;p.kz=wall.nz*8;p.detach=.35;p.wallLeft=0}
   p.grounded=false;p.grace=p.jumpBuffer=0
   if(i===me)tone(wall?390:160,.19,.059,wall?1150:590,'triangle')
   wall=null
  }
  let spec=specs[team[i]],speed=p.stun?0:p.link?29:p.cd?spec[3]:p.pin?0:p.low?2.35:p.guard?3.6:spec[2]*(bot?.76:1)*(team[i]===1&&!p.grounded?1.17:hyper(i)?1.2:1),stride=speed*mobility(p)*(operation&&i===0&&operation.carry&&!p.cd?ShadowOps.kit[operation.k][4]:1),vx=mx*stride,vz=mz*stride
  p.wall=0
  if(wall){
   let {nx,nz}=wall
   p.wallLeft-=h;p.vy=1.2-.9*(1-p.wallLeft)
   p.wall=(nx*cos(p.a)+nz*sin(p.a))>=0?1:-1
   p.nx=nx;p.nz=nz
   vx=nx?-nx*2.1:Math.sign(mx)*9.5;vz=nz?-nz*2.1:Math.sign(mz)*9.5
  }else p.vy=max(-26,p.vy-22*h)
  p.kx*=Math.exp(-5*h);p.kz*=Math.exp(-5*h)
  let x=clamp(p.x+(vx+p.kx)*h,-ARENA_LIMIT,ARENA_LIMIT),z=clamp(p.z+(vz+p.kz)*h,-ARENA_LIMIT,ARENA_LIMIT)
  if(surface(x,p.z,.32)<=p.y+.025)p.x=x
  if(surface(p.x,z,.32)<=p.y+.025)p.z=z
  let floor=surface(p.x,p.z,.32)
  p.y+=p.vy*h;p.grounded=p.y<=floor
  if(p.grounded){p.y=floor;p.vy=0;p.wall=0;p.wallLeft=1.05;p.kx=p.kz=0}
 }
 p.run=hypot(p.x-ox,p.z-oz)>.001?1:0
 if(i===me&&p.wall&&!oldWall)tone(440,.2,.06,900)
 if(!was&&p.grounded){if(i===me)tone(114,.16,.07,44);pulse(p.x,p.y+.06,p.z,colors[i%2],1.15,.24)}
}
function shadowSize(p){
 let h=surface(p.x,p.z,.32),s=1
 for(let j=1;j<=10;j++){
  let next=surface(p.x-j*.09,p.z+j*.417)
  if(abs(next-h)>.1){s=max(.075,(j-1)/10);break}
 }
 return [h,s]
}
// Left, centre, right. Steering is in radians per second.
function art(name,close,cost,regen,delay,power,speed,turn,strike){
 return {name,close,cost,regen,delay,power,speed,turn,strike}
}
const specs=[
 ['高機動万能',1,8.1,33,.18,3.35,'距離を選ばない高速連撃。右格闘で左ゲージ回復'],
 ['軽量偵察',1.1,9.5,37,.18,3.6,'上級者向け。空中・全ゲージ満タンで地上の敵に奥義'],
 ['重装射撃',.6,4.45,22,.16,2.15,'厚い装甲と肩部レーザー。被弾から2秒後、ガードで毎秒6修復'],
 ['死神',1.3,8.65,43,.084,3.85,'左で射撃封印。中央と大鎌は装甲貫通。移動＋屈み射撃で滑走'],
 ['高速剣舞',1,8.85,34,.175,3.45,'中央で麻痺。胸の追尾ハートは残り耐久が半分未満で強化']
]
const hyper=i=>team[i]===4&&players[i].h<MAX_HP/2&&!players[i].dead
function launchDive(i,q){
 const p=players[i]
 if(p.grounded||p.energy.some(e=>e<100)||p.pin||p.seal||p.dive||p.stun||p.sp||p.dead)return false
 const j=acquire(i,{a:q.a,p:q.p,aspect:q.aspect},true)
 if(j<0)return false
 p.energy.fill(0);p.dive={j,left:.87};p.guard=p.low=false;p.cd=p.link=p.vy=p.wall=p.safe=0
 return true
}
function diveStep(i,dt){
 const p=players[i],d=p.dive,b=players[d.j]
 d.left-=dt
 const v=core(b).sub(core(p)),len=v.length(),step=min(len,dt*34)
 v.normalize()
 const hitWall=ray(p.x,p.y+.35,p.z,...v.toArray(),step,.16)<step
 if(!hitWall&&d.left>0&&!b.dead&&b.grounded&&!b.safe&&inView(p,b)){
  p.x+=v.x*step;p.z+=v.z*step;p.y=max(surface(p.x,p.z,.32),p.y+v.y*step)
  p.a=atan2(v.x,-v.z)
  if(gap(p,b)>1.32)return
  let kill=harm(i,d.j,78,0)
  emit([i,...core(p).toArray(),...core(b).toArray(),d.j,false,kill,'strike',2])
  p.shot=.36
 }else p.stun=1.45
 p.dive=null;p.buff=0;p.vy=-9
}
// Per slot, seconds: melee anticipation / repeat / recovery, shot recovery / charge.
const rhythm=[
 [[.08,.42,.12,.045],[.15,.73,.23,.15],[.12,.62,.20,.18]],
 [[.065,.39,.09,.055],[.13,.68,.18,.10],[.105,.56,.14,.095]],
 [[.24,.79,.26,.19],[.34,1.08,.39,.37,.28],[.30,.97,.33,.29]],
 [[.115,.48,.14,.055],[.235,.89,.32,.28,.19],[.145,.64,.20,.16]],
 [[.075,.405,.10,.07],[.135,.69,.19,.16],[.11,.59,.155,.12]]
]
function mobility(p){
 if(p.cd||p.link||p.slide||!p.recover)return 1
 if(p.wind)return p.melee?.6:.32
 return 1-min(.87,p.recover*2.5)*unit(1-p.attack/p.recover)
}
function resolveAttack(i){
 const p=players[i],{j,s,bot,aim}=p.wind,k=team[i],w=arts[k][s]
 p.wind=null;p.attack=0
 if(aim){shootInk(i,aim,bot);return}
 const b=players[j],o=core(p),end=core(b),scale=b.guard?.23:1
 if(b.dead||!closeTo(p,j)||!clearPath(o,end)){
  const tip=o.clone().add(new V(sin(p.a),0,-cos(p.a)).multiplyScalar(specs[k][5]*.75))
  emit([i,...o.toArray(),...tip.toArray(),-1,false,false,'miss',s])
  return
 }
 let kill=harm(i,j,w.strike*scale*(bot?.72:1),0,k===3)
 if(!b.safe&&!b.dive&&!b.guard&&s===2&&!kill){
  if(k===1)b.pin=max(b.pin,.78)
  if(k===3){p.cool=max(0,p.cool-1.2)}
  if(k===0)p.energy[0]=min(100,p.energy[0]+18)
 }
 if(!b.safe&&!b.dive){let force=[3,12,6][s]*scale/max(.1,gap(p,b));b.kx+=(b.x-p.x)*force;b.kz+=(b.z-p.z)*force}
 emit([i,...o.toArray(),...end.toArray(),j,false,kill,b.guard?'block':'strike',s])
}
const arts=[
 [art('墨連弾','筆払い',11,30,.21,13,32,1.6,29),art('朱一直線','朱突き',48,18,.58,35,0,0,45),art('狐火双星','焔の輪',78,14,.74,21,18,5,41)],
 [art('氷扇','扇返し',19,39,.32,15,33,1,37),art('氷柱縫い','氷華突',40,32,.46,39,0,0,51),art('雪の蝶','霜裂き',55,28,.54,42,26,5,42)],
 [art('バズーカ','鉄拳',19,24,.58,27,24,1.1,19),art('肩部レーザー','崩山掌',94,13,1.08,69,0,0,27),art('火山弾','震脚',100,12,.93,49,16,2.6,24)],
 [art('封印弾','鎌払い',14,14,.39,10,35,1.8,32),art('魂断ち','断罪',86,10,.88,51,0,0,56),art('三羽烏','影裂き',94,11,.89,16,22,6,41)],
 [art('花弁斬','花散らし',18,28,.31,18,32,1.6,31),art('恋縛光','一閃',58,18,.68,19,0,0,42),art('恋追星','薔薇突き',70,19,.66,13,22,5,37)]
]
let bolts=[]
const gap=(p,b)=>hypot(p.x-b.x,p.y-b.y,p.z-b.z)
const closeTo=(p,j)=>j>=0&&gap(p,players[j])<=specs[team[players.indexOf(p)]][5]
const core=p=>new V(p.x,p.y+(p.low?.82:1.19),p.z)
function clearPath(a,b){
 const d=b.clone().sub(a),len=d.length()
 return ray(...a.toArray(),...d.normalize().toArray(),len)>=len-.001
}
// Intel is scoped to one roster (including restarts and headless CPU rounds).
// Observations are value copies: a fading echo must never follow a hidden player.
const VISION=28,SWEEP_RANGE=58,SWEEP_CD=12,ECHO_LIFE=7
const intelligence=new WeakMap(),routes=new WeakMap()
function chart(i){
 if(!intelligence.has(players))intelligence.set(players,[[],[]])
 return intelligence.get(players)[i&1]
}
function inView(p,b){
 return !p.dead&&!b.hidden&&gap(p,b)<=VISION&&clearPath(core(p),core(b))
}
function spotted(i,j){
 return inView(players[i],players[j])||inView(players[i^2],players[j])
}
function sweepCooldown(p){return operation&&p===players[0]?ShadowOps.kit[operation.k][2]:SWEEP_CD}
function scanReadyIn(p){return p.sweep?max(0,sweepCooldown(p)-(p.sweep.at-time)):0}
function reportSweep(p){
 const n=p.sweep.count
 notice(n?'索敵　'+n+'機を確認':'索敵　反応なし')
 tone(n?520:320,.32,.055,n?1320:180)
}
function scanArea(i){
 const p=players[i],book=chart(i)
 if(p.dead||p.stun||scanReadyIn(p)>0)return
 p.sweep={at:time,x:p.x,z:p.z,count:0}
 for(const j of [i^1,i^3]){
  const b=players[j]
  if(b.dead||hypot(p.x-b.x,p.z-b.z)>SWEEP_RANGE)continue
  p.sweep.count++
  book[j]={x:b.x,z:b.z,at:time,live:false}
 }
 if(i===me){reportSweep(p);if(operation&&i===0&&ShadowOps.ping(operation,p))notice(operation.signal)}
}
function observe(){
 for(let i=0;i<2;i++){
  const book=chart(i)
  for(const j of [i^1,i^3]){
   const b=players[j],last=book[j]
   if(spotted(i,j)){
    book[j]=b.dead?null:{x:b.x,z:b.z,at:time,live:true}
   }else if(last){
    if(last.at-time>=ECHO_LIFE)book[j]=null
    else last.live=false
   }
  }
 }
}
function acquire(i,q,ground=false){
 const p=players[i],[eye,d]=view(p,q.a,q.p,q.aspect),right=new V(cos(q.a),0,sin(q.a)),up=right.clone().cross(d)
 let best=Infinity,id=-1
 players.forEach((b,j)=>{
  if(!ground&&Number.isInteger(q.focus)&&q.focus>=0&&q.focus!==j)return
  if(i%2===j%2||b.dead||b.hidden||ground&&(!b.grounded||b.safe))return
  const target=core(b),v=target.clone().sub(eye),z=d.dot(v),range=gap(p,b)
  if(z<=0||range>VISION)return
  const x=v.dot(right)/(z*.637*(q.aspect||W/H)),y=v.dot(up)/(z*.637)
  if(abs(x)>1||abs(y)>1||!clearPath(eye,target)||!clearPath(core(p),target))return
  const weight=(closeTo(p,j)?0:3)+hypot(x,y)+range*.009
  if(weight<best){best=weight;id=j}
 })
 return id
}
function attackSlot(i,q,bot,s,j){
 const p=players[i],k=team[i],w=arts[k][s],close=closeTo(p,j)
 if(p.dive||p.stun||p.wind||p.seal&&!close||p.shot||p.guard||p.dead||finished()||(!close&&p.energy[s]<w.cost))return
 p.melee=close;p.slot=s;p.swing=s===0?-1:1;p.attack=0;p.safe=0
 const [start,cycle,rest,kick,charge=0]=rhythm[k][s],speed=hyper(i)?.71:1
 p.shot=(close?cycle:w.delay*(k===0&&p.buff?.5:1))*(bot?1.48:1)*speed
 p.recover=(close?rest:kick)*speed
 p.prep=(close?start:charge)*speed
 if(!close)p.energy[s]-=w.cost
 if(p.prep){
  const aim=close?null:{a:q.a,p:q.p,aspect:q.aspect,target:bot?{x:q.target.x,y:q.target.y,z:q.target.z}:null}
  p.wind={j,s,t:p.prep,bot,aim}
  return
 }
 const o=core(p)
 if(k===3&&p.low&&(q.u||q.v)){
  p.slide=.3;p.kx=13*(q.u*cos(p.a)+q.v*sin(p.a));p.kz=13*(q.u*sin(p.a)-q.v*cos(p.a))
 }
 if(!w.turn){shootInk(i,q,bot);return}
 if(k===4&&s===0&&actors[i].origin&&actors[i].origin.distanceTo(o)<1.75&&clearPath(o,actors[i].origin))o.copy(actors[i].origin)
 if(k===4&&s===2)o.y+=.33
 const d=j<0?view(p,q.a,q.p,q.aspect)[1]:core(players[j]).sub(o).normalize()
 const angles=k===4&&s===2?(hyper(i)||p.buff?[-.68,-.35,0,.35,.68]:[-.37,0,.37]):s===0&&k===1?[-.23,-.115,0,.115,.23]:s===2&&k===0?[-.41,.41]:s===2&&k===3?[-.55,0,.55]:[0]
 for(let a of angles){
  let v=d.clone().applyAxisAngle(new V(0,1,0),a)
  if(s===2)v.y+=j<0?0:k===2?.74:.27
  bolts.push({i,j,s,k,bot,o:o.clone(),v:v.normalize(),life:44/w.speed})
 }
 emit([i,...o.toArray(),...o.toArray(),-1,false,false,'launch',s])
}
function advanceBolts(dt){
 bolts=bolts.filter(b=>{
  const {o,v,i,j,k,s,bot}=b,w=arts[k][s]
  if(finished())return false
  if(j>=0&&(!inView(players[i],players[j])||players[j].dead))b.j=-1
  if(b.j>=0){
   const goal=core(players[j]).sub(o).normalize(),angle=v.angleTo(goal)
   v.lerp(goal,min(1,dt*w.turn/max(.001,angle))).normalize()
  }
  const step=w.speed*min(dt,b.life)
  let len=ray(...o.toArray(),...v.toArray(),step,.025),hit=-1
  if(v.y<0)len=min(len,max(0,-o.y/v.y))
  players.forEach((a,n)=>{
   if(n%2===i%2||a.dead||a.safe)return
   let diff=core(a).sub(o),t=clamp(diff.dot(v),0,len)
   if(diff.addScaledVector(v,-t).length()<(a.low?.54:.74)){hit=n;len=t}
  })
  const start=o.clone();o.addScaledVector(v,len);b.life-=dt
  if(hit<0&&len>=step&&b.life>0)return true
  if(hit<0&&b.life<=0)return false
  const kill=hit>=0&&harm(i,hit,w.power*(bot?.63:1),k===1&&s===2?1.2:0)
  emit([i,...start.toArray(),...o.toArray(),hit,false,kill,'impact',s])
  if(hit>=0&&!kill&&!players[hit].dive&&k===3&&s===0)players[hit].seal=1.15
  if(k===2)players.forEach((a,n)=>{
   if(n%2===i%2||a.dead||a.safe||n===hit)return
   const end=core(a)
   if(end.distanceTo(o)>(s===2?5:3.5)||!clearPath(o,end))return
   emit([i,...o.toArray(),...end.toArray(),n,false,harm(i,n,bot?13:22,0),'extra'])
  })
  return false
 })
}
function rescue(i,active){
 const p=players[i],j=i^2,b=players[j]
 if(p.dead||p.h+b.h<2||gap(p,b)>1.65||!clearPath(core(p),core(b))||finished())return
 if(b.dead?j<2||b.dead<=WEAVE:!active)return
 if(b.dive)return
 if(!b.dead&&p.h===b.h){p.link=p.cd=0;return}
 let total=p.h+b.h
 if(b.dead){
  players[j]={...spawn(j),x:b.x,y:b.y,z:b.z,a:b.a,safe:1,energy:[0,0,0]}
  if(inputs[j])inputs[j]={pick:inputs[j].pick,a:b.a,p:.115,u:0,v:0}
 }
 p.h=Math.ceil(total/2);players[j].h=Math.floor(total/2)
 for(const m of [p,players[j]])m.reserve=min(m.reserve,MAX_HP-m.h)
 p.energy.fill(0);p.link=p.cd=0
 emit([i,...core(p).toArray(),...core(b).toArray(),j,false,false,'share'])
}
function shootInk(i,q,bot){
 let p=players[i],o=core(p),[v,d]=view(p,q.a,q.p,q.aspect)
 if(bot){v=o.clone();d=new V(q.target.x-p.x+(random()-.5)*2.9,q.target.y-p.y-.28+(random()-.5)*1.65,q.target.z-p.z+(random()-.5)*2.9).normalize()}
 let k=team[i]
 let dist=ray(v.x,v.y,v.z,d.x,d.y,d.z,min(52,d.y<0?-v.y/d.y:52)),who=-1,pinned=false
 players.forEach((b,j)=>{if(i%2===j%2||b.dead||b.safe)return
 let t=((b.x-v.x)*d.x+(b.z-v.z)*d.z)/(d.x*d.x+d.z*d.z),y=v.y+t*d.y
 if(t>0&&t<dist+.08&&y>=b.y&&y<b.y+(b.low?1.55:2.26)&&hypot(b.x-v.x-d.x*t,b.z-v.z-d.z*t)<(bot?.48:.68)){dist=t;who=j;pinned=false}
 else if(d.y<0){
 let [height,size]=shadowSize(b),ground=(height-v.y)/d.y
 if(ground>0&&abs(dist-ground)<.055&&hypot((v.x+d.x*dist-b.x+.45*size)/.62,(v.z+d.z*dist-b.z-1.93*size)/(2.32*size))<1){who=j;pinned=true}
 }})
 let dest=v.clone().addScaledVector(d,dist),dir=dest.clone().sub(o),len=dir.length();dir.normalize()
 let wall=ray(o.x,o.y,o.z,dir.x,dir.y,dir.z,len)
 if(wall<len-.03){who=-1;dest=o.clone().addScaledVector(dir,wall)}
 let kill=false
 if(who>=0)kill=harm(i,who,Math.round((pinned?12:arts[k][1].power)*(bot?.68:1)),pinned?1.25:0,k===3)
 if(who>=0&&!kill&&!players[who].dive&&k===4)players[who].stun=.79
 emit([i,...o.toArray(),...dest.toArray(),who,pinned,kill,'beam',1])
}
function heart(pos,size,life){
 if(!geos.heart){
  const shape=new T.Shape()
  shape.moveTo(0,-.5);shape.bezierCurveTo(-1,.19,-.32,.68,0,.26);shape.bezierCurveTo(.32,.68,1,.19,0,-.5)
  geos.heart=new T.ShapeGeometry(shape,10)
 }
 const m=mesh(scene,'heart',0xff4184,...pos.toArray(),size,size,size)
 m.material.side=T.DoubleSide;m.quaternion.copy(cam.quaternion);fx.push({m,t:life})
}
// Local strike plane follows the attack direction, including changes in elevation.
function flourish(k,s,a,b,melee,guard=false){
 const c=guard?'#85ffdf':roles[k][5],light=['#fff1ad','#dcffff','#fff19b','#f2d8ff','#fff0fa'][k]
 const axis=b.clone().sub(a).normalize(),side=new V(-axis.z,0,axis.x).normalize(),up=side.clone().cross(axis)
 const origin=melee?b:a
 const stab=s===1||melee&&k===4&&s===2
 if(guard||stab){
  for(let n=0;n<(guard?2:3);n++){
   const pt=origin.clone().addScaledVector(axis,guard?-.15:n*.44)
   const ring=mesh(scene,'ring',n===1?light:c,...pt.toArray(),.24,.24,1)
   ring.lookAt(pt.clone().add(axis))
   fx.push({m:ring,grow:guard?8:4+n,t:.13+n*.035})
  }
  if(guard)return
 }
 if(melee&&stab)trail(a,b,0,light,.055)
 if(melee&&!stab){
  const tilt=[.48,-.68,.08,1.04,-.35][k]*(s===0?1:-1)
  const plane=side.clone().multiplyScalar(cos(tilt)).addScaledVector(up,sin(tilt))
  const reach=min(a.distanceTo(b),3.2),width=k===3?1.59:1.18
  let last
  for(let n=0;n<=12;n++){
   const u=n/12,t=(u-.5)*(s===0?2.45:-2.85)
   const pt=a.clone().addScaledVector(axis,reach*cos(t)).addScaledVector(plane,width*sin(t))
   if(last){
    const m=box(scene,n%4===0?light:c,...pt.clone().lerp(last,.5).toArray(),.026,.014+.073*sin(pi*u),pt.distanceTo(last)*1.08)
    m.lookAt(pt);fx.push({m,t:.09+.135*u})
   }
   last=pt
  }
 }
 if(k===2&&melee&&s===2)pulse(b.x,b.y-1,b.z,c,2.15,.31)
 const count=melee?7:s===0?4:6
 for(let n=0;n<count;n++){
  const t=n*2*pi/count+(s===2?.48:0)
  const radial=side.clone().multiplyScalar(cos(t)).addScaledVector(up,sin(t))
  const pt=origin.clone().addScaledVector(radial,melee?.32:.18)
  if(k===4&&n%2===0){
   heart(pt,.16,.22);fx.at(-1).v=radial.multiplyScalar(3);continue
  }
  const v=radial.multiplyScalar(melee?5:2.3).addScaledVector(axis,melee?1.4:4)
  const m=mesh(scene,['ball','box','box','box','ball'][k],n%2?light:c,...pt.toArray(),k===1?.055:.085,k===3?.063:.052,[.19,.41,.26,.33,.12][k])
  m.lookAt(pt.clone().add(v));fx.push({m,v,t:.13+.03*(n%3)})
 }
}
function chargeLight(b,k){
 const t=unit(b.wind.t/b.prep),beam=!b.melee
 const axis=new V(sin(b.a),0,-cos(b.a))
 for(const side of beam&&k===2?[-.41,.41]:[0]){
  const pt=core(b).addScaledVector(axis,.72).add(new V(side*cos(b.a),beam?.59:.12,side*sin(b.a)))
  const size=(beam?1.17:.73)*t+.13
  const ring=mesh(scene,'ring',roles[k][5],...pt.toArray(),size,size,1)
  ring.lookAt(pt.clone().add(axis));fx.push({m:ring,t:.083})
  const d=.04+(1-t)*(beam?.17:.095)
  fx.push({m:mesh(scene,'ball','#fffade',...pt.toArray(),d,d,d),t:.083})
 }
}
function effect([i,x,y,z,X,Y,Z,j,pin,kill,kind,slot]){
 let a=new V(x,y,z),b=new V(X,Y,Z),k=team[i],c=roles[k][5]
 if(climate&&!reduceEffects()&&['beam','impact','strike','lava','skill'].includes(kind)){
  const l=climate.flash
  l.position.copy(kind==='beam'?a:b);l.position.y+=.55
  l.color.set(kind==='lava'?'#ff7117':c);l.intensity=kill?26:kind==='impact'?10:17
 }
 if(kind==='miss'){flourish(k,slot,a,b,true);return}
 if(kind==='launch'){
  const pos=actors[i]?.origin,src=pos&&pos.distanceTo(a)<1.6?pos:a
  flourish(k,slot,src,src.clone().add(new V(sin(players[i].a),0,-cos(players[i].a))),false)
  if(i===me)tone(slot===2?166:470,.12,.044,slot===2?850:97);return}
 if(kind==='share'){
  trail(a,b,0,'#7effcc',.18);pulse(X,Y-.8,Z,'#69ffd1',2.8,.6)
  if(i===me||j===me){notice('救援成立　耐久力を分配');tone(330,.54,.12,1320)}
  return
 }
 if(kind==='beam'&&actors[i]?.origin&&a.distanceTo(actors[i].origin)<2.7){
 let actor=actors[i]
 if(k===2){
  const p=players[i]
  a.set(p.x+.41*cos(p.a),p.y+(p.low?1.34:1.72),p.z+.41*sin(p.a))
  const left=a.clone().add(new V(-.82*cos(p.a),0,-.82*sin(p.a)))
  trail(left,b,0,'#ffe07c',.143);trail(a,b,0,'#fffbe3',.08)
 }
 else a.copy(actor.origin)
 }
 if(kind==='beam')flourish(k,slot,a,b,false)
 if(kind==='strike'||kind==='block'){
  const guard=kind==='block'
  if(guard)c='#a4ffe8'
  flourish(k,slot,a,b,true,guard)
  trail(a,b,0,c,.19);tone(guard?870:158,.21,.095,guard?420:24,'triangle')
  if(i===me||j===me)notice(guard?'格闘ガード':arts[k][slot].close)
 }
 else if(kind==='lava'){k=2;c='#ff4811';trail(a,b,2,c,1.3);pulse(X,.12,Z,c,2.5);tone(96,.43,.04,25)}
 else if(kind==='skill'){
 for(let h=0;h<4;h++)pulse(X,Y-.08+h*.45,Z,c,k===3?3:1.5,.65)
 if(k===3)trail(a,b,3,c,.17)
 if(k===4)for(let h=0;h<5;h++){let u=X+sin(h*1.3),v=Z+cos(h*1.3);for(let e of [0,1])fx.push({m:box(scene,c,u,Y+.15,v,e?.08:.36,e?.36:.08,.08),v:new V(0,2.8,0),t:.74})}
 if(j===i)announce(i)
 }else{
 trail(a,b,k,c,[.065,.032,.16,.063,.113][k])
 if(k===4&&kind==='beam')for(let n=1;n<8;n++)heart(a.clone().lerp(b,n/8),.29,.21)
 if(k===2&&kind==='impact'){for(let j=0;j<9;j++){let a=j*2*pi/9;let m=mesh(scene,'cone',j%2?0xff4b12:0xffcf59,X,Y,Z,.32,1.15,.32);fx.push({m,t:.36,v:new V(6*sin(a),random()*5,6*cos(a))})}pulse(X,Y+.08,Z,c,slot===2?5:3.5);pulse(X,Y+.18,Z,0xff4a16,2.6);tone(130,.35,.05,24,'triangle')}
 if(k===0){for(let h=1;h<=6;h++){let pt=a.clone().lerp(b,h/7);let m=mesh(scene,'ball',h%2?0xff922c:0x190e21,...pt.toArray(),.16,.16,.16);fx.push({m,t:.16,v:new V(0,1,0)})}}
 if(k===1)for(let h=1;h<4;h++){let l=a.clone().lerp(b,h/4),m=mesh(scene,'cone',0xcfffff,...l.toArray(),.125,.42,.125);m.rotation.z=pi/4;fx.push({m,t:.15})}
 }
 for(let k=0;k<(kill?34:j>=0?15:5);k++){let m=box(scene,k%3?c:0xffeaaa,X,Y,Z,.08,.075,.24);m.rotation.set(random()*6,random()*6,random()*6);fx.push({m,t:random()*.32+.12,v:new V(random()-.5,random()-.25,random()-.5).multiplyScalar(kill?14:7)})}
 if(i===me&&kind!=='extra'){tone([680,1450,190,960,1280][k],.14,k===1?.019:.072,[83,850,39,114,640][k],k===3?'sawtooth':'triangle');if(j>=0){hit=.2;tone(980,.17,.055,1500);if(pin)notice('影縫い')}}
 if(j===me&&(i%2!==me%2)){red=.32;tone(155,.26,.12,34,'sawtooth')}
 if(kill){notice(machines[team[i]]+'　撃破　'+machines[team[j]]);tone(240,.45,.1,60)}
}
// Search the lanes or walk to a teammate's last report. No bot steering
// uses a live enemy coordinate until that bot can actually see the enemy.
function searchLane(p,i){
 const side=i%2?-1:1,wing=i<2?-1:1
 let path=routes.get(p)
 if(!path){
  path={n:0,x:p.x,z:p.z,t:time,detour:0}
  routes.set(p,path)
 }
 const points=[[10,18],[0,12],[0,-12],[24,-18],[10,-43],[-10,-43],[-24,-18],[-24,0],[-24,18],[0,12],[24,0]]
 const mark=chart(i).filter(m=>m&&hypot(m.x-p.x,m.z-p.z)>1.8).sort((a,b)=>
   Number(b.live)-Number(a.live)||a.at-b.at||hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0]
 let [x,z]=points[path.n]
 x*=wing;z*=side
 if(mark){x=mark.x;z=mark.z}
 else if(hypot(x-p.x,z-p.z)<3)path.n=(path.n+1)%points.length
 if(path.t-time>.8){
  if(hypot(p.x-path.x,p.z-path.z)<.9){
   path.detour=time-.68
   if(!mark)path.n=(path.n+1)%points.length
  }
  path.t=time;path.x=p.x;path.z=p.z
 }
 const a=atan2(x-p.x,p.z-z)+(time>path.detour&&path.detour>0?wing*1.54:0)
 const ledge=surface(p.x+sin(a)*1.7,p.z-cos(a)*1.7,.33)
 const buddy=players[i^2],help=i<2&&buddy.dead>WEAVE&&gap(p,buddy)<14&&clearPath(core(p),core(buddy))
 return {a,p:.1,u:0,v:1,link:help,jump:p.grounded&&ledge>p.y+.2||p.wall&&p.wallLeft<.56,
  d:!p.cool&&hypot(x-p.x,z-p.z)>13&&ledge<=p.y+.2,
  scan:!scanReadyIn(p)&&!mark?.live&&DURATION-time>(i<2?3.6:7.6)}
}
function ai(p,i){
 let b,near=Infinity
 players.forEach((t,j)=>{
  if(j%2===i%2||t.dead||!inView(p,t))return
  const r=gap(p,t)
  if(r<near){near=r;b=t}
 })
 if(!b)return operation?operationMove(p,i):searchLane(p,i)
 let a=atan2(b.x-p.x,p.z-b.z)
 let ledge=surface(p.x+sin(a)*1.7,p.z-cos(a)*1.7,.33)
 let hop=p.grounded&&(ledge>p.y+.2||near<14&&sin(time*2.25+i*1.7)>.987)||p.wall&&p.wallLeft<.56
 const buddy=players[i^2],help=i<2&&buddy.dead>WEAVE&&gap(p,buddy)<14&&clearPath(core(p),core(buddy))
 return {a,target:b,link:help,slot:Math.floor(time*1.3+i)%3,guard:(p.reserve>0&&!p.breakTime&&near>18)||near<specs[team[i]][5]&&sin(time*5+i)>.56,p:atan2(p.y-b.y,max(1,near)),jump:hop,u:sin(time*1.65+i)*.9,v:p.wind&&p.melee?.6:near>10?1:near<5?-.75:.1,f:near<26&&!b.safe,d:p.pin>0&&random()<.018}}
function step(dt){
 time-=dt;if(finished())return
 if(stage===2)volcano()
 if(operation){const before=operation.signal;ShadowOps.step(operation,players,dt);if(before!==operation.signal&&operation.signal)notice(operation.signal);if(finished())return}
 const commands=players.map((p,i)=>{
  if(p.dead)return
  const bot=i!==0&&!inputs[i],q=i===0?control():bot?ai(p,i):inputs[i]
  if(q.scan){scanArea(i);q.scan=false}
  p.guard=!p.stun&&!p.dive&&!!q.guard&&!p.cd&&!p.pin&&p.shot<=.16
  p.low=!!q.low&&p.grounded&&!p.cd
  return q
 })
 players.forEach((p,i)=>{
  if(finished())return
  if(p.dead){p.y=max(surface(p.x,p.z),p.y-dt*6);p.dead=max(0,p.dead-dt);if(!p.dead){players[i]=spawn(i);if(inputs[i])inputs[i]={pick:inputs[i].pick,a:players[i].a,p:.115,u:0,v:0,f:false};if(i===me){reset();yaw=players[i].a;pitch=.115}}return}
  const q=commands[i],k=team[i],bot=i!==0&&!inputs[i],ally=players[i^2]
  p.lockId=-1
  if(!q)return
  for(let key of ['sp','buff','safe','cool','pin','shot','seal','stun','slide'])p[key]=max(0,(p[key]||0)-dt)
  if(!p.dive)arts[k].forEach((w,s)=>p.energy[s]=min(100,p.energy[s]+dt*w.regen*(hyper(i)||k===4&&p.buff?1.65:1)))
  if(k===2)repairHull(p,dt)
  p.a=q.a;p.side=q.u||0;p.reverse=q.v<0;p.aim=q.p??.1;p.attack=min(2,p.attack+dt);p.casting=min(3,p.casting+dt)
  if(p.stun&&p.wind){p.wind=null;p.attack=2}
  if(p.wind&&(p.wind.t-=dt)<=1e-8)resolveAttack(i)
  if(p.stun){p.cd=p.link=p.jumpBuffer=p.wall=0;p.detach=.2;p.guard=false;q.s=q.jump=q.link=q.d=false;travel(p,{u:0,v:0},dt,bot,i);return}
  if(!p.dive&&!p.sp&&!p.wind&&(bot?(k===1?!p.grounded&&p.y>1&&q.f:q.f&&q.target&&gap(p,q.target)<(k===3?10:16)):q.s))cast(i,q)
  if(p.dive){p.guard=p.low=false;q.s=q.jump=q.link=q.d=false;diveStep(i,dt);return}
  q.s=false
  if(!p.cool&&!p.wind&&(q.d||q.link&&(!ally.dead||i<2&&ally.dead>WEAVE))){
   p.link=(q.link&&(!ally.dead||i<2&&ally.dead>WEAVE))?.54:0
   p.cool=stage===1?1.5:3;p.cd=p.link||specs[k][4];p.pin=0;p.low=p.guard=false
   if(i===me)tone(120,.22,.1,720)
  }
  q.d=q.link=false
  const id=acquire(i,{...q,p:p.aim}),near=closeTo(p,id)
  p.lockId=id
  let move=q
  if(p.link||near){
   const b=p.link?ally:players[id]
   p.a=atan2(b.x-p.x,p.z-b.z)
   move={...q,u:p.link?0:q.u,v:p.link?min(1,gap(p,b)/(29*dt)):q.v>0&&gap(p,b)<1.5?0:q.v}
  }
  if(q.low&&!p.grounded){p.vy=-16;p.detach=.18;p.jumpBuffer=0}
  if(p.link||ally.dead)rescue(i,p.link)
  const burst=min(dt,p.cd),rescuing=p.link>0
  if(burst){
   travel(p,move,burst,bot,i)
   p.cd=max(0,p.cd-burst);p.link=max(0,p.link-burst)
  }
  if(dt>burst)travel(p,rescuing?q:move,dt-burst,bot,i)
  q.jump=false
  if(rescuing||ally.dead)rescue(i,rescuing)
  if(q.f&&!p.link&&!p.shot&&!(bot&&k===1&&!p.sp&&q.target&&gap(p,q.target)<14&&p.energy.some(e=>e<100)&&!near)){
   const target=acquire(i,{...q,p:p.aim})
   p.lockId=target
   let slot=q.slot??0
   if(bot&&!closeTo(p,target)&&p.energy[slot]<arts[k][slot].cost)slot=arts[k].findIndex((w,s)=>p.energy[s]>=w.cost)
   if(slot>=0)attackSlot(i,q,bot,slot,target)
  }
 })
 advanceBolts(dt)
 observe()
}
function label(s,x,y,size=16,c='white'){ctx.textAlign='center';ctx.font='bold '+size+'px system-ui';ctx.fillStyle=c;ctx.shadowColor='#14091f';ctx.shadowBlur=5;ctx.fillText(s,x,y);ctx.shadowBlur=0}
function circle(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke()}
const REPAIR=5,WIN=8,DURATION=180
const finished=()=>operation?ShadowOps.finish(operation,score,time)!==null:time<=0||max(...score)>=WIN
// Bake a neutral pose into rigid clusters. Each socket has its own arc and latch time.
const WEAVE=1.86,BREAK=1.18
const unit=x=>clamp(x,0,1),ease=x=>{x=unit(x);return x*x*(3-2*x)}
function segment(a){
 let p=group(scene),parts=new Map(),saved=a.p.position.clone(),rot=a.p.rotation.clone()
 a.p.position.set(0,0,0);a.p.rotation.set(0,0,0);a.pace=0
 pose(a,{run:0,attack:2,casting:3},0);a.p.updateMatrixWorld(true)
 let map=new Map([[a.head,9]])
 for(let [j,l] of a.legs.entries()){map.set(l.hip,1+j);map.set(l.knee,3+j)}
 for(let [j,l] of a.arms.entries()){map.set(l.upper,5+j);map.set(l.elbow,7+j)}
 a.wings.forEach((m,j)=>map.set(m,10+j))
 let q=new V()
 a.p.traverse(m=>{
  if(!m.isMesh)return
  let n=m
  while(n!==a.p&&!map.has(n))n=n.parent
  q.setFromMatrixPosition(m.matrixWorld)
  let id=map.get(n)??(abs(q.x)>.245?(q.x>0?13:12):0)
  if(!parts.has(id))parts.set(id,{id,node:group(p),center:new V()})
  let {node,center}=parts.get(id),piece=new T.Mesh(m.geometry,m.material)
  m.matrixWorld.decompose(piece.position,piece.quaternion,piece.scale)
  piece.userData={...m.userData};node.add(piece);center.add(q)
 })
 for(let {node,center} of parts.values()){
  center.divideScalar(node.children.length)
  for(let child of node.children)child.position.sub(center)
 }
 a.p.position.copy(saved);a.p.rotation.copy(rot);a.origin=null
 p.visible=false
 return {p,parts:[...parts.values()],batches:batchRig(p)}
}
function rebuild(i,b,remaining,preview=false){
 let r=actors[i],rig=r.rig??=segment(r)
 let age=REPAIR-remaining,inward=remaining<=WEAVE,t=inward?unit(1-remaining/WEAVE):unit(age/BREAK)
 let origin=inward&&!preview?spawn(i):b
 let {x,y,z,a}=origin
 let u=ease((t-.62)/.27),turn=preview?exhibit.rot:-a
 let side=inward?(1-u)*min(1.52,W/H*.97):0,angle=turn+.14*sin(t*pi)
 let offset=new V(side,0,-.33*side).applyAxisAngle(new V(0,1,0),turn)
 rig.p.visible=inward||age<BREAK
 rig.p.position.set(x-offset.x*.62,y,z-offset.z*.62)
 rig.p.rotation.y=angle
 const scatter=1-(1-t)**3
 for(let part of rig.parts){
  let {node,id,center}=part,sign=center.x>0?1:-1
  let delay=[.12,.03,.07,0,.04,.23,.28,.32,.35,.43,.26,.29,.19,.22][id]
  let loose=inward?1-ease((t-delay)/.395):scatter
  let alpha=1.14*sign+id*2.4
  let xPush=(id===9?-.313:sign*(.69+.26*sin(id*8.1)))*loose
  let yPush=(id===9?.301:id===0?.39:.39*sin(alpha)+.15)*loose
  node.position.copy(center)
  node.position.x+=xPush*(inward?1:1.38)
  node.position.y+=yPush+(inward?.15*sin(pi*loose):.77*4*t*(1-t)-1.68*t*t)
  node.position.z+=cos(alpha)*loose*(inward?.52:.82)
  node.rotation.set(loose*sin(alpha)*1.29,loose*sign*(inward?1.54:4*t),loose*(inward?.73*sign:sign*t*6.7))
  node.scale.setScalar(inward?(.58+.42*(1-loose))*ease(t*7):1-ease((t-.38)/.52))
  part.loose=loose
 }
 let cue=inward?2+(t>.82?4:Math.floor(t*4)):age<BREAK?0:1
 if(r.cue!==cue&&(preview||i===me)){
  if(!cue){tone(179,.65,.135,28,'sawtooth');tone(1700,.32,.041,80,'square')}
  if(cue>=2&&cue<6)tone([247,370,494,740][cue-2],.29,.076,1108,'triangle')
  if(cue===6){tone(93,.44,.13,37);tone(1440,.61,.064,720);tone(496,.69,.052,992)}
 }
 r.cue=cue
 return {rig,r,inward,t,age}
}
function ritualArt({rig,r,inward,t,age}){
 const c=ctx,col=roles[r.k][5],tau=pi*2
 if(!inward&&age>BREAK){
  portrait(r.k,.56,'break');return
 }
 if(!inward&&t>.21)portrait(r.k,(t-.21)/.79,'break')
 if(inward)portrait(r.k,t,'repair')
 let project=v=>{v.project(cam);return [(1+v.x)*W/2,(1-v.y)*H/2]}
 let center=rig.p.position.clone();center.y+=1.14
 let [x,y]=project(center.clone()),R=abs(y-project(center.clone().add(new V(0,1,0)))[1])
 if(!Number.isFinite(R)||R<5)return
 const flare=inward?Math.exp(-(((t-.848)/.079)**2)):Math.exp(-((t/.153)**2))
 c.save();c.lineCap='round'
 let gradient=(a,b,d,color,alpha)=>{
  let g=c.createRadialGradient(a,b,0,a,b,d)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(a-d,b-d,2*d,2*d)
 }
 c.globalCompositeOperation='lighter'
 gradient(x,y,1.6*R,col,.19+flare*.62)
 if(inward){
  let [gx,gy]=project(rig.p.position.clone())
  c.save();c.translate(gx,gy);c.scale(1,.22);c.rotate(t*2)
  c.globalAlpha=.86*ease(t*6);c.strokeStyle=col;c.lineWidth=3
  for(let h of [.79,.95,1,1.16]){c.beginPath();c.arc(0,0,R*h,0,tau);c.stroke()}
  for(let j=0;j<36;j++){
   c.rotate(tau/36);c.fillStyle=j%3?col:'#fff2a3';c.fillRect(R*1.012,-2,j%3?R*.052:R*.126,4)
  }
  c.restore()
 }
 if(inward&&t<.85){
  c.globalCompositeOperation='source-over'
  c.globalAlpha=ease(t*7)*(1-ease((t-.66)/.17))
  const tips=shadowHand(r.k,t)
  let alpha=ease(t*9)*(1-ease((t-.683)/.159))
  for(let {node,id,loose} of rig.parts){
   if(id===0||id>11)continue
   let [a,b]=tips[id%4],[e,f]=project(node.getWorldPosition(new V()))
   let v=a+(e-a)*.64+sin(id*7+t*6)*R*.09,w=b+(f-b)*.37+R*(id%2?.38:-.13)*(.46+.54*loose)
   c.globalAlpha=alpha;c.globalCompositeOperation='source-over'
   c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(v,w,e,f)
   c.strokeStyle='#100a22';c.lineWidth=clamp(R*.026,3,8);c.stroke()
   c.strokeStyle=col;c.lineWidth=2.4;c.stroke()
   c.strokeStyle='#fff4b9';c.lineWidth=.94;c.stroke()
   let n=(t*3+id*.31)%1,m=1-n
   c.globalCompositeOperation='lighter'
   gradient(m*m*a+2*m*n*v+n*n*e,m*m*b+2*m*n*w+n*n*f,.06*R,col,alpha)
   gradient(e,f,R*.128,col,alpha)
   c.globalAlpha=alpha;c.fillStyle='#fffacf';c.fillRect(e-2,f-2,4,4)
   gradient(a,b,R*.065,'#fff6b6',alpha)
  }
 }
 if(!inward){
  c.save();c.globalCompositeOperation='source-over'
  for(let j=0;j<21;j++){
   let a=2.4*j,L=R*(.39+1.9*Math.sqrt(t))*(.67+.31*sin(8*j))
   c.save();c.translate(x+cos(a)*L,y+sin(a)*L);c.rotate(a)
   c.globalAlpha=.9*(1-ease(t*1.32))
   c.fillStyle='#180e23';c.beginPath();c.moveTo(-L*.57,0);c.lineTo(0,-R*.029);c.lineTo(R*.35,0);c.lineTo(0,R*.031);c.closePath();c.fill()
   c.fillStyle=col;c.fillRect(-L*.35,-1,L*.36,2);c.restore()
  }
  c.restore()
 }
 let power=inward?flare:(1-t)**2
 for(let j=0;j<96;j++){
  let a=j*2.39996+age*.33,s=(j*.41421356)%1
  let l=R*(inward?((s+1-t*1.67)%1+1)%1*1.42:(.51+s*2.38)*Math.sqrt(t))
  let X=x+cos(a)*l,Y=y+sin(a)*l*(inward?1.02:.81)+(inward?0:t*t*R*.57)
  c.globalAlpha=unit((inward?.68:1-t)*(.32+s))
  c.strokeStyle=j%3?col:'#ffe8a7';c.lineWidth=1+s*2.6
  c.beginPath();c.moveTo(X,Y);c.lineTo(X+cos(a)*R*(.024+power*.38)*s,Y+sin(a)*R*(.024+power*.38)*s);c.stroke()
 }
 c.globalAlpha=inward?power:(1-t)**1.6;c.strokeStyle='#fff1bf'
 for(let j=0;j<3;j++){
  c.lineWidth=2+j*2;c.beginPath();c.arc(x,y,R*(.56+j*.29)*(inward?.8+2*abs(t-.84):.38+4*t),0,tau);c.stroke()
 }
 c.save();c.translate(x,y);c.scale(1,.058);gradient(0,0,3*R,'#fffbd0',flare);c.restore()
 gradient(x,y,R*.95,'#fff7e1',flare)
 c.restore()
}

function spectator(p){
 const partner=me^2
 if(p.dead<=WEAVE){
  let b=spawn(me),t=1-p.dead/WEAVE,aim=new V(b.x,b.y+1.09,b.z),a=b.a-.37+.58*t,dist=max(3.82,2.99*H/W)+.31*sin(t*pi)-.35*ease((t-.85)/.15)
  let eye=new V(b.x+sin(a)*dist,b.y+1.55-.69*t,b.z-cos(a)*dist)
  return [me,eye,aim.sub(eye).normalize()]
 }
 if(p.dead<=REPAIR-BREAK&&!players[partner].dead){
  let ally=players[partner]
  return [partner,...view(ally,ally.a,ally.aim??.115)]
 }
 let aim=new V(p.x,p.y+1.04,p.z),eye,far=0,dist=max(3.27,2.5*H/W)+.88*sin(unit((REPAIR-p.dead)/BREAK)*pi)
 for(let angle of [0,.78,-.78,1.57,-1.57,pi]){
  let a=p.a+angle+.18*sin(REPAIR-p.dead),delta=new V(sin(a)*dist,.36,-cos(a)*dist)
  let space=ray(...aim.toArray(),...delta.toArray(),1,.17)
  if(space>far){far=space;eye=aim.clone().addScaledVector(delta,space*.95)}
  if(space>.95)break
 }
 eye??=aim.clone().add(new V(0,2,.15))
 return [me,eye,aim.sub(eye).normalize()]
}
function mapFrame(){
 const size=min(150,W*.246,H*.222)
 return {size,left:10,top:touch?59:W>680?43:10,footer:touch?25:22}
}
function onChart(x,y){
 const {size,left,top,footer}=mapFrame()
 return x>=left&&x<=left+size&&y>=top&&y<=top+size+footer
}
function minimap(){
 const {size,left,top,footer}=mapFrame(),half=size/2
 const span=ARENA_HALF*2,scale=(size-11)/span,unit=clamp(size/144,.66,1)
 const own=players[me],book=chart(me),cd=scanReadyIn(own)
 ctx.save()
 ctx.translate(left+half,top+half)
 ctx.beginPath();ctx.roundRect(-half,-half,size,size+footer,8)
 ctx.fillStyle='#0d1021db';ctx.fill()
 ctx.strokeStyle=cd?'#e9cf9487':'#7cf5dbbc';ctx.lineWidth=1;ctx.stroke()
 ctx.fillStyle=cd?'#bedaf11c':'#69f5d429'
 ctx.fillRect(-half,half,size,footer-2)
 ctx.fillStyle=cd?'#b6bff8':'#7bf8da'
 ctx.fillRect(-half+3,half,(size-6)*(1-cd/sweepCooldown(own)),2)
 label(cd?'索敵 '+Math.ceil(cd)+'秒':typeof gamepadHintsActive==='function'&&gamepadHintsActive()?'X / □　索敵':touch?'タップで索敵':'Q　索敵',0,half+footer*.71,min(14,size/6.5),cd?'#d0d9ef':'#95ffe2')
 ctx.beginPath();ctx.rect(-half,-half,size,size);ctx.clip()
 ctx.fillStyle='#cbd5ed2e'
 for(let n=-1;n<=1;n++){
  ctx.fillRect(-half,n*size/4-.5,size,1)
  ctx.fillRect(n*size/4-.5,-half,1,size)
 }
 ctx.fillStyle='#d4d8ef4f'
 for(const b of blocks)ctx.fillRect((b.x-b.w/2)*scale,(b.z-b.d/2)*scale,b.w*scale,b.d*scale)
 ctx.beginPath();ctx.arc(own.x*scale,own.z*scale,VISION*scale,0,pi*2)
 ctx.fillStyle='#76e6f018';ctx.fill()
 ctx.lineWidth=1;ctx.strokeStyle='#72e0f997';ctx.stroke()
 for(const m of [own,players[me^2]]){
  const s=m.sweep
  if(!s||s.at-time>1.15)continue
  const t=clamp((s.at-time)/1.15,0,1)
  ctx.globalAlpha=1-t
  circle(s.x*scale,s.z*scale,t*SWEEP_RANGE*scale,'#96ffe1')
  ctx.globalAlpha=1
 }
 function marker(i){
  const b=players[i],enemy=i%2!==me%2,alert=enemy&&b.lockId===me
  const point=book[i]
  if(enemy&&!point)return
  if(enemy&&!point.live){
   const age=point.at-time
   ctx.save();ctx.translate(point.x*scale,point.z*scale);ctx.rotate(pi/4)
   ctx.globalAlpha=clamp(1-age/ECHO_LIFE,.27,1)
   const r=4.4*unit
   ctx.strokeStyle='#1c0f1f';ctx.lineWidth=4;ctx.strokeRect(-r,-r,2*r,2*r)
   ctx.strokeStyle='#ffba64';ctx.lineWidth=2;ctx.strokeRect(-r,-r,2*r,2*r)
   ctx.restore()
   return
  }
  if(b.dead||b.hidden)return
  ctx.save();ctx.translate(b.x*scale,b.z*scale);ctx.rotate(i===me?yaw:b.a);ctx.scale(unit,unit)
  if(alert){
   circle(0,0,8,'#220f20')
   circle(0,0,8,'#ff473e')
   ctx.globalAlpha=.69+.3*sin(clock*7)
   circle(0,0,9.5+sin(clock*7),'#ffe799')
   ctx.globalAlpha=1
  }
  const n=alert?6.6:i===me?6:5
  ctx.beginPath();ctx.moveTo(0,-n*1.25);ctx.lineTo(n*.86,n);ctx.lineTo(0,n*.55);ctx.lineTo(-n*.86,n);ctx.closePath()
  ctx.lineJoin='round';ctx.lineWidth=2.5;ctx.strokeStyle='#0a0a18';ctx.stroke()
  ctx.fillStyle=alert?'#fff2a0':enemy?'#ff776e':i===me?'#fff':'#60f6eb';ctx.fill()
  ctx.restore()
 }
 if(operation)for(const a of operationMarkers()){
  const x=a.x*scale,z=a.z*scale;circle(x,z,max(3,a.r*scale),a.color);label(a.label,x,z-5,9,a.color)
 }
 marker(me^2)
 for(const active of [false,true])for(const i of [me^1,me^3])if((!!book[i]?.live&&players[i].lockId===me)===active)marker(i)
 marker(me)
 if(!touch&&size>=100){
  const start=-half+6,end=start+20*scale,level=half-6
  ctx.beginPath();ctx.moveTo(start,level-2);ctx.lineTo(start,level);ctx.lineTo(end,level);ctx.lineTo(end,level-2)
  ctx.lineWidth=1;ctx.strokeStyle='#f5e5bf';ctx.stroke()
  label('20m',(start+end)/2,level-4,9,'#f5e5bf')
 }
 ctx.restore()
 return top+size+footer
}
function draw(dt){
 let p=players[me],a=yaw,[watch,pos,d]=p.dead?spectator(p):[me,...view(p,a,pitch)]
 if(p.dead){cut=null;alerts=[];a=players[watch].a;ft=0}
 cam.position.copy(pos);cam.lookAt(pos.clone().add(d));cam.updateMatrixWorld();sky.position.copy(pos);weather(dt)
 animateField();ctx.clearRect(0,0,W,H);hit-=dt;red-=dt;ft-=dt
 if(red>0){let g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,hypot(W,H)/2);g.addColorStop(.48,'transparent');g.addColorStop(1,'rgba(255,31,0,'+red*(reduceEffects()?.85:2.7)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 for(let b of bolts){
  if(!nearbyBolt(me,b))continue
  const o=new V().copy(b.o),s=b.s===2?.3:.17,c=roles[b.k][5]
  if(b.k===4&&b.s===2){heart(o,.56,.088);trail(o,o.clone().addScaledVector(b.v,-1.18),0,'#ff91c5',.083);continue}
  if(b.k===4){const blade=box(scene,'#ffe5ee',...o.toArray(),1.27,.07,.15);blade.rotation.y=atan2(b.v.x,b.v.z);blade.rotation.z=.33;fx.push({m:blade,t:.084})}
  const m=mesh(scene,b.k===1?'cone':'ball',c,...o.toArray(),s,s*1.4,s)
  fx.push({m,t:.09});trail(o,o.clone().addScaledVector(b.v,-.88),0,c,s*.34)
 }
 let cinema
 actors.forEach(({p:m,shade},i)=>{
 let b=players[i],c=colors[i%2];m.visible=shade.visible=!b.dead
 const actor=actors[i]
 if(i%2!==me%2&&!inView(players[watch],b)){
  m.visible=shade.visible=false
  if(actor.rig)actor.rig.p.visible=false
  actor.cue=actor.origin=null
  return
 }
 if(b.dead){
  if(actor.cue==null){
   actors[i].origin=null
   if(i===me)reset()
  }
  const frame=rebuild(i,b,b.dead)
  if(i===me&&watch===me)cinema=frame
  return
 }
 actor.cue=null
 if(actors[i].rig)actors[i].rig.p.visible=false
 m.position.set(b.x,b.y,b.z);m.rotation.y=-b.a;let [landing,scale]=shadowSize(b)
 shade.position.set(b.x-.45*scale,landing+.02,b.z+1.93*scale);shade.scale.z=scale;shade.rotation.y=-.23
 if(i===watch&&pos.distanceTo(new V(b.x,b.y+1.46,b.z))<1.65)m.visible=false
 pose(actors[i],b,dt)
 if(b.wind)chargeLight(b,team[i])
 if(b.link){
  let halo=mesh(scene,'ring','#ffe9a6',b.x+sin(b.a)*.76,b.y+1.1,b.z-cos(b.a)*.76,2,2,1)
  halo.rotation.y=-b.a;fx.push({m:halo,t:.09})
 }
 if(b.dive)trail(core(b),core(b).add(new V(-sin(b.a)*2,1.36,cos(b.a)*2)),0,'#83fbff',.28)
 if(hyper(i))for(let j=0;j<3;j++){
  const a=clock*3+j*2*pi/3
  heart(new V(b.x+sin(a)*.83,b.y+1.25+.35*cos(a*2),b.z+cos(a)*.83),.19,.086)
 }
 if(b.buff&&team[i]===0){
 for(let j=0;j<3;j++){let a=clock*5+j*2*pi/3
 let m=mesh(scene,'ball',0xff6722,b.x+.78*cos(a),b.y+1.3+.29*sin(a*2),b.z+.78*sin(a),.19,.31,.19);fx.push({m,t:.09})}
 }else if(b.buff&&team[i]===2){
 for(let j=0;j<6;j++){let a=clock*1.4+j*pi/3
 let m=mesh(scene,'ring',0xffce4d,b.x+.84*sin(a),b.y+1.08,b.z+.84*cos(a),.8,1.45,1);m.rotation.y=a;fx.push({m,t:.05})}
 }else if(b.buff){let m=mesh(scene,'ring',roles[team[i]][5],b.x,b.y+1+sin(clock*7),b.z,1.55,1.55,1);m.rotation.x=pi/2;fx.push({m,t:.08})}if(b.pin||b.cd){let f=mesh(scene,'ring',b.pin?0xffcb41:c,b.x,b.y+.2+random()*1.5,b.z,1.3,1.3,1);f.rotation.x=pi/2;fx.push({m:f,t:.15})}
 if(b.wall){
   let m=box(scene,c,b.x-b.nx*.27,b.y+.26,b.z-b.nz*.27,.08,.12,.08)
   fx.push({m,t:.21,v:new V(b.nx,-.4,b.nz)})
 }
 if(i===watch||p.dead&&watch===me)return
 if(b.guard){
  const pt=core(b).project(cam)
  if(abs(pt.z)<1){
   ctx.save();ctx.translate((pt.x+1)*W/2,(1-pt.y)*H/2)
   ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(14,-11);ctx.lineTo(12,6);ctx.lineTo(0,17);ctx.lineTo(-12,6);ctx.lineTo(-14,-11);ctx.closePath()
   ctx.fillStyle='#092439bc';ctx.fill();ctx.strokeStyle='#8fffe0';ctx.lineWidth=2;ctx.stroke()
   label('守',0,5,13,'#baffea');ctx.restore()
  }
 }
 let v=new V(b.x,b.y+2.66,b.z).project(cam),x=W*(1+v.x)/2,y=H*(1-v.y)/2
 if(abs(v.z)<1&&x>12&&x<W-12&&y>5&&y<H){label(b.dive?'無敵':b.stun?'麻痺':b.seal?'封':b.pin?'縫':b.safe?'護':b.guard?'格闘ガード':machines[team[i]],x,y-7,14,b.guard?'#aaffde':c);ctx.fillStyle='#150f1d';ctx.fillRect(x-25,y,50,5);ctx.fillStyle=c;ctx.fillRect(x-25,y,50*b.h/MAX_HP,5)}
 else if(i%2!==me%2){let angle=atan2(b.x-p.x,p.z-b.z)-a;label(sin(angle)>0?'▶':'◀',sin(angle)>0?W-16:16,H*.46,20,c)}
 })
 updateParticles(dt)
 if(operation)updateOperationMarks()
 renderScene(cinema?.inward?cinema:null)
 if(!cinema)airLight()
 if(cinema)ritualArt(cinema)
 let x=W/2,y=H/2,r=radius(),s=Math.ceil(max(0,time))
 if(p.casting<1.2&&!p.dead&&actors[me].p.visible)threads(actors[me],1-p.casting/1.2)
 if(!p.dead&&p.wall){
  let edge=p.wall>0?0:W,sign=p.wall>0?1:-1
  let wash=ctx.createLinearGradient(edge,0,edge+sign*W*.19,0)
  wash.addColorStop(0,'#4aeaff6b');wash.addColorStop(1,'transparent')
  ctx.fillStyle=wash;ctx.fillRect(0,0,W,H)
  ctx.strokeStyle='#bbffffad';ctx.lineWidth=1.7
  for(let j=0;j<16;j++){
   let u=(clock*2.9+j*.618)%1
   let v=(j/15-.5)*H
   ctx.beginPath();ctx.moveTo(edge+sign*u*W*.25,y+v*(1-u*.48));ctx.lineTo(edge+sign*(u+.15)*W*.25,y+v*(1-(u+.15)*.48));ctx.stroke()
  }
 }
 ctx.save();if(touch&&!p.dead){const narrow=W<12*r+165;ctx.translate(narrow?2.72*r:x,narrow?H-5.35*r:H-47);const zoom=narrow?min(.72,r/43):.72;ctx.scale(zoom,zoom);ctx.translate(-x,0)}
 ctx.fillStyle='#090a1ad6';ctx.fillRect(x-109,9,218,49)
 label(Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),x,41,22);(operation?operationScore():score).forEach((n,i)=>label(n,x+(i?78:-78),44,31,colors[i]))
 ctx.restore();label('Ⅱ',W-24,touch?76:38,24)
 if(operation&&!p.dead&&!cut)drawOperationHints()
 if(!p.dead&&ft>0&&!cut)label(flash,x,touch?119:86,18,'#ffe29b')
 let col=colors[me%2]
 if(p.dead){
  const width=min(402,W-18),left=x-width*.5,top=H-107
  ctx.fillStyle='#0a0a1bf2';ctx.fillRect(left,top,width,90)
  ctx.fillStyle=col;ctx.fillRect(left,top,width*(1-p.dead/REPAIR),3)
  label(p.dead<=WEAVE?'影糸再構築　／　'+roles[team[me]][0]:watch===me?'機体破損　／　操者 '+roles[team[me]][0]:'観戦中　／　味方 '+machines[team[watch]],x,top+35,20,col)
  label(machines[team[me]]+'　復帰まで '+(Math.ceil(p.dead*10)/10).toFixed(1)+' 秒',x,top+67,17,'#ffe9bb')
  return
 }
 else{
 circle(x,y,10,hit>0?'#ffbe66':'white');ctx.fillStyle='white';ctx.fillRect(x-2,y-2,4,4)
 for(let j=0;j<4;j++){ctx.save();ctx.translate(x,y);ctx.rotate(j*pi/2+(hit>0?pi/4:0));ctx.fillRect(13,-1,hit>0?14:7,2);ctx.restore()}
 if(p.pin)label('影縫い中',x,y+53,18,'orange')
 }
 const target=acquire(me,{a:yaw,p:pitch,focus:focusId}),near=closeTo(p,target),accent=near?'#ff794d':'#ffe593'
 if(target>=0){
  const t=core(players[target]).project(cam),tx=(t.x+1)*x,ty=(1-t.y)*y,size=clamp(480/gap(p,players[target]),25,min(78,H*.13))
  ctx.save();ctx.translate(tx,ty)
  for(let rad of near?[size,size+9]:[size]){
   for(let n=0;n<4;n++){
    ctx.rotate(pi/2)
    ctx.beginPath();ctx.arc(0,0,rad,-.58,.58)
    ctx.strokeStyle='#100b18b3';ctx.lineWidth=6;ctx.stroke()
    ctx.strokeStyle=accent;ctx.lineWidth=2.5;ctx.stroke()
    ctx.fillStyle=accent;ctx.fillRect(rad-5,-2,12,4)
   }
  }
  label((near?'二重捕捉  格闘':touch?roles[team[target]][0]+' 捕捉':'捕捉')+'  '+gap(p,players[target]).toFixed(1)+'m',clamp(tx,65,W-65)-tx,ty+size+29>H-(touch?56:113)?-size-16:size+29,14,accent)
  ctx.restore()
 }
 const ally=players[me^2],canAid=me<2&&ally.dead>WEAVE
 const allyPos=core(ally).project(cam)
 if(canAid||!ally.dead){
  let ax=clamp((1+allyPos.x)*x,48,W-48),ay=clamp((1-allyPos.y)*y+34,84,H-110)
  if(allyPos.z>1){ax=allyPos.x>0?49:W-49;ay=y}
  if(touch&&ay>H-8.3*r)ax=min(ax,W-6.4*r-46)
  label(canAid?'◆ 救援 '+(ally.dead-WEAVE).toFixed(1)+'秒':'◆ '+(me<2?'僚機':'隊長')+' '+ally.h,ax,ay,14,'#93ffe2')
 }
 const role=roles[team[me]],cd=p.cool?p.cool.toFixed(1):'瞬',ready=p.sp?Math.ceil(p.sp):'技'
 const padHUD=typeof gamepadHintsActive==='function'&&gamepadHintsActive()
 const desktop=!touch||padHUD
 const bw=desktop?min(224,W*.312):min(182,W*.295),base=desktop?H-68:8,barY=base+(desktop?47:33)
 const data=arts[team[me]],keyCaps=padHUD?PAD_ATTACK:PC_ATTACK
 for(let n=0;n<3;n++){
  const art=data[n],e=p.energy[n],ok=!p.seal&&e>=art.cost,c=near?accent:ok?['#84efff','#fff2c0',role[5]][n]:'#ff896e'
  const mid=desktop?x+(n-1)*min(W*.333,342):x+(n-1)*(bw+4),l=mid-bw/2
  ctx.fillStyle='#0b0a1ce6';ctx.fillRect(l,base,bw,desktop?58:44)
  if(desktop){
   ctx.fillStyle=n===1?'#594729':'#1a3045';ctx.fillRect(l+1,base+1,bw-2,22)
   const short=bw<172?padHUD?keyCaps[n].split(' / ')[0]:['1 / 左','2 / ホイール押下','3 / 右'][n]:keyCaps[n]
   label(ATTACK_TITLES[n]+'　'+short,mid,base+16,min(14,max(9,bw/(n===1?15:12))),n===1?'#ffe29a':'#daedfd')
  }
  ctx.fillStyle='#443948';ctx.fillRect(l+6,barY,bw-12,5)
  ctx.fillStyle=c;ctx.fillRect(l+6,barY,(bw-12)*e/100,5)
  ctx.fillStyle='#15101f';ctx.fillRect(l+6+(bw-12)*art.cost/100-1,barY-2,2,9)
  if(n===p.slot&&(p.wind||p.attack<p.recover)){
   ctx.fillStyle=p.wind?'#ffdb83':'#ff9166'
   ctx.fillRect(l+6,barY+7,(bw-12)*(p.wind?p.wind.t/p.prep:1-p.attack/p.recover),3)
  }
  label((desktop?'':['左','中','右'][n]+' ')+(near?art.close:art.name)+' '+(near?'∞':Math.floor(e)),mid,base+(desktop?39:23),min(15,bw/8.8),c)
 }
 const healthY=touch?65:H-86,bar=min(210,W*.35)
 ctx.fillStyle='#0c0919ed';ctx.fillRect(x-bar/2-5,healthY-5,bar+10,19)
 ctx.fillStyle=col;ctx.fillRect(x-bar/2,healthY,bar*p.h/MAX_HP,8)
 label((me<2?'隊長':'僚機')+'  '+p.h+' / '+MAX_HP,x,healthY+(touch?25:-10),15,col)
 if(p.reserve){
  ctx.fillStyle='#ffce68';ctx.fillRect(x-bar/2+bar*p.h/MAX_HP,healthY,bar*p.reserve/MAX_HP,8)
 }
 let state=p.link?'救援ダッシュ':p.guard&&p.reserve?(p.breakTime?'修復まで '+p.breakTime.toFixed(1)+'秒':'装甲修復中 ＋'+p.reserve):p.guard?'格闘ガード':p.reserve?(padHUD?'LB':touch?'守':'F')+'長押しで修復 ＋'+p.reserve:p.low?'しゃがみ':p.buff?role[3]:''
 if(state)label(state,x,healthY+(touch?46:-33),16,'#ffe09c')
 if(!desktop){
  aimButtons(target)
  let sx=stick?.x||r*2.15,sy=stick?.y||H-2*r
  circle(sx,sy,r*1.33,'#ffffff77');circle(sx+(stick?.u||0)*r,sy-(stick?.v||0)*r,r*.58,'white')
  ;['守',ready,p.cool?cd:'救',p.grounded?'屈':'降','跳',cd,'左','中','右'].forEach((t,n)=>{
   let [a,b]=pad(n),c=n>=6?near?accent:p.energy[n-6]<data[n-6].cost?'#ff957b':col:n===1?role[5]:'#fff2d9'
   circle(a,b,r*.91,c);ctx.fillStyle='#0b0b19b0';ctx.fill();label(t,a,b+6,min(20,r*.7),c)
  })
 }else{
  label((padHUD?'Y':'E')+'  '+role[3]+(p.sp?' '+ready+'秒':''),W*.17,H-87,14,role[5])
  label((padHUD?'B':'Shift')+' ダッシュ　'+(padHUD?'十字↑':'R')+' 救援',W*.83,H-87,14)
  if(W>700)label(padHUD?'左スティック 移動　右スティック 視点':'WASD 移動　マウス 視点',W*.17,28,14)
  label(padHUD?'Menu / OPTIONS メニュー':'H 操作一覧　Esc メニュー',W-116,28,W>650?14:11,'#ffe6a9')
  if(W>610)label(padHUD?'View / Create 戦場全図':'M 戦場全図　112.6 m 四方',W-116,49,12,'#a0e6ed')
 }
 let status=p.dive?'氷星降下  無敵':p.stun?'行動不能 '+p.stun.toFixed(1):p.seal?'射撃封印 '+p.seal.toFixed(1):p.wind?(p.melee?arts[team[me]][p.slot].close:arts[team[me]][p.slot].name)+'　構え':hyper(me)?'♥  ハイパーモード':p.slide?'滑走射撃':team[me]===1&&p.energy.every(e=>e===100)&&!p.sp?'奥義待機　空中で発動':''
 if(status)label(status,x,y-94,17,role[5])
 if(song&&time>176&&!cut&&!touch&&H>430&&!mute)label('♫　'+titles[stage],x,111,15)
 cutIn()
 // The chart is both the tactical display and the touch scan control.
 const mapBottom=minimap()
 if(!p.dead&&(p.y>.05||p.wall))label((p.wall?'壁走り　':p.grounded?'高台　':'空中　')+p.y.toFixed(1)+' m',68,mapBottom+17,14,p.wall?'#ffe48e':col)
}
let net=0
function loop(now){
 requestAnimationFrame(loop);let dt=min(.075,(now-last)*.001);last=now;controller?.poll(now,dt)
 if(exhibit){clock+=dt;showroom(dt);return}if(!playing||paused){fpsSince=0;return}
 clock+=dt
 if(entry>0){
  const previous=entry
  entry=max(0,entry-dt)
  if(previous>ENTRY*.63&&entry<=ENTRY*.63){tone(143,.37,.1,44);tone(764,.21,.05,1276)}
  entrance(me,1-entry/ENTRY)
  if(!entry){reset();yaw=players[me].a;pitch=.115;actors[me].origin=null}
  return
 }
 follow(dt)
 net+=dt
 if(!client){step(dt);if(net>.04||finished()){send({players,score,time,events,bolts});events=[];net=0}}
 else if(net>.024||dash||skill||jump||link||scan||tap>=0){send({q:control()});net=0}
 draw(dt)
 if(showFPS){
  if(!fpsSince){fpsSince=now;fpsFrames=0}
  else if(++fpsFrames&&now-fpsSince>=1000){
   fpsText=(1000*fpsFrames/(now-fpsSince)).toFixed(1);fpsSince=now;fpsFrames=0
  }
  ctx.save();ctx.fillStyle='#0a0c21cc';ctx.fillRect(6,H-22,74,18)
  ctx.font='bold 12px monospace';ctx.fillStyle='#befff2';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(fpsText+' FPS',43,H-13);ctx.restore()
 }
 if(!client&&finished())end()
}
requestAnimationFrame(loop)
function sharedEvent(i,e){
 const [source,,,,,,,target,,,kind]=e
 if(kind==='lava'||source%2===i%2||spotted(i,source))return e
 // If an unseen hit reaches our side, show the impact, never the hidden origin.
 if(target>=0&&target%2===i%2)return [source,...e.slice(4,7),...e.slice(4,10),'impact',e[11]??0]
}
function nearbyBolt(i,b){
 return b.i%2===i%2||gap(players[i],b.o)<=VISION||gap(players[i^2],b.o)<=VISION
}
function packetFor(i,data){
 if(!data.players)return data
 return {...data,contacts:chart(i),players:players.map((p,j)=>{
  if(i%2===j%2)return p
  if(!spotted(i,j))return {hidden:true}
  const {sweep,wind,...state}=p
  if(wind)state.wind={t:wind.t}
  return state
 }),events:data.events.map(e=>sharedEvent(i,e)).filter(Boolean),bolts:data.bolts.filter(b=>nearbyBolt(i,b))}
}
function send(data){
 for(let p of peers)if(p.ch?.readyState==='open'&&p.ch.bufferedAmount<100000)
  p.ch.send(JSON.stringify(packetFor(p.i,data)))
}
function disconnect(){let old=peers;peers=[];inputs={};me=0;client=false;old.forEach(p=>p.pc.close())}
function startHost(){
 for(let q of Object.values(inputs)){q.u=q.v=0;q.jump=q.s=q.d=q.f=q.guard=q.low=q.link=q.scan=false}
 let used=[chosen,...Object.values(inputs).map(q=>q.pick)],rest=[0,2,1,3,4].filter(k=>!used.includes(k))
 rest.push(...rest.splice(0,Math.floor(random()*rest.length)))
 team=[chosen,...[1,2,3].map(i=>inputs[i]?.pick??rest.shift())]
 send({start:true,team,stage});begin()}
function bind(p,ch){
 p.ch=ch
 ch.onopen=()=>{if(!peers.includes(p))return
 if(client)dialog('接続完了','<p>親が対戦を開始するまでお待ちください。</p>',[['退出',home]])
 else{inputs[p.i]={a:p.i%2?pi:0,p:.2,u:0,v:0};ch.send(JSON.stringify({slot:p.i}));lobby()}}
 ch.onmessage=e=>{if(!peers.includes(p)||e.data.length>20000)return
 try{let t=JSON.parse(e.data)
 if(client){
 if(t.slot){me=t.slot;send({pick:chosen})}
 if(t.start&&!playing&&Array.isArray(t.team)&&t.team.length===4&&t.team.every(k=>roles[k])&&maps[t.stage]){stage=t.stage;team=t.team;begin()}
 if(t.players&&playing){if(players[me].dead&&!t.players[me].dead){reset();yaw=t.players[me].a;pitch=.115}entry=0
 const lastSweep=players[me].sweep?.at
 players=t.players;bolts=t.bolts||[];score=t.score;time=t.time
 intelligence.set(players,me%2?[[],t.contacts]:[t.contacts,[]])
 if(players[me].sweep&&players[me].sweep.at!==lastSweep)reportSweep(players[me])
 t.events.forEach(effect);if(finished()){draw(.01);end()}}
 }else if(Number.isInteger(t.pick)&&roles[t.pick]&&!playing&&inputs[p.i]){inputs[p.i].pick=t.pick;if(!peers.some(a=>!inputs[a.i]))lobby()}else if(t.q&&playing){let q=t.q;if([q.a,q.p,q.u,q.v].every(Number.isFinite))inputs[p.i]={pick:inputs[p.i]?.pick,scan:!!q.scan||inputs[p.i]?.scan,jump:!!q.jump||inputs[p.i]?.jump,s:!!q.s||inputs[p.i]?.s,focus:Number.isInteger(q.focus)&&q.focus>=0&&q.focus<4?q.focus:-1,a:q.a,p:clamp(q.p,-.42,1.04),u:clamp(q.u,-1,1),v:clamp(q.v,-1,1),f:!!q.f,slot:[0,1,2].includes(q.slot)?q.slot:0,aspect:clamp(Number(q.aspect)||1,.25,4),guard:!!q.guard,low:!!q.low,link:!!q.link||inputs[p.i]?.link,d:!!q.d||inputs[p.i]?.d}}
 }catch{}}
 ch.onclose=()=>lost(p)}
function lost(p){if(!peers.includes(p))return;peers=peers.filter(o=>o!==p);delete inputs[p.i];p.pc.close()
 if(client){home();dialog('親との接続が切れました','',[['戻る',home]])}
 else if(playing)notice('切断　NPCが交代しました');else if(!peers.some(a=>!inputs[a.i])&&!menu.hidden)lobby()}
function peer(){
 let pc=new RTCPeerConnection({iceServers:localOnly?[]:[{urls:'stun:stun.l.google.com:19302'}]}),p={pc,i:[1,2,3].find(i=>!inputs[i])};peers.push(p)
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')lost(p)}
 if(client)pc.ondatachannel=e=>bind(p,e.channel);else bind(p,pc.createDataChannel('ink'))
 return p}
const NET_REV='shadow-21'
async function code(pc){
 await pc.setLocalDescription(pc.remoteDescription?await pc.createAnswer():await pc.createOffer())
 if(pc.iceGatheringState!=='complete')await new Promise(ok=>{pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')ok()};setTimeout(ok,4500)})
 if(!pc.localDescription.sdp.includes('a=candidate:'))throw Error('ice')
 return btoa(JSON.stringify({type:pc.localDescription.type,sdp:pc.localDescription.sdp,rev:NET_REV}))}
function copy(){let a=$('out');a.select();try{if(document.execCommand('copy')){$('msg').textContent='コピーしました';return}}catch{}navigator.clipboard?.writeText(a.value).then(()=>$('msg').textContent='コピーしました').catch(()=>{})}
function lobby(){let n=Object.keys(inputs).length
 const seat=i=>inputs[i]?roles[inputs[i].pick]?.[0]||'選択中':'NPC'
 dialog('対戦部屋　'+(n+1)+' / 4','<b>'+maps[stage][0]+'</b><p>蒼組　'+roles[chosen][0]+' ＋ '+seat(2)+'<br>朱組　'+seat(1)+' ＋ '+seat(3)+'</p><p>1人ずつ招待します。空席はNPCが担当します。</p>',[...n&&Object.values(inputs).every(q=>roles[q.pick])?[['対戦開始',startHost]]:[],...n<3?[['招待コードを作成',invite]]:[],['部屋を閉じる',home]])}
const input='<textarea id=in rows=3 placeholder="コードを貼り付け"></textarea>',output='<textarea readonly id=out rows=2></textarea>',msg='<p id=msg></p>'
function abort(p){if(p){peers=peers.filter(a=>a!==p);p.pc.close()}if(client)home();else lobby()}
async function invite(){
 let p;try{p=peer();dialog('招待コードを作成中','',[['中止',()=>abort(p)]])
 let s=await code(p.pc);if(!peers.includes(p))return
 dialog('参加者を招待','<p>① 招待コードを相手に送ります。</p>'+output+'<p>② 相手から届いた返信コードを入力します。</p>'+input+msg,[['招待コードをコピー',copy],['返信を確定',async()=>{try{const reply=JSON.parse(atob($('in').value.trim()));if(reply.rev!==NET_REV){$('msg').textContent='ゲームの版が異なります。全員が最新版で招待からやり直してください。';return}await p.pc.setRemoteDescription(reply);$('msg').textContent='接続中… 接続できない場合は中止して再作成してください。'}catch{$('msg').textContent='返信コードを確認してください。'}}],['中止',()=>abort(p)]])
 $('out').value=s}catch{dialog('接続を準備できません','<p>接続候補を取得できません。WebRTCを利用できるブラウザと回線が必要です。</p>',[['戻る',()=>abort(p)]])}}
function join(){client=true;dialog('部屋に参加','<p>親から届いた招待コードを入力します。</p>'+input+msg,[['返信コードを作成',async()=>{
 let p;try{let s=JSON.parse(atob($('in').value.trim()));if(s.type!=='offer')throw Error();if(s.rev!==NET_REV){$('msg').textContent='ゲームの版が異なります。全員が最新版で招待からやり直してください。';return}p=peer();dialog('返信を作成中','',[['中止',home]]);await p.pc.setRemoteDescription(s);let str=await code(p.pc);if(!peers.includes(p))return;dialog('親に返信','<p>返信コードを親に送ると、確定後に接続します。</p>'+output+msg,[['返信コードをコピー',copy],['中止',home]]);$('out').value=str}catch{if(p){abort(p);dialog('接続を準備できません','<p>招待コードとWebRTCの利用環境を確認してください。</p>',[['戻る',home]])}else $('msg').textContent='招待コードを確認してください。'}
 }],['戻る',home]])}
let localOnly=false; $('online').onclick=()=>{
 dialog('オンライン対戦','<p>2〜4人で直接接続。全員が同じ版のゲームを開き、招待と返信のコードをメッセージ等で交換します。</p><p>専用ゲームサーバー不要。接続先の探索にGoogleのSTUNを使用します。回線によっては接続できません。コードは対戦相手だけに渡してください。</p><label><input type=checkbox id=local> 外部STUNを使わずに接続（LAN向け）</label>'+msg,[['部屋を作る',()=>selectMode('host')],['部屋に参加',()=>selectMode('join')],['配布用HTMLを保存',download],['戻る',home]]);$('local').checked=localOnly;$('local').onchange=e=>localOnly=e.target.checked}
function download(){
 let a=document.createElement('a');a.href='KAGENUI.html';a.download='KAGENUI.html';a.click()
}
let chosen=0,stage=0,team=[0,1,2,3],skill=false,vents=[],eruption=-1
const roles=[
 ['狐火','墨連弾','筆から墨を高速連射','百鬼夜行','3秒間、連射速度が2倍になる','#ff8751',9],
 ['雪華','氷扇','五方向の氷刃','氷星降下','空中から無敵で急襲。全ゲージ消費。失敗時は1.45秒硬直','#87faff',9],
 ['鬼灯','バズーカ','範囲爆発','金剛','4秒間、装甲をさらに強化','#ffc347',11],
 ['夜鴉','封印弾','射撃を1.15秒封印','雷縛','半径10mに落雷、2秒足止め','#dc96ff',10],
 ['小桜','花弁斬','ビームカッター','満開','4秒間、追尾弾を5発に増幅しチャージ加速','#ff74ac',10]]
const maps=[['夕刻ノ屋根','低い屋根を跳び渡り、朱塗りの長壁を走る。'],['月白ノ氷原','氷柱を上り中央の高台へ。ダッシュの再使用時間が半分になる。'],['焔ノ火口','8秒ごとの噴火を跳び越え、熔岩の砦を攻略。']]
function selectMode(mode){
 let guest=mode==='join'
 dialog('操者とカラクリを選択',`<div class=portraits>${roles.map((r,i)=>`<button style="--t:${r[5]};background-position:${i*100/3}% 44%"><span>${r[0]}<em>${machines[i]}</em></span></button>`).join('')}</div>${guest?'<p>ステージは親が選択します。</p>':'<div class=arenas>'+maps.map(m=>'<button>'+m[0]+'</button>').join('')+'</div>'}<details class=rosterDetails><summary>機体性能と戦場の特徴</summary><div id=bio></div>${guest?'':'<div id=rule></div>'}</details>`,[[mode==='npc'?'出撃':guest?'参加へ進む':'部屋を作る',()=>{if(guest)join();else if(mode==='npc'){disconnect();startHost()}else lobby()}],['機体・操者を見る',()=>inspectRole(mode)],['戻る',()=>{if(mode==='npc')home();else $('online').onclick()}]])
 const roleDetails=panel.querySelector('.rosterDetails');if(roleDetails)roleDetails.open=H>560&&W>800
 function update(){
 panel.querySelectorAll('.portraits button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===chosen);b.onclick=()=>{chosen=i;tone([540,990,180,700,880][i]);update()}})
 let r=roles[chosen],info=specs[chosen],moves=arts[chosen]
 $('bio').innerHTML=`<b style="color:${r[5]}">${info[0]}</b>　被ダメージ ×${info[1]}　／　間合い ${info[5]}m<br>${info[6]}<br>射撃　${moves.map(w=>w.name).join(' ／ ')}<br>格闘　${moves.map(w=>w.close).join(' ／ ')}<br><b style="color:${r[5]}">${r[3]} 〈E / 技〉</b>　${r[4]}（${r[6]}秒）`
 if(!guest){panel.querySelectorAll('.arenas button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===stage);b.onclick=()=>{stage=i;tone(330+i*50);update()}});$('rule').textContent=maps[stage][1]+'　♫ '+titles[stage]+' ｜ Q / ミニマップで索敵'}
 }
 update()
}
$('npc').onclick=()=>selectMode('npc')
const lava=[[0,0],[-9,6],[9,-6],[0,10],[0,-10],[-10,-6],[10,6],
 [10,31],[-10,-31],[-10,23],[10,-23],[24,0],[-24,0],[38,15],[-38,-15]]
function scenery(){
 vents=[];eruption=-1
 if(!stage)return
 let ice=stage===1,accent=ice?0x89eaff:0xff4811
 scene.fog.color.setHex(ice?0x7396c9:0xa52b21)
 let palette=ice?{0x292039:0x587aab,0x321f32:0x305483,0x9c2930:0x293966,0xff9933:0x96eaff,0x902124:0x315ba2,0xff8c39:accent,0xf8af49:0xc6faff,0xc32c14:0x223760,0x644253:0x92dfff,0x101020:0x395382}:{0x292039:0x200f22,0x321f32:0x320f16,0x644253:accent,0x101020:0x802220,0x9c2930:0x320d20}
 scene.traverse(m=>{if(m.isMesh&&m.material.color){let n=palette[m.material.color.getHex()];if(n)m.material=mats['map'+n]??=new T.MeshBasicMaterial({color:n})}})
 dust.material.color.setHex(ice?0xffffff:0xff6a1d)
 if(!ice)for(let [x,z] of lava){
   for(let [radius,col,y] of [[5,0x64132a,.009],[4.85,0xf54110,.017],[4.44,0x411320,.025],[2.98,0xff8114,.032],[2.59,0xa82713,.039],[1.2,0xffcf52,.045]])mesh(scene,'tube',col,x,y,z,radius,.008,radius)
   for(let n=0;n<12;n++){
    let a=n*pi/6,r=1.7+sin(11*n)*.25
    let g=box(scene,n%2?0xffb128:0xff531b,x+sin(a)*r,.052,z+cos(a)*r,.115,.012,1.48);g.rotation.y=a+.33
   }
  }
}
function pulse(x,y,z,c,r,t=.48){
 let m=mesh(scene,'ring',c,x,y,z,.2,.2,1);m.rotation.x=pi/2;fx.push({m,t,grow:r*2/t})}
function emit(ev){
 events.push(ev)
 const local=me<0?ev:sharedEvent(me,ev)
 if(local)effect(local)
}
function harm(i,j,dmg,pin,pierce=false){
 let b=players[j];if(b.safe||b.dive||b.dead||finished())return false
 damageHull(b,team[j],Math.round(dmg*(pierce?1:specs[team[j]][1]*(b.buff&&team[j]===2?.5:1))),pierce)
 b.pin=max(b.pin,pin)
 if(!b.h){b.wind=null;b.dead=REPAIR;score[i%2]++;if(operation)ShadowOps.kill(operation,i%2,j);return true}return false}
function cast(i,q={}){
 let p=players[i],k=team[i]
 if(k===1&&!launchDive(i,q)){if(i===me)notice('空中・全ゲージ100・地上の敵を捕捉');return}
 p.casting=0;p.sp=roles[k][6];p.buff=[3,.87,4,.6,4][k]
 players.forEach((b,j)=>{
 if(b.dead)return
 let r=hypot(p.x-b.x,p.z-b.z,p.y-b.y),kill=false
 if(k===3&&j%2!==i%2&&r<=10&&!b.safe)kill=harm(i,j,20,2)
 else if(i!==j)return
 emit([i,b.x,b.y+7,b.z,b.x,b.y+.2,b.z,j,false,kill,'skill'])
 })
}
function volcano(){
 let elapsed=DURATION-time,n=Math.floor(elapsed/8)
 if(!n||n===eruption)return;eruption=n
 lava.forEach(([x,z],j)=>{if((j+n)%2)return
 emit([0,x,8,z,x,.2,z,-1,false,false,'lava'])
 players.forEach((p,i)=>{if(!p.dead&&!p.safe&&!p.dive&&p.y<1.5&&hypot(x-p.x,z-p.z)<2.5){damageHull(p,team[i],Math.round(32*specs[team[i]][1]),false,1);p.pin=.45}})})
}
function animateField(){
 if(stage===2){
 let t=DURATION-time,n=Math.floor(t/8)+1
 if(t%8>6)lava.forEach(([x,z],j)=>{if((j+n)%2)return
 for(let r of [5,(t%8-6)*2.5]){let m=mesh(scene,'ring',0xffed73,x,.079,z,r,r,1);m.rotation.x=pi/2;fx.push({m,t:.09})}})
 }

}
function trail(a,b,k,c,w=.055){
 let n=k===3?10:1,start=a
 for(let j=1;j<=n;j++){let end=a.clone().lerp(b,j/n)
 if(j<n){end.x+=random()*.57-.285;end.y+=random()*.55-.275}
 let m=box(scene,c,...start.clone().lerp(end,.5).toArray(),w,w,start.distanceTo(end));m.lookAt(end);fx.push({m,t:k===3?.18:.105});start=end}
}

function software(){
 // Scratch storage never escapes an individual polygon. Path2D stores the final coordinates.
 const points=[],scratch=[],outline=[],norm=new V(),baseColor=new T.Color(),litColor=new T.Color()
 const copper=new T.Color(0xffddaa),ringSteps=Array.from({length:49},(_,i)=>[.5*sin(i*pi/24),.5*cos(i*pi/24)])
 const order=(a,b)=>a.x-b.x||a.y-b.y
 function addPoint(v,f){
  const n=points.length,pt=scratch[n]??={x:0,y:0},k=f/-v.z
  pt.x=W/2+v.x*k;pt.y=H/2-v.y*k;points.push(pt)
 }
 let canvas=$('world'),c=canvas.getContext('2d')
 function cross(a,b,d){return (b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x)}
 function hull(v){
 if(v.length>32)v.sort(order)
 else for(let i=1;i<v.length;i++){
  const pt=v[i];let j=i
  while(j>0&&order(pt,v[j-1])<0){v[j]=v[j-1];j--}
  v[j]=pt
 }
 let h=outline;h.length=0
 for(let i=0;i<2;i++){let k=h.length;for(let j=0;j<v.length;j++){const p=v[i?v.length-1-j:j];while(h.length>k+1&&cross(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop()}return h}
 let ratio=1
 return {setPixelRatio(r){ratio=r},setSize(w,h){
  canvas.width=max(1,Math.floor(w*ratio));canvas.height=max(1,Math.floor(h*ratio))
  c.setTransform(canvas.width/max(1,w),0,0,canvas.height/max(1,h),0,0)
 },render(){
 scene.updateMatrixWorld()
 let f=H/1.274;c.clearRect(0,0,W,H)
 function project(v){let k=f/-v.z;return {x:W/2+v.x*k,y:H/2-v.y*k}}
 let list=[],mat=new T.Matrix4(),v=new V()
 scene.traverseVisible(m=>{
 if(!m.isMesh||m===sky)return
 if(m.userData.baked){list.push([110,null,null,false,()=>paintGround(c,f)]);return}
 mat.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld);let a=mat.elements,z=-a[14],r=max(m.scale.x,m.scale.y,m.scale.z)
 if(z<-r||abs(a[12])>z*W/f/2+2*r||abs(a[13])>z*H/f/2+2*r)return
 let world=m.matrixWorld.elements,ground=abs(world[13])<.06||m.scale.x===ARENA_SIDE&&world[13]<0,ring=m.geometry===geos.ring
 let col=baseColor.copy(m.material.color),depth=z-(m.userData.radius||0)
 if(z>13)col.lerp(scene.fog.color,min(.85,(z-13)*.013))
 if(m.parent.userData.far||m.geometry===geos.ball&&r>5)depth=150+z;else if(ground&&!m.userData.actor)depth=world[13]<-.5?110:world[13]<0?109:108-world[13]
 if(m.geometry===geos.heart&&z>.08){
  const x=W/2+a[12]*f/z,y=H/2-a[13]*f/z,d=r*f/z,path=new Path2D()
  path.moveTo(x,y+.5*d);path.bezierCurveTo(x-d,y-.19*d,x-.32*d,y-.68*d,x,y-.26*d)
  path.bezierCurveTo(x+.32*d,y-.68*d,x+d,y-.19*d,x,y+.5*d)
  list.push([depth,path,'#ff4184',false]);return
 }
 if(ring){
 if(m.userData.player===me&&!exhibit)depth-=40
 let path=new Path2D(),start=true
 for(let i=0;i<=48;i++){v.set(ringSteps[i][0],ringSteps[i][1],0).applyMatrix4(mat);if(v.z>-.1){start=true;continue}let p=project(v);if(start)path.moveTo(p.x,p.y);else path.lineTo(p.x,p.y);start=false}
 list.push([depth,path,col.getStyle(),true]);return}
 if(m.userData.platform||m.userData.panel||m.userData.deck){
  let tile=m.userData.platform||m.userData.panel||m.userData.deck
  let ox=cam.position.x-tile.x,oz=cam.position.z-tile.z
  let range=Math.hypot(max(0,abs(ox)-tile.w/2),max(0,abs(oz)-tile.d/2))
  if(m.userData.panel){
   let normal=m.parent.rotation.y
   if(ox*sin(normal)+oz*cos(normal)<(abs(sin(normal))>.5?tile.w:tile.d)/2)return
  }
  if(m.userData.deck&&cam.position.y<tile.h)return
  if(range<.12&&cam.position.y>tile.h&&m.userData.platform&&world[13]<tile.h-.09)return
  let high=cam.position.y>tile.h
  let tc=tile.x*cam.matrixWorldInverse.elements[2]+tile.h*cam.matrixWorldInverse.elements[6]+tile.z*cam.matrixWorldInverse.elements[10]+cam.matrixWorldInverse.elements[14]
  if(m.userData.platform)depth=-tc+.1*(tile.h-world[13])
  if(m.userData.panel)depth=Math.min(-tc-.18,z-.08)-m.position.z
  if(m.userData.deck)depth=-tc-.1
 }
 if(m.userData.player===me&&!exhibit)depth-=40
 if(m.userData.actor&&z>6&&r*f/z<1.35)return
 if(m.geometry.userData.faces&&z>r&&r*f/z>14&&(m.userData.player===me||exhibit||z<6)){
  let g=m.geometry.userData,ps=g.v.map(o=>o.clone().applyMatrix4(mat)),proj=ps.map(project)
  for(let indices of g.faces){
   let [i,j,k]=indices
   norm.subVectors(ps[j],ps[i]).cross(v.subVectors(ps[k],ps[i])).normalize()
   if(norm.dot(ps[i])>=0)continue
   let path=new Path2D(),dz=0
   for(let id of indices){path.lineTo(proj[id].x,proj[id].y);dz-=ps[id].z}
   path.closePath()
   let bright=clamp(.71-.32*norm.x+.54*norm.y+.15*norm.z,.21,1.35)
   let color=litColor.copy(col).multiplyScalar(bright)
   if(bright>1.09)color.lerp(copper,.065)
   list.push([depth+(dz/indices.length-z)*(m.userData.radius?.51:.34),path,color.getStyle(),false,null,true])
  }
  return
 }
 let verts=m.geometry.userData.v
 if(!verts){let attr=m.geometry.attributes.position;verts=[];for(let i=0;i<attr.count;i++){let b=new V().fromBufferAttribute(attr,i);if(!verts.some(o=>o.distanceToSquared(b)<.00001))verts.push(b)}m.geometry.userData.v=verts}
 points.length=0
 if(z>r*1.02){
  for(let b of verts)addPoint(v.copy(b).applyMatrix4(mat),f)
 }else{
  let front=[],back=[]
  for(let b of verts){
   let pt=b.clone().applyMatrix4(mat)
   if(pt.z<-.08){front.push(pt);addPoint(pt,f)}else back.push(pt)
  }
  if(!front.length)return
  // Intersections of the convex hull with the camera's near plane.
  for(let u of front)for(let t of back){
   let weight=(-.08-u.z)/(t.z-u.z)
   addPoint(v.lerpVectors(u,t,weight),f)
  }
 }
 if(points.length<3)return
 let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity
 for(const p of points){low=min(low,p.y);high=max(high,p.y);left=min(left,p.x);right=max(right,p.x)}
 if(right<-1||left>W+1||high<-1||low>H+1)return
 let poly=hull(points),path=new Path2D();for(let p of poly)path.lineTo(p.x,p.y);path.closePath()
 let paint=col.getStyle()
 if(m.userData.platform||m.userData.panel){
  const g=c.createLinearGradient(0,low,0,high)
  g.addColorStop(0,col.clone().lerp(new T.Color([0xff9966,0x77ffff,0xff6627][stage]),.055).getStyle())
  g.addColorStop(1,col.clone().multiplyScalar(.46).getStyle());paint=g
 }
 if(m.userData.actor&&m.material.isMeshLambertMaterial&&r*f/z>9){
  let p=project(new V(a[12],a[13],a[14])),d=r*f/z*.44
  paint=c.createLinearGradient(p.x-d*.58,p.y-d,p.x+d*.58,p.y+d)
  paint.addColorStop(0,col.clone().lerp(new T.Color(0xffdeac),.17).getStyle());paint.addColorStop(.34,col.getStyle());paint.addColorStop(1,col.multiplyScalar(.47).getStyle())
 }
 list.push([depth,path,paint,false])
 })
 list.sort((a,b)=>b[0]-a[0]);for(let [,path,color,line,image,lit] of list){
 if(image){image();continue}
 if(line){c.strokeStyle=color;c.lineWidth=1.6;c.stroke(path)}else{c.fillStyle=color;c.fill(path);if(lit){c.strokeStyle=color;c.lineWidth=.65;c.stroke(path)}}}

 }}
}

function updateParticles(dt){
 fx=fx.filter(f=>{f.t-=dt;if(f.t<=0){scene.remove(f.m);return false}if(f.fade){f.m.scale.x=f.m.scale.y=.033*f.t/.137}if(f.grow){f.m.scale.x+=dt*f.grow;f.m.scale.y=f.m.scale.x}if(f.v){f.m.position.addScaledVector(f.v,dt);f.v.y-=dt*12;f.m.scale.multiplyScalar(.96)}return true})
}
