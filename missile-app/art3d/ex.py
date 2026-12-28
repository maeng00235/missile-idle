from scene import *
import io,base64,json
from multiprocessing import Pool
def uri(im):b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def strip(fs):
    w,h=fs[0].w,fs[0].h;o=Image.new('RGBA',(w*len(fs),h));[o.paste(f.im(),(i*w,0)) for i,f in enumerate(fs)];return uri(o),w,h,len(fs)
HA=['silver','hair2','rose','ink']
def icon(k):
    s=L(48,48);Y,X=np.mgrid[0:48,0:48].astype(float);c=[['120c38','2c2470','4a46b4','7f8cf0'],['300c1c','7a1f2c','c8502e','ffb04a'],['08243e','125078','1f93b8','8af0ff'],['1c0a3c','4a1f8a','8a48d8','e0a8ff']][k]
    s.c=pal(np.clip(1.05-np.hypot(X-24,Y-22)/34,0,1),c,.8);s.a[:]=True
    if k==0:
        for x,y in((-26,-8),(-16,-18),(-8,-26)):s.over(missile(-.7),x+4,y+2)
    if k==1:s.over(boom(z=64)[4],-8,-8)
    if k==2:s.over(circle(.4,46,26),1,22);m=missile(-1.57);s.over(m,-16,-22)
    if k==3:s.over(boom(z=56,blue=1)[3],-2,8);s.over(missile(2.2,2),-12,-24)
    return s
def job(j):
    a=j[0]
    if a=='h':
        k,h=j[1:];f=[hero(i/8,0,k,0,HA[h]) for i in range(8)]+[hero(.05,1,k,0,HA[h]),hero(.3,0,k,2,HA[h]),hero(.3,0,k,1,HA[h])];return 'h%d%d'%(k,h),strip(f)
    if a=='d':return 'dr',strip([dragon(i/8,0) for i in range(8)]+[dragon(.2,2)])
    if a=='w':return 'wr',strip([wraith(i/8) for i in range(8)])
    if a=='far':
        b=L(W_,H_);b.c=far();b.a[:]=True;return 'far',strip([b])
    if a=='mid':return 'mid',strip([mid()])
    if a=='gr':return 'gr',strip([ground()])
    if a=='b':return 'b%d'%j[1],strip(boom(11,j[2],j[3]))
    if a=='c':return 'ci',strip([circle(i/12*2.0944/2) for i in range(12)])
    if a=='m':return 'm%d'%j[1],strip([missile(-1.2+i*.2,j[1]) for i in range(15)])
    if a=='i':return 'i%d'%j[1],strip([icon(j[1])])
if __name__=='__main__':
    J=[('d',),('mid',),('far',),('gr',),('w',),('c',)]+[('b',0,112,0),('b',1,112,1),('b',2,230,1)]+[('m',k) for k in range(3)]+[('i',k) for k in range(4)]+[('h',k,h) for k in range(3) for h in range(4)]
    with Pool(3) as p:R=dict(p.map(job,J,1))
    json.dump(R,open('as.json','w'));print({k:len(v[0])//1024 for k,v in R.items()},sum(len(v[0]) for v in R.values())//1024)
