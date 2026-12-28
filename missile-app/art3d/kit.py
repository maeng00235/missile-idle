import bpy,math,sys,random
from mathutils import Vector as V,Matrix,Euler
pi=math.pi
def reset(sm=20,th=1):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=sm;c.use_denoising=False;c.max_bounces=4;c.use_adaptive_sampling=True;s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.render.threads_mode='FIXED';s.render.threads=th;s.render.image_settings.color_mode='RGBA'
    MT.clear();return s
MT={}
def hx(h):h=h.lstrip('#');return tuple((int(h[i:i+2],16)/255)**2.2 for i in(0,2,4))+(1,)
def mat(col,me=0,ro=.5,em=0,bump=0,sc=12):
    k=(col,me,ro,em,bump,sc)
    if k in MT:return MT[k]
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree;b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=hx(col);b.inputs['Metallic'].default_value=me;b.inputs['Roughness'].default_value=ro
    if em:b.inputs['Emission Color'].default_value=hx(col);b.inputs['Emission Strength'].default_value=em
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=6;tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],t.inputs['Vector']);u=n.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.06;n.links.new(t.outputs['Fac'],u.inputs['Height']);n.links.new(u.outputs['Normal'],b.inputs['Normal'])
        r=n.nodes.new('ShaderNodeValToRGB');c=hx(col);r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=tuple(x*.35 for x in c[:3])+(1,);r.color_ramp.elements[1].color=tuple(min(1,x*1.35) for x in c[:3])+(1,);n.links.new(t.outputs['Fac'],r.inputs['Fac']);n.links.new(r.outputs['Color'],b.inputs['Base Color'])
    MT[k]=m;return m
def obj(v,f,m,par=None,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),smooth=True,bev=0,ang=38):
    me=bpy.data.meshes.new('o');me.from_pydata(v,[],f);me.materials.append(m);me.update()
    if smooth:
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(ang))
    o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o);o.parent=par;o.location=loc;o.rotation_euler=rot;o.scale=sc
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=2;q.limit_method='ANGLE'
    return o
def emp(par=None,loc=(0,0,0)):
    o=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(o);o.parent=par;o.location=loc;return o
def lathe(p,m,par=None,n=20,a0=0,a1=2*pi,sx=1,sy=1,**k):
    """p: [(반지름, z)]"""
    full=abs(a1-a0-2*pi)<1e-6;c=n if full else n+1;v=[(r*sx*math.cos(a0+(a1-a0)*i/n),r*sy*math.sin(a0+(a1-a0)*i/n),z) for r,z in p for i in range(c)];f=[]
    for j in range(len(p)-1):
        for i in range(n):q=(i+1)%c;f.append((j*c+i,j*c+q,(j+1)*c+q,(j+1)*c+i))
    if full:f+= [tuple(range(c))[::-1],tuple((len(p)-1)*c+i for i in range(c))]
    o=obj(v,f,m,par,**k)
    if not full:q=o.modifiers.new('s','SOLIDIFY');q.thickness=.018
    return o
def ball(r,m,par=None,loc=(0,0,0),sc=(1,1,1),lo=-pi/2,hi=pi/2,n=9,**k):return lathe([(max(1e-4,r*math.cos(lo+(hi-lo)*i/n)),r*math.sin(lo+(hi-lo)*i/n)) for i in range(n+1)],m,par,loc=loc,sc=sc,**k)
def box(s,m,par=None,bev=.012,tp=1,**k):
    x,y,z=[q/2 for q in s];v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*tp,-y*tp,z),(x*tp,-y*tp,z),(x*tp,y*tp,z),(-x*tp,y*tp,z)];return obj(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,par,bev=bev,**k)
def tube(pts,rs,m,par=None,n=10,**k):
    P=[V(p) for p in pts];v=[];f=[];up=V((0,.3,1)).normalized()
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();a=d.cross(up)
        if a.length<.1:a=d.cross(V((1,0,0)))
        a.normalize();b=d.cross(a);u=i/(len(P)-1)*(len(rs)-1);j=min(int(u),len(rs)-2);r=rs[j]+(rs[j+1]-rs[j])*(u-j);v+=[p+(a*math.cos(t)+b*math.sin(t))*r for t in [2*pi*q/n for q in range(n)]]
    for i in range(len(P)-1):
        for q in range(n):w=(q+1)%n;f.append((i*n+q,i*n+w,(i+1)*n+w,(i+1)*n+q))
    f+=[tuple(range(n))[::-1],tuple((len(P)-1)*n+q for q in range(n))];return obj(v,f,m,par,**k)
def plate(pts,th,m,par=None,bev=.01,**k):
    """XZ 평면 윤곽을 Y 방향으로 두껍게"""
    n=len(pts);v=[(x,-th/2,z) for x,z in pts]+[(x,th/2,z) for x,z in pts];return obj(v,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)][::1],m,par,bev=bev,**k)
def light(t,loc,e,c,size=1,to=(0,0,1)):
    d=bpy.data.lights.new('l',t);d.energy=e;d.color=hx(c)[:3]
    if t=='AREA':d.size=size
    elif t=='SUN':d.angle=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new('l',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
def world(a='#0a0d18',b='#7d8fb0',s=1):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree;bg=next(x for x in n.nodes if x.type=='BACKGROUND');bg.inputs['Strength'].default_value=s;t=n.nodes.new('ShaderNodeTexCoord');g=n.nodes.new('ShaderNodeSeparateXYZ');r=n.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.0;e[0].color=hx(a);e[1].position=1;e[1].color=hx(b);x=e.new(.55);x.color=hx('#1a2030');x=e.new(.7);x.color=hx('#c9d6ea');x=e.new(.78);x.color=hx('#26304a')
    m=n.nodes.new('ShaderNodeMapRange');m.inputs['From Min'].default_value=-1;n.links.new(t.outputs['Generated'],g.inputs[0]);n.links.new(g.outputs['Z'],m.inputs['Value']);n.links.new(m.outputs['Result'],r.inputs['Fac']);n.links.new(r.outputs['Color'],bg.inputs['Color'])
EL=math.radians(27)
def cam(c,w,h,ppu,ss=3):
    """c 를 화면 중앙에. ppu=1유닛당 최종 픽셀"""
    d=V((math.cos(EL)*.7071,-math.cos(EL)*.7071,math.sin(EL)));k=bpy.data.cameras.new('c');k.type='ORTHO';k.ortho_scale=max(w,h)/ppu;k.clip_end=200;o=bpy.data.objects.new('c',k);bpy.context.collection.objects.link(o);o.location=V(c)+d*50;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();s=bpy.context.scene;s.camera=o;s.render.resolution_x=w*ss;s.render.resolution_y=h*ss;return o
def shoot(p):bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
