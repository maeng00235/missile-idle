# 게임(../missile)을 인터넷 없이 도는 앱용 www 폴더로 묶는다
import re,os,shutil,glob,sys,json,hashlib,subprocess
PWA='--pwa' in sys.argv  # --pwa: 홈 화면에 설치하는 웹 버전을 site/ 에 만든다
R=os.path.dirname(os.path.abspath(__file__));G=os.path.join(R,'..','missile');W=R+('/site' if PWA else '/www')
shutil.rmtree(W,ignore_errors=True);os.makedirs(W+'/font');shutil.copytree(G+'/img',W+'/img')
s=open(G+'/index.html').read();used={ord(c) for c in s}|set(range(32,127))
def css(pkg,ws):
    out=''
    for w in ws:
        t=open(f'{R}/node_modules/@fontsource/{pkg}/{w}.css').read()
        for b in re.findall(r'@font-face \{.*?\}',t,re.S):
            rg=re.search(r'unicode-range: ([^;]+);',b)
            if rg:
                ok=False
                for r in rg[1].split(','):
                    a,_,z=r.strip()[2:].partition('-');z=z or a
                    if any(int(a,16)<=c<=int(z,16) for c in used): ok=True;break
                if not ok: continue
            f=re.search(r'files/([^)]+\.woff2)',b)[1];shutil.copy(f'{R}/node_modules/@fontsource/{pkg}/files/{f}',W+'/font/')
            out+=re.sub(r'src: [^;]+;',f'src:url(font/{f}) format("woff2");',b)
    return re.sub(r'\s+',' ',out)
fonts=css('black-han-sans',[400])+css('ibm-plex-sans-kr',[400,600,700])
def sub(a,b,rx=0):
    global s
    n=len(re.findall(a,s)) if rx else s.count(a);assert n==1,(n,a);s=re.sub(a,lambda m:b,s) if rx else s.replace(a,b)
sub(r'<link rel="preconnect"[^>]*><link rel="stylesheet"[^>]*>','<style>'+fonts+'</style>',1)
sub('const APP=!!window.Capacitor?.isNativePlatform?.()','const APP=true')
sub('<link rel="artifact-thumbnail" href="thumb.png">','');s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
sub('content="width=device-width,initial-scale=1"','content="width=device-width,initial-scale=1,viewport-fit=cover"')
IN=lambda d:f'var(--safe-area-inset-{d},env(safe-area-inset-{d},0px))'
sub('</head>',f'<style>body{{padding:{IN("top")} {IN("right")} {IN("bottom")} {IN("left")}!important;box-sizing:border-box}}#pick,#modal,#gacha,#load{{padding-top:calc({IN("top")} + var(--pt,0px));padding-bottom:calc({IN("bottom")} + var(--pt,0px))}}#modal{{--pt:16px}}#toast{{margin-top:{IN("top")}}}</style></head>')
sub('</script></body>','''</script><script>
// 뒤로 가기: 열린 창을 닫고, 닫을 것이 없으면 앱을 내린다
(()=>{const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(!A)return;A.addListener('backButton',()=>{const $=i=>document.getElementById(i);if(!$('modal').hidden){$('modal').hidden=true;return}if(!$('gacha').hidden){const o=$('gok')||$('gskip');o.click();return}A.minimizeApp()})})();
</script></body>''')
if PWA:
    subprocess.run(['npx','esbuild','google_login.js','--bundle','--minify','--format=iife','--target=safari16','--legal-comments=none','--log-level=warning','--outfile='+W+'/login.js'],cwd=R,check=True)
    sub('</title>','</title><script src="login.js"></script>')
    for n in(180,192,512): shutil.copy(f'{R}/icons/icon-{n}.png',W)
    json.dump({'name':'미사일 키우기','short_name':'미사일 키우기','lang':'ko','start_url':'./','scope':'./','display':'standalone','orientation':'portrait','background_color':'#07090b','theme_color':'#07090b','icons':[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png'} for n in(192,512)]},open(W+'/manifest.webmanifest','w'),ensure_ascii=False)
    sub('</head>','<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="미사일 키우기"><meta name="theme-color" content="#07090b"></head>')
    sub('</body></html>',open(R+'/pwa_install.html').read()+'</body></html>')
if PWA:
    ver=hashlib.sha256(s.encode()+b''.join(open(f,'rb').read() for f in sorted(glob.glob(W+'/**/*',recursive=True)) if os.path.isfile(f))).hexdigest()[:12]
    sub('<script src="login.js"></script>',f'<script>window.VER="{ver}"</script><script src="login.js"></script>')
open(W+'/index.html','w').write(s)
if PWA:
    json.dump({'v':ver},open(W+'/version.json','w'))
    fs=sorted(os.path.relpath(f,W) for f in glob.glob(W+'/**/*',recursive=True) if os.path.isfile(f))
    v=hashlib.sha256(b''.join(open(W+'/'+f,'rb').read() for f in fs)).hexdigest()[:12]
    open(W+'/sw.js','w').write(open(R+'/pwa_sw.js').read().replace('__V__',v).replace('__F__',json.dumps(['./']+[f for f in fs if f not in('index.html','version.json')])))
n=sum(os.path.getsize(f) for f in glob.glob(W+'/**/*',recursive=True) if os.path.isfile(f));print('www',len(os.listdir(W+'/font')),'fonts',n//1024,'KB')
