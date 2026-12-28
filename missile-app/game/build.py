"""game/ 의 원본을 하나로 묶어 ../../missile/index.html 을 만든다. 필요: pip install fonttools brotli"""
import os,base64,io,json,re
from fontTools import subset,ttLib
D=os.path.dirname(os.path.abspath(__file__))+'/';rd=lambda n:open(D+n,encoding='utf-8').read()
js=''.join(f'\n/* ══ {n} ══ */\n'+rd(n+'.js') for n in('data','state','war','gacha','sound','ui','shop','panel','cloud','main')).replace('/*MF*/{}/*MF*/',rd('mf.json'))
css,body=rd('style.css'),rd('body.html')
f=ttLib.TTFont(D+'font/Galmuri11-Bold.ttf');o=subset.Options();o.flavor='woff2';o.layout_features=['kern'];s=subset.Subsetter(o);s.populate(unicodes={ord(c) for c in js+css+body}|set(range(32,127)));s.subset(f);b=io.BytesIO();f.flavor='woff2';f.save(b)
font='@font-face{font-family:GM;src:url(data:font/woff2;base64,'+base64.b64encode(b.getvalue()).decode()+') format("woff2");font-display:block}\n'
desc='횃불 기사단: 자동으로 싸우는 도트 그래픽 방치형 RPG 게임. 기사, 법사, 궁사 가운데 한 직업을 골라 견습부터 4차 전직까지 키웁니다. 무기 뽑기와 합성, 직업별 스킬 8종, 유물, 장비 세공, 마법 연구, 도감, 지역 6곳과 던전, 망자의 탑, 용 토벌, 일일 임무와 출석 보상이 있습니다. Claude 계정 연동으로 여러 기기에서 이어서 할 수 있습니다.'
html=f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>횃불 기사단</title><link rel="artifact-thumbnail" href="thumb.png">
<meta name="claude:search" content="{desc}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;600;700&display=swap">
<style>
{font}{css}</style></head><body>{body}<script>
{{
{js}}}
</script></body></html>
'''
open(D+'../../missile/index.html','w',encoding='utf-8').write(html);print(len(html)//1024,'KB, 글꼴',len(b.getvalue())//1024,'KB')
