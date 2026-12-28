"""렌더 결과를 게임용 도트 그림(webp)으로 묶는다. 사용: pack.py 렌더폴더 배경폴더 기존폴더 출력폴더"""
import sys,glob,os,json
from pxl import *
F,BG,CL,OUT=sys.argv[1:5];os.makedirs(OUT,exist_ok=True);M={}
def wr(a):Image.frombytes(*a[1:]).save(f'{OUT}/{a[0]}.webp',lossless=True,quality=80,method=4)
Q=[]
def save(n,im):Q.append((n,im.mode,im.size,im.tobytes()))
def strip(src,out,n,foot,pal=64):
    f=[Image.open(p) for p in sorted(glob.glob(f'{F}/{src}_[0-9]*.png'))];assert len(f)==n,(src,len(f));w,h=f[0].size;o=Image.new('RGBA',(w*n,h));[o.paste(x,(i*w,0)) for i,x in enumerate(f)];p=px(o,2,pal);w//=2;h//=2
    a=np.asarray(p)[...,3].reshape(h,n,w)>0;c=np.where(a.any((0,1)))[0];r=np.where(a.any((1,2)))[0];s=int(max(w/2-c[0],c[-1]+1-w/2))+1;s=min(s,w//2);y0,y1=max(0,int(r[0])-1),min(h,int(r[-1])+2);q=Image.new('RGBA',(2*s*n,y1-y0))
    for i in range(n):q.paste(p.crop((i*w+w//2-s,y0,i*w+w//2+s,y1)),(i*2*s,0))
    M[out]=[2*s,y1-y0,n,foot-y0];save(out,q);return q.crop((0,0,2*s,y1-y0))
ft=lambda h,cz,ppu:round(h/2+cz*ppu*.886)
def trim(im,m=2):b=im.getbbox();return im.crop((max(0,b[0]-m),max(0,b[1]-m),min(im.width,b[2]+m),min(im.height,b[3]+m)))
for c in 'kma':
    for k in range(5):save(f'q{c}{k}',trim(strip(c+str(k),c+str(k),11,194)))
for k in('s0','s1','s2','s4','s5'):strip(k,k,10,ft(200,1,72))
for k in('g1','g2','g3'):strip(k,k,10,ft(200,.9,72))
for k in('w0','w3','w4','w5'):strip(k,k,10,ft(200,1,72))
for k,cz,p in(('b0',1.12,122),('b2',1.12,122),('b5',1.12,122),('G1',1,126),('G3',1,126),('W4',1.12,106)):save('q'+k,trim(strip(k,k,10,ft(330,cz,p))))
for k in('d0','d1'):save('q'+k,trim(strip(k,k,10,ft(430,1.3,118),72)))
for k in range(4):save(f'qp{k}',trim(strip(f'p{k}',f'p{k}',4,32,32)))
def bk(t,c,n=48):
    y,x=np.mgrid[0:n,0:n];g=np.round(np.clip(1-np.hypot(x-n/2,y-n*.42)/(n*.75),0,1)*7)/7;b=np.dstack([np.clip(np.array(c)*(.45+1.5*g[...,None]),0,255),np.full((n,n),255)]).astype('uint8');b=Image.fromarray(b,'RGBA');b.paste(t,((n-t.width)//2,(n-t.height)//2),t);return b
one=lambda p,ss=2,n=48:px(Image.open(p),ss,n)
# 스킬 8개: i = 기존 그림, s = 새 그림
for c,o,cs in(('k',('i0','i1','s4','i2','s5','s7','s6','i3'),((18,34,70),(60,42,14),(74,40,8),(14,26,74),(58,32,20),(20,44,72),(60,48,12),(74,46,10))),('m',('i0','s4','s5','s6','s7','i2','i1','i3'),((70,18,10),(74,30,8),(48,16,70),(24,20,78),(36,12,62),(10,44,74),(20,24,80),(66,20,20))),('a',('i0','i2','s6','i1','s4','s7','s5','i3'),((22,42,24),(36,38,48),(18,58,40),(14,50,34),(14,48,50),(10,40,74),(62,52,10),(72,24,10)))):
    for i,(q,col) in enumerate(zip(o,cs)):save(f's{c}{i}',bk(one(f'{CL}/i{c}{q[1]}.png' if q[0]=='i' else f'{F}/s{c}{q[1]}.png'),col))
    for i in range(24):n=f'w{c}{i:02d}';save(f'w{c}{i}',one(f'{F}/{n}.png'));M[f'w{c}{i}']=[80,80,1,80]
for f in glob.glob(F+'/x*.png'):
    n=os.path.basename(f)[:-4]
    if n.startswith('xchest'):continue
    im=one(f);save(n,im);M[n]=[*im.size,1,im.height]
g=np.asarray(one(F+'/xgem.png')).copy();g[...,:3]=g[...,[2,0,1]]//[2,1,1]+[0,0,20];save('xstone',Image.fromarray(g))
a,b=one(F+'/xchest0.png',2,64),one(F+'/xchest1.png',2,64);o=Image.new('RGBA',(256,112));o.paste(a,(0,0));o.paste(b,(128,0));save('chest',o);save('xchest',trim(a));M['chest']=[128,112,2,112]
for n in('holy','met'):save(n,one(f'{CL}/{n}.png'))
ic=one(f'{CL}/ice.png');save('ice',ic);h=trim(one(f'{CL}/holy.png'));save('blade',h.resize((42,90),Image.Resampling.LANCZOS))
v=np.asarray(ic).copy();l=v[...,:3].mean(2)/255;C=np.array([(28,18,18),(74,48,38),(128,84,56),(196,122,62),(255,210,120)]);v[...,:3]=C[np.clip((l*5).astype(int),0,4)];save('rock',Image.fromarray(v))
y,x=np.mgrid[0:110,0:110];u=(109-y)/109;w=(22+20*np.clip(u*3,0,1)*(1-u)**.45)*(1+.16*np.sin(u*19+1)+.1*np.sin(u*41));c0=55+5*np.sin(u*9)+3*np.sin(u*23);r=np.abs(x-c0)/np.maximum(w*(1-u**2.4*.85),1);p=np.zeros((110,110,4),'uint8')
for t,col in((1,(170,34,20)),(.8,(232,84,24)),(.58,(255,150,46)),(.36,(255,214,110)),(.18,(255,250,220))):p[r<t]=(*col,255)
save('pil',Image.fromarray(p))
import base64,io
A=json.load(open(sys.argv[5]))
for n in('x0','x2'):u=A[n];save(n,Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))).convert('RGBA'));M[n]=[u[1],u[2],u[3],u[2]//2]
for i in range(6):
    b=Image.open(f'{BG}/b{i}.png').convert('RGB').resize((480,760),Image.Resampling.BOX);t=Image.fromarray((np.clip(((np.asarray(b)/255.)**.9-.42)*1.12+.43,0,1)*255).astype('uint8')).quantize(160,Image.Quantize.MEDIANCUT,dither=0).convert('RGB');save(f'bg{i}',t);save(f'z{i}',t.crop((110,70,390,350)).resize((140,140),Image.Resampling.BOX))
from multiprocessing import Pool
with Pool(4) as p:p.map(wr,Q,chunksize=1)
json.dump(M,open(OUT+'/../mf.json','w'),separators=(',',':'))
print(len(os.listdir(OUT)),sum(os.path.getsize(OUT+'/'+f) for f in os.listdir(OUT))//1024,'KB')
