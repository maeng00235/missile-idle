"""앱 아이콘과 시작 화면 만들기. 원본은 art/ 폴더의 그림 3장."""
from PIL import Image,ImageDraw
import os
R=os.path.dirname(os.path.abspath(__file__));A=R+'/android/app/src/main/res/';N=1024
full=Image.open(R+'/art/icon-full.png').convert('RGBA');knight=Image.open(R+'/art/icon-knight.png').convert('RGBA');bg=Image.open(R+'/art/icon-back.png').convert('RGB')
def fg(k):
    """기사를 k배로, 원형으로 잘려도 뿔이 남는 자리에"""
    f=Image.new('RGBA',(N,N));n=int(N*k);f.alpha_composite(knight.resize((n,n),1),((N-n)//2+20,890-n));return f
for d,k in dict(mdpi=1,hdpi=1.5,xhdpi=2,xxhdpi=3,xxxhdpi=4).items():
    D=A+f'mipmap-{d}/';n=int(48*k);a=int(108*k);sq=full.resize((n*4,n*4),1)
    for nm,rr in(('ic_launcher',.2),('ic_launcher_round',.5)):
        mk=Image.new('L',(n*4,n*4));ImageDraw.Draw(mk).rounded_rectangle((0,0,n*4-1,n*4-1),rr*n*4,fill=255);o=sq.copy();o.putalpha(mk);o.resize((n,n),1).save(D+nm+'.png')
    fg(.66).resize((a,a),1).save(D+'ic_launcher_foreground.png');bg.resize((a,a),1).save(D+'ic_launcher_background.png')
x='<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n  <background android:drawable="@mipmap/ic_launcher_background"/>\n  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n'
for n in('ic_launcher','ic_launcher_round'):open(A+f'mipmap-anydpi-v26/{n}.xml','w').write(x)
os.makedirs(R+'/icons',exist_ok=True)
for n in(180,192,512):full.convert('RGB').resize((n,n),1).save(R+f'/icons/icon-{n}.png')
X=R+'/ios/App/App/Assets.xcassets/'
if os.path.isdir(X):
    full.convert('RGB').save(X+'AppIcon.appiconset/AppIcon-512@2x.png')
    # 시작 화면: 둥근 아이콘을 가운데에
    m=Image.new('L',(N*2,N*2));ImageDraw.Draw(m).rounded_rectangle((0,0,N*2-1,N*2-1),440,fill=255);z=full.copy();z.putalpha(m.resize((N,N),1));z=z.resize((760,760),1);sp=Image.new('RGB',(2732,2732),(7,9,11));sp.paste(z,(986,986),z)
    for q in('','-1','-2'):sp.save(X+f'Splash.imageset/splash-2732x2732{q}.png')
