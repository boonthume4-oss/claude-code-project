process.chdir(__dirname);
const fs=require('fs');const {chromium}=require('playwright');
// photo coords use a 1500x2000 space; P(name, left,top,w,h, scale, photoX, photoY)
const P=(n,l,t,w,h,s,px,py,x='')=>`<div style="position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px;overflow:hidden;${x}"><img src="img/${n}.jpg" style="position:absolute;width:${1500*s}px;left:${-px*s}px;top:${-py*s}px"></div>`;
const T=(t,l,top,size,c,w=500,x='')=>`<div style="position:absolute;left:${l}px;top:${top}px;font-size:${size}px;color:${c};font-weight:${w};${x}">${t}</div>`;
const ink='#16201c',con='#c3c7c6',amb='#ffb43a',wh='#f7f8f6';
const k=.633,ml=130,et=500;const lv=(y,n)=>{const Y=et+y*k;return `<div style="position:absolute;left:0;width:1080px;top:${Y-1.5}px;height:3px;background:${amb}"></div>`+T(n,44,Y-82,64,amb,600,'line-height:80px')};
const S={
'01-cover':[con,P('cover',0,500,1080,1420,.72,0,0)+T('อวดชุม',60,172,236,ink,600,'line-height:290px;letter-spacing:-4px')],
'02-elevation':[ink,P('elev',ml,et,950,1267,k,0,0)+lv(880,4)+lv(1115,3)+lv(1283,2)+lv(1655,1)+T('รูปด้านริมน้ำ<br>สี่ชั้นในดงไม้',ml,262,82,wh)],
'03-look-up':['#03071a',P('up',0,540,1080,1380,.72,0,84)+`<div style="position:absolute;top:539px;left:0;width:1080px;height:90px;background:linear-gradient(#03071a 30%,transparent)"></div>`+T('เว้นช่องที่พื้น<br>ให้ลำต้นได้ผ่าน',72,270,96,wh)],
'04-stairs':['#2b160c',P('stair',0,0,1080,1390,.72,0,40)+T('บันไดพาขึ้นไปหายอดไม้',72,1440,84,'#ffdf9f')],
'05-cantilever':[ink,P('canti',0,0,1080,1920,.96,344,0)+T('พื้นยื่น<br>ออกไปหาฟ้า',72,262,112,ink)],
'06-details':['#6d3a22',P('slat',0,0,1080,850,.76,60,420)+P('rail',0,1070,1080,850,.96,300,1010)+T('ระแนงไม้ กับราวเหล็ก',72,896,98,wh,500,'line-height:140px')],
'07-model':[con,P('model',0,580,1080,800,.8,140,688)+T('บ้านบนต้นไม้<br>ในตู้โชว์ของคาเฟ่',72,278,96,ink)],
'08-cafe':['#e9dcc6',P('cafe',0,480,1080,1440,.72,0,0)+T('เดินครบทุกชั้น<br>แล้วพักที่คาเฟ่',72,212,90,'#3a2413')],
'09-sign':['#fff',P('sign',0,480,1080,1440,.72,0,0,'-webkit-mask-image:linear-gradient(transparent,#000 170px)')+T('อวดชุม',72,250,150,ink,600,'line-height:190px')],
};
const F=['thai','latin'].map(s=>`@font-face{font-family:A;font-weight:100 700;src:url(node_modules/@fontsource-variable/anuphan/files/anuphan-${s}-wght-normal.woff2);unicode-range:${s=='thai'?'U+0E00-0E7F':'U+0000-00FF'}}`).join('');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const[n,[bg,h]]of Object.entries(S)){fs.writeFileSync('p.html',`<meta charset=utf8><style>${F}body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:${bg};font-family:A;line-height:1.28;white-space:nowrap}</style>${h}`);
await p.goto('file://'+process.cwd()+'/p.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`../${n}.png`})}
await p.setViewportSize({width:1660,height:1180});
fs.writeFileSync('s.html','<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:8px">'+Object.keys(S).map(n=>`<img width=324 src="../${n}.png">`).join(''));
await p.goto('file://'+process.cwd()+'/s.html');await p.screenshot({path:'sheet.png'});await b.close()})()
