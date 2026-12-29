// Road graph: nodes [x,z,junction radius], curved edges, lanes, turn paths
const Roads=(()=>{
const nodes={W:[-160,4,9],JN:[-12,16,6],JE:[2,2,6],JS:[-12,-12,6],JW:[-26,2,6],E:[320,0,.1],B:[486,0,7],K:[-40,-78,10],T:[96,-64,10],L:[-40,92,10],U:[96,80,10],SW:[-200,205,9],SE:[200,205,9],
 // town grid: streets at x = -320, -240, -160 and z = -120, 4, 128
A1:[-320,4,10],A2:[-240,4,10],B1:[-320,-120,10],B2:[-240,-120,10],B3:[-160,-120,10],C1:[-320,128,10],C2:[-240,128,10],C3:[-160,128,10],
 // cul-de-sac bulbs (dead-end residential streets)
D1:[-320,-175,8],D2:[-320,175,8],D3:[-240,-175,8],D4:[-240,175,8]};
const hw={lanes:[2.7,6.1],half:7.8};
const side={lanes:[2.1],half:4.2};
const edges=[{a:'W',b:'JW',c:[[-128,-14],[-50,14]],...hw,name:'Central Ave'},{a:'JE',b:'E',c:[[16,-10],[100,0]],...hw,name:'Eastway'},{a:'E',b:'B',c:[[380,0],[440,0]],...hw,name:'Key Causeway'},
// ring roads: north loop K-T, south loop L-U, and a slow one-lane side street K-W
{a:'JN',b:'K',c:[[-25,-28],[-46,-52]],...hw,name:'North Loop'},{a:'K',b:'T',c:[[-8,-108],[56,-106]],...hw,name:'North Loop'},{a:'T',b:'E',c:[[140,-70],[230,-45]],...hw,name:'North Loop'},
{a:'JS',b:'L',c:[[-30,40],[-48,66]],...hw,name:'South Loop'},{a:'L',b:'U',c:[[0,118],[56,112]],...hw,name:'South Loop'},{a:'U',b:'E',c:[[160,80],[250,45]],...hw,name:'South Loop'},
{a:'K',b:'W',c:[[-96,-72],[-140,-36]],...side,stop:true,name:'Old Rd'},
// roundabout ring at the old central junction (one-way, clockwise: JN->JE->JS->JW->JN)
{a:'JN',b:'JE',c:[[-4.3,16],[2,9.7]],...hw,oneway:1,name:'Ring Rd'},{a:'JE',b:'JS',c:[[2,-5.7],[-4.3,-12]],...hw,oneway:1,name:'Ring Rd'},{a:'JS',b:'JW',c:[[-19.7,-12],[-26,-5.7]],...hw,oneway:1,name:'Ring Rd'},{a:'JW',b:'JN',c:[[-26,9.7],[-19.7,16]],...hw,oneway:1,name:'Ring Rd'},
// town grid: 3 streets east-west, 3 avenues north-south
{a:'A1',b:'A2',c:[[-293.3,4],[-266.7,4]],...hw,name:'Main St'},{a:'A2',b:'W',c:[[-213.3,4],[-186.7,4]],...hw,name:'Main St'},
{a:'B1',b:'B2',c:[[-293.3,-120],[-266.7,-120]],...hw,name:'2nd St'},{a:'B2',b:'B3',c:[[-213.3,-120],[-186.7,-120]],...hw,name:'2nd St'},
{a:'C1',b:'C2',c:[[-293.3,128],[-266.7,128]],...hw,name:'3rd St'},{a:'C2',b:'C3',c:[[-213.3,128],[-186.7,128]],...hw,name:'3rd St'},
{a:'A1',b:'B1',c:[[-320,-37.3],[-320,-78.7]],...hw,name:'1st Ave'},{a:'A1',b:'C1',c:[[-320,45.3],[-320,86.7]],...hw,name:'1st Ave'},
{a:'A2',b:'B2',c:[[-240,-37.3],[-240,-78.7]],...hw,name:'2nd Ave'},{a:'A2',b:'C2',c:[[-240,45.3],[-240,86.7]],...hw,name:'2nd Ave'},
{a:'B3',b:'W',c:[[-160,-78.7],[-160,-37.3]],...hw,name:'3rd Ave'},{a:'W',b:'C3',c:[[-160,45.3],[-160,86.7]],...hw,name:'3rd Ave'},
// direct links from the town's east side to the north and south loops (bypass the west junction)
{a:'B3',b:'K',c:[[-120,-110],[-80,-90]],...hw,name:'Bypass'},{a:'C3',b:'L',c:[[-120,118],[-80,100]],...hw,name:'Bypass'},
// beach road: southern coastal corridor linking town and east side
{a:'C3',b:'SW',c:[[-170,150],[-185,185]],...hw,name:'Coastal Dr'},{a:'SW',b:'SE',c:[[-100,212],[100,212]],...hw,name:'Coastal Dr'},{a:'SE',b:'E',c:[[250,200],[290,120]],...hw,name:'Coastal Dr'},
{a:'SW',b:'L',c:[[-120,160],[-80,130]],...hw,name:'Beach Link'},{a:'SE',b:'U',c:[[120,160],[80,130]],...hw,name:'Beach Link'},
// cul-de-sac streets (dead-end residential)
{a:'B1',b:'D1',c:[[-320,-147.5],[-320,-161.25]],...side,name:'Pine St'},{a:'C1',b:'D2',c:[[-320,147.5],[-320,161.25]],...side,name:'Oak St'},
{a:'B2',b:'D3',c:[[-240,-147.5],[-240,-161.25]],...side,name:'Maple St'},{a:'C2',b:'D4',c:[[-240,147.5],[-240,161.25]],...side,name:'Cedar St'},
// dirt track shortcut between the north and south loops
{a:'K',b:'L',c:[[-70,-30],[-70,40]],...side,dirt:1,name:'Dirt Track'}];
const bez=(a,b,c,d,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
const dir=(p,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
const offset=(p,o)=>p.map((q,i)=>{const t=dir(p,i);return[q[0]-t[1]*o,q[1]+t[0]*o]});
const far=(p,n,r)=>Math.hypot(p[0]-nodes[n][0],p[1]-nodes[n][1])>r;
const trim=(p,a,b,x=0)=>p.filter(q=>far(q,a,nodes[a][2]+x)&&far(q,b,nodes[b][2]+x));
const lanes=[];
for(const e of edges){e.pts=bez(nodes[e.a],...e.c,nodes[e.b],80);
 const revs=e.oneway?[0]:[0,1];for(const rev of revs){const line=rev?[...e.pts].reverse():e.pts,from=rev?e.b:e.a,to=rev?e.a:e.b;e.lanes.forEach((o,i)=>lanes.push({edge:e,from,to,i,pts:trim(offset(line,o),from,to)}))}}
const options=l=>{let o=lanes.filter(m=>m.from==l.to&&m.edge!=l.edge);if(!o.length)o=lanes.filter(m=>m.from==l.to);return o.filter(m=>m.i==Math.min(l.i,m.edge.lanes.length-1))};
function turn(l,m){const a=l.pts[l.pts.length-1],d=m.pts[0],s=dir(l.pts,l.pts.length-1),t=dir(m.pts,0),k=Math.hypot(d[0]-a[0],d[1]-a[1])*(l.edge==m.edge?.8:.4);
 return bez(a,[a[0]+s[0]*k,a[1]+s[1]*k],[d[0]-t[0]*k,d[1]-t[1]*k],d,16)}
function hops(from,to){const q=[[from,0]],seen={};for(const[n,h]of q){if(n==to)return h;if(seen[n])continue;seen[n]=1;for(const e of edges){if(e.a==n)q.push([e.b,h+1]);if(!e.oneway&&e.b==n)q.push([e.a,h+1])}}return 99}
// police: take the next lane that leads to the target edge
const toward=(l,e)=>{const o=options(l);return o.find(m=>m.edge==e)||o.sort((p,q)=>hops(p.to,e.a)-hops(q.to,e.a))[0]};
function nearest(x,z){let best={d:1e9};for(const lane of lanes)lane.pts.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<best.d)best={d,lane,i}});return best}
function isDirt(x,z){let best=1e9,bestE=null;for(const e of edges)for(const p of e.pts){const d=Math.hypot(p[0]-x,p[1]-z);if(d<best){best=d;bestE=e}}return !!bestE&&bestE.dirt&&best<bestE.half+2.5}
// fast road proximity check: road sample points in a coarse grid of cells
const CELL=8,grid=new Map(),gk=(i,j)=>i+'_'+j;
for(const e of edges)for(const p of e.pts){const k=gk(Math.floor(p[0]/CELL),Math.floor(p[1]/CELL));let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push([p[0],p[1],e.half])}
function near(x,z,m){const R=m+8,i0=Math.floor((x-R)/CELL),i1=Math.floor((x+R)/CELL),j0=Math.floor((z-R)/CELL),j1=Math.floor((z+R)/CELL);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=grid.get(gk(i,j));if(c)for(const q of c)if(Math.hypot(q[0]-x,q[1]-z)<q[2]+m)return true}return false}
function step(o,s,choose){let guard=40;while(s>0&&guard--){if(o.k>=o.pts.length){if(o.turn){o.lane=o.turn;o.turn=null;o.pts=o.lane.pts}else{o.turn=choose(o.lane);o.pts=turn(o.lane,o.turn)}o.k=0}
 const t=o.pts[o.k],dx=t[0]-o.x,dz=t[1]-o.z,d=Math.hypot(dx,dz);if(d>.01)o.h=Math.atan2(dx,dz);if(d<=s){o.x=t[0];o.z=t[1];s-=d;o.k++}else{o.x+=dx/d*s;o.z+=dz/d*s;s=0}}}
return{nodes,edges,lanes,options,turn,toward,nearest,isDirt,near,step,dir,offset,trim,hops}})();