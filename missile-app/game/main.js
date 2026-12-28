/* 입력 */
let held=0,ht,hi;const stop=()=>{clearTimeout(ht);clearInterval(hi)};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-hold]');held=0;stop();if(b){const f=acts[b.dataset.a];ht=setTimeout(()=>{held=1;hi=setInterval(()=>{f();refresh()},70)},350)}if(S.snd){ac=ac||new AudioContext();ac.resume()}});
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,stop);
$('panel').addEventListener('scroll',stop);$('gcv').addEventListener('click',gSkip);document.addEventListener('contextmenu',e=>{if(!e.target.closest('textarea'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.a){if(!held)acts[d.a]();held=0;refresh()}else if(d.tab){const i=+d.tab;if(i===tab&&!$('app').classList.contains('big'))big(1);else go(i)}else if(d.shp){shp=+d.shp;render();$('panel').scrollTop=0}else if(d.adv){adv=+d.adv;render();$('panel').scrollTop=0}else if(d.slot){slS=+d.slot;render()}else if(d.eq){const i=+d.eq,o=S.sd.indexOf(i);if(o>=0)slS=o;else{S.sd[slS]=i;slS=(slS+1)%5}save();render()}else if(d.lk){const i=+d.lk*3+2;S.en[i]=S.en[i]?0:1;save();render()}else if(b.id==='zoom')big(!$('app').classList.contains('big'));else if(b.id==='spd'){const n=SPO.filter(x=>S.max>=x).length;if(n<3&&S.spd===n-1)toast(`×${SPD[n]} 속도는 스테이지 ${SPO[n]}에서 열립니다`);S.spd=(S.spd+1)%n;refresh()}else if(d.sub){sub=+d.sub;render()}else if(d.han){han=+d.han;render();$('panel').scrollTop=0}else if(d.pin)brief(+d.pin);else if(d.nat){pk=+d.nat;drawPick()}else if(b.id==='go')setJob();else if(d.evo)evo(+d.evo);else if(b.id==='nch'){$('modal').hidden=true;openPick()}else if(d.ms)info(+d.ms);else if(d.mul){mul=+d.mul;render()}else if(d.sk){const i=S.sd[+d.sk];if(S.tier<SK[i].t)toast(`${SK[i].n}: ${SK[i].t}차 전직 후 쓸 수 있습니다`);else cast(i)}
 else if('close'in d)$('modal').hidden=true;else if(b.id==='auto'){S.auto=S.auto?0:1;refresh()}else if(b.id==='menu')settings();
 else if(b.id==='boss'&&mode==='tw')twEnd();else if(b.id==='boss'){S.farm=0;reset();boss();refresh()}
 else if(b.id==='ult'){if(ultC<=0&&near())fireUlt(S.eq-20)}else if(b.id==='gskip')gSkip();
 else if(b.id==='quest'){if(qMain())claimMain();else{qs=0;go(6)}refresh()}
 else if(b.id==='qbtn'){qs=qMain()?0:qDay()?1:!S.ac?2:AC.some((_,i)=>acOk(i))?3:psOk()?4:qs;go(6)}else if(d.qs){qs=+d.qs;render();$('panel').scrollTop=0}else if(d.dm)claimBox(+d.dm);});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(gc)gc.done?gClose():gSkip();else $('modal').hidden=true}});

function away(sec){if(sec<60)return;sec=Math.min(sec,OFF_MAX*(vipOn()?2:1));const[g,x]=idle(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);say('어서 오세요, 횃불지기님',`<p>${h?h+'시간 ':''}${m}분 동안 기사단이 불을 지켰습니다.</p><p><b>골드 ${fmt(g)}<br>경험치 ${fmt(x)}</b></p>`,'받기')}
const daily=()=>{const d=today();if(S.day!==d){S.day=d;S.tix=[2,2,2,2,2,2];S.rt=2;S.qb=2;S.ac=0;S.dc.fill(0);S.dg.fill(0);S.dm.fill(0);S.dc[0]=1;shopDay(1)}else shopDay(0)};
let prev=0,ui=0,sv=0;
function frame(n){requestAnimationFrame(frame);let dt=(n-prev)/1000;prev=n;if(!$('pick').hidden){poster(n/1000);return}if(dt>60){away(dt);dt=.016}dt=Math.min(dt,.1);const v=SPD[S.spd];for(let k=0;k<v;k++)step(dt);if(gc)drawG(dt);else draw();ui+=dt;sv+=dt;if(ui>.15){ui=0;refresh()}if(sv>10){sv=0;daily();save()}}
/* 늘 같은 아이콘 */
{const st=document.createElement('style'),q={hp:'xhp',gold:'xgold',gem:'xgem',chip:'xrune',exp:'xexp',quest:'xquest',chest:'xchest',shop:'xchest',raid:'xraid',tower:'xtower',trophy:'xtrophy',lab:'xlab',kit:'xkit',map:'xmap',cal:'xcal',book:'xbook',glove:'xglove',neck:'xneck',ring:'xring',stone:'xstone',torch:'xtorch',d0:'qd0',d1:'qd1'};for(let i=0;i<10;i++)q['r'+i]='xr'+i;for(let i=1;i<7;i++)q['g'+i]='xg'+i;for(let i=0;i<4;i++)q['p'+i]='qp'+i;st.textContent=Object.entries(q).map(a=>icoCss(...a)).join('');document.head.append(st)}
async function boot(d){let g=d&&d.v===1?d:null;if(!g)try{g=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 const j=JOBS[Math.min(2,Math.max(0,((g&&g.job)||1)-1))].c,z=Math.floor((Math.max(1,(g&&g.stage)||1)-1)/20)%6,q=[...new Set(['bg'+z,'bg0',...ZN[z].mb,ZN[z].bs[0],j+Math.min(4,(g&&g.job&&g.tier)||0),'x0','x2',...['xhp','xgold','xgem','xrune','xquest','xmap','xchest'],...(g&&g.job?[]:['k0','m0','a0','qk2','qm2','qa2'])])];let n=0;
 await Promise.race([Promise.all([document.fonts?document.fonts.load('12px GM','횃').catch(()=>{}):0,...q.map(k=>ready(k).then(()=>{n++;$('ldB').style.transform=`scaleX(${n/q.length})`}))]),new Promise(r=>setTimeout(r,20000))]);start(d);$('load').classList.add('off');setTimeout(()=>$('load').remove(),500);
 const mine=[0,1,2,3,4].map(i=>j+i),rest=[...new Set([...mine,'ice','rock','holy','blade','pil','met','chest',...Object.keys(MF)])].filter(k=>!IM[k]);const pump=async()=>{while(rest.length)await ready(rest.shift())};pump();pump();pump()}
function start(d){let g=d&&d.v===1?d:null;if(!g)try{g=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(g){try{if(!g.job&&g.nat)localStorage.setItem(KEY+'-old',JSON.stringify(g))}catch(e){}S=sane(merge(fresh(),g))}applyJob();daily();fit();reset();render();if(!S.job)openPick();if(g&&S.job)away((Date.now()-S.last)/1000);prev=performance.now();requestAnimationFrame(frame);clInit()}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const hot=window.claude?.hot;hot?.snapshot?.(()=>{S.last=Date.now();return S});
if(hot?.ready)hot.ready(boot);else boot(hot?.data??{});
