"""지역 배경 6곳. 사용: scene.py <0~5> 출력파일  (0 그림자 성, 1 용암 대장간, 2 황금 사막, 3 서리 봉우리, 4 저주받은 숲, 5 망자의 심연)"""
import sys;from kit import *
Z,OUT=int(sys.argv[1]),sys.argv[2];W,H,PPU=480,760,64;R=random.Random(7+Z);D=.70710678
def P(u,v,z=0):return((u-v)*D,(u+v)*D,z)
s=reset(int(sys.argv[3]) if len(sys.argv)>3 else 16,2);s.cycles.use_denoising=True;s.cycles.max_bounces=5
C=[dict(st=('#6d717c','#5e6472','#787a80','#565b69','#6f6a66'),bn='#8f1826',gd='#e0a03c',fl='#ff8432',a='#0a0d18',b='#66748f',sun=('#b4c6ee',1.25),amb=.42,under='#14151c'),
dict(st=('#4a3a38','#3c3032','#564340','#33292c','#5a4038'),bn='#c2410c',gd='#a8622a',fl='#ff6a1a',a='#1a0805',b='#8a4a30',sun=('#ffb48a',.8),amb=.34,under='#ff4808'),
dict(st=('#c89f62','#b88c50','#d8b478','#a87c44','#c8a870'),bn='#1f7a78',gd='#ffc84a',fl='#ffb04a',a='#3a2410',b='#ffdca0',sun=('#ffe0a8',3.0),amb=.55,under='#8a6434'),
dict(st=('#8fa8c4','#7c96b4','#a4bcd4','#6c86a6','#b4c8dc'),bn='#2f5fc0',gd='#c8d8e8',fl='#7fd8ff',a='#0c1830',b='#a8c8f0',sun=('#d8ecff',2.0),amb=.6,under='#3a5878'),
dict(st=('#5a6450','#4a5444','#66705a','#424c3e','#6a6a52'),bn='#4a6a2a',gd='#8a7a3a',fl='#a8ff5a',a='#08120c',b='#5a7a68',sun=('#b8e0c8',2.1),amb=.7,under='#23301c'),
dict(st=('#4a4262','#3c3654','#564c70','#322c48','#5c4c6c'),bn='#7a2ac0',gd='#b08aff',fl='#c86aff',a='#0c0618',b='#5a4a8a',sun=('#c0a8f0',1.0),amb=.42,under='#1a1030')][Z]
st=[mat(c,0,ro,0,.75,9) for c,ro in zip(C['st'],(.62,.7,.6,.55,.7))];dk=mat('#14151c',0,.9);wd=mat('#6a452a',0,.7,0,.8,7);ir=mat('#55585f',.8,.45,0,.4,18);gd=mat(C['gd'],.7,.3);rd=mat(C['bn'],0,.85,0,.3,12);fi=mat(C['fl'],0,.5,10)
AX,AY=P(-1.5,4.0)[:2];FL=[]
box((40,40,.2),mat(C['under'],0,.9,.9 if Z==1 else 0),loc=(AX+20,AY-20,-.2) if Z!=4 else (0,0,-.2))
y=AY;grass=Z==4
while y>AY-26:
    d=R.choice((.62,.78,.9));x=AX
    while x<AX+26:
        w=R.uniform(.6,1.25);u,v=(x+y)*D,(y-x)*D
        if abs(u)<5 and -14.5<v<5.2:
            miss=(Z==1 and R.random()<.05) or (grass and R.random()<.38) or (Z in(2,5) and R.random()<.06)
            if not miss:gp=.035 if Z!=1 else .07;box((w-gp,d-gp,.12),R.choice(st),bev=.028,loc=(x+w/2,y-d/2,-.06+R.uniform(-.018,.014)),rot=(R.uniform(-.012,.012),R.uniform(-.012,.012),R.uniform(-.012,.012)))
        x+=w
    y-=d
def wall(o,dr,n,gate=None,h=5.2,brk=0):
    z=0;row=0
    while z<h:
        b=.34;q=-(row%2)*.3
        while q<n:
            w=R.uniform(.5,.78);m=q+w/2;top=h if not brk else h*(.55+.45*math.sin(m*1.1+o[1])**2)
            if not(gate and abs(m-gate)<1.12 and z<1.7+math.sqrt(max(0,1.2-(m-gate)**2))) and z<top and not(z>h-.6 and int(m/.55)%2):
                t=.3+R.uniform(-.03,.035);box((w-.025,t,b-.025),R.choice(st),bev=.03,loc=(o[0]+dr[0]*m,o[1]+dr[1]*m,z+b/2),rot=(0,0,math.atan2(dr[1],dr[0])+R.uniform(-.01,.01)))
            q+=w
        z+=b;row+=1
gx=AX+3.15
def gate():
    for i in range(13):a=pi*i/12;e=emp(None,(gx+1.18*math.cos(a),AY-.1,1.7+1.18*math.sin(a)));e.rotation_euler=(0,-a+pi/2,0);box((.29,.5,.36),st[2] if Z!=2 else gd,e,.035)
    for sx in(-1,1):
        for j in range(5):box((.42,.56,.33),st[(j+2)%5],bev=.035,loc=(gx+sx*1.2,AY-.12,.17+j*.345))
    box((2.6,.1,3),mat('#120d12',0,1) if Z not in(1,5) else mat(C['fl'],0,.5,1.2),loc=(gx,AY+.5,1.5))
    if Z in(0,1,3):
        for i in range(7):box((.055,.055,1.7),ir,loc=(gx-.96+.32*i,AY+.05,2.1),bev=.008);lathe([(.045,.1),(.001,-.1)][::-1],ir,None,6,loc=(gx-.96+.32*i,AY+.05,1.2))
        for z in(1.6,2.1,2.6):box((2.2,.05,.06),ir,loc=(gx,AY+.03,z),bev=.006)
def pillar(x,y,n=11,m=None):
    box((.8,.8,.3),st[2],bev=.05,loc=(x,y,.15));box((.66,.66,.14),m or st[0],bev=.04,loc=(x,y,.36))
    for j in range(n):box((.52,.52,.4),st[j%5],bev=.04,loc=(x,y,.62+j*.41),rot=(0,0,R.uniform(-.02,.02)))
def banner(o,rz):
    e=emp(None,o);e.rotation_euler[2]=rz;n=10;v=[]
    for j in range(13):
        for i in range(n+1):u=i/n*2-1;t=j/12;v.append((u*.36,-.05-.035*math.sin(i*1.5+j*.3),-t*1.55-(.3*(1-abs(u)) if j==12 else 0)))
    obj(v,[(j*(n+1)+i,(j+1)*(n+1)+i,(j+1)*(n+1)+i+1,j*(n+1)+i+1) for j in range(12) for i in range(n)],rd,e,ang=90);tube([(-.46,-.05,.02),(.46,-.05,.02)],(.03,.03),gd,e)
    for a in(-.31,.31):box((.035,.02,1.5),gd,e,.004,loc=(a,-.1,-.78))
    plate([(0,-.42),(.16,-.62),(.1,-.9),(0,-1.08),(-.1,-.9),(-.16,-.62)],.03,gd,e,loc=(0,-.1,0));plate([(0,-.52),(.06,-.7),(0,-.96),(-.06,-.7)],.05,rd,e,loc=(0,-.1,0))
def flame(x,y,z,k=1):FL.append((x,y,z));light('POINT',(x,y-.05,z+.15),95*k,C['fl'],.12);ball(.07*k,fi,loc=(x,y,z+.05),sc=(1,1,1.7))
def torch(x,y,dx,dy):X,Y=x+dx*.3,y+dy*.3;tube([(x,y,1.75),(X,Y,2.0)],(.03,.03),ir);lathe([(.03,-.2),(.05,0),(.11,.16),(.12,.2)],ir,loc=(X,Y,2.0));flame(X,Y,2.22)
def brazier(u,v):
    x,y,_=P(u,v);[tube([(x+.26*math.cos(a),y+.26*math.sin(a),0),(x+.08*math.cos(a),y+.08*math.sin(a),.5),(x+.2*math.cos(a),y+.2*math.sin(a),.8)],(.025,.025),ir) for a in(0,2.09,4.19)];lathe([(.1,.55),(.26,.66),(.32,.84),(.35,.86),(.3,.86),(.2,.78)],ir,loc=(x,y,0));[ball(.07,mat(C['fl'],0,.6,4) if i%2 else dk,loc=(x+R.uniform(-.17,.17),y+R.uniform(-.17,.17),.83)) for i in range(12)];flame(x,y,.92,.8)
def rub(u,v,n,sp):
    for _ in range(n):x,y,_z=P(u+R.gauss(0,sp),v+R.gauss(0,sp*.7));q=R.uniform(.07,.3);box((q*1.4,q,q*.8),R.choice(st),bev=.03,loc=(x,y,q*.3),rot=(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,3)))
def crystal(u,v,m,k=1,n=5):
    x,y,_=P(u,v)
    for i in range(n):a=i*2.4;h=k*R.uniform(.5,1.3);lathe([(.13*k,-.1),(.17*k,h*.55),(.002,h)],m,None,6,loc=(x+.2*k*math.cos(a)*(i>0),y+.2*k*math.sin(a)*(i>0),0),rot=(R.uniform(-.4,.4)*(i>0),R.uniform(-.4,.4)*(i>0),a),smooth=False)
def tree(u,v,k=1):
    x,y,_=P(u,v);b=mat('#3a3026',0,.9,0,1,9);lean=R.uniform(-.3,.3);T=[(0,0,-.1),(.1*lean,0,.8*k),(.4*lean,.1,1.7*k),(.5*lean,0,2.5*k)];e=emp(None,(x,y,0));tube(T,(.27*k,.17*k,.12*k,.05),b,e,9)
    for i in range(9):
        a=i*2.3;z=k*(.9+.19*i);L=k*R.uniform(.5,1.05);q=[(.3*lean,0,z),(.3*lean+L*.6*math.cos(a),L*.6*math.sin(a),z+.25*k),(.3*lean+L*math.cos(a),L*math.sin(a),z+.6*k)];tube(q,(.07*k,.04*k,.005),b,e,6);m=mat(('#2f4a24','#3a5a2c','#253c20')[i%3],0,.9,0,.8,14)
        if i%4!=3:ball(.42*k,m,e,loc=q[2],sc=(1.25,1.1,.7),n=5,ang=20)
    for i in range(5):a=i*1.26;tube([(.1*math.cos(a),.1*math.sin(a),.16),(.42*k*math.cos(a),.42*k*math.sin(a),.02)],(.09*k,.02),b,e,6)
def grave(u,v):x,y,_=P(u,v);e=emp(None,(x,y,0));e.rotation_euler=(R.uniform(-.15,.15),R.uniform(-.15,.15),R.uniform(-.6,.2));plate([(-.24,0),(-.24,.5),(-.14,.68),(0,.74),(.14,.68),(.24,.5),(.24,0)],.12,R.choice(st),e,.02);box((.05,.04,.32),dk,e,0,loc=(0,-.07,.42));box((.2,.04,.05),dk,e,0,loc=(0,-.07,.5))
def tuft(u,v,m,k=1):x,y,_=P(u,v);[tube([(x,y,0),(x+.05*math.cos(a)*k,y+.05*math.sin(a)*k,.1*k),(x+.13*math.cos(a)*k,y+.13*math.sin(a)*k,.2*k)],(.014,.002),m,None,4) for a in(0,1.3,2.5,3.8,5)]
if Z!=4:
    wall((AX,AY),(1,0),10,gate=3.15,brk=Z in(5,2));wall((AX,AY),(0,-1),10,brk=Z in(5,));gate();pillar(gx+2.35,AY-.3,13);pillar(AX+.3,AY-3.6,13);pillar(AX+.32,AY-.32,13)
    if Z not in(5,):banner((AX+1.3,AY-.2,3.4),0);banner((AX+.2,AY-1.9,3.4),pi/2);banner((AX+.2,AY-5.0,3.3),pi/2)
    torch(gx-1.62,AY-.15,0,-1);torch(gx+1.7,AY-.15,0,-1);torch(AX+.15,AY-2.8,1,0)
if Z==0:brazier(-3.2,-1.6);brazier(3.2,-3.4);rub(-3.3,1.0,15,.3);rub(3.3,.9,10,.25);rub(-3.1,-5,14,.35);brazier(-3.2,-8)
if Z==1:
    crystal(-3.3,.3,mat('#2a2022',.1,.5,0,.6,8),1.2);crystal(3.3,-3,mat('#2a2022',.1,.5,0,.6,8),1.3);x,y,_=P(-3.2,-2.6);box((.8,.55,.5),wd,loc=(x,y,.25));plate([(-.5,.62),(.35,.62),(.65,.86),(-.5,.86)],.34,ir,None,.03,loc=(x,y,0));light('POINT',(gx,AY-1,1.2),260,'#ff6a1a',.5);[light('POINT',P(u,v,.25),45,'#ff6010',.4) for u,v in((-2.5,-2),(2.5,.5),(1.5,-5),(-2,-7))];brazier(3.2,-7);rub(-3.2,-6,12,.3)
    for i in range(3):x,y=AX+4.9+i*.5,AY-.35;tube([(x,y,5.5),(x,y,3.6-i*.3)],(.03,.03),ir)
if Z==2:
    pillar(*P(-3.6,-3.2)[:2],7,gd);pillar(*P(3.7,-4.6)[:2],4,gd);sa=mat('#d8b070',0,.95,0,.6,5)
    for u,v,r in((-3.4,.6,.9),(3.5,-1.4,1.0),(-3.3,-6.2,1.1),(3.2,-8,1.2),(1.2,-10,1)):ball(r,sa,loc=P(u,v,-.1),sc=(1.2,.9,.28),n=8)
    for u,v in((-3,-1.3),(3.1,-2.8)):x,y,_=P(u,v);lathe([(.1,0),(.24,.2),(.26,.42),(.12,.66),(.17,.74)],mat('#b5642e',0,.6,0,.3,9),loc=(x,y,0));lathe([(.262,.3),(.27,.34),(.262,.38)],gd,loc=(x,y,0))
    brazier(3.2,-6)
if Z==3:
    ic=mat('#8fd8ff',.1,.12,.35);crystal(-3.3,-.8,ic,1.25,6);crystal(3.3,-2.6,ic,1.5,7);crystal(-3.2,-6.5,ic,1.3,6);crystal(3.4,-8,ic,1);sn=mat('#f4faff',0,.9,.12,.4,6)
    for i in range(20):u=R.choice((-1,1))*R.uniform(2.6,4.4);ball(R.uniform(.3,.8),sn,loc=P(u,R.uniform(-11,2.2),-.08),sc=(1.3,1,.3),n=7)
    for i in range(24):ball(R.uniform(.12,.3),sn,loc=(AX+i*.42,AY-.05,5.1+R.uniform(-.1,.2)),sc=(1.4,1,.7),n=6);ball(R.uniform(.12,.3),sn,loc=(AX+.05,AY-i*.42,5.1+R.uniform(-.1,.2)),sc=(1.4,1,.7),n=6)
if Z==4:
    for u,v,k in((-3.4,4.6,1.5),(-1.8,5.6,1.7),(0,6.2,1.8),(1.9,5.5,1.6),(3.4,4.4,1.5),(-4.2,2.4,1.4),(4.3,2.2,1.4),(-2.6,6.9,2),(2.8,7.2,2),(.8,7.8,2.2),(-.9,8.4,2.2),(-4.0,-2.4,1.2),(4.2,-4.2,1.2),(-4.2,-7,1.2)):tree(u,v,k)
    [grave(u,v) for u,v in((-2.9,1.3),(-3.2,.1),(3,.9),(3.3,-.5),(2.9,2.3),(-3.1,-4.4),(3.2,-6.2))];g=mat('#4a6a30',0,.9);[tuft(R.uniform(-4,4),R.uniform(-12,4),g,R.uniform(.8,1.5)) for _ in range(230)];[ball(R.uniform(.05,.09),mat('#a8ff5a',0,.5,2.5),loc=P(u,v,.1)) for u,v in((-2.7,-.7),(-2.6,-.9),(3.1,-2.2),(3.2,-2.4),(-3,-6))]
    for u,v in((-1.1,3.6),(1.2,3.6)):x,y,_=P(u,v);box((.3,.3,.9),st[1],loc=(x,y,.45),bev=.05);lathe([(.1,.9),(.2,1.0),(.22,1.12)],ir,loc=(x,y,0));flame(x,y,1.2,.9)
    light('POINT',P(-2.7,-.6,.5),50,'#a8ff5a',.3);light('POINT',P(3.1,-2.2,.5),50,'#a8ff5a',.3);light('AREA',P(0,5,7),500,'#9fd8c0',5,P(0,0,0))
if Z==5:
    pc=mat('#a85aff',.1,.2,.7);crystal(-3.3,.2,pc,1.3,6);crystal(3.4,-1.8,pc,1.5,7);crystal(-3.3,-5,pc,1.2);crystal(3.3,-7.4,pc,1.2);[grave(u,v) for u,v in((-2.7,2.1),(2.9,1.2),(-3.1,-2.4))];rub(3,.2,10,.3);light('POINT',(gx,AY-1,1.2),300,'#c86aff',.6);light('POINT',P(-3,.2,.7),90,'#b05aff',.3);light('POINT',P(3.1,-1.8,.8),90,'#b05aff',.3)
    bo=mat('#cbb994',0,.6,0,.4,20)
    for u,v in((-2.6,-3.6),(2.4,-4.6),(-2.2,1.0)):x,y,_=P(u,v);ball(.13,bo,loc=(x,y,.1));[ball(.035,dk,loc=(x+.05+.05*q,y-.11+.05*q,.11)) for q in(-1,1)];tube([(x+.25,y,.03),(x+.7,y+.2,.03)],(.035,.025,.035),bo)
world(C['a'],C['b'],C['amb']);light('SUN',(5,-1,7),C['sun'][1],C['sun'][0],.03,(0,0,0))
cc=P(0,-.55);cam(cc,W,H,PPU,2);cm=bpy.context.scene.camera.data;cm.ortho_scale=H/PPU
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update();q=lambda f:(lambda k:[round(k.x*W),round((1-k.y)*H)])(wv(s,s.camera,V(f)));print('FL',Z,[q(f) for f in FL],'GATE',q((gx,AY-.4,0)));s.render.film_transparent=False;shoot(OUT)
