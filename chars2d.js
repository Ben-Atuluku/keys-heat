// 2D pixel sprites for characters, built from parts (legs, torso, arms, head, hat, weapon).
// Sheet layout: 8 columns = facing directions (0 = toward the camera, then clockwise: S, SW, W, NW, N, NE, E, SE),
// 4 rows = walk frames. Each cell is FW x FH pixels. Not used by the game yet: this is the base for the 2D player models.
const CharSprites=(()=>{
 const FW=20,FH=30,DIRS=8,FRAMES=4,NAMES=['S','SW','W','NW','N','NE','E','SE'];
 // per direction: s = head/face shift in px, b = facing away, prof = side profile
 const VIEW=[{s:0,b:0},{s:-1,b:0},{s:-1,b:0,prof:1},{s:-1,b:1},{s:0,b:1},{s:1,b:1},{s:1,b:0,prof:1},{s:1,b:0}];
 const STRIDE=[0,1,0,-1]; // leg/arm swing per walk frame
 // same palettes as HERO and LOOKS in chars.js (pass your own look object to sheet() to override)
 const HERO={s:'#c98b62',t:'#f4f1ea',p:'#2f5fa8',o:'#c9403f',h:'#2a1d18',hat:'#2fb5a8'};
 const LOOKS=[HERO,
 {s:'#8d5a3b',t:'#2b3a6b',p:'#e8d23c',o:'#555a6e',h:'#3a2418',hat:'#d9473f',beard:1,wide:1},
 {s:'#f1c29b',t:'#8fdcb0',p:'#d9bd8c',o:'#f4f1ea',h:'#e8e8e8',glasses:1,long:1},
 {s:'#8d5a3b',t:'#27365f',p:'#27365f',o:'#1b1a24',h:'#2b2a33',tie:'#f4f1ea',long:1},
 {s:'#e8a679',t:'#d9372f',p:'#d9bd8c',o:'#8a5a38',h:'#6b4423',hat:'#e8b84a',brim:1,dots:'#f2c84b',wide:1,sleeves:1},
 {s:'#d99a70',t:'#3c3a48',p:'#6fa8dc',o:'#5b4033',h:'#b5552a',hat:'#f4f1ea',beard:1},
 {s:'#c98b62',t:'#f08a6c',p:'#f4f1ea',o:'#2f7fd1',h:'#2a1d18',long:1,skirt:1},
 {s:'#8d5a3b',t:'#f2862a',p:'#2f6fc0',o:'#6b4423',h:'#1d1512',hat:'#f2c230',sleeves:1}];
 function shade(c,k){const n=parseInt(c.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(v*(1+k))));return'#'+((1<<24)|(f(n>>16&255)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).slice(1)}
 // target angle -> direction column: 0 faces the camera, then clockwise (uses the camera yaw)
 function dirOf(h,yaw){return ((Math.round((yaw-h)/(Math.PI/4))%8)+8)%8}
 // draw one cell at 0,0 (plus optional offset) on a 2D canvas context
 function draw(g,look,dir,frame,wpn=0,ox=0,oy=0){
  const V=VIEW[dir],s=V.s||0,back=V.b,prof=!!V.prof,st=STRIDE[frame&3],cx=10,wide=look.wide?9:8,top=8,legTop=17,legH=9,shoeH=2;
  const R=(x,y,w,h,c)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(ox+x,oy+y,w,h)}};
  const pants=V.s?shade(look.p,-.15):look.p;
  // arms: back arm first on side views
  const arm=(x,y)=>{R(x,y,2,5,look.t);R(x,y+5,2,3,(look.sleeves||look.tie)?look.t:look.s)};
  if(prof&&!look.skirt)arm(cx-1-st*2,top+1+st);
  // legs
  if(prof){
   R(cx-3+st*2,legTop,4,legH-1,shade(look.p,-.2));R(cx-2+st*2,legTop+legH-1,5,shoeH,shade(look.o,-.2));
   R(cx-2-st*2,legTop,4,legH-1,pants);R(cx-1-st*2,legTop+legH-1,5,shoeH,look.o);
  }else{
   const lL=st>0?1:0,lR=st<0?1:0;
   R(cx-4,legTop,3,legH-1-lL,pants);R(cx-4,legTop+legH-1-lL,3,shoeH,look.o);
   R(cx+1,legTop,3,legH-1-lR,look.p);R(cx+1,legTop+legH-1-lR,3,shoeH,look.o);
  }
  // skirt, torso and belt
  const tw=prof?5:wide,tx=cx-Math.round(tw/2);
  if(look.skirt)R(cx-4,legTop-2,8,5,look.p);
  R(tx,top,tw,9,back?shade(look.t,-.08):look.t);
  R(tx,17-1,tw,1,'#2a2530');
  if(look.tie&&!back&&!prof){R(cx,top,1,5,look.tie);R(cx-1,top+1,3,1,look.tie)}
  if(look.dots&&!back)for(const[a,b]of[[-2,2],[2,4],[-1,6]])R(cx+a,top+b,1,1,look.dots);
  // arms: front / side
  if(!look.skirt){
   if(prof)arm(cx-1+st*2,top+1-st);
   else{arm(tx-2,top+1-st);arm(tx+tw,top+1+st)}
  }else{arm(tx-1,top+1-st);arm(tx+tw-1,top+1+st)}
  // head (shifted for 3/4 and side views)
  const hx=cx-3+s,hy=1,hair=look.h;
  R(hx,hy,7,7,look.s);
  R(hx,hy,7,2,hair);R(hx-1,hy+1,1,3,hair);R(hx+7,hy+1,1,3,hair);
  if(back){R(hx,hy+2,7,5,hair);if(look.long)R(hx,hy+7,7,4,hair)}
  else{
   if(prof){if(s<0){R(hx-1,hy+2,1,4,hair)}else{R(hx+7,hy+2,1,4,hair)}}
   const ey=hy+3;
   if(prof)R(s<0?hx+1:hx+5,ey,1,1,'#221923');
   else{R(hx+1,ey,1,1,'#221923');R(hx+5,ey,1,1,'#221923')}
   if(look.glasses)R(hx+1,ey,5,1,'#20242c');
   if(look.beard){R(hx+1,hy+5,5,2,hair);R(hx-1,hy+4,1,3,hair);R(hx+7,hy+4,1,3,hair)}
   if(look.long&&prof){R(s<0?hx-1:hx+6,hy+3,1,7,hair)}
  }
  // hat or cap
  if(look.hat){
   if(look.brim){R(hx-1,hy+1,9,1,look.hat);R(hx,hy-1,7,3,look.hat);R(hx,hy+2,7,1,shade(look.hat,-.25))}
   else{R(hx,hy-1,7,3,look.hat);if(!back){const b=(s<0?-1:s>0?1:0);R(hx+1+(b<0?-1:0),hy+2,5,1,look.hat)}}
  }
  // weapon in the right hand: 1 bat, 2 pistol
  if(wpn){
   const wx=prof?cx+2:tx+tw-1,wy=top+4;
   if(wpn==1){R(wx,wy-5,2,7,'#d9a566');R(wx,wy+2,2,2,'#3d2c24');R(wx,wy-5,2,1,'#c9403f')}
   else R(wx,wy+1,3,2,'#4a505e'),R(wx,wy+1,1,3,'#2b2f3a');
  }
 }
 const cache={};
 // sprite sheet for a look and weapon: {canvas, fw, fh, dirs, frames} (dir = column, frame = row)
 function sheet(look,wpn=0){
  const K=JSON.stringify(look)+'|'+wpn;if(cache[K])return cache[K];
  const c=document.createElement('canvas');c.width=FW*DIRS;c.height=FH*FRAMES;const g=c.getContext('2d');
  for(let d=0;d<DIRS;d++)for(let f=0;f<FRAMES;f++)draw(g,look,d,f,wpn,d*FW,f*FH);
  return cache[K]={canvas:c,fw:FW,fh:FH,dirs:DIRS,frames:FRAMES};
 }
 return {FW,FH,DIRS,FRAMES,NAMES,HERO,LOOKS,draw,sheet,dirOf};
})();
