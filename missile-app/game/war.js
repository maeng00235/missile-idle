/* ───── 그림 ─────
   MF: 그림 이름 → [칸 너비, 높이, 칸 수, 발 위치 y]. art3d/pack.py 가 만든다 */
const TF='GM,sans-serif',MF=/*MF*/{}/*MF*/;
const IM={},img=n=>{let i=IM[n];if(!i){i=IM[n]=new Image();i.decoding='async';i.src='img/'+n+'.webp'}return i},ok=n=>{const i=img(n);return i.complete&&i.naturalWidth?i:null};
const ready=n=>new Promise(r=>{const i=img(n);if(i.complete)r();else{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})}});
const TC={},tint=(n,c)=>{const q=n+c;if(TC[q])return TC[q];const i=ok(n);if(!i)return null;const o=document.createElement('canvas');o.width=i.naturalWidth;o.height=i.naturalHeight;const g=o.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,o.width,o.height);return TC[q]=o};
const spr=(c,n,f,x,y,k=1,im=0)=>{const a=MF[n],i=im||ok(n);if(!a||!i)return;f=Math.max(0,Math.min(a[2]-1,f|0));c.drawImage(i,f*a[0],0,a[0],a[1],Math.round(x),Math.round(y),Math.round(a[0]*k),Math.round(a[1]*k))};
const I=k=>`<i class="p" data-i="${k}"></i>`,heroN=(t=S.tier,j=jobI())=>JOBS[j].c+t,heroI=(t,j=jobI())=>`<i class="p hr" style="background-image:url(img/q${heroN(t,j)}.webp)"></i>`;
const lum=c=>c,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},seg=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a))),ri=(a,b)=>a+R()*(b-a);

/* ───── 전투 ─────
   좌표는 배경 그림(480×760)의 픽셀이고, 화면에는 OX, OY 만큼 옮겨 그린다. 시간은 1초에 60번 도는 틱 단위 */
const cv=$('cv'),X=cv.getContext('2d');let W=300,H=400,OX=0,OY=0,VK=1;
const GATE=[268,325],HOME=[146,452],SLOTS=[[262,428],[322,452],[250,486],[376,424],[310,406],[366,478],[212,408],[314,494]];
let mobs=[],shots=[],parts=[],texts=[],vfx=[],jobs=[],mode='wave',killed=0,left=0,spawnT=.4,hp=60,hurt=0,shake=0,flash=0,flC='#fff',cds=[2,4,6,8,10,6,8,14],heat=0,drT=[0,0,0,0],depth=0,t=0,acc=0,wk=null,wkT=5,hole=null,dn=0,ult=null,ultC=8,he={x:146,y:452,act:0,len:27,cd:0,fn:null,run:0,e:null};
const foeAt=s=>Math.floor((s-1)/20)%6,zone=()=>mode==='dun'?dn:mode==='tw'?S.tw%6:mode==='raid'?RB[rbK].z:foeAt(S.stage);
const reset=()=>{bxC={};jobs=[];wk=null;mobs=[];shots=[];hole=null;killed=0;mode='wave';spawnT=.4;hp=maxHp();he.fn=null;he.e=null;he.act=0};
const born=(b,o)=>{const z=zone(),k=o.k||(b?ZN[z].bs[0]:ZN[z].mb[R()<.62?0:1]);return{k,n:z,x:GATE[0],y:GATE[1],tx:300,ty:466,at:-1,cd:40,hit:0,st:0,slow:0,s:R()*90|0,big:b,...o}};
function spawn(){const s=S.stage,m=mobHp(s),u=mobs.map(e=>e.sl),f=SLOTS.map((_,i)=>i).filter(i=>!u.includes(i)),i=f[0]??0,p=SLOTS[i];mobs.push(born(0,{hp:m,m,sl:i,tx:p[0]+ri(-6,6),ty:p[1]+ri(-3,3),sp:ri(1.9,2.6),g:1,...(R()<.3?{x:470,y:ri(400,430)}:{})}))}
function boss(){dc(2);mobs=[];mode='boss';left=BOSS_TIME;const m=mobHp(S.stage)*BOSS_HP;mobs.push(born(1,{hp:m,m,sp:2.6,g:12}));toast(ZN[zone()].bs[1]+' 등장!');quake(8)}
function dig(){const m=mobHp(S.max)*3*1.6**depth;mobs=[born(1,{hp:m,m,sp:4.2,g:0,rock:1,cd:1e9})]}
function advance(d){if(S.tix[d]<1||busy())return;S.tix[d]--;S.run++;dc(5);reset();mode='dun';dn=d;depth=0;left=30;dig();toast(ZN[d].dn+' 입장!')}
function reward(d,n){let t='';if(d===0){const g=40+n*15;S.gem+=g;t=`보석 ${g}개`}if(d===2){const g=mobGold(S.max)*goldX()*40*(1+n);S.gold+=g;t='골드 '+fmt(g)}if(d===3){const c=4+n*3;S.chip+=c;t=`룬 ${c}개`}if(d===4){const x=mobExp(S.max)*expX()*40*(1+n);S.exp+=x;t='경험치 '+fmt(x)}
 const k=Math.min(20,1+Math.floor(n/2));if(d===1)gainP(k);if(d===5)gainM(k);if(d===1)t=`장신구 ${k}개`;if(d===5)t=`무기 ${k}개`;save();render();say('던전 완료',`<p>${ZN[d].dn}<br>${ZN[d].bs[1]} ${n}번 처치</p><p><b>${t}</b> 획득!</p>`)}
function endDig(){const n=depth,d=dn;S.bd[d]=Math.max(S.bd[d],n);reset();reward(d,n)}

/* 연출 도구 */
const after=(d,f)=>jobs.push([t+d,f]),quake=v=>shake=Math.max(shake,v),flashy=(c,a)=>{flC=c;flash=Math.max(flash,a)};
const P=(x,y,vx,vy,l,c,g=0,z=2)=>{if(parts.length<460)parts.push({x,y,vx,vy,l,c,g,z})};
const burst=(x,y,n,v,cs)=>{if(parts.length>330)n=n>>1;for(let i=0;i<n;i++){const a=R()*6.28,q=ri(.6,v);P(x,y,Math.cos(a)*q,Math.sin(a)*q-.8,ri(12,36),cs[i%cs.length],.09)}};
const fx=(k,x,y,o)=>{if(vfx.length<90)vfx.push({k,x,y,t:0,n:k[0]==='x'?33:18,...o})};
const isBig=e=>e.big,mid=e=>[e.x,e.y-(e.raid?130:e.big?120:66)],ctr=e=>e.big?[e.x+ri(-26,26),e.y-ri(70,170)]:[e.x+ri(-8,8),e.y-ri(45,90)];
const live=()=>mobs.filter(e=>!e.dead),each=f=>live().forEach(f),dist=(e,x,y)=>Math.hypot(e.x-x,(e.y-y)*1.4);
const near=()=>{let b=null,q=1e9;for(const e of mobs)if(!e.dead){const d=dist(e,he.x,he.y);if(d<q){q=d;b=e}}return b},pick=()=>{const a=live();return a[R()*a.length|0]};
const wg=()=>Math.floor(S.eq/4),wc=()=>MS[S.eq].g,hand=()=>[he.x+(S.job===3?46:40),he.y-(S.job===2?88:80)];

/* 피해 */
function hurtMob(e,d,crit,quiet){if(e.dead)return;if(e.big)d*=BX('bs');e.hp-=d;if(!quiet){e.hit=5;if(texts.length<(crit?15:10))texts.push({x:e.x+(e.big?ri(-64,64):ri(-16,16)),y:e.y-(e.big?ri(90,180):ri(92,120)),s:fmt(Math.max(1,d)),t:0,c:crit})}if(e.hp<=0){if(e.raid)rdBreak(e);else die(e)}}
const roll=(e,m,q)=>{const c=R()*100<uv('cp');hurtMob(e,atk()*m*(c?critD():1)*ri(.9,1.1),c,q)};
/* 무기 공격: 등급마다 추가 효과 */
function blow(x,y,m,r,to){const g=wg(),c=wc();if(g===1)r*=1.4;if(g===5)r*=1.8;let hit=null;for(const e of live()){const q=e===to?0:dist(e,x,y);if(q<r+(e.big?46:0)){roll(e,m*(e===to||e.big||g===5?1:.6));if(g===2)e.slow=90;if(g===5&&!e.dead)hurtMob(e,atk()*m*.3,0,1);hit=hit||e}}
 if(g===5&&vfx.length<40)fx('ring',x,y,{r:70,n:14,c});
 if(g===3&&hit){let a=hit;for(const e of live().filter(e=>e!==hit).slice(0,2)){const p=mid(a),q=mid(e);fx('zap',p[0],p[1],{x2:q[0],y2:q[1],n:9,c,s:R()*99|0});roll(e,m*.4,1);a=e}}
 if(g===4)for(let i=0;i<2;i++)after(6+i*5,()=>{const e=pick();if(!e)return;const p=mid(e);fx('hit',p[0],p[1],{r:34,n:12,c});roll(e,m*.3,1)})}
function rdBreak(e){depth++;e.m=e.hp=rdHp(depth);flashy('#ffb060',.25);quake(9);for(let i=0;i<4;i++)fx('x0',e.x+ri(-90,90),e.y-ri(40,190),{t:-i*4});texts.push({x:e.x,y:e.y-210,s:depth+'단계 파괴',t:0,c:1})}
function die(e){e.dead=1;const b=e.big,cs=b?['#ff5a28','#4a4456','#ffcf6a']:['#cbb994','#8c7a5a','#e9c26a'];for(let i=0;i<(b?70:16);i++)P(e.x+ri(-1,1)*(b?50:20),e.y-ri(0,b?200:100),ri(-1.4,1.4),ri(-2.4,.4),ri(24,60),cs[i%3],.09,b?3:2);sfx(b?70:140,.18);if(b){for(let i=0;i<7;i++)fx('x0',e.x+ri(-60,60),e.y-ri(20,200),{t:-i*6});fx('x2',e.x,e.y-100);quake(14);flashy('#fff0d0',.5)}else fx('soul',e.x,e.y-50,{n:26});
 if(e.tw){twWin();return}
 if(e.rock){depth++;after(9,()=>{if(mode==='dun')dig()});return}
 S.kills++;dc(1);const g=mobGold(S.stage)*goldX()*e.g;S.gold+=g;S.exp+=mobExp(S.stage)*expX()*e.g;if(texts.length<16)texts.push({x:e.x,y:e.y-40,s:'+'+fmt(g),t:0,g:1});
 if(mode==='boss'){const first=S.stage>=S.max;if(first){S.gem+=15+(S.stage%5?0:35);S.chip+=2+Math.floor(S.stage/10);S.kit+=4;if(S.stage%5===0)S.rs+=5}S.stage++;S.max=Math.max(S.max,S.stage);if(first)for(const k in OP)if(OP[k]===S.stage)toast('새 콘텐츠: '+OPN[k]);if(foeAt(S.stage)!==foeAt(S.stage-1)){flashy('#000',1.4);toast(ZN[foeAt(S.stage)].n+'에 들어섰습니다')}mode='wave';killed=0;spawnT=.9;hp=maxHp();save()}else killed++}
function hitUs(d){hp-=d;hurt=8;burst(he.x,he.y-70,6,2.4,['#ffd98a','#ff5a3a'])}
function fall(){if(mode==='tw'){twEnd();return}if(mode==='raid'){hp=1;return}if(mode==='dun'){endDig();return}toast('쓰러졌습니다. 다시 일어나 싸웁니다');if(mode==='wave'&&S.stage>1&&S.farm)S.stage--;S.farm=1;quake(8);reset()}

/* 기본 공격 */
function proj(o){const e=o.e||pick();if(!e)return;const[x,y]=hand(),g=ctr(e);if(shots.length<70)shots.push({x,y,e,g,v:9,m:1,t:0,a:Math.atan2(g[1]-y,g[0]-x),hs:[],...o})}
function basic(k){const e=he.e&&!he.e.dead?he.e:near();if(!e)return;sfx(500,.04);if(S.job===1){const m=mid(e);fx('arc',he.x+22,he.y-66,{r:e.big?74:62,c:wc()});blow(e.x,e.y,k,54,e);burst(m[0]-10,m[1],8,3,['#ffffff',wc(),'#ffe08a']);if(e.big)quake(2)}else proj(S.job===2?{k:'orb',v:8.5,m:k,e}:{k:'arr',v:16,m:k,e})}

/* 스킬: 직업마다 8개, m = 적 하나에게 주는 총 배수 */
const area=(m,x,y,r)=>each(e=>{if(!r||dist(e,x,y)<r+(e.big?50:0))roll(e,m)});
const bolts=(m,c)=>{for(let k=0;k<10;k++)after(4+k*6,()=>{const e=pick();if(!e)return;const p=mid(e);fx('bolt',p[0],e.y-(e.big?50:8),{n:13,s:R()*99|0,c});burst(p[0],p[1],8,3.4,['#ffffff','#8fd8ff',c]);quake(4);flashy('#c8d8ff',.12);area(m/10,e.x,e.y,60)})};
const suck=(m,k,c)=>{hole={k,x:290,y:446,t:0,n:150,c};for(let i=0;i<8;i++)after(14+i*16,()=>{area(m/8);quake(3)})};
const ice=(m)=>{each(e=>{for(let i=0;i<(e.big?4:2);i++)fx('ice',e.x+ri(-1,1)*(e.big?60:22),e.y+ri(-8,14),{n:70,t:-i*4})});for(let i=0;i<4;i++)fx('ice',ri(210,380),ri(410,490),{n:70,t:-6-i*4});after(7,()=>{each(e=>{e.slow=200;e.st=80});area(m);burst(300,430,40,5,['#ffffff','#a8ecff','#4aa8ff']);quake(7);flashy('#a0e8ff',.25)})};
const rage=c=>{heat=360;flashy(c,.3);fx('ring',he.x,he.y-6,{r:110,n:26,c});fx('ring',he.x,he.y-6,{r:80,n:20,c:'#fff',t:-5});burst(he.x,he.y-60,40,5,['#fff',c]);quake(5)};
const FX=[
[m=>{for(let i=0;i<3;i++)after(i*7,()=>{fx('ring',he.x+10,he.y-34,{r:130,n:16,c:'#8fd0ff'});fx('arc',he.x,he.y-50,{r:96,c:'#8fd0ff',a:i*2});area(m/3,he.x+20,he.y,170);quake(4)})},
 m=>{const e=near();if(!e)return;const p=mid(e);fx('hit',p[0]-10,p[1],{r:86,n:22,c:'#fff3c4'});fx('ring',e.x,e.y-6,{r:110,n:18,c:'#ffd35a'});burst(p[0],p[1],34,6,['#fff','#ffd35a','#8fd0ff']);quake(11);const x=e.x,y=e.y;roll(e,m);for(const q of live())if(q!==e&&dist(q,x,y)<120){roll(q,m*.6);q.st=70}e.st=100},
 ()=>rage('#ffb040'),
 m=>{for(let i=0;i<2;i++)after(i*9,()=>proj({k:'wave',v:11,m:m/2,pierce:1,a:-.1+i*.14}))},
 m=>{for(let i=0;i<8;i++)after(i*6,()=>{const e=pick(),x=e?e.x+ri(-14,14):ri(230,370),y=e?e.y+4:450;fx('rock',x,y,{n:44});fx('ring',x,y,{r:44,n:14,c:'#ff9a3a'});burst(x,y-20,9,3.6,['#ffb347','#6a5040','#d8501a']);quake(5);area(m/8)})},
 m=>{for(let i=0;i<14;i++)after(i*3,()=>{const e=pick(),x=(e?e.x:300)+ri(-50,50),y=(e?e.y:450)+ri(-16,16);fx('blade',x,y,{n:34,c:'#8fe0ff'})});for(let i=0;i<4;i++)after(14+i*9,()=>{area(m/4);each(e=>e.slow=160);quake(3)})},
 m=>bolts(m,'#ffd35a'),
 m=>{const e=near(),x=e?e.x:300,y=e?e.y:456;fx('holy',x,y,{n:70});after(24,()=>{area(m);each(q=>q.st=60);quake(16);flashy('#fff0c0',.6);burst(x,y-20,60,7,['#fff6d0','#ffd35a','#fff']);fx('ring',x,y-6,{r:190,n:28,c:'#ffe08a'});fx('x2',x,y-50)})}],
[m=>{for(let i=0;i<4;i++)after(i*7,()=>proj({k:'fire',v:8,m:m/4,sp:80}))},
 m=>{for(let j=0;j<3;j++)after(j*18,()=>{each(e=>{fx('pil',e.x,e.y+6,{n:36});if(e.big)for(const s of[-1,1])fx('pil',e.x+s*52,e.y+2,{n:36,t:-4})});after(8,()=>{area(m/3);quake(5)})})},
 ()=>rage('#c06aff'),
 m=>{fx('beam',0,0,{n:62});for(let i=0;i<6;i++)after(12+i*7,()=>{area(m/6);quake(5)})},
 m=>suck(m,'hole','#c06aff'),m=>ice(m),m=>bolts(m,'#8f8cff'),
 m=>{for(let i=0;i<7;i++)after(i*9,()=>{const x=ri(220,380),y=ri(410,480);shots.push({k:'met',x:x-190,y:y-330,v:10,g:[x,y-14],m:m/7,t:0,a:1,all:1,hs:[]})})}],
[m=>{for(let i=0;i<10;i++)after(i*3,()=>proj({k:'arr',v:16,m:m/10}))},
 m=>{for(let i=0;i<34;i++)after(i*2,()=>{const e=pick(),x=(e?e.x:300)+ri(-60,60),y=(e?e.y:450)-ri(0,e&&e.big?110:30);shots.push({k:'rain',x:x-60,y:y-300,g:[x,y],v:15,m:0,t:0,a:1.37,hs:[]})});for(let i=0;i<6;i++)after(22+i*10,()=>{area(m/6);quake(2)})},
 ()=>rage('#8fffb0'),
 m=>{for(let i=0;i<2;i++)after(i*10,()=>proj({k:'pier',v:18,m:m/2,pierce:1}))},
 m=>suck(m,'wind','#8ff0d8'),m=>ice(m),m=>bolts(m,'#ffe04a'),
 m=>{proj({k:'phx',v:7,m,all:1,g:[300,400],e:near()||{x:300,y:450}})}]];
const canUse=i=>S.tier>=SK[i].t&&cds[i]<=0&&near();
function cast(i){if(!canUse(i))return;cds[i]=SK[i].cd*(1-BX('cl')/100);dc(6);sfx(300,.15);vfx.push({k:'name',t:0,n:54,s:SK[i].n,c:['#ffd35a','#c8a0ff','#a8ffb0'][jobI()]});if(!he.act){he.act=1;he.len=24;he.fn=null}after(8,()=>FX[jobI()][i](skM(i)))}

/* 신화 무기 필살기 */
function fireUlt(id,pre){if(ult)return;ultC=ULT_CD;ult={pre,t:S.cine||pre?0:66,c:MS[20+id].g,id};boom(60,.5)}
function stepUlt(){const u=ult,j=jobI(),z=++u.t-66;if(z===1){for(let i=0;i<(j===2?1:9);i++)after(i*5,()=>{const x=210+i*21,y=i%2?430:476;if(j===0)fx('holy',x,y,{n:60,z:1.5});else if(j===1)shots.push({k:'met',x:x-200,y:y-360,v:11,g:[x,y-10],m:0,t:0,a:1,z:1.5,hs:[]});else fx('pil',x,y,{n:40,z:1.6})});if(j===2)shots.push({k:'phx',x:he.x,y:he.y-90,v:5,g:[330,370],m:0,t:0,a:0,z:2.4,hs:[]})}
 for(const v of[30,42,54,68])if(z===v){if(!u.pre)each(e=>{hurtMob(e,atk()*ULT_M/4*ri(.9,1.1),1);const p=ctr(e);fx('x0',p[0],p[1])});fx('x2',ri(250,340),ri(360,430));fx('ring',290,450,{r:200,n:22,c:u.c});quake(13);boom(80,.3)}
 if(z>=92){ult=null;flashy('#fff',.7);quake(10)}}

function tick(){t++;const D=1/60;const go=jobs.filter(j=>j[0]<=t);if(go.length){jobs=jobs.filter(j=>j[0]>t);go.forEach(j=>j[1]())}
 if(ult){stepUlt();stepFx();return}
 if(myth()){ultC-=D;if(ultC<=0&&S.auto&&mobs.some(e=>!e.dead&&(e.big||mobs.length>4)&&e.y>400))fireUlt(S.eq-20)}
 S.kps*=1-D/60;const z=mode==='wave'||mode==='boss';
 while(S.exp>=needExp(S.lv)*20&&S.lv<1e5)levelUp(); /* 너무 밀리면 자동 레벨업 */
 if(mode==='wave'){spawnT-=D;if((killed+mobs.length<WAVE||S.farm)&&spawnT<=0&&mobs.length<8){spawn();spawnT=.25+R()*.35}if(killed>=WAVE&&!mobs.length){if(S.farm)killed=0;else boss()}}
 else{left-=D;if(left<=0){if(z){S.farm=1;toast('군주를 막지 못했습니다. 더 강해져서 도전하세요');reset()}else if(mode==='tw')twEnd();else if(mode==='raid')rdEnd();else endDig();return}
  if(mode==='raid'){const e=mobs[0];if(wk){if((wk.t-=D)<=0)wk=null}else if((wkT-=D)<=0&&e&&e.x<360){wkT=5;wk={x:e.x-ri(20,90),y:e.y-ri(90,190),t:3}}}}
 /* 적: 자리까지 걸어간 뒤 덤벼든다 */
 for(const e of mobs){if(e.hit)e.hit--;if(e.slow>0)e.slow--;if(e.st>0){e.st--;continue}let tx=e.tx,ty=e.ty;if(hole&&!e.big&&hole.t<130){tx=hole.x;ty=hole.y}const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy),v=e.sp*(e.slow>0?.5:1);e.mv=d>3;if(e.mv){e.x+=dx/d*Math.min(v,d);e.y+=dy/d*Math.min(v,d);if(e.big&&t%26===0)quake(3)}if(d<14||e.big&&d<60){if(e.at>=0){if(++e.at===(e.big?24:18))hitUs(e.raid?maxHp()*.05:mobAtk(lvl())*(e.big?4:1));if(e.at>(e.big?46:34))e.at=-1}else if((e.cd-=e.slow>0?.5:1)<=0){e.cd=e.big?60:ri(54,72);e.at=0}}}
 if(hp<=0){fall();return}
 hp=Math.min(maxHp(),hp+maxHp()*.025*D);if(heat>0){heat--;if(t%2)P(he.x+ri(-26,26),he.y-ri(0,90),0,ri(-1.6,-.6),ri(12,26),['#fff','#ffb040','#ff5a20'][t%3],0,2)}
 /* 영웅: 기사는 적에게 달려든다 */
 const n=near();let tx=HOME[0],ty=HOME[1];if(S.job===1){if(!he.e||he.e.dead)he.e=n;const e=he.e;if(e){tx=Math.max(HOME[0]-26,e.x-(e.raid?170:e.big?104:70));ty=e.y+3}}else he.e=n;
 const dx=tx-he.x,dy=ty-he.y,d=Math.hypot(dx,dy);he.run=d>5;if(he.run&&he.act<1){const v=Math.min(d,n?7:3.6);he.x+=dx/d*v;he.y+=dy/d*v;if(t%3===0)P(he.x-6,he.y-2,ri(-.6,.2),ri(-.6,0),16,'#8d8791',0,3)}
 if(he.act>0){he.act++;if(he.fn&&he.act>=he.len*.42){he.fn();he.fn=null}if(he.act>he.len)he.act=0}
 he.cd--;if(he.cd<=0&&!he.act&&n&&(S.job===1?d<40:n.y>370)){const T=60/(rateV()*(heat>0?3:1)),k=Math.max(1,8/T);he.cd=Math.max(8,T)-1;he.len=Math.min(27,Math.max(7,T-1));he.act=1;he.fn=()=>basic(k*[1.3,1,1.1][jobI()])}
 DR.forEach((d,i)=>{if(!S.dr[i]||!n||n.y<370)return;if((drT[i]-=D)<=0){drT[i]=1+i*.25;const p=petAt(i);shots.push({k:'pet',x:p[0],y:p[1],e:n,g:ctr(n),v:8,m:d.m*(1+S.dr[i]*.08),t:0,a:0,c:d.g,hs:[]})}});
 cds=cds.map(c=>c-D);if(S.auto)for(const i of S.sd)if(canUse(i)&&near().y>385&&mobs.length>(mode==='wave'?2:0)&&!vfx.some(v=>v.k==='name'&&v.t<40)){cast(i);break}
 const was=mobs.length;mobs=mobs.filter(e=>!e.dead);if(z)S.kps+=(was-mobs.length)/60;
 stepFx()}
const petAt=i=>[he.x+[-54,-34,-70,-46][i],he.y-[86,132,44,168][i]+Math.sin(t*.05+i*2)*5];
function stepFx(){if(shake>0)shake-=.6;if(hurt>0)hurt--;flash=Math.max(0,flash-.05);if(hole&&++hole.t>hole.n)hole=null;
 shots=shots.filter(m=>{m.t++;if(m.e&&!m.pierce&&!m.all&&m.e.dead&&!m.r){const n=near();m.r=1;if(n){m.e=n;m.g=ctr(n)}}const ex=m.g[0]-m.x,ey=m.g[1]-m.y,q=Math.hypot(ex,ey);if(!m.pierce)m.a=Math.atan2(ey,ex);
  if(!m.pierce&&q<m.v+4){const[x,y]=m.g;if(m.all||m.k==='met'||m.k==='phx'){fx('x2',x,y-20,{z:m.z});fx('ring',x,y,{r:120,n:20,c:'#ffb060'});burst(x,y,m.k==='phx'?60:26,6,['#fff0a4','#ffa53a','#d8431f']);quake(m.k==='phx'?15:9);if(m.k==='phx')flashy('#ffd890',.5);if(m.m)area(m.m)}
   else if(m.sp){fx('x0',x,y);burst(x,y,16,4,['#fff0a4','#ffa53a','#d8431f']);quake(5);if(m.e&&!m.e.dead){const e=m.e;area(m.m*.6,e.x,e.y,m.sp);if(!e.dead)roll(e,m.m*.4)}}
   else if(m.k==='rain')burst(x,y,3,2,['#fff6e4','#d8b478']);
   else if(m.k==='pet'){burst(x,y,8,2.6,['#fff',m.c]);if(m.e&&!m.e.dead)roll(m.e,m.m)}
   else{const c=wc();if(m.k==='orb'){burst(x,y,12,3.4,['#fff',c]);fx('ring',x,y,{r:26,n:10,c})}else burst(x,y,5,2.4,['#fff6e4',c]);if(m.e&&!m.e.dead)blow(m.e.x,m.e.y,m.m,m.k==='orb'?64:44,m.e)}
   return false}
  m.x+=Math.cos(m.a)*m.v;m.y+=Math.sin(m.a)*m.v;
  if(m.pierce)for(const e of live())if(!m.hs.includes(e)&&m.x>e.x-20){m.hs.push(e);roll(e,m.m);const c=mid(e);burst(c[0],c[1],14,4,m.k==='wave'?['#fff','#8fd0ff','#3a86ff']:['#f4ffe0','#b8ff7a','#4fc46a'])}
  const T=(n,cs,s,z)=>{for(let i=0;i<n;i++)P(m.x-Math.cos(m.a)*ri(0,m.v)+ri(-s,s),m.y-Math.sin(m.a)*ri(0,m.v)+ri(-s,s),-Math.cos(m.a)*R(),-Math.sin(m.a)*R(),ri(6,20),cs[R()*cs.length|0],0,z)},F=['#fff0a4','#ffae34','#ff5a18','#5a5560'];
  if(m.k==='orb')T(2,['#fff',wc()],3);if(m.k==='pet')T(1,['#fff',m.c],2);if(m.k==='arr'&&wg()>1)T(1,['#fff',wc()],1);if(m.k==='fire')T(5,F,7,3);if(m.k==='met')T(8,F,22,3);if(m.k==='phx')T(9,['#fff0a4','#ffc04a','#ff7a26','#d8431f'],10,3);if(m.k==='pier')T(5,['#f4ffe0','#b8ff7a','#4fc46a'],3);if(m.k==='wave')T(3,['#e2fbff','#6fc4ff'],22);
  return m.t<150&&m.x<560});
 vfx=vfx.filter(f=>++f.t<f.n);texts=texts.filter(n=>++n.t<46);parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;return--p.l>0});
 const Z=ZN[zone()];if(t%2===0)for(const f of Z.fl){const r=ri(-4,4);P(f[0]+r,f[1]+4,-r*.05,ri(-1.1,-.5),ri(8,20),Z.fc[R()*4|0],0,R()<.4?3:2)}
 if(!calm&&t%5===0)P(ri(-OX,W-OX),Z.p[1]>0?-OY:ri(-OY+80,H-OY),ri(-.3,.4),Z.p[1]*ri(.6,1.4),Z.p[1]>0?400:ri(50,120),Z.p[0],0,Z.p[1]>.5?2:1)}
function step(dt){if((bxT-=dt)<0){bxT=.5;bxC={}}acc=Math.min(acc+dt,.2);while(acc>=1/60){acc-=1/60;tick()}}

/* ───── 그리기 ───── */
const num=(s,x,y,c,o,z,al='center')=>{X.font=z+'px '+TF;X.textAlign=al;X.fillStyle=o;for(const[i,j]of[[-2,0],[2,0],[0,-2],[0,2]])X.fillText(s,x+i,y+j);X.fillStyle=c;X.fillText(s,x,y)};
const shade=(x,y,a,b)=>{X.fillStyle='rgba(6,5,12,.5)';X.beginPath();X.ellipse(Math.round(x),Math.round(y),a,b,0,0,7);X.fill()};
const oval=(x,y,a,b,w,c)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),0,0,7);X.stroke()};
function moon(x,y,r,a0,a1,w,c,sq){X.save();X.translate(x,y);X.scale(1,sq);X.fillStyle=c;X.beginPath();X.arc(0,0,r,a0,a1);X.arc(-w*.7,0,r-w*.35,a1,a0,true);X.fill();X.restore()}
/* 영웅 몸: 무기 단계 색으로 빛난다 */
function hero(c,n,f,x,y,k,col,T){if(col){const G=tint(n,col),z=1+(calm?0:(Math.sin(T*.09)+1)*.8);if(G){c.globalAlpha=.3;for(const[i,j]of[[-z-1,0],[z+1,0],[0,-z-1],[0,z+1]])spr(c,n,f,x+i*k,y+j*k,k,G);c.globalAlpha=.6;for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])spr(c,n,f,x+i*k,y+j*k,k,G);c.globalAlpha=1}}spr(c,n,f,x,y,k)}
const lineTo=(p,c,w)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();p.forEach((q,i)=>i?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1]));X.stroke()},jag=(x,y,u,v,s,n,w)=>{let r=s;const q=()=>(r=(r*73+41)%997)/997,p=[];for(let i=0;i<=n;i++)p.push([x+(u-x)*i/n+(i&&i<n?(q()-.5)*w:0),y+(v-y)*i/n+(i&&i<n?(q()-.5)*w*.5:0)]);return p};
function eff(f){if(f.t<0||f.k==='name')return;const u=f.t/f.n,x=f.x,y=f.y,k=f.k,z=f.z||1;if(k[0]==='x'){const a=MF[k];return spr(X,k,f.t/3,x-a[0]*z/2,y-a[1]*z/2,z)}X.save();
 if(k==='arc'){const p=Math.min(1,u*2.4),a0=-1.9+(f.a||0),a1=a0+2.9*p;X.globalAlpha=1-u*u;moon(x,y,f.r,a0,a1,30,f.c,.82);moon(x,y,f.r-2,a0+.2,a1,18,'#ffffffb0',.82);moon(x,y,f.r-3,a0+.4,a1,9,'#ffffff',.82)}
 if(k==='ring'){X.globalAlpha=1-u;const r=f.r*(.35+.65*Math.sqrt(u));oval(x,y,r,r*.5,7*(1-u)+1,f.c||'#8fd0ff');oval(x,y,r*.93,r*.465,3*(1-u)+1,'#fff')}
 if(k==='hit'){X.globalAlpha=1-u;X.fillStyle=f.c||'#fff3c4';for(let i=0;i<9;i++){const a=i*.698+.2,r=f.r*(.3+u);X.beginPath();X.moveTo(x+Math.cos(a-.12)*r*.3,y+Math.sin(a-.12)*r*.3);X.lineTo(x+Math.cos(a)*r*(i%2?1:1.4),y+Math.sin(a)*r*(i%2?1:1.4));X.lineTo(x+Math.cos(a+.12)*r*.3,y+Math.sin(a+.12)*r*.3);X.fill()}}
 if(k==='bolt'||k==='zap'){X.globalAlpha=f.t%4<3?1:.4;const p=k==='bolt'?jag(x+20,-OY-10,x,y,f.s,11,40):jag(x,y,f.x2,f.y2,f.s,6,18);X.lineJoin='round';for(const[c,w]of[[f.c,9],['#d8f0ff',5],['#fff',2]])lineTo(p,c,w*(1-u*.5)*(k==='zap'?.55:1))}
 if(k==='ice'||k==='rock'){const h=Math.min(1,f.t/6)*(f.t>f.n-16?1-(f.t-f.n+16)/16:1),i=ok(k),q=Math.round(104*h);if(i&&q>0)X.drawImage(i,0,0,110,Math.max(1,q),Math.round(x-55),Math.round(y-q+8),110,Math.max(1,q))}
 if(k==='pil'){const h=Math.sin(Math.min(1,u*1.3)*3.14)*z,i=ok('pil');X.globalAlpha=Math.min(1,(1-u)*3);if(i&&h>.02){const w=96*z*(.75+.25*h),q=170*h;X.drawImage(i,0,0,110,110,Math.round(x-w/2+Math.sin(f.t)*1.5),Math.round(y-q),Math.round(w),Math.round(q))}oval(x,y-3,44*z*h,15*z*h,4,'#ffb347')}
 if(k==='blade'){const d=Math.min(1,f.t/12),i=ok('blade');X.globalAlpha=f.t>22?1-(f.t-22)/12:1;if(i)X.drawImage(i,Math.round(x-21),Math.round(y-(1-d*d)*300-90),42,90)}
 if(k==='holy'){const d=Math.min(1,f.t/24),q=y-(1-d*d)*460,i=ok('holy'),w=98*z,h=210*z;X.globalAlpha=f.t>f.n-20?(f.n-f.t)/20:1;const g=X.createLinearGradient(x-46*z,0,x+46*z,0);g.addColorStop(0,'rgba(255,214,90,0)');g.addColorStop(.5,'rgba(255,236,170,.5)');g.addColorStop(1,'rgba(255,214,90,0)');X.fillStyle=g;X.fillRect(x-46*z,-OY,92*z,y+OY);if(i)X.drawImage(i,Math.round(x-w/2),Math.round(q-h+6),w,h)}
 if(k==='beam'){const[a,b]=hand(),g=Math.min(1,f.t/8)*Math.min(1,(f.n-f.t)/12),w=(f.t<10?6:34+Math.sin(f.t)*5)*g,x2=520,y2=b+36;X.lineCap='round';for(const[c,q]of[['#5a3cff88',1.7],['#9a7cff',1.15],['#c8f0ff',.75],['#fff',.4]])lineTo([[a,b],[x2,y2]],c,w*q);X.fillStyle='#fff';X.beginPath();X.arc(a,b,w*.6,0,7);X.fill();for(let i=0;i<3;i++)P(ri(a,460),ri(b-20,b+44),ri(1,3),ri(-1,1),16,['#fff','#c0a0ff','#8fe0ff'][i],0,3)}
 if(k==='soul'){X.globalAlpha=(1-u)*.8;X.fillStyle='#d8ffe8';const q=y-u*50,r=7*(1-u)+2;X.fillRect(Math.round(x-r/2),Math.round(q),r,r);X.fillRect(Math.round(x-1),Math.round(q+r),2,8)}
 X.restore()}
function shotd(m){const x=Math.round(m.x),y=Math.round(m.y),c=Math.cos(m.a),s=Math.sin(m.a),ln=(a,b,w,q)=>lineTo([[x+c*a,y+s*a],[x+c*b,y+s*b]],q,w),ball=(r,q)=>{X.fillStyle=q;X.beginPath();X.arc(x,y,r,0,7);X.fill()},k=m.k,g=k==='orb'||k==='arr'?wc():m.c,z=m.z||1;
 if(k==='orb'){ball(9,g+'88');ball(6,g);ball(3,'#fff')}if(k==='pet'){ball(6,g+'99');ball(3,'#fff')}if(k==='fire'){ball(14,'#d8431f');ball(10,'#ff9a2a');ball(5,'#fff6c4')}
 if(k==='arr'||k==='rain'){ln(-46,-20,k==='arr'&&wg()>1?3:1,k==='arr'?g+'70':'#ffffff55');ln(-22,6,4,'#1a1210');ln(-22,8,2,'#d8a860');ln(-24,-15,4,k==='arr'?g:'#d83a2a');ln(7,13,4,'#1a1210');ln(7,14,2,'#fff')}
 if(k==='pier'){ln(-110,10,9,'rgba(90,220,110,.4)');ln(-80,14,5,'#b8ff7a');ln(-50,18,2,'#fff')}
 if(k==='wave'){X.save();X.translate(x,y);X.rotate(m.a);X.translate(-x,-y);moon(x-30,y,54,-1.15,1.15,34,'#2f74dc',.95);moon(x-30,y,53,-1.05,1.05,24,'#8fd8ff',.95);moon(x-30,y,52,-.95,.95,11,'#fff',.95);X.restore()}
 if(k==='met'){const i=ok('met');if(i)X.drawImage(i,x-92*z,y-62*z,154*z,154*z)}
 if(k==='phx'){X.save();X.translate(x,y);X.rotate(m.a);X.scale(z,z);const w=Math.sin(m.t*.5)*.25+1;for(const[z,q]of[[1,'#d8431f'],[.76,'#ff8a26'],[.5,'#ffd35a']])for(const k of[-1,1]){X.fillStyle=q;X.beginPath();X.moveTo(20*z,0);X.quadraticCurveTo(-4,k*40*z*w,-56*z,k*58*z*w);X.quadraticCurveTo(-34*z,k*30*z*w,-62*z,k*26*z*w);X.quadraticCurveTo(-34*z,k*12*z,-70*z,0);X.fill()}X.fillStyle='#fff6c4';X.beginPath();X.ellipse(10,0,18,5,0,0,7);X.fill();X.restore()}}
function drawHole(){const h=hole,g=Math.min(1,h.t/14)*Math.min(1,(h.n-h.t)/14),x=h.x,y=h.y;X.save();if(h.k==='hole'){X.globalAlpha=.4*g;X.fillStyle='#0a0218';X.fillRect(-OX,-OY,W,H);X.globalAlpha=g;const q=y-70;for(let i=0;i<4;i++){const r=(84-i*15)*g+Math.sin(t*.2+i)*3;oval(x,q,r,r*.4,7-i,['#5a2ac0','#b05aff','#ff9ae8','#ffe8c8'][i])}X.fillStyle='#05030c';X.beginPath();X.arc(x,q,30*g,0,7);X.fill();oval(x,q,31*g,31*g,3,'#ffe0c0');for(let i=0;i<14;i++){const p=(t*.02+i/14)%1,a=i*2.4+t*.07+p*5,r=(1-p)*130+24;X.fillStyle=i%2?'#e0b0ff':'#fff';X.fillRect(Math.round(x+Math.cos(a)*r),Math.round(q+Math.sin(a)*r*.45),3,3)}}
 else{X.globalAlpha=g*.9;for(let i=0;i<11;i++){const q=i/10,r=(16+q*74)*g,w=Math.sin(t*.25+i*.7)*10*q;oval(x+w,y-6-q*190,r,r*.26,6-q*2,i%3?'#8ff0d8':'#fff');X.fillStyle='#d8fff0';const a=t*.3+i*1.3;X.fillRect(Math.round(x+w+Math.cos(a)*r),Math.round(y-6-q*190+Math.sin(a)*r*.26),4,4)}}X.restore()}
function drawMob(e){const a=MF[e.k];if(!a)return;let x=e.x,y=e.y,f;const T=t+e.s,ni=e.big?4:6;if(e.at>=0&&!e.st){const p=e.at/(e.big?46:34);f=ni+Math.floor(p*(a[2]-ni));if(!e.big){const L=Math.sin(Math.min(1,p*1.4)*3.14)*Math.min(46,Math.max(0,Math.hypot(e.x-he.x,e.y-he.y)-56)),d=Math.atan2(he.y-e.y,he.x-e.x);x+=Math.cos(d)*L;y+=Math.sin(d)*L}}else f=e.st>0?0:Math.floor(T/(e.big?11:8))%ni;
 const wr=e.k[0]==='w'||e.k[0]==='W',b=wr?Math.sin(T*.07)*4-6:e.mv&&!e.st?-Math.abs(Math.sin(T*.16))*3:0,ax=x-a[0]/2,ay=y-a[3]+b;shade(x+(e.big?6:0),y-(e.big?4:2),e.raid?120:e.big?62:26,e.raid?34:e.big?24:10);spr(X,e.k,f,ax,ay);
 if(e.hit>2||e.st>0||e.slow>0){const c=e.hit>2?'#ffe2c0':'#6fc4ff',i=tint(e.k,c);if(i){X.globalAlpha=e.hit>2?(e.big?.16:.4):.3;spr(X,e.k,f,ax,ay,1,i);X.globalAlpha=1}}
 if(!e.big&&e.hp<e.m){const p=Math.round(x-20),q=Math.round(y-134);X.fillStyle='#000';X.fillRect(p-1,q-1,42,6);X.fillStyle='#c22a22';X.fillRect(p,q,40*Math.max(0,e.hp/e.m),4)}}
function draw(){const Z=zone(),B=ok('bg'+Z),sh=calm?0:shake,sx=Math.round(ri(-sh,sh)*.5),sy=Math.round(ri(-sh,sh)*.4);X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;if(B)X.drawImage(B,OX,OY);else{X.fillStyle='#14100f';X.fillRect(0,0,W,H)}X.setTransform(1,0,0,1,OX+sx,OY+sy);if(B&&(sx||sy))X.drawImage(B,0,0);
 X.save();X.globalCompositeOperation='lighter';let L=0;for(const f of vfx)if(f.t>=0&&f.t<18&&/^(x|holy|hit|bolt|ice|pil|beam)/.test(f.k)&&L++<7){const r=f.k==='x2'||f.k==='holy'?150:80,c=/^(x|holy|hit|pil)/.test(f.k)?'255,140,50':'80,150,255',g=X.createRadialGradient(f.x,f.y,4,f.x,f.y,r);g.addColorStop(0,`rgba(${c},${.34*(1-f.t/18)})`);g.addColorStop(1,`rgba(${c},0)`);X.fillStyle=g;X.fillRect(f.x-r,f.y-r,r*2,r*2)}X.restore();
 if(hole)drawHole();
 const n=heroN(),a=MF[n],Q=[{y:he.y,f:()=>{const x=he.x,b=he.run&&!he.act?-Math.abs(Math.sin(t*.35))*4:0,f=he.act>0?6+Math.min(4,Math.floor(he.act/he.len*5)):Math.floor(t/9)%6;shade(x+4,he.y-2,32,12);if(heat>0){X.globalAlpha=.5;oval(x,he.y-4,46+Math.sin(t*.3)*4,17,4,'#ffb040');X.globalAlpha=1}hero(X,n,f,x-a[0]/2,he.y-a[3]+b,1,wg()>1?wc():0,t);if(hurt>5){const i=tint(n,'#ff5a3a');if(i){X.globalAlpha=.25;spr(X,n,f,x-a[0]/2,he.y-a[3]+b,1,i);X.globalAlpha=1}}}},
  ...DR.map((d,i)=>({y:he.y-1,f:()=>{if(!S.dr[i])return;const p=petAt(i);spr(X,'p'+i,Math.floor(t/9)%4,p[0]-32,p[1]-32)}})),...mobs.map(e=>({y:e.y,f:()=>drawMob(e)}))];
 Q.sort((a,b)=>a.y-b.y).forEach(q=>q.f());
 for(const p of parts){X.fillStyle=p.c;const z=p.l>12?p.z:Math.max(1,p.z-1);X.fillRect(Math.round(p.x),Math.round(p.y),z,z)}
 shots.forEach(shotd);vfx.forEach(eff);if(ult)drawUlt();
 if(wk){const r=20*(1+.12*Math.sin(t*.2));X.fillStyle='#ffb02055';X.beginPath();X.arc(wk.x,wk.y,r,0,7);X.fill();X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.arc(wk.x,wk.y,r*1.15,-1.57,-1.57+6.283*wk.t/3);X.stroke();num('약점! 누르세요',Math.min(W-OX-60,wk.x),wk.y-r*1.7,'#ffe860','#2a0d08',12)}
 X.setTransform(1,0,0,1,sx,sy);
 for(const n of texts){const u=n.t<6?-n.t*2:-12-n.t*.4,z=n.c?(n.t<5?28:20):12;X.font=z+'px '+TF;const m=X.measureText(n.s).width/2+3;num(n.s,Math.max(m,Math.min(W-m,Math.round(n.x+OX))),Math.max(70,Math.round(n.y+OY+u)),n.g?'#ffd56e':n.c?'#ffd23f':'#fff6e4',n.c?'#7a0f0a':'#1a1412',z)}
 {let j=0;for(const v of vfx)if(v.k==='name'){const i=ease(v.t/8),o=1-ease(seg(v.t,42,54)),y=Math.round(H*.24)+j++*30;X.globalAlpha=o;X.font='24px '+TF;const w=X.measureText(v.s).width;X.fillStyle='#0d0a09c0';const q=(w+36)*i;X.fillRect(W/2-q/2,y-24,q,32);X.fillStyle=v.c;X.fillRect(W/2-q/2,y+8,q,2);num(v.s,W/2,y,v.c,'#1a0d08',24);X.globalAlpha=1}}
 if(hurt>0||hp<maxHp()*.25){X.globalAlpha=Math.max(hurt/8*.35,hp<maxHp()*.25?.18+.1*Math.sin(t*.1):0);const g=X.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.62);g.addColorStop(0,'#c0180000');g.addColorStop(1,'#c01800');X.fillStyle=g;X.fillRect(0,0,W,H);X.globalAlpha=1}
 if(flash>0){X.globalAlpha=Math.min(.9,flash)*(calm?.2:1);X.fillStyle=flC;X.fillRect(-20,-20,W+40,H+40);X.globalAlpha=1}}
/* 필살기 컷인: 화면이 어두워지고 영웅이 크게 지나간다 */
function drawUlt(){const u=ult,T=u.t,a=MF[heroN()],o=T<66?ease(seg(T,0,14)):1-seg(T,140,158);X.save();X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation=T<66?'source-over':'destination-over';if(T<66){X.globalAlpha=.78*o;X.fillStyle='#07040a';X.fillRect(0,0,W,H);X.globalAlpha=1;const h=H*.36,y=H*.24,p=ease(seg(T,4,18)),q=ease(seg(T,52,66)),k=2.6;X.save();X.beginPath();X.moveTo(0,y+20);X.lineTo(W,y-10);X.lineTo(W,y+h-10);X.lineTo(0,y+h+20);X.clip();X.fillStyle='#1a0f14';X.fillRect(0,0,W,H);for(let i=0;i<26;i++){const v=(T*(9+i%4*3)+i*61)%(W+160);X.globalAlpha=.5;X.fillStyle=i%3?u.c:'#fff';X.fillRect(W-v,y+i*37%(h+20),50+i%5*16,i%3?3:1)}X.globalAlpha=1;hero(X,heroN(),T<40?0:8,W*.42-a[0]*k/2-W*.8*(1-p)+q*W,y+h*.62-a[3]*k*.62,k,u.c,T);X.restore();X.fillStyle=u.c;for(const[g,d]of[[y,0],[y+h,0]]){X.beginPath();X.moveTo(0,g+20);X.lineTo(W,g-10);X.lineTo(W,g-7);X.lineTo(0,g+24);X.fill()}if(T>14)num(J().ul,W-14+(T>52?(T-52)*20:0),y+h+44,'#fff',"#2a0d10",36,'right')}X.restore()}

const fit=()=>{const r=$('war').getBoundingClientRect(),d=$('dock').offsetHeight;if(!r.width||!r.height)return;VK=Math.max(r.width/480,r.height/760,Math.min(r.width/300,r.height/400));W=Math.ceil(r.width/VK);H=Math.ceil(r.height/VK);cv.width=W;cv.height=H;OX=Math.round(Math.min(0,Math.max(W-480,W/2-238)));OY=Math.round(Math.min(0,Math.max(H-760,H-d/VK-8-HOME[1])))};
const ro=new ResizeObserver(fit);ro.observe($('war'));ro.observe($('dock'));

