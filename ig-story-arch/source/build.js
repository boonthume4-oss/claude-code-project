process.chdir(__dirname);
const fs=require('fs');const {chromium}=require('playwright');
const ink='#16201c',paper='#fff',green='#7f9a5b';
// photo coordinates are in a 1500x2000 space
const P=(n,l,t,w,h,s,px,py)=>`<div style="position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px;overflow:hidden"><img src="img/${n}" style="position:absolute;width:${1500*s}px;left:${-px*s}px;top:${-py*s}px"></div>`;
const T=(t,l,top,size,w=400,x='')=>`<div style="position:absolute;left:${l}px;top:${top}px;font-size:${size}px;font-weight:${w};${x}">${t}</div>`;
const SVG=(s,x='')=>`<svg style="position:absolute;left:0;top:0;${x}" width="1080" height="1920" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const line=(x1,y1,x2,y2,w=2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,sw=2,f=paper)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-width="${sw}" fill="${f}"/>`;
const poly=(p,w=2,f='none',x='')=>`<path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}${f=='none'?'':'Z'}" stroke-width="${w}" fill="${f}" ${x}/>`;
function crown(cx,cy,rx,ry){ // leafy outline: small scallops round an ellipse
  const n=Math.round((rx+ry)/7),pt=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=.86+rnd()*.26;pt.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k])}
  let d=`M${pt[0]}`;for(let i=1;i<=n;i++){const q=pt[i%n],r=12+rnd()*5;d+=`A${r} ${r} 0 0 1 ${q}`}
  let m='';for(let i=0;i<n*.6;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.75,x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;m+=`M${x} ${y}q7 -9 14 0`}
  return `<path d="${d}" fill="#cbd7bd" stroke-width="2"/><path d="${m}" stroke-width="1.6"/>`}
const trunk=(p,w)=>poly(p,w+4)+`<path d="M${p.map(q=>q.join(' ')).join('L')}" stroke="${paper}" stroke-width="${w}"/>`;
const rail=(x1,x2,y,h=72)=>{let s=line(x1,y-h,x2,y-h,3)+line(x1,y-h+14,x2,y-h+14,1.5);for(let x=x1;x<=x2+1;x+=13)s+=line(x,y-h+14,x,y,1.5);return s};
const win=(x,y,w,h,n)=>{let s=rect(x,y,w,h,2.5,'#eef1ee');for(let i=0;i<n;i++)s+=rect(x+i*w/n+5,y+6,w/n-10,h-12,1.5,'#eef1ee');return s};
const boards=(x1,x2,y1,y2,st=17)=>{let s='';for(let x=x1+st;x<x2;x+=st)s+=line(x,y1,x,y2,1);return s};
function cabin(x1,x2,y,h,wx1,wx2,n){ // y = floor line
  return rect(x1,y-h,x2-x1,h,3)+boards(x1,x2,y-h,y)+win(wx1,y-h+32,wx2-wx1,h-32,n)+poly([[x1-38,y-h],[x2+38,y-h],[x2+30,y-h-14],[x1-30,y-h-14]],3,paper)+rect(x1-14,y,x2-x1+28,11,3,ink)+rail(x1-8,x2+8,y)}
function elevation(){let s='';
 const cr=[[40,530,70,90],[105,265,55,48],[50,335,48,50],[215,272,50,42],[205,590,80,110],[360,410,58,70],[465,300,55,60],[450,480,60,125],[562,400,50,90],[740,230,95,105],[880,215,55,55],[1010,370,90,120],[1110,590,80,75],[1185,400,62,66],[1340,470,65,80],[1445,470,62,90]];
 const tr=[[[150,715],[150,460],[108,280]],[[175,715],[195,460],[215,290]],[[205,715],[207,600]],[[378,715],[372,420]],[[432,1275],[432,740],[442,520],[460,320]],[[433,760],[470,690],[525,540],[560,420]],[[968,1275],[972,960],[975,560],[1005,400]],[[1100,715],[1106,610]],[[1215,715],[1212,420]],[[1362,715],[1338,490]],[[1420,715],[1440,490]]];
 s+=tr.map(t=>trunk(t,16)).join('')+cr.map(c=>crown(...c)).join('');
 s+=rect(455,885,540,13,3,ink)+rail(530,985,885)+rect(440,1135,550,10,2.5,ink)+rail(580,985,1135,60);
 // centre tree, in front of the bridge
 s+=trunk([[750,880],[805,760],[815,630]],24)+trunk([[738,1276],[742,900],[742,560]],34)+trunk([[690,1276],[674,960],[690,700],[684,440]],38);
 s+=crown(715,430,98,140)+crown(905,420,58,130)+crown(672,570,52,75)+crown(830,620,70,50);
 // fire stair
 s+=rect(510,800,13,476,2,ink);for(const[y0,y1,d]of[[895,985,-1],[985,1135,1],[1135,1225,-1],[1225,1276,1]]){s+=line(d>0?462:568,y0,d>0?568:462,y1,4);s+=line(d>0?462:568,y0-45,d>0?568:462,y1-45,2)}
 s+=cabin(30,415,1276,112,145,345,4)+cabin(70,400,1113,160,85,302,4)+cabin(25,435,884,155,125,402,6);
 s+=cabin(1030,1440,1276,112,1060,1290,4)+cabin(995,1380,1113,160,1008,1330,6)+cabin(1005,1460,884,155,1040,1270,4);
 // waterside hall
 s+=poly([[-20,1276],[1500,1276],[1500,1292],[-20,1292]],3,paper)+rect(-10,1292,1510,100,2.5)+boards(-10,1500,1292,1392,20)+rect(-20,1392,1520,12,2.5,ink);
 s+=rect(-10,1404,1510,246,2);for(const[x,w,n]of[[-60,270,5],[330,300,5],[735,300,5],[1140,300,5]]){s+=win(x,1408,w,240,n)}
 for(const x of[272,680,1085])s+=rect(x-13,1404,26,246,2,ink);
 s+=rect(-20,1650,1520,16,3,ink);
 // scale figures
 for(const x of[640,1050])s+=`<circle cx="${x}" cy="1518" r="11" fill="${ink}"/><path d="M${x-15} 1534h30l-3 60h-5v54h-14v-54h-5z" fill="${ink}"/>`;
 for(let i=0;i<26;i++){const y=1690+i*9,x=rnd()*1250;s+=line(x,y,x+70+rnd()*220,y,1.5)}
 return s}
// axonometric
const S=92,cx=560,cy=1275,iso=(x,y,z)=>[cx+(x-y)*.866*S,cy+(x+y)*.5*S-z*S];
const face=(pts,w=2.5,f=paper)=>poly(pts.map(p=>iso(...p)),w,f);
function box(x0,y0,z0,x1,y1,z1,f=paper,sh='#e6e9e6'){return face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],2.5,f)+face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],2.5,f)+face([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],2.5,sh)}
const ell=(x,y,z,r,f)=>{const[a,b]=iso(x,y,z);return `<ellipse cx="${a}" cy="${b}" rx="${r*1.2247*S}" ry="${r*.707*S}" fill="${f}" stroke-width="2.5"/>`};
const aRail=(a,b,z)=>{let s=poly([iso(...a,z+.42),iso(...b,z+.42)],2.5);const n=18;for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;s+=poly([iso(x,y,z),iso(x,y,z+.42)],1.4)}return s};
function axon(){let s='';const W=5,D=3.6,Z=[0,1.9,3.8,5.7],tr=[[3.2,1.1,.17],[3.9,2.2,.22],[3.1,2.9,.15]];
 s+=face([[-.5,-.4,0],[W+.5,-.4,0],[W+.5,D+.4,0],[-.5,D+.4,0]],1.5,'#eef1ee');
 Z.forEach((z,i)=>{if(i){s+=box(0,0,z-.14,W,D,z);s+=box(.15,.15,z,2.2,D-.5,z+1.05)+box(-.05,-.05,z+1.05,2.5,D-.2,z+1.13,paper,ink)+aRail([2.3,0],[W,0],z)}
  const nz=Z[i+1]??z+1.5;
  for(const[x,y,r]of tr){if(i)s+=ell(x,y,z,r+.13,ink);const[a,b]=iso(x,y,z),[,t]=iso(x,y,nz),w=r*1.2247*S;s+=`<path d="M${a-w} ${t}V${b}A${w} ${r*.707*S} 0 0 0 ${a+w} ${b}V${t}" fill="${green}" fill-opacity="1" stroke-width="2.5"/>`}
  if(i)s+=aRail([W,0],[W,D],z)+aRail([0,D],[W,D],z)});
 for(const[x,y,r]of tr){const[a,b]=iso(x,y,7.2);s+=crown(a,b-20,r*330,r*290)}
 return s}
const k=.72;
const M=(n,name,l,t,w,h,s,px,py)=>P(n,l,t,w,h,s,px,py)+T(name,l,t+h+8,44);
const S_={
'01-cover':T('อวดชุม',60,196,190,600,'line-height:240px;letter-spacing:-3px')+P('elev.jpg',0,480,540,1440,k,0,0)+SVG(`<clipPath id="h"><rect x="540" y="480" width="540" height="1440"/></clipPath><g clip-path="url(#h)"><g transform="translate(0 480) scale(.72)">${elevation()}</g></g>`),
'02-elevation':T('รูปด้านริมน้ำ',60,262,92,500)+SVG(`<g transform="translate(120 430) scale(.64)"><clipPath id="c"><rect x="0" y="60" width="1500" height="1880"/></clipPath><g clip-path="url(#c)">${elevation()}</g></g>`+[[884,4],[1113,3],[1276,2],[1650,1]].map(([y,n])=>{const Y=430+y*.64;return line(24,Y,112,Y,3)+`<text x="44" y="${Y-12}" font-size="50" font-weight="500" fill="${ink}" stroke="none">${n}</text>`}).join('')),
'03-diagram':T('พื้นหลบให้ต้นไม้',60,262,92,500)+SVG(axon()),
'04-look-up':T('มองจากใต้พื้น',60,262,92,500)+P('up.jpg',160,430,920,1150,.68,120,230),
'05-cantilever':P('canti.jpg',150,400,780,1040,.52,0,0)+SVG((()=>{const q=(x,y)=>[150+x*.52,400+y*.52],tr=(a,b,c)=>{const A=q(...a),B=q(...b),m=(B[1]-A[1])/(B[0]-A[0]);return poly([[0,A[1]-A[0]*m],B,q(...c)],5).replace(/\/>$/,' style="stroke:#e2452c"/>')};
   return tr([200,779],[925,716],[1135,968])+tr([560,1183],[1032,1151],[1198,1387])})())+T('พื้นยื่น',60,1460,92,500),
'07-stairs':P('stair.jpg',0,0,800,1180,.62,60,60)+P('rail.jpg',440,1030,640,560,.72,450,1100)+T('ทางขึ้น',60,1250,92,500),
};
S_['06-materials']=T('วัสดุ',60,262,92,500)+M('slat.jpg','ไม้ระแนง',60,430,600,420,.9,720,10)+M('sign.jpg','หิน',690,430,330,420,1.02,546,1500)+M('concrete.jpg','ปูนขัด',60,950,330,420,1.8,250,1368)+M('rail.jpg','ไม้พื้นกับเหล็ก',420,950,600,420,.85,420,1480);
const F=['thai','latin'].map(s=>`@font-face{font-family:A;font-weight:100 700;src:url(node_modules/@fontsource-variable/anuphan/files/anuphan-${s}-wght-normal.woff2);unicode-range:${s=='thai'?'U+0E00-0E7F':'U+0000-00FF'}}`).join('');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const[n,h]of Object.entries(S_)){fs.writeFileSync('p.html',`<meta charset=utf8><style>${F}body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:${paper};color:${ink};font-family:A;line-height:1.28;white-space:nowrap}</style>${h}`);
await p.goto('file://'+process.cwd()+'/p.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`../${n}.png`})}
fs.unlinkSync('p.html');await b.close()})()
