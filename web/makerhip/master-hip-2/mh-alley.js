/* Master Hip 3D worlds, part C: chapter 2 haunted alley (first person) */
"use strict";
V3.alley=(function(){
const T=THREE,TX=R3.TX,mk=V3.mk,BG=V3.BG,stdM=V3.stdM,tex=V3.tex,A=V3.A;
const scene=new T.Scene();scene.background=new T.Color(0x06081c);scene.fog=new T.FogExp2(0x080a22,.052);
scene.add(new T.HemisphereLight(0x6070b8,0x1a1020,.75));
const moon=V3.sunLight(0xa8b8ff,.9,-3,9,4,10,1024);scene.add(moon,moon.target);
const cam=new T.PerspectiveCamera(88,1,.05,70);
/* ground: wet cobbles */
const gm=stdM(0xffffff,{map:tex.slab("#2a2c44","#343858",6),roughness:.35,metalness:.2});gm.map.repeat.set(5,20);
const gr=mk(new T.PlaneGeometry(10,60),gm,0,0,-24);gr.rotation.x=-Math.PI/2;gr.castShadow=false;scene.add(gr);
/* walls and buildings both sides */
const wallM=stdM(0xffffff,{map:tex.brick("#5a5262"),roughness:.9});wallM.map.repeat.set(6,2);
const roofM=stdM(0xffffff,{map:tex.roof("#1a2040","#242c5a"),roughness:.6});
const lant=[],lights=[];
function prism(w,h,d,m){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);s.lineTo(-w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return mk(g,m)}
const wn=new T.MeshStandardMaterial({map:tex.window,emissive:0xffa24a,emissiveMap:tex.window,emissiveIntensity:1});
const wnD=new T.MeshStandardMaterial({color:0x10142a,roughness:.4});
for(const sd of[-1,1])for(let i=0;i<9;i++){
  const z=-i*4.2+1,w=3.4,h=3+((i*31+sd*7)%5)*.3;
  const b=mk(BG(3.2,h,4.2),wallM,sd*(3.4+1.6),h/2,z);scene.add(b);
  const r=prism(4.4,1.3,4.4,roofM);r.rotation.y=Math.PI/2;r.position.set(sd*5,h,z);r.scale.set(1,1,1);scene.add(r);
  for(let q=0;q<2;q++){const wm=((i+q+(sd>0?1:0))%3)?wn:wnD;const p=mk(new T.PlaneGeometry(.7,.9),wm,sd*3.38,h*.6,z-1+q*2,false);p.rotation.y=-sd*Math.PI/2;scene.add(p)}
  if(i%2===0){const d=mk(new T.PlaneGeometry(.95,1.9),stdM(0xffffff,{map:tex.door}),sd*3.38,.95,z+1,false);d.rotation.y=-sd*Math.PI/2;scene.add(d)}
  /* eaves + lantern */
  scene.add(mk(BG(.5,.12,3.8),stdM(0x1a1018),sd*3.2,2.7,z));
  if(i%2===1){const l=V3.lanternObj(sd*3.0,2.4,z,1.5);scene.add(l);lant.push(l);
    if(lights.length<5){const pl=new T.PointLight(0xff8a44,0,9,1.7);pl.position.set(sd*2.7,2.3,z);scene.add(pl);lights.push({pl,z})}}
}
/* far end: gate + glow, and fog wall */
scene.add(mk(BG(8,5,.4),stdM(0x0a0c1c),0,2.5,-37));
/* props: crates, barrels */
for(let i=0;i<8;i++){const sd=i%2?1:-1,z=-3-i*4.4,c=new T.Group();c.position.set(sd*2.6,0,z);
  c.add(mk(BG(.7,.7,.7),stdM(0x4a3020,{roughness:.9}),0,.35,0));c.add(mk(new T.CylinderGeometry(.3,.3,.8,12),stdM(0x3a2418,{roughness:.8}),sd*-.1,.4,.9));scene.add(c)}
/* rain */
const NR=700,rg=new T.BufferGeometry(),rp=new Float32Array(NR*6),rs=[];for(let i=0;i<NR;i++)rs.push([Math.random(),Math.random(),Math.random()]);rg.setAttribute("position",new T.BufferAttribute(rp,3));
const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xbcd0ff,transparent:true,opacity:.35,fog:false}));rain.frustumCulled=false;scene.add(rain);
/* zombie pool */
const pool=[];for(let k=0;k<4;k++)for(let n=0;n<4;n++){const r=R3.zombie(ZV[k]),h=new T.Group(),yaw=new T.Group();yaw.rotation.y=-Math.PI/2;yaw.add(r.root);h.add(yaw);h.visible=false;scene.add(h);
  const aura=R3.sprite(ZV[k].vein,3,.35);aura.position.y=1.5;h.add(aura);pool.push({k,r,h,yaw,aura,used:false})}
const shadows=[];for(let i=0;i<8;i++){const s=mk(new T.CircleGeometry(.5,16),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.45,depthWrite:false}),0,.02,0,false);s.rotation.x=-Math.PI/2;s.visible=false;scene.add(s);shadows.push(s)}
const flashPl=new T.PointLight(0xfff0c0,0,16,1.5);flashPl.position.set(0,1.6,0);scene.add(flashPl);
const HP=Math.atan(42/260);
return{scene,cam,
 update(dt,time,w,h){const f=FP;if(!f)return;
  V3.flicker(lant,time);
  const cx=f.px*.55,camZ=0,sh=f.sh>0?.05:0;
  cam.aspect=w/h;cam.fov=2*Math.atan(257/260)*180/Math.PI;cam.updateProjectionMatrix();
  cam.position.set(cx+(Math.random()-.5)*sh,1.15+(Math.random()-.5)*sh+Math.sin(time*1.7)*.01,camZ);cam.rotation.set(-HP,0,(f.px*-.03)||0,"YXZ");
  /* lamps near the action */
  lights.forEach((L,i)=>{const zz=-3-i*5.5;L.pl.position.z=zz;L.pl.position.x=(i%2?1:-1)*2.6;L.pl.intensity=2.6*(.85+.15*Math.sin(time*7+i))});
  flashPl.intensity=f.flash>0?14*Math.min(1,f.flash*3):0;flashPl.position.set(cx,1.6,-1);
  /* rain */
  for(let i=0;i<NR;i++){const s=rs[i],X=cx+(s[0]-.5)*8,Y=((s[1]*10-time*(14+s[2]*5))%10+10)%10,Z=-s[2]*26;rp[i*6]=X;rp[i*6+1]=Y;rp[i*6+2]=Z;rp[i*6+3]=X-.12;rp[i*6+4]=Y-.55;rp[i*6+5]=Z}rg.attributes.position.needsUpdate=true;
  /* zombies */
  pool.forEach(p=>{p.used=false;p.h.visible=false});shadows.forEach(s=>s.visible=false);let si=0;
  f.z.forEach(z=>{const p=pool.find(q=>!q.used&&q.k===z.k);if(!p)return;p.used=true;p.h.visible=true;
   let pose="idle";if(z.st==="hop")pose="hop";else if(z.st==="wind")pose=z.m==="lunge"?"lunge":"wind";else if(z.st==="atk")pose=z.m==="lunge"?"lunge":"claw";else if(z.st==="hurt")pose="hurt";else if(z.st==="seal")pose="seal";else if(z.st==="dead")pose="dead";
   R3.zomApply(p.r,pose,z.t,time,{vein:ZV[z.k].vein,hot:z.boss});p.r.flash(z.flash>0?1:0);
   const sc=.95*(z.sc||1);p.h.scale.setScalar(sc);
   const zx=z.x*.55,zz=-z.d;p.h.position.set(zx+(z.st==="seal"?Math.sin(time*40)*.02:0),(z.y||0),zz);
   /* face the player */
   const ang=Math.atan2(cx-zx,-zz);p.h.rotation.y=ang*.7;
   p.h.rotation.x=0;p.r.root.rotation.z=0;p.r.root.position.y=0;
   if(z.st==="dead"){const q=Math.min(1,z.t/.5);p.h.rotation.x=-q*1.5;p.h.position.y=.1*q;p.h.scale.setScalar(sc*(1-Math.max(0,z.t-.7)*1.4))}
   if(pose==="lunge")p.h.rotation.x=-.2;
   p.aura.material.opacity=z.st==="seal"?.15:.35;
   if(si<shadows.length){const s=shadows[si++];s.visible=true;s.position.set(zx,.02,zz);s.scale.setScalar(sc*.9)}});
  return scene}}
})();
