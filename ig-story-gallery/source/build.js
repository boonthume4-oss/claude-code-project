// Gallery version. Photos and font come from ../../ig-story/source (run npm install there first).
process.chdir(__dirname);
const fs=require('fs');const {chromium}=require('playwright');
const SRC='../../ig-story/source/';
const W=780,X=150,BOTTOM=1420; // every photo: same width, same bottom edge, same caption line
// [file, caption, crop x, crop y, crop w, crop h] in a 1500x2000 space
const S={
'01-elevation':['elev','อวดชุม',0,0,1500,2000],
'02-cantilever':['canti','พื้นยื่น',0,0,1500,2000],
'03-look-up':['up','มองขึ้น',60,330,1320,1420],
'04-evening-light':['stair','แสงเย็น',0,0,1500,2000],
'05-slats':['slat','ระแนงไม้',300,100,1200,1200],
'06-sign':['sign','หน้าร้าน',0,0,1500,2000],
};
const F=['thai','latin'].map(s=>`@font-face{font-family:A;font-weight:100 700;src:url(${SRC}node_modules/@fontsource-variable/anuphan/files/anuphan-${s}-wght-normal.woff2);unicode-range:${s=='thai'?'U+0E00-0E7F':'U+0000-00FF'}}`).join('');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const[n,[f,t,x,y,w,h]]of Object.entries(S)){const k=W/w,H=Math.round(h*k);
fs.writeFileSync('p.html',`<meta charset=utf8><style>${F}body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:#fff;color:#16201c;font-family:A}</style>
<div style="position:absolute;left:${X}px;top:${BOTTOM-H}px;width:${W}px;height:${H}px;overflow:hidden"><img src="${SRC}img/${f}.jpg" style="position:absolute;width:${1500*k}px;left:${-x*k}px;top:${-y*k}px;filter:saturate(.82)"></div>
<div style="position:absolute;left:${X}px;top:${BOTTOM+22}px;font-size:38px;line-height:60px">${t}</div>`);
await p.goto('file://'+process.cwd()+'/p.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`../${n}.png`})}
fs.unlinkSync('p.html');await b.close()})()
