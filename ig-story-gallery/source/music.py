# Original 30 s piece: soft piano over a pad, one chord per photo (6 x 5 s). Writes music.m4a (loops) and ../story-with-music.mp4
import numpy as np,wave,subprocess,imageio_ffmpeg,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR=44100;BAR=5.0;N=int(SR*30);rng=np.random.default_rng(4)
hz=lambda m:440*2**((m-69)/12)
dry=np.zeros((N,2));
def add(buf,x,t,pan):
    i=(int(t*SR)+np.arange(len(x)))%N   # wraps, so the loop has no seam
    a=(pan+1)*np.pi/4
    np.add.at(buf[:,0],i,x*np.cos(a));np.add.at(buf[:,1],i,x*np.sin(a))
def piano(m,v,d=6.0):
    t=np.arange(int(d*SR))/SR;f=hz(m);x=np.zeros_like(t)
    for k in range(1,9):
        fk=f*k*np.sqrt(1+.0004*k*k)
        if fk>6000:break
        x+=np.sin(2*np.pi*fk*t+rng.random()*.3)*(.55**(k-1))/k**.4*np.exp(-t*(.55+.38*k)*(f/260)**.45)
    att=np.clip(t/.012,0,1)**1.5;rel=np.clip((d-t)/.5,0,1)
    return x*att*rel*v
def pad(m,v):
    d=BAR+2.4;t=np.arange(int(d*SR))/SR;f=hz(m)
    e=np.sin(np.clip(t/2.2,0,1)*np.pi/2)**2*np.sin(np.clip((d-t)/2.4,0,1)*np.pi/2)**2
    return sum(np.sin(2*np.pi*f*q*t+rng.random()*6)+.25*np.sin(4*np.pi*f*q*t) for q in(.9985,1,1.0015))*e*v
# (bass, pad notes, 8 half-beat slots of piano notes; None = rest)
B=[
(38,[57,61,66],[62,69,None,73,None,76,None,69]),     # Dmaj9   elevation
(35,[57,62,66],[59,66,None,73,74,None,69,None]),     # Bm9     cantilever
(43,[59,62,66],[55,62,69,None,78,None,74,None]),     # Gmaj9   look up
(40,[59,62,67],[64,71,None,78,None,76,74,None]),     # Em9     evening light
(45,[59,62,67],[57,64,None,74,None,71,None,69]),     # A9sus   slats
(38,[57,62,66],[62,69,None,76,None,74,None,None]),   # Dadd9   sign
]
for b,(bass,pn,mel) in enumerate(B):
    t0=b*BAR
    add(dry,piano(bass,.30,7),t0,-.15);add(dry,piano(bass+12,.16,7),t0+.02,-.1)
    for j,m in enumerate(pn):add(dry,pad(m,.022),(t0-1.0)%30,(j-1)*.6)
    for s,m in enumerate(mel):
        if m:add(dry,piano(m,(.27 if s==0 else .21)*(1+rng.uniform(-.12,.12))),t0+s*BAR/8+(rng.uniform(0,.018) if s else 0),(m-68)/22)
# circular reverb: decaying noise, darker with time
L=int(3.2*SR);t=np.arange(L)/SR;wet=np.zeros_like(dry)
for c in(0,1):
    n=rng.standard_normal(L)*np.exp(-t*2.0)*np.clip(t/.02,0,1)
    F=np.fft.rfft(n,N);fr=np.fft.rfftfreq(N,1/SR);F*=1/(1+(fr/2200)**2)*(fr**2/(fr**2+150**2))
    wet[:,c]=np.fft.irfft(np.fft.rfft(dry[:,c])*F,N)
wet*=np.sqrt((dry**2).mean()/(wet**2).mean())*.55
x=dry+wet;x=np.tanh(x/np.abs(x).max()*1.1);x*=.72/np.abs(x).max()
def save(p,y):
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
ff=imageio_ffmpeg.get_ffmpeg_exe();run=lambda *a:subprocess.run([ff,'-y','-loglevel','error',*a],check=True)
save('loop.wav',x);run('-i','loop.wav','-c:a','aac','-b:a','160k','-movflags','+faststart','music.m4a')
y=x.copy();f=int(.02*SR);y[:f]*=np.linspace(0,1,f)[:,None];f=int(2.5*SR);y[-f:]*=(np.cos(np.linspace(0,np.pi,f))[:,None]+1)/2
save('end.wav',y)
run('-framerate','1/5','-pattern_type','glob','-i','../0*.png','-i','end.wav','-vf','fps=30,format=yuv420p','-c:v','libx264','-crf','16','-preset','slow','-colorspace','bt709','-c:a','aac','-b:a','192k','-t','30','-movflags','+faststart','../story-with-music.mp4')
os.remove('loop.wav');os.remove('end.wav')
r=lambda a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())),1)
print('rms per bar dB',[r(i*5,i*5+5) for i in range(6)],'peak',np.abs(x).max(),'seam jump',np.abs(x[0]-x[-1]).max())
