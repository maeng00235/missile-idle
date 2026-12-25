from PIL import Image,ImageDraw,ImageFilter,ImageChops
import os
R=os.path.dirname(os.path.abspath(__file__));I=R+'/../missile/img/';A=R+'/android/app/src/main/res/'
N=1024
def rad(n,c0,c1,cx=.5,cy=.5,r=.7):
    im=Image.new('RGB',(128,128));p=im.load()
    for y in range(128):
        for x in range(128):
            d=min(1,(((x/128-cx)**2+(y/128-cy)**2)**.5)/r);p[x,y]=tuple(int(a+(b-a)*d) for a,b in zip(c0,c1))
    return im.resize((n,n),3)
bg=rad(N,(214,84,30),(20,14,18),.36,.66,.72)
def fg(scale):
    f=Image.new('RGBA',(N,N));m=Image.open(I+'m17.webp').convert('RGBA');m=m.crop(m.getbbox())
    w=int(N*scale);m=m.resize((w,int(m.height*w/m.width)),1).rotate(45,expand=True,resample=3)
    gl=Image.new('RGBA',(N,N));gl.paste((255,190,90,255),((N-m.width)//2,(N-m.height)//2),m.split()[3]);gl=gl.filter(ImageFilter.GaussianBlur(22))
    f.alpha_composite(gl);f.alpha_composite(m,((N-m.width)//2,(N-m.height)//2));return f
f=fg(.70);full=bg.convert('RGBA');full.alpha_composite(fg(1.02))
for d,k in dict(mdpi=1,hdpi=1.5,xhdpi=2,xxhdpi=3,xxxhdpi=4).items():
    D=A+f'mipmap-{d}/';n=int(48*k);a=int(108*k)
    sq=full.resize((n*4,n*4),1)
    for nm,rr in(('ic_launcher',.2),('ic_launcher_round',.5)):
        mk=Image.new('L',(n*4,n*4));ImageDraw.Draw(mk).rounded_rectangle((0,0,n*4-1,n*4-1),rr*n*4,fill=255);o=sq.copy();o.putalpha(mk);o.resize((n,n),1).save(D+nm+'.png')
    f.resize((a,a),1).save(D+'ic_launcher_foreground.png');bg.resize((a,a),1).save(D+'ic_launcher_background.png')
x='<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n  <background android:drawable="@mipmap/ic_launcher_background"/>\n  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n'
for n in('ic_launcher','ic_launcher_round'):open(A+f'mipmap-anydpi-v26/{n}.xml','w').write(x)
os.makedirs(R+'/icons',exist_ok=True)
for n in(180,192,512):full.convert('RGB').resize((n,n),1).save(R+f'/icons/icon-{n}.png')
X=R+'/ios/App/App/Assets.xcassets/'
if os.path.isdir(X):
    full.convert('RGB').save(X+'AppIcon.appiconset/AppIcon-512@2x.png')
    sp=Image.new('RGB',(2732,2732),(7,9,11));z=fg(.7);sp.paste(z,(854,854),z)
    for q in('','-1','-2'):sp.save(X+f'Splash.imageset/splash-2732x2732{q}.png')
