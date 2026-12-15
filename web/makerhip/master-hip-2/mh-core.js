/* Master Hip 3D core: renderer, procedural textures, realistic character rigs (hero, jiangshi, master) */
"use strict";
const R3={};
(function(){
const T=THREE,DEG=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
R3.DEG=DEG;R3.clamp=clamp;

/* ---------- textures drawn on canvases ---------- */
function rnd(seed){let s=(seed|0)||1;return()=>(s=(s*16807)%2147483647)/2147483647}
function cnv(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function ctex(w,h,fn,rep,lin){const c=cnv(w,h),x=c.getContext("2d");fn(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=lin?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function speckle(x,w,h,n,seed,a,cols){const r=rnd(seed);for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(r()*cols.length)];x.globalAlpha=a*(.4+r()*.6);x.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}x.globalAlpha=1}
R3.rnd=rnd;R3.cnv=cnv;R3.ctex=ctex;
const TX={};R3.TX=TX;
TX.glow=ctex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64)});
TX.tiedye=ctex(256,256,(x,w,h)=>{x.fillStyle="#f2c230";x.fillRect(0,0,w,h);const cols=["#e8402c","#ff7ac0","#3ad89a","#6a9aff","#ff8a1f","#a24bff","#ffe14a"];
  for(let k=0;k<7;k++){const cx=w*(.2+.6*((k*37)%10)/10),cy=h*(.15+.7*((k*53)%10)/10);for(let r=90;r>6;r-=11){x.fillStyle=cols[(Math.floor(r/11)+k)%cols.length];x.globalAlpha=.55;x.beginPath();x.arc(cx,cy,r*(.55+.1*Math.sin(r)),0,7);x.fill()}}
  x.globalAlpha=.25;for(let i=0;i<260;i++){x.fillStyle=i%2?"#fff":"#000";x.fillRect(Math.random()*w,Math.random()*h,2,1)}x.globalAlpha=1},[1,1]);
TX.denim=ctex(128,128,(x,w,h)=>{x.fillStyle="#2c58a8";x.fillRect(0,0,w,h);for(let i=0;i<w;i+=2){x.fillStyle=i%4?"rgba(10,30,80,.35)":"rgba(120,160,230,.25)";x.fillRect(i,0,1,h)}speckle(x,w,h,500,3,.5,["#7aa0e0","#12306a"])},[2,2]);
TX.talisman=ctex(128,320,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,"#c9b04e");g.addColorStop(.5,"#f0dc84");g.addColorStop(1,"#c0a443");x.fillStyle=g;x.fillRect(0,0,w,h);speckle(x,w,h,900,5,.35,["#8a6a20","#fff6c0"]);
  x.strokeStyle="#9a1208";x.lineWidth=6;x.lineCap="round";x.strokeRect(10,10,w-20,h-20);x.lineWidth=7;x.beginPath();x.moveTo(w/2,26);x.lineTo(w/2,h-30);for(let k=0;k<5;k++){const yy=44+k*52;x.moveTo(w/2-30,yy);x.lineTo(w/2+30,yy);x.moveTo(w/2-22,yy+16);x.lineTo(w/2+22,yy+16);x.moveTo(w/2+22,yy+16);x.lineTo(w/2+12,yy+34)}x.stroke();
  x.fillStyle="#9a1208";x.beginPath();x.arc(w/2,h-48,12,0,7);x.fill()});
TX.silk=(c1,c2)=>ctex(128,128,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);x.strokeStyle=c2;x.globalAlpha=.35;x.lineWidth=2;for(let i=-h;i<w;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke()}x.globalAlpha=.2;for(let i=0;i<w;i+=32){x.fillStyle=c2;x.beginPath();x.arc(i+16,64,9,0,7);x.fill()}speckle(x,w,h,400,9,.25,["#000","#fff"])},[2,3]);
TX.skin=(c)=>ctex(64,64,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);speckle(x,w,h,200,12,.18,["#000","#fff","#a05030"])},[1,1]);
TX.cloth=(c)=>ctex(64,64,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<w;i+=2){x.fillStyle="rgba(0,0,0,.12)";x.fillRect(i,0,1,h);x.fillStyle="rgba(255,255,255,.05)";x.fillRect(0,i,w,1)}},[2,2]);
TX.peace=ctex(64,64,(x,w,h)=>{x.fillStyle="#e8c030";x.fillRect(0,0,w,h);x.strokeStyle="#5a3a08";x.lineWidth=4;x.beginPath();x.arc(32,32,22,0,7);x.moveTo(32,10);x.lineTo(32,54);x.moveTo(32,32);x.lineTo(17,47);x.moveTo(32,32);x.lineTo(47,47);x.stroke()});
TX.coin=ctex(64,64,(x,w,h)=>{x.fillStyle="#d8a830";x.fillRect(0,0,w,h);x.fillStyle="#f6dc7a";x.beginPath();x.arc(32,32,28,0,7);x.fill();x.fillStyle="#d8a830";x.beginPath();x.arc(32,32,24,0,7);x.fill();x.fillStyle="#3a2408";x.fillRect(25,25,14,14);x.fillStyle="#fff2a0";x.fillRect(27,27,10,10);x.fillStyle="#3a2408";x.fillRect(28,28,8,8)});
R3.mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.72,metalness:0},o||{}));

/* ---------- small geometry helpers ---------- */
function seg(len,r0,r1,m,rad){const g=new T.CylinderGeometry(r0,r1,len,rad||12,1);g.translate(0,-len/2,0);const me=new T.Mesh(g,m);me.castShadow=true;return me}
function ball(r,m,sx,sy,sz,w,h){const me=new T.Mesh(new T.SphereGeometry(r,w||16,h||12),m);me.scale.set(sx||1,sy||1,sz||1);me.castShadow=true;return me}
function box(w,h,d,m){const me=new T.Mesh(new T.BoxGeometry(w,h,d),m);me.castShadow=true;return me}
R3.seg=seg;R3.ball=ball;R3.box=box;
R3.sprite=(col,s,op)=>{const sp=new T.Sprite(new T.SpriteMaterial({map:TX.glow,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:op==null?1:op}));sp.scale.set(s,s,1);return sp};

/* ---------- particles (additive points) ---------- */
R3.Particles=function(max,size){const geo=new T.BufferGeometry(),pos=new Float32Array(max*3),col=new Float32Array(max*3);geo.setAttribute("position",new T.BufferAttribute(pos,3));geo.setAttribute("color",new T.BufferAttribute(col,3));
  const m=new T.PointsMaterial({size:size||.12,map:TX.glow,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});const pts=new T.Points(geo,m);pts.frustumCulled=false;pts.count=0;
  const P=[];return{pts,add(x,y,z,vx,vy,vz,life,c,g){if(P.length>=max)P.shift();const cc=new T.Color(c);P.push({x,y,z,vx,vy,vz,l:life,L:life,r:cc.r,g:cc.g,b:cc.b,gr:g==null?6:g})},
   update(dt){for(const p of P){p.l-=dt;p.vy-=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}for(let i=P.length-1;i>=0;i--)if(P[i].l<=0)P.splice(i,1);
    const n=P.length;for(let i=0;i<n;i++){const p=P[i],k=Math.min(1,p.l/p.L*1.6);pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;col[i*3]=p.r*k;col[i*3+1]=p.g*k;col[i*3+2]=p.b*k}
    geo.setDrawRange(0,n);geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true},clear(){P.length=0},get n(){return P.length}}};

/* ---------- renderer ---------- */
R3.init=function(canvas){const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.autoClear=false;R3.renderer=r;return r};
R3.resize=function(w,h){const r=R3.renderer;if(!r)return;const dpr=Math.min(window.devicePixelRatio||1,w*h>1.4e6?1.5:2)*(R3.q||1);r.setPixelRatio(dpr);r.setSize(w,h,false);R3.W=w;R3.H=h};

/* ---------- character rigs ---------- */
const LEN={hipY:.93,thigh:.46,shin:.43,ankle:.07,torso:.52,neck:.07,upper:.30,fore:.27,shZ:.2,hipZ:.095};
R3.LEN=LEN;
function buildRig(kind,V){
  V=V||{};const mats=[];
  const M=(c,o)=>{o=o||{};const m=R3.mat(c,o);m.userData.base=new T.Color(o.emissive||0x000000);m.userData.bi=o.emissiveIntensity==null?1:o.emissiveIntensity;mats.push(m);return m};
  const root=new T.Group(),body=new T.Group();root.add(body);
  const hips=new T.Group();hips.position.y=LEN.hipY;body.add(hips);
  const zom=kind==="zom",mas=kind==="master",hero=kind==="hero";
  const skinC=hero?"#dba37a":mas?"#e0b088":(V.skin||"#8f9ae0");
  const skin=M(skinC,{map:TX.skin("#ffffff"),roughness:.62,emissive:zom?(V.vein||"#a24bff"):"#000000",emissiveIntensity:zom?.12:1});
  const robeC=zom?(V.p?V.p[0]:"#2b4ccc"):mas?"#e8c030":"#f2c230";
  const trimC=zom?(V.p?V.p[1]:"#d83a32"):mas?"#c8281c":"#8a5a30";
  const dark=M("#16101a",{roughness:.9});
  const robe=M("#ffffff",{map:hero?TX.tiedye:TX.silk(robeC,zom?"#ffffff":"#8a1a12"),roughness:.55});
  const trim=M(trimC,{roughness:.55});
  const jeans=M("#ffffff",{map:hero?TX.denim:TX.cloth(zom?(V.legs||"#cfd3ff"):"#e8e8f0"),roughness:.85});
  const eyeM=M("#120a16",{roughness:.4,emissive:"#000000"});
  const J={};
  /* legs */
  for(const s of[1,-1]){const n=s>0?"N":"F";
    const leg=new T.Group();leg.position.z=s*LEN.hipZ;hips.add(leg);
    leg.add(seg(LEN.thigh,.082,.064,jeans,14));leg.add(ball(.083,jeans));
    const knee=new T.Group();knee.position.y=-LEN.thigh;leg.add(knee);knee.add(ball(.066,jeans));
    const shinTop=.062,shinBot=hero?.1:.058;
    knee.add(seg(LEN.shin,shinTop,shinBot,jeans,14));
    const ank=new T.Group();ank.position.y=-LEN.shin;knee.add(ank);
    if(hero){const sole=box(.3,.035,.115,M("#5a3a1a",{roughness:.9}));sole.position.set(.07,-.0,0);ank.add(sole);const foot=box(.22,.04,.095,skin);foot.position.set(.06,.035,0);ank.add(foot);
      const strap=box(.05,.05,.1,M("#7a4a24"));strap.position.set(.05,.065,0);ank.add(strap);ank.position.y=-LEN.shin-.0;}
    else{const sh=box(.27,.075,.115,M(zom?"#0e0a12":"#16101a",{roughness:.85}));sh.position.set(.065,.0,0);ank.add(sh);const sl=box(.28,.018,.12,M("#e8e8ee"));sl.position.set(.065,-.04,0);ank.add(sl)}
    J["leg"+n]=leg;J["knee"+n]=knee;J["ank"+n]=ank;
  }
  /* pelvis */
  const pel=ball(.15,hero?jeans:zom?robe:robe,.78,.7,1.05);pel.position.y=.0;hips.add(pel);
  /* torso */
  const torso=new T.Group();hips.add(torso);J.torso=torso;
  const tg=new T.CylinderGeometry(zom?.19:.175,zom?.17:.135,LEN.torso+.04,20,1);tg.translate(0,(LEN.torso)/2,0);
  const tm=new T.Mesh(tg,robe);tm.scale.set(hero?.62:.66,1,1);tm.castShadow=true;torso.add(tm);
  if(hero){const belt=seg(.045,.168,.168,M("#6a4220"),20);belt.position.y=.035;belt.scale.x=.66;torso.add(belt);const bk=box(.02,.04,.05,M("#e8c030",{metalness:.7,roughness:.3}));bk.position.set(.115,-.0,0);bk.position.y=-.01;torso.add(bk);
    const beads=M("#e8402c");[0,1,2].forEach(i=>{const t=new T.Mesh(new T.TorusGeometry(.085+.01*i,.008,6,20),M(["#e8402c","#3ad89a","#ffd84a"][i]));t.rotation.x=Math.PI/2.4;t.position.set(.07,LEN.torso-.05-.04*i,0);t.scale.set(.9,1,1);torso.add(t)});
    const med=new T.Mesh(new T.CylinderGeometry(.03,.03,.008,16),M("#fff",{map:TX.peace,metalness:.4}));med.rotation.z=Math.PI/2;med.position.set(.125,LEN.torso-.2,0);torso.add(med)}
  else{const sash=seg(.07,.176,.17,trim,20);sash.position.y=.1;sash.scale.x=.66;torso.add(sash);
    const skirt=seg(.5,.195,.205,robe,20);skirt.position.y=.02;skirt.scale.set(.74,1,1);torso.add(skirt);
    const hem=seg(.06,.208,.208,trim,20);hem.position.y=-.43;hem.scale.set(.74,1,1);torso.add(hem);
    const patch=new T.Mesh(new T.PlaneGeometry(.17,.17),M(mas?"#c8281c":"#e8b020",{roughness:.4,metalness:.4}));patch.position.set(.119,.32,0);patch.rotation.y=Math.PI/2;torso.add(patch);
    const pm=M("#120a16");const pr=box(.004,.13,.004,pm);pr.position.set(.121,.32,0);torso.add(pr);const pr2=box(.004,.004,.1,pm);pr2.position.set(.121,.32,0);torso.add(pr2);
    const col=seg(.05,.075,.085,trim,16);col.position.y=LEN.torso+.04;torso.add(col)}
  /* neck + head */
  const neck=new T.Group();neck.position.y=LEN.torso;torso.add(neck);const nk=seg(.1,.042,.048,skin,12);nk.position.y=.07;nk.rotation.z=0;neck.add(nk);nk.scale.set(1,-1,1);nk.position.y=.0;
  const head=new T.Group();head.position.y=LEN.neck;neck.add(head);J.head=head;
  const hm=ball(.1,skin,.98,1.15,.92,22,16);hm.position.y=.115;head.add(hm);
  for(const s of[1,-1]){const ear=ball(.02,skin,.5,1,.8);ear.position.set(-.005,.105,s*.093);head.add(ear)}
  const nose=ball(.017,skin,1.2,1.2,.9);nose.position.set(.1,.095,0);head.add(nose);
  const eyeW=M("#f4f0e8",{roughness:.3});
  const eyes=[];
  for(const s of[1,-1]){
    if(zom){const e=ball(.019,eyeM,.6,1.1,1.5);e.position.set(.088,.13,s*.04);head.add(e);eyes.push(e);const lid=box(.006,.005,.04,dark);lid.position.set(.093,.142,s*.04);head.add(lid);
      const sl=box(.003,.02,.006,M("#000"));sl.position.set(.101,.13,s*.04);head.add(sl);J["slit"+s]=sl}
    else{const ew=ball(.017,eyeW,.7,1,1.3);ew.position.set(.087,.13,s*.04);head.add(ew);const pu=ball(.0095,M("#2a1608",{roughness:.2}),.6,1,1);pu.position.set(.099,.13,s*.04);head.add(pu);
      const br=box(.01,.006,.034,M(hero?"#3a2010":"#2a1a10"));br.position.set(.09,.157,s*.04);br.rotation.x=s*.12;head.add(br)}}
  J.eyes=eyes;J.eyeM=eyeM;
  const mouth=box(.006,.007,.05,M(zom?"#2a0a0a":"#7a3a2a",{roughness:.5}));mouth.position.set(.094,.055,0);head.add(mouth);J.mouth=mouth;
  /* hero hair + headband */
  if(hero){const hairM=M("#4a2812",{roughness:.95});
    const cap=ball(.11,hairM,.98,1.08,1.04,18,14);cap.position.set(-.028,.135,0);head.add(cap);
    const bun=ball(.045,hairM,1,1,1);bun.position.set(-.1,.19,0);head.add(bun);
    for(let i=0;i<5;i++){const z=-.07+i*.035,len=.3+Math.sin(i*1.7)*.07;const st=seg(len,.032,.012,hairM,8);st.position.set(-.095,.14,z);st.rotation.z=.12+Math.abs(z)*.5;head.add(st);J["hair"+i]=st}
    const hb=new T.Mesh(new T.TorusGeometry(.098,.011,8,28),M("#e8402c",{roughness:.7}));hb.rotation.x=Math.PI/2;hb.position.set(-.004,.165,0);hb.scale.set(.99,.94,1);head.add(hb);
    const tail1=seg(.12,.014,.008,M("#e8402c"),6);tail1.position.set(-.1,.165,.03);tail1.rotation.z=.9;head.add(tail1);const tail2=seg(.1,.014,.008,M("#e8402c"),6);tail2.position.set(-.1,.165,-.02);tail2.rotation.z=1.3;head.add(tail2);
    const stub=M("#3a2010");const mu=box(.006,.012,.05,stub);mu.position.set(.093,.073,0);head.add(mu)}
  /* jiangshi hat, talisman, braid */
  if(zom){const hatM=M("#15101c",{roughness:.8});const hat=seg(.1,.08,.1,hatM,22);hat.scale.set(1,-1,1);hat.position.y=.255;hat.rotation.set(0,0,0);head.add(hat);
    const hg=new T.CylinderGeometry(.084,.106,.1,22);hg.translate(0,.05,0);const hat2=new T.Mesh(hg,hatM);hat.visible=false;hat2.position.y=.168;hat2.castShadow=true;head.add(hat2);
    const band=seg(.022,.108,.108,trim,22);band.position.y=.188;head.add(band);
    const top=ball(.02,M("#ffd84a",{metalness:.8,roughness:.3}));top.position.y=.285;head.add(top);
    const tal=new T.Mesh(new T.PlaneGeometry(.1,.26),new T.MeshStandardMaterial({map:TX.talisman,side:T.DoubleSide,roughness:.8,emissive:"#443300",emissiveIntensity:.25}));tal.geometry.translate(0,-.13,0);tal.position.set(.112,.205,0);tal.rotation.y=Math.PI/2;head.add(tal);J.tal=tal;
    const braid=new T.Group();braid.position.set(-.1,.17,0);head.add(braid);J.braid=[];let par=braid;for(let i=0;i<7;i++){const sg=new T.Group();sg.position.y=i?-.075:0;par.add(sg);const m2=seg(.08,.017,.015,hatM,6);sg.add(m2);J.braid.push(sg);par=sg}
    const fang=M("#f4f4ec",{roughness:.3});J.fang=[];for(const s of[1,-1]){const f=new T.Mesh(new T.ConeGeometry(.007,.028,6),fang);f.rotation.z=Math.PI;f.position.set(.092,.045,s*.016);head.add(f);J.fang.push(f)}
    for(const s of[1,-1]){const vn=box(.003,.05,.003,M(V.vein||"#a24bff",{emissive:V.vein||"#a24bff",emissiveIntensity:1}));vn.position.set(.085,.1,s*.065);vn.rotation.x=s*.4;head.add(vn)}}
  if(mas){const cap=seg(.11,.08,.095,M("#15101c"),20);cap.scale.set(1,-1,1);cap.visible=false;const hg=new T.CylinderGeometry(.075,.1,.12,20);hg.translate(0,.06,0);const c2=new T.Mesh(hg,M("#15101c",{roughness:.8}));c2.position.y=.2;head.add(c2);
    const kn=ball(.02,M("#ffd84a",{metalness:.8,roughness:.3}));kn.position.y=.335;head.add(kn);
    const mm=M("#1a1010");for(const s of[1,-1]){const m=seg(.07,.011,.004,mm,6);m.rotation.set(s*1.2,0,1.3);m.position.set(.095,.078,s*.012);head.add(m)}
    const gt=seg(.08,.014,.005,mm,6);gt.position.set(.088,.03,0);head.add(gt)}
  /* arms */
  const sleeveBare=M(hero?"#ffffff":robeC,{map:hero?TX.tiedye:null,roughness:.6});
  for(const s of[1,-1]){const n=s>0?"N":"F";
    const sh=new T.Group();sh.position.set(0,LEN.torso-.06,s*LEN.shZ);torso.add(sh);
    sh.add(ball(.062,hero?sleeveBare:robe));
    if(hero){const up=seg(LEN.upper*.62,.062,.056,sleeveBare,14);sh.add(up);const up2=seg(LEN.upper*.4,.054,.05,skin,14);up2.position.y=-LEN.upper*.62;sh.add(up2)}
    else sh.add(seg(LEN.upper,.07,.082,robe,14));
    const el=new T.Group();el.position.y=-LEN.upper;sh.add(el);el.add(ball(hero?.05:.075,hero?skin:robe));
    if(hero){const fo=seg(LEN.fore,.05,.038,skin,12);el.add(fo);const br=new T.Mesh(new T.TorusGeometry(.04,.007,6,14),M(["#e8402c","#3ad89a"][s>0?0:1]));br.rotation.x=Math.PI/2;br.position.y=-LEN.fore+.04;el.add(br)}
    else{const fo=seg(LEN.fore*.86,.082,.125,robe,16);el.add(fo);const cuff=seg(.04,.127,.13,trim,16);cuff.position.y=-LEN.fore*.86;el.add(cuff)}
    const hand=new T.Group();hand.position.y=-LEN.fore;el.add(hand);
    if(hero){const f=ball(.052,skin,1.1,.95,.85);f.position.set(.014,-.04,0);hand.add(f);for(let i=0;i<4;i++){const fg=ball(.015,skin,1.3,1,1);fg.position.set(.045,-.015-i*.0,(i-1.5)*.02);fg.position.y=-.0-.002;hand.add(fg)}const th=ball(.016,skin,1.4,1,1);th.position.set(.05,-.045,s*-.025);hand.add(th)}
    else{const pm=box(.05,.075,.085,skin);pm.position.set(0,-.045,0);hand.add(pm);for(let i=0;i<4;i++){const fg=seg(.075,.009,.007,skin,6);fg.position.set(0,-.085,(i-1.5)*.02);hand.add(fg);const nl=box(.008,.014,.008,dark);nl.position.set(0,-.157,(i-1.5)*.02);hand.add(nl)}const th=seg(.05,.01,.008,skin,6);th.position.set(.02,-.05,s*.04);th.rotation.x=s*.7;hand.add(th)}
    J["sh"+n]=sh;J["el"+n]=el;J["hand"+n]=hand;
  }
  /* props held by the hero */
  if(hero){const w=new T.Group();const bl=new T.Mesh(new T.CapsuleGeometry(.04,.07,6,12),new T.MeshStandardMaterial({color:"#66ddff",emissive:"#2288cc",emissiveIntensity:.8,roughness:.1,transparent:true,opacity:.9}));w.add(bl);const nk2=seg(.04,.012,.014,M("#e8e8f0"));nk2.position.y=.1;w.add(nk2);const cork=seg(.02,.016,.016,M("#d83a3a"));cork.position.y=.11;w.add(cork);w.position.set(.03,-.07,.0);w.visible=false;J.handN.add(w);J.water=w;
    const m=new T.Group();const rim=new T.Mesh(new T.CylinderGeometry(.11,.11,.02,8),M("#d9a520",{metalness:.8,roughness:.25}));rim.rotation.set(0,0,0);m.add(rim);const gl=new T.Mesh(new T.CylinderGeometry(.075,.075,.024,8),new T.MeshStandardMaterial({color:"#bff4ff",emissive:"#6adcff",emissiveIntensity:.7,metalness:.9,roughness:.05}));m.add(gl);
    m.rotation.z=Math.PI/2;m.position.set(.12,-.04,0);m.visible=false;J.handN.add(m);J.mirror=m}
  if(mas){const bell=new T.Group();const bd=new T.Mesh(new T.LatheGeometry([[0,.0],[.03,.0],[.045,.03],[.055,.06],[.05,.085],[.02,.095],[0,.095]].map(p=>new T.Vector2(p[0],p[1])),16),M("#d9a520",{metalness:.9,roughness:.25}));bell.add(bd);const hd=seg(.05,.01,.01,M("#5a3a08"));hd.position.y=.14;bell.add(hd);bell.position.set(.02,-.04,0);bell.rotation.z=Math.PI;J.handN.add(bell);J.bell=bell;J.bellPivot=bell}
  /* soft contact shadow + aura */
  root.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
  const rig={root,body,hips,J,mats,kind,
    flash(v){for(const m of mats){m.emissive.copy(m.userData.base).lerp(new T.Color(1,1,1),v);m.emissiveIntensity=v>0?1:m.userData.bi}},
    tint(hex,k){const c=new T.Color(hex);for(const m of mats){if(k>0){m.emissive.copy(m.userData.base).lerp(c,k);m.emissiveIntensity=1}else{m.emissive.copy(m.userData.base);m.emissiveIntensity=m.userData.bi}}},
    pose(p){const r=DEG;p=p||{};const la=p.la||[6,0],lb=p.lb||[-6,0],aa=p.aa||[45,100],ab=p.ab||[20,110];
      J.legN.rotation.z=la[0]*r;J.kneeN.rotation.z=la[1]*r;J.legF.rotation.z=lb[0]*r;J.kneeF.rotation.z=lb[1]*r;
      const ta=(a)=>{const t=(a[0]+a[1]);return -t*r*clamp(1-Math.abs(t)/55,0,1)};J.ankN.rotation.z=ta(la);J.ankF.rotation.z=ta(lb);
      J.shN.rotation.z=aa[0]*r;J.elN.rotation.z=aa[1]*r;J.shF.rotation.z=ab[0]*r;J.elF.rotation.z=ab[1]*r;
      J.torso.rotation.z=-(p.lean||0)*r;J.head.rotation.z=-(p.head||0)*r;if(p.twist!=null)J.torso.rotation.y=p.twist*r;else J.torso.rotation.y=0;
      const ext=(a)=>LEN.thigh*Math.cos(a[0]*r)+LEN.shin*Math.cos((a[0]+a[1])*r)+LEN.ankle;const hh=p.free?LEN.hipY:Math.max(ext(la),ext(lb));hips.position.y=hh;
      if(p.slouch!=null)J.torso.rotation.z=-(p.lean||0)*r}
  };
  return rig}
R3.buildRig=buildRig;
R3.hero=()=>buildRig("hero");R3.zombie=(V)=>buildRig("zom",V);R3.master=()=>buildRig("master");

/* ---------- pose tables ---------- */
const env=(t,d)=>Math.sin(Math.PI*clamp(t/d,0,1));
R3.heroPose=function(pose,t,walk){t=t||0;let p={la:[6,0],lb:[-6,0],aa:[45,100],ab:[20,110],lean:0},prop=null;const e=env;
  const punch=(dur,reach,lean)=>{const k=e(t,dur);p={la:[24,0],lb:[-24,0],aa:k>.25?[reach,0]:[30,120],ab:[10,120],lean:k*lean,twist:k*-10}};
  const kick=(dur,hi,lean)=>{const k=e(t,dur),q=Math.min(1,k*1.6);p={la:[hi*q,hi>100?-8:0],lb:[-4,0],aa:[-30,30],ab:[50,40],lean:-k*lean}};
  const crouchB={la:[65,-110],lb:[-55,100]};
  switch(pose){
   case"walk":{const sw=Math.sin(walk||0);p={la:[30*sw,-Math.max(0,-sw)*38],lb:[-30*sw,-Math.max(0,sw)*38],aa:[45-20*sw,100],ab:[20+20*sw,110],lean:3+Math.abs(sw)*2};break}
   case"lp":case"clp":punch(.2,88,5);if(pose==="clp")Object.assign(p,crouchB);break;
   case"mp":case"punch":case"paper":case"cmp":punch(.3,92,7);if(pose==="paper")prop=null;if(pose==="cmp")Object.assign(p,crouchB);break;
   case"hp":case"chp":{const k=e(t,.54);p={la:[34,0],lb:[-30,10],aa:t<.16?[-30,100]:[96,0],ab:[10,120],lean:t<.16?-6:12*k,twist:t<.16?12:-18};if(pose==="chp")Object.assign(p,crouchB);break}
   case"cpunch":punch(.26,92,5);Object.assign(p,crouchB);break;
   case"lk":case"clk":kick(.24,86,8);if(pose==="clk")p={la:[75,-80],lb:[-60,95],aa:[45,100],ab:[20,110],lean:3};break;
   case"mk":case"kick":case"cmk":kick(.4,92,10);if(pose==="cmk")p={la:[75,-60],lb:[-60,95],aa:[45,100],ab:[20,110],lean:3};break;
   case"hk":case"chk":kick(.58,118,14);if(pose==="chk")p={la:[80,-40],lb:[-60,95],aa:[45,100],ab:[20,110],lean:4};break;
   case"ckick":p={la:[75,-70],lb:[-60,95],aa:[45,100],ab:[20,110],lean:3};break;
   case"crouch":case"land":p={la:crouchB.la,lb:crouchB.lb,aa:[45,100],ab:[20,110],lean:5};break;
   case"jump":p={la:[50,-85],lb:[20,-80],aa:[150,10],ab:[125,25],lean:2};break;
   case"jp":p={la:[40,-80],lb:[10,-60],aa:[92,0],ab:[20,120],lean:6};break;
   case"jk":case"jkick":p={la:[84,-6],lb:[-30,-60],aa:[-40,10],ab:[60,0],lean:-10};break;
   case"hurt":p={la:[-12,0],lb:[8,0],aa:[-35,10],ab:[-55,20],lean:-12,head:-14};break;
   case"water":{const k=e(t,.45);p={la:[16,0],lb:[-16,0],aa:[70+k*30,10],ab:[55+k*30,30],lean:k*5};prop="water";break}
   case"mirror":p={la:[18,0],lb:[-18,0],aa:[105,0],ab:[40,100],lean:3};prop="mirror";break;
   case"ki":{const k=t<.16?0:1;p={la:[26,0],lb:[-26,0],aa:k?[90,0]:[40,110],ab:k?[88,0]:[30,115],lean:k?10:-4};break}
   case"upper":p={la:[30,-30],lb:[-20,-50],aa:[172,0],ab:[30,100],lean:-4};break;
   case"dash":p={la:[60,-40],lb:[-48,30],aa:[-40,20],ab:[-20,40],lean:14};break;
   case"block":p={la:[10,0],lb:[-10,0],aa:[70,125],ab:[60,125],lean:-3};break;
   case"win":p={la:[6,0],lb:[-6,0],aa:[150,20],ab:[160,10],lean:0,head:-4};break;
   case"lose":p={la:[-10,0],lb:[10,0],aa:[-20,20],ab:[-30,20],lean:0};break;
   default:break}
  return{p,prop}};
R3.zomPose=function(pose,t,V){t=t||0;let p={la:[0,0],lb:[0,0],aa:[90,0],ab:[90,0],lean:4},open=false,hot=false;
  switch(pose){
   case"hop":case"stomp":p.lean=6;break;
   case"wind":p.lean=-10;p.aa=[150,0];p.ab=[150,0];hot=true;break;
   case"claw":{const k=Math.min(1,t/.22),a=130-k*90;p.lean=10;p.aa=[a,0];p.ab=[a,0];open=true;hot=true;break}
   case"lunge":p.aa=[90,0];p.ab=[90,0];open=true;hot=true;p.lean=20;break;
   case"hurt":p.lean=-12;p.aa=[30,0];p.ab=[40,0];open=true;break;
   case"seal":p.lean=0;break;
   case"dead":p.lean=-6;p.aa=[60,0];p.ab=[70,0];break;
   default:p.lean=4}
  return{p,open,hot}};

R3.zomApply=function(rig,pose,t,time,o){o=o||{};const r=R3.zomPose(pose,t);rig.pose(r.p);const J=rig.J;
  const hot=r.hot||o.hot;J.eyeM.emissive.set(hot?(o.vein||"#ff3030"):"#000000");J.eyeM.color.set(hot?"#ffe14a":"#120a16");
  if(J.fang){J.fang.forEach(f=>f.visible=!!(r.open||hot||o.open))}J.mouth.scale.set(1,r.open||o.open?3.2:1,1);
  if(J.tal){J.tal.visible=!o.notal;J.tal.rotation.z=Math.sin(time*(o.storm?18:3.3))*(o.storm?.5:.05);J.tal.rotation.x=Math.sin(time*(o.storm?14:2.6)+1)*(o.storm?.35:.04)}
  if(J.braid)J.braid.forEach((s,i)=>{s.rotation.z=Math.sin(time*(o.storm?9:5)-i*.7)*(o.storm?.28:.1)+(o.bend||0)});
  return r};
R3.heroApply=function(rig,pose,t,walk,time){const r=R3.heroPose(pose,t,walk);rig.pose(r.p);const J=rig.J;J.water.visible=r.prop==="water";J.mirror.visible=r.prop==="mirror";
  for(let i=0;i<5;i++)J["hair"+i].rotation.z=.12+Math.abs(-.07+i*.035)*.5+Math.sin((time||0)*3+i)*.03+((pose==="walk"||pose==="dash")?.2:0);return r};
})();
