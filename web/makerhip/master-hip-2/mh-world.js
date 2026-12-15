/* Master Hip 3D worlds, part A: shared helpers, village maze (chapter 1), night street (intro/ending), face close-up */
"use strict";
const V3={};
(function(){
const T=THREE,TX=R3.TX,ctex=R3.ctex,cnv=R3.cnv,rnd=R3.rnd,clamp=R3.clamp;
V3.K=.0135;                                   // fight scale: 1 logic px = K metres
const stdM=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o||{}));
V3.stdM=stdM;
function mk(g,m,x,y,z,sh){const me=new T.Mesh(g,m);me.position.set(x||0,y||0,z||0);if(sh!==false){me.castShadow=true;me.receiveShadow=true}return me}
V3.mk=mk;const A=(p,m)=>{p.add(m);return m};V3.A=A;
const BG=(w,h,d)=>new T.BoxGeometry(w,h,d);V3.BG=BG;
function mkScene(bg,fogD,hemi){const s=new T.Scene();s.background=new T.Color(bg);s.fog=new T.FogExp2(bg,fogD);const h=new T.HemisphereLight(hemi[0],hemi[1],hemi[2]);s.add(h);return s}
V3.mkScene=mkScene;
function sunLight(col,int,x,y,z,sz,map){const d=new T.DirectionalLight(col,int);d.position.set(x,y,z);d.castShadow=true;d.shadow.mapSize.set(map||1024,map||1024);const c=d.shadow.camera;c.left=-sz;c.right=sz;c.top=sz;c.bottom=-sz;c.near=1;c.far=60;d.shadow.bias=-.0008;d.shadow.normalBias=.03;return d}
V3.sunLight=sunLight;
/* textures */
const tex={};V3.tex=tex;
tex.roof=(c1,c2)=>ctex(128,128,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=0;q<9;q++){const ox=(r%2)*7,X=q*14-ox-2,Y=r*16;x.fillStyle=(q+r)%3?c2:c1;x.beginPath();x.moveTo(X,Y);x.lineTo(X+14,Y);x.lineTo(X+14,Y+10);x.quadraticCurveTo(X+7,Y+20,X,Y+10);x.fill();x.strokeStyle="rgba(0,0,0,.45)";x.lineWidth=1.4;x.stroke()}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(255,255,255,.08)");g.addColorStop(1,"rgba(0,0,0,.18)");x.fillStyle=g;x.fillRect(0,0,w,h)},[1,1]);
tex.plaster=(c,seed)=>ctex(128,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const r=rnd(seed||5);for(let i=0;i<500;i++){x.fillStyle=r()<.5?"rgba(0,0,0,.07)":"rgba(255,255,255,.05)";x.fillRect(r()*w,r()*h,2+r()*6,2+r()*5)}for(let i=0;i<5;i++){x.strokeStyle="rgba(0,0,0,.18)";x.beginPath();let X=r()*w,Y=r()*h;x.moveTo(X,Y);for(let k=0;k<4;k++){X+=r()*14-7;Y+=r()*14;x.lineTo(X,Y)}x.stroke()}},[1,1]);
tex.brick=(c)=>ctex(128,128,(x,w,h)=>{x.fillStyle="#12121a";x.fillRect(0,0,w,h);const r=rnd(7);for(let q=0;q<8;q++)for(let i=-1;i<4;i++){const X=i*34+(q%2)*17,Y=q*16;x.fillStyle=c;x.globalAlpha=.75+r()*.25;x.fillRect(X+1,Y+1,32,14);x.globalAlpha=1;x.fillStyle="rgba(255,255,255,"+(r()*.08)+")";x.fillRect(X+1,Y+1,32,3)}},[1,1]);
tex.wood=(c1,c2)=>ctex(256,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);const r=rnd(11);for(let i=0;i<8;i++){x.fillStyle=c2;x.globalAlpha=.4;x.fillRect(0,i*32,w,2);x.globalAlpha=1;for(let k=0;k<18;k++){x.strokeStyle="rgba(0,0,0,"+(.05+r()*.12)+")";x.lineWidth=1;x.beginPath();const Y=i*32+3+r()*26;x.moveTo(0,Y);x.bezierCurveTo(w*.3,Y+r()*4-2,w*.6,Y+r()*4-2,w,Y+r()*3);x.stroke()}x.fillStyle="rgba(0,0,0,.25)";x.fillRect(((i*97)%200)+10,i*32,2,32)}},[2,2]);
tex.slab=(c1,c2,n)=>ctex(256,256,(x,w,h)=>{const s=w/(n||4),r=rnd(21);for(let j=0;j<(n||4);j++)for(let i=0;i<(n||4);i++){x.fillStyle=r()<.5?c1:c2;x.fillRect(i*s,j*s,s,s);x.fillStyle="rgba(255,255,255,"+(r()*.06)+")";x.fillRect(i*s,j*s,s,s*.4);x.strokeStyle="rgba(0,0,0,.55)";x.lineWidth=3;x.strokeRect(i*s,j*s,s,s)}for(let i=0;i<500;i++){x.fillStyle="rgba(0,0,0,"+(r()*.12)+")";x.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}},[2,2]);
tex.noise=(c,a)=>ctex(128,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const r=rnd(33);for(let i=0;i<900;i++){x.fillStyle="rgba("+(r()<.5?"0,0,0":"255,255,255")+","+(r()*(a||.1))+")";x.fillRect(r()*w,r()*h,1+r()*4,1+r()*3)}},[4,4]);
tex.window=ctex(64,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#ffd078");g.addColorStop(1,"#ff9a3a");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="#3a1a10";x.fillRect(0,0,w,5);x.fillRect(0,h-5,w,5);x.fillRect(0,0,5,h);x.fillRect(w-5,0,5,h);x.fillRect(w/2-2,0,4,h);x.fillRect(0,h/2-2,w,4)});
tex.door=ctex(64,96,(x,w,h)=>{x.fillStyle="#6a2016";x.fillRect(0,0,w,h);for(let i=0;i<w;i+=10){x.fillStyle="rgba(0,0,0,.35)";x.fillRect(i,0,2,h)}x.fillStyle="#d9a520";x.beginPath();x.arc(18,50,4,0,7);x.arc(46,50,4,0,7);x.fill();x.strokeStyle="#3a0e08";x.lineWidth=4;x.strokeRect(2,2,w-4,h-4)});
function numTex(n,col){return ctex(128,64,(x,w,h)=>{x.fillStyle="#120a16";x.fillRect(0,0,w,h);x.fillStyle=col||"#ffd84a";x.fillRect(4,4,w-8,h-8);x.fillStyle="#120a16";x.font="bold 46px Georgia,serif";x.textAlign="center";x.textBaseline="middle";x.fillText(String(n),w/2,h/2+3)})}
V3.numTex=numTex;
function lanternObj(x,y,z,s,col){const g=new T.Group();g.position.set(x,y,z);const em=new T.Color(col||0xff5a1a);const mb=new T.MeshStandardMaterial({color:0xc82a1c,emissive:em,emissiveIntensity:1.5,roughness:.5});
  const b=new T.Mesh(new T.SphereGeometry(.15*s,14,10),mb);b.scale.y=1.2;g.add(b);const gm=stdM(0xd9a520,{metalness:.8,roughness:.3});g.add(mk(new T.CylinderGeometry(.07*s,.07*s,.03*s,10),gm,0,.19*s,0,false),mk(new T.CylinderGeometry(.07*s,.07*s,.03*s,10),gm,0,-.19*s,0,false));
  const tas=mk(new T.CylinderGeometry(.01*s,.01*s,.16*s,5),stdM(0xffd84a),0,-.3*s,0,false);g.add(tas);const sp=R3.sprite(0xff8a3a,1.6*s,.55);g.add(sp);g.userData={mat:mb,sp,ph:Math.random()*9,s};return g}
V3.lanternObj=lanternObj;
V3.flicker=(arr,time)=>{for(const l of arr){const u=l.userData,k=.85+.15*Math.sin(time*5+u.ph)+.06*Math.sin(time*13.3+u.ph*2);u.mat.emissiveIntensity=1.5*k;u.sp.material.opacity=.5*k}};

/* ======================================================================
   MAZE (chapter 1): village streets, tiled roofs, lanterns, doors of the four boss houses
   ====================================================================== */
V3.maze=(function(){
  const scene=mkScene(0x070a16,.034,[0x6a7cb0,0x1c1420,.85]);
  const moon=sunLight(0x9fb0f0,1.05,-6,14,-8,12,2048);scene.add(moon,moon.target);
  const hero=R3.hero(),zr=[];for(let i=0;i<4;i++)zr.push(R3.zombie(ZV[i]));
  const heroLight=new T.PointLight(0xffb060,8,8,1.5);heroLight.castShadow=false;scene.add(heroLight);
  const grp=new T.Group();scene.add(grp);
  const cam=new T.PerspectiveCamera(42,1,.1,120);
  const TSZ=48,lant=[],lights=[],cand=[];
  /* floor texture */
  const fc=cnv(W*TSZ,H*TSZ),f=fc.getContext("2d"),s=TSZ/24;
  f.scale(s,s);f.fillStyle="#14161d";f.fillRect(0,0,W*24,H*24);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=KIND(x,y),c=ch(x,y),X=x*24,Y=y*24;
    if(k==="#"){f.fillStyle="#17181e";f.fillRect(X,Y,24,24);continue}
    f.save();f.beginPath();f.rect(X,Y,24,24);f.clip();
    if(k==="t"){f.fillStyle="#0d1a12";f.fillRect(X,Y,24,24);for(let i=0;i<10;i++){f.fillStyle="rgba(34,78,44,"+(.08+hash(x*5+i,y)*.12)+")";f.fillRect(X+hash(x+i,y*3)*22,Y+hash(x*3,y+i)*22,2+hash(i,x)*4,2+hash(y,i)*3)}f.restore();continue}
    if(k==="w"){f.fillStyle="#0a141f";f.fillRect(X,Y,24,24);f.restore();continue}
    const yard=k==="y",bridge=k==="=";
    f.fillStyle=c==="G"?"#1c0e13":yard?"#1d2a22":bridge?"#2a2b30":"#1b1d25";f.fillRect(X,Y,24,24);
    const cols=yard?["#2f3d33","#364639","#2a3730"]:bridge?["#4a4c55","#53565f","#44464e"]:["#3b3e48","#454955","#34373f"];
    const st=(sx,sy,w,h,i)=>{f.fillStyle=cols[Math.floor(hash(x*7+i,y*5+sy)*3)];f.beginPath();f.roundRect?f.roundRect(sx,sy,w,h,2.5):f.rect(sx,sy,w,h);f.fill();f.fillStyle="rgba(255,255,255,.07)";f.fillRect(sx+1,sy,w-2,1);f.fillStyle="rgba(0,0,0,.25)";f.fillRect(sx,sy+h-1,w,1)};
    if(c!=="G"){st(X+1,Y+1,10,10,1);st(X+13,Y+1,10,10,2);st(X-5,Y+13,10,10,3);st(X+7,Y+13,10,10,4);st(X+19,Y+13,10,10,5)}
    else{f.strokeStyle="#4a2430";f.lineWidth=1;f.strokeRect(X+3.5,Y+3.5,17,17);f.beginPath();f.moveTo(X+3,Y+3);f.lineTo(X+21,Y+21);f.moveTo(X+21,Y+3);f.lineTo(X+3,Y+21);f.stroke()}
    if(c!=="G"&&hash(x,y)>.62){f.fillStyle=yard?"#3f7a46":"#2c4a30";f.fillRect(X+3+Math.floor(hash(x+1,y)*14),Y+3+Math.floor(hash(x,y+1)*14),yard?5:3,2)}
    if(c==="-"){f.fillStyle="#a8322c";f.fillRect(X,Y+10,24,4);f.fillStyle="#ffd84a";f.fillRect(X+3,Y+11,2,2);f.fillRect(X+19,Y+11,2,2)}
    f.restore()}
  const floorT=new T.CanvasTexture(fc);floorT.colorSpace=T.SRGBColorSpace;floorT.anisotropy=8;
  const floor=mk(new T.PlaneGeometry(W,H),stdM(0xffffff,{map:floorT,bumpMap:floorT,bumpScale:1.6,roughness:.85}),W/2,0,H/2);floor.rotation.x=-Math.PI/2;floor.castShadow=false;grp.add(floor);
  const ground=mk(new T.PlaneGeometry(160,160),stdM(0x0a0d1c,{map:tex.noise("#101c14",.16),roughness:1}),W/2,-.02,H/2);ground.rotation.x=-Math.PI/2;ground.material.map.repeat.set(60,60);ground.castShadow=false;grp.add(ground);
  /* walls + roofs (instanced) */
  const isB=(x,y)=>KIND(x,y)==="#";
  const wl=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(isB(x,y))wl.push([x,y]);
  const WH=.55,RH=.2;
  const wallM=stdM(0xffffff,{map:tex.plaster("#b5ab9a",9),roughness:.9});
  const walls=new T.InstancedMesh(BG(1,WH,1),wallM,wl.length);walls.castShadow=true;walls.receiveShadow=true;
  /* roof prism with uv-mapped slopes */
  function prism(){const g=new T.BufferGeometry(),hw=.64,L=1.02,hh=RH;const v=[],uv=[],nr=[],idx=[];
    const add=(p,u,n)=>{v.push(...p);uv.push(...u);nr.push(...n)};const sl=Math.hypot(hw,hh),nx=hh/sl,ny=hw/sl;
    // left slope (z from -L/2..L/2)
    let b=v.length/3;add([-hw,0,-L/2],[0,0],[-nx,ny,0]);add([0,hh,-L/2],[1,0],[-nx,ny,0]);add([0,hh,L/2],[1,1],[-nx,ny,0]);add([-hw,0,L/2],[0,1],[-nx,ny,0]);idx.push(b,b+2,b+1,b,b+3,b+2);
    b=v.length/3;add([0,hh,-L/2],[0,0],[nx,ny,0]);add([hw,0,-L/2],[1,0],[nx,ny,0]);add([hw,0,L/2],[1,1],[nx,ny,0]);add([0,hh,L/2],[0,1],[nx,ny,0]);idx.push(b,b+2,b+1,b,b+3,b+2);
    g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("normal",new T.Float32BufferAttribute(nr,3));g.setIndex(idx);return g}
  function curvedRoof(){const hw=.7,L=1.02,N=22,top=[],bot=[];
    for(let i=0;i<=N;i++){const x=-hw+2*hw*i/N,t=Math.abs(x)/hw,y=RH*1.35*(1-t)+.1*Math.pow(t,5);top.push([x,y])}
    for(let i=N;i>=0;i--){const x=-hw+2*hw*i/N,t=Math.abs(x)/hw,y=RH*1.35*(1-t)+.1*Math.pow(t,5)-.045;bot.push([x*.96,y])}
    const sh=new T.Shape();[...top,...bot].forEach((q,i)=>i?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]));
    const g=new T.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false});g.translate(0,0,-L/2);const ps=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(ps.getZ(i)+.5)*2.4,(ps.getX(i)+.8)*1.6);g.computeVertexNormals();return g}
  V3._curvedRoof=curvedRoof;
  const roofM=stdM(0xffffff,{map:tex.roof("#33373f","#454a55"),roughness:.55,metalness:.1});roofM.map.repeat.set(1,1);
  const roofs=new T.InstancedMesh(curvedRoof(),roofM,wl.length);roofs.castShadow=true;roofs.receiveShadow=true;
  const ridgeM=stdM(0x23252b,{roughness:.5});const ridges=new T.InstancedMesh(BG(1.03,.06,.1),ridgeM,wl.length);ridges.castShadow=true;
  const dm=new T.Object3D(),col=new T.Color();
  wl.forEach(([x,y],i)=>{let a=0,bq=0,l=0,rr=0;while(y-1-a>=0&&isB(x,y-1-a))a++;while(y+1+bq<H&&isB(x,y+1+bq))bq++;while(x-1-l>=0&&isB(x-1-l,y))l++;while(x+1+rr<W&&isB(x+1+rr,y))rr++;
    const runV=a+bq+1,runH=l+rr+1,horiz=runH>=runV;
    dm.position.set(x+.5,WH/2,y+.5);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();walls.setMatrixAt(i,dm.matrix);col.setHSL(.09+hash(x,y)*.03,.1,.34+hash(y,x)*.1);walls.setColorAt(i,col);
    dm.position.set(x+.5,WH,y+.5);dm.rotation.set(0,horiz?Math.PI/2:0,0);dm.updateMatrix();roofs.setMatrixAt(i,dm.matrix);
    dm.position.set(x+.5,WH+RH*1.34,y+.5);dm.updateMatrix();ridges.setMatrixAt(i,dm.matrix)});
  grp.add(walls,roofs,ridges);
  /* ancient town surroundings: river with two stone bridges, forest, pagoda */
  {const stM=stdM(0xffffff,{map:tex.slab("#3c3e44","#34363c",4),roughness:.9});
   const waterM=new T.MeshStandardMaterial({color:0x0b1c2e,roughness:.1,metalness:.6,emissive:0x07182a,emissiveIntensity:.8});
   let wx0=99,wx1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(KIND(x,y)==="w"){wx0=Math.min(wx0,x);wx1=Math.max(wx1,x)}
   if(wx1>=wx0){const mx=(wx0+wx1+1)/2,ww=wx1-wx0+1;
    const wp=mk(new T.PlaneGeometry(ww,H),waterM,mx,.012,H/2,false);wp.rotation.x=-Math.PI/2;grp.add(wp);
    for(const bx of[wx0-.2,wx1+1.2])grp.add(mk(BG(.4,.24,H),stM,bx,.08,H/2));
    const seen={};for(let y=0;y<H;y++){if(KIND(wx0,y)==="="&&!seen[y]){let y2=y;while(KIND(wx0,y2+1)==="=")y2++;for(let q=y;q<=y2;q++)seen[q]=1;const cz=(y+y2+1)/2,len=ww+1.6;
     grp.add(mk(BG(len,.12,y2-y+1),stM,mx,-.02,cz));
     for(const e of[-1,1]){const zz=cz+e*((y2-y+1)/2-.08);grp.add(mk(BG(len,.26,.14),stM,mx,.12,zz));for(let q=0;q<=len;q+=1.4)grp.add(mk(BG(.2,.4,.2),stM,wx0-.8+q,.17,zz))}}}}
   const tg1=new T.ConeGeometry(.62,1.7,7),tg2=new T.ConeGeometry(.44,1.4,7);const tm=stdM(0x0e2418,{roughness:1});
   const spots=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=KIND(x,y);if(k==="t"&&y<H-4&&hash(x,y)>.15)spots.push([x+.5+(hash(x+3,y)-.5)*.8,y+.5+(hash(x,y+3)-.5)*.8,.8+hash(x+9,y+4)*.9]);else if(k==="y"&&hash(x*2,y*3)>.8)spots.push([x+.5,y+.5,.5+hash(x+1,y+1)*.35])}
   for(let i=0;i<500&&spots.length<900;i++){const x=-18+hash(i,3)*(W+36),z=-16+hash(i,7)*(H+32);if((x>-1&&x<W+1&&z>-1&&z<H+1)||z>H-4)continue;spots.push([x,z,.8+hash(i,11)*1.0])}
   const t1=new T.InstancedMesh(tg1,tm,spots.length),t2=new T.InstancedMesh(tg2,tm,spots.length);const tmx=new T.Object3D();
   spots.forEach((q,i)=>{tmx.position.set(q[0],.85*q[2],q[1]);tmx.scale.setScalar(q[2]);tmx.rotation.y=i;tmx.updateMatrix();t1.setMatrixAt(i,tmx.matrix);tmx.position.y=1.9*q[2];tmx.updateMatrix();t2.setMatrixAt(i,tmx.matrix)});grp.add(t1,t2);
   const pg=new T.Group();pg.position.set(9,0,1.3);pg.scale.setScalar(1.25);const pm=stdM(0x4a2a24,{roughness:.8}),pr=stdM(0xffffff,{map:tex.roof("#2a2d34","#3a3e48"),roughness:.6});
   pg.add(mk(BG(2.6,.5,2.6),stM,0,.25,0));
   for(let i=0;i<5;i++){const w=1.5-.2*i,y=.5+i*.95;pg.add(mk(BG(w,.7,w),pm,0,y+.35,0));const ra=mk(curvedRoof(),pr,0,y+.72,0);ra.scale.set(w*1.5,1.5,w*1.9);pg.add(ra);const rb=mk(curvedRoof(),pr,0,y+.72,0);rb.scale.set(w*1.5,1.5,w*1.9);rb.rotation.y=Math.PI/2;pg.add(rb)}
   pg.add(mk(new T.ConeGeometry(.08,.9,6),stdM(0xd9a520,{metalness:.8,roughness:.3}),0,5.7,0));
   const pgl=R3.sprite(0xff8a3a,2.4,.5);pgl.position.set(0,2.2,1);pg.add(pgl);grp.add(pg)}
  /* facade details on south sides */
  const winM=new T.MeshStandardMaterial({map:tex.window,emissive:0xffa24a,emissiveMap:tex.window,emissiveIntensity:1.1,roughness:.6});
  const doorM=stdM(0xffffff,{map:tex.door,roughness:.8});const redM=stdM(0x8a2a22);const baseM=stdM(0x2a1c22,{roughness:1});
  wl.forEach(([x,y])=>{if(isB(x,y+1))return;const X=x+.5,Z=y+1+.005,v=hash(x*3+1,y*7+2);
    const trim=mk(BG(1,.1,.03),redM,X,.2,Z+.015,false);grp.add(trim);const bs=mk(BG(1,.18,.03),baseM,X,.09,Z+.015,false);grp.add(bs);
    if(v<.5){const w=mk(new T.PlaneGeometry(.42,.34),winM,X,.58,Z+.02,false);grp.add(w);cand.push(new T.Vector3(X,.58,Z+.2))}
    else if(v<.72){const d=mk(new T.PlaneGeometry(.36,.55),doorM,X,.47,Z+.02,false);grp.add(d)}
    if(hash(x+9,y*5)>.6){const l=lanternObj(X+.36,.62,Z+.12,.9);grp.add(l);lant.push(l);cand.push(new T.Vector3(X+.36,.62,Z+.35))}
    if(!isB(x-1,y)){grp.add(mk(BG(.04,WH,.04),redM,x+.02,WH/2,Z-.02,false))}if(!isB(x+1,y)){grp.add(mk(BG(.04,WH,.04),redM,x+.98,WH/2,Z-.02,false))}});
  /* light pool */
  for(let i=0;i<5;i++){const l=new T.PointLight(0xff8a40,6,6,1.6);l.castShadow=false;scene.add(l);lights.push(l)}
  /* pellets */
  const noteM=stdM(0xffffff,{map:TX.coin,emissive:0xffb830,emissiveIntensity:.55,roughness:.35,metalness:.7});
  const cg=new T.CylinderGeometry(.115,.115,.025,20);cg.rotateZ(Math.PI/2);
  const pelIdx={};let n=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ch(x,y)===".")pelIdx[x+","+y]=n++;
  const notes=new T.InstancedMesh(cg,noteM,Math.max(1,n));notes.castShadow=true;grp.add(notes);
  const flames=[];const flameM=new T.MeshBasicMaterial({color:0xff7a1c,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false});const flameM2=new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false});
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ch(x,y)==="o"){const g=new T.Group();g.position.set(x+.5,.0,y+.5);g.add(mk(new T.CylinderGeometry(.15,.19,.1,10),stdM(0x3a2a24,{roughness:.7}),0,.05,0));
    const c1=new T.Mesh(new T.ConeGeometry(.17,.55,10),flameM);c1.position.y=.42;const c2=new T.Mesh(new T.ConeGeometry(.09,.36,8),flameM2);c2.position.y=.32;g.add(c1,c2);const sp=R3.sprite(0xff8a2a,1.5,.7);sp.position.y=.4;g.add(sp);g.userData={x,y,c1,c2,sp,ph:x*1.3+y};grp.add(g);flames.push(g)}
  /* doors of the boss houses */
  const doors=[];
  DOORS.forEach(d=>{const H_=HOUSE[d.k],g=new T.Group();g.position.set(d.x+.5,0,d.y+.5);
    const pil=stdM(0x9a2a22,{roughness:.6}),gold=stdM(0xd9a520,{metalness:.8,roughness:.3});
    for(const sx of[-.38,.38])g.add(mk(new T.CylinderGeometry(.06,.07,1.15,10),pil,sx,.58,0));
    g.add(mk(BG(.92,.08,.1),pil,0,1.12,0),mk(BG(.8,.05,.08),gold,0,.98,0));
    const roofC=new T.Color(H_.roof);const rm=stdM(roofC,{roughness:.5,metalness:.15,map:tex.roof(H_.roof,H_.roof)});
    const r=mk(prism(),rm,0,1.14,0);r.scale.set(1.05,1.2,1.05);r.rotation.y=Math.PI/2;g.add(r);
    const rp=new T.Mesh(new T.ConeGeometry(.045,.16,8),gold);rp.position.set(0,1.78,0);g.add(rp);
    const por=new T.Mesh(new T.PlaneGeometry(.7,1),new T.MeshBasicMaterial({color:H_.accent,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));por.position.set(0,.55,0);g.add(por);
    const sign=mk(new T.PlaneGeometry(.34,.17),new T.MeshBasicMaterial({map:numTex(d.k+1)}),0,1.28,.07,false);g.add(sign);
    const gl=R3.sprite(H_.accent,2.2,.6);gl.position.y=.6;g.add(gl);
    const seal=mk(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map:ctex(64,64,(x)=>{x.fillStyle="rgba(30,30,40,.9)";x.fillRect(0,0,64,64);x.strokeStyle="#3adf7a";x.lineWidth=9;x.beginPath();x.moveTo(14,34);x.lineTo(28,48);x.lineTo(52,16);x.stroke()}),transparent:true}),0,.55,.04,false);seal.visible=false;g.add(seal);
    g.userData={por,gl,seal,pil,roofM:rm};grp.add(g);doors.push(g)});
  const warpMark=new T.Group(),warpRing=new T.Mesh(new T.RingGeometry(.28,.4,28),new T.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));warpRing.rotation.x=-Math.PI/2;warpMark.add(warpRing);
  const warpSp=R3.sprite(0xff4a2a,2.2,.4);warpSp.position.y=.3;warpMark.add(warpSp);warpMark.visible=false;grp.add(warpMark);
  /* traps */
  const trapObjs=new Map();
  function trapObj(k){const g=new T.Group();
    if(k==="rosary"){const bm=stdM(0x7a3a14,{roughness:.4});for(let i=0;i<12;i++){const a=i/12*6.283;g.add(mk(new T.SphereGeometry(.05,10,8),bm,Math.cos(a)*.27,.07,Math.sin(a)*.27))}g.add(mk(new T.CylinderGeometry(.03,.04,.16,8),stdM(0xd83a3a),.0,.07,.27+.06));A(g,mk(new T.TorusGeometry(.27,.012,6,24),stdM(0xd9a520,{metalness:.8}),0,.07,0)).rotation.x=Math.PI/2}
    else if(k==="water"){const bl=new T.Mesh(new T.CapsuleGeometry(.09,.14,6,14),new T.MeshStandardMaterial({color:0x66ddff,emissive:0x2288cc,emissiveIntensity:.7,roughness:.1,transparent:true,opacity:.92}));bl.position.y=.17;bl.castShadow=true;g.add(bl);g.add(mk(new T.CylinderGeometry(.03,.04,.08,8),stdM(0xe8e8f0),0,.34,0),mk(new T.CylinderGeometry(.034,.034,.04,8),stdM(0xd83a3a),0,.4,0))}
    else{const rim=mk(new T.CylinderGeometry(.27,.27,.04,8),stdM(0xd9a520,{metalness:.8,roughness:.25}),0,.12,0);const gl=new T.Mesh(new T.CylinderGeometry(.19,.19,.05,8),new T.MeshStandardMaterial({color:0xbff4ff,emissive:0x6adcff,emissiveIntensity:.8,metalness:.9,roughness:.05}));gl.position.y=.12;g.add(rim,gl);for(let i=0;i<4;i++){const t=mk(BG(.05,.05,.1),stdM(0xc8381e),Math.cos(i*Math.PI/2)*.3,.12,Math.sin(i*Math.PI/2)*.3);g.add(t)}}
    const ring=new T.Mesh(new T.RingGeometry(.34,.4,28),new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);g.userData.ring=ring;
    const pips=new T.Group();pips.position.y=.62;g.add(pips);g.userData.pips=pips;g.userData.n=-1;
    g.add(R3.sprite(0xffd84a,1.6,.45));return g}
  /* valid-tile markers while placing a trap */
  const markM=new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const marks=new T.InstancedMesh(new T.RingGeometry(.3,.4,4),markM,W*H);marks.rotation.x=-Math.PI/2;marks.position.y=.04;marks.count=0;marks.frustumCulled=false;grp.add(marks);
  /* actors */
  const heroH=new T.Group();heroH.add(hero.root);heroH.scale.setScalar(.95);scene.add(heroH);
  const zH=zr.map((r,i)=>{const h=new T.Group(),inner=new T.Group();inner.add(r.root);h.add(inner);h.scale.setScalar(.95);scene.add(h);
    const aura=R3.sprite(ZV[i].vein,2.2,.5);aura.position.y=1.1;inner.add(aura);
    const eyes=new T.Group();const e1=R3.sprite(0xffe14a,.5,1),e2=R3.sprite(0xffe14a,.5,1);e1.position.set(.12,1.65,.1);e2.position.set(.12,1.65,-.1);eyes.add(e1,e2);eyes.visible=false;inner.add(eyes);
    const q=new T.Sprite(new T.SpriteMaterial({map:ctex(64,64,x=>{x.fillStyle="#fff";x.font="bold 56px Georgia";x.textAlign="center";x.textBaseline="middle";x.shadowColor="#000";x.shadowBlur=6;x.fillText("?",32,34)}),transparent:true,depthTest:false}));q.scale.set(.5,.5,1);q.position.y=2.9;q.visible=false;inner.add(q);
    const stars=new T.Group();for(let s=0;s<3;s++){const st=R3.sprite(0xffe066,.28,1);stars.add(st)}stars.position.y=2.6;stars.visible=false;inner.add(stars);
    const ring=new T.Mesh(new T.RingGeometry(.6,.72,28),new T.MeshBasicMaterial({color:0xffe278,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.05;h.add(ring);
    return{h,inner,aura,eyes,q,stars,ring}});
  const gms=[];const gmClock=new T.Clock();
  if(window.MHLoad){new MHLoad.GLTFLoader().load("Soldier.glb",gl=>{try{zH.forEach((o,i)=>{const m=MHLoad.SkeletonUtils.clone(gl.scene);const w=new T.Group();w.add(m);w.rotation.y=Math.PI/2;w.scale.setScalar(1.05);
      m.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;n.material=n.material.clone();n.material.userData.c0=n.material.color.clone();n.material.userData.vein=true}});
      const mx=new T.AnimationMixer(m),acts={};gl.animations.forEach(a=>{if(a.name!=="TPose")acts[a.name]=mx.clipAction(a)});acts.Walk.play();
      o.inner.add(w);zr[i].root.visible=false;o.gm={w,mx,acts,cur:"Walk",mats:[]};m.traverse(n=>{if(n.isMesh)o.gm.mats.push(n.material)});gms.push(o.gm)})}catch(e){console.warn("soldier fail",e)}},undefined,e=>console.warn("model load fail",e))}
  const heroGlow=R3.sprite(0xffd84a,2.4,.28);heroGlow.position.y=1.0;heroH.add(heroGlow);
  const breathBar=new T.Mesh(new T.RingGeometry(.35,.42,32,1,0,6.283),new T.MeshBasicMaterial({color:0x8ad8ff,transparent:true,opacity:.9,side:T.DoubleSide,depthTest:false}));breathBar.position.y=1.9;breathBar.visible=false;heroH.add(breathBar);
  const parts=new R3.Particles(900,.16);scene.add(parts.pts);V3.mazeParts=parts;
  const popups=[];
  let camT=new T.Vector3(9.5,0,10.5),camInit=false,sh=0;
  const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0);
  function setCam(w,h,tx,ty,tz,dist,elev,yaw){cam.aspect=w/h;const vis=Math.max(6.8,6.2/(w/h));const d=vis/(2*Math.tan(cam.fov*Math.PI/360))*(dist||1);cam.updateProjectionMatrix();
    cam.position.set(tx+Math.sin(yaw||0)*d*Math.cos(elev),ty+d*Math.sin(elev),tz+Math.cos(yaw||0)*d*Math.cos(elev));cam.lookAt(tx,ty+.3,tz)}
  return{scene,cam,hero,zr,parts,
   burst(x,y,cols){for(let i=0;i<34;i++){const a=Math.random()*6.283,v=1.5+Math.random()*3.2;parts.add(x+.5,.5,y+.5,Math.cos(a)*v,2+Math.random()*3,Math.sin(a)*v,.7+Math.random()*.5,cols[Math.floor(Math.random()*cols.length)],8)}},
   pick(cx,cy){const r=R3.renderer.domElement.getBoundingClientRect();const v=new T.Vector2((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height*2-1));ray.setFromCamera(v,cam);const p=new T.Vector3();if(!ray.ray.intersectPlane(pl,p))return null;return{x:Math.floor(p.x),y:Math.floor(p.z)}},
   update(dt,time,w,h){
    const px=P.x+.5,pz=P.y+.5;
    if(state==="title"||state==="gameover"){const a=time*.12;camT.set(W/2,0,H/2);setCam(w,h,W/2,0,H/2,3.6,.7,a)}
    else{const tx=clamp(px,6.5,W-6.5),tz=clamp(pz,6.5,H-6.5);if(!camInit){camT.set(tx,0,tz);camInit=true}camT.x+=(tx-camT.x)*Math.min(1,dt*5);camT.z+=(tz-camT.z)*Math.min(1,dt*5);
      let dist=1.5,el=.98;if(state==="dying"){dist=1.5-Math.min(1,stateT/1.4)*.4}if(state==="ready"&&stateT<1){dist=1.65-stateT*.15}
      if(sh>0){sh-=dt}setCam(w,h,camT.x,0,camT.z,dist,el,0)}
    heroLight.position.set(px,1.7,pz+.2);heroLight.intensity=(state==="dying"?Math.max(0,8*(1-stateT/1.4)):8)*(.92+.08*Math.sin(time*9));
    moon.position.set(px-6,14,pz-8);moon.target.position.set(px,0,pz);
    /* nearest lanterns light up */
    const sorted=cand.map(c=>[(c.x-px)*(c.x-px)+(c.z-pz)*(c.z-pz),c]).sort((a,b)=>a[0]-b[0]);lights.forEach((l,i)=>{if(sorted[i]){l.position.copy(sorted[i][1]);l.intensity=5.5*(.85+.15*Math.sin(time*5+i*2.1)+.05*Math.sin(time*13+i))}});
    V3.flicker(lant,time);
    /* notes */
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=pelIdx[x+","+y];if(i===undefined)continue;const on=pel&&pel[y][x]===1;if(on){dm.position.set(x+.5,.34+Math.sin(time*3+x+y)*.03,y+.5);dm.rotation.set(0,time*2.2+x*.7,0);dm.scale.setScalar(1)}else{dm.position.set(0,-9,0);dm.scale.setScalar(.0001)}dm.updateMatrix();notes.setMatrixAt(i,dm.matrix)}
    notes.instanceMatrix.needsUpdate=true;
    flames.forEach(fl=>{const on=pel&&pel[fl.userData.y][fl.userData.x]===2;fl.visible=on;if(on){const t=time*14+fl.userData.ph;fl.userData.c1.scale.set(1+.1*Math.sin(t),1+.2*Math.sin(t*1.3),1+.1*Math.sin(t));fl.userData.c2.scale.set(1,1+.25*Math.sin(t*1.7),1);fl.userData.sp.material.opacity=.55+.2*Math.sin(t)}});
    doors.forEach(g=>{g.visible=false});
    if(WARP.cell){const dd=Math.abs(WARP.cell.x-P.cx)+Math.abs(WARP.cell.y-P.cy),show=pelLeft===0||WARP.clock>WARP.need+25||dd<4;warpMark.visible=show;if(show){warpMark.position.set(WARP.cell.x+.5,.05,WARP.cell.y+.5);const k=.5+.5*Math.sin(time*3);warpRing.material.opacity=.25+.35*k;warpRing.scale.setScalar(.9+.25*k);warpSp.material.opacity=.3+.3*k}}else warpMark.visible=false;
    /* traps */
    const seen=new Set();traps.forEach(q=>{seen.add(q);let o=trapObjs.get(q);if(!o){o=trapObj(q.k);o.position.set(q.x+.5,0,q.y+.5);scene.add(o);trapObjs.set(q,o)}o.rotation.y=time*.8;const p=o.userData.pips;if(o.userData.n!==q.uses){o.userData.n=q.uses;while(p.children.length)p.remove(p.children[0]);for(let i=0;i<q.uses;i++){const b=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:0xffe9a0}));b.position.x=(i-(q.uses-1)/2)*.14;p.add(b)}}o.userData.ring.material.opacity=.45+.2*Math.sin(time*5)});
    for(const [q,o] of trapObjs)if(!seen.has(q)){scene.remove(o);trapObjs.delete(q)}
    /* placement markers */
    if(sel&&(state==="play"||state==="ready")){let n=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(validTile(x,y)){dm.position.set(x+.5,-(y+.5),0);dm.rotation.set(0,0,Math.PI/4);dm.scale.setScalar(1);dm.updateMatrix();marks.setMatrixAt(n++,dm.matrix)}marks.count=n;marks.instanceMatrix.needsUpdate=true;markM.opacity=.25+.15*Math.sin(time*6)}else marks.count=0;
    /* hero */
    {const moving=P.moving&&state==="play",sit=breathT>0||(cut&&cut.k==="breath"&&cut.t>.6);heroH.position.set(px,0,pz);const dir=P.dir||LEFT;const ang=Math.atan2(-dir.y,dir.x);heroH.rotation.y=ang;
     let pose="walk";let wk=time*13;if(!moving){pose="idle";wk=0}
     if(sit){R3.heroApply(hero,"crouch",0,0,time);hero.body.position.y=0}else{R3.heroApply(hero,pose,0,wk,time)}
     hero.root.position.y=moving?Math.abs(Math.sin(time*13))*.025:0;
     if(state==="dying"){const k=Math.min(1,stateT/1.4);heroH.rotation.y=ang+k*Math.PI*6;heroH.scale.setScalar(.95*(1-k*.85));heroGlow.visible=false}else{heroH.scale.setScalar(.95);heroGlow.visible=frT>0}
     heroGlow.material.opacity=frT>0?.55:.28;heroGlow.material.color.set(frT>0?0xff9a3a:0xffd84a);
     heroH.visible=state!=="title";
     breathBar.visible=breathT>0;if(breathT>0){const k=breathT/BREATH_T;breathBar.geometry.dispose();breathBar.geometry=new T.RingGeometry(.35,.42,32,1,Math.PI/2,6.283*k);breathBar.rotation.set(0,0,0);breathBar.quaternion.copy(cam.quaternion)}}
    /* zombies */
    J.forEach((j,i)=>{const o=zH[i],r=zr[i];const X=j.x+.5,Z=j.y+.5;const eaten=j.mode==="eaten";o.h.visible=state!=="title"&&!(state==="dying"&&stateT>.7);
      o.h.position.set(X,0,Z);r.root.visible=!eaten&&!o.gm;if(o.gm){o.gm.w.visible=!eaten;const want=(j.mode==='house'||!j.moving)?'Idle':(j.mode==='chase'||j.fr?'Run':'Walk');if(want!==o.gm.cur&&o.gm.acts[want]){o.gm.acts[want].reset().play();o.gm.acts[o.gm.cur].crossFadeTo(o.gm.acts[want],.25,false);o.gm.cur=want}o.gm.mx.update(dt);const tc=j.fr?0x4a64ff:ZV[i].vein;o.gm.mats.forEach(q=>{q.color.copy(q.userData.c0).multiply(new T.Color(j.fr?0x6a80ff:0x9bc08a));q.emissive&&q.emissive.set(j.fr?0x0a1a60:0x140c04)})}o.aura.visible=!eaten;o.eyes.visible=eaten;
      let arc=0;if(o.gm){}else if(j.mode==="house")arc=Math.abs(Math.sin(j.bob))*.12;else if(j.moving)arc=Math.sin(Math.PI*Math.min(1,j.p))*(j.fr?.22:.42);
      if(eaten){o.eyes.position.y=.15+Math.abs(Math.sin(time*10+j.id))*.15}
      const d=j.dir||LEFT;o.inner.rotation.y=Math.atan2(-d.y,d.x);
      const fr=j.fr,flash=fr&&frT<2&&Math.floor(time*8)%2===0;
      R3.zomApply(r,fr?"hurt":"idle",0,time,{notal:!fr,hot:!fr&&j.mode!=="house",vein:ZV[i].vein,open:fr});
      r.root.position.y=arc;r.body.position.y=0;
      if(!fr&&!j.moving&&j.mode!=="house"){r.root.scale.y=.96}else r.root.scale.y=1;
      r.tint(0x4a64ff,fr?.55:0);if(flash)r.flash(.9);else if(!fr)r.flash(0);
      o.aura.material.color.set(ZV[i].vein);
      o.q.visible=breathT>0&&!eaten&&j.mode!=="house";o.q.position.y=2.9+Math.sin(time*6+j.id)*.08;
      o.stars.visible=j.stun>0;if(j.stun>0)o.stars.children.forEach((st,s)=>{const a=time*6+s*2.1;st.position.set(Math.cos(a)*.35,0,Math.sin(a)*.35)});
      o.ring.material.opacity=j.rev>0?(j.rev)*.9:0;o.ring.scale.setScalar(1+(1-Math.max(0,j.rev))*2.2);
      r.root.traverse(m=>{});
    });
    parts.update(dt);
    popups.length=0;
   },
   screenOf(x,y,z){const v=new T.Vector3(x,y,z).project(cam);return{x:(v.x*.5+.5)*R3.W,y:(-v.y*.5+.5)*R3.H}}}
})();

/* ======================================================================
   STREET at night (intro + ending): houses, lanterns, moon, rain, procession
   ====================================================================== */
V3.street=(function(){
  const scene=mkScene(0x080c24,.028,[0x5a6ab0,0x181226,.8]);
  const moon=sunLight(0xaab8ff,1.0,-6,12,8,14,1024);scene.add(moon,moon.target);
  const cam=new T.PerspectiveCamera(40,1,.1,200);
  const g=new T.Group();scene.add(g);
  const gr=mk(new T.PlaneGeometry(240,40),stdM(0xffffff,{map:tex.slab("#242842","#2c3150",8),roughness:.85}),0,0,0);gr.rotation.x=-Math.PI/2;gr.material.map.repeat.set(60,10);gr.castShadow=false;g.add(gr);
  const lant=[];const roofM=stdM(0xffffff,{map:tex.roof("#202c44","#2a3a5a"),roughness:.55});
  function house(x,z,w,d,h,side){const gg=new T.Group();gg.position.set(x,0,z);const wm=stdM(0xffffff,{map:tex.brick("#6c5a64"),roughness:.9});gg.add(mk(BG(w,h,d),wm,0,h/2,0));
    const rf=new T.Shape();rf.moveTo(-w/2-.4,0);rf.quadraticCurveTo(-w/4,.4,0,1.5);rf.quadraticCurveTo(w/4,.4,w/2+.4,0);rf.lineTo(-w/2-.4,0);const eg=new T.ExtrudeGeometry(rf,{depth:d+.8,bevelEnabled:false});eg.translate(0,0,-(d+.8)/2);const rm=mk(eg,roofM,0,h,0);gg.add(rm);
    const fz=side>0?d/2+.01:-d/2-.01;const wn=new T.MeshStandardMaterial({map:tex.window,emissive:0xffa24a,emissiveMap:tex.window,emissiveIntensity:hash(x,z)>.4?1.1:.05});
    for(let i=0;i<2;i++)A(gg,mk(new T.PlaneGeometry(.7,.8),wn,-w/4+i*w/2,h*.6,fz*1,false)).rotation.y=side>0?0:Math.PI;
    A(gg,mk(new T.PlaneGeometry(.9,1.5),stdM(0xffffff,{map:tex.door}),0,.75,fz,false)).rotation.y=side>0?0:Math.PI;
    const l=lanternObj(w/2-.2,h*.45,fz+side*.25,1.2);gg.add(l);lant.push(l);g.add(gg)}
  for(let i=-12;i<=12;i++){house(i*4.4+hash(i,3)*.6,-5.4,3.8,3.2,2.6+hash(i,5)*.8,1);house(i*4.6+hash(i,4)*.6,6.2,4,3.2,2.8+hash(i,7)*.8,-1)}
  /* far moon */
  const mn=mk(new T.SphereGeometry(2.6,24,18),new T.MeshBasicMaterial({color:0xfaf4d0}),-14,16,-40,false);scene.add(mn);const mg=R3.sprite(0xfff2c0,16,.5);mg.position.copy(mn.position);scene.add(mg);
  const stars=new T.BufferGeometry(),sp=[];for(let i=0;i<260;i++)sp.push((Math.random()-.5)*160,10+Math.random()*30,-30-Math.random()*40);stars.setAttribute("position",new T.Float32BufferAttribute(sp,3));scene.add(new T.Points(stars,new T.PointsMaterial({color:0xffffff,size:.25,sizeAttenuation:true,fog:false})));
  /* rain */
  const NR=900,rg=new T.BufferGeometry(),rp=new Float32Array(NR*6),rs=[];for(let i=0;i<NR;i++)rs.push([Math.random(),Math.random(),Math.random()]);rg.setAttribute("position",new T.BufferAttribute(rp,3));
  const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xbcd0ff,transparent:true,opacity:.45,fog:false}));rain.frustumCulled=false;scene.add(rain);
  const amb=new T.AmbientLight(0xffffff,0);scene.add(amb);
  const master=R3.master(),zr=[0,1,2,3].map(i=>R3.zombie(ZV[i])),hero=R3.hero();
  const mH=new T.Group();mH.add(master.root);scene.add(mH);
  const zH=zr.map(r=>{const h=new T.Group();h.add(r.root);scene.add(h);return h});
  const hH=new T.Group();hH.add(hero.root);scene.add(hH);
  return{scene,cam,master,zr,hero,mH,zH,hH,amb,moon,lant,
   rainTick(time,x,amt,w){const n=Math.floor(NR*amt);for(let i=0;i<NR;i++){const s=rs[i];const X=x+(s[0]-.5)*40,Y=((s[1]*14-time*(16+s[2]*5))%14+14)%14-.5,Z=(s[2]-.5)*16+.5;const k=i<n?1:0;rp[i*6]=X;rp[i*6+1]=Y;rp[i*6+2]=Z;rp[i*6+3]=X-.25*k;rp[i*6+4]=Y-.7*k;rp[i*6+5]=Z;if(!k){rp[i*6+3]=X;rp[i*6+4]=Y}}rg.attributes.position.needsUpdate=true;rain.visible=amt>0},
   flickerAll(time){V3.flicker(lant,time)}}
})();

/* ======================================================================
   FACE: dark void + one big jiangshi head (chapter cards, intro close-ups)
   ====================================================================== */
V3.face=(function(){
  const scene=new T.Scene();scene.background=new T.Color(0x04050c);scene.fog=new T.FogExp2(0x1a0610,.06);
  scene.add(new T.HemisphereLight(0x6a78c0,0x200810,.5));
  const key=new T.DirectionalLight(0xc8d4ff,1.6);key.position.set(2.5,2.5,3);scene.add(key);const rim=new T.PointLight(0xff2a2a,3,8,1.6);rim.position.set(-1.6,1.6,1.4);scene.add(rim);
  const cam=new T.PerspectiveCamera(36,1,.05,50);
  const zr=[0,1,2,3].map(i=>R3.zombie(ZV[i]));const holders=zr.map(r=>{const h=new T.Group();h.add(r.root);h.visible=false;scene.add(h);return h});
  const glow=R3.sprite(0xff2a2a,5,.35);glow.position.set(.3,1.7,-.8);scene.add(glow);
  return{scene,cam,zr,holders,show(i){holders.forEach((h,k)=>h.visible=k===i)}}
})();
})();
