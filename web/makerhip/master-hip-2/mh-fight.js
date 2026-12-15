/* Master Hip 3D worlds, part B: the four boss houses (side-view 3D fights) */
"use strict";
(function(){
const T=THREE,TX=R3.TX,K=V3.K,mk=V3.mk,BG=V3.BG,stdM=V3.stdM,A=V3.A,tex=V3.tex,clamp=R3.clamp,ctex=R3.ctex;
const gold=()=>stdM(0xd9a520,{metalness:.85,roughness:.28});
const wx=px=>(px-228)*K;
function floorPlane(w,d,m,z){const f=mk(new T.PlaneGeometry(w,d),m,0,0,z||0);f.rotation.x=-Math.PI/2;f.castShadow=false;return f}
function pillar(x,z,h,m,r){const g=new T.Group();g.position.set(x,0,z);g.add(mk(new T.CylinderGeometry(r||.16,(r||.16)*1.1,h,16),m,0,h/2,0),mk(new T.CylinderGeometry((r||.16)*1.5,(r||.16)*1.6,.14,16),stdM(0x2a1a14),0,.07,0),mk(new T.CylinderGeometry((r||.16)*1.4,(r||.16)*1.1,.12,16),gold(),0,h-.06,0));return g}
function prism(w,h,d,m){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);s.lineTo(-w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return mk(g,m)}
function mist(scene,y,z,col,op){const t=ctex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128)});
  const m=new T.Mesh(new T.PlaneGeometry(14,2.4),new T.MeshBasicMaterial({map:t,color:col,transparent:true,opacity:op,depthWrite:false}));m.position.set(0,y,z);scene.add(m);return m}

/* ---------- the four arenas ---------- */
const BUILD=[
 /* 0 MOONLIT COURTYARD */
 (S,L)=>{S.background=new T.Color(0x0a0e2c);S.fog=new T.FogExp2(0x0a0e2c,.05);
  S.add(new T.HemisphereLight(0x6a78c8,0x1a1228,.7));
  const key=V3.sunLight(0xb8c8ff,1.15,3,7,6,6,1024);S.add(key,key.target);const rim=new T.DirectionalLight(0x6a88ff,.9);rim.position.set(-2,4,-8);S.add(rim);
  const fl=floorPlane(26,16,stdM(0xffffff,{map:tex.slab("#2a2c4a","#363a62",5),roughness:.8,bumpMap:null}),-3);fl.material.map.repeat.set(5,3);fl.receiveShadow=true;S.add(fl);
  const wm=stdM(0xffffff,{map:tex.brick("#6a6272"),roughness:.9});
  [[-5.2,3.4],[5.2,3.4]].forEach(([x,w])=>{S.add(mk(BG(w,1.5,.5),wm,x,.75,-3.4));S.add(mk(BG(w+.3,.18,.7),stdM(0x2a2430),x,1.58,-3.4))});
  const arch=new T.Mesh(new T.TorusGeometry(1.15,.17,10,28,Math.PI),stdM(0x8a2a22,{roughness:.55}));arch.position.set(0,1.5,-3.4);arch.castShadow=true;S.add(arch);
  S.add(mk(BG(2.6,.18,.7),stdM(0x2a2430),0,.09,-3.4));
  const roofM=stdM(0xffffff,{map:tex.roof("#161c46","#202a5a"),roughness:.6});
  for(let i=0;i<7;i++){const x=-12+i*4+((i*37)%5)*.3,h=2+((i*53)%7)*.25,z=-9.5-((i*29)%4)*.7;S.add(mk(BG(3.2,h,2.6),stdM(0x141a3c),x,h/2,z));const r=prism(3.9,1.2,3,roofM);r.position.set(x,h,z);S.add(r);
    const w=mk(new T.PlaneGeometry(.5,.6),new T.MeshBasicMaterial({color:(i%3)?0xffb84a:0x202848}),x-.6,h*.55,z+1.31,false);S.add(w)}
  const moon=new T.Mesh(new T.SphereGeometry(1.4,24,18),new T.MeshBasicMaterial({color:0xf8f0cc,fog:false}));moon.position.set(5.5,7,-18);S.add(moon);const mg=R3.sprite(0xfff0b8,12,.55);mg.position.copy(moon.position);S.add(mg);
  const tr=new T.Group();tr.position.set(-7,0,-7);tr.add(mk(new T.CylinderGeometry(.3,.5,5,10),stdM(0x120a10),0,2.5,0));for(let i=0;i<7;i++)tr.add(mk(new T.IcosahedronGeometry(1.3+Math.sin(i)*.4,1),stdM(0x0c1a14,{roughness:1}),Math.cos(i*1.9)*1.7,5+Math.sin(i*2.3)*.9,Math.sin(i*1.9)*1.7));S.add(tr);
  for(const x of[-3.6,3.6]){const g=new T.Group();g.position.set(x,0,-1.4);g.add(mk(new T.CylinderGeometry(.04,.05,2.2,8),stdM(0x1a1010),0,1.1,0));const l=V3.lanternObj(0,2.2,0,1.5);g.add(l);L.lant.push(l);const pl=new T.PointLight(0xff9a50,3.4,9,1.6);pl.position.set(x,2.2,-.6);S.add(pl);S.add(g)}
  L.mist=[mist(S,.5,-1.5,0xaab8ff,.22),mist(S,.4,-5,0xaab8ff,.3)];L.drift=true;L.sky=[0x0a0e2c];
 },
 /* 1 JADE HERB HALL */
 (S,L)=>{S.background=new T.Color(0x1a0f08);S.fog=new T.FogExp2(0x1a0f08,.045);
  S.add(new T.HemisphereLight(0xffd8a0,0x2a1408,.85));
  const key=V3.sunLight(0xffe0b0,1.0,2,6,7,6,1024);S.add(key,key.target);
  const fl=floorPlane(26,16,stdM(0xffffff,{map:tex.wood("#6a4a2c","#3a2410"),roughness:.55}),-3);fl.material.map.repeat.set(5,3);fl.receiveShadow=true;S.add(fl);
  const bw=mk(BG(18,6,.3),stdM(0xffffff,{map:tex.wood("#4a3020","#2a1a0e"),roughness:.8}),0,3,-3.6);bw.material.map.repeat.set(4,2);S.add(bw);
  const cab=stdM(0x2a1810,{roughness:.7}),dr=stdM(0x7c5230,{roughness:.6});
  for(const cx of[-3.7,3.7]){S.add(mk(BG(4.2,3.6,.7),cab,cx,1.8,-3.2));for(let r=0;r<6;r++)for(let q=0;q<5;q++){S.add(mk(BG(.7,.5,.08),dr,cx-1.6+q*.8,.4+r*.58,-2.82));S.add(mk(new T.SphereGeometry(.04,8,6),gold(),cx-1.6+q*.8,.42+r*.58,-2.76,false))}
    S.add(mk(BG(4.2,.15,.8),stdM(0x1a0e08),cx,3.65,-3.2))}
  S.add(mk(BG(1.3,3,.2),stdM(0x3a2414),0,1.5,-3.3));const jg=new T.Mesh(new T.PlaneGeometry(.9,2.3),new T.MeshStandardMaterial({color:0x2fa86a,emissive:0x2fa86a,emissiveIntensity:.6,side:T.DoubleSide}));jg.position.set(0,1.5,-3.15);S.add(jg);
  const red=stdM(0x9a2a22,{roughness:.55});for(const x of[-6.2,-1.9,1.9,6.2])S.add(pillar(x,-1.6,3.7,red,.2));
  S.add(mk(BG(15,.3,.4),stdM(0x2a1408),0,3.65,-1.6));
  for(let i=0;i<9;i++){const g=new T.Group();g.position.set(-5.6+i*1.4,3.5,-1.4);g.add(mk(new T.CylinderGeometry(.005,.005,.5,4),stdM(0x1a1008),0,-.25,0,false));const c=mk(new T.ConeGeometry(.14,.5,7),stdM(i%3?0x5a7a30:0x8a5a2a,{roughness:1}),0,-.7,0);c.rotation.x=Math.PI;g.add(c);S.add(g)}
  for(const x of[-3.4,0,3.4]){const l=V3.lanternObj(x,3.0,-.9,1.7,0xffaa44);S.add(l);L.lant.push(l);const pl=new T.PointLight(0xffa860,3.2,9,1.6);pl.position.set(x,2.9,-.5);S.add(pl)}
  L.mist=[mist(S,.4,-1.2,0xffc890,.12)];
 },
 /* 2 OPERA STAGE HALL */
 (S,L)=>{S.background=new T.Color(0x20060e);S.fog=new T.FogExp2(0x20060e,.04);
  S.add(new T.HemisphereLight(0xff9a80,0x2a0a14,.7));
  const fl=floorPlane(26,16,stdM(0xffffff,{map:tex.wood("#7a3a1c","#4a200e"),roughness:.45,metalness:.1}),-3);fl.material.map.repeat.set(5,3);fl.receiveShadow=true;S.add(fl);
  const bd=new T.Mesh(new T.PlaneGeometry(13,6.6),new T.MeshBasicMaterial({map:ctex(512,256,(x,w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#5a1a34");g.addColorStop(1,"#d86a4a");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="#f8d070";x.beginPath();x.arc(w/2,h*.62,h*.28,0,7);x.fill();x.fillStyle="#e86a4a";x.beginPath();x.arc(w/2,h*.62,h*.22,0,7);x.fill();x.fillStyle="#3a1226";x.beginPath();x.moveTo(0,h);x.lineTo(w*.18,h*.42);x.lineTo(w*.34,h);x.moveTo(w*.62,h);x.lineTo(w*.8,h*.36);x.lineTo(w,h);x.fill();x.fillStyle="rgba(0,0,0,.25)";x.fillRect(0,0,w,h*.1)})}));bd.position.set(0,3.3,-4.6);S.add(bd);
  const red=stdM(0xa8201c,{roughness:.55,side:T.DoubleSide});
  S.add(mk(BG(15,.9,.5),red,0,6.1,-1.2));S.add(mk(BG(15.2,.12,.6),gold(),0,5.62,-1.2));
  for(const sd of[-1,1])for(let i=0;i<7;i++){const c=mk(new T.CylinderGeometry(.34,.34,5.8,12,1,true),stdM(i%2?0xa8201c:0x8a1814,{roughness:.8,side:T.DoubleSide}),sd*(5.2+i*.42),2.9,-1.3-Math.sin(i)*.15);S.add(c)}
  for(const x of[-4.6,4.6]){const d=new T.Group();d.position.set(x,.0,1.2);d.add(mk(new T.CylinderGeometry(.55,.55,.7,18),stdM(0x8a1814,{roughness:.6}),0,.55,0));d.add(mk(new T.CylinderGeometry(.58,.58,.06,18),gold(),0,.9,0));d.add(mk(new T.CylinderGeometry(.58,.58,.06,18),gold(),0,.2,0));for(let i=0;i<10;i++){const a=i/10*6.283;d.add(mk(new T.SphereGeometry(.035,6,5),gold(),Math.cos(a)*.56,.55,Math.sin(a)*.56,false))}S.add(d)}
  for(let i=0;i<7;i++){const x=-5.4+i*1.8;const l=V3.lanternObj(x,5.1,-.9,1.5);S.add(l);L.lant.push(l)}
  const sp=new T.SpotLight(0xfff0d8,5.5,22,.55,.6,1.2);sp.position.set(0,7,4);sp.target.position.set(0,0,0);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);S.add(sp,sp.target);
  for(const x of[-3.4,3.4]){const pl=new T.PointLight(0xff7a50,3,9,1.6);pl.position.set(x,3.5,-.6);S.add(pl)}
  L.mist=[mist(S,.35,-1,0xff9a80,.1)];
 },
 /* 3 ICE ANCESTOR TEMPLE */
 (S,L)=>{S.background=new T.Color(0x07121e);S.fog=new T.FogExp2(0x07121e,.05);
  S.add(new T.HemisphereLight(0x8ac8ff,0x101820,.85));
  const key=V3.sunLight(0xcfe8ff,1.1,-2,7,6,6,1024);S.add(key,key.target);
  const im=stdM(0xffffff,{map:tex.noise("#a8c0d4",.2),roughness:.14,metalness:.3});im.map.repeat.set(6,4);const fl=floorPlane(26,16,im,-3);fl.receiveShadow=true;S.add(fl);
  const bw=mk(BG(18,6,.3),stdM(0xffffff,{map:tex.wood("#1c2c3c","#101c28"),roughness:.8}),0,3,-5.2);bw.material.map.repeat.set(4,2);S.add(bw);
  const white=stdM(0xe8eef4,{roughness:.4});for(const x of[-5.4,-2.5,2.5,5.4]){S.add(pillar(x,-3.2,4.4,white,.28));const rb=new T.Mesh(new T.TorusGeometry(.3,.05,8,20),stdM(0xc8281c));rb.rotation.x=Math.PI/2;rb.position.set(x,2.2,-3.2);S.add(rb)}
  for(const x of[-3.6,3.6]){const b=mk(BG(.7,3.2,.05),stdM(0xc8281c,{roughness:.7}),x,2.6,-4.9);S.add(b)}
  const altar=new T.Group();altar.position.set(0,0,-4);altar.add(mk(BG(4.2,.22,1.3),stdM(0x3a2a20,{roughness:.6}),0,1.05,0),mk(BG(.3,1,.3),stdM(0x2a1c14),-1.8,.5,0),mk(BG(.3,1,.3),stdM(0x2a1c14),1.8,.5,0));
  for(let i=0;i<3;i++){altar.add(mk(new T.CylinderGeometry(.06,.06,.42,10),stdM(0xe8e0c8),-1+i*1,1.37,0));const fl2=new T.Mesh(new T.ConeGeometry(.045,.16,7),new T.MeshBasicMaterial({color:0xffd070}));fl2.position.set(-1+i,1.66,0);altar.add(fl2);L.cand=L.cand||[];L.cand.push(fl2);const sp=R3.sprite(0xffb050,.8,.6);sp.position.set(-1+i,1.7,0);altar.add(sp)}
  for(let i=0;i<5;i++)altar.add(mk(BG(.28,.6,.08),stdM(0x120a08),-1.2+i*.6,1.5,-.4));S.add(altar);
  const cl=new T.PointLight(0xffa860,3,7,1.7);cl.position.set(0,2,-3.2);S.add(cl);L.cl=cl;
  const cold=new T.PointLight(0x6ab8ff,3,12,1.5);cold.position.set(0,3.5,1.5);S.add(cold);
  for(const x of[-3.2,3.2]){const l=V3.lanternObj(x,3.6,-1.5,1.4,0xff8a6a);S.add(l);L.lant.push(l)}
  L.snow=new R3.Particles(300,.09);S.add(L.snow.pts);L.mist=[mist(S,.4,-1,0xaaddff,.18)];
 }];

function Dyn(max,size){const geo=new T.BufferGeometry(),pos=new Float32Array(max*3),col=new Float32Array(max*3);geo.setAttribute("position",new T.BufferAttribute(pos,3));geo.setAttribute("color",new T.BufferAttribute(col,3));
  const m=new T.PointsMaterial({size,map:TX.glow,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending});const p=new T.Points(geo,m);p.frustumCulled=false;
  return{pts:p,set(list,fn){let n=0;for(const q of list){if(n>=max)break;fn(q,pos,col,n*3);n++}geo.setDrawRange(0,n);geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true}}}

const cache=[],cam=new T.PerspectiveCamera(36,1,.1,80);
const heroRig=R3.hero();const bossRig=[0,1,2,3].map(k=>R3.zombie(ZV[k]));
const bangTex=ctex(64,64,x=>{x.fillStyle="#ff3a2a";x.beginPath();x.moveTo(32,6);x.lineTo(54,56);x.lineTo(10,56);x.closePath();x.fill();x.fillStyle="#fff";x.fillRect(29,20,6,22);x.fillRect(29,46,6,6)});

function ensure(k){if(cache[k])return cache[k];
  const S=new T.Scene(),L={lant:[]};BUILD[k](S,L);
  const heroH=new T.Group(),heroIn=new T.Group();heroIn.add(heroRig.root);heroH.add(heroIn);S.add(heroH);
  const bossH=new T.Group(),bossIn=new T.Group(),br=bossRig[k];bossIn.add(br.root);bossH.add(bossIn);S.add(bossH);
  const aura=R3.sprite(ZV[k].vein,3.4,.4);aura.position.y=1.6;bossIn.add(aura);
  const bang=new T.Sprite(new T.SpriteMaterial({map:bangTex,transparent:true,depthTest:false}));bang.scale.set(.5,.5,1);bang.visible=false;S.add(bang);
  const seal=new T.Mesh(new T.BoxGeometry(.9,2.6,.9),new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false}));seal.visible=false;bossIn.add(seal);
  const sealTal=[0,1,2,3].map(i=>{const m=new T.Mesh(new T.PlaneGeometry(.2,.5),new T.MeshBasicMaterial({map:TX.talisman,side:T.DoubleSide}));m.visible=false;bossIn.add(m);return m});
  /* projectiles */
  const pools={paper:[],water:[],fire:[],ki:[],wave:[]};
  for(let i=0;i<5;i++){const p=new T.Mesh(new T.PlaneGeometry(.34,.18),new T.MeshStandardMaterial({map:TX.talisman,emissive:0x443300,side:T.DoubleSide}));p.visible=false;S.add(p);pools.paper.push(p)}
  for(let i=0;i<8;i++){const g=new T.Group();g.add(new T.Mesh(new T.SphereGeometry(.1,12,10),new T.MeshStandardMaterial({color:0x66ddff,emissive:0x2288dd,emissiveIntensity:1,roughness:.1})));g.add(R3.sprite(0x66ddff,.6,.8));g.visible=false;S.add(g);pools.water.push(g)}
  for(let i=0;i<4;i++){const g=new T.Group();g.add(new T.Mesh(new T.SphereGeometry(.15,12,10),new T.MeshBasicMaterial({color:0xffffff})));const s=R3.sprite(ZV[k].vein,1.4,.9);g.add(s);const pl=new T.PointLight(ZV[k].vein,2.4,5,1.7);g.add(pl);g.visible=false;S.add(g);pools.fire.push(g)}
  for(let i=0;i<3;i++){const g=new T.Group();g.add(new T.Mesh(new T.SphereGeometry(.2,14,12),new T.MeshBasicMaterial({color:0xfff6c0})));g.add(R3.sprite(0xffd86b,1.9,1));const pl=new T.PointLight(0xffd070,3,6,1.6);g.add(pl);g.visible=false;S.add(g);pools.ki.push(g)}
  for(let i=0;i<4;i++){const g=new T.Group();const m=new T.Mesh(new T.BoxGeometry(.25,.34,.9),new T.MeshBasicMaterial({color:0xffb040,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));m.position.y=.17;g.add(m);g.add(R3.sprite(0xff8a1f,1.2,.7));g.visible=false;S.add(g);pools.wave.push(g)}
  const beam=new T.Mesh(new T.CylinderGeometry(.22,.22,1,14,1,true),new T.MeshBasicMaterial({color:0xfff8d8,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));beam.rotation.z=Math.PI/2;const beamG=new T.Group();beamG.add(beam);beamG.visible=false;S.add(beamG);
  const bolts=[0,1].map(i=>{const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(30),3));const l=new T.Line(g,new T.LineBasicMaterial({color:i?0xffffff:0x6aa8ff,transparent:true,opacity:i?1:.6,blending:T.AdditiveBlending,depthWrite:false}));l.frustumCulled=false;l.visible=false;S.add(l);return l});
  const sparks=[];for(let i=0;i<8;i++){const s=R3.sprite(0xfff6a0,1,1);s.visible=false;S.add(s);sparks.push(s)}
  const dyn=Dyn(220,.14);S.add(dyn.pts);
  const shadowH=mk(new T.CircleGeometry(.5,20),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.4,depthWrite:false}),0,.015,0,false);shadowH.rotation.x=-Math.PI/2;S.add(shadowH);
  const shadowB=shadowH.clone();S.add(shadowB);
  const flashPl=new T.PointLight(0xfff0c0,0,12,1.6);flashPl.position.set(0,2,2);S.add(flashPl);
  return cache[k]={S,L,heroH,heroIn,bossH,bossIn,aura,bang,seal,sealTal,pools,beamG,beam,bolts,sparks,dyn,shadowH,shadowB,flashPl,br}}

function bossPose(b){let bp="idle";if(b.st==="hop")bp="hop";else if(b.st==="wind")bp="wind";else if(b.st==="atk")bp=b.mv==="claw"||b.mv==="spit"?"claw":b.mv==="lunge"?"lunge":"stomp";else if(b.st==="seal")bp="seal";else if(b.st==="hurt")bp="hurt";else if(b.st==="dead")bp="dead";return bp}

V3.fight={cam,
 setHouse(k){return ensure(k)},
 update(dt,time,w,h){const f=F;if(!f)return null;const k=f.k,o=ensure(k),B=BOSS[k],hh=f.h,b=f.b;
  V3.flicker(o.L.lant,time);if(o.L.snow){const sn=o.L.snow;if(Math.random()<.9)sn.add((Math.random()-.5)*14,6,-4+Math.random()*5,(Math.random()-.5)*.3,-.5-Math.random()*.4,0,6,0xcfe8ff,0);sn.update(dt)}
  if(o.L.cl)o.L.cl.intensity=3*(.85+.15*Math.sin(time*9)+.05*Math.sin(time*23));
  if(o.L.cand)o.L.cand.forEach((c,i)=>{c.scale.y=1+.2*Math.sin(time*11+i*2)});
  if(o.L.drift)o.L.mist.forEach((m,i)=>{m.position.x=Math.sin(time*.15+i*2)*1.6});
  /* hero */
  let hp="idle";if(f.phase==="lose")hp="lose";else if(f.phase==="win")hp="win";else if(f.phase==="chant"||f.phase==="cg")hp=f.phase==="chant"?"mp":"idle";else if(hh.act)hp=hh.act;else if(hh.y>0)hp="jump";else if(hh.blk)hp=FK.d?"crouch":"block";else if(hh.cr)hp="crouch";else if(hh.walk>0)hp="walk";
  const ht=f.phase==="chant"?.15:hh.at;
  R3.heroApply(heroRig,hp,ht,hh.walk,time);
  if(hp==="idle"||hp==="crouch"||hp==="block"){heroRig.hips.position.y+=Math.sin(time*2.4)*.006}
  if(hp==="lose"){const q=Math.min(1,f.h.at/.4);heroRig.root.rotation.z=q*1.52;heroRig.root.position.y=.1*q}else{heroRig.root.rotation.z=0;heroRig.root.position.y=0}
  heroRig.root.scale.x=1;o.heroIn.scale.x=hh.face;o.heroH.position.set(wx(hh.x),hh.y*K,0);
  o.heroH.visible=!(hh.inv>0&&Math.floor(time*14)%2===0&&f.phase==="fight");
  o.shadowH.position.set(wx(hh.x),.015,.02);o.shadowH.scale.setScalar(Math.max(.4,1-hh.y*K*.35));
  /* boss */
  const bp=bossPose(b),sc=B.sc*1.12;
  const zr=R3.zomApply(o.br,bp,b.t,time,{vein:ZV[k].vein,hot:b.enr});
  o.br.flash(b.flash>0?1:0);
  o.bossIn.scale.set(b.face*sc,sc,sc);o.bossH.position.set(wx(b.x)+(b.st==="seal"?Math.sin(time*40)*.02:0),b.y*K,0);
  o.br.root.rotation.z=0;o.br.root.position.y=0;
  if(bp==="lunge")o.br.root.rotation.z=-.55;
  if(bp==="dead"){const q=Math.min(1,b.t/.9);o.br.root.rotation.z=q*1.5;o.bossIn.scale.setScalar(sc*(1-Math.max(0,b.t-.9)/.9*.9))}
  o.br.body.position.y=0;
  if(bp==="hop"){const kq=Math.min(1,b.t/(B.hopT/(b.enr?1.3:1)));o.br.root.rotation.z=-.08}
  o.aura.material.opacity=(b.enr?.7:.4)+.1*Math.sin(time*5);o.aura.material.color.set(b.enr?0xff6a2a:ZV[k].vein);
  o.shadowB.position.set(wx(b.x),.015,.02);o.shadowB.scale.setScalar(Math.max(.4,sc*.9-b.y*K*.3));
  o.seal.visible=b.st==="seal";o.sealTal.forEach((m,i)=>{m.visible=b.st==="seal";if(b.st==="seal"){const a=time*3+i*1.57;m.position.set(Math.cos(a)*.62,1.3+Math.sin(time*2+i)*.1,Math.sin(a)*.62);m.rotation.y=-a+Math.PI/2}});
  o.bang.visible=b.st==="wind"&&Math.floor(time*14)%2===0;if(o.bang.visible)o.bang.position.set(wx(b.x),(2.55*sc+b.y*K),0);
  /* projectiles */
  for(const key in o.pools)o.pools[key].forEach(p=>p.visible=false);
  const cnt={paper:0,water:0,fire:0,ki:0,wave:0};
  f.pr.forEach(p=>{const pool=o.pools[p.t];if(!pool)return;const m=pool[cnt[p.t]++];if(!m)return;m.visible=true;
    if(p.t==="wave"){m.position.set(wx(p.x),0,0);m.rotation.y=p.vx>0?0:Math.PI}
    else{m.position.set(wx(p.x),(p.y||0)*K+(p.t==="fire"?.35:0)||.3,0);if(p.t==="paper"){m.rotation.x=time*18;m.position.y=p.y*K}if(p.t==="ki"){const r=1+p.dm*.18;m.scale.setScalar(r)}}});
  o.beamG.visible=f.beam>0;if(f.beam>0){const x0=wx(f.beamX),x1=f.beamFace>0?wx(520):wx(-60),len=Math.abs(x1-x0);o.beamG.position.set((x0+x1)/2,1.05,0);o.beam.scale.set(1,len,1);o.beam.scale.x=Math.min(1,f.beam*4)*1;o.beam.scale.z=Math.min(1,f.beam*4);o.beam.scale.y=len;o.beamG.children[0].material.opacity=Math.min(1,f.beam*4)}
  o.flashPl.intensity=f.flash>0?10*Math.min(1,f.flash*3):0;
  const showB=f.cb>0&&f.phase==="chant";o.bolts.forEach((l,pi)=>{l.visible=showB;if(showB){const a=l.geometry.attributes.position,x0=wx(hh.x+hh.face*28),y0=62*K,x1=wx(b.x),y1=64*B.sc/1.2*K;let sd=f.cbSeed+pi*7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<10;i++){const u=i/9;a.setXYZ(i,x0+(x1-x0)*u+(i>0&&i<9?(rn()-.5)*.35:0),y0+(y1-y0)*u+(i>0&&i<9?(rn()-.5)*.5:0),0)}a.needsUpdate=true}});
  o.sparks.forEach(s=>s.visible=false);f.sp.forEach((q,i)=>{const s=o.sparks[i];if(!s)return;const kk=q.t/.2;s.visible=true;s.position.set(wx(q.x),q.y*K+.15,.3);const R=(q.big?1.6:1)*(1.3-kk);s.scale.set(R,R,1);s.material.color.set(q.c)});
  o.dyn.set(f.fx,(q,pos,col,i)=>{pos[i]=wx(q.x);pos[i+1]=q.y*K;pos[i+2]=.2;const c=new T.Color(q.c),a=Math.min(1,q.l*2);col[i]=c.r*a;col[i+1]=c.g*a;col[i+2]=c.b*a});
  /* camera */
  cam.aspect=w/h;const tf=Math.tan(cam.fov*Math.PI/360);let dist=Math.max((3.5)/(tf*cam.aspect),(1.85)/tf*1.5);
  let cx=(wx(hh.x)+wx(b.x))*.18,cy=1.7,tz=1.4,yaw=0,zoom=1;
  if(f.phase==="intro"){const u=Math.min(1,f.t/1.8);zoom=1.3-.3*u*u*(3-2*u);yaw=.35*(1-u)}
  if(f.phase==="win"){const u=Math.min(1,f.koT/1.5);zoom=1-.18*u;cx=wx(hh.x)*.5+wx(b.x)*.5}
  if(f.phase==="lose"){zoom=1-.12*Math.min(1,f.t/2)}
  if(f.phase==="chant"){zoom=.88}
  const d=dist*zoom;let ox=0,oy=0;if(f.sh>0){ox=(Math.random()-.5)*.1;oy=(Math.random()-.5)*.08}
  cam.position.set(cx+Math.sin(yaw)*d+ox,cy+oy+.15*Math.sin(time*.4),Math.cos(yaw)*d);cam.lookAt(cx,tz,0);cam.updateProjectionMatrix();
  return o.S}
};
})();
