/* Master Hip 3D: screen layout, HUD, cut-scenes, input and main loop */
"use strict";
const cv=$("cv"),g=cv.getContext("2d"),glc=$("gl");
let VW=innerWidth,VH=innerHeight,DPR=1,R3ok=false;
function layout(){VW=innerWidth;VH=innerHeight;DPR=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);if(R3ok)R3.resize(VW,VH)}
const UI=()=>Math.max(.7,Math.min(VW/900,VH/500));
const FONT="Oswald,'Arial Narrow',Arial,sans-serif",SERIF="Cinzel,Georgia,serif";
function tx(s,x,y,px,col,al,fam){g.font=(fam===SERIF?"800 ":"600 ")+px+"px "+(fam||FONT);g.textAlign=al||"center";g.textBaseline="middle";try{g.letterSpacing=(fam===SERIF?px*.08:px*.05)+"px"}catch(e){}g.lineJoin="round";g.lineWidth=Math.max(2,px*.2);g.strokeStyle="rgba(0,0,0,.88)";g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)}
const tt=(s,x,y,px,col,al)=>tx(s,x,y,px,col,al,SERIF);
function shade(a,col){g.fillStyle=col||"#000";g.globalAlpha=Math.max(0,Math.min(1,a));g.fillRect(0,0,VW,VH);g.globalAlpha=1}
function vignette(k){const r=Math.hypot(VW,VH)/2;const v=g.createRadialGradient(VW/2,VH/2,r*.45,VW/2,VH/2,r);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,10,"+(k||.5)+")");g.fillStyle=v;g.fillRect(0,0,VW,VH)}
function hearts(x,y,n,max,sz,col){for(let i=0;i<max;i++)fzHeart(g,x+i*sz*2.5,y,sz,i<n?(col||"#e0455a"):"#2a2230")}
function panel(y0,y1,a){g.fillStyle="rgba(4,3,10,"+a+")";g.fillRect(0,y0,VW,y1-y0)}
function bar(x,y,w,h,k,col,bg){g.fillStyle="#08060c";g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle=bg||"#2a1a1e";g.fillRect(x,y,w,h);g.fillStyle=col;g.fillRect(x,y,Math.max(0,w*Math.max(0,Math.min(1,k))),h)}
/* design-space (456x514) overlay used by the first-person scenes */
function designBegin(){const s=VH/514;g.save();g.translate((VW-456*s)/2,0);g.scale(s,s);return s}
const designEnd=()=>g.restore();

/* ---------- renderer boot ---------- */
function initGL(){R3.init(glc);R3.renderer.localClippingEnabled=true;R3ok=true;layout()}
function draw3(scene,cam){const r=R3.renderer;r.clear();r.render(scene,cam)}

/* ---------- street scenes: intro + ending ---------- */
const M=1/32;
function masterWalk(rig,w,moving,ring){const sw=Math.sin(w);rig.pose(moving?{la:[28*sw,-Math.max(0,-sw)*30],lb:[-28*sw,-Math.max(0,sw)*30],aa:[40-20*sw,110],ab:[40+20*sw,110],lean:3}:{la:[4,0],lb:[-4,0],aa:[30,100],ab:[30,100],lean:0});
  if(rig.J.bell)rig.J.bell.rotation.z=ring?Math.sin(time*40)*.5:0}
function streetCam(S,x,y,z,lx,ly,lz,fov){const c=S.cam;c.aspect=VW/VH;c.fov=fov;c.position.set(x,y,z);c.lookAt(lx,ly,lz);c.updateProjectionMatrix()}
function renderIntro(){const I=INTRO,t=I.t,S=V3.street,wide=t<INT_T0||t>=INT_T0+4*INT_D;
  if(wide){
    const storm=Math.max(0,Math.min(1,(t-3.6)/2)),after=t>=INT_T0+4*INT_D,ak=after?t-(INT_T0+4*INT_D):0,fall=after?Math.max(0,1-ak/3):1,stormNow=storm*(after?Math.max(0,1-ak/2.5):1);
    const px=t<5.6?t*34:5.6*34+(Math.min(t,INT_T0)-5.6)*6,ph=((t*1.8)%1),hop=t<5.8||after?Math.abs(Math.sin(Math.PI*ph))*14:0;
    const mx=after?60+ak*14:-40+px;
    S.mH.visible=true;S.hH.visible=false;S.mH.position.set(mx*M,0,0);masterWalk(S.master,(t<5.8||after)?t*9:0,t<5.8||after,t<5&&Math.floor(t*2)%2===0);
    const sway=Math.sin(t*11)*storm*3*fall;
    for(let i=0;i<4;i++){const base=mx-54*(i+1)+sway;let X=base,Z=0,hp=t<5.8?hop:0,face=1,pose=t<5.8?"hop":"idle",sc=.98;
      const freed=after||(t>=INT_T0&&t>=INT_T0+i*INT_D+1.1);
      if(after){const k=Math.min(1,ak/3.2),e=k*k*(3-2*k),dirs=[[-1,0],[0,1],[0,-1],[1,0]][i];hp=Math.abs(Math.sin(ak*5+i))*16*(k<1?1:0);X=base+dirs[0]*e*340;Z=dirs[1]*e*(dirs[1]>0?60:70)*M*(dirs[1]>0?1:-1);pose="hop";face=dirs[0]<0?-1:1}
      S.zH[i].position.set(X*M,hp*M,Z);S.zH[i].scale.set(face*sc,sc,sc);
      R3.zomApply(S.zr[i],pose,t,time,{notal:after||freed,storm:storm>.3&&!freed&&!after,vein:ZV[i].vein,hot:freed})}
    const cx=(mx-54*1.6)*M,tz=cx+1.2;
    streetCam(S,tz+.6,2.0,4.3,tz,1.15,0,66);
    S.amb.intensity=((t>5.4&&t<5.55)||(t>6.2&&t<6.3))?1.4:0;
    S.rainTick(time,cx,stormNow,0);S.flickerAll(time);
    draw3(S.scene,S.cam);
    vignette(.5);panel(0,VH*.09,.7);const fs=VH*.032;
    if(t<2.8){tx("THE JIANGSHI MASTER LEADS HIS BITING ZOMBIES THROUGH THE VILLAGE",VW/2,VH*.045,fs,"#f0dca8")}
    else if(t<5.2)tx("A VIOLENT STORM IS COMING...",VW/2,VH*.045,fs*1.15,"#9fd0ff");
    else if(t<INT_T0)tx("THE WIND TEARS AT THE TALISMANS!",VW/2,VH*.045,fs*1.15,"#ff9a7a");
    else tx(ak<2.2?"THEY ARE LOOSE!":"RUN, MASTER HIP!",VW/2,VH*.045,fs*1.3,"#ff5c5c");
    if((t>5.4&&t<5.55)||(t>6.2&&t<6.3))shade(.5,"#fff");
  }else{
    const u=t-INT_T0,k=Math.min(3,Math.floor(u/INT_D)),lt=u-k*INT_D,F2=V3.face;F2.show(k);
    const rig=F2.zr[k],hold=F2.holders[k];hold.rotation.y=-Math.PI/2;hold.position.set(0,0,0);
    R3.zomApply(rig,"idle",lt,time,{notal:lt>.85,storm:lt<=.85,open:lt>1.12,hot:lt>1.12,vein:ZV[k].vein});
    const shake=Math.min(1,lt/.8)*.012+(lt>1.1?.04*Math.max(0,1-(lt-1.1)*1.4):0),push=2.2-.8*Math.min(1,lt/1.3);
    const c=F2.cam;c.aspect=VW/VH;c.fov=32;c.position.set((Math.random()-.5)*shake*2,1.68+(Math.random()-.5)*shake*2,push);c.lookAt(0,1.66,0);c.rotation.z=Math.sin(t*11)*.025*Math.min(1,lt/.6);c.updateProjectionMatrix();
    draw3(F2.scene,c);vignette(.8);
    if(lt>1.1&&lt<1.2)shade(.55,"#fff");else if(lt>1.1)shade(.3*(1-Math.min(1,(lt-1.1)/.8)),"#ff2a1a");
    panel(0,VH*.09,.7);const fs=VH*.034;tx(lt<.85?"THE TALISMAN FLUTTERS...":lt<1.15?"IT TEARS OFF!":"THE EYES OPEN!",VW/2,VH*.045,fs*1.2,lt<.85?"#f0dca8":"#ff5c5c");
    for(let i=0;i<4;i++){g.fillStyle=i<k||(i===k&&lt>1.15)?"#e04040":"#3a2a2a";g.fillRect(VW/2-VH*.07+i*VH*.045,VH*.93,VH*.03,VH*.03)}}
  if(t<.7)shade(1-t/.7);if(t>INT_END-.7)shade((t-(INT_END-.7))/.7);
  if(t>1.5){g.globalAlpha=.6;tx("TAP TO SKIP",VW-14,VH-18,VH*.026,"#c0b090","right");g.globalAlpha=1}}

function renderEnding(){const e=END,t=e.t,S=V3.street;
  const mv=Math.max(0,Math.min(1,(t-4)/9.5)),px=t<4?0:(t-4)*55,ph=t>=4?(t*2)%1:0,hop=t>=4&&t<11.5?Math.abs(Math.sin(Math.PI*ph))*18:0,mx=300+px;
  S.hH.visible=true;S.hH.position.set(2.8,0,0);R3.heroApply(S.hero,"win",t,t*3,time);
  S.mH.visible=true;S.mH.position.set(mx*M,0,0);const wk=t>=4?t*9:0;masterWalk(S.master,wk,t>=4&&t<12,t>=2.5&&(t<4||ph<.3));
  for(let i=0;i<4;i++){const zx=mx-52*(i+1);S.zH[i].position.set(zx*M,(hop>2?hop:0)*M,0);S.zH[i].scale.set(1,1,1);S.zH[i].scale.setScalar(.98);R3.zomApply(S.zr[i],hop>2?"hop":"idle",t,time,{notal:false,vein:ZV[i].vein})}
  S.amb.intensity=0;S.rainTick(time,0,0,0);S.flickerAll(time);
  const cx=Math.max(7.2,Math.min(mx*M-3,11));
  streetCam(S,7.4,2.0,4.3,7.4,1.2,0,70);
  draw3(S.scene,S.cam);vignette(.5);panel(0,VH*.09,.7);const fs=VH*.032;
  if(t<2.5)tx(e.final?"ALL THE ZOMBIES ARE CAUGHT!":"ALL FOUR HOUSES CLEARED!",VW/2,VH*.045,fs*1.2,"#e8c26a");
  else if(t<4)tx("THE MASTER RINGS HIS BELL...",VW/2,VH*.045,fs*1.2,"#f0dca8");
  else if(t<11.5){tx("ALL TOGETHER... HOP!",VW/2,VH*.045,fs*1.3,"#f0dca8");if(ph<.2)tt("DING!",S.cam?VW*(.5):0,VH*.2,fs*1.8,"#ffd84a")}
  else tx("SENT HOME TO ANOTHER DISTRICT",VW/2,VH*.045,fs*1.2,"#e8c26a");
  if(t>12.5){const a=Math.min(1,(t-12.5)/1.5);g.globalAlpha=a;panel(VH*.3,VH*.7,.62);tt("THE END",VW/2,VH*.4,VH*.1,"#e8c26a");tx("SCORE "+score,VW/2,VH*.52,VH*.045,"#fff");tx("MASTER HIP",VW/2,VH*.6,VH*.035,"#ff5ca8");if(t>14.5&&Math.floor(t*2)%2===0)tx(e.final?"TAP: PLAY AGAIN":"TAP: CONTINUE TO CHAPTER 2",VW/2,VH*.67,VH*.03,"#c0b090");g.globalAlpha=1}
  if(t<.8)shade(1-t/.8)}

function renderChap(){const c=CH,t=c.t,F2=V3.face;
  if(t<.7){const k=t/.7;const cam=F2.cam;F2.holders.forEach(h=>h.visible=false);draw3(F2.scene,cam);shade(1);g.fillStyle="rgba(120,0,20,"+(.1+.2*k)+")";g.fillRect(0,0,VW,VH);
    const d=(26-k*18)*VH/514*1.2,sz=(2+k*9)*VH/514*1.6;g.fillStyle="#ff2a1a";g.shadowColor="#f00";g.shadowBlur=sz*2;g.fillRect(VW/2-d-sz,VH/2-sz/2,sz,sz);g.fillRect(VW/2+d,VH/2-sz/2,sz,sz);g.shadowBlur=0;return}
  const u=t-.7,k=(c.n-1)%4,e=Math.min(1,Math.max(0,(u-.25)/.55)),sm=e*e*(3-2*e);F2.show(k);
  const rig=F2.zr[k],hold=F2.holders[k];hold.rotation.y=-Math.PI/2;
  R3.zomApply(rig,"idle",u,time,{open:1,hot:1,storm:u<1.2,notal:true,vein:ZV[k].vein});rig.flash(u<.07?1:0);
  const sh=(1-sm)*.05,push=1.45+(1-sm)*1.3,cam=F2.cam;cam.aspect=VW/VH;cam.fov=34;cam.position.set((Math.random()-.5)*sh,1.68+(Math.random()-.5)*sh,push);cam.lookAt(0,1.64,0);cam.updateProjectionMatrix();
  draw3(F2.scene,cam);vignette(.75);if(u<.1)shade(1-u/.1,"#fff");
  if(u>.95){const txt="CHAPTER "+c.n,n=Math.min(txt.length,Math.floor((u-.95)*14));
    g.fillStyle="#fff";g.strokeStyle="#000";g.lineWidth=4;const bw=Math.min(VW*.6,VH*1.1),bh=VH*.15,bx=VW/2-bw/2,by=VH*.06;g.beginPath();g.roundRect?g.roundRect(bx,by,bw,bh,bh*.3):g.rect(bx,by,bw,bh);g.fill();g.stroke();
    g.beginPath();g.moveTo(VW/2-bh*.3,by+bh);g.lineTo(VW/2+bh*.25,by+bh);g.lineTo(VW/2+bh*.55,by+bh+bh*.4);g.closePath();g.fill();
    g.font="800 "+bh*.5+"px "+SERIF;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#1a0a14";try{g.letterSpacing=bh*.04+"px"}catch(_){}g.fillText(txt.slice(0,n),VW/2,by+bh/2);
    if(u>1.9)tt(CHN[c.n]||"",VW/2,VH*.78,VH*.06,"#e8c26a");
    if(c.n>=2&&u>2.4){panel(VH*.82,VH*.98,.8);if(Math.floor(t*3)%2===0)tx("NEXT CHAPTER >>",VW/2,VH*.855,VH*.04,"#e8c26a");tx("UNLOCK CODE  "+lvCode(c.n)+"  OPENS CHAPTER "+c.n,VW/2,VH*.915,VH*.032,"#7fe0ff");tx("ENTER IT AT THE TITLE (CODE BUTTON).  TAP TO CONTINUE",VW/2,VH*.96,VH*.022,"#b8a888")}}}

/* ---------- maze (chapter 1) ---------- */
function renderMaze(dt){const m=V3.maze;m.update(dt,time,VW,VH);draw3(m.scene,m.cam);vignette(.45);
  if(frT>0)shade(.12,"#2a40b0");
  const u=UI();
  if(state==="play"||state==="ready"||state==="paused"||state==="dying"){
    /* progress: items left + houses cleared */
    const done=cleared.filter(Boolean).length;tx("ITEMS LEFT "+pelLeft,VW/2,VH*.05,16*u,"#e8c26a");tx("HOUSES "+done+"/4",VW/2,VH*.05+22*u,13*u,"#c8b898");
    if(breathT>0){const k=breathT/BREATH_T;bar(VW/2-80*u,VH*.05+40*u,160*u,8*u,k,"#8ad8ff");tx("BREATH",VW/2,VH*.05+58*u,11*u,"#8ad8ff")}
    if(sel&&(state==="play"||state==="ready"))tx("TAP A PATH TILE TO PLACE IT",VW/2,VH*.9,16*u,"#ffd84a")}
  J.forEach(j=>{if(j.stun>0||j.rev>0){const s=m.screenOf(j.x+.5,1.8,j.y+.5);if(j.stun>0)tx("✦ ✦ ✦",s.x,s.y,18*u,"#ffe066")}});
  popups.forEach(p=>{const s=m.screenOf(p.x+.5,1.5+(0.9-p.t)*.9,p.y+.5);tx(String(p.s),s.x,s.y,17*u,"#7fe6ff")});
  if(flashFx>0){const k=flashFx/(flashCol==="#ff5a1f"?1:.7);g.save();g.globalAlpha=Math.min(.7,k);const r=Math.hypot(VW,VH)/2;const gr=g.createRadialGradient(VW/2,VH/2,10,VW/2,VH/2,r);gr.addColorStop(0,"rgba(255,255,255,"+Math.min(.9,k)+")");gr.addColorStop(.35,flashCol);gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,VW,VH);g.restore()}
  if(bannerT>0){const k=Math.min(1,(1.4-bannerT)*8),sc=1+(1-k)*.5;g.save();g.translate(VW/2,VH*.34);g.scale(sc,sc);g.globalAlpha=Math.min(1,bannerT*3);tt(bannerTxt,0,0,30*u,bannerTxt[0]==="B"?"#ffd84a":bannerTxt[0]==="H"?"#9fe6ff":"#ffcf8a");g.restore()}
  if(state==="clear"&&Math.floor(stateT*6)%2===0)shade(.2,"#fff");
  if(cut){shade(cgOK?.78:.55);if(!cgOK)tt(cut.k==="rosary"?"ROSARY":cut.k==="water"?"HOLY WATER":cut.k==="mirror"?"BAGUA MIRROR":"DEEP BREATH",VW/2,VH/2,40*u,"#e8c26a")}
  if(state==="title")shade(.35)}

/* ---------- boss house fight ---------- */
function renderFight(dt){const f=F;if(!f)return;const k=f.k,B=BOSS[k],h=f.h,b=f.b,u=UI(),scn=V3.fight.update(dt,time,VW,VH);draw3(scn,V3.fight.cam);
  vignette(.55);if(f.flash>0)shade(Math.min(.8,f.flash*2),"#fffadc");
  /* top bar */
  panel(0,VH*.2,.5);tx("HIP",VW*.04,VH*.1,15*u,"#e8c26a","left");hearts(VW*.04+12*u,VH*.145,h.hp,6,7*u);
  tx(HOUSE[k].boss,VW-VW*.04,VH*.1,15*u,"#e8c26a","right");const bw=Math.min(VW*.32,440*u);bar(VW-VW*.04-bw,VH*.125,bw,13*u,b.hp/b.max,b.enr?"#ff7a2a":ZV[k].vein);
  tx("HOUSE "+(k+1)+" · "+HOUSE[k].name,VW/2,VH*.975,13*u,"#c8b8e8");
  if(f.enrT>0)tt("ENRAGED!",VW/2,VH*.24,30*u,"#ff7a2a");
  if(f.cmb>=2&&f.cmbT>0)tx(f.cmb+" HITS!",VW*.14,VH*.2,(20+Math.min(14,f.cmb*2))*u,"#ffd84a","left");
  if(f.phase==="intro"){const a=Math.min(1,f.t*3,(1.8-f.t)*3);g.globalAlpha=a;panel(VH*.28,VH*.74,.62);tt("HOUSE "+(k+1),VW/2,VH*.37,46*u,"#e8c26a");tx(HOUSE[k].name,VW/2,VH*.46,20*u,"#fff");tx("VS "+HOUSE[k].boss,VW/2,VH*.52,20*u,ZV[k].vein);tx("DIFFICULTY "+"★".repeat(k+1)+"☆".repeat(3-k),VW/2,VH*.585,15*u,"#e8c26a");
    tx("HOLD BACK = BLOCK   ·   DOUBLE TAP = DASH",VW/2,VH*.645,13*u,"#c8b8e8");tx("DOWN, DOWN-FWD, FWD + PUNCH = SPIRIT BALL   ·   or the SPECIAL button",VW/2,VH*.69,13*u,"#7fe0ff");g.globalAlpha=1}
  if(f.phase==="fight"&&f.t<.9)tt("FIGHT!",VW/2,VH*.34,56*u,"#ff5a3a");
  if(f.phase==="win"&&f.koT>.2){const s=1+Math.max(0,.5-f.koT)*2;g.save();g.translate(VW/2,VH*.34);g.scale(s,s);tt("K.O.!",0,0,70*u,"#ffd84a");g.restore();if(f.koT>1)tx("+"+(1000*(k+1)+h.hp*100),VW/2,VH*.46,26*u,"#fff")}
  if(f.phase==="cg")shade(.88);
  if(f.phase==="lose"){shade(.45);tt("DEFEATED",VW/2,VH*.4,56*u,"#ff4a3a")}
  if(f.pause){shade(.6);tt("PAUSED",VW/2,VH*.42,50*u,"#fff");tx("PRESS START",VW/2,VH*.52,18*u,"#c8b8e8")}}

/* ---------- chapter 2: first-person alley ---------- */
function renderFP(dt){const f=FP;if(!f)return;const u=UI(),scn=V3.alley.update(dt,time,VW,VH);draw3(scn,V3.alley.cam);
  const s=designBegin();
  if(f.beam>0){g.save();g.globalAlpha=Math.min(1,f.beam*4);g.globalCompositeOperation="lighter";const gr=g.createRadialGradient(228,330,10,228,HZ,260);gr.addColorStop(0,"rgba(255,255,230,.95)");gr.addColorStop(1,"rgba(255,220,120,0)");g.fillStyle=gr;g.beginPath();g.moveTo(180,340);g.lineTo(276,340);g.lineTo(330,HZ-30);g.lineTo(126,HZ-30);g.fill();g.restore()}
  if(f.shock>0){const k=1-f.shock/.7;g.save();g.globalCompositeOperation="lighter";g.strokeStyle="rgba(255,230,140,"+(1-k)+")";g.lineWidth=8*(1-k)+2;g.beginPath();g.ellipse(228,HZ+60,40+k*360,16+k*140,0,0,7);g.stroke();g.restore()}
  if(f.pap){const k=f.pap.t/.3,px=228+(f.pap.tx-228)*k,py=420+(f.pap.ty-420)*k;g.save();g.translate(px,py);g.rotate(time*20);g.fillStyle="#f4d84a";g.fillRect(-9,-12,18,24);g.fillStyle="#c8281c";g.fillRect(-5,-6,10,3);g.fillRect(-5,2,10,3);g.restore()}
  fpHands(f,time);
  f.fx.forEach(q=>{g.globalAlpha=Math.min(1,q.l*2);g.fillStyle=q.c;g.fillRect(q.x,q.y,q.s,q.s)});g.globalAlpha=1;designEnd();
  vignette(.55);if(f.red>0)shade(Math.min(.55,f.red),"#ff1e1e");if(f.flash>0)shade(Math.min(.8,f.flash*2),"#fffadc");
  panel(0,VH*.2,.5);tx("HIP",VW*.04,VH*.1,15*u,"#e8c26a","left");hearts(VW*.04+12*u,VH*.145,f.hp,8,6*u);
  tx("CHAPTER 2 · WAVE "+(f.wave+1)+"/3",VW-VW*.04,VH*.1,15*u,"#e8c26a","right");tx("KILLS "+f.kills,VW-VW*.04,VH*.145,13*u,"#c8b8e8","right");
  if(f.phase==="play"&&f.cd>0)tx("CHANT "+f.cd.toFixed(1)+"s",VW/2,VH*.975,13*u,"#c8b8e8");else if(f.phase==="play"&&!f.chantOn)tx("HOLD CHANT",VW/2,VH*.975,13*u,"#e8c26a");
  if(f.phase==="intro"){const a=Math.min(1,f.t*3,(2.8-f.t)*3);g.globalAlpha=a;panel(VH*.22,VH*.78,.7);tt("CHAPTER 2",VW/2,VH*.32,46*u,"#e8c26a");tx("THE HAUNTED ALLEY",VW/2,VH*.4,20*u,"#fff");tx("FIRST-PERSON FIGHT",VW/2,VH*.46,17*u,"#ff5ca8");
    ["LEFT / RIGHT : DODGE","DOWN : GUARD","PUNCH · KICK","HOLD CHANT : SEAL BURST","PAPER · WATER · MIRROR : ITEMS"].forEach((t,i)=>tx(t,VW/2,VH*.54+i*VH*.045,14*u,"#c8b8e8"));g.globalAlpha=1}
  if(f.phase==="play"&&f.ban>0){const a=Math.min(1,f.ban*2,(2-f.ban)*4);g.globalAlpha=a;tt("WAVE "+(f.wave+1),VW/2,VH*.3,48*u,"#e8c26a");tx(WAVES[f.wave].name,VW/2,VH*.38,20*u,"#fff");g.globalAlpha=1}
  if(f.phase==="wavebreak")tt("WAVE "+(f.wave+1)+" CLEAR!",VW/2,VH*.38,40*u,"#ffd84a");
  if(f.phase==="lose"){shade(.5);tt("DEFEATED",VW/2,VH*.42,56*u,"#ff4a3a")}
  if(f.phase==="clear"){panel(VH*.25,VH*.75,.65);tt("CHAPTER 2 CLEAR!",VW/2,VH*.36,44*u,"#e8c26a");tx("SCORE "+score,VW/2,VH*.46,24*u,"#fff");tx("NEXT: CHAPTER 3",VW/2,VH*.55,20*u,"#ff5ca8");if(f.t>3&&Math.floor(time*2)%2===0)tx("TAP TO CONTINUE",VW/2,VH*.65,17*u,"#c8b8e8")}
  if(f.pause){shade(.6);tt("PAUSED",VW/2,VH*.42,50*u,"#fff");tx("PRESS START",VW/2,VH*.52,18*u,"#c8b8e8")}}

/* ---------- chapter 3: arrow hunt ---------- */
function renderArch(dt){const f=AR;if(!f)return;const u=UI(),scn=V3.arch.update(dt,time,VW,VH);draw3(scn,V3.arch.cam);
  const s=designBegin(),cam=f.cam;
  f.shots.forEach(sh=>{const k=Math.min(1,sh.t/.2),x0=300,y0=470,xx=x0+(sh.tx-x0)*k,yy=y0+(sh.ty-y0)*k,sc=1-.8*k;g.save();g.globalAlpha=sh.t<.3?1:Math.max(0,1-(sh.t-.3)/.2);g.strokeStyle="#d8b070";g.lineWidth=3*sc+1;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+(x0-xx)*.18,yy+(y0-yy)*.18);g.stroke();
    if(sh.t>.2){g.fillStyle=sh.hit?"#fff3a0":"#9a9aa8";g.fillRect(sh.tx-3,sh.ty-3,6,6);if(sh.hit){g.strokeStyle="rgba(255,240,160,"+Math.max(0,1-(sh.t-.2)*5)+")";g.lineWidth=3;g.beginPath();g.arc(sh.tx,sh.ty,8+(sh.t-.2)*70,0,7);g.stroke()}}g.restore()});
  f.z.forEach(z=>{if(z.st==="up"||z.st==="rise"||(z.wk&&(z.st==="walk"||z.st==="jump"))){const sx=arPose(z).cx-cam;if(sx<8||sx>448){const lx=sx<8;g.fillStyle="rgba(255,60,50,"+(.5+.4*Math.sin(time*14))+")";g.beginPath();if(lx){g.moveTo(8,300);g.lineTo(34,282);g.lineTo(34,318)}else{g.moveTo(448,300);g.lineTo(422,282);g.lineTo(422,318)}g.fill()}}});
  if(f.phase!=="slash"){const tx0=228,ty=250+f.aim;g.save();g.strokeStyle=f.drawP>=1?"#ffe066":"rgba(255,255,255,.85)";g.lineWidth=2;g.beginPath();g.arc(tx0,ty,13+(1-f.drawP)*9,0,7);g.stroke();g.beginPath();g.moveTo(tx0-22,ty);g.lineTo(tx0-8,ty);g.moveTo(tx0+8,ty);g.lineTo(tx0+22,ty);g.moveTo(tx0,ty-22);g.lineTo(tx0,ty-8);g.moveTo(tx0,ty+8);g.lineTo(tx0,ty+22);g.stroke();g.fillStyle="#ff3a2a";g.fillRect(tx0-1,ty-1,3,3);g.restore()}
  designEnd();vignette(.5);if(f.red>0)shade(Math.min(.5,f.red*.6),"#ff1e1e");if(f.flash>0)shade(Math.min(.7,f.flash*2),"#fffadc");
  panel(0,VH*.2,.5);tx("ARROWS "+f.arrows,VW*.04,VH*.1,15*u,"#e8c26a","left");for(let i=0;i<12;i++){g.fillStyle=i<f.arrows?"#d8b070":"#3a2a44";g.fillRect(VW*.04+i*9*u,VH*.13,3*u,18*u)}
  tx("ZOMBIES "+f.left,VW-VW*.04,VH*.1,15*u,"#9aff9a","right");tx("MISSES",VW/2,VH*.1,13*u,"#c8b8e8");for(let i=0;i<3;i++)tx(i<3-f.miss?"●":"✕",VW/2-26*u+i*26*u,VH*.147,17*u,i<3-f.miss?"#9aff9a":"#ff4a4a");
  if(f.msgT>0){g.globalAlpha=Math.min(1,f.msgT*3);tt(f.msg,VW/2,VH*.3,40*u,f.msg==="MISS"?"#ff7a7a":"#ffd86b");g.globalAlpha=1}
  if(f.phase==="intro"){panel(VH*.24,VH*.76,.7);tt("CHAPTER 3",VW/2,VH*.34,46*u,"#e8c26a");tx("THE ARROW HUNT",VW/2,VH*.42,22*u,"#fff");tx("11 ARROWS · 9 ZOMBIES · 3 MISSES",VW/2,VH*.49,17*u,"#ff5ca8");tx("HOLD SHOOT TO DRAW · RELEASE TO LOOSE",VW/2,VH*.56,14*u,"#c8b8e8");tx("LEFT / RIGHT / UP / DOWN : TURN AND AIM",VW/2,VH*.61,14*u,"#c8b8e8");tx("MIRROR SENDS A WALKER BACK",VW/2,VH*.66,14*u,"#7fe0ff");tx("IT REACHES YOU: SLASH WITH THE PEACH SWORD",VW/2,VH*.71,14*u,"#ffb070")}
  if(f.phase==="win"){panel(VH*.3,VH*.7,.62);tt("CHAPTER 3 CLEAR!",VW/2,VH*.43,44*u,"#e8c26a");tx("SCORE "+score,VW/2,VH*.54,24*u,"#fff")}
  if(f.phase==="lose"){panel(VH*.28,VH*.72,.7);tt("THEY GOT AWAY...",VW/2,VH*.4,44*u,"#ff5c7a");tx(f.why,VW/2,VH*.5,20*u,"#fff");if(f.l>1.2&&Math.floor(time*2)%2===0)tx("TAP TO TRY AGAIN",VW/2,VH*.6,18*u,"#c8b8e8")}
  if(f.pause){shade(.6);tt("PAUSED",VW/2,VH*.42,50*u,"#e8c26a")}}

/* ---------- main render ---------- */
let lastDT=.016;
function render(dt){
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,VW,VH);
  if(state==="fight")renderFight(dt);else if(state==="fp")renderFP(dt);else if(state==="arch")renderArch(dt);
  else if(state==="chap")renderChap();else if(state==="intro")renderIntro();else if(state==="ending")renderEnding();
  else renderMaze(dt)}

/* ---------- mode labels / buttons ---------- */
let lastMode="";
function modeTick(){const m=document.body.dataset.mode||"";if(m===lastMode)return;lastMode=m;$("pbl").textContent="Pause"}
function pauseToggle(){if(state==="play")setState("paused");else if(state==="paused")setState("play");else if(F&&state==="fight"&&F.phase==="fight")F.pause=!F.pause;else if(FP&&state==="fp"&&FP.phase==="play")FP.pause=!FP.pause;else if(AR&&state==="arch"&&(AR.phase==="play"||AR.pause))AR.pause=!AR.pause}

/* ---------- input ---------- */
const KEY={ArrowUp:UP,w:UP,W:UP,ArrowLeft:LEFT,a:LEFT,A:LEFT,ArrowDown:DOWN,s:DOWN,S:DOWN,ArrowRight:RIGHT,d:RIGHT,D:RIGHT};
function poke(){if(state==="intro"){if(INTRO&&INTRO.t>1.5)introEnd();return}if(state==="chap"){if(CH&&CH.t>1.8)chapEnd();return}if(state==="arch"){if(AR&&AR.pause)AR.pause=false;else if(AR&&AR.phase==="slash")slashSwing();else if(AR&&AR.phase==="lose"&&AR.l>1.2)startChapter(3,beginArch);return}
  if(state==="title"||state==="gameover"){goFull();startGame()}else if(state==="paused")setState("play");else if(state==="fight"){if(F&&F.pause)F.pause=false}else if(state==="fp"){if(FP&&FP.pause)FP.pause=false;else if(FP&&FP.phase==="clear"&&FP.t>3)startChapter(3,beginArch)}else if(state==="ending"&&END&&END.t>14.5){if(END.final)startGame();else startPart2()}}
addEventListener("keyup",e=>{if(state==="arch")archKey(e,0);else if(state==="fight")fightKey(e,0);else if(state==="fp")fpKey(e,0)});
addEventListener("keydown",e=>{if(e.target&&e.target.tagName==="INPUT")return;
  if(state==="intro"){if(INTRO&&INTRO.t>1.5)introEnd();return}if(state==="chap"){if(CH&&CH.t>1.8)chapEnd();return}if(state==="arch"){archKey(e,1);return}if(state==="fight"){fightKey(e,1);return}if(state==="fp"){fpKey(e,1);return}
  const d=KEY[e.key];if(d){e.preventDefault();P.want=d;poke()}
  else if(e.key==="b"||e.key==="B"||e.key==="4")useBreath();
  else if(e.key==="p"||e.key==="P"){if(state==="play")setState("paused");else if(state==="paused")setState("play")}
  else if(e.key==="1"||e.key==="2"||e.key==="3")selCard(["rosary","water","mirror"][+e.key-1]);else if(e.key==="m"||e.key==="M")$("mus").click();else if(e.key==="n"||e.key==="N")$("snd").click();else if(e.key===" "||e.key==="Enter")poke()});
let sx=0,sy=0,sdown=false,dx0=0,dy0=0;
const isUI=t=>t&&t.closest&&t.closest("button,a,#codebox,#tray");
addEventListener("pointerdown",e=>{if(isUI(e.target))return;sx=e.clientX;sy=e.clientY;dx0=sx;dy0=sy;sdown=true;poke()});
addEventListener("pointermove",e=>{if(!sdown||state==="fight"||state==="fp"||state==="arch")return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>22){P.want=Math.abs(dx)>Math.abs(dy)?(dx>0?RIGHT:LEFT):(dy>0?DOWN:UP);sx=e.clientX;sy=e.clientY}});
addEventListener("pointerup",e=>{if(sdown&&sel&&Math.hypot(e.clientX-dx0,e.clientY-dy0)<14)placeAt(e.clientX,e.clientY);sdown=false});
function hold(id,down,up){const b=$(id);if(!b)return;const on=e=>{e.preventDefault();e.stopPropagation();b.classList.add("on");down()},off=e=>{if(!b.classList.contains("on"))return;b.classList.remove("on");if(up)up()};b.addEventListener("pointerdown",on);["pointerup","pointercancel","pointerleave"].forEach(ev=>b.addEventListener(ev,off))}
/* cross pad: one pad, meaning follows the screen */
const MZ={u:UP,d:DOWN,l:LEFT,r:RIGHT};
["u","d","l","r"].forEach(k=>hold("fb-"+k,()=>{
  if(state==="fight"){if(k==="u")heroDo("jump");else fkSet(k,1)}
  else if(state==="fp"){if(k==="u")FK.c=1;else FK[k]=1}
  else if(state==="arch"){if(k==="u")AK.u=1;else FK[k]=1}
  else{P.want=MZ[k];poke()}},()=>{
  if(state==="fight"){if(k!=="u")fkSet(k,0)}else if(state==="fp"){if(k==="u")FK.c=0;else FK[k]=0}else if(state==="arch"){if(k==="u")AK.u=0;else FK[k]=0}
  else{}}));
/* six buttons */
const SIX={
 "fb-lp":{fight:()=>heroDo("lp"),fp:()=>fpDo("punch"),arch:()=>archPress(),archUp:()=>archRelease()},
 "fb-hp":{fight:()=>heroDo("hp"),arch:()=>arMirror()},
 "fb-sp":{fight:()=>startSpecial(),fp:()=>{FK.c=1},fpUp:()=>{FK.c=0}},
 "fb-lk":{fight:()=>heroDo("lk"),fp:()=>fpDo("kick")},
 "fb-hk":{fight:()=>heroDo("hk")},
 "fb-jump":{fight:()=>heroDo("jump")}};
Object.keys(SIX).forEach(id=>{const o=SIX[id];hold(id,()=>{const f=o[state];if(f)f()},()=>{const f=o[state+"Up"];if(f)f()})});
[["fb-paper","paper"],["fb-water","water"],["fb-mirror","mirror"],["fb-chant","chant"]].forEach(([id,a])=>hold(id,()=>{if(state==="arch"){if(a==="mirror")arMirror()}else if(state==="fp"||state==="fight")heroDo(a)}));
$("pausebtn").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();pauseToggle()});
$("brb").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();useBreath()});
$("bcode").onclick=e=>{e.stopPropagation();enterCode()};
$("bstart").onclick=()=>{if(state==="title"||state==="gameover"){goFull();startGame()}else if(state==="paused")setState("play")};
$("bstop").onclick=()=>{if(state==="play")setState("paused")};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="play")setState("paused");else if(document.hidden&&state==="fight"&&F&&F.phase==="fight")F.pause=true;else if(document.hidden&&state==="fp"&&FP&&FP.phase==="play")FP.pause=true;else if(document.hidden&&state==="arch"&&AR&&AR.phase==="play")AR.pause=true});
["contextmenu","selectstart","dragstart"].forEach(ev=>addEventListener(ev,e=>e.preventDefault(),{capture:true}));
addEventListener("resize",layout);addEventListener("orientationchange",()=>setTimeout(layout,250));document.addEventListener("fullscreenchange",()=>setTimeout(layout,150));if(window.visualViewport)visualViewport.addEventListener("resize",layout);

/* ---------- boot ---------- */
let lastT=performance.now(),errOnce={},slowT=0;R3.q=1;
function loop(now){const raw=(now-lastT)/1000,dt=Math.min(.05,raw);lastT=now;lastDT=dt;
  /* adaptive sharpness: if the device is slow, render fewer pixels (keeps the game playable) */
  if(!document.hidden&&raw<.5){if(raw>1/32)slowT+=raw;else slowT=Math.max(0,slowT-raw*.5);if(slowT>2&&R3.q>.55){R3.q=Math.max(.55,R3.q*.85);slowT=0;layout()}}
  try{update(dt);modeTick();render(dt)}catch(e){const k=String(e&&e.message);if(!errOnce[k]){errOnce[k]=1;console.error("MH loop:",e&&e.stack||e)}}
  requestAnimationFrame(loop)}
function boot(){try{initGL()}catch(e){console.error("WebGL failed",e);document.body.insertAdjacentHTML("beforeend",'<div style="position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:#05060c;color:#e8c26a;text-align:center;padding:30px;font-size:20px">This game needs WebGL (3D graphics). Please open it in a recent Chrome or Safari.</div>');return}
  fsBtn();newLevel();resetActors();updHud();setState("title");lastT=performance.now();requestAnimationFrame(loop)}
boot();
window.__t={fkSet,heroDo,startAtk,lvCode,eat,get powerGot(){return powerGot},get pel(){return pel},startIntro,get INTRO(){return INTRO},beginGame,beginPart2,beginArch,startChapter,get AR(){return AR},get CH(){return CH},update,render,P,get breathT(){return breathT},get hand(){return hand},get J(){return J},get state(){return state},get pelLeft(){return pelLeft},get score(){return score},get lives(){return lives},startGame,setState,startFight,startPart2,fpDo,get FP(){return FP},startEnding,get F(){return F},get END(){return END},DOORS,get cleared(){return cleared},get frT(){return frT},canP,ROWS,startSpecial,slashStart,arMirror,archPress,archRelease};
