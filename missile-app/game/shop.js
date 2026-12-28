/* ───── 상점 ─────
   시험 운영: PAY.test가 켜져 있으면 결제 없이 바로 지급한다. 실제 결제를 붙일 때는 PAY.buy가 결제 결과를 돌려주게 바꾼다 */
const PAY={test:true,buy:async()=>true};
const won=n=>'₩'+n.toLocaleString('ko-KR'),LIM={once:'1회 한정',day:'매일',week:'매주',month:'매월'};
/* 순서가 저장 데이터의 번호이므로 새 상품은 맨 뒤에만 추가 */
const PR=[
 {n:'새내기 모험가 패키지',p:1200,l:'once',c:1,im:'m9',g:2,r:{gem:1000,m:10,chip:30}},
 {n:'횃불지기 성장 패키지',p:5900,l:'once',c:1,s:20,im:'m15',g:3,r:{gem:3000,kit:200,rs:200,chip:60}},
 {n:'강철 의지 패키지',p:12000,l:'once',c:1,s:50,im:'m18',g:4,r:{gem:6500,m:30,kit:400,rs:400}},
 {n:'용 사냥꾼 패키지',p:29000,l:'once',c:1,s:90,im:'m22',g:5,r:{gem:15000,m:60,kit:900,rs:900,chip:300}},
 {n:'전설 무기 선택권',p:14900,l:'month',c:3,im:'m19',g:4,sel:16,d:'전설 무기 4종 중 하나를 직접 고릅니다.'},
 {n:'신화 무기 선택권',p:49000,l:'month',c:1,im:'m23',g:5,sel:20,d:'신화 무기 4종 중 하나를 직접 고릅니다.'},
 {n:'오늘의 특가',p:1200,l:'day',c:1,im:'chest',g:1,r:{gem:300,p:5,kit:30}},
 {n:'주간 보급 상자',p:5900,l:'week',c:2,im:'chest',g:3,r:{gem:1500,m:11,p:11,rs:100}},
 {n:'월간 원정 물자',p:19900,l:'month',c:1,im:'chest',g:4,r:{gem:6000,m:33,p:33,kit:300,rs:300}},
 {n:'보석 한 줌',p:1200,gm:300,i:'g1'},{n:'보석 더미',p:5900,gm:1600,i:'g2'},{n:'보석 무더기',p:12000,gm:3400,i:'g3'},
 {n:'보석 산',p:29000,gm:9000,i:'g4'},{n:'보석 보관함',p:59000,gm:19500,i:'g5'},{n:'보석 마차',p:119000,gm:42000,i:'g6'},
 {n:'30일 보급 카드',p:5900,k:'card'},{n:'기사단장 특권 30일',p:12000,k:'vip'},{n:'프리미엄 원정 패스',p:9900,l:'once',c:1,k:'pass'}];
const DAY=864e5,cardOn=()=>S.card>Date.now(),vipOn=()=>S.vip>Date.now(),leftD=t=>Math.max(0,Math.ceil((t-Date.now())/DAY)),CARD={gem:200,kit:20};
const cardOk=()=>cardOn()&&S.cdy!==today(),PP=i=>({gem:200+Math.floor(i/5)*50,...(i%2?{m:3+Math.floor(i/6)}:{kit:40+Math.floor(i/5)*10,rs:30})}),ppN=()=>Math.min(PSN,Math.floor(S.max/10)),ppOk=()=>S.pp>0&&S.pc<ppN();
const wkId=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/DAY+3)/7|0,moId=()=>{const d=new Date();return d.getFullYear()*12+d.getMonth()};
const clrL=l=>PR.forEach((p,i)=>{if(p.l===l)S.by[i]=0});
function shopDay(nd){if(nd){clrL('day');S.ex.fill(0);if(vipOn())S.qb+=2}if(S.byw!==wkId()){S.byw=wkId();clrL('week')}if(S.bym!==moId()){S.bym=moId();clrL('month')}}
const canBuy=i=>{const p=PR[i];return!p.l||S.by[i]<p.c},x2=i=>PR[i].gm&&!S.by[i];
/* 지급: 재화는 바로 더하고, 무기와 장신구는 뽑기 결과로 돌려준다 */
const payR=r=>{const o={};for(const k in r)if(k!=='m'&&k!=='p')o[k]=r[k];for(const k in o)S[k]+=o[k];return[...(r.m?gainM(r.m).map(mItem):[]),...(r.p?gainP(r.p).map(pItem):[])]};
const chips=r=>`<div class="rch">${[['gem','보석'],['m','무기'],['p','장신구'],['chip','룬'],['kit','세공석'],['rs','유물석']].filter(([k])=>r[k]).map(([k,n])=>`<span>${I(k==='m'?'atk':k==='p'?'ring':k==='rs'?'stone':k)}<b>${r[k].toLocaleString('ko-KR')}${k==='m'||k==='p'?'개':''}</b><small>${n}</small></span>`).join('')}</div>`;
const what=i=>{const p=PR[i];return p.r?chips(p.r):p.gm?chips({gem:p.gm*(x2(i)?2:1)}):p.sel?`<p>${p.d}</p>`:`<p>${INF[p.k].map(x=>x).join('<br>')}</p>`};
const INF={card:['바로 보석 500','30일 동안 매일 보석 200, 세공석 20'],vip:['골드와 경험치 +20%','방치 보상 +50%, 최대 16시간까지 쌓임','깜짝 보급 하루 2회 추가'],pass:['10스테이지마다 보상을 하나씩 더 받음','이미 넘은 스테이지 보상도 모두 받음']};
function ask(i){if(!canBuy(i))return;const p=PR[i];say(p.n,`${p.sel?`<p>${p.d}</p><div class="sel">${[0,1,2,3].map(q=>`<button class="mc g${p.sel/4}" style="--c:${MG[p.sel/4].c}" data-pk="${p.sel+q}" aria-pressed="false">${I('m'+(p.sel+q))}<b>${MS[p.sel+q].n}</b><small>${S.ms[p.sel+q]?'보유 중':'미보유'}</small></button>`).join('')}</div>`:what(i)}<p class="price">${won(p.p)}</p>${PAY.test?'<p class="tst">시험 운영 중이라 결제되지 않고 바로 지급됩니다.</p>':''}<button class="btn red" id="pay">${PAY.test?'결제 없이 받기':'구매하기'}</button>`,'취소');
 let pk=0;const b=$('pay');if(p.sel){b.disabled=true;$('box').querySelectorAll('[data-pk]').forEach(e=>e.onclick=()=>{pk=+e.dataset.pk;b.disabled=false;$('box').querySelectorAll('[data-pk]').forEach(o=>{o.classList.toggle('on',o===e);o.setAttribute('aria-pressed',o===e)})})}
 b.onclick=async()=>{b.disabled=true;if(await PAY.buy(p,i))deliver(i,pk);else b.disabled=false}}
function deliver(i,pk){if(!canBuy(i))return;const p=PR[i],dbl=x2(i),was=S.by[i];let it=[],msg='';S.by[i]=was+1;S.won+=p.p;
 if(p.r){it=payR(p.r);msg=chips(p.r)}else if(p.gm){const g=p.gm*(dbl?2:1);S.gem+=g;msg=chips({gem:g})}
 else if(p.sel){if(S.ms[pk])S.md[pk]++;else S.ms[pk]=1;it=[mItem(pk)]}
 else if(p.k==='card'){S.card=Math.max(Date.now(),S.card)+30*DAY;S.gem+=500;msg='<p>보석 500을 받았습니다. 매일 상점에서 보급을 받으세요.</p>'}
 else if(p.k==='vip'){const on=vipOn();S.vip=Math.max(Date.now(),S.vip)+30*DAY;if(!on)S.qb+=2;msg='<p>특권이 켜졌습니다. 깜짝 보급도 2회 늘었습니다.</p>'}
 else if(p.k==='pass'){S.pp=1;msg='<p>원정 보상 아래에서 프리미엄 보상을 받으세요.</p>'}
 bxC={};save();render();const fin=()=>say('구매 완료',`<p><b>${p.n}</b></p>${msg}`);if(it.length){$('modal').hidden=true;gacha(it.slice(0,60),null,0);if(p.r)toast(rTxt({...p.r,m:0,p:0})+' 획득')}else fin()}
const ppRow=()=>{const n=S.pp?S.pc:0,sum={};for(let i=n;i<Math.max(n+1,ppN())&&i<PSN;i++){const r=PP(i);for(const k in r)sum[k]=(sum[k]||0)+r[k]}
 return`<div class="pkg g5" style="--c:#ffd24a"><h3>프리미엄 원정 보상<small>${S.pp?`${S.pc}/${PSN} 받음`:'패스 필요'}</small></h3>${S.pc>=PSN?'<p>모든 보상을 받았습니다.</p>':`<p>${ppN()>n?`지금 받을 수 있는 보상 ${ppN()-n}단계`:`스테이지 ${(n+1)*10}에서 열리는 보상`}</p>`+chips(sum)}${S.pp?B(()=>S.pc>=PSN?'전부 받았습니다':ppOk()?'모두 받기':`스테이지 ${(S.pc+1)*10}에서 열림`,()=>{const r={};while(ppOk()){const q=PP(S.pc++);for(const k in q)r[k]=(r[k]||0)+q[k]}if(!Object.keys(r).length)return;const it=payR(r);save();render();if(it.length)gacha(it.slice(0,60),null,0);else toast(rTxt(r)+' 획득')},ppOk,'red wide'):B(()=>won(PR[17].p),()=>ask(17),()=>1,'red wide')}</div>`};
const EXC=[['gold','골드 2시간 치',100,3,()=>{const g=S.gold;const[a,x]=idle(7200);S.exp-=x;return'골드 '+fmt(a)}],['exp','경험치 2시간 치',100,3,()=>{const[a,x]=idle(7200);S.gold-=a;return'경험치 '+fmt(x)}],['kit','세공석 50개',150,5,()=>{S.kit+=50;return'세공석 50'}],['chip','룬 20개',200,5,()=>{S.chip+=20;return'룬 20'}],['stone','유물석 40개',200,5,()=>{S.rs+=40;return'유물석 40'}]];
let shp=0;const SHT=['뽑기','추천','보석','정기권','교환'];
const pkg=i=>{const p=PR[i],lk=p.s&&S.max<p.s;return`<div class="pkg g${p.g} ${canBuy(i)?'':'sold'}" style="--c:${MG[p.g].c}"><em>${LIM[p.l]}${p.l==='once'?'':` ${p.c-S.by[i]}/${p.c}`}</em>${I(p.im)}<h3>${p.n}</h3>${p.r?chips(p.r):`<p>${p.d}</p>`}${B(()=>lk?`스테이지 ${p.s}에서 열림`:canBuy(i)?won(p.p):'구매 완료',()=>ask(i),()=>!lk&&canBuy(i),'red wide')}</div>`};
const shopV=draw=>{let h=`<div class="tabs t5">${SHT.map((n,i)=>`<button data-shp="${i}" class="${i===shp?'on':''}">${n}</button>`).join('')}</div>`;if(!shp)return h+draw();
 if(PAY.test&&shp<4)h+=`<div class="tstb"><b>시험 운영 중</b><span>결제 없이 바로 지급됩니다.<br>지금까지 받은 상품 ${won(S.won)}어치</span>${B(()=>'구매 횟수\n초기화',()=>{S.by.fill(0);S.won=0;save();render();toast('다시 구매할 수 있습니다. 받은 물품은 그대로입니다')},()=>S.won>0)}</div>`;
 if(shp===1){const o=[0,1,2,3].filter(i=>canBuy(i));h+=(o.length?'<h2>한정 패키지</h2>'+o.map(pkg).join(''):'')+'<h2>기간 상품</h2>'+[6,7,8].map(pkg).join('')+'<h2>무기 선택권</h2>'+[4,5].map(pkg).join('')+'<p class="note">패키지에 든 무기와 장신구의 확률은 뽑기 탭의 확률과 같습니다.</p>'}
 if(shp===2)h+=`<p class="note">상품마다 처음 한 번은 보석을 2배로 받습니다.</p><div class="gms">${[9,10,11,12,13,14].map(i=>`<div class="${x2(i)?'x2':''}">${x2(i)?'<em>첫 구매 2배</em>':''}${I(PR[i].i)}<b>${T(()=>(PR[i].gm*(x2(i)?2:1)).toLocaleString('ko-KR'))}</b><small>${PR[i].n}</small>${B(()=>won(PR[i].p),()=>ask(i),()=>1,'red')}</div>`).join('')}</div>`;
 if(shp===3)h+=[15,16].map(i=>{const p=PR[i],c=p.k==='card',on=c?cardOn():vipOn();return`<div class="pkg g${c?2:4}" style="--c:${c?'#4aa8ff':'#ffb347'}">${on?`<em>${leftD(c?S.card:S.vip)}일 남음</em>`:''}${I(c?'cal':'trophy')}<h3>${p.n}</h3><p>${INF[p.k].join('<br>')}</p>${c&&on?B(()=>cardOk()?'오늘 보급 받기':'내일 다시 받을 수 있습니다',()=>{if(!cardOk())return;S.cdy=today();payR(CARD);save();render();toast('보석 200, 세공석 20 획득')},cardOk,'wide'):''}${B(()=>won(p.p)+(on?' (30일 연장)':''),()=>ask(i),()=>1,'red wide')}</div>`}).join('')+ppRow();
 if(shp===4)h+='<p class="note">보석으로 재료를 바꿉니다. 횟수는 매일 새로 채워집니다.</p>'+EXC.map(([ic,n,c,m,f],i)=>row(ic,n,T(()=>`오늘 ${m-S.ex[i]}/${m}`),'보석 '+c,B(()=>S.ex[i]<m?'교환':'완료',()=>{if(S.gem<c||S.ex[i]>=m)return;S.gem-=c;S.ex[i]++;const t=f();save();render();toast(t+' 획득')},()=>S.gem>=c&&S.ex[i]<m))).join('');
 return h};
