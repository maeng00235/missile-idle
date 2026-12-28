from kn import *
def aim(d,f=V((1,0,0))):
    z=-V(d).normalized();x=(f-z*f.dot(z));x=x if x.length>.05 else V((0,0,1))-z*z.z;x.normalize();return Matrix((x,z.cross(x),z)).transposed()
class Arm:
    def reach(s,y,T,pole):
        """어깨에서 T까지 팔을 뻗음 (골반 기준 좌표)"""
        I=s.tor.rotation_euler.to_matrix().transposed();T=I@V(T);S=V((0,y*.275,.44));a,b=.29,.33;d=T-S;L=min(d.length,a+b-.01);u=d.normalized();p=I@V(pole);p=(p-u*p.dot(u)).normalized();c=(a*a+L*L-b*b)/(2*a*L);E=S+u*a*c+p*a*math.sqrt(max(0,1-c*c));A=aim(E-S);s.sh[y].rotation_euler=A.to_euler();s.el[y].rotation_euler=(A.transposed()@aim(T-E)).to_euler();s.wr[y].rotation_euler=(0,0,0);return T
    def hold(s,o,T,up,f=(1,0,0)):
        I=s.tor.rotation_euler.to_matrix().transposed();o.location=T;z=(I@V(up)).normalized();x=I@V(f);x=(x-z*x.dot(z)).normalized();o.rotation_euler=Matrix((x,z.cross(x),z)).transposed().to_euler()
def mix(K,a):
    for (p,A),(q,B) in zip(K,K[1:]):
        if a<=q:u=(a-p)/(q-p);return [V(x)*(1-u)+V(y)*u for x,y in zip(A,B)]
    return [V(x) for x in K[-1][1]]
class Knight(Rig,Arm):
    def weapon(s):
        R,S,k=s.TR,s.ST,s.k;Rig.weapon(s)
        def kill(o):
            for c in list(o.children):kill(c)
            bpy.data.objects.remove(o)
        kill(s.gun);s.shot=emp();g=s.gun=emp(s.tor);g.scale=(1.15,1.15,1.06);z=1+.04*k;tube([(0,0,-.17),(0,0,.13)],(.022,.02),s.LE,g);ball(.038,R,g,loc=(0,0,-.19));ball(.022,s.GL,g,loc=(.03,0,-.19))
        plate([(-.2,.1),(-.17,.15),(0,.17),(.17,.15),(.2,.1),(.15,.12),(0,.125),(-.15,.12)],.05,R,g,.01);ball(.036,s.GL,g,loc=(0,-.02,.15))
        B=[(-.055,.16),(-.062,.5),(-.05,.95*z),(0,1.14*z),(.05,.95*z),(.062,.5),(.055,.16)]if k in(0,1,3) else [(-.06,.16),(-.085,.36),(-.055,.5),(-.075,.85*z),(-.02,1.18*z),(0,1.26*z),(.04,1.05*z),(.07,.8*z),(.055,.5),(.085,.36),(.06,.16)]
        plate(B,.022,mat('#ffb347',0,.4,1.3) if k==4 else mat('#e8eef8',.75,.2) if k!=2 else mat('#6b6f88',.7,.22),g,.008);plate([(-.014,.18),(-.012,.86),(0,.95),(.012,.86),(.014,.18)],.03,s.GL if k>1 else R,g,0)
    def pose(s,t,act=None):
        Rig.pose(s,t,act);w=math.sin(t*2*pi);E=lambda o,x=0,y=0,z=0:setattr(o,'rotation_euler',(x,y,z));I=[(.3,-.4,.0),(.55,.25,.8)];K=[(0,I),(.16,[(-.02,-.42,.72),(-.45,-.5,.8)]),(.3,[(-.05,-.36,.8),(-.6,-.5,.65)]),(.45,[(.5,-.2,.42),(.75,.65,.12)]),(.7,[(.42,.0,.04),(.7,.35,-.5)]),(1,I)]
        T,U=(I if act is None else mix(K,act));T=V(T)+V((0,0,.012*w))
        if act is not None:E(s.tor,0,.12 if act<.35 else .3,-.25 if act<.35 else .4)
        s.hold(s.gun,s.reach(-1,T,(-.6,-.8,-.4)),U)
        if act is not None:s.drape(t)
C={('m',0):('#7a6448','#8a6a44','#ffcf7a','#4a3a2a'),('m',4):('#fbf2dc','#ffb52e','#ff7a1a','#8c1420'),('a',0):('#8a7350','#7a5a3a','#ffcf7a','#4f4030'),('a',4):('#b3202a','#ffcb52','#ff8a1e','#f3ead6'),
('m',1):('#2b4f9e','#d9b25a','#7fd0ff','#1c2d5c'),('m',2):('#a01c26','#f0a63a','#ff7a2a','#26141c'),('m',3):('#efeaf8','#ffcb52','#c08cff','#5a34a8'),
('a',1):('#3f6b34','#a8733c','#b8ff7a','#4d3522'),('a',2):('#3a3350','#a9b2c8','#c86bff','#1d1a28'),('a',3):('#e9f1ee','#ffcb52','#6ff0e0','#1f7a80')}
class Cloth(Rig,Arm):
    """법사, 궁사"""
    def __init__(s,c,k):
        s.c,s.k=c,k;a,b,g,d=C[c,k];s.CL=mat(a,0,.8,0,.12,16);s.TR=mat(b,.6,.28);s.GL=mat(g,0,.5,3.2);s.D=mat(d,0,.75,0,.15,16);s.LE=mat('#5c3a22',0,.6,0,.25,24);SK=s.SK=mat('#eeb994',0,.55);HR=mat({0:'#6a4226',1:'#5a3520',2:'#1f1b2c',3:'#f2e3b0' if c=='a' else '#dfe4f6',4:'#ffcf6a' if c=='a' else '#fff0c8'}[k],.1,.42,0,.1,30);s.DK=mat('#120c12',0,.9);R,L=s.TR,s.CL
        s.root=emp();s.hip=emp(s.root,(0,0,.98));s.tor=emp(s.hip,(0,0,.1));s.neck=emp(s.tor,(0,0,.56));s.sh,s.el,s.wr,s.th,s.kn,s.an={}, {}, {}, {}, {}, {};s.wg=[];s.cape=s.robe=None;s.ex=[]
        f=1 if c=='m' else .94
        lathe([(.17,-.1),(.18,0),(.15,.12)],s.D,s.hip,sx=.8,sy=1.05);lathe([(.165,.05),(.18,.06),(.175,.13),(.16,.14)],s.LE,s.hip,sx=.84,sy=1.04);box((.03,.09,.08),R,s.hip,loc=(.15,0,.095));ball(.02,s.GL,s.hip,loc=(.17,0,.095))
        lathe([(.145,.03),(.165,.2),(.2*f,.36),(.195,.46),(.14,.54),(.07,.58)],L if c=='m' else s.D,s.tor,26,sx=.76,sy=1.05);tube([(.115,0,.04),(.15,0,.25),(.155,0,.4),(.1,0,.53)],(.02,.022,.022,.018),R,s.tor,8);lathe([(.055,-.06),(.055,.08)],SK,s.neck)
        if c=='a':
            for y in(-1,1):plate([(-.0,.05),(.125,.08),(.17,.3),(.14,.44),(.02,.46)],.05,s.LE if k<3 else L,s.tor,loc=(0,y*.075,0),rot=(0,0,-y*.25));tube([(.12,y*.13,.1),(.17,y*.11,.3),(.12,y*.14,.48)],(.01,.01),R,s.tor,6)
            tube([(.02,-.22,.46),(.17,-.06,.32),(.15,.12,.14),(.05,.2,.08)],(.018,.018),s.LE,s.tor,8);q=emp(s.tor,(-.2,-.05,.3));q.rotation_euler=(-.45,-.15,0);lathe([(.055,-.3),(.07,-.26),(.08,.16),(.09,.18),(.08,.2)],s.LE,q);lathe([(.082,.1),(.094,.12),(.088,.16)],R,q)
            for i in range(6):e=emp(q,(.035*math.cos(i*1.05),.035*math.sin(i*1.05),.2));e.rotation_euler=(.06*math.sin(i),.05*math.cos(i*2),0);tube([(0,0,-.1),(0,0,.2)],(.006,.006),mat('#c9a56a',0,.6),e,5);[plate([(0,.06),(.03,.09),(.03,.18),(0,.21)],.006,L if i%2 else R,e,0,rot=(0,0,z)) for z in(0,2.1,4.2)]
        for y in(-1,1):
            a=s.sh[y]=emp(s.tor,(0,y*.25,.44));ball(.075,L if c=='m' else s.D,a);lathe([(.052,-.29),(.062,-.15),(.066,0)],L if c=='m' else (s.D if k<3 else SK),a);z=.11+.015*k
            if c=='a' or k>1:
                for j in range(2):e=emp(a,(0,y*.01,.03-.055*j));e.rotation_euler=(y*(.4+.2*j),0,0);ball(z-.012*j,s.LE if c=='a' and k<3 else (s.D if c=='m' else L),e,lo=0,sc=(1,1.02,.72));lathe([(z*.985-.012*j,-.01),(z*1.06-.012*j,.004),(z*.985-.012*j,.018)],R,e)
            e=s.el[y]=emp(a,(0,0,-.29));ball(.052,L if c=='m' else s.D,e)
            if c=='m':lathe([(.125,-.27),(.115,-.25),(.085,-.14),(.055,0)],L,e,sx=1.15);lathe([(.12,-.275),(.136,-.265),(.126,-.245)],R,e,sx=1.15)
            else:lathe([(.04,-.27),(.05,-.12),(.05,0)],SK if k>2 else s.D,e);lathe([(.048,-.255),(.054,-.24),(.064,-.09),(.058,-.07)],s.LE if k<3 else L,e);[lathe([(.056+.004*j,-.2+.05*j),(.064+.004*j,-.19+.05*j),(.057+.004*j,-.18+.05*j)],R,e) for j in range(3)]
            w=s.wr[y]=emp(e,(0,0,-.27));box((.06,.055,.09),SK if c=='m' else s.LE,w,.018,loc=(.0,0,-.05))
            t=s.th[y]=emp(s.hip,(0,y*.09,-.04));lathe([(.062,-.42),(.08,-.2),(.095,0)],s.D,t);n=s.kn[y]=emp(t,(0,0,-.43));ball(.064,s.D,n);lathe([(.05,-.42),(.055,-.32),(.07,-.16),(.066,0)],s.LE if c=='a' else s.D,n)
            if c=='a':lathe([(.075,-.06),(.09,-.03),(.082,-.01)],R,n);[lathe([(.062+.003*j,-.32+.09*j),(.07+.003*j,-.31+.09*j),(.063+.003*j,-.295+.09*j)],R,n) for j in range(3)];plate([(.05,-.1),(.09,-.02),(.07,.06),(.04,.02)],.07,R,n)
            u=s.an[y]=emp(n,(0,0,-.43));box((.23,.085,.075),s.LE,u,.03,.86,loc=(.05,0,-.045));box((.24,.09,.02),s.DK,u,.006,loc=(.05,0,-.08))
        # 머리
        H=s.head=emp(s.neck,(0,0,.06));H.scale=(1.16,)*3;ball(.105,SK,H,loc=(.01,0,.1),sc=(.98,.88,1.18),n=12,);ball(.02,SK,H,loc=(.115,0,.085),sc=(1,.8,1))
        for y in(-1,1):box((.012,.034,.02),s.DK if k!=2 or c=='m' else s.GL,H,.004,loc=(.102,y*.042,.112));box((.012,.044,.009),HR,H,.002,loc=(.106,y*.043,.142))
        box((.01,.034,.008),mat('#a0503e',0,.7),H,.002,loc=(.104,0,.035))
        hood=k==1 or (k==2 and c=='a')
        if hood:
            lathe([(.165,-.12),(.15,-.02),(.142,.08),(.142,.16),(.115,.235),(.05,.275),(.001,.285)],L,H,22,.62,2*pi-.62,sx=1.08,sy=.98,loc=(-.012,0,0),ang=80);tube([(.095,-.09,-.08),(.135,-.1,.06),(.13,-.085,.17),(.1,0,.25),(.13,.085,.17),(.135,.1,.06),(.095,.09,-.08)],(.013,.016,.013),R,H,8);ball(.108,HR,H,loc=(.008,0,.12),lo=.25,sc=(1,.92,1.1))
            if c=='a' and k==2:lathe([(.112,-.03),(.118,.03),(.108,.068)],s.D,H,16,-1.4,1.4,sy=.92)
            lathe([(.24,.38),(.25,.4),(.17,.53),(.12,.6),(.11,.6)],L,s.tor,24,sx=.86,sy=1.12)
        else:
            ball(.118,HR,H,loc=(-.012,0,.115),lo=.1,sc=(1.02,.96,1.14));ball(.114,HR,H,loc=(-.035,0,.08),sc=(.9,.98,1.15))
            for i in range(7):y=(i-3)*.03;tube([(.03,y*.7,.24),(.1,y*1.1,.21),(.122-abs(y)*.3,y*1.25,.15)],(.022,.022,.003),HR,H,7)
            z=.52 if k>2 else .12 if k==0 and c=='a' else .3
            for i in range(7):a=(i-3)*.045;tube([(-.06,a*1.0,.17),(-.125+abs(a)*.25,a*1.25,.05),(-.15+abs(a)*.3,a*1.45,-.1),(-.17+.025*(i%2),a*1.5,-z*.62),(-.13+.03*(i%2),a*1.35,-z-.05*(i%2))],(.05,.055,.055,.045,.006),HR,H,8)
            for y in(-1,1):tube([(.03,y*.095,.17),(.055,y*.118,.05),(.05,y*.12,-.08),(.06,y*.1,-.2)],(.028,.03,.024,.004),HR,H,8)
            if c=='m' and k==2:
                e=emp(H,(-.01,0,.17));e.rotation_euler=(0,-.12,0);lathe([(.12,.0),(.3,-.02),(.31,.0),(.13,.035)],s.D,e,28,ang=60);lathe([(.298,-.025),(.318,-.01),(.305,.006)],R,e,28);tube([(0,0,.0),(-.02,0,.16),(-.08,0,.32),(-.2,0,.42),(-.3,0,.38)],(.128,.1,.06,.03,.003),s.D,e,16);lathe([(.13,.025),(.14,.045),(.127,.085)],R,e,24);ball(.03,s.GL,e,loc=(.13,0,.055))
            elif k:
                tube([(.0,-.115,.17),(.08,-.09,.18),(.12,0,.19),(.08,.09,.18),(.0,.115,.17)],(.01,.012,.01),R,H,8);ball(.022,s.GL,H,loc=(.125,0,.195))
                if c=='a':[plate([(0,.07),(-.03,.12),(-.17,.2),(-.06,.08)],.014,SK,H,loc=(.0,y*.1,0),rot=(0,0,-y*.5)) for y in(-1,1)]
                else:
                    e=emp(s.neck,(-.2,0,.2));e.rotation_euler=(0,pi/2-.15,0);ci=lambda q:[(q*math.cos(i*pi/18),q*math.sin(i*pi/18),0) for i in range(37)];tube(ci(.3),(.013,.013),s.GL,e,6);tube(ci(.235),(.009,.009),R,e,6);[plate([(-.018,.3),(0,.42 if i%2 else .37),(.018,.3)],.012,R,e,0,rot=(pi/2,0,0)) and None for i in range(0)]
                    for i in range(10):q=emp(e);q.rotation_euler=(0,0,i*pi/5);plate([(.31,-.012),(.4 if i%2 else .36,0),(.31,.012)],.014,R,q,0,rot=(pi/2,0,0))
        if c=='m':
            lathe([(.255,.36),(.27,.375),(.18,.52),(.13,.58),(.12,.58)],s.D,s.tor,24,sx=.84,sy=1.13);lathe([(.258,.352),(.28,.366),(.262,.39)],R,s.tor,24,sx=.84,sy=1.13);ball(.035,s.GL,s.tor,loc=(.17,0,.47),sc=(.6,1,1.2))
            g=s.gun=emp(s.tor);tube([(0,0,-1.0),(.012,0,-.4),(-.008,0,.2),(0,0,.62)],(.018,.022,.02),mat({0:'#8a5c36',1:'#7a4d2a',2:'#2a1c20',3:'#f4efe2',4:'#ffd678'}[k],.2,.5),g);[lathe([(.024,z),(.036,z+.015),(.024,z+.03)],R,g,loc=(0,0,0)) for z in(-.95,-.1,.12,.56)]
            for i in range(3+k):a=i*2*pi/(3+k);z=.8+.12*k;tube([(0,0,.6),(.11*z*math.cos(a),.11*z*math.sin(a),.7),(.13*z*math.cos(a),.13*z*math.sin(a),.84),(.05*math.cos(a),.05*math.sin(a),.95+.03*k)],(.022,.02,.016,.003),R,g,8)
            lathe([(.001,-.11),(.062+.006*k,0),(.001,.13)],s.GL,g,6,loc=(0,0,.79),smooth=False)
            s.orb=emp(s.tor);ball(.055,s.GL,s.orb,n=6)
            if k>2:s.flo=[emp(s.tor) for _ in range(4)];[lathe([(.001,-.07),(.035,0),(.001,.07)],s.GL,o,6,smooth=False) for o in s.flo]
        else:
            g=s.gun=emp(s.tor);z=.78+.05*k;P=[(-.2,0,z),(-.12,0,z*.93),(.03,0,z*.62),(.085,0,z*.3),(.03,0,.09),(.03,0,-.09),(.085,0,-z*.3),(.03,0,-z*.62),(-.12,0,-z*.93),(-.2,0,-z)];tube(P,(.006,.014,.02,.024,.024,.024,.024,.02,.014,.006),mat({0:'#8a6038',1:'#8a552c',2:'#3a3548',3:'#f6f0e0',4:'#ffcf5a'}[k],.35,.4),g,10);s.z=z;tube([(.03,0,-.08),(.03,0,.08)],(.028,.028),s.LE,g)
            for q in(-1,1):tube([(-.19,0,q*z*.99),(-.12,0,q*z*.93)],(.012,.018),R,g);lathe([(.024,0),(.034,.015),(.024,.03)],R,g,loc=(.045,0,q*.13-.015));k>1 and plate([(.06,q*.2),(.17,q*.3),(.13,q*.42),(.2,q*.56),(.07,q*.46),(.06,q*.3)][::q],.016,R,g,.004)
            if k>1:ball(.024,s.GL,g,loc=(.06,0,.13));ball(.024,s.GL,g,loc=(.06,0,-.13))
            if k>2:
                for y in(-1,1):
                    w=emp(s.tor,(-.16,y*.06,.4));s.wg.append((w,y))
                    for j in range(6):a=.75+j*.22;Lh=.72-.05*abs(j-1.5)*1.4;e=emp(w);e.rotation_euler=(-y*a,0,0);plate([(0,.04),(.04,.15),(.05,Lh*.7),(0,Lh),(-.04,Lh*.7),(-.035,.14)],.012,mat('#bff5ee',.1,.4,.35) if k==3 else mat(('#ff5a14','#ffa02a')[j%2],0,.5,1.6),e,.004,rot=(0,0,pi/2),loc=(-.012*j,0,0))
    def drape(s,t,pull=0):
        for o in s.ex:bpy.data.objects.remove(o)
        s.ex=[];w=lambda q:math.sin(t*2*pi-q);SB=lambda o,h=.014:setattr(o.modifiers.new('s','SOLIDIFY'),'thickness',h)
        def skirt(L,r0,r1,gap,m,M=11,N=46,par=None,z0=.1,trim=1):
            v=[]
            for j in range(M+1):
                u=j/M
                for i in range(N+1):a=gap*(1-.0*u)+(2*pi-2*gap)*i/N;f=(.035*math.sin(a*9+1)+.018*math.sin(a*17))*u**.8;r=r0+(r1-r0)*u**.85+f;v.append((r*.88*math.cos(a)-.08*u*u-.03*u*w(u*3),r*1.02*math.sin(a)+.02*u*w(u*3+1),z0-L*u))
            n=N+1;q=obj(v,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(M) for i in range(N)],m,s.hip,ang=80);SB(q);s.ex.append(q)
            if trim:
                for i in(0,N):s.ex.append(tube([v[j*n+i] for j in range(M+1)],(.014,.018),s.TR,s.hip,6))
                s.ex.append(tube([V(v[M*n+i])+V((0,0,.012)) for i in range(n)],(.015,.015),s.TR,s.hip,6))
        if s.c=='m':skirt(1.0,.17,.36,.0,s.D,trim=0);skirt(1.04,.18,.42,.42,s.CL)
        else:
            skirt(.34,.17,.25,.5,s.CL,5,30);g=s.gun;nx=-.19-.42*pull;s.ex+=[tube([(-.2,0,q*s.z),(nx,0,0)],(.006,.006),mat('#f4ead0',0,.5,.6),g,5) for q in(-1,1)]
            if pull>.1:
                s.ex.append(tube([(nx,0,0),(nx+.8,0,0)],(.01,.01),mat('#d8b478',0,.5),g,6));s.ex.append(plate([(nx+.78,-.03),(nx+.92,0),(nx+.78,.03)],.02,s.GL if s.k>1 else s.TR,g,0))
        N,M=18,12;L_={'m':0,'a':.95 if s.k else 0}[s.c]
        if L_:
            v=[]
            for j in range(M+1):
                u=j/M
                for i in range(N+1):a=(i/N-.5)*2;wd=.19+.16*u;fo=.045*u*math.sin(i*1.3+t*2*pi-u*3);v.append((-.14-.07*(1-a*a)*(1-u)-.36*u**1.3-fo,a*wd+.05*u*w(u*3),.5-L_*u-(.06*(i%3==0) if j==M else 0)))
            n=N+1;q=obj(v,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(M) for i in range(N)],s.CL,s.tor,ang=80);SB(q);s.ex.append(q)
    def pose(s,t,act=None):
        w=math.sin(t*2*pi);E=lambda o,x=0,y=0,z=0:setattr(o,'rotation_euler',(x,y,z));a=act;s.hip.location=(0,0,.955+.008*w);E(s.hip,0,.02,-.1);arch=s.c=='a'
        E(s.th[-1],.1,.2,-.1);E(s.kn[-1],0,.16);E(s.an[-1],0,-.36);E(s.th[1],-.12,-.36,.1);E(s.kn[1],0,.32);E(s.an[1],0,0);pull=0
        if arch:
            rd=0 if a is None else (1 if .1<a<.75 else .55);E(s.tor,0,.03+.01*w-.06*rd,-.35-.35*rd);E(s.neck,0,-.03,.3+.35*rd);I=[(.42,.16,.1),(.12,-.32,.02),(.25,-.15,1)];A=[(.62,.1,.47),(.06,-.16,.47),(0,-.05,1)];Q=I if a is None else A;pull=0 if a is None or a>.36 else (.55 if a<.15 else 1)
            if a is not None and a>.36:Q=[(.62,.1,.46),(-.1,-.3,.5),(.12,-.05,1)] if a<.8 else [(.5,.14,.3),(.1,-.3,.2),(.2,-.1,1)]
            T=s.reach(1,V(Q[0])+V((0,0,.01*w)),(0,.5,-1));s.hold(s.gun,T,Q[2]);s.reach(-1,Q[1],(-.7,-1,.1))
        else:
            I=[(.3,-.42,.06),(.12,.02,1),(.36,.26,.12)];K=[(0,I),(.2,[(.2,-.36,.5),(-.3,-.1,1),(.2,.3,.3)]),(.42,[(.5,-.24,.36),(.62,.0,.8),(.56,.12,.44)]),(.7,[(.48,-.26,.32),(.5,0,.85),(.55,.14,.42)]),(1,I)];Q=[V(x) for x in I] if a is None else mix(K,a);E(s.tor,0,.05+.012*w+(0 if a is None else .1 if a>.3 else -.08),.12);E(s.neck,0,-.03,-.1);T=s.reach(-1,Q[0]+V((0,0,.012*w)),(-.6,-.8,-.5));s.hold(s.gun,T,Q[1]);T=s.reach(1,Q[2]+V((0,0,.015*w)),(-.3,.8,-.6));s.orb.location=T+V((.05,0,.13+.02*w));s.orb.scale=((.8+.15*w if a is None else 1.7),)*3
            if s.k>2:
                for i,o in enumerate(s.flo):b=i*pi/2+t*pi/2;o.location=(.42*math.cos(b),.5*math.sin(b),.62+.05*math.sin(t*2*pi+i))
        for o,y in s.wg:E(o,0,0,(-.62-.12*w) if y<0 else (.02+.12*w))
        s.drape(t,pull)
def make(n):return Knight(int(n[1])) if n[0]=='k' else Cloth(n[0],int(n[1]))
