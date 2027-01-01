// Gallery version. Photos come from ../../ig-story/source/img.
process.chdir(__dirname);
const fs=require('fs');const {chromium}=require('playwright');
const SRC='../../ig-story/source/';
const W=780,X=150,MID=920; // every photo: same width, same centre line, no text
// [file, crop x, crop y, crop w, crop h] in a 1500x2000 space
const S={
'01-elevation':['elev',0,0,1500,2000],
'02-cantilever':['canti',0,0,1500,2000],
'03-look-up':['up',60,330,1320,1420],
'04-evening-light':['stair',0,0,1500,2000],
'05-slats':['slat',300,100,1200,1200],
'06-sign':['sign',0,0,1500,2000],
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const[n,[f,x,y,w,h]]of Object.entries(S)){const k=W/w,H=Math.round(h*k);
fs.writeFileSync('p.html',`<meta charset=utf8><style>body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:#fff}</style>
<div style="position:absolute;left:${X}px;top:${MID-H/2}px;width:${W}px;height:${H}px;overflow:hidden"><img src="${SRC}img/${f}.jpg" style="position:absolute;width:${1500*k}px;left:${-x*k}px;top:${-y*k}px;filter:saturate(.82)"></div>`);
await p.goto('file://'+process.cwd()+'/p.html');await p.screenshot({path:`../${n}.png`})}
fs.unlinkSync('p.html');await b.close()})()
