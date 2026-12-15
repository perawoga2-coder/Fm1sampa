/* Master Hip: game logic (maze, boss-house fights, alley fight, archery). Rendering lives in the mh-*.js view files. */
"use strict";
const T=24,W=44,H=32,TUN=-99,HH=10,OY=10;
const ZHX=19,ZHY=15,STX=19,STY=26,ZHB={x0:16,x1:22,y0:13,y1:17};   // shrine (zombie house) centre, hero start, shrine box
const ROWS=[
"ttttttttttttttttttttttttttttttttttttwwwttttt",
"ttttttttttttttttttttttttttttttttttttwwwttttt",
"ttttttttttttttttttttttttttttttttttttwwwttttt",
"ttt,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,===,,,tt",
"ttt,o,...,.,...,.,...,.,...,.,...,o,===,.,tt",
"ttt,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,===,,,tt",
"ttt,.,############.,.############,.,www,.,tt",
"ttt,.,############,.,############,.,www,.,tt",
"ttt,.,##yyyyyyyy##.,.##yyyyyyyy##,.,www,.,tt",
"ttt,,,##yyyy######,,,######yyyy##,,,www,,,tt",
"ttt,.,##yyyy######...######yyyy##,.,www,.,tt",
"ttt,,,##yyyy##,,,,,,,,,,,##yyyy##,,,www,,,tt",
"ttt,.,########.y.,.,.,.y.########,.,www,.,tt",
"ttt,.,########,,.,,.,,.,,########,.,www,.,tt",
"ttt,o,.,.,.,.,.,.##-##.,.,.,.,.,.,o,www,.,tt",
"ttt,,,,,,,,,,,,,,#GGG#,,,,,,,,,,,,,,www,,,tt",
"ttt,.,...,.,...,.#####.,...,.,...,.,www,.,tt",
"ttt,,,########,,,,,,,,,,,########,,,www,,,tt",
"ttt,.,########.y.,.,.,.y.########,.,www,.,tt",
"ttt,.,##yyyy##,,.,,.,,.,,##yyyy##,.,www,.,tt",
"ttt,.,##yyyy######.,.######yyyy##,.,www,.,tt",
"ttt,,,##yyyy######,,,######yyyy##,,,www,,,tt",
"ttt,.,##yyyyyyyy##...##yyyyyyyy##,.,www,.,tt",
"ttt,,,############,,,############,,,www,,,tt",
"ttt,.,############,,,############,.,www,.,tt",
"ttt,.,,.,,.,,.,,,,,,,,,,,.,,.,,.,,.,===,.,tt",
"ttt,o,.,.,.,.,.,,,,,,,,,.,.,.,.,.,o,===,.,tt",
"ttt,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,===,,,tt",
"ttttttttttttttttttttttttttttttttttttwwwttttt",
"ttttttttttttttttttttttttttttttttttttwwwttttt",
"ttttttttttttttttttttttttttttttttttttwwwttttt",
"ttttttttttttttttttttttttttttttttttttwwwttttt"];
const UP={x:0,y:-1},LEFT={x:-1,y:0},DOWN={x:0,y:1},RIGHT={x:1,y:0},DIRS=[UP,LEFT,DOWN,RIGHT];
const $=id=>document.getElementById(id);
const msg=$("msg");
function hash(a,b){let h=(a*374761393+b*668265263)^0x5bd1e995;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296}
const KIND=(x,y)=>(y<0||y>=H||x<0||x>=W)?"t":ROWS[y][x];   // raw map letter: # building, y courtyard, w water, t forest, , street, = bridge
const ch=(x,y)=>{const c=KIND(x,y);return "#ywt".includes(c)?"#":(c===","||c==="=")?" ":c};
const isW=(x,y)=>ch(x,y)==="#";
let pel,pelLeft,score=0,hi=0,lives=3,level=1,state="title",stateT=0,modeIdx=0,modeT=0,frT=0,combo=0,flashT=0,hitStop=0,popups=[],extra=false,time=0;
try{hi=+localStorage.getItem("mh_jz_hi")||0}catch(e){}
const LV0=3;   // chapter 1 starts two levels harder than the old version
const MODES=[["scatter",6],["chase",18],["scatter",5],["chase",20],["scatter",4],["chase",1e9]];
const P={};let J=[];
function dirEq(a,b){return a&&b&&a.x===b.x&&a.y===b.y}
function mk(x,y){return{cx:x,cy:y,tx:x,ty:y,p:0,x:x,y:y,dir:null,moving:false}}
function newLevel(){itemReset();
  pel=[];pelLeft=0;
  for(let y=0;y<H;y++){pel.push([]);for(let x=0;x<W;x++){const c=ch(x,y);const v=c==="."?1:c==="o"?2:0;pel[y].push(v);if(v)pelLeft++}}
  DOORS.forEach(d=>{if(pel[d.y][d.x]){pel[d.y][d.x]=0;pelLeft--}});
}
function resetActors(){warpReset();cut=null;breathT=0;breathG=0;hideCG();
  Object.assign(P,mk(STX,STY),{want:null,dir:LEFT,alive:true,chew:0,dieT:0});
  const hop=Math.max(.17,.26-.012*(level-1));
  const defs=[[ZHX,ZHY-2,"scatter",0],[ZHX-1,ZHY,"house",2.5],[ZHX,ZHY,"house",6],[ZHX+1,ZHY,"house",10]];
  const V=[{skin:"#7f88d8",legs:"#cfd3ff",p:["#2b4ccc","#d83a32","#6a2fa8"],tas:["#d83a3a","#3a7ad8"],vein:"#a24bff"},
           {skin:"#7fb89a",legs:"#cfe8d8",p:["#e8b020","#2fa86a","#2b4ccc"],tas:["#3ad89a","#d8d03a"],vein:"#3aff9a"},
           {skin:"#c88ac8",legs:"#f0d0f0",p:["#e87a2b","#ff5ca8","#2b4ccc"],tas:["#ff5ca8","#ffd03a"],vein:"#ff3ab8"},
           {skin:"#7fc8d8",legs:"#d8f4ff",p:["#f0f0f0","#2fb8d8","#6a2fa8"],tas:["#3ad8ff","#f06a3a"],vein:"#3affff"}];
  J=defs.map((d,i)=>Object.assign(mk(d[0],d[1]),{id:i,mode:d[2],timer:d[3]+(level>3?-1:0),fr:false,rest:0,hop,reverse:false,v:V[i],dir:i===0?LEFT:null,bob:0,stun:0,hold:0,rev:0}));
  modeIdx=0;modeT=MODES[0][1];frT=0;combo=0;
}
const FSE=document.documentElement,reqFS=FSE.requestFullscreen||FSE.webkitRequestFullscreen,exitFS=document.exitFullscreen||document.webkitExitFullscreen;
const inFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function goFull(){try{if(reqFS&&!inFS()){const p=reqFS.call(FSE);if(p&&p.catch)p.catch(()=>{})}}catch(e){}}
function fsBtn(){$("fs").hidden=!reqFS||inFS();layout()}
$("fs").addEventListener("pointerdown",e=>{e.stopPropagation()});
$("fs").onclick=e=>{e.stopPropagation();goFull()};
["fullscreenchange","webkitfullscreenchange"].forEach(ev=>document.addEventListener(ev,fsBtn));
function startGame(){startChapter(1,startIntro)}
function beginGame(){goFull();cleared=[false,false,false,false];F=null;END=null;FP=null;ctlLabels("maze");score=0;lives=3;level=LV0;extra=false;newLevel();resetActors();setState("ready");updHud();operaStart()}
function setState(s){state=s;stateT=0;const b=document.body.classList;
  b.toggle("fighting",s==="fight"||s==="fp"||s==="arch");
  ["maze","fight","fp","arch"].forEach(m=>b.toggle("m-"+m,(m==="maze"&&(s==="play"||s==="ready"||s==="paused"||s==="dying"||s==="clear"))||(m==="fight"&&s==="fight")||(m==="fp"&&s==="fp")||(m==="arch"&&s==="arch")));
  b.toggle("s-title",s==="title"||s==="gameover"||s==="paused");b.toggle("s-cine",s==="intro"||s==="chap"||s==="ending");
  try{layout()}catch(e){}
  musSync();if(cut&&cgActive){try{if(s==="paused")cgActive.pause();else if(s==="play"){const q=cgActive.play();if(q&&q.catch)q.catch(()=>{})}}catch(e){}}
  if(s==="title")msg.innerHTML='<span class="t">MASTER HIP</span><span class="u">RUN FROM THE BITING ZOMBIES</span><span class="s">TAP OR PRESS ANY KEY TO START</span><span class="s2">HAVE A CODE? USE THE CODE BUTTON</span>';
  else if(s==="ready")msg.innerHTML='<span class="t2">READY</span>';
  else if(s==="gameover")msg.innerHTML='<span class="t">GAME OVER</span><span class="u">SCORE '+score+'</span><span class="s">TAP TO PLAY AGAIN</span>';
  else if(s==="clear")msg.innerHTML='<span class="t2">LEVEL CLEAR</span>';
  else if(s==="paused")msg.innerHTML='<span class="t2">PAUSED</span><span class="s">TAP TO RESUME</span>';
  else msg.innerHTML="";
  msg.classList.toggle("hide",!msg.innerHTML);
}
function updHud(){$("sc").textContent=score;$("hi").textContent=hi;$("lv").textContent=level;$("lives").textContent="♥".repeat(Math.max(0,lives))}
function addScore(n){const before=score;score+=n;if(score>hi){hi=score;try{localStorage.setItem("mh_jz_hi",hi)}catch(e){}}if(!extra&&before<10000&&score>=10000){extra=true;lives++;beep(900,.25,"square",.05,600)}updHud()}
/* ---------- audio ---------- */
let ac=null,sndOn=true,musOn=true;
function AC(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();return ac}
function beep(f,d,type="square",v=.04,slide=0,delay=0){if(!sndOn)return;try{const c=AC(),o=c.createOscillator(),gn=c.createGain(),t=c.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(Math.max(30,f+slide),t+d);gn.gain.setValueAtTime(v*2,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(c.destination);o.start(t);o.stop(t+d)}catch(e){}}
/* music: the Maker Hip track, looped, 15% */
const mus=new Audio("music.mp3");mus.loop=true;mus.volume=.15;mus.preload="auto";
function musSync(){const want=sndOn&&musOn&&(state==="ready"||state==="play"||state==="dying"||state==="clear"||state==="fight"||state==="fp"||state==="arch"||state==="chap"||state==="intro"||state==="ending");try{if(want){const p=mus.play();if(p&&p.catch)p.catch(()=>{})}else mus.pause()}catch(e){}}
/* heartbeat: lub-dub, resting rate ~68 bpm, up to ~120 when a zombie is close */
function thump(f,vol,dur,delay){if(!sndOn)return;try{const c=AC(),t=c.currentTime+delay,mk=(fr,ty,v,d)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(fr*1.6,t);o.frequency.exponentialRampToValueAtTime(fr,t+.05);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05)};mk(f,"sine",vol,dur);mk(f*2,"triangle",vol*.55,dur*.7)}catch(e){}}
function heartbeat(bpm){const k=60/bpm;thump(62,.9,.22,0);thump(78,.62,.18,Math.min(.34,k*.4))}
let hbT=0;
function heartTick(dt){if(state!=="play"||!sndOn){hbT=0;return}hbT-=dt;if(hbT>0)return;let dm=99;J.forEach(j=>{if((j.mode==="chase"||j.mode==="scatter")&&!j.fr)dm=Math.min(dm,Math.hypot(j.x-P.x,j.y-P.y))});const dg=frT>0?0:Math.max(0,Math.min(1,1-dm/11)),bpm=68+52*dg;heartbeat(bpm);hbT=60/bpm}
/* Chinese opera percussion + falsetto, synthesised */
function gong(f,d,vol,bend,delay,ratios){if(!sndOn)return;try{const c=AC(),t=c.currentTime+delay;(ratios||[1,1.52,2.31,3.1]).forEach((r,i)=>{const o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.setValueAtTime(f*r*(1-bend*.5),t);o.frequency.exponentialRampToValueAtTime(Math.max(40,f*r*(1+bend)),t+d*.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol/(1+i*.6),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d/(1+i*.4));o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05)})}catch(e){}}
function cymbal(d,vol,delay){if(!sndOn)return;try{const c=AC(),t=c.currentTime+delay,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type="bandpass";f.frequency.value=6500;f.Q.value=.7;g.gain.value=vol;s.connect(f).connect(g).connect(c.destination);s.start(t)}catch(e){}}
function voice(f0,f1,d,vol,delay){if(!sndOn)return;try{const c=AC(),t=c.currentTime+delay,o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),g=c.createGain(),b1=c.createBiquadFilter(),b2=c.createBiquadFilter();o.type="sawtooth";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d*.7);lfo.frequency.value=6;lg.gain.value=f1*.025;lfo.connect(lg).connect(o.frequency);b1.type="bandpass";b2.type="bandpass";b1.Q.value=5;b2.Q.value=6;b1.frequency.setValueAtTime(320,t);b1.frequency.linearRampToValueAtTime(800,t+d*.5);b2.frequency.setValueAtTime(2300,t);b2.frequency.linearRampToValueAtTime(1250,t+d*.5);const m=c.createGain();m.gain.value=1;o.connect(b1);o.connect(b2);b1.connect(g);b2.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.06);g.gain.setValueAtTime(vol,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(c.destination);o.start(t);lfo.start(t);o.stop(t+d+.05);lfo.stop(t+d+.05)}catch(e){}}
const BIG=[1,1.37,1.9,2.6,3.4];
function operaStart(){gong(620,.5,.2,.35,0);gong(700,.5,.2,.35,.22);gong(780,.5,.2,.35,.44);gong(120,1.8,.35,-.05,.7,BIG);cymbal(.5,.3,.7);voice(500,900,.8,.1,.95)}
function operaPower(){gong(130,1.2,.3,-.04,0,BIG);cymbal(.4,.28,0);gong(720,.35,.18,.4,.25);voice(560,980,.6,.09,.3)}
function operaGhost(){gong(760,.4,.22,.45,0);cymbal(.25,.22,.02);gong(900,.35,.18,.4,.14)}
function operaDie(){gong(110,2.2,.38,-.12,0,BIG);cymbal(.8,.25,0);voice(900,300,1.1,.1,.15)}
function operaClear(){[0,.14,.28,.42].forEach((d,i)=>gong(640+i*60,.3,.18,.4,d));gong(130,1.8,.32,-.03,.6,BIG);cymbal(.6,.28,.6);voice(520,1000,.9,.1,.75)}

/* ---------- custom soundtrack (recorded sounds) + synthesized chapter-3 sounds ---------- */
let spkOn=true;try{if(localStorage.getItem("mh_spk")==="0")spkOn=false}catch(e){}
$("spk").textContent="SOUNDS: "+(spkOn?"CUSTOM":"ORIGINAL");
$("spk").onclick=e=>{e.stopPropagation();spkOn=!spkOn;$("spk").textContent="SOUNDS: "+(spkOn?"CUSTOM":"ORIGINAL");try{localStorage.setItem("mh_spk",spkOn?"1":"0")}catch(e){}if(!spkOn)chantStop(.1);else sfx("zombie-spot",.5)};
$("spk").addEventListener("pointerdown",e=>e.stopPropagation());
const SBUF={},SFILES=["zombie-growl","zombie-spot","power3","chant"];
function sfxLoad(){const c=AC();SFILES.forEach(n=>{if(SBUF[n]!==undefined)return;SBUF[n]=null;try{fetch(n+".mp3?v=2").then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(d=>{SBUF[n]=d}).catch(()=>{})}catch(e){}})}
function sfx(n,vol,rate,loop){if(!sndOn||!spkOn)return null;try{const c=AC();if(SBUF[n]===undefined){sfxLoad();return null}const b=SBUF[n];if(!b)return null;const s=c.createBufferSource(),gn=c.createGain();s.buffer=b;s.playbackRate.value=rate||1;s.loop=!!loop;gn.gain.value=vol;s.connect(gn).connect(c.destination);s.start();s._g=gn;return s}catch(e){return null}}
let chantSrc=null;function chantStart(){chantStop(.05);chantSrc=sfx("chant",1)}
function chantStop(fade){const s=chantSrc;chantSrc=null;if(!s)return;try{const c=AC();s._g.gain.setValueAtTime(s._g.gain.value,c.currentTime);s._g.gain.linearRampToValueAtTime(0,c.currentTime+fade);s.stop(c.currentTime+fade+.02)}catch(e){}}
let growlT=6;function growlTick(dt){growlT-=dt;if(growlT<=0){growlT=9+Math.random()*7;sfx("zombie-growl",.32,.92+Math.random()*.16)}}
/* chapter 3 synth: bowstring creak, twang, thunk, zombie cry */
let bowS=null;
function bowDrawStart(){if(!sndOn)return;bowDrawStop();try{const c=AC(),t=c.currentTime,o=c.createOscillator(),o2=c.createOscillator(),lp=c.createBiquadFilter(),gn=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
  o.type="sawtooth";o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(190,t+.55);o2.type="square";o2.frequency.setValueAtTime(141,t);o2.frequency.exponentialRampToValueAtTime(402,t+.55);
  lfo.frequency.value=23;lg.gain.value=18;lfo.connect(lg);lg.connect(o.frequency);lp.type="bandpass";lp.Q.value=5;lp.frequency.setValueAtTime(380,t);lp.frequency.exponentialRampToValueAtTime(1100,t+.55);
  gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.05,t+.08);const g2=c.createGain();g2.gain.value=.4;o.connect(lp);o2.connect(g2).connect(lp);lp.connect(gn).connect(c.destination);o.start(t);o2.start(t);lfo.start(t);bowS={o,o2,lfo,gn,c}}catch(e){}}
function bowDrawStop(){const b=bowS;bowS=null;if(!b)return;try{const t=b.c.currentTime;b.gn.gain.cancelScheduledValues(t);b.gn.gain.setValueAtTime(b.gn.gain.value,t);b.gn.gain.linearRampToValueAtTime(0,t+.05);[b.o,b.o2,b.lfo].forEach(x=>x.stop(t+.08))}catch(e){}}
function bowTwang(){bowDrawStop();beep(210,.5,"triangle",.09,-30);beep(420,.3,"sine",.04,-20);whoosh(.2,.2,3200,500,.02)}
function arrowThunk(){thump(130,.9,.1,0);beep(95,.12,"square",.07,-40);whoosh(.07,.35,1800,300,0)}
function zombieCry(){if(!sndOn)return;try{const c=AC(),t=c.currentTime,o=c.createOscillator(),vib=c.createOscillator(),vg=c.createGain(),gn=c.createGain(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter();
  o.type="sawtooth";o.frequency.setValueAtTime(230,t);o.frequency.linearRampToValueAtTime(260,t+.25);o.frequency.exponentialRampToValueAtTime(120,t+1.25);vib.frequency.value=6;vg.gain.value=7;vib.connect(vg);vg.connect(o.frequency);
  f1.type="bandpass";f1.frequency.value=720;f1.Q.value=6;f2.type="bandpass";f2.frequency.value=1150;f2.Q.value=7;const a=c.createGain(),b2=c.createGain();a.gain.value=1;b2.gain.value=.6;
  gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.2,t+.08);gn.gain.setValueAtTime(.2,t+.7);gn.gain.linearRampToValueAtTime(0,t+1.3);
  o.connect(f1);o.connect(f2);f1.connect(a).connect(gn);f2.connect(b2).connect(gn);gn.connect(c.destination);o.start(t);vib.start(t);o.stop(t+1.35);vib.stop(t+1.35)}catch(e){}}
$("snd").onclick=e=>{e.stopPropagation();sndOn=!sndOn;$("snd").textContent="SOUND: "+(sndOn?"ON":"OFF");musSync()};
$("mus").onclick=e=>{e.stopPropagation();musOn=!musOn;$("mus").textContent="MUSIC: "+(musOn?"ON":"OFF");musSync()};
["snd","mus"].forEach(i=>$(i).addEventListener("pointerdown",e=>e.stopPropagation()));
/* ---------- movement ---------- */
function canP(x,y){if(y===TUN&&(x<0||x>=W))return true;const c=ch(x,y);return c!=="#"&&c!=="-"&&c!=="G"}
function canG(x,y,j){if(y===TUN&&(x<0||x>=W))return true;const c=ch(x,y);if(c==="#")return false;
  if(c==="-")return j.mode==="leave"||j.mode==="eaten";if(c==="G")return j.mode==="leave"||j.mode==="eaten"||j.mode==="house";return true}
function wrap(e){if(e.cx<0)e.cx=W;else if(e.cx>=W)e.cx=-1}
function updPos(e){e.x=e.cx+(e.tx-e.cx)*e.p;e.y=e.cy+(e.ty-e.cy)*e.p}

function stepPlayer(dt){warpStep(dt);
  let dist=(4.7+Math.min(.8,.06*level))*dt;
  if(P.moving&&P.want&&P.dir&&P.want.x===-P.dir.x&&P.want.y===-P.dir.y){[P.cx,P.tx]=[P.tx,P.cx];[P.cy,P.ty]=[P.ty,P.cy];P.p=1-P.p;P.dir=P.want}
  let guard=0;
  while(dist>0&&guard++<6){
    if(!P.moving){let d=null;
      if(P.want&&canP(P.cx+P.want.x,P.cy+P.want.y))d=P.want;else if(P.dir&&canP(P.cx+P.dir.x,P.cy+P.dir.y))d=P.dir;
      if(!d){P.chew=0;break}
      P.dir=d;P.moving=true;P.tx=P.cx+d.x;P.ty=P.cy+d.y;P.p=0}
    const rem=1-P.p;
    if(dist>=rem){dist-=rem;P.cx=P.tx;P.cy=P.ty;P.p=0;P.moving=false;wrap(P);P.tx=P.cx;P.ty=P.cy;eat(P.cx,P.cy);if(state==="play"){if(WARP.cell&&WARP.cell.x===P.cx&&WARP.cell.y===P.cy){const wk=warpNextK();if(wk>=0){WARP.cell=null;startFight(wk);break}}}}
    else{P.p+=dist;dist=0}
  }
  P.chew+=dt;updPos(P);
}
function eat(x,y){
  if(x<0||x>=W)return;const v=pel[y][x];if(!v)return;pel[y][x]=0;pelLeft--;
  if(v===1){addScore(10);beep(P.chew%.2<.1?520:420,.05,"square",.03)}
  else{addScore(50);beep(300,.35,"sawtooth",.05,700);operaPower();if(++powerGot===3){hand.breath=(hand.breath||0)+1;trayDraw();sfx("power3",.8)||(beep(660,.12,"square",.06,0),beep(880,.12,"square",.06,0,.12),beep(1320,.3,"square",.06,0,.24));bannerTxt="+1 BREATH";bannerT=1.6}frT=Math.max(3,8-level*.6);combo=0;
    J.forEach(j=>{if(j.mode==="chase"||j.mode==="scatter"){j.fr=true;j.reverse=true}})}
  if(pelLeft===0)allItems()
}
/* chapter 1 ends only when EVERY item is collected AND all four boss houses are cleared */
function allItems(){operaClear();beep(600,.12,"square",.05,0);beep(800,.12,"square",.05,0,.14);beep(1000,.2,"square",.05,0,.28);
  if(cleared.every(Boolean))startEnding();else{bannerTxt="ALL ITEMS! NOW THE 4 HOUSES";bannerT=2.4}}
function target(j){
  const px=Math.round(P.x),py=Math.round(P.y),pd=P.dir||LEFT;
  if(j.mode==="scatter")return[[W-4,1],[3,1],[W-4,H-2],[3,H-2]][j.id];
  switch(j.id){
    case 0:return[px,py];
    case 1:return[px+pd.x*4,py+pd.y*4];
    case 2:{const a=[px+pd.x*2,py+pd.y*2],r=J[0];return[a[0]*2-Math.round(r.x),a[1]*2-Math.round(r.y)]}
    default:{const d=Math.hypot(Math.round(j.x)-px,Math.round(j.y)-py);return d>8?[px,py]:[3,H-2]}}
}
let bfsMap=null;
(function(){bfsMap=Array.from({length:H},()=>Array(W).fill(1e9));const q=[[ZHX,ZHY]];bfsMap[ZHY][ZHX]=0;
 while(q.length){const[x,y]=q.shift();for(const d of DIRS){const nx=x+d.x,ny=y+d.y;if(nx<0||nx>=W||ny<0||ny>=H)continue;if(ch(nx,ny)==="#")continue;if(bfsMap[ny][nx]>bfsMap[y][x]+1){bfsMap[ny][nx]=bfsMap[y][x]+1;q.push([nx,ny])}}}})();
function chooseDir(j){
  if(j.mode==="leave"){if(j.cy===ZHY&&j.cx!==ZHX)return j.cx<ZHX?RIGHT:LEFT;return UP}
  const opts=[];
  for(const d of DIRS){if(j.dir&&d.x===-j.dir.x&&d.y===-j.dir.y)continue;if(canG(j.cx+d.x,j.cy+d.y,j))opts.push(d)}
  if(j.reverse){j.reverse=false;if(j.dir&&canG(j.cx-j.dir.x,j.cy-j.dir.y,j))return{x:-j.dir.x,y:-j.dir.y}}
  if(!opts.length){if(j.dir)return{x:-j.dir.x,y:-j.dir.y};return null}
  if(j.mode==="eaten"){let b=null,bd=1e9;for(const d of opts){const x=j.cx+d.x,y=j.cy+d.y;const v=(x<0||x>=W)?1e9:bfsMap[y][x];if(v<bd){bd=v;b=d}}return b||opts[0]}
  if(j.fr)return opts[Math.floor(Math.random()*opts.length)];
  const[tx,ty]=target(j);let b=null,bd=1e18;
  for(const d of opts){const x=j.cx+d.x-tx,y=j.cy+d.y-ty,dd=x*x+y*y;if(dd<bd){bd=dd;b=d}}return b;
}
function curMode(){return MODES[modeIdx][0]}
function stepGhost(j,dt){
  if(j.mode==="house"){j.bob+=dt*6;j.timer-=dt;if(j.timer<=0)j.mode="leave";return}
  let hop=j.mode==="eaten"?.07:j.fr?.34:j.hop,rest=j.mode==="eaten"?0:j.fr?.16:(j.mode==="leave"?.1:.10);
  if(!j.moving){
    if(j.rest>0){j.rest-=dt;updPos(j);return}
    const d=chooseDir(j);if(!d){updPos(j);return}
    j.dir=d;j.moving=true;j.tx=j.cx+d.x;j.ty=j.cy+d.y;j.p=0}
  j.p+=dt/hop;
  if(j.p>=1){j.cx=j.tx;j.cy=j.ty;j.p=0;j.moving=false;wrap(j);j.tx=j.cx;j.ty=j.cy;j.rest=rest;
    if(j.mode==="leave"&&j.cy===ZHY-2&&j.cx===ZHX){j.mode=curMode();j.dir=LEFT}
    if(j.mode==="eaten"&&j.cx===ZHX&&j.cy===ZHY){j.mode="leave";j.fr=false;j.dir=null;j.rev=1;beep(500,.1,"triangle",.05,500);beep(900,.2,"triangle",.05,400,.1)}
    if(j.cy===9&&j.cx===9&&j.mode==="leave"&&false){}}
  updPos(j);
}
function die(){state="dying";stateT=0;P.alive=false;musSync();operaDie();beep(700,1.1,"sawtooth",.05,-650);msg.classList.add("hide")}
/* ---------- trap items on the path: rosary (light) < holy water < bagua mirror (kills) ---------- */
let traps=[],trapWait=0,flashFx=0,flashCol="#ff8a1f";
let hand={},sel=null,powerGot=0;
function itemReset(){cut=null;hideCG();bannerT=0;traps=[];trapWait=0;flashFx=0;J&&J.forEach(j=>{j.stun=0;j.hold=0;j.rev=0});hand={rosary:1,water:1,mirror:1,breath:1};powerGot=0;breathT=0;breathG=0;sel=null;trayDraw()}
const CARD={rosary:["ROSARY",3],water:["HOLY WATER",2],mirror:["BAGUA MIRROR",1]};
function trayDraw(){const box=$("cards");if(!box)return;box.innerHTML="";let n=0;
  for(const k of ["rosary","water","mirror"]){n++;const b=document.createElement("button");b.className="c"+(hand[k]?"":" used")+(sel===k?" sel":"");
    b.append(iconCanvas(k));const nm=document.createElement("span");nm.textContent=n+" "+CARD[k][0];const q=document.createElement("b");q.textContent="x"+CARD[k][1];b.append(nm,q);
    b.onclick=()=>selCard(k);box.append(b)}
  const bb=document.createElement("button");bb.className="c"+(hand.breath?"":" used");bb.innerHTML='<span style="font-size:20px;line-height:40px">&#128579;</span><span>4 BREATH</span><b>x'+hand.breath+'</b>';bb.onclick=useBreath;box.append(bb);const rb=$("brb");if(rb)rb.classList.toggle("used",!hand.breath)}
function selCard(k){if(!hand[k])return;sel=sel===k?null:k;trayDraw();beep(700,.05,"square",.03)}
function validTile(x,y){if(x<0||x>=W||y<0||y>=H)return false;const t=ch(x,y);if(t==="#"||t==="-"||t==="G")return false;if(x>=ZHB.x0&&x<=ZHB.x1&&y>=ZHB.y0&&y<=ZHB.y1)return false;if(DOORS.some(d=>d.x===x&&d.y===y))return false;if(traps.some(q=>q.x===x&&q.y===y))return false;if(Math.round(P.x)===x&&Math.round(P.y)===y)return false;return true}
function addTrap(k){const c=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=ch(x,y);if(t==="#"||t==="-"||t==="G")continue;if(x>=ZHB.x0&&x<=ZHB.x1&&y>=ZHB.y0&&y<=ZHB.y1)continue;if(Math.abs(x-STX)+Math.abs(y-STY)<6)continue;if(DOORS.some(d=>d.x===x&&d.y===y))continue;if(traps.some(q=>Math.abs(q.x-x)+Math.abs(q.y-y)<5))continue;c.push([x,y])}
  if(!c.length)return;const q=c[Math.floor(Math.random()*c.length)];traps.push({x:q[0],y:q[1],k,uses:k==="rosary"?3:k==="water"?2:1,cool:0})}
function whoosh(d,vol,f0,f1,delay){if(!sndOn)return;try{const c=AC(),t=c.currentTime+delay,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.5);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type="bandpass";f.Q.value=1.2;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.value=vol;s.connect(f).connect(g).connect(c.destination);s.start(t)}catch(e){}}
let bannerT=0,bannerTxt="";
function announce(txt,pitch,rate){bannerTxt=txt;if(!sndOn||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt.toLowerCase()),vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));if(vs.length)u.voice=vs.find(v=>/male|daniel|google uk english male|david|alex/i.test(v.name))||vs.find(v=>/google us english/i.test(v.name))||vs[0];u.lang="en-US";u.pitch=pitch;u.rate=rate;u.volume=1;speechSynthesis.speak(u)}catch(e){}}
let cut=null,breathT=0,breathG=0;const BREATH_T=6;
function useBreath(){if(state!=="play"||cut||breathT>0||!hand.breath)return;hand.breath--;trayDraw();P.want=null;P.moving=false;
  if(cgOK){setTimeout(()=>announce("HOLD YOUR BREATH",.6,.9),700);showCG("breath")}
  cut={k:"breath",tr:null,hit:[],t:0,done:0,left:0,app:cgOK?2.3:1.3,dur:cgOK?2.5:1.6};whoosh(.5,.12,200,900,0)}
function trigger(tr,hit){tr.uses--;tr.cool=1;if(tr.uses<=0){traps=traps.filter(q=>q!==tr);trapWait=11}
  const k=tr.k,say=()=>announce(k==="rosary"?"ROSARY!":k==="water"?"HOLY WATER!":"BAGUA MIRROR!",k==="mirror"?.5:k==="water"?.7:.9,k==="mirror"?.95:1.1);
  if(cgOK){setTimeout(say,950);showCG(k)}else say();
  cut={k,tr,hit,t:0,done:0,left:tr.uses,app:cgOK?2.3:.85,dur:cgOK?2.5:1.45};whoosh(.7,.22,300,2800,0);gong(k==="mirror"?90:k==="water"?200:420,.8,.16,.2,0)}
/* 3D CG clips (rendered with Three.js): what hits the zombie and how it reacts */
const CGK=["rosary","water","mirror","breath","chant"];let cgOK=false,cgActive=null,cgReady=0;
CGK.forEach(k=>{const v=$("cg-"+k);v.addEventListener("canplaythrough",()=>{if(!v._r){v._r=1;if(++cgReady===CGK.length)cgOK=true}});v.addEventListener("error",()=>{cgOK=false});v.load()});
function hideCG(){CGK.forEach(k=>{const v=$("cg-"+k);v.style.display="none";try{v.pause()}catch(e){}});cgActive=null}
function cutTick(dt){cut.t+=dt;if(!cut.done&&cut.t>=cut.app){cut.done=1;applyTrap(cut.k,cut.tr,cut.hit)}if(cut.t>=cut.dur){hideCG();cut=null}}
function applyTrap(k,tr,hit){
  if(k==="breath"){breathT=BREATH_T;P.want=null;beep(120,.5,"sine",.05,-40);return}
  if(k==="rosary"){flashFx=.5;flashCol="#ffb84a";burst(tr.x,tr.y,["#ffcf8a","#d88a3a","#fff3c0"]);whoosh(.5,.3,900,3000,0);gong(760,.4,.22,.45,0);gong(900,.4,.2,.45,.14);cymbal(.3,.25,0);
    hit.forEach(j=>{j.stun=1.4;j.hold=6;j.reverse=true})}
  else if(k==="water"){flashFx=.7;flashCol="#6fc8ff";burst(tr.x,tr.y,["#6fc8ff","#bfeaff","#ffffff"]);whoosh(.8,.35,700,5000,0);gong(130,1.2,.3,-.04,0,BIG);cymbal(.5,.3,0);voice(560,980,.6,.09,.2);
    hit.forEach(j=>{j.stun=3.5;j.hold=9;j.reverse=true})}
  else{flashFx=1;flashCol="#ff5a1f";burst(tr.x,tr.y,["#ff3d1f","#ff8a1f","#ffd84a","#fffbd0"]);whoosh(1.2,.45,400,6000,0);gong(110,2.2,.42,-.1,0,BIG);cymbal(.9,.32,0);operaClear();voice(900,300,1,.1,.3);
    hit.forEach(j=>{j.mode="eaten";j.fr=false;j.stun=0;j.hold=0;burst(j.cx,j.cy,["#ffd84a","#fff"])})}}
function itemTick(dt){if(bannerT>0)bannerT-=dt;if(flashFx>0)flashFx=Math.max(0,flashFx-dt);
  J.forEach(j=>{if(j.stun>0)j.stun-=dt;if(j.rev>0)j.rev-=dt});
  for(const tr of traps){if(tr.cool>0){tr.cool-=dt;continue}const hit=J.filter(j=>(j.mode==="chase"||j.mode==="scatter"||j.mode==="leave"&&j.cy<ZHY-1)&&!j.fr&&Math.round(j.x)===tr.x&&Math.round(j.y)===tr.y);
    if(hit.length){const grp=J.filter(j=>(j.mode==="chase"||j.mode==="scatter")&&!j.fr&&Math.hypot(j.x-tr.x,j.y-tr.y)<=1.6);trigger(tr,grp.length?grp:hit);break}}}
let spotCd=0;
function spotTick(dt){spotCd-=dt;const px=Math.round(P.x),py=Math.round(P.y);
  for(const j of J){const ok=!(j.mode==="house"||j.mode==="eaten"||j.stun>0||j.fr||breathT>0||(j.mode==="leave"&&j.cy>=8));let inl=false;
    if(ok){const gx=Math.round(j.x),gy=Math.round(j.y),dx=gx-px,dy=gy-py;
      if((dx===0||dy===0)&&Math.abs(dx)+Math.abs(dy)<=7&&Math.abs(dx)+Math.abs(dy)>0){inl=true;const sx=Math.sign(dx),sy=Math.sign(dy);for(let x=px+sx,y=py+sy;x!==gx||y!==gy;x+=sx,y+=sy){const c=ch(x,y);if(c==="#"||c==="-"||c==="G"){inl=false;break}}}}
    if(inl&&!j.seen&&spotCd<=0){spotCd=3.5;if(!sfx("zombie-spot",.75)){beep(1300,.14,"sawtooth",.05,-700);beep(980,.2,"sawtooth",.05,-500,.1)}}
    j.seen=inl}}
function update(dt){
  time+=dt;stateT+=dt;heartTick(dt);
  if(state==="fight"||state==="fp"||state==="arch"||(state==="play"&&!cut))growlTick(dt);
  if(state==="fight"){fightTick(dt);return}
  if(state==="fp"){fpTick(dt);return}
  if(state==="arch"){archTick(dt);return}
  if(state==="chap"){chapTick(dt);return}
  if(state==="intro"){introTick(dt);return}
  if(state==="ending"){endTick(dt);return}
  if(state==="ready"){if(stateT>1.8)setState("play");return}
  if(state==="clear"){flashT+=dt;if(stateT>2){level++;newLevel();resetActors();setState("ready");updHud()}return}
  if(state==="dying"){if(stateT>1.6){lives--;updHud();if(lives<=0){setState("gameover")}else{resetActors();setState("ready")}}return}
  if(state!=="play")return;
  if(cut){cutTick(dt);return}
  if(hitStop>0){hitStop-=dt;return}
  modeT-=dt;if(frT<=0&&modeT<=0&&modeIdx<MODES.length-1){modeIdx++;modeT=MODES[modeIdx][1];J.forEach(j=>{if(j.mode==="chase"||j.mode==="scatter"){j.mode=curMode();j.reverse=true}})}
  if(frT>0){frT-=dt;if(frT<=0)J.forEach(j=>j.fr=false)}
  else J.forEach(j=>{if(j.mode==="chase"||j.mode==="scatter"){if(j.hold>0||breathT>0){if(j.hold>0)j.hold-=dt;j.mode="scatter"}else j.mode=curMode()}});
  if(breathT>0){breathT-=dt;P.moving=false;if(P.want&&breathT<BREATH_T-1.2)breathT=0;if(breathT<=0){breathT=0;breathG=1.2;P.want=null}}else{if(breathG>0)breathG-=dt;stepPlayer(dt)}if(state!=="play")return;
  itemTick(dt);
  J.forEach(j=>{if(j.stun>0&&j.mode!=="eaten")updPos(j);else stepGhost(j,dt)});
  spotTick(dt);
  if(breathT<=0&&breathG<=0)for(const j of J){if(j.mode==="house"||j.mode==="eaten"||j.stun>0||j.mode==="leave"&&j.cy>=8)continue;
    if(Math.hypot(j.x-P.x,j.y-P.y)<.62){
      if(j.fr){j.fr=false;j.mode="eaten";combo++;const pts=200*Math.pow(2,combo-1);addScore(pts);popups.push({x:j.x,y:j.y,t:.9,s:pts});hitStop=.35;beep(800,.25,"square",.05,-450);operaGhost();break}
      else{die();break}}}
  popups.forEach(p=>p.t-=dt);popups=popups.filter(p=>p.t>0);
}
const DOORS=[{x:1,y:1,k:0},{x:17,y:1,k:1},{x:1,y:19,k:2},{x:17,y:19,k:3}];
/* boss houses are not placed on the map: after a while a hidden spot appears somewhere in the town and stepping on it warps the hero into the next house */
const WARP={clock:0,need:40,cell:null,k:0};
function warpNextK(){return cleared.findIndex(c=>!c)}
function warpPick(){const c=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(y===TUN||ch(x,y)!==".")continue;if(x>=ZHB.x0&&x<=ZHB.x1&&y>=ZHB.y0&&y<=ZHB.y1)continue;if(Math.abs(x-P.cx)+Math.abs(y-P.cy)<9)continue;c.push([x,y])}
  const q=c[Math.floor(Math.random()*c.length)]||[1,1];WARP.cell={x:q[0],y:q[1]}}
function warpReset(){WARP.clock=0;WARP.need=38+Math.random()*22;WARP.cell=null;WARP.k=warpNextK()}
function warpStep(dt){if(state!=="play")return;const k=warpNextK();if(k<0){WARP.cell=null;return}WARP.k=k;WARP.clock+=dt;if((WARP.clock>=WARP.need||pelLeft===0)&&!WARP.cell)warpPick()}
let cleared=[false,false,false,false],F=null,END=null;
const HOUSE=[
 {name:"MOONLIT COURTYARD",boss:"BLUE JIANGSHI",roof:"#3a4fb8",wall:"#d8ccb0",accent:"#a24bff"},
 {name:"JADE HERB HALL",boss:"JADE JIANGSHI",roof:"#2fa86a",wall:"#8a5a30",accent:"#3aff9a"},
 {name:"OPERA STAGE HALL",boss:"ROSE JIANGSHI",roof:"#e0508c",wall:"#a02a2a",accent:"#ff3ab8"},
 {name:"ICE ANCESTOR TEMPLE",boss:"FROST JIANGSHI",roof:"#58c8e0",wall:"#e8eef4",accent:"#3affff"}];
const BOSS=[
 {hp:14,hop:55,hopT:.55,rest:.45,wind:.65,cd:2.2,moves:["claw"],sc:1.2},
 {hp:22,hop:62,hopT:.5,rest:.35,wind:.55,cd:1.7,moves:["claw","lunge"],sc:1.28},
 {hp:32,hop:70,hopT:.45,rest:.28,wind:.45,cd:1.35,moves:["claw","lunge","spit"],sc:1.36},
 {hp:44,hop:78,hopT:.4,rest:.2,wind:.38,cd:1.0,moves:["claw","lunge","spit","stomp"],sc:1.45}];
const GY=420,FL=26,FR=430,rad=d=>d*Math.PI/180;
BOSS.forEach(b=>{b.hp=Math.round(b.hp*1.28);b.cd*=.82;b.wind*=.88;b.rest*=.88;b.hopT*=.92;b.hop*=1.08});   // two levels harder
function fzSeg(c,x1,y1,x2,y2,w,col,ol){c.lineCap="round";c.lineJoin="round";if(ol){c.strokeStyle=ol;c.lineWidth=w+3;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function fzLimb(c,x,y,a1,a2,l1,l2,w,col,ol,w2){const x1=x+Math.sin(rad(a1))*l1,y1=y+Math.cos(rad(a1))*l1,x2=x1+Math.sin(rad(a1+a2))*l2,y2=y1+Math.cos(rad(a1+a2))*l2;fzSeg(c,x,y,x1,y1,w,col,ol);fzSeg(c,x1,y1,x2,y2,w2||w,col,ol);return[x2,y2]}
function fzHeart(c,x,y,s,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.5,y-s*.2,x-s*.6,y-s,x,y-s*.3);c.bezierCurveTo(x+s*.6,y-s,x+s*1.5,y-s*.2,x,y+s*.9);c.fill()}
function fzOct(c,x,y,r,col,rim){c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fillStyle=rim;c.fill();c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;c.lineTo(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7)}c.closePath();c.fillStyle=col;c.fill()}
const ZV=[{skin:"#7f88d8",legs:"#cfd3ff",p:["#2b4ccc","#d83a32","#6a2fa8"],vein:"#a24bff"},
 {skin:"#7fb89a",legs:"#cfe8d8",p:["#2fa86a","#e8b020","#2b4ccc"],vein:"#3aff9a"},
 {skin:"#c88ac8",legs:"#f0d0f0",p:["#e0508c","#e87a2b","#2b4ccc"],vein:"#ff3ab8"},
 {skin:"#7fc8d8",legs:"#d8f4ff",p:["#58a8c8","#f0f0f0","#6a2fa8"],vein:"#3affff"}];
const FK={l:0,r:0,d:0,u:0},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function fbUpd(){const o=state==="fp"?FP:state==="arch"?AR:F;if(!o)return;[["paper","PAPER"],["water","WATER"],["mirror","MIRROR"],["chant","CHANT"]].forEach(([k,n])=>{const b=$("fb-"+k);if(!b||o.it[k]===undefined)return;b.textContent=n+" x"+o.it[k];b.classList.toggle("used",o.it[k]<=0)})}
function startFight(k){const B=BOSS[k];
  F={k,phase:"intro",t:0,pause:false,sh:0,flash:0,beam:0,beamFace:1,beamX:0,koT:0,
   h:{x:110,y:0,vy:0,vx:0,face:1,hp:6,act:null,at:0,inv:0,walk:0,hit:false,kb:0,hist:[],buf:null,canc:false,lv:0,blk:false,cr:false},sp:[],cmb:0,cmbT:0,hs:0,lt:{l:-9,r:-9},
   b:{x:340,y:0,vy:0,vx:0,face:-1,hp:B.hp,max:B.hp,st:"idle",t:.9,cdA:1.4,mv:null,flash:0,seal:0,hopFrom:0,hopTo:0,did:false,enr:false},
   it:{paper:3,water:2,mirror:1,chant:1},pr:[],fx:[]};
  FK.l=FK.r=FK.d=FK.c=FK.u=0;ctlLabels("fight");setState("fight");fbUpd();
  gong(150,1.5,.15,-.04,0,BIG);cymbal(.5,.1,.1);announce("House "+(k+1),.7,.8)}
function endFight(won){const k=F.k,hp=F.h.hp;FK.l=FK.r=FK.d=FK.u=0;F=null;
  if(won){cleared[k]=true;warpReset();addScore(1000*(k+1)+hp*100);updHud();P.want=null;if(cleared.every(Boolean)&&pelLeft===0){startEnding();return}if(cleared.every(Boolean)){bannerTxt="COLLECT EVERY ITEM TO FINISH";bannerT=2.4}setState("ready")}
  else{lives--;updHud();if(lives<=0)setState("gameover");else{resetActors();setState("ready")}}}
function fxBurst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=40+Math.random()*160;F.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+40,l:.4+Math.random()*.4,c:col,s:2+Math.random()*3})}}
function endAct(){const h=F.h;h.act=null;h.at=0;h.hit=false;h.canc=false;h.lv=0}
const ATK={
 lp:{t:.2,hit:.05,dmg:1,rch:34,stn:.3,push:6,hs:.05,lv:1},mp:{t:.34,hit:.1,dmg:2,rch:40,stn:.4,push:12,hs:.07,lv:2},hp:{t:.54,hit:.2,dmg:3,rch:46,stn:.6,push:36,hs:.1,lv:3,hv:1},
 lk:{t:.24,hit:.07,dmg:1,rch:46,stn:.3,push:6,hs:.05,lv:1,k:1},mk:{t:.4,hit:.13,dmg:2,rch:56,stn:.4,push:14,hs:.07,lv:2,k:1},hk:{t:.58,hit:.22,dmg:3,rch:64,stn:.6,push:40,hs:.1,lv:3,hv:1,k:1},
 clp:{t:.22,hit:.06,dmg:1,rch:34,stn:.3,push:5,hs:.05,lv:1,cr:1},cmp:{t:.34,hit:.1,dmg:2,rch:38,stn:.4,push:10,hs:.07,lv:2,cr:1},chp:{t:.5,hit:.14,dmg:3,rch:40,stn:.7,push:20,hs:.1,lv:3,cr:1,aa:1,hv:1},
 clk:{t:.26,hit:.08,dmg:1,rch:50,stn:.3,push:5,hs:.05,lv:1,cr:1,k:1},cmk:{t:.4,hit:.13,dmg:2,rch:56,stn:.4,push:12,hs:.07,lv:2,cr:1,k:1},chk:{t:.56,hit:.2,dmg:3,rch:62,stn:.7,push:34,hs:.1,lv:3,cr:1,k:1,hv:1},
 jp:{t:9,hit:0,dmg:2,rch:36,stn:.4,push:10,hs:.06,lv:2,air:1},jk:{t:9,hit:0,dmg:3,rch:52,stn:.5,push:16,hs:.08,lv:3,air:1,k:1}};
const ATKB=["lp","mp","hp","lk","mk","hk"];
function fkSet(k,v){const was=FK[k];FK[k]=v;if(!v||was||!F||state!=="fight"||F.phase!=="fight")return;
  if(k==="u")heroDo("jump");
  else if(k==="l"||k==="r"){const t=F.t,lt=F.lt;if(t-lt[k]<.26)heroDo((k==="r")===(F.h.face>0)?"dashf":"dashb");lt[k]=t}}
function startSpecial(){const f=F;if(!f||f.phase!=="fight"||f.pause)return;const h=f.h;if(h.y>0||h.act==="hurt"||h.act==="lose"||h.act==="land"||h.act==="dash")return;
  if(h.act&&!(ATK[h.act]&&h.canc))return;
  if((h.spcd||0)>0){beep(180,.08,"sawtooth",.04);return}
  if(FK.d){h.hist=[];h.act="upper";h.at=0;h.hit=false;h.canc=false;h.lv=3;h.vy=340;h.y=.01;h.vx=h.face*50;h.ua={dmg:5,rch:46,stn:.8,push:26,hs:.1,hv:1,air:1,lv:9};h.spcd=1.4;whoosh(.3,.16,300,1800,0);beep(260,.18,"sawtooth",.05,400);return}
  if(f.pr.some(p=>p.t==="ki"))return;
  h.act="ki";h.at=0;h.hit=false;h.canc=false;h.lv=3;h.spcd=1.6;whoosh(.2,.12,300,900,0)}
function hasSeq(h,s){let i=0;const t0=F.t-.6,H=h.hist;for(let n=0;n<H.length;n++){const end=n+1<H.length?H[n+1].t:9e9;if(end<t0)continue;if(H[n].c===s[i]){i++;if(i===s.length)return true}}return false}
function startAtk(a){const f=F,h=f.h,kind=a[1],lv={l:1,m:2,h:3}[a[0]];
  if(h.act==="hurt"||h.act==="land"||h.act==="dash"||h.act==="lose")return;
  if(h.y>0){if(h.act)return;h.act=kind==="p"?"jp":"jk";h.at=0;h.hit=false;h.lv=lv;whoosh(.15,.12,500,200,0);return}
  if(kind==="p"&&(!h.act||h.canc||ATK[h.act])){
    if(hasSeq(h,[6,2,3])){h.hist=[];h.act="upper";h.at=0;h.hit=false;h.canc=false;h.lv=lv;h.vy=340;h.y=.01;h.vx=h.face*50;h.ua={dmg:3+lv,rch:46,stn:.8,push:26,hs:.1,hv:1,air:1,lv:9};whoosh(.3,.16,300,1800,0);beep(260,.18,"sawtooth",.05,400);return}
    if(hasSeq(h,[2,3,6])&&!f.pr.some(p=>p.t==="ki")&&!h.act){h.hist=[];h.act="ki";h.at=0;h.hit=false;h.canc=false;h.lv=lv;whoosh(.2,.12,300,900,0);return}}
  const name=(FK.d?"c":"")+a;
  if(h.act){const A=ATK[h.act];if(A&&!A.air&&h.canc&&(lv>A.lv||(lv===A.lv&&name!==h.act))){}else{h.buf={a,t:.22};return}}
  h.act=name;h.at=0;h.hit=false;h.canc=false;h.lv=lv;if(kind==="p")whoosh(.1,.1,700,300,0);else whoosh(.18,.14,450,160,0)}
function heroDo(a){if(state==="arch"){if(a==="mirror")arMirror();return}if(state==="fp"){fpDo(a);return}const f=F;if(!f||f.phase!=="fight"||f.pause)return;const h=f.h;if(h.act==="hurt"||h.act==="lose")return;
  if(a==="jump"){if(!h.act&&h.y<=0){h.vy=420;h.y=.01;h.vx=((FK.r?1:0)-(FK.l?1:0))*150;beep(420,.12,"square",.04,300)}return}
  if(a==="dashf"||a==="dashb"){if(!h.act&&h.y<=0&&!FK.d){h.act="dash";h.at=0;h.hit=false;h.dd=a==="dashf"?1:-1;if(a==="dashb")h.inv=Math.max(h.inv,.2);whoosh(.18,.12,300,900,0)}return}
  if(ATKB.includes(a)){startAtk(a);return}
  if(a==="special"){startSpecial();return}
  if(h.y>0||h.act)return;
  if(a==='chant'){if(f.it.chant>0){f.it.chant--;fbUpd();chantCG();return}beep(180,.08,'sawtooth',.04);return}
  else if(f.it[a]>0){f.it[a]--;h.act=a;whoosh(.2,.1,1200,400,0);fbUpd()}
  else{beep(180,.08,"sawtooth",.04);return}
  h.at=0;h.hit=false}
function meleeHit(A,name){const f=F,h=f.h,b=f.b,B=BOSS[f.k];if(b.st==="dead")return false;
  const dx=(b.x-h.x)*h.face;if(dx<-8||dx>A.rch+14*B.sc)return false;
  if(!A.air&&!A.aa&&(h.y>30||b.y>50))return false;
  hitBoss(A.dmg+(b.st==="seal"?1:0),"melee",{stn:A.stn,push:A.push,hs:A.hs,hv:A.hv,k:A.k,dir:h.face});return true}
function hitBoss(d,kind,o){const f=F,b=f.b,h=f.h,B=BOSS[f.k];b.hp-=d;b.flash=.14;f.sh=.12;const dir=o&&o.dir||h.face;
  fxBurst(b.x-dir*10,60*B.sc,kind==="water"?"#7df":kind==="mirror"?"#fff2a0":"#fff7a0",9);
  thump(110,.9,.12,0);beep(o&&o.k?240:330,.08,"square",.05,-120);
  if(o){f.sp.push({x:b.x-dir*14,y:58*B.sc/1.2,t:.2,c:o.hv?"#ffd84a":"#fff6a0",big:o.hv});
    b.x=clamp(b.x+dir*(o.push||0),FL,FR);f.hs=Math.max(f.hs,o.hs||.05);f.cmb=f.cmbT>0?f.cmb+1:1;f.cmbT=Math.max(.9,(o.stn||0)+.5);
    if(b.hp>0&&b.st!=="seal"&&(b.st!=="atk"||o.hv)){if(b.st==="atk"||b.st==="wind"){b.mv=null;b.vx=0}b.st="hurt";b.t=0;b.y=0;b.hurtD=o.stn||.35}}
  if(kind==="water"||kind==="chant"){b.st="hurt";b.t=0;b.y=0;b.hurtD=.35}
  if(b.hp<=0){b.hp=0;b.st="dead";b.t=0;b.y=0;f.phase="win";f.koT=0;f.pr=[];operaGhost();f.flash=.5;return}
  if(!b.enr&&b.hp<=b.max*.5&&f.k===3){b.enr=true;f.enrT=1.2;voice(120,60,.7,.09,0)}}
function heroHurt(d,fromX){const f=F,h=f.h;if(h.inv>0||f.phase!=="fight")return;
  if(h.blk&&!h.act&&h.y<=0&&(fromX-h.x)*h.face>0){h.x=clamp(h.x-h.face*16,FL,FR);f.hs=Math.max(f.hs,.05);f.sp.push({x:h.x+h.face*14,y:56,t:.2,c:"#7fd8ff"});fxBurst(h.x+h.face*12,56,"#9fe8ff",6);beep(520,.06,"triangle",.06,0);thump(120,.6,.06,0);h.inv=.12;return}
  h.hp-=d;h.inv=1.1;f.sh=.2;
  beep(200,.25,"sawtooth",.06,-120);thump(90,1,.2,0);fxBurst(h.x,56,"#ff4a3a",10);f.cmb=0;f.cmbT=0;
  if(h.hp<=0){h.hp=0;f.phase="lose";f.t=0;h.act="lose";h.at=0;h.y=0;h.vy=0;operaDie();return}
  h.act="hurt";h.at=0;h.hit=false;h.canc=false;h.buf=null;h.kb=(h.x<fromX?-1:1)*170}
function mirrorFire(){const f=F,h=f.h,b=f.b;f.beam=.4;f.beamFace=h.face;f.beamX=h.x+h.face*22;f.flash=.4;f.sh=.25;
  gong(900,.6,.22,.3,0);cymbal(.5,.28,0);whoosh(.4,.2,2200,400,0);
  if((b.x-h.x)*h.face>-10&&b.st!=="dead")hitBoss(10,"mirror")}
function heroTick(dt){const f=F,h=f.h,b=f.b;h.inv=Math.max(0,h.inv-dt);h.spcd=Math.max(0,(h.spcd||0)-dt);
  if(h.y>0||h.vy>0){h.vy-=1000*dt;h.y+=h.vy*dt;h.x=clamp(h.x+h.vx*dt,FL,FR);if(h.y<=0){h.y=0;h.vy=0;h.vx=0;if(h.act==="jk"||h.act==="jp")endAct();else if(h.act==="upper"){h.act="land";h.at=0}}}
  const fw=h.face>0?FK.r:FK.l,bk=h.face>0?FK.l:FK.r,code=FK.d?(fw?3:bk?1:2):FK.u?(fw?9:bk?7:8):fw?6:bk?4:5;
  if(!h.hist.length||h.hist[h.hist.length-1].c!==code){h.hist.push({c:code,t:f.t});if(h.hist.length>14)h.hist.shift()}
  if(h.buf){h.buf.t-=dt;if(h.buf.t<=0)h.buf=null}
  if(h.act){h.at+=dt;const a=h.act,A=ATK[a];
   if(A){if(A.air){if(!h.hit&&meleeHit(A,a))h.hit=true}else{if(!h.hit&&h.at>=A.hit){h.hit=true;if(meleeHit(A,a))h.canc=true}if(h.at>=A.t)endAct()}}
   else if(a==="upper"){if(h.at<.3)h.inv=Math.max(h.inv,.05);if(!h.hit&&h.at>.06){h.hit=true;meleeHit(h.ua,a)}}
   else if(a==="land"){if(h.at>.14)endAct()}
   else if(a==="ki"){if(!h.hit&&h.at>.16){h.hit=true;const lv=h.lv;f.pr.push({t:"ki",x:h.x+h.face*28,y:60,vx:h.face*(220+lv*80),dm:1+lv,life:2.2});whoosh(.3,.18,500,2200,0);beep(660,.1,"triangle",.06,300)}if(h.at>.5)endAct()}
   else if(a==="dash"){h.x=clamp(h.x+h.face*h.dd*330*dt,FL,FR);if(h.dd<0)h.y=0;if(h.at>.22)endAct()}
   else if(a==="paper"){if(!h.hit&&h.at>.1){h.hit=true;f.pr.push({t:"paper",x:h.x+h.face*24,y:58,vx:h.face*430,life:.8})}if(h.at>.3)endAct()}
   else if(a==="water"){if(!h.hit&&h.at>.15){h.hit=true;f.pr.push({t:"water",x:h.x+h.face*22,y:64,vx:h.face*290,vy:200,life:2})}if(h.at>.45)endAct()}
   else if(a==="mirror"){if(!h.hit&&h.at>.25){h.hit=true;mirrorFire()}if(h.at>.8)endAct()}
   else if(a==="hurt"){h.x=clamp(h.x+h.kb*dt,FL,FR);h.kb*=Math.pow(.02,dt);if(h.at>.42)endAct()}}
  if(!h.act&&h.buf&&h.y<=0){const a=h.buf.a;h.buf=null;startAtk(a)}
  const A2=ATK[h.act];h.cr=!!(A2&&A2.cr)||(!h.act&&h.y<=0&&!!FK.d);
  if(!h.act&&h.y<=0){h.face=b.x>=h.x?1:-1;h.blk=!!(bk&&!fw);const mv=(FK.r?1:0)-(FK.l?1:0);if(mv&&!h.cr){h.x=clamp(h.x+mv*(h.blk?70:135)*dt,FL,FR);h.walk+=dt*11}else h.walk=0}else h.blk=false}
function pickMove(B,dist){const m=B.moves,c=[];if(dist<100)c.push("claw","claw");if(m.includes("lunge")&&dist>90)c.push("lunge");if(m.includes("spit")&&dist>130)c.push("spit");if(m.includes("stomp")&&dist<240)c.push("stomp");return c.length?c[Math.floor(Math.random()*c.length)]:null}
function endBossAtk(rest){const b=F.b,B=BOSS[F.k];b.st="idle";b.t=rest*.8;b.cdA=B.cd*(b.enr?.7:1)*(.8+Math.random()*.4);b.mv=null;b.y=Math.max(0,b.y);b.vx=0}
function atkTick(dt){const f=F,b=f.b,h=f.h,B=BOSS[f.k],sc=B.sc;
  if(b.mv==="claw"){if(!b.did&&b.t>.06){b.did=true;const dx=(h.x-b.x)*b.face;if(dx>-10&&dx<48*sc&&h.y<44&&!h.cr)heroHurt(1,b.x);whoosh(.12,.12,600,250,0)}if(b.t>.3)endBossAtk(.5)}
  else if(b.mv==="lunge"){b.x=clamp(b.x+b.vx*dt,FL,FR);b.vx*=Math.pow(.2,dt);if(!b.did&&Math.abs(h.x-b.x)<26*sc&&h.y<36){b.did=true;heroHurt(1,b.x)}if(b.t>.5||Math.abs(b.vx)<30)endBossAtk(.6)}
  else if(b.mv==="spit"){if(!b.did){b.did=true;f.pr.push({t:"fire",x:b.x+b.face*26*sc,y:26,vx:b.face*230,life:3});whoosh(.25,.12,500,900,0)}if(b.t>.35)endBossAtk(.5)}
  else if(b.mv==="stomp"){b.vy-=1100*dt;b.y+=b.vy*dt;if(b.y<=0&&b.vy<0){b.y=0;f.sh=.3;thump(60,1.2,.3,0);f.pr.push({t:"wave",x:b.x,vx:260,life:1.6,dm:2},{t:"wave",x:b.x,vx:-260,life:1.6,dm:2});endBossAtk(.7)}}
  else endBossAtk(.4)}
function bossTick(dt){const f=F,b=f.b,h=f.h,B=BOSS[f.k];
  if(b.st==="dead"){b.t+=dt;return}
  b.flash=Math.max(0,b.flash-dt);if(f.enrT>0)f.enrT-=dt;const es=b.enr?1.3:1,dir=h.x>=b.x?1:-1;
  if(b.st==="idle"||b.st==="hop")b.cdA-=dt;
  if(b.st==="idle"){b.face=dir;b.t-=dt;if(b.t>0)return;
    const dist=Math.abs(h.x-b.x);
    if(b.cdA<=0){const mv=pickMove(B,dist);if(mv){b.mv=mv;b.st="wind";b.t=0;b.did=false;voice(150,90,.45,.07,0);return}}
    if(dist>64+10*B.sc){b.st="hop";b.t=0;b.hopFrom=b.x;b.hopTo=clamp(b.x+dir*Math.min(B.hop*es,dist-50),FL,FR)}else b.t=.15}
  else if(b.st==="hop"){b.t+=dt;const k=Math.min(1,b.t/(B.hopT/es));b.x=b.hopFrom+(b.hopTo-b.hopFrom)*k;b.y=Math.sin(k*Math.PI)*26;if(k>=1){b.y=0;b.st="idle";b.t=B.rest/es;thump(70,.5,.1,0)}}
  else if(b.st==="wind"){b.t+=dt;b.face=dir;if(b.t>=B.wind/es){b.st="atk";b.t=0;b.did=false;if(b.mv==="lunge")b.vx=dir*430;else if(b.mv==="stomp")b.vy=420}}
  else if(b.st==="atk"){b.t+=dt;atkTick(dt)}
  else if(b.st==="seal"){b.seal-=dt;if(b.seal<=0){b.st="idle";b.t=.3}}
  else if(b.st==="hurt"){b.t+=dt;if(b.t>(b.hurtD||.35)){b.st="idle";b.t=.25;b.hurtD=0}}}
function projTick(dt){const f=F,h=f.h,b=f.b,B=BOSS[f.k];
  for(const p of f.pr){p.life-=dt;
   if(p.t==="paper"){p.x+=p.vx*dt;if(b.st!=="dead"&&Math.abs(p.x-b.x)<18*B.sc&&b.y<60){p.life=0;hitBoss(2,"paper");if(b.st!=="dead"){b.st="seal";b.seal=2.6-.3*f.k;b.t=0;b.mv=null;b.vx=0}fxBurst(b.x,70*B.sc,"#ffd84a",10);beep(900,.15,"square",.05,200)}}
   else if(p.t==="water"){p.x+=p.vx*dt;p.vy-=620*dt;p.y+=p.vy*dt;const near=b.st!=="dead"&&Math.abs(p.x-b.x)<22*B.sc&&p.y<100*B.sc;
    if(near||p.y<=0){p.life=0;fxBurst(p.x,Math.max(2,p.y),"#7df",14);whoosh(.25,.12,1800,500,0);if(near)hitBoss(5,"water");else if(b.st!=="dead"&&Math.abs(p.x-b.x)<40+8*B.sc)hitBoss(3,"water")}}
   else if(p.t==="ki"){p.x+=p.vx*dt;for(const q of f.pr)if(q.t==="fire"&&q.life>0&&Math.abs(q.x-p.x)<18){q.life=0;p.life=0;fxBurst(p.x,50,"#fff",14);thump(100,.8,.1,0)}
    if(p.life>0&&b.st!=="dead"&&Math.abs(p.x-b.x)<20*B.sc+8&&b.y<90*B.sc){p.life=0;hitBoss(p.dm,"melee",{stn:.5,push:18,hs:.07,hv:p.dm>=4,dir:p.vx>0?1:-1});fxBurst(p.x,60,"#ffd84a",12)}}
   else if(p.t==="fire"){p.x+=p.vx*dt;if(Math.abs(p.x-h.x)<16&&h.y<30){p.life=0;heroHurt(1,p.x)}}
   else if(p.t==="wave"){p.x+=p.vx*dt;if(Math.abs(p.x-h.x)<14&&h.y<16){p.life=0;heroHurt(p.dm||1,p.x)}}}
  f.pr=f.pr.filter(p=>p.life>0&&p.x>-30&&p.x<W*T+30)}
function fxTick(dt){const f=F;f.fx.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy-=300*dt;q.l-=dt});f.fx=f.fx.filter(q=>q.l>0&&q.y>-20);if(f.beam>0)f.beam-=dt;if(f.flash>0)f.flash-=dt}
/* ---- 4th special move: CHANT (6 s CG, then 5 hits on the boss) ---- */
function zapSfx(vol,delay){if(!sndOn)return;try{const c=AC(),t=c.currentTime+delay,n=Math.floor(c.sampleRate*.22),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()<.35?(Math.random()*2-1):0)*Math.pow(1-i/n,1.6);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type="highpass";f.frequency.value=2200;g.gain.value=vol;s.connect(f).connect(g).connect(c.destination);s.start(t)}catch(e){}}
function stabSfx(delay){whoosh(.07,.22,3000,900,delay);beep(900,.06,"sawtooth",.05,-600,delay);thump(150,.6,.08,delay)}
function chantCG(){const f=F;f.phase="cg";f.cg={t:0,ev:0};FK.l=FK.r=FK.d=0;f.h.act=null;f.h.walk=0;if(cgOK||$("cg-chant").readyState>=3)showCG("chant");chantStart()}
const CG_EV=[[.7,()=>{zapSfx(.1,0);gong(260,.5,.14,.2,0)}],[1.5,()=>{zapSfx(.1,0);gong(300,.5,.14,.2,0)}],[2.4,()=>{zapSfx(.12,0);gong(340,.5,.14,.2,0)}],[3.3,()=>{zapSfx(.14,0);gong(420,.6,.16,.2,0)}],[4.3,()=>{whoosh(.8,.16,300,3200,0);zapSfx(.14,0);zapSfx(.14,.25)}],[4.95,()=>{gong(70,1.8,.35,-.05,0,BIG);cymbal(.6,.25,0);whoosh(.3,.22,600,3000,0)}],[5.12,()=>whoosh(.25,.16,800,3200,0)],[5.24,()=>whoosh(.25,.16,800,3200,0)],[5.36,()=>whoosh(.25,.16,800,3200,0)],[5.48,()=>whoosh(.25,.16,800,3200,0)]];
function chantCGTick(dt){const f=F,c=f.cg;c.t+=dt;while(c.ev<CG_EV.length&&c.t>=CG_EV[c.ev][0]){CG_EV[c.ev][1]();c.ev++}
  if(c.t>=6){hideCG();chantStop(.4);f.phase="chant";f.ch={t:0,n:0,cb:0};f.cb=0;announce("CHANT!",.5,1)}}
const CH_HITS=[.3,.9,1.1,1.7,1.95];
function chantHitTick(dt){const f=F,c=f.ch,b=f.b,h=f.h;c.t+=dt;b.flash=Math.max(0,b.flash-dt);if(f.cb>0)f.cb-=dt;fxTick(dt);if(f.enrT>0)f.enrT-=dt;
  while(c.n<5&&c.t>=CH_HITS[c.n]){const i=c.n++;f.cb=.2;f.cbSeed=Math.random()*99;
    if(i===0){thump(120,1,.2,0);beep(300,.1,"square",.06,-200)}else if(i<3)stabSfx(0);else{whoosh(.28,.26,2600,450,0);cymbal(.12,.12,0)}
    zapSfx(.1,0);hitBoss(4,"chant");if(f.phase!=="chant")return;f.sh=.18;f.flash=.18}
  if(c.t>2.7){f.phase="fight";f.t=0}}
function fightTick(dt){const f=F;if(!f||f.pause)return;f.t+=dt;if(f.sh>0)f.sh-=dt;
  if(f.phase==="intro"){if(f.t>1.8){f.phase="fight";f.t=0;announce("Fight!",.6,1);gong(700,.4,.2,.3,0)}return}
  if(f.phase==="win"){f.koT+=dt;fxTick(dt);const b=f.b,B=BOSS[f.k];b.t+=dt;if(Math.random()<.7)f.fx.push({x:b.x+(Math.random()-.5)*30,y:10+Math.random()*60*B.sc,vx:(Math.random()-.5)*30,vy:60+Math.random()*80,l:.5+Math.random()*.5,c:Math.random()<.5?"#ff8a1f":"#ffd84a",s:3+Math.random()*4});
    f.h.walk+=dt*8;if(f.koT>.9&&!f.said){f.said=1;announce("Round clear!",.8,.9)}if(f.koT>3.4)endFight(true);return}
  if(f.phase==="lose"){f.h.at+=dt;fxTick(dt);if(f.t>2.4)endFight(false);return}
  if(f.phase==="cg"){chantCGTick(dt);return}
  if(f.phase==="chant"){chantHitTick(dt);return}
  if(f.hs>0){f.hs-=dt;fxTick(dt);return}
  if(f.cmbT>0){f.cmbT-=dt;if(f.cmbT<=0){if(f.cmb>=2){addScore((f.cmb-1)*50);updHud()}f.cmb=0}}
  f.sp=f.sp.filter(q=>(q.t-=dt)>0);
  heroTick(dt);bossTick(dt);projTick(dt);fxTick(dt)}
function startEnding(){END={t:0,lastRing:-1,lastHop:-1};FK.l=FK.r=0;setState("ending");announce("Mission complete",.8,.9);gong(130,2,.34,-.03,0,BIG)}
function endTick(dt){const e=END;if(!e)return;e.t+=dt;
  if(e.t>=2.5){const r=Math.floor((e.t-2.5)*2);if(r>e.lastRing){e.lastRing=r;gong(1480,.5,.14,.1,0,[1,2.7,4.1]);beep(2200,.06,"triangle",.03)}}
  if(e.t>=4&&e.t<11.5){const hp=Math.floor((e.t-4)*2);if(hp>e.lastHop){e.lastHop=hp;thump(72,.7,.12,0)}}}
const KM={j:"lp",k:"mp",l:"hp",z:"lp",x:"mp",c:"hp",u:"lk",i:"mk",o:"hk",e:"special",q:"special","1":"paper","2":"water","3":"mirror","4":"chant"};
function fightKey(e,down){const k=e.key,kl=k.length===1?k.toLowerCase():k;let used=true;
  if(k==="ArrowLeft"||kl==="a")fkSet("l",down?1:0);else if(k==="ArrowRight"||kl==="d")fkSet("r",down?1:0);else if(k==="ArrowDown"||kl==="s")fkSet("d",down?1:0);else if(k==="ArrowUp"||kl==="w"||k===" ")fkSet("u",down?1:0);
  else if(!down)used=false;
  else if(KM[kl])heroDo(KM[kl]);
  else if(k==="p"||k==="P"||k==="Enter"){if(F&&F.phase==="fight")F.pause=!F.pause}
  else used=false;
  if(used)e.preventDefault()}
let FP=null;
const VPX=228,HZ=215,PS=260,CAMH=1.15;
const fpPX=(wx,d)=>VPX+wx*PS/d,fpPY=(h,d)=>HZ+(CAMH-h)*PS/d;
const WAVES=[
 {name:"THE QUIET ALLEY",hop:.48,rest:.25,wind:.62,list:[[0,0,4,1,["claw"],1],[4,1,4,1,["claw"],1],[8,0,5,1,["claw"],1]]},
 {name:"LANTERN STREET",hop:.4,rest:.18,wind:.46,list:[[0,1,6,1,["claw","lunge"],1],[2.5,2,6,1,["claw","lunge"],1],[5,3,7,1,["claw","lunge"],1],[7.5,2,6,1,["claw"],1],[10,1,6,1,["claw","lunge"],1]]},
 {name:"THE ELDER JIANGSHI",hop:.35,rest:.13,wind:.38,list:[[0,3,34,1.45,["claw","lunge"],2],[5,0,6,1,["claw"],1],[11,2,6,1,["claw","lunge"],1]]}];
function newFP(){return{t:0,phase:"intro",wave:0,hp:7,px:0,guard:0,chantOn:0,ch:0,cd:0,act:null,at:0,hand:0,hit:false,inv:0,pause:false,it:{paper:3,water:2,mirror:1},z:[],q:[],fx:[],pap:null,sh:0,flash:0,red:0,bt:0,wt:0,ban:0,shock:0,beam:0,kills:0}}
function ctlLabels(m){document.body.dataset.mode=m}
function startPart2(){startChapter(2,beginPart2)}
function beginPart2(){FP=newFP();FK.l=FK.r=FK.d=FK.c=0;ctlLabels("fp");setState("fp");fbUpd();gong(120,2,.34,-.03,0,BIG);cymbal(.6,.25,.2);announce("Part two",.6,.8)}
function startWave(i){const f=FP,W_=WAVES[i];f.wave=i;f.phase="play";f.wt=0;f.ban=2;f.it={paper:3,water:2,mirror:1};
  f.q=W_.list.map(e=>({t:e[0],k:e[1],hp:e[2]+(e[3]>1.3?10:1),sc:e[3],mv:e[4],dmg:e[5]})).concat(W_.list.filter(e=>e[3]<=1.3).map(e=>({t:e[0]+2.1,k:(e[1]+1)%4,hp:e[2]+1,sc:e[3],mv:e[4],dmg:e[5]}))).sort((a,b)=>a.t-b.t);fbUpd();announce(i===2?"Elder jiangshi":"Wave "+(i+1),.7,.9);gong(160,1,.25,-.04,0,BIG)}
function fpSpawn(q){const f=FP,W_=WAVES[f.wave];f.z.push({k:q.k,x:(Math.random()*2-1)*1.2,d:11,y:0,hp:q.hp,max:q.hp,sc:q.sc,mv:q.mv,dmg:q.dmg,boss:q.sc>1.3,st:"idle",t:0,hf:0,ht:0,hopT:W_.hop*(q.sc>1.3?1:1),rest:W_.rest,wind:W_.wind,cd:1+Math.random(),flash:0,seal:0,did:false,m:null,dead:0})}
function fpDo(a){const f=FP;if(!f||f.phase!=="play"||f.pause||f.chantOn||f.act)return;
  if(a==="punch"){const pk=(f.pc|0)%3;f.pc=(f.pc|0)+1;f.pk=pk;f.hand=pk===0?0:1;f.act="punch";whoosh(pk===2?.16:.1,.1,700,300,0)}
  else if(a==="kick"){const kk=(f.kc|0)%3;f.kc=(f.kc|0)+1;f.kk=kk;f.act="kick";whoosh(.18,.14,kk===0?300:450,160,0)}
  else if(a==="paper"||a==="water"||a==="mirror"){if(f.it[a]<=0){beep(180,.08,"sawtooth",.04);return}f.it[a]--;f.act=a;whoosh(.2,.1,1200,400,0);fbUpd()}
  else return;
  f.at=0;f.hit=false}
function fpTarget(reach,tol){const f=FP;let b=null;f.z.forEach(z=>{if(z.st==="dead"||z.d>reach||Math.abs(z.x-f.px)>tol)return;if(!b||z.d<b.d)b=z});return b}
function fpFxBurst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=50+Math.random()*190;FP.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:.35+Math.random()*.4,c:col,s:2+Math.random()*3})}}
function fpZ2S(z){const sx=fpPX(z.x*.55-FP.px*.55,z.d),sc=1.35*PS/(134*z.d)*z.sc;return{x:sx,y:fpPY(z.y,z.d),sc}}
function fpHit(z,dmg,knock,kind){const f=FP;if(z.st==="dead")return;z.hp-=dmg+(z.st==="seal"?1:0);z.flash=.14;f.sh=.12;const s=fpZ2S(z);
  fpFxBurst(s.x,s.y-70*s.sc,kind==="water"?"#7df":kind==="mirror"?"#fff2a0":"#fff7a0",10);thump(110,.9,.12,0);beep(kind==="kick"?240:330,.08,"square",.05,-120);
  z.d=Math.min(12,z.d+knock*(z.boss?.5:1));
  if(z.hp<=0){z.hp=0;z.st="dead";z.t=0;f.kills++;addScore(z.boss?1500:100);operaGhost();return}
  if(z.st!=="seal"){z.st="hurt";z.t=kind==="water"?-.5:0}}
function fpHurt(n,from){const f=FP;if(f.inv>0||f.phase!=="play")return;f.hp-=n;f.inv=.9;f.red=.5;f.sh=.25;beep(200,.25,"sawtooth",.06,-120);thump(90,1,.2,0);
  if(f.hp<=0){f.hp=0;f.phase="lose";f.t=0;operaDie()}}
function fpBurst(ch){const f=FP;f.shock=.7;f.flash=.35;f.sh=.25;f.cd=5;gong(260,1.2,.3,-.04,0,BIG);gong(980,.6,.18,.3,.05);cymbal(.5,.25,0);voice(300,520,.7,.09,0);
  f.z.forEach(z=>{if(z.st==="dead"||z.d>7)return;fpHit(z,2+Math.round(4*ch),1.6+ch*2.2,"chant");if(z.st!=="dead"){z.st="hurt";z.t=-.7}})}
function fpPlayer(dt){const f=FP;f.inv=Math.max(0,f.inv-dt);f.cd=Math.max(0,f.cd-dt);
  const lean=(FK.r?1:0)-(FK.l?1:0);f.guard=(FK.d&&!f.act&&!f.chantOn)?1:0;
  f.px+=((f.chantOn?0:lean)-f.px)*Math.min(1,dt*8);
  if(f.act){f.at+=dt;const a=f.act;
   if(a==="punch"){const pm=f.pk===2;if(!f.hit&&f.at>(pm?.15:.1)){f.hit=true;const z=fpTarget(pm?2.6:2.3,pm?.9:.8);if(z)fpHit(z,pm?3:2,pm?1.1:.5,"punch")}if(f.at>(pm?.38:.3))f.act=null}
   else if(a==="kick"){const kk=f.kk|0;if(!f.hit&&f.at>(kk===0?.24:.2)){f.hit=true;const z=fpTarget(kk===0?3.0:2.8,kk===0?.9:1.3);if(z)fpHit(z,kk===0?3:2,kk===0?1.8:1,"kick")}if(f.at>.52)f.act=null}
   else if(a==="paper"){if(!f.hit&&f.at>.12){f.hit=true;const z=fpTarget(9,1);if(z){const s=fpZ2S(z);f.pap={t:0,tx:s.x,ty:s.y-80*s.sc};fpHit(z,1,0,"paper");if(z.st!=="dead"){z.st="seal";z.seal=3.2;z.t=0}fpFxBurst(s.x,s.y-90*s.sc,"#ffd84a",10);beep(900,.15,"square",.05,200)}}if(f.at>.35)f.act=null}
   else if(a==="water"){if(!f.hit&&f.at>.18){f.hit=true;whoosh(.3,.12,1800,500,0);const n=fpTarget(5,1.4);f.z.forEach(z=>{if(z.st!=="dead"&&z.d<4.2&&Math.abs(z.x-f.px)<1.4){fpHit(z,z===n?6:4,1.2,"water")}});fpFxBurst(228,300,"#7df",20)}if(f.at>.5)f.act=null}
   else if(a==="mirror"){if(!f.hit&&f.at>.3){f.hit=true;f.beam=.4;f.flash=.4;f.sh=.25;gong(900,.6,.22,.3,0);cymbal(.5,.28,0);whoosh(.4,.2,2200,400,0);f.z.forEach(z=>{if(z.st!=="dead"&&Math.abs(z.x-f.px)<1.6)fpHit(z,10,1,"mirror")})}if(f.at>.85)f.act=null}}
  if(f.beam>0)f.beam-=dt;
  if(!f.act){
   if(FK.c&&f.cd<=0&&!f.chantOn&&!f.chLock){f.chantOn=1;f.ch=0;chantStart()}
   if(f.chantOn){if(FK.c){f.ch=Math.min(1,f.ch+dt/1.4);if(f.ch>=1){fpBurst(1);f.chantOn=0;f.ch=0;f.chLock=true;chantStop(2.2)}}else{if(f.ch>=.5){fpBurst(f.ch);chantStop(1.5)}else{f.cd=.6;chantStop(.25)}f.chantOn=0;f.ch=0}}}
  if(!FK.c)f.chLock=false}
function fpZombies(dt){const f=FP;const slow=f.chantOn?.5:1;
  f.z.forEach(z=>{z.flash=Math.max(0,z.flash-dt);
   if(z.st==="dead"){z.t+=dt;return}
   z.cd-=dt;
   if(z.st==="hurt"){z.t+=dt;if(z.t>.35){z.st="idle";z.t=0}return}
   if(z.st==="seal"){z.seal-=dt;if(z.seal<=0){z.st="idle";z.t=0}return}
   const track=()=>{z.x+=Math.max(-1,Math.min(1,f.px-z.x))*Math.min(1,dt*1.6)};
   if(z.st==="hop"){z.t+=dt*slow;const k=Math.min(1,z.t/z.hopT);z.d=z.hf+(z.ht-z.hf)*k;z.y=Math.sin(k*Math.PI)*.14;if(z.d<6)track();if(k>=1){z.st="idle";z.t=0;z.y=0;if(z.d<5)thump(70,.45,.1,0)}}
   else if(z.st==="idle"){z.t+=dt*slow;if(z.d<6)track();
    if(z.t>=z.rest){
     if(z.d<=1.95){if(z.cd<=0){z.st="wind";z.t=0;z.m="claw";z.did=false;voice(150,90,.4,.06,0)}else z.t=z.rest*.5}
     else if(z.mv.includes("lunge")&&z.d<4.6&&z.d>2.4&&z.cd<=0&&Math.random()<.6){z.st="wind";z.t=0;z.m="lunge";z.did=false;voice(180,110,.4,.06,0)}
     else{z.st="hop";z.t=0;z.hf=z.d;z.ht=Math.max(1.3,z.d-.85)}}}
   else if(z.st==="wind"){z.t+=dt*slow;if(z.t>=z.wind*(z.m==="lunge"?.8:1)){z.st="atk";z.t=0;z.did=false;z.lf=z.d}}
   else if(z.st==="atk"){z.t+=dt;
    if(z.m==="claw"){if(!z.did&&z.t>.12){z.did=true;if(Math.abs(f.px-z.x)<.62){if(f.guard){z.d=Math.min(12,z.d+.8);z.st="hurt";z.t=0;fpFxBurst(228,350,"#ffe9a0",12);beep(600,.1,"square",.05,200);thump(120,.7,.1,0)}else fpHurt(z.dmg,z)}}if(z.t>.4){z.st="idle";z.t=0;z.cd=1.3+Math.random()}}
    else{const k=Math.min(1,z.t/.32);z.d=z.lf+(1.25-z.lf)*k;z.y=Math.sin(k*Math.PI)*.35;if(!z.did&&k>=1){z.did=true;if(Math.abs(f.px-z.x)<.62){if(f.guard){z.d=Math.min(12,z.d+1);z.st="hurt";z.t=0;fpFxBurst(228,350,"#ffe9a0",12);beep(600,.1,"square",.05,200)}else fpHurt(z.dmg,z)}}if(z.t>.62){z.y=0;z.st="idle";z.t=0;z.cd=1.4+Math.random()}}}})}
function fpFx(dt){const f=FP;f.fx.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=420*dt;q.l-=dt});f.fx=f.fx.filter(q=>q.l>0);if(f.shock>0)f.shock-=dt;if(f.pap){f.pap.t+=dt;if(f.pap.t>.3)f.pap=null}}
function fpLose(){lives--;updHud();if(lives<=0){FP=null;ctlLabels("fight");setState("gameover")}else{FP=newFP();FK.c=0;fbUpd()}}
function fpTick(dt){const f=FP;if(!f||f.pause)return;f.t+=dt;f.sh=Math.max(0,f.sh-dt);f.flash=Math.max(0,f.flash-dt);f.red=Math.max(0,f.red-dt);if(f.ban>0)f.ban-=dt;
  if(f.phase==="intro"){if(f.t>2.8)startWave(0);return}
  if(f.phase==="clear"){fpFx(dt);return}
  if(f.phase==="lose"){fpFx(dt);f.z.forEach(z=>{if(z.st==="dead")z.t+=dt});if(f.t>2.4)fpLose();return}
  if(f.phase==="wavebreak"){f.bt-=dt;fpFx(dt);f.z.forEach(z=>{z.t+=dt});if(f.bt<=0)startWave(f.wave+1);return}
  f.wt+=dt;while(f.q.length&&f.q[0].t<=f.wt)fpSpawn(f.q.shift());
  fpPlayer(dt);fpZombies(dt);fpFx(dt);
  f.z=f.z.filter(z=>!(z.st==="dead"&&z.t>1.2));
  if(!f.q.length&&f.z.length===0){
    if(f.wave>=WAVES.length-1){f.phase="clear";f.t=0;addScore(5000+f.hp*200);updHud();operaClear();announce("Stage two clear",.8,.9)}
    else{f.phase="wavebreak";f.bt=2.8;addScore(500*(f.wave+1));updHud();operaClear()}}}

function fpRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
const HND=new Image();HND.src="hands.png?v=1";
const HM={fist:[0,0,122,210],palm:[126,0,167,308],seal:[297,0,116,315],side:[417,0,268,232],push:[689,0,155,335]};
function fpSpr(c,n,x,y,K,rot,mir,ax,ay){const m=HM[n],dw=m[2]*K,dh=m[3]*K;c.save();c.translate(x,y);c.rotate(rot);c.scale(mir?-1:1,1);
  c.shadowColor="rgba(0,0,0,.5)";c.shadowBlur=10;c.shadowOffsetY=4;c.drawImage(HND,m[0],m[1],m[2],m[3],-dw*ax,-dh*ay,dw,dh);c.restore()}
const hndOK=()=>HND.complete&&HND.naturalWidth>0;
function fpFistO(c,x,y,s){c.fillStyle="#f0b88a";c.beginPath();c.arc(x,y,40*s,0,7);c.fill()}
function fpSealO(c,x,y,s){fpFistO(c,x,y,s)}
function fpFist(c,x,y,s,rot,flip){if(!hndOK())return fpFistO(c,x,y,s,rot,flip);fpSpr(c,"fist",x,y,.85*s,rot,!flip,.5,.3)}
function fpSeal(c,x,y,s,rot,flip){if(!hndOK())return fpSealO(c,x,y,s,rot,flip);fpSpr(c,"seal",x,y,.6*s,rot,!flip,.5,.5)}
function fpHands(f,t){const e=a=>Math.sin(Math.PI*Math.max(0,Math.min(1,a))),sway=Math.sin(t*2)*4,gx=f.px*-14;
  let L=[120+gx,478+sway,1,.18],R_=[336+gx,478-sway,1,-.18];
  const g_=f.guard;if(g_){L=[176,392,1.1,.4];R_=[280,392,1.1,-.4]}
  if(f.chantOn){const b=f.ch;g.save();g.globalCompositeOperation="lighter";const cx=228,cy=380,r=60+b*24;
    let gr=g.createRadialGradient(cx,cy,4,cx,cy,r*1.8);gr.addColorStop(0,"rgba(255,230,140,"+(.5+.3*b)+")");gr.addColorStop(1,"rgba(255,160,40,0)");g.fillStyle=gr;g.fillRect(cx-r*2,cy-r*2,r*4,r*4);
    g.strokeStyle="rgba(255,220,120,"+(.6+.3*b)+")";g.lineWidth=3;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,r*.72,0,7);g.stroke();
    for(let i=0;i<8;i++){const a=i*Math.PI/4+t*1.6;g.save();g.translate(cx+Math.cos(a)*r*.86,cy+Math.sin(a)*r*.86);g.rotate(a+Math.PI/2);g.fillStyle="rgba(255,236,160,.9)";g.fillRect(-5,-7,10,3);g.fillRect(-1,-7,2,14);g.fillRect(-5,0,10,2);g.restore()}
    g.strokeStyle="#fff";g.lineWidth=4;g.beginPath();g.arc(cx,cy,r+8,-Math.PI/2,-Math.PI/2+6.283*b);g.stroke();g.restore();
    fpSeal(g,206,452,1,.28,false);fpSeal(g,250,452,1,-.28,true);return}
  let kick=null,palm=null,item=null;
  if(f.act==="punch"){const pm=f.pk===2,k=e(f.at/(pm?.38:.3));if(pm){palm=[336+(236-336)*k,478+(330-478)*k,1-.25*k,-.18+.18*k]}else if(f.hand===1){R_=[336+(214-336)*k+gx,478+(318-478)*k,1-.3*k,-.18+.18*k]}else{L=[120+(242-120)*k+gx,478+(318-478)*k,1-.3*k,.18-.18*k]}}
  else if(f.act==="kick"){kick=[f.kk|0,Math.sin(Math.PI*Math.min(1,f.at/.52))];L=[100,500,1,.2];R_=[356,500,1,-.2]}
  else if(f.act==="paper"){const k=e(f.at/.35);R_=[336+(290-336)*k,478+(340-478)*k,1-.1*k,-.18+.1*k];item="paper"}
  else if(f.act==="water"){const k=e(f.at/.5);R_=[336+(270-336)*k,478+(350-478)*k,1,-.18-.5*k];item="water"}
  else if(f.act==="mirror"){const k=e(f.at/.85);R_=[300+gx,478+(360-478)*Math.min(1,k*1.6),1,-.12];item="mirror"}
  if(kick&&hndOK()){const kk=kick[0],p=kick[1];if(kk===0)fpSpr(g,"push",228,620-330*p,.95-.3*p,0,false,.5,.1);
    else{const m=kk===2;fpSpr(g,"side",m?466-250*p:-10+250*p,490-160*p,.72,(m?-1:1)*(-.35+.55*p),m,.8,.15)}}
  fpFist(g,L[0],L[1],L[2],L[3],false);if(palm)fpSpr(g,"palm",palm[0],palm[1],.62*palm[2],palm[3],false,.5,.48);else fpFist(g,R_[0],R_[1],R_[2],R_[3],true);
  if(item==="paper"&&f.at<.15){g.fillStyle="#f4d84a";g.fillRect(R_[0]-12,R_[1]-70,24,34);g.fillStyle="#c8281c";g.fillRect(R_[0]-6,R_[1]-62,12,3);g.fillRect(R_[0]-6,R_[1]-54,12,3);g.fillRect(R_[0]-1,R_[1]-66,2,26)}
  if(item==="water"){g.fillStyle="#1a0f16";fpRR(g,R_[0]-32,R_[1]-66,26,38,8);g.fill();g.fillStyle="#6df";fpRR(g,R_[0]-29,R_[1]-63,20,32,6);g.fill();g.fillStyle="#fff";g.fillRect(R_[0]-26,R_[1]-58,4,10)}
  if(item==="mirror"){const k=e(f.at/.85),mx=228,my=330-10*k;fzOct(g,mx,my,50,"#bff4ff","#d9a520");g.fillStyle="rgba(255,255,255,.7)";g.fillRect(mx-22,my-26,8,22);g.strokeStyle="#d9a520";g.lineWidth=5;g.beginPath();g.moveTo(mx,my+48);g.lineTo(R_[0]-30,R_[1]-30);g.stroke()}}
function fpKey(e,down){const k=e.key;let used=true;
  if(k==="ArrowLeft"||k==="a"||k==="A")FK.l=down?1:0;else if(k==="ArrowRight"||k==="d"||k==="D")FK.r=down?1:0;else if(k==="ArrowDown"||k==="s"||k==="S")FK.d=down?1:0;
  else if(k==="ArrowUp"||k==="w"||k==="W"||k===" "||k==="c"||k==="C")FK.c=down?1:0;
  else if(!down)used=false;
  else if(k==="z"||k==="Z"||k==="j"||k==="J")fpDo("punch");else if(k==="x"||k==="X"||k==="k"||k==="K")fpDo("kick");
  else if(k==="1")fpDo("paper");else if(k==="2"||k==="v"||k==="V")fpDo("water");else if(k==="3"||k==="b"||k==="B")fpDo("mirror");
  else if(k==="p"||k==="P"||k==="Enter"){if(FP&&FP.phase==="play")FP.pause=!FP.pause}else used=false;
  if(used)e.preventDefault()}
let INTRO=null;const INT_T0=6.6,INT_D=1.95,INT_END=INT_T0+4*INT_D+4.2;
function startIntro(){INTRO={t:0,ev:{}};FK.l=FK.r=FK.d=FK.c=0;setState("intro")}
function introEnd(){if(!INTRO)return;INTRO=null;beginGame()}
function introTick(dt){const I=INTRO;if(!I)return;const t0=I.t;I.t+=dt;const t=I.t,ev=I.ev,once=(k,tt,fn)=>{if(!ev[k]&&t>=tt){ev[k]=1;fn()}};
  once("w1",3.2,()=>whoosh(2.2,.12,150,700,0));once("l1",5.4,()=>{thump(60,1,.5,0);cymbal(.5,.25,0);whoosh(1.6,.3,300,2400,0)});once("l2",6.2,()=>{thump(50,1,.6,0);whoosh(1.2,.25,200,1800,0)});
  for(let k=0;k<4;k++){const ts=INT_T0+k*INT_D;once("r"+k,ts+.8,()=>{whoosh(.35,.3,400,3000,0);beep(900,.15,"triangle",.05,-500)});once("e"+k,ts+1.15,()=>{thump(70,1,.4,0);gong(110+k*20,1.4,.3,-.08,0,BIG);voice(500,160,.7,.12,0);cymbal(.3,.2,0)})}
  once("go",INT_T0+4*INT_D+.8,()=>{whoosh(.8,.2,300,2000,0);operaStart()});
  if(t>INT_END)introEnd()}
let CH=null;const CHN=["","THE VILLAGE","THE ALLEY","THE ARROW HUNT"];
function lvCode(n){return String(n).repeat(4)}
function enterCode(){let m=$("codebox");if(!m){m=document.createElement("div");m.id="codebox";
  m.style.cssText="position:fixed;inset:0;z-index:50;background:rgba(5,3,14,.88);display:flex;align-items:center;justify-content:center;font-family:inherit";
  m.innerHTML='<div style="background:#1a1030;border:3px solid #7fe0ff;border-radius:12px;padding:18px;text-align:center;color:#fff;max-width:320px;width:86%"><div style="font-size:12px;color:#ffd86b;margin-bottom:10px">UNLOCK CODE</div><div style="font-size:9px;line-height:1.9;color:#bfa8e8;margin-bottom:10px">1111 = CHAPTER 1<br>2222 = CHAPTER 2<br>3333 = CHAPTER 3</div><input id="codein" type="tel" inputmode="numeric" maxlength="8" autocomplete="off" style="width:90%;font:inherit;font-size:22px;text-align:center;padding:8px;border-radius:8px;border:2px solid #7fe0ff;background:#0c0820;color:#7fe0ff"><div id="codemsg" style="height:16px;font-size:9px;color:#ff7a7a;margin:6px 0"></div><button id="codeok" style="font:inherit;font-size:12px;padding:10px 18px;border-radius:8px;border:2px solid #5dff7a;background:#123;color:#5dff7a;margin-right:8px">GO</button><button id="codeno" style="font:inherit;font-size:12px;padding:10px 18px;border-radius:8px;border:2px solid #4b3470;background:#1a1030;color:#bfa8e8">CANCEL</button></div>';
  document.body.appendChild(m);["pointerdown","click","keydown","keyup"].forEach(ev=>m.addEventListener(ev,e=>e.stopPropagation()));
  const go=()=>{const raw=$("codein").value.replace(/[^0-9]/g,"");
    if(raw===lvCode(1)){m.style.display="none";startGame();return}
    for(let n=2;n<=3;n++)if(lvCode(n)===raw){m.style.display="none";goFull();cleared=[true,true,true,true];F=null;END=null;FP=null;score=0;lives=3;level=LV0;extra=false;updHud();
      if(n===2)startChapter(2,beginPart2);else startChapter(3,beginArch);return}
    $("codemsg").textContent="WRONG CODE"};
  $("codeok").onclick=go;$("codeno").onclick=()=>{m.style.display="none"};$("codein").addEventListener("keydown",e=>{if(e.key==="Enter")go()})}
  m.style.display="flex";$("codemsg").textContent="";$("codein").value="";setTimeout(()=>$("codein").focus(),50)}
function startChapter(n,next){CH={n,next,t:0,s1:0};FK.l=FK.r=FK.d=FK.c=0;AK.u=0;setState("chap")}
function chapEnd(){const c=CH;if(!c)return;CH=null;c.next()}
function chapTick(dt){const c=CH;if(!c)return;c.t+=dt;
  if(!c.s1&&c.t>=.7){c.s1=1;thump(70,1,.5,0);whoosh(.5,.3,200,3200,0);gong(110,2,.4,-.1,0,BIG);voice(900,200,.9,.12,0);cymbal(.6,.3,0)}
  if(!c.s2&&c.t>=1.6){c.s2=1;gong(480,.5,.16,.2,0)}
  if(c.t>3.6&&c.n<2)chapEnd()}
let AR=null,arBg=null;const AK={u:0},PW=1100;
const ARS=[{t:"bush",x:110,y:405,s:1.05},{t:"window",x:225,y:170,s:.62},{t:"grave",x:318,y:432,s:1},{t:"wall",x:460,y:420,s:.85,dir:1},{t:"bush",x:610,y:410,s:1.1},
 {t:"window",x:760,y:170,s:.62},{t:"grave",x:835,y:432,s:1},{t:"wall",x:960,y:420,s:.85,dir:-1},{t:"bush",x:1010,y:408,s:1}];
function newAR(){return{t:0,wt:0,l:0,phase:"intro",cam:250,aim:0,arrows:11,miss:0,left:9,w7:5.5,it:{mirror:1},kills:0,drawP:0,hold:0,hh:0,cool:0,next:1.1,fx:[],shots:[],flash:0,red:0,msg:"",msgT:0,pause:false,
  z:ARS.map((sp,i)=>({i,sp,st:"hid",p:0,t:0,cd:Math.random()*.6,v:i%4,feint:0,fed:0,refed:0,hold:1.6,fl:0}))}}
function beginArch(){AR=newAR();FK.l=FK.r=FK.d=FK.c=0;AK.u=0;ctlLabels("arch");setState("arch");fbUpd();gong(120,1.6,.3,-.03,0,BIG)}
function arPose(z){if(z.wk)return{cx:z.wx,fy:z.fy,clip:[-1e5,-1e5,1e5,1e5],sc:z.k};const s=z.sp,p=z.p,sc=s.s;let cx=s.x,fy,clip;
  if(s.t==="bush"){fy=s.y+14+(1-p)*190*sc;clip=[cx-100,0,cx+100,s.y+26]}
  else if(s.t==="grave"){fy=s.y+4+(1-p)*175*sc;clip=[cx-80,0,cx+80,s.y+2]}
  else if(s.t==="window"){fy=s.y+8+152*sc+(1-p)*100*sc;clip=[cx-26,s.y,cx+26,s.y+80]}
  else{const ex=s.x+s.dir*45;cx=ex+s.dir*((-26+38*p)*sc);fy=s.y-2;clip=s.dir>0?[ex,0,ex+130,430]:[ex-130,0,ex,430]}
  return{cx,fy,clip,sc}}
function arBox(z){if(z.wk)return null;if(z.st==="hid"||z.st==="dead"||z.st==="die"||z.p<.4)return null;const q=arPose(z),a=24*q.sc,x0=Math.max(q.cx-a,q.clip[0]),x1=Math.min(q.cx+a,q.clip[2]),y0=Math.max(q.fy-156*q.sc,q.clip[1]),y1=Math.min(q.fy,q.clip[3]);if(x1-x0<7||y1-y0<12)return null;return{x0,x1,y0,y1,head:q.fy-108*q.sc}}
/* ---- stage 3: every 7 s one hidden zombie leaps out and walks at the player; one MIRROR sends it back ---- */
const ARG={bush:[14,.95],grave:[4,1],window:[372,.7],wall:[-2,.9]};
function wkStart(z){const f=AR,s=z.sp,gk=ARG[s.t],hm=s.t==="window"?{x:s.x,y:372,k:.7}:{x:s.t==="wall"?s.x+s.dir*60:s.x,y:s.y+gk[0],k:gk[1]*s.s};z.wk=1;z.hm=hm;z.st="jump";z.jt=0;z.p=1;z.u=0;z.wx=hm.x;z.fy=hm.y+170*hm.k;z.k=hm.k;z.v=Math.floor(Math.random()*4);
  f.msg="IT'S COMING!";f.msgT=1.1;whoosh(.3,.12,200,1200,0);setTimeout(zombieCry,250)}
function arWalkTick(dt){const f=AR;if(!f)return;
  f.w7-=dt;if(f.w7<=0&&f.phase==="play"){f.w7=5.5;const c=f.z.filter(z=>z.st==="hid");if(c.length&&f.left>0)wkStart(c[Math.floor(Math.random()*c.length)])}
  f.z.forEach(z=>{if(!z.wk)return;
    if(z.st==="jump"){z.jt+=dt/.8;const q=Math.min(1,z.jt),hm=z.hm;z.fy=hm.y+(1-q)*170*hm.k-Math.sin(Math.PI*q)*90*hm.k;z.wx=hm.x;if(q>=1){z.st="walk";z.u=0;thump(100,.6,.1,0)}}
    else if(z.st==="walk"){const hm=z.hm,tgt=f.cam+228;z.u+=dt/9;const e=Math.pow(Math.min(1,z.u),1.35);z.wx+=(tgt-z.wx)*Math.min(1,dt*(.45+z.u*2.2));z.fy=hm.y+(560-hm.y)*e+Math.abs(Math.sin(f.t*5+z.i))*-6*z.k;z.k=hm.k+(2.3-hm.k)*Math.pow(Math.min(1,z.u),1.2);
      if(z.u>=1&&f.phase==="play")slashStart(z)}
    else if(z.st==="scare"){z.jt+=dt/.9;const q=Math.min(1,z.jt),hm=z.hm;z.wx=z.sx0+(hm.x-z.sx0)*q;z.fy=z.sy0+(hm.y-z.sy0)*q-Math.sin(Math.PI*q)*70;z.k=z.sk0+(hm.k-z.sk0)*q;if(q>=1){z.wk=0;z.st="hid";z.p=0;z.cd=2+Math.random()*1.5}}})}
function arMirror(){const f=AR;if(!f||f.phase!=="play"||f.pause)return;const z=f.z.find(z=>z.wk&&z.st==="walk");if(!z||f.it.mirror<=0){if(f.it.mirror<=0)beep(180,.08,"sawtooth",.04);return}
  f.it.mirror--;fbUpd();z.st="scare";z.jt=0;z.sx0=z.wx;z.sy0=z.fy;z.sk0=z.k;z.fl=.4;f.flash=.7;f.msg="MIRROR!";f.msgT=1;zapSfx(.14,0);gong(520,.5,.16,.3,0);whoosh(.3,.2,2400,500,0);zombieCry()}

/* ---- peach-wood sword: when a walker reaches the player it leaps at the arm; slash it (burns like a talisman) ---- */
let BC=null,NZ=null;
function slashStart(z){const f=AR;f.phase="slash";f.sl={t:0,z,st:"lunge",sw:0,burn:0,em:[]};z.st="bite";FK.l=FK.r=FK.d=0;AK.u=0;if(f.hold){f.hold=0;f.drawP=0;bowDrawStop()}zombieCry();whoosh(.5,.2,300,1800,0);f.msg="SLASH IT!";f.msgT=1}
function slashSwing(){const f=AR,q=f.sl;if(!q||q.st!=="lunge"||q.t<.2)return;q.st="swing";q.sw=0;whoosh(.2,.32,3200,300,0);thump(160,.7,.1,.05)}
function burnNoise(ix,iy){const W=77,H=86;NZ=new Float32Array(W*H);let mx=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=i*6,y=j*6,n=(Math.sin(x*.07+Math.sin(y*.05)*2)+Math.sin(y*.09+x*.02)+Math.sin((x+y)*.045)*.8+Math.sin(x*.21+y*.17)*.3)/3.1*.5+.5,d=Math.hypot(x-ix,y-iy);NZ[j*W+i]=d*.0016+n*.45;if(NZ[j*W+i]>mx)mx=NZ[j*W+i]}for(let k=0;k<NZ.length;k++)NZ[k]/=mx*1.0}
function slashPose(q){const e=Math.min(1,q.t/1.3),ee=e*e;return{cx:228-60*ee,fy:610-40*ee,k:2.3+1.4*ee,rot:-.22*ee}}
function slashTick(dt){const f=AR,q=f.sl;if(!q){f.phase="play";return}q.t+=dt;f.msgT=Math.max(0,f.msgT-dt);
  if(q.st==="lunge"){if(q.t>1.3){q.st="bitten";q.bt=0;f.red=.8;thump(90,1,.2,0);zombieCry()}}
  else if(q.st==="swing"){q.sw+=dt;if(q.sw>.22){q.st="burn";q.burn=0;const p=slashPose(q);burnNoise(228,330);f.flash=.7;f.msg="BURN!";f.msgT=1.2;arrowThunk();zapSfx(.18,0);whoosh(1.4,.16,900,200,0)}}
  else if(q.st==="burn"){q.burn+=dt/1.7;if(Math.random()<.5)zapSfx(.06,0);for(let i=0;i<3;i++)q.em.push({x:150+Math.random()*160,y:300+Math.random()*220,vx:(Math.random()-.5)*30,vy:-40-Math.random()*90,l:.8+Math.random()*.7});
    q.em.forEach(e=>{e.x+=e.vx*dt;e.y+=e.vy*dt;e.l-=dt});q.em=q.em.filter(e=>e.l>0);
    if(q.burn>=1.15){const z=q.z;z.st="dead";z.wk=0;f.kills++;f.left--;addScore(1500);updHud();f.phase="play";f.sl=null;f.res=.3;f.next=Math.max(f.next,.8)}}
  else if(q.st==="bitten"){q.bt+=dt;f.red=Math.max(f.red,.5);if(q.bt>.9){f.phase="lose";f.why="BITTEN ON THE ARM";f.l=0;f.sl=null;operaDie()}}}
function archPress(){const f=AR;if(f&&f.phase==="slash"&&!f.pause){slashSwing();return}if(!f||f.phase!=="play"||f.pause||f.arrows<=0||f.cool>0||f.hold)return;f.hold=1;f.hh=0;bowDrawStart()}
function archRelease(){const f=AR;if(!f||!f.hold)return;f.hold=0;if(f.drawP<.3){f.drawP=0;bowDrawStop();return}bowTwang();arFire()}
function arFire(){const f=AR,wob=f.drawP>=1?Math.sin(f.hh*7)*Math.min(5,(f.hh-.5)*3):0,tx=228+wob,ty=250+f.aim+(1-f.drawP)*34+wob*.6,wx=f.cam+tx;f.arrows--;f.cool=.5;
  let hit=null,head=false;for(const z of f.z){const b=arBox(z);if(b&&wx>=b.x0&&wx<=b.x1&&ty>=b.y0&&ty<=b.y1){hit=z;head=ty<b.head;break}}
  const sp={t:0,tx,ty,hit:!!hit,wx};f.shots.push(sp);f.drawP=0;
  if(hit){hit.st="die";hit.t=0;f.kills++;f.left--;addScore(head?800:500);updHud();f.msg=head?"HEAD SHOT!":"HIT!";f.msgT=.9;setTimeout(()=>{arrowThunk();zombieCry()},170)}
  else{f.miss++;f.msg="MISS";f.msgT=.8;setTimeout(()=>{beep(150,.2,"sawtooth",.04,-60);whoosh(.1,.1,1200,300,0)},200)}
  f.res=.45}
function arResolve(){const f=AR;if(f.left<=0){f.phase="win";f.wt=0;f.flash=.5;addScore(3000+f.arrows*200);updHud();operaClear();announce("Chapter three clear",.8,.9)}
  else if(f.miss>=3){f.phase="lose";f.why="TOO MANY MISSES";f.l=0;operaDie()}
  else if(f.arrows<=0){f.phase="lose";f.why="OUT OF ARROWS";f.l=0;operaDie()}}
function archTick(dt){const f=AR;if(!f||f.pause)return;f.t+=dt;f.flash=Math.max(0,f.flash-dt);f.red=Math.max(0,f.red-dt);if(f.msgT>0)f.msgT-=dt;
  if(f.phase==="intro"){if(f.t>3)f.phase="play";return}
  if(f.phase==="lose"){f.l+=dt;return}
  if(f.phase==="win"){f.wt+=dt;if(f.wt>2.6){END={t:0,lastRing:-1,lastHop:-1,final:1};FK.l=FK.r=0;AK.u=0;setState("ending");announce("Mission complete",.8,.9);gong(130,2,.34,-.03,0,BIG)}return}
  if(f.phase==="slash"){slashTick(dt);return}
  const mv=(FK.r?1:0)-(FK.l?1:0),av=(FK.d?1:0)-(AK.u?1:0);f.cam=Math.max(-228,Math.min(PW-228,f.cam+mv*330*dt));f.aim=Math.max(-130,Math.min(110,f.aim+av*170*dt));
  if(f.cool>0)f.cool-=dt;if(f.hold){f.drawP=Math.min(1,f.drawP+dt/.5);f.hh+=dt}else if(f.drawP>0)f.drawP=Math.max(0,f.drawP-dt*6);
  f.shots.forEach(s=>s.t+=dt);f.shots=f.shots.filter(s=>s.t<.5);
  if(f.res>0){f.res-=dt;if(f.res<=0)arResolve()}
  const v=2.35+.14*f.kills;let act=0;
  f.z.forEach(z=>{if(z.fl>0)z.fl-=dt;
    if(z.st==="hid"){z.cd-=dt}
    else if(z.st==="rise"){act++;z.p+=v*dt;if(z.feint&&!z.fed&&z.p>=.55){z.fed=1;z.st="fall"}else if(z.p>=1){z.p=1;z.st="up";z.t=0}}
    else if(z.st==="up"){act++;z.t+=dt;if(z.t>z.hold)z.st="fall"}
    else if(z.st==="fall"){act++;z.p-=v*1.25*dt;if(z.p<=0){z.p=0;if(z.feint&&z.fed&&!z.refed){z.refed=1;z.st="rise"}else{z.st="hid";z.cd=1+Math.random()*1.2}}}
    else if(z.st==="die"){z.t+=dt;z.p=Math.max(.05,1-z.t*1.8);if(z.t>.7){z.st="dead";z.wk=0}}});
  arWalkTick(dt);
  f.next-=dt;const lim=Math.min(f.left,1+(f.kills>=3?1:0)+(f.kills>=6?1:0));
  if(f.next<=0&&act<lim&&f.phase==="play"){const c=f.z.filter(z=>z.st==="hid"&&z.cd<=0);if(c.length){const wts=c.map(z=>Math.abs(z.sp.x-(f.cam+228))<340?4:1),tot=wts.reduce((a,b)=>a+b,0);let r=Math.random()*tot,k=0;while(k<c.length-1&&(r-=wts[k])>0)k++;const z=c[k];
    z.st="rise";z.p=0;z.t=0;z.fed=0;z.refed=0;z.feint=Math.random()<(.25+.04*f.kills)?1:0;z.hold=Math.max(.85,1.7-.11*f.kills)+Math.random()*.4;z.v=Math.floor(Math.random()*4);f.next=.5+Math.random()*.9;whoosh(.15,.05,300,900,0)}}}
function archKey(e,down){const k=e.key;let used=true;
  if(k==="ArrowLeft"||k==="a"||k==="A")FK.l=down?1:0;else if(k==="ArrowRight"||k==="d"||k==="D")FK.r=down?1:0;else if(k==="ArrowDown"||k==="s"||k==="S")FK.d=down?1:0;else if(k==="ArrowUp"||k==="w"||k==="W")AK.u=down?1:0;
  else if(k===" "||k==="z"||k==="Z"||k==="x"||k==="X"||k==="c"||k==="C"||k==="j"||k==="J"||k==="k"||k==="K"){if(down){if(!e.repeat)archPress()}else archRelease()}
  else if(down&&(k==="b"||k==="B"||k==="m"||k==="M"||k==="3"))arMirror();
  else if(down&&(k==="p"||k==="P"||k==="Enter")){if(AR&&AR.phase==="lose"&&AR.l>1.2)startChapter(3,beginArch);else if(AR&&AR.phase==="play")AR.pause=!AR.pause}else used=false;
  if(used)e.preventDefault()}
/* ---------- helpers moved out of the old canvas code ---------- */
function iconCanvas(k){const c=document.createElement("canvas");c.width=c.height=44;const x=c.getContext("2d");x.translate(22,22);x.scale(1.7,1.7);drawIcon(x,k);return c}
function drawIcon(g,k){
  if(k==="water"){g.fillStyle="#d8e4ff";g.fillRect(-2,-8,4,3);g.fillStyle="#3aa8ff";g.beginPath();g.ellipse(0,0,5.5,6.5,0,0,7);g.fill();g.fillStyle="#bfeaff";g.fillRect(-3,-3,2,4);g.fillStyle="#d83a3a";g.fillRect(-3,-10,6,3)}
  else if(k==="mirror"){const oct=(r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()};oct(9,"#c8381e");oct(7.5,"#e8b020");oct(5,"#9fe6ff");g.fillStyle="#fff";g.fillRect(-3,-3,2,2);g.fillStyle="#c8381e";for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.fillRect(-2,-7,4,1);g.restore()}}
  else{g.fillStyle="#7a3a14";for(let i=0;i<10;i++){const a=i*Math.PI/5;g.beginPath();g.arc(Math.cos(a)*6.5,Math.sin(a)*6.5-1,1.9,0,7);g.fill()}g.fillStyle="#d88a3a";for(let i=0;i<10;i++){const a=i*Math.PI/5;g.fillRect(Math.cos(a)*6.5-1,Math.sin(a)*6.5-2,1,1)}g.fillStyle="#d83a3a";g.fillRect(-1,5,2,6)}
}
function placeAt(cx,cy){if(!sel||!(state==="play"||state==="ready"))return false;const t=V3.maze.pick(cx,cy);if(!t)return false;const x=t.x,y=t.y;
  if(!validTile(x,y)){beep(200,.12,"sawtooth",.04);return false}
  traps.push({x,y,k:sel,uses:CARD[sel][1],cool:.5});hand[sel]=0;burst(x,y,["#fff6b8","#ffd84a"]);beep(500,.06,"square",.05,300);beep(900,.1,"square",.05,200,.06);sel=null;trayDraw();return true}
function burst(x,y,col){try{V3.maze.burst(x,y,col)}catch(e){}}
function showCG(k){const v=$("cg-"+k),w=innerWidth,h=innerHeight,vw=Math.min(w,h*16/9),vh=vw*9/16;v.style.width=vw+"px";v.style.height=vh+"px";v.style.left=((w-vw)/2)+"px";v.style.top=((h-vh)/2)+"px";v.style.display="block";try{v.currentTime=0;const q=v.play();if(q&&q.catch)q.catch(()=>{})}catch(e){}cgActive=v}
