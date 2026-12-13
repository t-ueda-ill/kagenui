"""Render three original 32-bar loops. Positions and gates are in sixteenth notes."""
import subprocess as sp
from functools import lru_cache
import numpy as np
from scipy.signal import butter, sosfilt

R=32000
rng=np.random.default_rng(642)
S=np.sin
tau=2*np.pi
# Scale degrees 0..4, with the octave encoded by integer division.
scores=[
 (164,62,[0,2,3,7,8],[0,4,2,3,0,2,4,3],[
 '0.312.3.5..4.31.','2..13.2.0...3.1.','2.3.5.6.75.6.53.','4..35.4.3...1.2.',
 '5...635.7.6.531.','2.35.36.5...3.4.','7..65.3.4.35.42.','3...1.2.0...013.',
 '8..78.5.6.7.6.5.','4.35.74.3...5.6.','7.68.75.3.5.4.2.','3...2.1.3...356.',
 '8.78.56.7..65.3.','5...6.7.8.76.53.','4.35.42.3..12.3.','5...3.1.0...013.']),
 (156,64,[0,3,5,7,10],[0,1,4,2,0,4,2,3],[
 '3..45...6.5.3.2.','1...3.4.5..43.1.','4..23.4.6...5.4.','2...1.2.3...2.1.',
 '0.13.5..7.65.3..','4...6.7.9..87.6.','5..42.1.2..35.4.','3.....1.0...1.2.',
 '5..678..7.5.3.4.','6...5.6.8..76.5.','4.56.74.9...8.6.','7..54.2.3...1.3.',
 '5.68.75.3...5.6.','9...8.76.54.3.4.','7..65.4.2...1.3.','5.....4.3.2.1.0.']),
 (176,60,[0,1,5,7,8],[0,0,1,3,4,2,1,3],[
 '0.0.31.0..35.43.','0..03.1.0.0.123.','1.1.43.1..46.54.','3...3.2.1.0.3.4.',
 '4.3.45.4..38.65.','2..23.5.7.5.432.','1.34.61.4.3.1.0.','3...1.3.0...000.',
 '5..58.6.5.3.535.','8.65.35.8...5.3.','6..69.8.6.4.346.','8...6.5.3...5.6.',
 '9.8.65.4..56.89.','7..75.3.2.3.457.','6.54.31.6.5.4.3.','5...3.1.0...0134'])]
def noise(t,lo,hi):
 return sosfilt(butter(2,[lo,hi],fs=R,btype='band',output='sos'),rng.normal(size=t.size))
@lru_cache(None)
def voice(kind,n,ms,variant):
 t=np.arange(ms*R//1000)/R
 f=440*2**((n-69+variant*.018)/12)
 p=tau*f*t
 fall=lambda rate:np.exp(-rate*t)
 env=np.minimum(1,t/.0015)*np.minimum(1,(ms/1000-t)/.029)
 if kind in ('bachi','koto'):
  hard=kind=='bachi'
  # Pluck position, inharmonic strings, pitch settling and the buzz of sawari.
  p+=tau*f*(.00048 if hard else .00016)*(1-fall(48))
  x=sum(S(p*h*(1+.00011*h*h))*S(np.pi*h*(.19 if hard else .27))*
        fall((6 if hard else 3)+.42*h**1.6)/h**.64 for h in range(1,min(12,int(14200/f))))
  if hard:x=np.tanh(1.65*x)+.16*noise(t,1800,7900)*fall(14)*np.maximum(S(p),0)
  x+=noise(t,1200,8600)*fall(125)*(.64 if hard else .27)
 elif kind=='fue':
  p+=tau*f*.0014*fall(37)+.32*S(tau*5.6*t)*np.minimum(1,t*4)
  x=(S(p)+.24*S(2*p)+.09*S(3*p)+.055*noise(t,1700,6300))*np.minimum(1,t/.026)*np.minimum(1,(ms/1000-t)/.065)
 elif kind=='suzu':
  x=sum(S(p*h)*fall(3*h)/h for h in [1,2.01,2.74,4.17])
 elif kind=='bass':
  x=np.tanh(1.24*(S(p)+.37*S(2*p)+.17*S(3*p)+.15*S(5*p)*fall(14)))*fall(1.7)
 elif kind in ('don','ka','shime'):
  p+=7.6*(1-fall(58))
  speed={'don':5.8,'ka':11,'shime':17}[kind]
  x=sum(S(p*h)*fall(speed*h)*v for h,v in [(1,1),(1.52,.46),(2.19,.38),(3.01,.24),(4.36,.2)])
  x+=noise(t,420,5300)*(.56*fall(88)+(.47*fall(23) if kind=='shime' else 0))
 elif kind=='wood':
  x=(S(p)+.55*S(1.46*p)+.55*noise(t,700,6400))*fall(45)
 else:x=noise(t,6200,13700)*fall(36 if kind=='tick' else 4)
 return x*env

for stage,(bpm,key,scale,roots,lines) in enumerate(scores):
 tick=15/bpm
 buf=np.zeros((round(512*tick*R),2))
 def pitch(i):return key+scale[i%5]+12*(i//5)
 def put(i,kind,n,vol,d,pan=0):
  at=round(((16*bar+i)*tick+rng.uniform(-.002,.002))*R)%len(buf)
  x=voice(kind,n,round(1000*d),int(rng.integers(-1,2)))
  y=x[:,None]*vol*np.array([1-pan,1+pan])
  cut=min(len(x),len(buf)-at)
  buf[at:at+cut]+=y[:cut]
  if cut<len(x):buf[:len(x)-cut]+=y[cut:]
 for bar in range(32):
  j=bar%8
  part=bar//8
  root=roots[j]
  bass=pitch(root)-24
  if bass>43:bass-=12
  thin=part==2 and j<4
  fill=j in (3,7)
  if j==0:put(0,'crash',60,.085,1.1,.25)
  hits=[[0,6,8,11,14],[0,3,8,10,14],[0,3,6,8,10,13,14]][stage]
  for i in ([0,8] if thin else hits):
   put(i,'don',35+stage,.43 if i%8==0 else .29,.78)
  for i in ([4,12] if thin else [2,4,7,10,12,15]):
   put(i,'shime' if i%4==0 else 'ka',54 if i%4==0 else 47,.22 if i%4==0 else .13,.36,(-1)**(i//2)*.18)
  for i in range(0,16,2):
   put(i,'tick',72,.046 if i%4 else .025,.13,.32)
  for i in ([2,10] if stage==1 else [2,6,11,14]):
   put(i,'wood',80+stage,.058,.13,-.38)
  if fill:
   for i in range(12 if j==7 else 14,16):
    put(i,'ka',52-(i-12)*2,.11+.042*(i-12),.42,(-1)**i*.29)
   put(15.5,'shime',55,.12,.21)
  for i in ([0,8] if thin else [[0,3,6,8,12,14],[0,6,8,11,14],[0,3,6,8,11,14]][stage]):
   put(i,'bass',bass+(12 if i in (3,11) else 0),.23,(5 if thin else 1.85)*tick)
  # Answer the opening eight bars with flute, strip back to strings, then double the refrain.
  line=lines[j+8*(part%2)]
  assert len(line)==16,line
  onsets=[i for i,c in enumerate(line) if c!='.']
  for i,end in zip(onsets,onsets[1:]+[16]):
   degree=int(line[i])
   n=pitch(degree)
   accent=1 if i%4==0 else .79
   if part in (1,3) or (stage==1 and part==0):
    put(i,'fue',n,.124*accent,(end-i+.13)*tick,.085)
    if end-i>=4 and i==0:put(i-.57,'fue',pitch(degree-1),.076,.077,.08)
   if part!=1 or i%4==0:
    put(i,'koto' if stage==1 or thin else 'bachi',n-(12 if part==3 else 0),.23*accent,.87,-.16)
   if stage==1 and i%8==0:put(i,'suzu',n+12,.047,1.15,.32)
  if not thin:
   for i in ([0,2,4,6,8,10,12,14] if stage==1 else [0,3,6,8,10,14]):
    step=[0,3,5,7,5,3,2,3][i//2] if stage==1 else (3 if i in (3,10) else 0)
    put(i,'koto' if stage!=2 else 'bachi',pitch(root+step)-12,.127,.64,.34)
  if part in (0,2) and j%2 and stage!=1:
   for i in [8,12]:put(i,'fue',pitch(int(line[onsets[-1]])+(5 if i==8 else 3)),.079,.42,.27)
 # Circular stereo room and dotted-eighth echo preserve the tails across the loop.
 dry=buf.copy()
 for delay,gain in [(.029,.09),(.047,.064),(.079,.047),(tick*3,.115),(tick*6,.045)]:
  buf+=gain*np.roll(dry[:,::-1],round(delay*R),axis=0)
 buf=np.tanh(buf*1.32)
 buf*=.143/np.sqrt(np.mean(buf**2))
 print(stage,bpm,len(buf)/R,abs(buf).max(),flush=True)
 sp.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','128k',f'dist/score{stage}.mp3'],input=buf.astype('float32').tobytes(),check=True)
