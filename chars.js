// 3D low-poly humanoid characters with realistic proportions (~1.8 m). Limbs pivot at shoulders and hips.
const CHARS=[];let lookN=0;
// s skin, t shirt, p pants, o shoes, h hair, hat. Extras: tie, sleeves, beard, glasses, long, brim, dots, wide, skirt
const HERO={s:'#c98b62',t:'#f4f1ea',p:'#2f5fa8',o:'#c9403f',h:'#2a1d18',hat:'#2fb5a8'};
const LOOKS=[
{s:'#8d5a3b',t:'#2b3a6b',p:'#e8d23c',o:'#555a6e',h:'#3a2418',hat:'#d9473f',beard:1,wide:1},
{s:'#f1c29b',t:'#8fdcb0',p:'#d9bd8c',o:'#f4f1ea',h:'#e8e8e8',glasses:1,long:1},
{s:'#8d5a3b',t:'#27365f',p:'#27365f',o:'#1b1a24',h:'#2b2a33',tie:'#f4f1ea',long:1},
{s:'#e8a679',t:'#d9372f',p:'#d9bd8c',o:'#8a5a38',h:'#6b4423',hat:'#e8b84a',brim:1,dots:'#f2c84b',wide:1,sleeves:1},
{s:'#d99a70',t:'#3c3a48',p:'#6fa8dc',o:'#5b4033',h:'#b5552a',hat:'#f4f1ea',beard:1},
{s:'#c98b62',t:'#f08a6c',p:'#f4f1ea',o:'#2f7fd1',h:'#2a1d18',long:1,skirt:1},
{s:'#8d5a3b',t:'#f2862a',p:'#2f6fc0',o:'#6b4423',h:'#1d1512',hat:'#f2c230',sleeves:1}];
// primitive shapes (unit box, tapered box, cylinders, round ball)
const PG={},boxG=new THREE.BoxGeometry(1,1,1).toNonIndexed(),sphG=new THREE.IcosahedronGeometry(1,0);
function taperG(tx,tz){const k='t'+tx+'_'+tz;if(PG[k])return PG[k];const g=new THREE.BoxGeometry(1,1,1).toNonIndexed(),p=g.attributes.position;
 for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*tx);p.setZ(i,p.getZ(i)*tz)}g.computeVertexNormals();return PG[k]=g}
function cylG(rt,rb,h,seg=6){const k='c'+rt+'_'+rb+'_'+h+'_'+seg;return PG[k]||(PG[k]=new THREE.CylinderGeometry(rt,rb,h,seg).toNonIndexed())}
function buildBody(L){const W=L.wide?1.12:1;return geoOf(()=>{
 // pelvis, belt, torso, chest and shoulders
 add(boxG,0,.955,0,.32*W,.17,.2*W,L.p);
 add(boxG,0,1.048,0,.33*W,.04,.21*W,'#2a2530');
 add(taperG(1.06,1.05),0,1.165,0,.3*W,.21,.195*W,L.t);
 add(taperG(1.16,1.1),0,1.365,0,.335*W,.235,.215*W,L.t);
 add(sphG,-.165*W,1.455,0,.075*W,.07,.095*W,L.t);add(sphG,.165*W,1.455,0,.075*W,.07,.095*W,L.t);
 if(L.tie){add(boxG,0,1.452,.114*W,.05,.038,.02,L.tie);add(boxG,0,1.305,.118*W,.052,.26,.02,L.tie)}
 if(L.dots)for(const[a,b]of[[-.09,1.4],[.085,1.33],[-.035,1.245],[.105,1.255],[-.1,1.3]])add(boxG,a*W,b,.114*W,.032,.032,.014,L.dots);
 if(L.skirt)add(taperG(.8,.84),0,.86,0,.45,.34,.31,L.p);
 // neck, head, nose, ears, eyes, brows, glasses
 add(cylG(.05,.058,.12,8),0,1.53,0,1,1,1,L.s);
 add(sphG,0,1.672,0,.097,.122,.106,L.s);
 add(boxG,0,1.598,.028,.115,.06,.125,L.s);
 add(boxG,0,1.648,.106,.03,.054,.034,L.s);
 add(boxG,-.096,1.668,-.004,.022,.055,.04,L.s);add(boxG,.096,1.668,-.004,.022,.055,.04,L.s);
 add(boxG,-.042,1.69,.102,.032,.02,.014,'#221923');add(boxG,.042,1.69,.102,.032,.02,.014,'#221923');
 add(boxG,-.042,1.716,.099,.046,.013,.014,L.h);add(boxG,.042,1.716,.099,.046,.013,.014,L.h);
 if(L.glasses){add(boxG,-.042,1.693,.111,.05,.036,.012,'#20242c');add(boxG,.042,1.693,.111,.05,.036,.012,'#20242c');add(boxG,0,1.695,.113,.03,.008,.01,'#20242c')}
 // hair, long hair, beard
 add(sphG,0,1.744,-.016,.103,.086,.112,L.h);
 add(boxG,0,1.675,-.086,.19,.17,.055,L.h);
 add(boxG,-.094,1.7,-.02,.028,.1,.13,L.h);add(boxG,.094,1.7,-.02,.028,.1,.13,L.h);
 if(L.long){add(boxG,0,1.53,-.1,.2,.3,.06,L.h);add(boxG,-.1,1.545,.005,.045,.27,.09,L.h);add(boxG,.1,1.545,.005,.045,.27,.09,L.h)}
 if(L.beard){add(boxG,0,1.6,.096,.112,.062,.032,L.h);add(boxG,-.09,1.635,.025,.03,.09,.07,L.h);add(boxG,.09,1.635,.025,.03,.09,.07,L.h)}
 // cap or wide-brim sun hat
 if(L.hat){if(L.brim){add(cylG(.112,.118,.085,10),0,1.8,0,1,1,1,L.hat);add(cylG(.115,.115,.028,14),0,1.762,0,2,1,2,L.hat);add(cylG(.118,.119,.022,14),0,1.772,0,1.01,1,1.01,'#b5362f')}
  else{add(cylG(.099,.108,.1,10),0,1.815,-.005,1,1,1,L.hat);add(boxG,0,1.765,.115,.175,.022,.15,L.hat);add(sphG,0,1.87,-.005,.018,.012,.018,L.hat)}}
})}
function buildArm(L){const long=L.sleeves||L.tie;return geoOf(()=>{
 add(sphG,0,0,0,.075,.072,.078,L.t);                  // shoulder cap
 add(cylG(.068,.06,.27,8),0,-.15,0,1,1,1,L.t);        // sleeve
 add(sphG,0,-.3,0,.06,.055,.06,L.s);                  // elbow
 add(cylG(.056,.045,.29,8),0,-.45,0,1,1,1,long?L.t:L.s);
 add(sphG,0,-.63,.012,.052,.06,.048,L.s);             // hand
})}
function buildLeg(L){return geoOf(()=>{
 add(cylG(.088,.072,.43,8),0,-.215,0,1,1,1,L.p);      // thigh
 add(sphG,0,-.44,0,.078,.072,.078,L.p);                // knee
 add(cylG(.068,.05,.42,8),0,-.66,0,1,1,1,L.p);        // shin
 add(boxG,0,-.885,.045,.13,.095,.29,L.o);              // shoe
 add(boxG,0,-.922,.045,.14,.03,.30,'#1b1a22');         // sole
})}
const GEO={};
function geos(li,L){return GEO[li]||(GEO[li]={body:buildBody(L),arm:buildArm(L),leg:buildLeg(L)})}
function makePed(col){if(ASSETS.ped){const g=ASSETS.ped.clone();scene.add(g);return g}
 const li=col===0xffffff?-1:lookN++%LOOKS.length,L=li<0?HERO:LOOKS[li],G=geos(li,L),W=L.wide?1.12:1,S=1.1;
 const root=new THREE.Group(),rig=new THREE.Group();root.add(rig);rig.scale.setScalar(S);
 const mk=(geo,parent,x,y,z)=>{const m=new THREE.Mesh(geo,vmat());m.castShadow=true;parent.add(m);m.position.set(x,y,z);return m};
 mk(G.body,rig,0,0,0);
 const armL=new THREE.Group(),armR=new THREE.Group(),legL=new THREE.Group(),legR=new THREE.Group();
 armL.position.set(-.21*W,1.44,0);armR.position.set(.21*W,1.44,0);legL.position.set(-.095*W,.94,0);legR.position.set(.095*W,.94,0);
 rig.add(armL,armR,legL,legR);mk(G.arm,armL,0,0,0);mk(G.arm,armR,0,0,0);mk(G.leg,legL,0,0,0);mk(G.leg,legR,0,0,0);
 const hand=new THREE.Group();hand.position.set(0,-.635,.015);armR.add(hand);
 Object.assign(root,{rig,armL,armR,legL,legR,hand,look:L,weapon:0});scene.add(root);return root}
// weapon models: origin at the grip, barrel/bat points along -Y so it follows the arm
const WPG={};
function buildBat(){return geoOf(()=>{
 add(cylG(.036,.036,.03,8),0,.012,0,1,1,1,'#2b2320');
 add(cylG(.022,.024,.25,8),0,-.13,0,1,1,1,'#3d2c24');
 add(cylG(.026,.026,.03,8),0,-.265,0,1,1,1,'#c9403f');
 add(cylG(.025,.045,.5,8),0,-.53,0,1,1,1,'#d9a566');
 add(cylG(.046,.046,.035,8),0,-.70,0,1,1,1,'#c9403f');
 add(cylG(.046,.044,.08,8),0,-.79,0,1,1,1,'#e6b97a');
 add(sphG,0,-.832,0,.044,.016,.044,'#d9a566')})}
function buildPistol(){if(!WPG.grip){WPG.grip=new THREE.BoxGeometry(.042,.075,.15).toNonIndexed();WPG.grip.rotateX(.25)}
 const grip=WPG.grip;return geoOf(()=>{
 add(boxG,0,-.10,.03,.044,.25,.05,'#4a505e');            // slide
 for(let i=0;i<4;i++)add(boxG,0,-.005-i*.016,.03,.048,.008,.054,'#23262f');
 add(cylG(.013,.013,.04,8),0,-.235,.03,1,1,1,'#1c1e26');
 add(boxG,0,-.2,.058,.01,.016,.014,'#1c1e26');           // front sight
 add(boxG,0,-.005,.058,.03,.016,.014,'#1c1e26');         // rear sight
 add(boxG,0,-.085,0,.038,.19,.022,'#343946');            // frame
 add(boxG,0,-.105,-.026,.012,.022,.016,'#1c1e26');       // trigger
 add(boxG,0,-.13,-.03,.014,.014,.05,'#2b2f3a');          // trigger guard
 add(boxG,0,-.088,-.056,.014,.085,.012,'#2b2f3a');
 add(boxG,0,.035,.04,.016,.032,.018,'#2b2f3a');          // hammer
 add(grip,0,.035,-.045,1,1,1,'#6e4a32');                 // wooden grip
 add(boxG,0,.078,-.103,.044,.028,.03,'#2b2f3a');         // magazine base
})}
function setPedWeapon(m,wpn){if(!m||!m.hand)return;const h=m.hand;while(h.children.length)h.remove(h.children[0]);m.weapon=wpn;if(!wpn)return;
 const g=WPG[wpn]||(WPG[wpn]=wpn==1?buildBat():buildPistol());
 const mesh=new THREE.Mesh(g,vmat());mesh.castShadow=true;h.add(mesh)}
function animateChars(list,cam,yaw,day,dt=0){for(const o of list){const m=o.m;if(!m.rig)continue;
 const rig=m.rig,down=o.down>0,k=Math.min(1,dt*12||.2),swing=o.swing>0;
 const moved=Math.hypot(o.x-(o.lx??o.x),o.z-(o.lz??o.z))>.01;o.lx=o.x;o.lz=o.z;
 o.amp=(o.amp||0)+((moved&&!down?1:0)-(o.amp||0))*k;const a=o.amp||0;
 rig.rotation.x+=((down?-1.52:swing?.12:0)-rig.rotation.x)*k;
 rig.position.y=down?0:.025*Math.abs(Math.sin((o.walk||0)*.9))*a;
 const ph=(o.walk||0)*.95,sw=Math.sin(ph)*.62*a*((m.look&&m.look.skirt)?.4:1),w=down?0:(m.weapon||0);
 let tL=sw,tR=-sw,aL=-sw*.75,aR=sw*.75;
 if(down){tL=tR=aL=aR=0}
 else if(w){aR=swing?-1.72:(w==2?-1.35:-.62);aL=-sw*.45}
 else if(swing){aR=-1.75;aL=.35}
 m.legL.rotation.x+=(tL-m.legL.rotation.x)*k;m.legR.rotation.x+=(tR-m.legR.rotation.x)*k;
 m.armL.rotation.x+=(aL-m.armL.rotation.x)*k;m.armR.rotation.x+=(aR-m.armR.rotation.x)*k;
 m.armL.rotation.z+=((down?-.45:-.07)-m.armL.rotation.z)*k;m.armR.rotation.z+=((down?.45:.07)-m.armR.rotation.z)*k}}
