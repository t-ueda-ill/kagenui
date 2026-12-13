// Validate the hosted folder and the regenerated offline build, without downloading assets.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const d='dist',read=name=>fs.readFileSync(path.join(d,name),'utf8')
const hosted=read('index.html'),standalone=read('KAGENUI.html'),source=read('game.js')
const files=fs.readdirSync(d)
assert(!files.some(x=>/_qa-only|^(bench|run|baseline)\./.test(x)),'Temporary QA files would be shipped')
for(const m of hosted.matchAll(/(?:src="|url\()([\w.-]+\.(?:js|png|webp))["\)]/g)){
 assert(files.includes(m[1]),'Missing asset '+m[1])
}
assert(!/<script\s+src=/i.test(standalone),'Stand-alone code must be embedded')
assert(standalone.includes('The MIT License'),'Missing third-party notice')
for(const token of ['kagenui-muted-v1','まずは敵を見つける','Q / ミニマップで索敵','NET_REV=','ARENA_LIMIT=','SWEEP_RANGE=58']){
 assert(standalone.includes(token)&&source.includes(token),'Stale standalone: '+token)
}
assert(hosted.includes('カラクリ決闘')&&standalone.includes('カラクリ決闘'))
for(let i=0;i<3;i++)assert(fs.statSync(path.join(d,'score'+i+'.mp3')).size>1000,'Missing sound')
console.log('Distribution checks passed: '+files.length+' files, standalone '+fs.statSync(path.join(d,'KAGENUI.html')).size+' bytes')
