/* ───── 저장 ───── */
const KEY='missile-idle-v1';
const fresh=()=>({v:1,gold:0,gem:300,chip:0,lv:1,exp:0,stage:1,max:1,up:{atk:0,hp:0,rate:0,cp:0,cd:0},gr:[0,0,0,0],tier:0,ms:Array(24).fill(0).map((_,i)=>i?0:1),md:Array(24).fill(0),eq:0,mp:0,pity:0,sk:[1,1,1,1,1,1,1,1],sd:[0,1,2,3,4],rs:0,kit:0,rl:Array(10).fill(0),en:Array(15).fill(0),enb:0,lab:[0,0,0,0,0,0],lq:[0,0],tw:0,rt:2,rb:0,at:0,ac:0,ps:0,ach:Array(8).fill(0),spd:0,qb:2,by:Array(40).fill(0),byw:0,bym:0,won:0,card:0,cdy:0,vip:0,pp:0,pc:0,ex:[0,0,0,0,0],gear:Array(21).fill(0),dup:Array(21).fill(0),dr:[0,0,0,0],q:0,mq:0,mix:0,run:0,dc:[0,0,0,0,0,0,0,0],dg:[0,0,0,0,0,0,0,0],dm:[0,0,0,0],kills:0,qk:0,pulls:0,tix:[2,2,2,2,2,2],bd:[0,0,0,0,0,0],nat:0,job:0,old:0,day:0,buff:[0,0,0],auto:1,farm:0,snd:0,cine:1,last:Date.now(),kps:.5});
const merge=(d,g)=>{if(typeof d==='number')return Number.isFinite(g)&&g>=0?g:d;if(!g||typeof g!=='object')return d;for(const k of Object.keys(d))d[k]=merge(d[k],g[k]);return d};
let S=fresh();
const dc=(i,n=1)=>{S.dc[i]+=n};
const save=()=>{S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()*1e4+d.getMonth()*100+d.getDate()};

/* ───── 능력치 ───── */
const uv=k=>{const u=UPS.find(u=>u.k===k);return u.v(S.up[k])};
const iv=x=>GR[x%7].v*(1+(S.gear[x]-1)*.25);
const eq=s=>{let b=-1;for(let g=0;g<7;g++){const x=s*7+g;if(S.gear[x]&&(b<0||iv(x)>iv(b)))b=x}return b};
const gearV=s=>{const b=eq(s);let o=0;for(let g=0;g<7;g++)if(S.gear[s*7+g])o+=iv(s*7+g)*.1;return b<0?0:iv(b)+o};
const drV=d=>DR.reduce((a,x,i)=>a+(x.d===d?S.dr[i]*x.b:0),0);
const myth=()=>S.eq>19,jobI=()=>Math.max(0,S.job-1),J=()=>JOBS[jobI()];
/* 고른 직업에 맞춰 무기, 스킬, 전직 이름을 바꿔 끼운다 */
const applyJob=(j=jobI())=>{const o=JOBS[j];MS.forEach((m,i)=>m.n=o.ms[i]);SK.forEach((s,i)=>[s.n,s.d]=o.sk[i]);TIERS.forEach((t,i)=>t.n=o.t[i])};applyJob();
const me=i=>S.job===i+1,rateV=()=>uv('rate')*(me(2)?1.1:1)*BX('rt');
const mv=i=>MV(i)*(1+(S.ms[i]-1)*.2),mBonus=()=>mv(S.eq)+S.ms.reduce((a,l,i)=>a+(l?mv(i)*.1:0),0);
const on=i=>S.buff[i]>Date.now();
const atk=()=>uv('atk')*TIERS[S.tier].a*(1+S.gr[0]*.02)*(1+mBonus()/100)*(1+gearV(0)/100)*(1+drV('공격력')/100)*(me(1)?1.15:1)*(on(0)?2:1)*BX('atk');
const goldX=()=>(me(2)?1.1:1)*(1+S.gr[1]*.02)*(1+gearV(1)/100)*(1+drV('골드')/100)*(on(1)?2:1)*(S.vip>Date.now()?1.2:1)*BX('gd');
const expX=()=>(1+S.gr[2]*.02)*(on(2)?2:1)*(S.vip>Date.now()?1.2:1)*BX('xp');
const critD=()=>(uv('cd')+S.gr[3]*3+gearV(2)+drV('치명타 피해')+(me(0)?20:0)+BX('cd'))/100;
const maxHp=()=>uv('hp')*TIERS[S.tier].h*(me(0)?1.3:1)*BX('hp');
const power=()=>atk()*rateV()*(1+uv('cp')/100*(critD()-1));
const free=()=>(S.lv-1)*3-S.gr.reduce((a,b)=>a+b,0);
const skM=i=>SK[i].m*(1+(S.sk[i]-1)*.15)*BX('sk');
/* ───── 추가 콘텐츠: 유물, 세공, 연구, 도감, 업적, 출석, 성장 보상, 망자의 탑, 용 토벌 ─────
   보너스 종류: atk 공격력, hp 체력, cd 치명타 피해, bs 보스 피해, sk 스킬 피해, gd 골드, xp 경험치, rt 공격 속도, id 방치 보상, cl 스킬 재사용 감소 */
const BN={atk:'공격력',hp:'체력',cd:'치명타 피해',bs:'보스 피해',sk:'스킬 피해',gd:'골드 획득',xp:'경험치 획득',rt:'공격 속도',id:'방치 보상',cl:'스킬 재사용 감소'};
const OP={tw:10,en:15,rl:20,rd:25,lab:30},OPN={tw:'망자의 탑 (모험)',en:'장비 세공 (성장)',rl:'유물 (장비)',rd:'용 토벌 (모험)',lab:'마법 연구 (성장)'},opened=k=>S.max>=OP[k];
/* 유물 [이름, 보너스, 레벨당 %, 해금 스테이지, 최대 레벨] */
const RL=[['선왕의 검','atk',8,20,999],['용사의 훈장','bs',6,20,999],['황금 나침반','gd',10,24,999],['망자의 뿔피리','sk',6,30,999],['불멸의 투구','hp',10,36,999],['매의 눈 부적','cd',10,44,999],['이름 없는 기사의 인식표','xp',10,52,999],['현자의 모래시계','cl',.5,62,60],['승전의 나팔','id',5,74,60],['봉인된 마검','atk',14,90,999]].map(([n,k,v,s,m],i)=>({n,k,v,s,m,i:'r'+i}));
const rlC=i=>Math.ceil(4*1.2**Math.min(60,S.rl[i])*1.05**Math.max(0,S.rl[i]-60));
/* 개조 옵션: 종류별 기본값 × 등급 배수 */
const EN=[['atk',8],['cd',12],['bs',9],['sk',8],['gd',10],['xp',10],['rt',1.5],['hp',10]],ENG=[0,1,1.8,3,5,8,13],ENP=[46,29,15,7,2.5,.5];
const enOpen=i=>S.tier>=i,enVal=i=>{const g=S.en[i*3+1];return g?+(EN[S.en[i*3]][1]*ENG[g]).toFixed(1):0};
const enC=()=>10*(1+[0,1,2,3,4].filter(i=>S.en[i*3+2]&&enOpen(i)).length);
/* 연구 [이름, 보너스, 레벨당 %, 아이콘] */
const LB=[['화염술','atk',6,'boom'],['철갑 단련','hp',8,'hp'],['급소 연구','cd',8,'crit'],['신속의 룬','rt',1,'rate'],['보급로 확장','id',4,'gold'],['마법 이론','sk',5,'book']].map(([n,k,v,i])=>({n,k,v,i})),LBM=25;
const lbT=i=>Math.min(28800,Math.round(90*1.36**S.lab[i])),lbC=i=>3+S.lab[i]*2,lbGem=()=>Math.max(1,Math.ceil((S.lq[1]-Date.now())/6e4));
/* 도감 */
const CDG=[5,10,15,25,40,80],CDP=[5,10,15,20,30,50,100],CDS=[['여행자의 길',[2,6,7],'cd',15],['새벽의 사냥',[0,1,17],'gd',15],['독사 소굴',[4,5],'atk',8],['폭풍 전야',[10,13],'sk',10],['얼음과 불',[11,16],'atk',20],['천둥의 계보',[12,14,15],'sk',20],['해와 달',[19,20],'bs',40],['세계의 끝',[22,23],'atk',100]];
/* 업적: 끝없이 다음 단계로 이어짐 */
const AC=[['적 처치',()=>S.kills,n=>500*2**n,'raid'],['스테이지 도달',()=>S.max,n=>20*(n+1),'map'],['상자 열기',()=>S.pulls,n=>50*(n+1)*(n+2)/2,'chest'],['레벨 달성',()=>S.lv,n=>25*(n+1),'exp'],['망자의 탑 돌파',()=>S.tw,n=>10*(n+1),'tower'],['용 토벌 최고 단계',()=>S.rb,n=>5*(n+1),'trophy'],['유물 레벨 합계',()=>S.rl.reduce((a,b)=>a+b,0),n=>10*(n+1),'stone'],['연구 완료',()=>S.lab.reduce((a,b)=>a+b,0),n=>5*(n+1),'lab']];
const TT=[[0,'새내기 모험가'],[4,'떠오르는 용사'],[9,'강철의 용사'],[16,'불패의 용사'],[25,'전장의 지배자'],[36,'대륙의 영웅'],[50,'살아 있는 전설']],acN=()=>S.ach.reduce((a,b)=>a+b,0),title=()=>TT.filter(x=>acN()>=x[0]).pop()[1],acOk=i=>AC[i][1]()>=AC[i][2](S.ach[i]);
const AT=[{gem:200},{chip:30},{m:5},{kit:60},{rs:60},{p:11},{gem:600,m:11}];
const PS=i=>[{gem:150},{kit:40},{rs:40},{m:5},{chip:30}].map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,k==='m'?v+Math.floor(i/5):v+Math.floor(i/5)*10])))[i%5],PSN=30,psOk=()=>S.ps<PSN&&S.max>=(S.ps+1)*10;
let bxC={},bxT=0;const BX0=k=>{const r=RL.reduce((a,x,i)=>a+(x.k===k?S.rl[i]*x.v:0),0),e=[0,1,2,3,4].reduce((a,i)=>a+(enOpen(i)&&S.en[i*3+1]&&EN[S.en[i*3]][0]===k?enVal(i):0),0),l=LB.reduce((a,x,i)=>a+(x.k===k?S.lab[i]*x.v:0),0);
 let c=CDS.reduce((a,[,m,q,v])=>a+(q===k&&m.every(i=>S.ms[i])?v:0),0);if(k==='atk')c+=CDG.reduce((a,v,g)=>a+([0,1,2,3].every(q=>S.ms[g*4+q])?v:0),0);if(k==='gd')c+=CDP.reduce((a,v,g)=>a+([0,7,14].every(q=>S.gear[q+g])?v:0),0);const h=k==='atk'?acN()*2:0;
 return k==='cd'?r+e+l+c:k==='cl'?Math.min(40,r):(1+r/100)*(1+e/100)*(1+l/100)*(1+c/100)*(1+h/100)};
const BX=k=>k in bxC?bxC[k]:bxC[k]=BX0(k);
/* 배속 */
const SPD=[1,1.5,2],SPO=[1,8,20];
/* 망자의 탑과 용 토벌 */
const twL=f=>Math.round(8+f*1.5),twR=f=>f%10===0?{gem:60,rs:10+Math.floor(f/5),m:5}:{gem:12,rs:4+Math.floor(f/10)};
const RB=[{k:'d0',n:'카르고스',t:'흑룡',z:1},{k:'d1',n:'네이바라',t:'빙룡',z:3}],rbI=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%2,rdHp=n=>mobHp(8+2.5*n)*12,rdR=n=>({gem:30+5*n,rs:10+3*n,kit:15+3*n});
const busy=()=>mode!=='wave'&&mode!=='boss',lvl=()=>mode==='tw'?twL(S.tw+1):S.stage;
let twG={gem:0,rs:0,m:0,n:0};
function twSpawn(){const f=S.tw+1,m=mobHp(twL(f))*BOSS_HP*1.2;left=BOSS_TIME;mobs=[born(1,{hp:m,m,sp:3.2,g:0,tw:1})];toast(f+'층 '+ZN[zone()].bs[1])}
function startTw(){if(busy())return;S.run++;reset();mode='tw';twG={gem:0,rs:0,m:0,n:0};twSpawn()}
function twWin(){const r=twR(S.tw+1);S.tw++;twG.n++;for(const k in r)twG[k]+=r[k];S.gem+=r.gem;S.rs+=r.rs;hp=Math.min(maxHp(),hp+maxHp()*.4);save();left=9;after(54,()=>{if(mode==='tw')twSpawn()})}
function twEnd(){const g=twG;reset();const got=g.m?gainM(g.m):[];save();back4();say('탑 도전 종료',`<div class="hero ic">${I('tower')}</div><p>${g.n?`<b>${g.n}개 층</b>을 돌파했습니다. 현재 ${S.tw}층`:'이번에는 돌파하지 못했습니다. 더 강해져서 다시 도전하세요.'}</p>${g.n?`<p>보석 ${g.gem}, 유물석 ${g.rs}${g.m?`, 무기 ${g.m}개`:''} 획득</p>`:''}${got.length?`<div class="mgrid two">${got.slice(0,8).map(card).join('')}</div>`:''}`)}
let rbK=0;const back4=()=>{if($('app').classList.contains('big')){adv=1;go(4)}else render()};
function startRd(){if(busy()||S.rt<1)return;S.rt--;S.run++;dc(5);reset();mode='raid';rbK=rbI();depth=0;left=40;wkT=4;const B=RB[rbK],m=rdHp(0);mobs=[born(1,{k:B.k,hp:m,m,sp:2.6,g:0,raid:1,x:560,y:452})];toast(B.t+' '+B.n+' 출현!');flashy('#ff2010',.4)}
function rdPay(n){const r=rdR(n);S.gem+=r.gem;S.rs+=r.rs;S.kit+=r.kit;save();return rTxt(r)}
function rdEnd(){const n=depth,b=n>S.rb;S.rb=Math.max(S.rb,n);const B=RB[rbK];reset();const t=rdPay(n);back4();say(b?'최고 기록 달성!':'용 토벌 종료',`<div class="hero"><i class="p" data-i="${B.k}"></i></div><p>${B.n}의 비늘 <b>${n}단계</b> 파괴</p><p><b>${t}</b> 획득!</p>`)}
function idle(sec){const k=sec*Math.max(.2,Math.min(4,S.kps))*.5*BX('id')*(vipOn()?1.5:1),g=k*mobGold(S.stage)*goldX(),x=k*mobExp(S.stage)*expX();S.gold+=g;S.exp+=x;return[g,x]}
function quick(){if(S.qb<1)return;S.qb--;const[g,x]=idle(7200);save();render();say('보급 도착',`<div class="hero ic">${I('chest')}</div><p>2시간 치 모험 보상을 바로 받았습니다.</p><p><b>골드 ${fmt(g)}<br>경험치 ${fmt(x)}</b></p>`)}
function reroll(){const c=enC(),L=[0,1,2,3,4].filter(i=>enOpen(i)&&!S.en[i*3+2]);if(S.kit<c||!L.length)return;S.kit-=c;let hi=0;for(const i of L){let r=R()*100,g=1;while(g<6&&(r-=ENP[g-1])>=0)g++;S.en[i*3]=Math.floor(R()*EN.length);S.en[i*3+1]=g;hi=Math.max(hi,g)}bxC={};if(hi>3){stop();toast(GR[hi-1].n+' 옵션이 나왔습니다!');S.enb=Math.max(S.enb,hi)}save();render();return 1}
function labTick(){if(!S.lq[0]||Date.now()<S.lq[1])return;const i=S.lq[0]-1;S.lab[i]=Math.min(LBM,S.lab[i]+1);S.lq=[0,0];bxC={};toast('연구 완료: '+LB[i].n+' Lv.'+S.lab[i]);save();if(tab===0&&sub===4)render()}
/* 화면 조각 */
const bv=(k,v)=>BN[k]+' +'+(+v.toFixed(1))+'%';
const lockP=(k,t)=>`<div class="hero ic">${I(t)}<p>스테이지 ${OP[k]}에서 열립니다</p></div>`;
const vEn=()=>!opened('en')?lockP('en','kit'):`<div class="wal">${I('kit')}세공석 <b>${T(()=>fmt(S.kit))}</b><small>군주 첫 처치, 용 토벌, 일일 임무에서 획득</small></div>`+[0,1,2,3,4].map(i=>{const g=S.en[i*3+1],o=enOpen(i),l=S.en[i*3+2],c=g?GR[g-1].c:'#6a7982';return`<div class="eng ${o?'':'no'}" style="--c:${c}"><b>${o?g?GR[g-1].n:'비어 있음':'잠김'}</b><span>${o?g?bv(EN[S.en[i*3]][0],enVal(i)):'세공하면 옵션이 붙습니다':TIERS[i].s+' 후 해금'}</span>${o&&g?`<button class="lk ${l?'on':''}" data-lk="${i}" aria-pressed="${!!l}">${l?'고정됨':'고정'}</button>`:'<i></i>'}</div>`}).join('')+`<div class="tabs">${B(()=>'세공하기\n세공석 '+enC(),reroll,()=>S.kit>=enC()&&[0,1,2,3,4].some(i=>enOpen(i)&&!S.en[i*3+2]),'red',1)}</div><p class="note">고정하지 않은 옵션이 모두 바뀝니다. 고정 1개마다 비용이 10개씩 늘어납니다. 길게 누르면 연속으로 돌리고, 영웅 이상이 나오면 멈춥니다.<br>확률: ${ENP.map((p,i)=>GR[i].n+' '+p+'%').join(', ')}</p>`;
const hms=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+'시간 '+m+'분':m?m+'분 '+s%60+'초':s+'초'};
const vLab=()=>{if(!opened('lab'))return lockP('lab','lab');const q=S.lq[0],n=LB[q-1];return(q?`<div class="row now">${I(n.i)}<div><h3>${n.n}<small>Lv.${S.lab[q-1]+1} 연구 중</small></h3>${qbar(()=>1-(S.lq[1]-Date.now())/1000/lbT(q-1))}<p>${T(()=>'남은 시간 '+hms((S.lq[1]-Date.now())/1000))}</p></div>${B(()=>'즉시 완료\n보석 '+lbGem(),()=>{const c=lbGem();if(S.lq[0]&&S.gem>=c){S.gem-=c;S.lq[1]=0;labTick()}},()=>S.gem>=lbGem(),'red')}</div>`:`<p class="note">한 번에 한 가지를 연구합니다. 게임을 꺼 두어도 시간이 흐릅니다.</p>`)+LB.map((l,i)=>row(l.i,l.n,'Lv.'+S.lab[i]+(S.lab[i]>=LBM?' (최대)':''),bv(l.k,S.lab[i]*l.v)+(S.lab[i]<LBM?' → '+(+((S.lab[i]+1)*l.v).toFixed(1))+'%<br>'+hms(lbT(i)):''),B(()=>S.lab[i]>=LBM?'완료':'연구\n룬 '+lbC(i),()=>{const c=lbC(i);if(!S.lq[0]&&S.chip>=c&&S.lab[i]<LBM){S.chip-=c;S.lq=[i+1,Date.now()+lbT(i)*1000];save();render()}},()=>!S.lq[0]&&S.chip>=lbC(i)&&S.lab[i]<LBM))).join('')};
const vRl=()=>!opened('rl')?lockP('rl','r0'):`<div class="wal">${I('stone')}유물석 <b>${T(()=>fmt(S.rs))}</b><small>망자의 탑과 용 토벌에서 획득</small></div>`+RL.map((x,i)=>S.max<x.s?`<div class="row dim">${I(x.i)}<div><h3>???</h3><p>스테이지 ${x.s}에서 발굴</p></div><span></span></div>`:row(x.i,x.n,T(()=>'Lv.'+S.rl[i]),T(()=>bv(x.k,S.rl[i]*x.v)+(S.rl[i]<x.m?' → '+(+((S.rl[i]+1)*x.v).toFixed(1))+'%':' (최대)')),B(()=>S.rl[i]>=x.m?'완료':'유물석\n'+fmt(rlC(i)),()=>{const c=rlC(i);if(S.rs>=c&&S.rl[i]<x.m){S.rs-=c;S.rl[i]++;bxC={};return 1}},()=>S.rs>=rlC(i)&&S.rl[i]<x.m,'',1))).join('');
const cdRow=(n,ids,k,v,ic)=>{const o=ids.filter(i=>ic?S.gear[i]:S.ms[i]).length,ok=o===ids.length;return`<div class="cdx ${ok?'ok':''}"><h3>${n}<small>${ok?'완성':o+'/'+ids.length}</small></h3><div>${ids.map(i=>`<span class="${(ic?S.gear[i]:S.ms[i])?'':'no'}" style="--c:${ic?GR[i%7].c:gi(i).c}">${I(ic?SLOT[Math.floor(i/7)].i:'m'+i)}</span>`).join('')}</div><p>${bv(k,v)}</p></div>`};
const vCd=()=>`<p class="note">모으기만 하면 효과가 자동으로 적용됩니다. 장착하지 않아도 됩니다.</p><h2>특별 조합</h2><div class="cds">${CDS.map(([n,m,k,v])=>cdRow(n,m,k,v)).join('')}</div><h2>무기 단계 수집</h2><div class="cds">${CDG.map((v,g)=>cdRow(MG[g].n+' 무기',[0,1,2,3].map(q=>g*4+q),'atk',v)).join('')}</div><h2>장신구 세트</h2><div class="cds">${CDP.map((v,g)=>cdRow(GR[g].n+' 장신구',[g,7+g,14+g],'gd',v,1)).join('')}</div>`;
const vCh=()=>{const B_=RB[rbI()];return`<div class="big" style="background-image:linear-gradient(180deg,#0d0a0933,#0d0a09e8 78%),url(img/bg${B_.z}.webp)"><i class="p" data-i="${B_.k}"></i><h2>${B_.n}<small>${B_.t}</small></h2><p>40초 동안 용의 비늘을 최대한 많이 부수세요. 약점이 나타나면 직접 눌러 큰 피해를 줍니다. 나타나는 용은 매일 바뀝니다.</p><p><b>최고 ${S.rb}단계</b>, 남은 횟수 ${S.rt}/2<br>보상: 유물석, 세공석, 보석</p><div class="tabs">${B(()=>opened('rd')?'토벌하러 가기':'스테이지 '+OP.rd+' 해금',()=>{startRd();go2();big(1)},()=>opened('rd')&&S.rt>0&&!busy(),'red')}${B(()=>'소탕',()=>{if(S.rt<1||!S.rb)return;S.rt--;S.run++;dc(5);const t=rdPay(S.rb);render();say('소탕 완료',`<p>최고 기록 ${S.rb}단계 보상</p><p><b>${t}</b> 획득!</p>`)},()=>S.rt>0&&S.rb>0&&!busy())}</div></div>
<div class="big" style="background-image:linear-gradient(180deg,#0d0a0955,#0d0a09e8 78%),url(img/bg5.webp)"><i class="p" data-i="tower"></i><h2>망자의 탑<small>${S.tw+1}층 도전 중</small></h2><p>층마다 군주 하나를 30초 안에 쓰러뜨립니다. 이기면 바로 다음 층으로 올라가고, 횟수 제한이 없습니다.</p><p>다음 보상: <b>${rTxt(twR(S.tw+1))}</b><br>10층마다 무기 5개</p><div class="tabs">${B(()=>opened('tw')?'탑 도전':'스테이지 '+OP.tw+' 해금',()=>{startTw();go2();big(1)},()=>opened('tw')&&!busy(),'red')}</div></div>`};
const vAt=()=>`<div class="chap"><h2>출석 보상<small>${S.at}일째 출석</small></h2><p>7일마다 처음부터 다시 받습니다. 하루를 걸러도 이어집니다.</p></div><div class="att">${AT.map((r,i)=>{const n=S.ac?(S.at-1)%7:S.at%7,did=S.ac?i<=n:i<n,now=!S.ac&&i===n;return`<div class="${did?'did':now?'now':''}"><b>${i+1}일</b>${I(rIc(r))}<small>${did?'받음':rTxt(r)}</small></div>`}).join('')}</div>${B(()=>S.ac?'내일 다시 오세요':'오늘 보상 받기',()=>{if(S.ac)return;const r=AT[S.at%7];S.ac=1;S.at++;give(r);render()},()=>!S.ac,'red wide')}`;
const vAc=()=>`<div class="chap"><h2>${title()}<small>공적 ${acN()}점</small></h2><p>공적 1점마다 공격력 +2%. ${(n=>n?`다음 칭호 '${n[1]}'까지 ${n[0]-acN()}점`:'최고 칭호입니다')(TT.find(x=>x[0]>acN()))}</p></div>`+AC.map((a,i)=>`<div class="row ${acOk(i)?'now':''}">${I(a[3])}<div><h3>${a[0]}<small>${S.ach[i]}단계</small></h3>${qbar(()=>a[1]()/a[2](S.ach[i]))}<p>${T(()=>fmt(Math.min(a[1](),a[2](S.ach[i])))+' / '+fmt(a[2](S.ach[i])))}, 공적 1, 보석 100</p></div>${B(()=>acOk(i)?'받기':'진행 중',()=>{if(!acOk(i))return;S.ach[i]++;bxC={};give({gem:100});render()},()=>acOk(i),'red')}</div>`).join('');
const vPs=()=>{const a=Math.max(0,Math.min(PSN-8,S.ps-2));return`<div class="chap"><h2>원정 보상<small>최고 스테이지 ${S.max}</small></h2><p>10스테이지를 넘을 때마다 보상이 하나씩 열립니다.</p></div>${B(()=>psOk()?'모두 받기':S.ps>=PSN?'전부 받았습니다':`스테이지 ${(S.ps+1)*10}에서 열림`,()=>{const r={};while(psOk()){const p=PS(S.ps++);for(const k in p)r[k]=(r[k]||0)+p[k]}if(Object.keys(r).length){give(r);render()}},psOk,'red wide')}<div class="pss">${Array.from({length:8},(_,j)=>a+j).map(i=>`<div class="${i<S.ps?'did':S.max>=(i+1)*10?'now':''}"><b>${(i+1)*10}</b>${I(rIc(PS(i)))}<span>${rTxt(PS(i))}</span><small>${i<S.ps?'받음':S.max>=(i+1)*10?'수령 가능':'잠김'}</small></div>`).join('')}</div>`+ppRow()};


