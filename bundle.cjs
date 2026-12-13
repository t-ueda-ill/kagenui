const fs=require('fs'),read=n=>fs.readFileSync('dist/'+n,'utf8')
let js='/*'+read('three-license.txt')+'*/\n'+read('t.js')+'\n;'+read('gamepad.js')+'\n;'+read('operations.js')+'\n;'+read('game.js')+'\n;'+read('ops-ui.js')
for(let i=0;i<3;i++){
 let file='score'+i+'.mp3'
 js=js.replace(file,()=> 'data:audio/mpeg;base64,'+fs.readFileSync('dist/'+file).toString('base64'))
}
for(let name of ["robots.png"]) js=js.replaceAll(name,()=>"data:image/png;base64,"+fs.readFileSync("dist/"+name).toString("base64"))
new Function(js)
let html=read('index.html')
 .replace('<style>','<style>:root{--cover:url(key.png)}')
 .replaceAll('),url(key.png)', '),var(--cover)')
 .replace('background-image:url(roster.png)','background-image:var(--portrait)')
 .replace('<script src="t.js">','<script>document.documentElement.style.setProperty("--portrait","url("+document.getElementById("art").src+")")</script><script src="t.js">')
 .replaceAll('sakura.webp','data:image/webp;base64,'+fs.readFileSync('dist/sakura.webp').toString('base64')).replaceAll('sky.png','data:image/png;base64,'+fs.readFileSync('dist/sky.png').toString('base64')).replaceAll('key.png','data:image/png;base64,'+fs.readFileSync('dist/key.png').toString('base64')).replaceAll('roster.png','data:image/png;base64,'+fs.readFileSync('dist/roster.png').toString('base64')).replace('<script src="t.js"></script><script src="gamepad.js"></script><script src="operations.js"></script><script src="game.js"></script><script src="ops-ui.js"></script>',()=>'<script>'+js.replaceAll('</script>','<\\/script>').replace("['配布用HTMLを保存',download],","")+'</script>')
if(html.includes('<script src='))throw Error('bundle')
fs.writeFileSync('dist/KAGENUI.html',html)
