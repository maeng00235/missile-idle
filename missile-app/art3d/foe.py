"""적, 군주, 용, 동료. 사용: foe.py <종류><지역 0~5> 출력폴더 [t]
종류: s 해골, g 골렘, w 원혼, b 기사 군주, G 거인 군주, W 원혼 군주, d 용(0 흑룡, 1 빙룡), p 동료 정령(0~3)"""
import sys,kn;from kn import *
def bones(B,D,I,CL,G):
    """해골 병사의 재질만 바꿔 다시 만든다"""
    o=kn.mat;M={'#cbb994':B,'#5d4a34':D,'#6d6a68':I,'#5c1a1a':CL,'#7dff9a':G};kn.mat=lambda c,*a:o(M.get(c,c),*a);k=kn.skel();kn.mat=o;return k
class Golem:
    def __init__(s,rock,dark,gl,horn=0):
        s.R=mat(rock,0,.75,0,1,5);s.D=mat(dark,0,.8,0,1,8);s.G=mat(gl,0,.5,4.5);s.root=emp();s.hip=emp(s.root,(0,0,.62));s.tor=emp(s.hip,(0,0,.1));s.head=emp(s.tor,(.1,0,.74));rn=random.Random(4);s.sh,s.el,s.th={}, {}, {}
        def rock_(p,r,l,sc=(1,1,1),m=None):q=ball(r,m or s.R,p,loc=l,sc=sc,n=5,ang=20);q.rotation_euler=(rn.uniform(-.4,.4),rn.uniform(-.4,.4),rn.uniform(0,3));return q
        rock_(s.hip,.24,(0,0,0),(.9,1.1,.8),s.D);rock_(s.tor,.42,(0,0,.4),(.85,1.12,.95));rock_(s.tor,.27,(.12,.17,.52),(.9,.9,.8));rock_(s.tor,.27,(.12,-.17,.52),(.9,.9,.8));rock_(s.tor,.2,(-.12,.0,.76),(1,1.5,.7),s.D)
        for a in((-.5,.2),(0,.05),(.5,.28)):tube([(.33,a[0]*.4,.1+a[1]),(.4,a[0]*.5+.03,.28+a[1]),(.37,a[0]*.62,.42+a[1])],(.012,.03,.008),s.G,s.tor,6)
        ball(.09,s.G,s.tor,loc=(.36,0,.44),n=4,ang=10);rock_(s.head,.17,(0,0,.06),(1,.95,.95));box((.12,.2,.07),s.D,s.head,.02,loc=(.08,0,-.03))
        for y in(-1,1):box((.03,.06,.03),s.G,s.head,.004,loc=(.16,y*.065,.07))
        if horn:
            for y in(-1,1):tube([(0,y*.12,.12),(-.02,y*.32,.2),(.04,y*.42,.4),(.14,y*.38,.56)],(.06,.055,.035,.004),s.D,s.head,10)
            for i in range(5):a=(i-2)*.5;lathe([(.05,0),(.03,.14),(.001,.3)],s.G,s.tor,5,loc=(-.22,.3*a,.72-abs(a)*.1),rot=(-a*.5,-.5,0),smooth=False)
        for y in(-1,1):
            a=s.sh[y]=emp(s.tor,(0,y*.46,.56));rock_(a,.23,(0,0,0),(1,1,.95));rock_(a,.14,(0,0,-.24),(.9,.9,1.3),s.D);e=s.el[y]=emp(a,(0,0,-.38));rock_(e,.18,(.02,0,-.14),(1,1,1.25));rock_(e,.21,(.05,0,-.36),(1.1,1,.9));tube([(.17,0,-.05),(.2,.03,-.2)],(.012,.024),s.G,e,6)
            t=s.th[y]=emp(s.hip,(0,y*.2,-.08));rock_(t,.17,(0,0,-.12),(1,1,1.2),s.D);rock_(t,.19,(.04,0,-.4),(1.25,1,.75))
    def pose(s,t,act=None):
        w=math.sin(t*2*pi);E=lambda o,x=0,y=0,z=0:setattr(o,'rotation_euler',(x,y,z));u=0 if act is None else act;L=0 if act is None else (-1 if u<.45 else 1);s.hip.location=(.08*max(0,L),0,.62+.012*w);E(s.tor,.02*w,.06+.22*L,.1-.3*L);E(s.head,0,.0-.15*L,-.1+.2*L);E(s.sh[-1],-.2,(-.25+.05*w) if act is None else (-2.6 if u<.45 else -.9),0);E(s.el[-1],0,-.5 if L<=0 else -.1);E(s.sh[1],.2,-.2-.05*w,0);E(s.el[1],0,-.55);E(s.th[1],0,-.18,0);E(s.th[-1],0,.16,0)
class Wraith:
    def __init__(s,cl,tr,gl,big=0):
        s.C=mat(cl,0,.85,0,.2,14);s.T=mat(tr,.6,.35);s.G=mat(gl,0,.5,6);s.K=mat('#07060c',0,1);s.root=emp();s.hip=emp(s.root,(0,0,1.0));s.tor=emp(s.hip,(0,0,.1));s.ex=[];s.big=big;s.sh={}
        lathe([(.2,.0),(.24,.25),(.3,.42),(.24,.56),(.12,.62)],s.C,s.tor,24,sx=.8);lathe([(.31,.4),(.33,.42),(.3,.45)],s.T,s.tor,24,sx=.8);H=s.head=emp(s.tor,(.06,0,.62))
        lathe([(.2,-.12),(.19,.0),(.18,.12),(.13,.24),(.05,.31),(.001,.33)],s.C,H,20,.7,2*pi-.7,ang=80);ball(.14,s.K,H,loc=(.01,0,.08))
        for y in(-1,1):ball(.026,s.G,H,loc=(.135,y*.052,.1),sc=(1,1.5,.8))
        if big:
            for i in range(7):a=(i-3)*.42;plate([(-.025,0),(.025,0),(0,.3-.03*abs(i-3))],.03,s.T,H,loc=(.17*math.cos(a)-.02,.18*math.sin(a),.16),rot=(0,.2,a+pi/2))
        for y in(-1,1):a=s.sh[y]=emp(s.tor,(.02,y*.28,.46));lathe([(.17,-.52),(.13,-.3),(.08,0)],s.C,a,14);[tube([(0,.03*j,-.45),(.03,.045*j,-.6),(.09,.04*j,-.68)],(.022,.018,.004),mat('#d8d0bc',0,.6),a,6) for j in(-1,0,1)]
        g=s.gun=emp(s.sh[-1],(.02,0,-.5));g.rotation_euler=(0,pi/2-.35,0);z=1.15 if big else 1;tube([(0,0,-.7*z),(0,0,.75*z)],(.022,.022),mat('#4d3120',0,.6),g);plate([(-.02,.78*z),(.18,.92*z),(.5,.9*z),(.74,.66*z),(.46,.76*z),(.2,.74*z),(0,.64*z)],.025,mat('#cfd8e8',.7,.25),g,.008);ball(.05,s.G,g,loc=(0,0,.76*z))
    def pose(s,t,act=None):
        for o in s.ex:bpy.data.objects.remove(o)
        s.ex=[];w=math.sin(t*2*pi);u=0 if act is None else act;L=0 if act is None else (-1 if u<.45 else 1);s.hip.location=(.1*max(0,L),0,1.08+.05*w);s.tor.rotation_euler=(0,.12+.2*L,.1-.4*L);s.sh[-1].rotation_euler=(-.35,-.75 if act is None else (-2.3 if u<.45 else -.3),0);s.sh[1].rotation_euler=(.3,-.55-.1*w,0);v=[];N,M=34,12
        for j in range(M+1):
            q=j/M
            for i in range(N):a=2*pi*i/N;r=.2+.17*q**.7*(1-.35*q)+.04*q*math.sin(a*7+t*2*pi);v.append((r*.85*math.cos(a)-.5*q*q-.05*q*math.sin(t*2*pi-q*3),r*math.sin(a),.12-1.0*q-(.14*(i%3==0)*(j==M))))
        o=obj(v,[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(M) for i in range(N)],s.C,s.hip,ang=80);o.modifiers.new('s','SOLIDIFY').thickness=.012;s.ex.append(o)
class Dragon:
    def __init__(s,body,belly,wing,gl,horn,z=1):
        s.B=mat(body,.25,.45,0,.8,26);s.L=mat(belly,.1,.55,0,.3,30);s.W=mat(wing,0,.7,0,.35,9);s.G=mat(gl,0,.5,6);s.H=mat(horn,.2,.4);s.root=emp();s.root.scale=(z,)*3;s.ex=[]
    def pose(s,t,act=None):
        def kill(o):
            for c in list(o.children):kill(c)
            bpy.data.objects.remove(o)
        for o in s.ex:kill(o)
        w=math.sin(t*2*pi);u=0 if act is None else act;L=0 if act is None else (-1 if u<.45 else 1);b=emp(s.root,(0,0,.92+.04*w));s.ex=[b];B,LL,W,G,H=s.B,s.L,s.W,s.G,s.H
        ball(.36,B,b,sc=(1.45,1,1.0),n=10);ball(.31,LL,b,loc=(.1,0,-.09),sc=(1.4,.86,.9))
        tail=[(-.35,0,0),(-.8,.05,-.12),(-1.2,.18+.06*w,-.35),(-1.5,.42+.08*w,-.5),(-1.62,.72+.1*w,-.5)];tube(tail,(.27,.19,.13,.08,.02),B,b,12);plate([(-.12,0),(0,.16),(.12,0),(0,-.05)],.03,G,b,loc=(-1.62,.75+.1*w,-.48),rot=(1.3,0,1.2))
        hx=.98+.2*L;hz=.92-.12*L+.03*w;nk=[(.32,0,.1),(.62,0,.3),(.72+.05*L,0,.62),(hx-.12,0,hz)];tube(nk,(.27,.19,.15,.13),B,b,12);tube([(x+.06,y,z-.04) for x,y,z in nk],(.2,.14,.11,.08),LL,b,10)
        for i in range(12):
            q=i/11;P=[V(p) for p in tail[::-1][1:]+nk];k=q*(len(P)-1);j=min(int(k),len(P)-2);p=P[j].lerp(P[j+1],k-j);r=(.1,.16,.24,.33,.27,.2,.16,.13)[min(7,int(k))];plate([(-.07,-.03),(0,.15+.04*math.sin(q*3)),(.08,-.03)],.03,H,b,0,loc=(p.x,p.y,p.z+r*.86))
        h=emp(b,(hx,0,hz));h.rotation_euler=(0,.12+.1*L,0);ball(.17,B,h,sc=(1.15,.9,.85));o=.5 if L>0 else .12
        plate([(0,-.06),(.12,.1),(.34,.06),(.46,-.02),(.44,-.07),(.1,-.08)],.2,B,h,.03);j=emp(h,(.04,0,-.08));j.rotation_euler=(0,o,0);plate([(0,-.05),(.0,.03),(.38,.03),(.36,-.03)],.16,B,j,.02)
        for y in(-1,1):
            ball(.03,G,h,loc=(.14,y*.13,.05));tube([(-.05,y*.08,.1),(-.22,y*.16,.22),(-.42,y*.18,.24),(-.55,y*.14,.36)],(.05,.045,.03,.004),H,h,9);tube([(-.02,y*.13,-.02),(-.2,y*.22,.0),(-.3,y*.24,.08)],(.035,.025,.003),H,h,7);ball(.018,G,h,loc=(.42,y*.05,.05))
            for i in range(4):lathe([(.016,0),(.001,-.06)],mat('#fff6e0',0,.5),h,5,loc=(.18+.08*i,y*.085,-.08))
        if L>0:ball(.1,G,h,loc=(.5,0,-.12));ball(.06,G,h,loc=(.62,0,-.18))
        for y in(-1,1):
            f=.55+.35*w if act is None else (.95 if L<0 else .15);r=emp(b,(.12,y*.24,.26));A=V((-.1,y*.55*math.cos(f*.6),.75*math.sin(.5+f*.6)));T=[V((.35,y*1.35,.95+f*.5)),V((-.25,y*1.6,.62+f*.45)),V((-.75,y*1.42,.25+f*.35)),V((-.95,y*.9,-.02+f*.15))];tube([(0,0,0),A],(.07,.045),B,r,8);[tube([A,(A+q)*.5+V((0,0,.09)),q],(.04,.028,.006),B,r,7) for q in T];lathe([(.03,0),(.001,.16)],H,r,6,loc=A);v=[V((0,0,0)),A]+T+[V((-.6,y*.1,0))];m=[]
            for p,q in((T[0],T[1]),(T[1],T[2]),(T[2],T[3]),(T[3],v[6])):m.append((p+q)*.5+(A-(p+q)*.5)*.16)
            v+=m;F=[(1,2,7),(1,7,3),(1,3,8),(1,8,4),(1,4,9),(1,9,5),(1,5,10),(0,1,10),(0,10,6)];o_=obj(v,F,W,r,smooth=False);o_.modifiers.new('s','SOLIDIFY').thickness=.02
            for q,x in((.32,1),(-.4,-1)):
                l=emp(b,(q,y*.27,-.12));ball(.17 if x<0 else .13,B,l,sc=(1.1,.8,1.2));tube([(0,0,-.05),(-.08*x,y*.05,-.35),(.04,y*.05,-.68)],(.12,.08,.07),B,l,9);ball(.1,B,l,loc=(.09,y*.05,-.74),sc=(1.4,1,.6));[lathe([(.026,0),(.001,.12)],H,l,5,loc=(.19,y*.05+.05*c,-.76),rot=(0,pi/2,0)) for c in(-1,0,1)]
job,O=sys.argv[1:3];K,z=job[0],int(job[1]);s=reset(10,1);lights();T_=len(sys.argv)>3
SK={0:('#cbb994','#5d4a34','#6d6a68','#5c1a1a','#7dff9a'),1:('#4a3a34','#2a1a16','#5a4038','#8c2a10','#ff9a2a'),2:('#d8c08a','#8a5a1c','#d8a83c','#1f7a78','#6ff0e0'),4:('#9aa87a','#3a4a28','#5a6a4a','#3c4a1c','#b8ff5a'),5:('#8a7fa6','#3a2c54','#4a4066','#4a1a6a','#e07aff')}
GO={1:('#4a3230','#2a1a1a','#ff7a1a'),2:('#c89a58','#8a6434','#4af0e0'),3:('#8fc0e8','#4a78b0','#dffaff'),5:('#4a3e66','#2a2142','#d06aff')}
WR={0:('#3a4258','#8a93a8','#8fd0ff'),3:('#a9d0ec','#e8f6ff','#ffffff'),4:('#3f5a34','#b8a04a','#b8ff5a'),5:('#3a1f5a','#c08aff','#ff7af0')}
BK={0:kn.T[9],2:dict(st=('#e0aa3a',.6,.28),tr=('#1f8f9a',.3,.4),cl='#f0e2c0',gl='#5ff0ff',cape=1,un='#5a3a18'),5:dict(st=('#3a3050',.6,.26),tr=('#b87aff',.5,.3),cl='#3a1264',gl='#f07aff',cape=1,un='#120c20')}
def frames(r,rz,acts,w,h,ppu,cz,ni):
    r.root.rotation_euler[2]=math.radians(rz);cam((0,0,cz),w,h,ppu,2);i=0
    if T_:r.pose(.1);shoot(f'{O}/t{job}0.png');r.pose(.5,acts[-2]);shoot(f'{O}/t{job}1.png');return
    for t in range(ni):r.pose(t/ni);shoot(f'{O}/{job}_{i:02d}.png');i+=1
    for a in acts:r.pose(a*.9,a);shoot(f'{O}/{job}_{i:02d}.png');i+=1
if K=='s':frames(bones(*SK[z]),252,(.15,.38,.5,.8),200,200,72,1,6)
if K=='g':frames(Golem(*GO[z]),264,(.15,.38,.55,.8),200,200,72,.9,6)
if K=='w':frames(Wraith(*WR[z]),262,(.15,.38,.55,.8),200,200,72,1,6)
if K=='b':kn.T[9]=BK[z];r=Rig(9);frames(r,250,(.12,.36,.5,.58,.75,.92),330,330,122,1.12,4)
if K=='G':frames(Golem(*GO[z],1),264,(.12,.36,.5,.58,.75,.92),330,330,126,1.0,4)
if K=='W':frames(Wraith(*WR[z],1),262,(.12,.36,.5,.58,.75,.92),330,330,106,1.12,4)
if K=='d':frames(Dragon(*[('#2c2a38','#8a3a30','#7a1a24','#ff5a1a','#d8b06a'),('#5a9ad0','#d8f0ff','#2c5aa8','#c8ffff','#f0f8ff')][z],1),236,(.15,.4,.55,.7,.85,.95),460,430,118,1.3,4)
if K=='p':
    cam((0,0,0),64,64,44,2)
    if z==3:
        d=Dragon('#e0a030','#fff0c0','#d8502a','#ff7a1a','#fff0d0',.36);d.root.location=(-.02,0,-.36);d.root.rotation_euler[2]=math.radians(-20)
        for i in range(4):d.pose(i/4);shoot(f'{O}/{job}_{i:02d}.png')
    else:
        c=[('#ff8a1e','#ffe08a','#d8361a'),('#7fd8ff','#f0ffff','#2f74dc'),('#ffe04a','#ffffff','#8a5cff')][z]
        for i in range(4):
            r=emp();r.rotation_euler[2]=math.radians(-35);w=math.sin(i*pi/2);ball(.3,mat(c[0],0,.4,.9),r,sc=(1,1,1.08));ball(.22,mat(c[1],0,.4,.8),r,loc=(.09,0,-.04));DK=mat('#14101c',0,.6)
            for y in(-1,1):
                ball(.05,DK,r,loc=(.28,y*.1,.05),sc=(.6,1,1.5));ball(.016,mat('#ffffff',0,.5,3),r,loc=(.32,y*.09,.09));e=emp(r,(-.1,y*.2,.08));e.rotation_euler=(-y*(.7+.35*w),0,-y*.3);plate([(0,0),(.12,.3),(.0,.56),(-.16,.3)],.02,mat(c[1],0,.4,.7),e,.005);plate([(-.02,0),(-.1,.16),(-.26,.28),(-.2,.06)],.02,mat(c[0],0,.4,.7),e,.005)
            if z==0:
                for q,a in((.5,0),(.36,.5),(.34,-.5)):tube([(0,a*.3,.2),(-.03,a*.55,.2+q*.5),(-.12-.04*w,a*.5,.2+q)],(.13,.09,.004),mat(c[2],0,.5,2),r,8)
            if z==1:
                for a in(-.5,0,.5):lathe([(.07,0),(.09,.08),(.001,.34-.1*abs(a))],mat(c[2],.1,.2,.5),r,6,loc=(-.02,a*.36,.24),rot=(-a,-.2,0),smooth=False)
            if z==2:
                for y in(-1,1):plate([(0,0),(.1,.02),(.04,.16),(.16,.16),(-.06,.44),(-.01,.22),(-.1,.22)],.04,mat(c[2],0,.4,2),r,.0,loc=(0,y*.16,.24),rot=(-y*.35,0,0))
            shoot(f'{O}/{job}_{i:02d}.png')
            for o in list(r.children_recursive)+[r]:bpy.data.objects.remove(o)
