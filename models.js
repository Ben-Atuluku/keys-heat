// Reusable models. GLB override: set ASSETS.<name> = gltf.scene before the matching spawn/flush. Face +Z.
const ASSETS={},boats=[],kinds={},carGeo={};
const PAL={white:0xf4ead2,dark:0x22202c,glass:0x2e6673,wood:0x8a5a38,plank:0xb07d50,red:0xc94a3f,teal:0x2fb5a8,blue:0x2f4f8e,yellow:0xf2c84b,orange:0xff6a2c,leaf:0x4fae46,leaf2:0x72c654,leaf3:0x37884a,grass:0x6fbf4a,sand:0xe8d29a,grey:0xa9a4a0};
let vm;const vmat=()=>vm||(vm=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad}));
function geoOf(build){const s=P.length;build();const g=new T.BufferGeometry();for(const[n,a]of[['position',P],['normal',N],['color',C]])g.setAttribute(n,new T.Float32BufferAttribute(a.splice(s),3));return g}
function vmesh(g){const m=new T.Mesh(g,vmat());m.castShadow=m.receiveShadow=true;scene.add(m);return m}
// repeated props are instanced, split into square tiles so the camera can skip far ones
function place(name,build,x,z,ry=0){(kinds[name]||(kinds[name]={build,at:[]})).at.push([x,z,ry])}
function flush(){const o=new T.Object3D(),TILE=64;
 for(const n in kinds){const{build,at}=kinds[n];if(ASSETS[n]){at.forEach(([x,z,ry])=>{const g=ASSETS[n].clone();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g)});continue}
  const base=geoOf(build),tiles={},ref=[];
  at.forEach(([x,z,ry],i)=>{const tx=Math.floor((x+256)/TILE),tz=Math.floor((z+192)/TILE),k=tx+'_'+tz;(tiles[k]||(tiles[k]={tx,tz,list:[]})).list.push([i,x,z,ry])});
  for(const k in tiles){const list=tiles[k].list,g=base.clone();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
   for(const[,x,z]of list){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
   g.boundingSphere=new T.Sphere(new T.Vector3((x0+x1)/2,6,(z0+z1)/2),Math.hypot((x1-x0)/2,(z1-z0)/2)+11);
   const im=new T.InstancedMesh(g,vmat(),list.length);
   list.forEach(([i,x,z,ry],j)=>{o.position.set(x,0,z);o.rotation.y=ry;o.updateMatrix();im.setMatrixAt(j,o.matrix);ref[i]=[im,j]});
   im.castShadow=im.receiveShadow=true;im.frustumCulled=true;scene.add(im);(kinds[n].ims||(kinds[n].ims=[])).push(im)}
  kinds[n].ref=ref;base.dispose()}}
function extrude(pts,depth,bevel){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));return new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})}
// side profile [z,y] extruded across the car width
function profile(pts,w,c){const g=extrude(pts,w-.4,.2);g.translate(0,0,-(w-.4)/2);g.rotateY(-Math.PI/2);add(g,0,0,0,1,1,1,c);g.dispose()}
let wheel;
const sedanBody=[[-2.5,.7],[2.5,.7],[2.55,1.1],[1.4,1.4],[-2.45,1.4]];
const muscleBody=[[-2.55,.62],[2.65,.62],[2.7,.95],[1.9,1.06],[-2.5,1.12]];
const vanBody=[[-2.55,.7],[2.55,.7],[2.7,1.1],[2.62,1.55],[2.25,2.32],[-2.55,2.32]];
const truckBody=[[.95,.7],[2.55,.7],[2.72,1.15],[2.62,2.3],[1.75,2.55],[.95,2.55]];
const CARS={sedan:[sedanBody,[[-1.6,1.5],[1.2,1.5],[.45,2.2],[-1,2.2]]],police:[sedanBody,[[-1.6,1.5],[1.2,1.5],[.45,2.2],[-1,2.2]]],
sport:[[[-2.5,.65],[2.6,.65],[2.6,.85],[1.2,1.15],[-2.45,1.3]],[[-1.6,1.35],[1.1,1.3],[0,1.85],[-.7,1.85]]],
muscle:[muscleBody,[[-1.75,1.12],[.75,1.12],[.15,1.72],[-1.1,1.72]]],
pickup:[sedanBody,[[-.4,1.5],[1.3,1.5],[.8,2.4],[-.4,2.4]]],suv:[sedanBody,[[-2.4,1.5],[1.2,1.5],[.6,2.45],[-2.3,2.45]]],
van:[vanBody,[[-2.25,1.5],[2.28,1.5],[2.05,2.02],[-2.25,2.02]]],
truck:[truckBody,[[1.02,1.6],[2.52,1.6],[2.4,2.15],[1.02,2.15]]]};
// extra parts per variant, added inside the car geometry builder
let tankG;const tankGeo=()=>tankG||(tankG=new T.CylinderGeometry(1,1,1,14).toNonIndexed().rotateX(Math.PI/2));
const truckWheels=[[-1.2,2.0],[1.2,2.0],[-1.2,-1.3],[1.2,-1.3],[-1.2,-2.6],[1.2,-2.6]];
const muscleExtra=col=>{box(0,1.16,1.5,1.0,.17,.9,0x2a2530);for(const x of[-.32,.32]){box(x,1.1,1.5,.24,.04,2.1,PAL.white);box(x,1.13,-2.1,.24,.04,.8,PAL.white)}
 box(0,1.24,-2.42,2.2,.1,.5,col);for(const x of[-.85,.85])box(x,1.15,-2.4,.12,.16,.3,col);for(const x of[-.55,.55])box(x,.52,-2.56,.2,.14,.25,PAL.grey)};
const vanExtra=col=>{box(0,1.95,2.47,1.95,.8,.1,PAL.glass);for(const x of[-.95,.95])box(x,2.38,-.4,.08,.08,3.4,PAL.dark);
 for(const z of[-1.7,-.5,.7,1.7])box(0,2.43,z,1.95,.08,.08,PAL.dark);for(const x of[-1.27,1.27]){box(x,1.28,1.3,.05,.1,.35,0x2a2530);box(x,1.28,-.9,.05,.1,.35,0x2a2530)}};
const truckCab=col=>{box(0,.62,-1.35,1.3,.28,4.5,PAL.dark);box(0,1.95,2.56,1.9,.95,.12,PAL.glass);
 for(const x of[-1.36,1.36])box(x,1.25,2.42,.07,.3,.3,PAL.dark);for(const x of[-1.34,1.34])box(x,.9,.3,.06,.14,.3,0x2a2530)};
const truckExtra=col=>{truckCab(col);box(0,2.15,-1.45,2.5,2.2,4.3,0xf4f1ea);box(0,1.55,-1.45,2.54,.5,4.34,col);
 box(0,1.09,-1.45,2.54,.14,4.34,PAL.dark);box(0,3.27,-1.45,2.54,.07,4.34,PAL.grey);
 box(0,2.15,-3.61,.07,2.0,.05,PAL.grey);box(0,2.15,-3.61,2.2,.06,.05,PAL.grey);for(const x of[-.85,.85])box(x,1.2,-3.62,.08,.5,.05,PAL.grey);
 for(const x of[-1.15,1.15])box(x,.45,-2.72,.55,.55,.08,PAL.dark)};
const tankerExtra=col=>{truckCab(col);const tg=tankGeo();add(tg,0,2.22,-1.62,1.08,3.86,1.08,0xe9e4d6);
 add(tg,0,2.22,-.72,1.11,.23,1.11,PAL.red);add(tg,0,2.22,-2.52,1.11,.23,1.11,PAL.red);add(tg,0,2.22,-1.62,1.12,.12,1.12,PAL.dark);
 box(0,3.38,-1.62,.72,.08,3.2,PAL.dark);for(const x of[-.68,.68])for(const z of[-3.0,-1.62,-.24])box(x,3.38,z,.06,.5,.06,PAL.grey);
 box(0,3.66,-1.62,.06,.06,3.3,PAL.grey);for(const x of[-.5,.5])box(x,2.5,-3.6,.06,1.9,.06,PAL.dark);for(let i=0;i<5;i++)box(0,1.7+i*.42,-3.6,.9,.06,.06,PAL.dark);
 for(const x of[-1.15,1.15])box(x,.45,-2.72,.55,.55,.08,PAL.dark)};
// Vehicle variants live here: body = [lower profile, cabin profile], speed = top speed (m/s), paint = random traffic colours, traffic = spawns on roads, siren = police lights.
// Optional: extra(col) adds parts, wheels = wheel positions, wr = wheel radius, noRoof, tz/ty = tail lights, bz/by = rear bumper.
// To add a variant, add a CARS profile and a VEHICLES entry (or point it at an existing body).
const VEHICLES={
sedan:{body:CARS.sedan,speed:31,paint:[0xd94a4a,0xf2c84b,0x2f7fd1,0xf4f1ea,0x8a3fbf,0x3fae8c],traffic:true},
sport:{body:CARS.sport,speed:37,paint:[0xd94a4a,0xf2c84b,0x2f7fd1,0x2a2d38,0xff6a2c],traffic:true},
muscle:{body:CARS.muscle,speed:35,paint:[0xc9403f,0x22202c,0xf2c84b,0x2f5fb8,0xff6a2c,0xf4f1ea],traffic:true,extra:muscleExtra},
pickup:{body:CARS.pickup,speed:29,paint:[0x3fae8c,0xd94a4a,0xf4f1ea,0x8a5a38,0x5d6072],traffic:true},
suv:{body:CARS.suv,speed:30,paint:[0x2f4f8e,0x33363f,0xf4f1ea,0x8f2f3a,0x6b7a4a],traffic:true},
van:{body:CARS.van,speed:27,paint:[0xf4f1ea,0xc9ccd4,0x2f7fb5,0xf2c84b,0xc9403f,0x4a8f6a],traffic:true,extra:vanExtra},
truck:{body:CARS.truck,speed:24,paint:[0xd94a4a,0x2f7fd1,0xf2c84b,0xf4f1ea,0x4a8f6a],traffic:true,extra:truckExtra,noRoof:true,wheels:truckWheels,wr:.72,tz:-3.65,bz:-3.74,by:.75,hy:1.05},
tanker:{body:CARS.truck,speed:23,paint:[0xc9403f,0x2f7fd1,0xf2c84b,0x4a8f6a,0x8a3fbf],traffic:true,extra:tankerExtra,noRoof:true,wheels:truckWheels,wr:.72,tz:-3.64,bz:-3.74,by:.75,hy:1.05},
police:{body:CARS.police,speed:36,paint:[PAL.dark],siren:true}};
function makeCar(type,col){if(ASSETS[type]){const g=ASSETS[type].clone();scene.add(g);return g}
 if(!wheel){wheel=new THREE.CylinderGeometry(1,1,1,10).toNonIndexed();wheel.rotateZ(Math.PI/2)}
 const V=VEHICLES[type]||VEHICLES.sedan,cop=!!V.siren;col=cop?V.paint[0]:col;const[body,cab]=V.body,key=type+col;
 carGeo[key]=carGeo[key]||geoOf(()=>{profile(body,2.5,col);profile(cab,2.15,PAL.glass);
  if(!V.noRoof){const a=cab[2],b=cab[3];box(0,a[1]+.22,(a[0]+b[0])/2,2.3,.16,a[0]-b[0]+.3,cop?PAL.white:col)}
  const wr=V.wr||.6,hub=wr*.47;for(const[x,z]of(V.wheels||[[-1.2,-1.6],[1.2,-1.6],[-1.2,1.65],[1.2,1.65]])){add(wheel,x,wr,z,.45*(wr/.6),wr,wr,PAL.dark);add(wheel,x*1.05,wr,z,hub,hub,hub,PAL.grey)}
  const hy=V.hy||1,tz=V.tz==null?-2.7:V.tz,ty=V.ty||1.15,bz=V.bz==null?-2.68:V.bz,by=V.by==null?.72:V.by;
  for(const x of[-.75,.75]){box(x,hy,2.73,.55,.22,.1,0xfff3b0);box(x,ty,tz,.55,.22,.1,0xff3b3b)}
  box(0,.72,2.72,2.1,.22,.15,PAL.dark);box(0,by,bz,2.1,.22,.15,PAL.dark);
  if(cop)for(const x of[-1.3,1.3])box(x,1.1,-.2,.08,.55,1.8,PAL.white);
  if(type=='sport'){box(0,1.55,-2.3,2.3,.12,.5,col);for(const x of[-.35,.35])box(x,1.25,1.55,.25,.06,1.3,PAL.white)}
  if(type=='pickup')for(const x of[-1.1,1.1])box(x,1.65,-1.6,.25,.4,1.9,col);
  if(V.extra)V.extra(col)});
 const g=new T.Group(),m=new T.Mesh(carGeo[key],vmat());m.castShadow=m.receiveShadow=true;g.add(m);
 if(cop)g.bar=[mesh(g,-.5,2.6,-.3,.9,.28,.5,0xff2030),mesh(g,.5,2.6,-.3,.9,.28,.5,0x2060ff)];Object.assign(g,{vmax:V.speed,kind:type,paint:col});scene.add(g);return g}
function gable(x,y,z,w,h,d,c){const g=extrude([[-w/2,0],[w/2,0],[0,h]],d);g.translate(0,0,-d/2);add(g,x,y,z,1,1,1,c);g.dispose();box(x,y+h,z,.35,.25,d+.2,PAL.white)}
function pane(x,y,z,w,h){box(x,y,z,w+.35,h+.35,.12,PAL.white);box(x,y,z+.08,w,h,.08,PAL.glass);box(x,y,z+.14,.1,h,.04,PAL.white)}
function house(x,z,w,d,h,wall,roof){box(x,h/2,z,w,h,d,wall);gable(x,h,z,w+1.4,2.4,d+1.2,roof);const f=z+d/2;
 box(x,.35,f+1,w,.5,2,PAL.plank);box(x,h-.5,f+1,w+.4,.25,2.4,roof);for(const s of[-1,1]){box(x+s*(w/2-.2),h/2,f+1.9,.25,h-.6,.25,PAL.white);pane(x+s*w*.3,1.9,f+.05,1.4,1.2)}
 box(x,1.4,f+.08,1.4,2.3,.15,PAL.wood);box(x+w*.25,h+1.8,z-d*.2,.8,1.6,.8,PAL.red);solid(x,z,w,d)}
function palm(x,z){place('palm',()=>{let px=0;for(let i=0;i<5;i++){px=i*i*.075;box(px,i*1.33+.66,0,.64-i*.05,1.33,.64-i*.05,i%2?0x9a6b43:PAL.wood)}
 for(let a=0;a<6;a++){const A=a*1.05,c=Math.cos(A),s=Math.sin(A);box(px+c*1.2,7.1,s*1.2,2.4,.22,.95,PAL.leaf,-A);box(px+c*2.9,6.6,s*2.9,1.7,.2,.65,PAL.leaf3,-A)}ball(px,6.8,0,.55,PAL.wood)},x,z,Math.random()*6.3);solid(x,z,.8,.8)}
function canopy(a,b){return()=>{box(0,1.5,0,.8,3,.8,PAL.wood);box(.6,3,0,1.4,.35,.35,PAL.wood);box(-.5,3.3,.2,1.2,.35,.35,PAL.wood);
 for(const[x,y,z,r,c]of[[0,4.4,0,2.2,a],[1.8,4,.4,1.5,a],[-1.7,4.1,-.3,1.6,b],[.3,5.6,-.2,1.5,b]])ball(x,y,z,r,c)}}
// tree variants: live oak, poinciana, gumbo-limbo, sea grape, bald cypress, royal palm, banyan
function gumbo(){return()=>{for(let i=0;i<4;i++){const r=.8-i*.1;box(i*.2,.8+i*1.6,-i*.15,r,1.65,r,i%2?0xb0603f:0xc97a52,i*.25)}
 for(const[x,y,z,r,c]of[[.5,6.6,-.5,2.1,PAL.leaf],[2.3,6.2,-.2,1.6,PAL.leaf2],[-1.3,6.3,-.6,1.7,PAL.leaf],[.5,7.6,-.6,1.5,PAL.leaf3]])ball(x,y,z,r,c,.5)}}
function seagrape(){return()=>{for(const[s,x]of[[-1,-.55],[0,.05],[1,.6]])box(x,.95,0,.26,1.9,.26,0x8a5a38,s*.35);
 for(const[x,y,z,r,c]of[[0,2.3,0,1.55,PAL.leaf],[-1.5,1.95,.5,1.25,PAL.leaf2],[1.4,2,.2,1.3,PAL.leaf],[.3,2.9,.3,1.15,PAL.leaf3]])ball(x,y,z,r,c,.6)}}
function cypress(){return()=>{box(0,2.4,0,.5,4.8,.5,0x6e5a46);for(let i=0;i<4;i++)ball(0,3.8+i*1.35,0,2.05-i*.42,i%2?PAL.leaf3:PAL.leaf,.9);ball(0,8.9,0,.5,PAL.leaf2,.9)}}
function royal(){return()=>{for(let i=0;i<7;i++)box(0,1.2+i*1.38,0,.47-i*.02,1.4,.47-i*.02,i%2?0xa3ad94:0x94a08c);
 box(0,10.75,0,.55,1.5,.55,0x6f9a48);ball(0,10.5,0,.58,0x7a6a34);
 for(let a=0;a<7;a++){const A=a*.9,c=Math.cos(A),s=Math.sin(A);box(c*1.6,11.85,s*1.6,3.2,.2,.8,PAL.leaf3,-A);box(c*3.9,11.2,s*3.9,2.2,.18,.6,PAL.leaf,-A)}}}
function banyan(){return()=>{box(0,2.2,0,1.4,4.4,1.4,0xa08868);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(a*.95,.6,b*.95,.42,1.5,.42,0x8a7458);
 for(let i=0;i<4;i++){const A=i*1.57+.4;box(Math.cos(A)*3.1,2.2,Math.sin(A)*3.1,.13,4.3,.13,0x8a7458)}
 for(const[x,y,z,r,c]of[[0,6.4,0,2.6,PAL.leaf],[2.5,6,.4,1.9,PAL.leaf3],[-2.4,6.1,-.5,2,PAL.leaf2],[.3,7.3,-.6,1.9,PAL.leaf3]])ball(x,y,z,r,c,.55)}}
const TREE_BUILD={oak:canopy(PAL.leaf,PAL.leaf2),poinciana:canopy(PAL.orange,0xff9438),gumbo:gumbo(),seagrape:seagrape(),cypress:cypress(),royal:royal(),banyan:banyan()};
const TREE_MIX=[['oak',3.2,.9],['gumbo',1.9,.8],['seagrape',1.7,1],['cypress',1.4,.7],['poinciana',1.2,.9],['royal',1,.7],['banyan',.8,1.25]];
function tree(x,z){let r=Math.random()*TREE_MIX.reduce((a,t)=>a+t[1],0);for(const[n,w,s]of TREE_MIX)if((r-=w)<0){place(n,TREE_BUILD[n],x,z,Math.random()*6.3);solid(x,z,s,s);return}}
const bush=(x,z)=>place('bush',()=>{ball(0,.5,0,1.05,PAL.leaf3)},x,z,Math.random()*6.3);
const fence=(x,z,n,ry=0)=>{for(let i=0;i<n;i++){const fx=x+Math.cos(ry)*i*3,fz=z-Math.sin(ry)*i*3;place('fence',()=>{for(const p of[-1.4,0])box(p,.8,0,.2,1.6,.2,PAL.wood);for(const y of[.6,1.2])box(0,y,0,3,.18,.1,PAL.plank)},fx,fz,ry);solid(fx,fz,ry?.3:3,ry?3:.3)}};
const cone=(x,z)=>place('cone',()=>{box(0,.1,0,.9,.2,.9,PAL.orange);for(let i=0;i<3;i++)box(0,.35+i*.3,0,.55-i*.14,.3,.55-i*.14,i==1?PAL.white:PAL.orange)},x,z);
const dumpster=(x,z)=>{place('dumpster',()=>{box(0,.9,0,3,1.5,1.8,PAL.leaf3);box(0,1.75,0,3.2,.2,2,PAL.dark)},x,z);solid(x,z,3,1.8)};
const picnic=(x,z)=>{place('picnic',()=>{box(0,1.2,0,2.8,.2,1.4,PAL.white);for(const s of[-1,1]){box(0,.7,s*1.2,2.8,.18,.5,PAL.teal);box(s,.6,0,.2,1.2,.3,PAL.wood)}},x,z);solid(x,z,2.8,2.6)};
const stopSign=(x,z,ry)=>place('stopsign',()=>{box(0,1.5,0,.2,3,.2,PAL.grey);const g=new T.CylinderGeometry(1,1,.12,8).toNonIndexed();g.rotateX(Math.PI/2);add(g,0,3.4,0,1,1,1,PAL.white);add(g,0,3.4,.08,.82,.82,1,PAL.red);box(0,3.4,.18,1,.22,.04,PAL.white)},x,z,ry);
// breakable street props: tracked so hits can hide the instance and remove its collision
const breakables=[];
function prop(kind,build,x,z,hp,r,col){place(kind,build,x,z);const i=kinds[kind].at.length-1,rect=[x-r,x+r,z-r,z+r];solids.push(rect);breakables.push({kind,i,x,z,r,hp,col,solid:rect,alive:true})}
const crate=(x,z)=>prop('crate',()=>{box(0,.75,0,1.4,1.4,1.4,0xc98a4a);for(const a of[-.65,.65])for(const b of[-.65,.65])box(a,.75,b,.16,1.5,.16,0x8a5a38);box(0,.75,0,1.46,.16,1.46,0x8a5a38)},x,z,3,.95,0xd9a05a);
const bin=(x,z)=>prop('bin',()=>{box(0,.65,0,.9,1.3,.9,0x6f7680);box(0,1.34,0,1.04,.16,1.04,0x8d949e);box(0,1.44,0,.3,.1,.3,0x5b626c);for(const y of[.35,.95])box(0,y,0,.94,.1,.94,0x5b626c)},x,z,2,.6,0x8d949e);
const mailbox=(x,z)=>prop('mailbox',()=>{box(0,.7,0,.16,1.4,.16,PAL.wood);box(0,1.45,0,.62,.5,1,0x2f5fb8);ball(0,1.7,0,.31,0x2f5fb8,.6)},x,z,1,.6,0x2f5fb8);
const barrel=(x,z)=>prop('barrel',()=>{box(0,.62,0,.9,1.24,.9,PAL.red);for(const y of[.25,1])box(0,y,0,.96,.12,.96,0x8a2f2a);box(0,1.26,0,.7,.06,.7,0x8a2f2a)},x,z,2,.6,PAL.red);
function bays(x,z,w,d){box(x,.14,z,w,.1,d,PAL.grey);for(let i=-w/2+1;i<=w/2;i+=4)box(x+i,.2,z,.15,.03,d*.6,PAL.white)}
function landmarks(){
 // police station and radio mast
 box(14,2.5,-27,16,5,10,0xdfe6ee);box(14,4.6,-27,16.3,.8,10.3,PAL.blue);box(14,5.3,-27,16.6,.5,10.6,PAL.grey);box(11,6,-28,3,1,2,PAL.grey);
 box(14,3.1,-20.9,6,.3,2.4,PAL.blue);for(const s of[-1,1]){box(14+s*2.7,1.5,-20,.25,3,.25,PAL.white);pane(14+s*5.5,2,-21.9,2.4,1.5)}box(14,1.4,-21.9,2.2,2.6,.15,PAL.glass);sign('POLICE',14,4.3,-20.9,7,'#23408e');solid(14,-27,16,10);
 for(let i=0;i<9;i++){const r=1.8-i*.16,y=i*2+1,c=i%2?PAL.white:PAL.red;for(const a of[-1,1])for(const b of[-1,1])box(25+a*r,y,-31+b*r,.25,2,.25,c);box(25,y+1,-31,r*2,.15,.15,c);box(25,y+1,-31,.15,.15,r*2,c)}ball(25,19,-31,.5,PAL.red);solid(25,-31,4,4);
 bays(14,-17,18,8);fence(2,-35,9);dumpster(2,-28);cone(4,-18);cone(20,-12);
 // Dot's Diner
 house(14,22,15,9,4,0xf7d9c4,PAL.red);for(let i=0;i<10;i++)box(7.4+i*1.47,3.2,29.1,1.47,.2,.8,i%2?PAL.white:PAL.teal);
 box(28,4.5,29.6,.5,9,.5,PAL.dark);sign("DOT'S",28,8.2,30,7,'#2a9d94');sign('DINER',28,6.7,30,7,'#c9403f');box(28,9.6,29.6,1.2,1.2,.3,PAL.yellow);solid(28,29.6,.6,.6);
 bays(16,35,20,8);picnic(2,27);picnic(2,33);dumpster(26,18);fence(1,41,10);
 // marina shed
 box(-50,3,244,18,6,11,0x86c9c4);gable(-50,6,244,19.4,3,12,PAL.red);box(-50,2.2,249.6,6,4.4,.2,PAL.dark);for(const s of[-1,1])pane(-50+s*6,3,249.55,2.4,1.6);sign('KEY MARINA',-50,5.2,249.8,13,'#1d5c73');solid(-50,244,18,11);bays(-31,245,14,12);
}
let foam;
function coast(){const outline=(pad,amp)=>{const p=[],hw=360+pad,hd=260+pad,w=t=>amp*(1+Math.sin(t*.09)*.7+Math.sin(t*.23)*.3);
  for(let x=-hw;x<hw;x+=8)p.push([x,-hd-w(x)]);for(let z=-hd;z<hd;z+=8)p.push([hw+(Math.abs(z)<14?0:w(z)),z]);for(let x=hw;x>-hw;x-=8)p.push([x,hd+w(x+40)]);for(let z=hd;z>-hd;z-=8)p.push([-hw-w(z+70),z]);return p};
 for(const[pad,amp,top,depth,c]of[[2,3,-.02,4,PAL.sand],[-1,1.2,.1,.3,PAL.grass]]){const line=outline(pad,amp);if(pad>0){const v=[];line.forEach((p,i)=>{const q=line[(i+1)%line.length],o=r=>[r[0]*1.016,r[1]*1.022];for(const r of[p,q,o(p),q,o(q),o(p)])v.push(r[0],-1.3,r[1])});const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(v,3));foam=new T.Mesh(f,new T.MeshBasicMaterial({color:0xe8fbff,side:T.DoubleSide,transparent:true,opacity:.75}));scene.add(foam)}const g=extrude(line,depth);g.rotateX(Math.PI/2);add(g,0,top,0,1,1,1,c)}}
function boat(c){return ASSETS.boat?ASSETS.boat.clone():new T.Mesh(boatGeo[c]||(boatGeo[c]=geoOf(()=>{
 const hull=(s,h,y,col)=>{const g=extrude([[-1.5,-3.5],[1.5,-3.5],[1.6,1],[0,4],[-1.6,1]].map(p=>[p[0]*s,p[1]*s]),h);g.rotateX(Math.PI/2);add(g,0,y,0,1,1,1,col)};
 hull(.95,.7,.3,c);hull(1.05,.5,.8,PAL.white);box(0,1.3,-.8,1.9,1,2.2,PAL.white);box(0,1.6,.4,1.7,.55,.2,PAL.glass);box(0,1.9,-1,2.2,.15,2.4,c);box(0,1,-3.8,.6,1,.5,PAL.dark)})),vmat())}
const boatGeo={};
function marina(){const z0=255;for(const x of[-70,-50,-30]){for(let z=z0;z<z0+32;z+=1.6)box(x,.05,z,4,.25,1.4,PAL.plank);for(let z=z0+3;z<z0+33;z+=7)for(const s of[-2,2])box(x+s,-.5,z,.45,2.4,.45,PAL.wood);land.push([x-2,x+2,z0-1,z0+33]);
 for(const s of[-1,1]){const b=boat(pick([0x2f7fd1,PAL.red,PAL.teal]));b.position.set(x+s*5,-1,R(z0+16,z0+27));scene.add(b);boats.push(b)}}}
