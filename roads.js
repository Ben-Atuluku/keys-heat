// Road graph: nodes [x,z,junction radius], curved edges, lanes, turn paths
const Roads=(()=>{
const nodes={W:[-162,4,9],J:[-12,2,12],E:[178,0,.1],B:[312,0,7],K:[-40,-78,10],T:[96,-64,10],L:[-40,92,10],U:[96,80,10]};
const hw={lanes:[2.7,6.1],half:7.8};
const edges=[{a:'W',b:'J',c:[[-128,-14],[-50,14]],...hw},{a:'J',b:'E',c:[[16,-10],[100,0]],...hw},{a:'E',b:'B',c:[[215,0],[270,0]],...hw},
// ring roads: north loop K-T, south loop L-U, and a slow one-lane side street K-W
{a:'J',b:'K',c:[[-25,-28],[-46,-52]],...hw},{a:'K',b:'T',c:[[-8,-108],[56,-106]],...hw},{a:'T',b:'E',c:[[140,-58],[156,-25]],...hw},
{a:'J',b:'L',c:[[-30,40],[-48,66]],...hw},{a:'L',b:'U',c:[[0,118],[56,112]],...hw},{a:'U',b:'E',c:[[142,68],[158,28]],...hw},
{a:'K',b:'W',c:[[-96,-72],[-140,-36]],lanes:[2.1],half:4.2,stop:true}];
const bez=(a,b,c,d,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
const dir=(p,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
const offset=(p,o)=>p.map((q,i)=>{const t=dir(p,i);return[q[0]-t[1]*o,q[1]+t[0]*o]});
const far=(p,n,r)=>Math.hypot(p[0]-nodes[n][0],p[1]-nodes[n][1])>r;
const trim=(p,a,b,x=0)=>p.filter(q=>far(q,a,nodes[a][2]+x)&&far(q,b,nodes[b][2]+x));
const lanes=[];
for(const e of edges){e.pts=bez(nodes[e.a],...e.c,nodes[e.b],80);
 for(const rev of[0,1]){const line=rev?[...e.pts].reverse():e.pts,from=rev?e.b:e.a,to=rev?e.a:e.b;e.lanes.forEach((o,i)=>lanes.push({edge:e,from,to,i,pts:trim(offset(line,o),from,to)}))}}
const options=l=>{let o=lanes.filter(m=>m.from==l.to&&m.edge!=l.edge);if(!o.length)o=lanes.filter(m=>m.from==l.to);return o.filter(m=>m.i==Math.min(l.i,m.edge.lanes.length-1))};
function turn(l,m){const a=l.pts[l.pts.length-1],d=m.pts[0],s=dir(l.pts,l.pts.length-1),t=dir(m.pts,0),k=Math.hypot(d[0]-a[0],d[1]-a[1])*(l.edge==m.edge?.8:.4);
 return bez(a,[a[0]+s[0]*k,a[1]+s[1]*k],[d[0]-t[0]*k,d[1]-t[1]*k],d,16)}
function hops(from,to){const q=[[from,0]],seen={};for(const[n,h]of q){if(n==to)return h;if(seen[n])continue;seen[n]=1;for(const e of edges){if(e.a==n)q.push([e.b,h+1]);if(e.b==n)q.push([e.a,h+1])}}return 99}
// police: take the next lane that leads to the target edge
const toward=(l,e)=>{const o=options(l);return o.find(m=>m.edge==e)||o.sort((p,q)=>hops(p.to,e.a)-hops(q.to,e.a))[0]};
function nearest(x,z){let best={d:1e9};for(const lane of lanes)lane.pts.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<best.d)best={d,lane,i}});return best}
const near=(x,z,m)=>edges.some(e=>e.pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<e.half+m));
function step(o,s,choose){let guard=40;while(s>0&&guard--){if(o.k>=o.pts.length){if(o.turn){o.lane=o.turn;o.turn=null;o.pts=o.lane.pts}else{o.turn=choose(o.lane);o.pts=turn(o.lane,o.turn)}o.k=0}
 const t=o.pts[o.k],dx=t[0]-o.x,dz=t[1]-o.z,d=Math.hypot(dx,dz);if(d>.01)o.h=Math.atan2(dx,dz);if(d<=s){o.x=t[0];o.z=t[1];s-=d;o.k++}else{o.x+=dx/d*s;o.z+=dz/d*s;s=0}}}
return{nodes,edges,lanes,options,turn,toward,nearest,near,step,dir,offset,trim}})();
