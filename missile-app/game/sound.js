/* 소리 */
let ac,lastS=0;const sfx=(f,d)=>{if(!S.snd||!ac||ac.currentTime-lastS<.05)return;lastS=ac.currentTime;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(40,ac.currentTime+d);g.gain.setValueAtTime(.04,ac.currentTime);g.gain.linearRampToValueAtTime(0,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)};

const boom=(f,d)=>{if(!S.snd||!ac)return;const n=ac.currentTime,b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*(1-i/q.length)**2;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;l.type='lowpass';l.frequency.value=f*8;g.gain.value=.25;s.connect(l).connect(g).connect(ac.destination);s.start(n)};

