/* Master Hip 3D worlds, part D: chapter 3 arrow hunt (graveyard panorama, bow + peach sword) */
"use strict";
V3.arch=(function(){
const T=THREE,TX=R3.TX,mk=V3.mk,BG=V3.BG,stdM=V3.stdM,tex=V3.tex;
const S=1.8/156;                       // metres per panorama pixel on the action plane
const GY=430,CX0=228,D=260*S;          // ground line (px), design centre, camera distance
const wxm=x=>x*S, wym=y=>(GY-y)*S;
const scene=new T.Scene();scene.background=new T.Color(0x0a0c26);scene.fog=new T.FogExp2(0x0c1030,.032);
scene.add(new T.HemisphereLight(0x8090d0,0x2a2028,1.5));
const moon=V3.sunLight(0xc8d4ff,1.7,wxm(560),9,6,10,2048);moon.shadow.camera.left=-14;moon.shadow.camera.right=14;moon.shadow.camera.top=8;moon.shadow.camera.bottom=-6;scene.add(moon,moon.target);moon.target.position.set(wxm(560),0,0);
const cam=new T.PerspectiveCamera(88,1,.05,120);
const PWm=1100*S;
/* ground */
const gm=stdM(0xffffff,{map:tex.noise("#2a2a3a",.3),roughness:.9});gm.map.repeat.set(40,10);
const gr=mk(new T.PlaneGeometry(60,40),gm,PWm/2,0,-8);gr.rotation.x=-Math.PI/2;gr.castShadow=false;scene.add(gr);
/* far scenery: houses row, fence, trees, moon */
const roofM=stdM(0xffffff,{map:tex.roof("#161c46","#202a5a"),roughness:.6}),brickM=stdM(0xffffff,{map:tex.brick("#4a4458"),roughness:.9});
function prism(w,h,d,m){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);s.lineTo(-w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return mk(g,m)}
const lant=[];
for(let i=0;i<9;i++){const x=i*PWm/8,z=-5.5-((i*37)%4)*.8,h=3+((i*53)%5)*.4;
  scene.add(mk(BG(4.2,h,3),brickM,x,h/2,z));const r=prism(5,1.6,3.6,roofM);r.position.set(x,h,z);scene.add(r);
  const w=mk(new T.PlaneGeometry(.6,.8),new T.MeshBasicMaterial({color:(i%3)?0xffb04a:0x1a2040}),x-.8,h*.6,z+1.51,false);scene.add(w);
  if(i%2===0){const l=V3.lanternObj(x+1.2,2.4,z+1.7,1.4);scene.add(l);lant.push(l)}}
for(let i=0;i<14;i++){const x=i*PWm/13,tr=new T.Group();tr.position.set(x+(i%3)*.3,0,-3.4-(i%2)*.6);tr.add(mk(new T.CylinderGeometry(.08,.12,2.6,8),stdM(0x1a1210),0,1.3,0));
  for(let k=0;k<5;k++)tr.add(mk(new T.IcosahedronGeometry(.6+(k%2)*.2,1),stdM(0x0e1c18,{roughness:1}),Math.cos(k*1.7)*.5,2.6+Math.sin(k*2)*.3,Math.sin(k*1.7)*.4));scene.add(tr)}
const fence=stdM(0x2a1c14,{roughness:.9});for(let i=0;i<60;i++){const x=i*PWm/59;scene.add(mk(BG(.1,.9+((i*7)%3)*.1,.06),fence,x,.45,-1.2))}scene.add(mk(BG(PWm,.08,.06),fence,PWm/2,.6,-1.2));
const moonM=new T.Mesh(new T.SphereGeometry(1.6,24,18),new T.MeshBasicMaterial({color:0xf8f0cc,fog:false}));moonM.position.set(wxm(560),9,-26);scene.add(moonM);const mg=R3.sprite(0xfff0b8,14,.5);mg.position.copy(moonM.position);scene.add(mg);
const sg=new T.BufferGeometry(),sp=[];for(let i=0;i<300;i++)sp.push(Math.random()*PWm*1.2-1,6+Math.random()*10,-20-Math.random()*10);sg.setAttribute("position",new T.Float32BufferAttribute(sp,3));scene.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.16,fog:false})));
/* action-plane set pieces (ARS) */
const setp=[];
ARS.forEach((s,i)=>{const g=new T.Group();g.position.set(wxm(s.x),0,0);
  if(s.t==="bush"){const bm=stdM(0x16301e,{roughness:1}),sc=s.s;g.position.y=wym(s.y);[[-52,6,30],[-26,-10,34],[0,-16,38],[28,-8,34],[54,6,30],[-10,12,32],[22,14,30]].forEach(([x,y,r])=>{const b=mk(new T.IcosahedronGeometry(r*S*1.15*sc,2),bm,x*S*sc,-y*S*sc+.4,.25+((x*7)%5)*.02);g.add(b)});g.userData.sway=g.children}
  else if(s.t==="grave"){g.position.y=wym(s.y);const dm=stdM(0x2a1a14,{roughness:1});const m=mk(new T.SphereGeometry(1.1,18,10,0,6.28,0,1.57),dm,0,-.1,.3);m.scale.set(1.5*s.s,.38,.8);g.add(m);
    const st=mk(BG(.5,.8,.12),stdM(0x6a6a78,{roughness:.8}),.6,.45,.7);st.rotation.z=-.1;g.add(st);const st2=mk(BG(.4,.6,.12),stdM(0x5a5a68,{roughness:.8}),-.7,.3,.55);st2.rotation.z=.15;g.add(st2)}
  else if(s.t==="window"){const hw=26*S,h0=s.y;g.position.y=0;
    const wallw=mk(BG(3.2,3.4,.3),brickM,0,wym(s.y+40),-.5);g.add(wallw);
    const fr=stdM(0x1a0a08,{roughness:.8});g.add(mk(BG(hw*2+.16,.1,.14),fr,0,wym(s.y-2),.1),mk(BG(hw*2+.16,.12,.2),fr,0,wym(s.y+82),.12),mk(BG(.1,82*S,.14),fr,-hw-.04,wym(s.y+40),.1),mk(BG(.1,82*S,.14),fr,hw+.04,wym(s.y+40),.1),mk(BG(.05,82*S,.1),fr,0,wym(s.y+40),.1),mk(BG(hw*2,.05,.1),fr,0,wym(s.y+30),.1),mk(BG(hw*2,.05,.1),fr,0,wym(s.y+56),.1));
    const sh=stdM(0x7a2a1a,{roughness:.8});g.add(mk(BG(8*S,92*S,.1),sh,-34*S,wym(s.y+40),.1),mk(BG(8*S,92*S,.1),sh,34*S,wym(s.y+40),.1));
    const bk=mk(new T.PlaneGeometry(hw*2,82*S),new T.MeshBasicMaterial({color:0x14080a}),0,wym(s.y+40),-.2,false);g.add(bk);
    const pl=new T.PointLight(0xffa860,1.2,5,1.8);pl.position.set(0,wym(s.y+40),.8);g.add(pl)}
  else if(s.t==="wall"){const ex=s.dir*45*S,w=mk(BG(1.3,3.4,.5),brickM,ex-s.dir*.65,1.7,.2);g.add(w);g.add(mk(BG(1.5,.2,.7),stdM(0x2a1c14),ex-s.dir*.65,3.45,.2));
    const ro=prism(2.4,1,1.2,roofM);ro.position.set(ex-s.dir*.65,3.5,.2);ro.rotation.y=Math.PI/2;g.add(ro)}
  scene.add(g);setp.push(g)});
/* mist */
const mt=R3.ctex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,255,255,.5)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128)});
const mists=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.PlaneGeometry(7,1.6),new T.MeshBasicMaterial({map:mt,color:0xaab8ff,transparent:true,opacity:.18,depthWrite:false}));m.position.set(i*PWm/5,.5,.6-(i%2)*1.5);scene.add(m);mists.push(m)}
/* zombies */
const pool=[];for(let k=0;k<4;k++)for(let n=0;n<3;n++){const r=R3.zombie(ZV[k]),h=new T.Group(),yaw=new T.Group(),tilt=new T.Group();yaw.rotation.y=-Math.PI/2;yaw.add(r.root);tilt.add(yaw);h.add(tilt);h.visible=false;scene.add(h);
  const planes=[0,1,2,3,4].map(()=>new T.Plane(new T.Vector3(1,0,0),0));r.mats.forEach(m=>{m.clippingPlanes=planes;m.clipShadows=true});
  const aura=R3.sprite(ZV[k].vein,3.6,.35);aura.position.y=1.5;h.add(aura);
  pool.push({k,r,h,tilt,planes,aura,used:false})}
const fireS=[];for(let i=0;i<40;i++){const s=R3.sprite(0xff8a2a,.6,.9);s.visible=false;scene.add(s);fireS.push(s)}
const edge=R3.sprite(0xffb050,2.6,.9);edge.visible=false;scene.add(edge);
const burnPl=new T.PointLight(0xff8a30,0,10,1.6);scene.add(burnPl);
/* view-model: bow + arrow + peach sword, parented to camera */
const vm=new T.Group();cam.add(vm);scene.add(cam);
const bow=new T.Group();vm.add(bow);
const wood=stdM(0x6a3a1a,{roughness:.55});
const limb=mk(new T.TorusGeometry(.3,.016,8,28,Math.PI*.9),wood,0,0,0);limb.rotation.z=Math.PI/2-Math.PI*.45;limb.rotation.y=0;limb.scale.x=.85;bow.add(limb);
const grip=mk(new T.CylinderGeometry(.03,.03,.16,8),stdM(0x2a1408),-.255,0,0);bow.add(grip);
const strG=new T.BufferGeometry();strG.setAttribute("position",new T.BufferAttribute(new Float32Array(9),3));const str=new T.Line(strG,new T.LineBasicMaterial({color:0xe8e0c8}));str.frustumCulled=false;bow.add(str);
const arrow=new T.Group();arrow.add(mk(new T.CylinderGeometry(.006,.006,.7,6),stdM(0xd8b070),0,0,0,false));arrow.children[0].rotation.x=Math.PI/2;arrow.add(mk(new T.ConeGeometry(.018,.07,8),stdM(0xcfd6df,{metalness:.8,roughness:.3}),0,0,-.38,false));arrow.children[1].rotation.x=-Math.PI/2;
for(let i=0;i<3;i++){const f=mk(BG(.004,.05,.12),stdM(0xc8281c),0,0,.3,false);f.rotation.z=i*2.09;arrow.add(f)}bow.add(arrow);
bow.rotation.set(.05,.5,-.1);bow.position.set(.2,-.26,-.5);bow.scale.setScalar(.62);
/* peach sword */
const sword=new T.Group();vm.add(sword);sword.visible=false;
const blade=mk(BG(.045,.7,.012),stdM(0xffffff,{map:R3.ctex(32,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,"#7a2a1a");g.addColorStop(.5,"#d0643a");g.addColorStop(1,"#7a2a1a");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="#ffd86b";for(let i=0;i<7;i++)x.fillRect(12,i*18+4,8,3)}),roughness:.5,emissive:0x331004}),0,.4,0,false);sword.add(blade);
sword.add(mk(BG(.2,.03,.03),gold(),0,.04,0,false),mk(new T.CylinderGeometry(.018,.018,.18,8),stdM(0x2a1408),0,-.07,0,false));
function gold(){return stdM(0xd9a520,{metalness:.8,roughness:.3})}
const swordLight=new T.PointLight(0xff8a30,0,4,1.6);sword.add(swordLight);
return{scene,cam,
 update(dt,time,w,h){const f=AR;if(!f)return;
  V3.flicker(lant,time);mists.forEach((m,i)=>{m.position.x+=Math.sin(time*.3+i)*.003});
  cam.aspect=w/h;cam.fov=2*Math.atan(257/260)*180/Math.PI;cam.updateProjectionMatrix();
  const shk=f.red>0?Math.min(.05,f.red*.05):0;
  cam.position.set(wxm(f.cam+CX0)+(Math.random()-.5)*shk,wym(257)+(Math.random()-.5)*shk,D);cam.rotation.set(0,0,0);
  setp.forEach((g,i)=>{const s=ARS[i],z=f.z[i];if(s.t==="bush"&&g.userData.sway){const k=(z.st==="rise"||z.st==="fall"||z.st==="die")?.05:.006;g.rotation.z=Math.sin(time*(k>.01?30:1.4)+i)*k}});
  /* zombies */
  pool.forEach(p=>{p.used=false;p.h.visible=false});fireS.forEach(s=>s.visible=false);edge.visible=false;burnPl.intensity=0;
  const sl=f.sl;let burnK=0;
  f.z.forEach(z=>{if(z.st==="hid"||z.st==="dead")return;if(z.wk&&z.st==="bite")return;
   const p=pool.find(q=>!q.used&&q.k===z.v);if(!p)return;p.used=true;p.h.visible=true;
   const q=arPose(z);
   let pose="idle";if(z.wk){pose=z.st==="jump"?"wind":(z.st==="walk"&&z.u>.55?"claw":"hop")}else if(z.st==="up")pose=Math.sin(time*9+z.i)>0?"claw":"idle";else if(z.st==="die")pose="hurt";
   R3.zomApply(p.r,pose,(time*3)%1,time,{vein:ZV[z.v].vein,open:1,hot:z.st==="up"});p.r.flash((z.st==="die"&&z.t<.12)||(z.st==="scare"&&z.fl>0)?1:0);
   const sc=S*156*q.sc/1.85;p.h.scale.setScalar(sc);p.h.position.set(wxm(q.cx),wym(q.fy),z.wk?0:0);
   p.tilt.rotation.z=z.st==="die"?z.t*1.4:Math.sin(time*5+z.i)*.05;p.h.rotation.y=0;
   if(z.wk)p.h.position.z=0;
   p.aura.material.opacity=.3;
   const c=q.clip,X0=wxm(c[0]),X1=wxm(c[1]===undefined?0:c[2]),Yt=wym(c[1]),Yb=wym(c[3]);
   if(z.wk){p.planes.forEach(pl=>pl.constant=1e5)}else{
     p.planes[0].normal.set(1,0,0);p.planes[0].constant=-wxm(c[0]);
     p.planes[1].normal.set(-1,0,0);p.planes[1].constant=wxm(c[2]);
     p.planes[2].normal.set(0,1,0);p.planes[2].constant=-wym(c[3]);
     p.planes[3].normal.set(0,-1,0);p.planes[3].constant=wym(c[1]);
     p.planes[4].normal.set(0,1,0);p.planes[4].constant=1e5}
   if(!z.wk)p.planes[4].constant=1e5;
   p.zref=z;p.sc=sc});
  /* slash close-up: the biting zombie */
  if(sl){const z=sl.z,p=pool.find(q=>!q.used&&q.k===z.v);
   if(p){p.used=true;p.h.visible=true;const sp=slashPose(sl);
    let pose=sl.st==="lunge"||sl.st==="bitten"?"claw":"hurt";R3.zomApply(p.r,pose,(time*4)%1,time,{vein:ZV[z.v].vein,open:1,hot:1,storm:1});p.r.flash(0);
    const sc=S*156*sp.k/1.85*.8;p.h.scale.setScalar(sc);const lx=wxm(f.cam+sp.cx),ly=wym(f.cam*0+sp.fy);
    p.h.position.set(lx,wym(sp.fy),D-1.9);p.tilt.rotation.z=-sp.rot+Math.sin(time*11)*.02;p.aura.material.opacity=.2;
    p.planes.forEach(pl=>pl.constant=1e5);
    p.planes[0].constant=1e5;
    if(sl.st==="burn"){const b=Math.min(1,sl.burn),topY=p.h.position.y+1.9*sc,thr=p.h.position.y+(topY-p.h.position.y)*b*1.02;
      p.planes[4].normal.set(0,1,0);p.planes[4].constant=-thr;p.r.tint(0x201008,Math.min(1,b*1.6));
      edge.visible=true;edge.position.set(p.h.position.x,thr,p.h.position.z+.4);edge.scale.set(3.2*sc,1.2*sc,1);burnPl.intensity=9;burnPl.position.set(p.h.position.x,thr,p.h.position.z+1);
      sl.em.forEach((e,i)=>{if(i<fireS.length){const s=fireS[i];s.visible=true;s.position.set(p.h.position.x+(e.x-228)*S*sc*7,thr+(e.vy*-.0012)*0+(400-e.y)*S*.5,p.h.position.z+.6);const a=Math.max(0,e.l);s.scale.setScalar(.35+a*.5);s.material.opacity=Math.min(1,a)}})}
    else p.r.tint(0xffffff,0);
    p.pos2=sp}}
  else pool.forEach(p=>{if(p.used)p.r.tint(0xffffff,0)});
  /* view-model */
  const slash=f.phase==="slash";bow.visible=!slash;sword.visible=slash;
  if(!slash){const d=f.drawP,aimP=Math.atan((257-(250+f.aim))/260);
    bow.rotation.set(.05+aimP*.8,.5-d*.45,-.1);bow.position.set(.2,-.26+f.aim*.0004,-.5+d*.02);
    const tip=.3*.85;const pull=.32*d;const p=strG.attributes.position;p.setXYZ(0,0,.3,0);p.setXYZ(1,pull*0+0,0,pull);p.setXYZ(2,0,-.3,0);p.needsUpdate=true;
    arrow.visible=f.arrows>0&&(d>0||f.hold||f.cool<=0);arrow.position.set(0,0,pull-.02);
    bow.position.x=.2-d*.06}
  else{const q=sl.st==="swing"?Math.min(1,sl.sw/.2):0,bk=sl.st==="burn"?1:q;
    sword.position.set(.12-bk*.12,-.28+bk*.1,-.5-bk*.05);sword.rotation.set(.3-bk*1.9,0,-.4+bk*1.7);
    swordLight.intensity=sl.st==="burn"?4:sl.st==="swing"?2:0}
  return scene}}
})();
