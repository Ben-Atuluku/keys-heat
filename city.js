// Dense city fill: every lot is checked against roads, landmarks and other lots
const blocks=[];
const hit=(x,z,w,d,r)=>x-w/2<r[1]&&x+w/2>r[0]&&z-d/2<r[3]&&z+d/2>r[2];
// keep lots, spawn points and parked cars open
const KEEP=[[14,-17,20,10],[16,35,22,10],[-31,245,16,14],[2,30,6,12],[2,-14,8,8],[4,14,6,9]].map(([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]);
function clear(x,z,w,d){if(Math.abs(x)+w/2>358||Math.abs(z)+d/2>258)return false;
 if(solids.some(s=>hit(x,z,w+1.5,d+1.5,s))||KEEP.some(s=>hit(x,z,w,d,s)))return false;
 const nx=Math.ceil(w/3),nz=Math.ceil(d/3);for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(Roads.near(x-w/2+w*i/nx,z-d/2+d*j/nz,3))return false;return true}
const pad=(x,z,w,d,c)=>box(x,.13,z,w,.1,d,c);
const umbrella=(x,z,i)=>{place('umbrella'+i%3,()=>{box(0,1.4,0,.15,2.8,.15,PAL.white);ball(0,2.8,0,1.7,[PAL.red,PAL.teal,PAL.yellow][i%3],.35);box(0,1.1,0,1.5,.15,1.5,PAL.white);for(const s of[-1.2,1.2])box(s,.6,0,.6,.9,.6,PAL.wood)},x,z);solid(x,z,1.6,1.6)};
const bench=(x,z,ry=0)=>place('bench',()=>{box(0,.6,0,2.4,.2,.8,PAL.plank);box(0,1.2,-.4,2.4,.7,.15,PAL.plank);for(const s of[-1,1])box(s,.3,0,.2,.6,.7,PAL.dark)},x,z,ry);
const lamp=(x,z)=>{place('lamp',()=>{box(0,2.6,0,.22,5.2,.22,PAL.dark);box(0,5.3,0,.9,.35,.9,PAL.dark);box(0,5,0,.6,.3,.6,0xfff3b0)},x,z);solid(x,z,.4,.4)};
const hydrant=(x,z)=>place('hydrant',()=>{box(0,.55,0,.5,1,.5,PAL.red);box(0,1.15,0,.65,.2,.65,PAL.red);box(0,.7,0,.85,.25,.25,PAL.yellow)},x,z);
const flowers=(x,z)=>place('flowers',()=>{box(0,.25,0,2.4,.3,1,PAL.wood);for(let i=0;i<6;i++)ball(-1+i*.4,.55,i%2?.15:-.15,.25,[0xff6fa5,PAL.yellow,PAL.white][i%3])},x,z);
const parked=(x,z)=>{const i=Math.random()*4|0,c=[0xd94a4a,0x2f7fd1,0xf4f1ea,0x5d6072][i];place('parked'+i,()=>{profile(sedanBody,2.5,c);profile(CARS.sedan[1],2.15,PAL.glass);box(0,2.4,-.3,2.3,.16,1.8,c);for(const a of[-1.2,1.2])for(const b of[-1.6,1.6])box(a,.55,b,.5,1,1,PAL.dark)},x,z);solid(x,z,2.6,5.4)};
function awning(x,y,z,w,c){const n=Math.round(w/1.2);for(let i=0;i<n;i++)box(x-w/2+(i+.5)*w/n,y,z+.6,w/n,.25,1.4,i%2?PAL.white:c)}
const SHOPS=['SURF SHOP','MARKET','BAIT+TACKLE','PHARMACY','BOOKS','LAUNDRY','SURPLUS','BAKERY','ARCADE','HARDWARE'],EATS=['TACO HUT','CRAB SHACK','PIZZA','ICE CREAM','BBQ PIT','CAFE MANGO'],WALLS=[0xf4ead2,0xf2c84b,0x9fd3e8,0xf08a6c,0xb7a4e0,0xa8ddb0,0xf7b7c5],ROOFS=[0xb5473a,0x5a5f7d,0x2f8f6a,0x8a5a38];
let shopN=0,eatN=0;
// kind: [width, depth, builder]
const KINDS={
 house:[11,13,(x,z)=>{house(x,z-1.5,R(7,9),R(6,7.5),R(3.2,4.5),pick(WALLS),pick(ROOFS));bush(x-4.8,z+4);if(Math.random()<.5)flowers(x+2.5,z+5.5)}],
 store:[12,13,(x,z)=>{const c=pick(ROOFS),w=pick(WALLS);pad(x,z,12,13,PAL.grey);box(x,2.5,z-2,11,5,8,w);box(x,5.2,z-2,11.4,.6,8.4,c);box(x-2,6,z-3,2.4,1,2,PAL.grey);
  for(const s of[-1,1])pane(x+s*3.2,1.7,z+2.05,3,2.2);box(x,1.4,z+2.05,1.6,2.7,.15,PAL.dark);awning(x,3.4,z+2,11,c);sign(SHOPS[shopN++%SHOPS.length],x,4.5,z+2.2,9,'#2f4f8e');solid(x,z-2,11,8);if(Math.random()<.6)hydrant(x+5,z+5)}],
 eatery:[13,15,(x,z)=>{pad(x,z,13,15,0xcbb59a);box(x,2.2,z-3.5,11,4.4,7,pick(WALLS));gable(x,4.4,z-3.5,12.4,2.4,8,PAL.red);for(const s of[-1,1])pane(x+s*3.4,1.9,z+.05,2.6,1.8);box(x,1.4,z+.05,1.6,2.7,.15,PAL.wood);awning(x,3.3,z,11,PAL.teal);
  sign(EATS[eatN++%EATS.length],x,5.4,z+1,9,'#c92f4a');solid(x,z-3.5,11,7);for(let i=0;i<3;i++)umbrella(x-4+i*4,z+4.5,i+eatN);fence(x-5,z+7,4)}],
 bank:[15,14,(x,z)=>{pad(x,z,15,14,PAL.grey);box(x,3.5,z-2,13,7,8,0xe6e1d3);for(let i=0;i<3;i++)box(x,.2+i*.25,z+4-i*.7,13-i,.25,1.4,PAL.white);for(let i=-2;i<=2;i++)box(x+i*2.8,3.2,z+2.8,.7,5.4,.7,PAL.white);
  box(x,6.3,z+2.6,13.4,.8,1.8,PAL.white);gable(x,6.7,z-.5,13.6,2.6,8.4,0x8d9aa8);box(x,1.9,z+2.05,2.4,3.4,.15,PAL.dark);sign('BANK',x,6.35,z+3.6,7,'#1d5c43');solid(x,z-.5,13,9)}],
 office:[13,12,(x,z)=>{const h=pick([9,12,15]),w=pick([0xd9d4c7,0x9fb6c9,0xc9876b,0x8fa89a]);pad(x,z,13,12,PAL.grey);box(x,h/2,z,11,h,9,w);box(x,h+.3,z,11.5,.6,9.5,PAL.dark);box(x+2,h+1.2,z-1,3,1.4,3,PAL.grey);box(x-3,h+1,z+1,1.4,1,1.4,PAL.white);
  for(let y=2.2;y<h-.8;y+=3){for(let i=-1;i<=1;i++){box(x+i*3.4,y,z+4.55,2.2,1.7,.1,PAL.glass);box(x+5.55,y,z+i*2.8,.1,1.7,1.8,PAL.glass)}}box(x,1.3,z+4.62,2,2.6,.1,PAL.dark);solid(x,z,11,9)}],
 sitout:[9,9,(x,z)=>{pad(x,z,9,9,PAL.plank);umbrella(x-2,z-1.5,0);umbrella(x+2,z+1.5,1);bench(x+2,z-3);flowers(x-2.5,z+3.5)}],
 lot:[13,8,(x,z)=>{bays(x,z,13,8);for(const i of[-4,0,4])if(Math.random()<.75)parked(x+i+.5,z)}],
 park:[24,20,(x,z)=>{pad(x,z,24,20,0x86d45f);box(x,.2,z,24,.04,2.4,PAL.sand);box(x,.21,z,2.4,.04,20,PAL.sand);box(x,.6,z,6,.9,6,PAL.white);box(x,1.1,z,5,.15,5,0x35c5d0);box(x,1.8,z,.8,1.6,.8,PAL.white);ball(x,2.9,z,.7,0x9ff0f0);solid(x,z,6,6);
  for(const s of[-1,1]){bench(x+s*6,z-2.2);bench(x+s*6,z+2.2,Math.PI);lamp(x+s*3.8,z+4.5);for(const t of[-1,1]){tree(x+s*9,z+t*7);tree(x+s*4,z+t*8);flowers(x+s*7,z+t*4.5)}}}]};
function lot(k,x,z){const[w,d,f]=KINDS[k];if(!clear(x,z,w,d))return false;f(x,z);blocks.push([x-w/2,z-d/2,w,d,k]);return true}
function fill(k,n,zones){for(let t=0;t<6000&&n;t++){const x=R(-346,346),z=R(-246,246);if(zones&&!zones.includes(zone(x,z)))continue;if(lot(k,x,z))n--}}
function zone(x,z){if(x>=-360&&x<=-120&&z>=-140&&z<=140)return 'downtown';if(z>=180)return 'beach';if(x>=-75&&x<=-15&&z>=225)return 'dock';return 'residential'}
const MIXES={downtown:['office','store','bank','eatery','lot','store','office','bank','eatery','store'],beach:['house','sitout','lot','house','sitout','house'],dock:['lot','lot','house','lot'],residential:['house','house','sitout','lot','house','house']};
function city(){fill('park',10);fill('bank',6,['downtown']);fill('eatery',20,['downtown','beach']);
 const counters={};
 for(let z=-254;z<=254;z+=4)for(let x=-356;x<=356;x+=4){const zn=zone(x,z),m=MIXES[zn];const ci=counters[zn]||0;if(lot(m[ci%m.length],x,z))counters[zn]=ci+1}
 for(let z=-257;z<=257;z+=5)for(let x=-355;x<=355;x+=5){const a=x+R(-1.5,1.5),b=z+R(-1.5,1.5);if(!clear(a,b,1,1))continue;const k=Math.random(),zn=zone(a,b);
  let treeChance=.55,palmChance=.7,extra=.8;
  if(zn==='downtown'){treeChance=.3;palmChance=.42;extra=.92}
  else if(zn==='beach'){treeChance=.2;palmChance=.55;extra=.85}
  else if(zn==='dock'){treeChance=.15;palmChance=.3;extra=.95}
  k<treeChance?tree(a,b):k<palmChance?palm(a,b):bush(a,b);if(k>extra)bush(a+1.6,b+.8)}
 for(const e of Roads.edges.filter(e=>e.b!='B'&&!e.dirt))for(const s of[-1,1]){const l=Roads.offset(Roads.trim(e.pts,e.a,e.b,5),s*(e.half+2));for(let i=3;i<l.length;i+=7){const[x,z]=l[i];if(Roads.near(x,z,1)||!free(x,z,.5))continue;[lamp,bench,hydrant,flowers][(i/7|0)%4](x,z)}}}
// breakable props along the sidewalks and in open lots
function streetProps(){
 for(const e of Roads.edges.filter(e=>e.b!='B'&&!e.dirt))for(const s of[-1,1]){const l=Roads.offset(Roads.trim(e.pts,e.a,e.b,5),s*(e.half+2.6));for(let i=6;i<l.length;i+=9){const x=l[i][0]+R(-.6,.6),z=l[i][1]+R(-.6,.6);if(Roads.near(x,z,1)||!free(x,z,1.4))continue;const k=Math.random();k<.3?crate(x,z):k<.55?bin(x,z):k<.8?mailbox(x,z):barrel(x,z)}}
 for(let i=0,n=0;i<1600&&n<120;i++){const x=R(-346,346),z=R(-246,246);if(Roads.near(x,z,2)||!free(x,z,2))continue;if(Math.random()<.5){crate(x,z);if(free(x+1.7,z+.3,1.2))crate(x+1.7,z+.3)}else barrel(x,z);n++}}
