# Builds ../preview.html, a self-contained story player, from the exported PNGs
import base64,glob,io,os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
im=[]
for f in sorted(glob.glob('../0*.png')):
    b=io.BytesIO();Image.open(f).convert('RGB').save(b,'JPEG',quality=88)
    im.append('data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode())
snd='data:audio/mp4;base64,'+base64.b64encode(open('music.m4a','rb').read()).decode()
html='''<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>ตัวอย่างสตอรี่ อวดชุม</title>
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#101312;color:#fff;font-family:system-ui,"Noto Sans Thai",sans-serif;overflow:hidden}
body{display:flex;align-items:center;justify-content:center}
#app{width:min(100vw,calc((100dvh - 72px)*9/16));display:flex;flex-direction:column}
#s{position:relative;aspect-ratio:9/16;width:100%;border-radius:10px;overflow:hidden;background:#fff;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#s img{position:absolute;inset:0;width:100%;height:100%;visibility:hidden;pointer-events:none}#s img.on{visibility:visible}
#top{position:absolute;inset:0 0 auto;padding:10px 10px 34px;background:linear-gradient(#0008,#0000);pointer-events:none;transition:opacity .15s}
.hold #top{opacity:0}
#bars{display:flex;gap:3px}#bars i{flex:1;height:2px;border-radius:2px;background:#fff6;overflow:hidden}#bars b{display:block;height:100%;width:0;background:#fff}
#who{display:flex;align-items:center;gap:9px;margin-top:11px;font-size:14px;font-weight:600}#who span{width:32px;height:32px;border-radius:50%;background:#7f9a5b;border:1.5px solid #fff}
.n{position:absolute;top:0;bottom:0;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent}.n:focus-visible{outline:3px solid #7f9a5b;outline-offset:-4px}
#p{left:0;width:33%}#n{right:0;width:67%}
#m{position:absolute;right:6px;top:18px;width:44px;height:44px;border:0;background:none;padding:11px;z-index:2}#m svg{width:22px;display:block}#m.off .w{display:none}#m:not(.off) .x{display:none}.hold #m{opacity:0}
#go{position:absolute;inset:0;z-index:3;border:0;background:#0006;color:#fff;font:600 18px system-ui,"Noto Sans Thai",sans-serif;cursor:pointer}
#r{height:72px;display:flex;align-items:center;gap:14px;padding:0 12px}#r div{flex:1;height:44px;line-height:42px;border:1px solid #fff7;border-radius:22px;padding:0 18px;font-size:14px;color:#fffc}#r svg{width:26px;flex:none}
</style></head><body><div id="app"><div id="s">IMGS<div id="top"><div id="bars"></div><div id="who"><span></span>ชื่อบัญชีของคุณ</div></div>
<button class="n" id="p" aria-label="ภาพก่อนหน้า"></button><button class="n" id="n" aria-label="ภาพถัดไป"></button><button id="m" aria-label="เปิดหรือปิดเสียง"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#fff"/><path class="w" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="x" d="M16 9.500l5 5m0-5l-5 5"/></svg></button><button id="go">แตะเพื่อเริ่มพร้อมเพลง</button><audio id="a" loop preload="auto" src="SND"></audio></div>
<div id="r" aria-hidden="true"><div>ส่งข้อความ</div><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M12 20.5C5 15.500 3 12 3 8.800 3 6 5 4 7.500 4 9.500 4 11 5 12 6.800 13 5 14.500 4 16.500 4 19 4 21 6 21 8.800c0 3.200-2 6.700-9 11.700z"/></svg></div></div>
<script>
const im=[...document.querySelectorAll('#s img')],s=document.getElementById('s'),bars=document.getElementById('bars'),D=5000;
bars.innerHTML='<i><b></b></i>'.repeat(im.length);const b=[...bars.querySelectorAll('b')];
let i=0,t=0,last=0,hold=false,down=0,on=false;const a=document.getElementById('a'),m=document.getElementById('m');
function show(k){i=(k+im.length)%im.length;t=0;im.forEach((e,j)=>e.classList.toggle('on',j==i));b.forEach((e,j)=>e.style.width=j<i?'100%':'0')}
function tick(n){const d=Math.min(n-last,100);last=n;if(on&&!hold){t+=d;if(t>=D)show(i+1);b[i].style.width=t/D*100+'%'}requestAnimationFrame(tick)}
const rel=()=>{if(hold&&on)a.play().catch(()=>{});hold=false;s.classList.remove('hold')};
s.addEventListener('pointerdown',e=>{if(!on||e.target.closest('#m,#go'))return;hold=true;down=performance.now();setTimeout(()=>{if(hold&&performance.now()-down>=240){s.classList.add('hold');a.pause()}},250)});
addEventListener('pointerup',rel);addEventListener('pointercancel',rel);s.addEventListener('contextmenu',e=>e.preventDefault());
const go=d=>e=>{if(e.detail&&performance.now()-down>300)return;show(d<0?Math.max(0,i-1):i+1)};
document.getElementById('p').onclick=go(-1);document.getElementById('n').onclick=go(1);
addEventListener('keydown',e=>{if(e.key=='ArrowRight')show(i+1);if(e.key=='ArrowLeft')show(Math.max(0,i-1))});
m.onclick=()=>{a.muted=!a.muted;m.classList.toggle('off',a.muted)};
document.getElementById('go').onclick=e=>{e.currentTarget.remove();a.currentTime=0;a.play().catch(()=>{});on=true;show(0)};
document.addEventListener('visibilitychange',()=>{if(!on)return;if(document.hidden)a.pause();else a.play().catch(()=>{})});
show(0);requestAnimationFrame(n=>{last=n;tick(n)});
</script></body></html>'''
open('../preview.html','w').write(html.replace('SND',snd).replace('IMGS',''.join(f'<img alt="ภาพที่ {k+1}" src="{x}">' for k,x in enumerate(im))))
