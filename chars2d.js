// 2D pixel sprites for characters, built from color-key templates.
// Body templates (man, woman, buff) are drawn in KEY colors: a colored texture where each part has its own color
// (red skin, green sleeves, yellow shirt, blue pants, purple shoes, pink print). A palette (look) recolors every
// key color to make one character variant. Hair, hats, glasses, beard, tie and weapons are separate overlay
// sprites drawn on top.
// Sheet layout: 8 columns = facing directions (0 = toward the camera, then clockwise: S, SW, W, NW, N, NE, E, SE),
// 4 rows = walk frames. Each cell is FW x FH pixels.
const CharSprites=(()=>{
 const FW=20,FH=30,DIRS=8,FRAMES=4,NAMES=['S','SW','W','NW','N','NE','E','SE'];
 // per direction: s = head/face shift in px, b = facing away, prof = side profile
 const VIEW=[{s:0,b:0},{s:-1,b:0},{s:-1,b:0,prof:1},{s:-1,b:1},{s:0,b:1},{s:1,b:1},{s:1,b:0,prof:1},{s:1,b:0}];
 const STRIDE=[0,1,0,-1]; // leg/arm swing per walk frame
 // colored texture keys: [base, dark, light] for each part
 const KEY={
  skin:['#e03830','#9e2020','#ff8068'],   // red = skin (head, hands)
  sleeve:['#2cd24a','#179434','#79f08a'], // green = sleeves / arms
  shirt:['#f0cc28','#b8861c','#fff27a'],  // yellow = torso / shirt
  pants:['#3a5ce0','#243a94','#7e9cf4'],  // blue = legs / pants
  shoes:['#8a3cd8','#562092','#b684f0'],  // purple = shoes, belt
  accent:['#e040c0','#9a2080','#ff8ae8']   // pink = shirt print
 };
 // body templates: tw torso width, pw torso width in side view, aw arm width, sh sleeve height, sk skin height, lw leg width
 const TPL={
  man:{tw:8,pw:5,aw:2,sh:5,sk:3,lw:3},
  woman:{tw:6,pw:4,aw:2,sh:4,sk:3,lw:2},
  buff:{tw:10,pw:6,aw:3,sh:5,sk:4,lw:4}
 };
 const SHADE=[0,-.24,.22],EYE='#221923';
 function shade(c,k){const n=parseInt(c.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(v*(1+k))));return'#'+((1<<24)|(f(n>>16&255)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).slice(1)}
 // target angle -> direction column: 0 faces the camera, then clockwise (uses the camera yaw)
 function dirOf(h,yaw){return ((Math.round((yaw-h)/(Math.PI/4))%8)+8)%8}
 // draw one body cell in key colors at 0,0 (+ offset) on a 2D canvas context
 function drawBody(g,T,dir,frame,ox=0,oy=0){
  const V=VIEW[dir],s=V.s||0,back=V.b,prof=!!V.prof,st=STRIDE[frame&3],cx=10,top=8,legTop=17,legH=9,shoeH=2;
  const R=(x,y,w,h,c)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(ox+x,oy+y,w,h)}};
  const K=(p,l)=>KEY[p][l||0],aw=T.aw,sh=T.sh,sk=T.sk,lw=T.lw,hx=cx-3+s,hy=1;
  const arm=(x,y,dim)=>{R(x,y,aw,sh,K('sleeve',dim));R(x,y+sh,aw,sk,K('skin',dim))};
  // arm behind the body on side views
  if(prof)arm(cx-1-Math.floor(aw/2)-st*2,top+1+st,1);
  // legs and shoes
  if(prof){
   R(cx-lw+st*2,legTop,lw+1,legH-1,K('pants',1));R(cx-lw+1+st*2,legTop+legH-1,lw+2,shoeH,K('shoes',1));
   R(cx-lw+1-st*2,legTop,lw+1,legH-1,K('pants',0));R(cx-lw+2-st*2,legTop+legH-1,lw+2,shoeH,K('shoes',0));
  }else{
   const lL=st>0?1:0,lR=st<0?1:0,lx=cx-1-lw,rx=cx+1,ld=s<0?1:0,rd=s>0?1:0;
   R(lx,legTop,lw,legH-1-lL,K('pants',ld));R(lx,legTop+legH-1-lL,lw,shoeH,K('shoes',ld));
   R(rx,legTop,lw,legH-1-lR,K('pants',rd));R(rx,legTop+legH-1-lR,lw,shoeH,K('shoes',rd));
  }
  // torso, shading and shirt print
  const tw=prof?T.pw:T.tw,tx=cx-Math.round(tw/2),th=legTop-top;
  R(tx,top,tw,th,back?K('shirt',1):K('shirt',0));
  R(tx,top,1,th-1,K('shirt',1));R(tx+tw-1,top,1,th-1,K('shirt',1));
  R(tx+1,top+1,tw-2,1,K('shirt',2));
  R(tx,legTop-1,tw,1,K('shoes',1)); // belt
  if(!back){
   if(prof){R(tx+1,top+3,1,1,K('accent'));R(tx+2,top+5,1,1,K('accent'))}
   else for(const[a,b]of[[0,2],[tw-1,3],[1,5],[tw-2,6],[Math.floor(tw/2)-1,4]])R(tx+a,top+b,1,1,K('accent'));
  }
  // arms (front arm on top)
  if(prof)arm(cx-1-Math.floor(aw/2)+st*2,top+1-st,0);
  else{arm(tx-aw,top+1-st,0);arm(tx+tw,top+1+st,0)}
  // head with eyes (eyes keep one dark color in every palette)
  R(hx,hy,7,7,K('skin',0));
  R(hx,hy+6,7,1,K('skin',1));R(hx+6,hy,1,6,K('skin',1));
  if(!back){
   const ey=hy+3;
   if(prof)R(s<0?hx+1:hx+4,ey,1,2,EYE);
   else{R(hx+1,ey,1,2,EYE);R(hx+5,ey,1,2,EYE)}
  }
 }
 // draw one overlay cell (hair, beard, tie, hat, glasses, weapon) at 0,0 (+ offset)
 function drawOverlay(g,T,look,dir,frame,wpn=0,ox=0,oy=0){
  const V=VIEW[dir],s=V.s||0,back=V.b,prof=!!V.prof,cx=10,top=8,hx=cx-3+s,hy=1,hair=look.hair,hs=look.hairStyle||'short';
  const R=(x,y,w,h,c)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(ox+x,oy+y,w,h)}};
  const tw=prof?T.pw:T.tw,tx=cx-Math.round(tw/2);
  // hair
  if(hair&&hs!=='bald'){
   if(back){
    R(hx,hy,7,7,hair);R(hx-1,hy+1,1,4,hair);R(hx+7,hy+1,1,4,hair);R(hx+1,hy,5,1,shade(hair,.28));
    if(hs==='long'){R(hx,hy+7,7,4,hair);R(hx-1,hy+5,1,5,hair);R(hx+7,hy+5,1,5,hair)}
   }else if(prof){
    R(hx,hy,7,2,hair);
    if(s<0){R(hx+3,hy+2,4,4,hair);R(hx+5,hy+5,2,2,hair);if(hs==='long')R(hx+4,hy+6,3,6,hair)}
    else{R(hx,hy+2,4,4,hair);R(hx,hy+5,2,2,hair);if(hs==='long')R(hx,hy+6,3,6,hair)}
   }else{
    R(hx,hy,7,2,hair);R(hx-1,hy+1,1,3,hair);R(hx+7,hy+1,1,3,hair);R(hx+1,hy,5,1,shade(hair,.28));
    if(hs==='long'){R(hx-1,hy+3,1,5,hair);R(hx+7,hy+3,1,5,hair)}
   }
  }
  // beard
  if(look.beard&&hair&&!back){
   if(prof)R(hx+1,hy+6,4,1,hair);
   else{R(hx+1,hy+5,5,2,hair);R(hx-1,hy+4,1,3,hair);R(hx+7,hy+4,1,3,hair)}
  }
  // tie
  if(look.tie&&!back&&!prof){R(tx+Math.floor(tw/2),top,1,5,look.tie);R(tx+Math.floor(tw/2)-1,top+1,3,1,look.tie)}
  // hat: style 1 = cap, style 2 = wide-brim hat
  if(look.hat){
   const hc=look.hat;
   if(look.hatStyle===2){
    R(hx-2,hy+2,11,1,hc);R(hx-1,hy+3,9,1,shade(hc,-.32));
    R(hx,hy-1,7,3,hc);R(hx+1,hy-2,5,1,hc);R(hx,hy+1,7,1,shade(hc,-.45));
    if(prof)R(s<0?hx-2:hx+1,hy+2,10,1,hc);
   }else{
    R(hx,hy-1,7,3,hc);R(hx+1,hy-2,5,1,hc);
    if(!back){if(prof)R(s<0?hx-2:hx+3,hy+2,6,1,hc);else R(hx+1,hy+2,5,1,hc)}
   }
  }
  // glasses
  if(look.glasses&&!back){
   const ey=hy+3;
   if(prof){const gx=s<0?hx:hx+4;R(gx,ey,3,2,'#1b1e26');R(gx,ey,1,1,'#5b6478')}
   else{R(hx,ey,3,2,'#1b1e26');R(hx+4,ey,3,2,'#1b1e26');R(hx+3,ey,1,1,'#1b1e26');R(hx,ey,1,1,'#5b6478');R(hx+4,ey,1,1,'#5b6478')}
  }
  // weapon in the right hand: 1 bat, 2 pistol
  if(wpn){
   const wx=prof?cx+2:tx+tw+(T.aw>>1),wy=top+4;
   if(wpn==1){R(wx,wy-5,2,7,'#d9a566');R(wx,wy+2,2,2,'#3d2c24');R(wx,wy-5,2,1,'#c9403f')}
   else{R(wx,wy+1,3,2,'#4a505e');R(wx,wy+1,1,3,'#2b2f3a')}
  }
 }
 // key RGB -> target RGB for one look (shaded variants follow the template shades)
 const rgb=c=>{const n=parseInt(c.slice(1),16);return((n&255)<<16)|(n&0xff00)|(n>>16)};
 function palette(look){
  const m={},add=(part,col)=>{for(let i=0;i<3;i++)m[rgb(KEY[part][i])]=rgb(shade(col,SHADE[i]))};
  add('skin',look.skin);add('sleeve',look.sleeve||look.shirt);add('shirt',look.shirt);
  add('pants',look.pants);add('shoes',look.shoes);add('accent',look.accent||look.shirt);
  return m;
 }
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const tplCache={},bodyCache={},ovCache={},sheetCache={};
 // raw template sheet in key colors (the "colored texture" template)
 function templateSheet(tpl){
  const T=TPL[tpl];if(!T)throw new Error('unknown template: '+tpl);if(tplCache[tpl])return tplCache[tpl];
  const c=mk(FW*DIRS,FH*FRAMES),g=c.getContext('2d');
  for(let d=0;d<DIRS;d++)for(let f=0;f<FRAMES;f++)drawBody(g,T,d,f,d*FW,f*FH);
  return tplCache[tpl]={canvas:c,fw:FW,fh:FH,dirs:DIRS,frames:FRAMES,tpl};
 }
 // template sheet recolored with one look's palette (no overlays)
 function bodySheet(tpl,look){
  const K2=tpl+'|'+JSON.stringify(look);if(bodyCache[K2])return bodyCache[K2];
  const src=templateSheet(tpl).canvas,c=mk(src.width,src.height),g=c.getContext('2d');
  g.drawImage(src,0,0);
  const im=g.getImageData(0,0,c.width,c.height),d=new Uint32Array(im.data.buffer),m=palette(look);
  for(let i=0;i<d.length;i++){const v=d[i];if(!v)continue;const t=m[v&0xffffff];if(t!==undefined)d[i]=(v&0xff000000)|t}
  g.putImageData(im,0,0);
  return bodyCache[K2]=c;
 }
 // overlay sheet: hair, beard, tie, hat, glasses and weapon (transparent elsewhere)
 function overlaySheet(look,wpn=0,tpl){
  tpl=tpl||look.tpl||'man';const T=TPL[tpl]||TPL.man,K2=tpl+'|'+JSON.stringify(look)+'|'+wpn;if(ovCache[K2])return ovCache[K2];
  const c=mk(FW*DIRS,FH*FRAMES),g=c.getContext('2d');
  for(let d=0;d<DIRS;d++)for(let f=0;f<FRAMES;f++)drawOverlay(g,T,look,d,f,wpn,d*FW,f*FH);
  return ovCache[K2]={canvas:c,fw:FW,fh:FH,dirs:DIRS,frames:FRAMES};
 }
 // final sprite sheet: recolored body + overlay layer
 function sheet(look,wpn=0){
  const tpl=look.tpl||'man',K2=tpl+'|'+JSON.stringify(look)+'|'+wpn;if(sheetCache[K2])return sheetCache[K2];
  const c=mk(FW*DIRS,FH*FRAMES),g=c.getContext('2d');
  g.drawImage(bodySheet(tpl,look),0,0);g.drawImage(overlaySheet(look,wpn,tpl).canvas,0,0);
  return sheetCache[K2]={canvas:c,fw:FW,fh:FH,dirs:DIRS,frames:FRAMES};
 }
 // draw one final cell at ox,oy on a 2D canvas context
 function draw(g,look,dir,frame,wpn=0,ox=0,oy=0){
  const s=sheet(look,wpn);g.drawImage(s.canvas,((dir%8)+8)%8*FW,(frame&3)*FH,FW,FH,ox,oy,FW,FH);
 }
 // looks: name, tpl (man | woman | buff), skin, sleeve, shirt, pants, shoes, accent (shirt print), hair.
 // overlays: hairStyle (short | long | bald), hat + hatStyle (1 cap, 2 wide brim), glasses, beard, tie.
 // sleeve = skin gives a tank top; sleeve = shirt gives a short-sleeve shirt.
 const HERO={name:'Hero',tpl:'man',skin:'#c98b62',sleeve:'#f4f1ea',shirt:'#f4f1ea',pants:'#2f5fa8',shoes:'#c9403f',hair:'#2a1d18',hat:'#2fb5a8',hatStyle:1};
 const LOOKS=[HERO,
 {name:'Dock worker',tpl:'buff',skin:'#8d5a3b',sleeve:'#2b3a6b',shirt:'#2b3a6b',pants:'#e8d23c',shoes:'#555a6e',hair:'#3a2418',hat:'#d9473f',hatStyle:1,beard:1},
 {name:'Beach blonde',tpl:'woman',skin:'#f1c29b',sleeve:'#8fdcb0',shirt:'#8fdcb0',pants:'#d9bd8c',shoes:'#f4f1ea',hair:'#e8e8e8',hairStyle:'long',glasses:1},
 {name:'Suit',tpl:'man',skin:'#8d5a3b',sleeve:'#27365f',shirt:'#27365f',pants:'#27365f',shoes:'#1b1a24',hair:'#2b2a33',hairStyle:'long',tie:'#f4f1ea'},
 {name:'Tourist',tpl:'buff',skin:'#e8a679',sleeve:'#d9372f',shirt:'#d9372f',accent:'#f2c84b',pants:'#d9bd8c',shoes:'#8a5a38',hair:'#6b4423',hat:'#e8b84a',hatStyle:2},
 {name:'Fisherman',tpl:'man',skin:'#d99a70',sleeve:'#3c3a48',shirt:'#3c3a48',pants:'#6fa8dc',shoes:'#5b4033',hair:'#b5552a',hat:'#f4f1ea',hatStyle:1,beard:1},
 {name:'Local',tpl:'woman',skin:'#c98b62',sleeve:'#f08a6c',shirt:'#f08a6c',pants:'#f4f1ea',shoes:'#2f7fd1',hair:'#2a1d18',hairStyle:'long'},
 {name:'Driver',tpl:'man',skin:'#8d5a3b',sleeve:'#f2862a',shirt:'#f2862a',pants:'#2f6fc0',shoes:'#6b4423',hair:'#1d1512',hat:'#f2c230',hatStyle:1},
 {name:'Bodybuilder',tpl:'buff',skin:'#8d5a3b',sleeve:'#8d5a3b',shirt:'#b9bcc4',pants:'#2f6fc0',shoes:'#5b4033',hair:'#3a2418'},
 {name:'Pink shirt',tpl:'woman',skin:'#f1c29b',sleeve:'#e87f9a',shirt:'#e87f9a',pants:'#2b2b36',shoes:'#f4f1ea',hair:'#a0522d',hairStyle:'long'},
 {name:'Hawaiian',tpl:'man',skin:'#e8a679',sleeve:'#2f8f4e',shirt:'#2f8f4e',accent:'#f2c84b',pants:'#d9bd8c',shoes:'#6b4423',hair:'#2a1d18',hat:'#e6d3a3',hatStyle:2,glasses:1}];
 // color pools to mix NPC variants (any combination of colors on the 3 templates)
 const POOL={
  tpl:['man','man','man','woman','woman','buff'],
  skin:['#f1c29b','#e8a679','#d99a70','#c98b62','#b07a52','#8d5a3b','#6b4423','#4a2f1e'],
  hair:['#1d1512','#2a1d18','#3a2418','#5a3a22','#6b4423','#a0522d','#b5552a','#d9a566','#e8e8e8','#8a8a92'],
  shirt:['#f4f1ea','#d9372f','#2b3a6b','#27365f','#3c3a48','#2f8f4e','#e87f9a','#f2862a','#e8d23c','#8fdcb0','#6fa8dc','#7a4fa3','#b9bcc4','#f08a6c','#1f7f8a'],
  pants:['#2b2b36','#27365f','#2f5fa8','#2f6fc0','#d9bd8c','#6b5a44','#3c3a48','#f4f1ea','#e8d23c','#4a505e'],
  shoes:['#2b2320','#5b4033','#8a5a38','#f4f1ea','#1b1a24','#6e4a32','#c9403f','#4a505e'],
  hat:['#d9473f','#2fb5a8','#f4f1ea','#f2c230','#e6d3a3','#27365f','#2f8f4e','#c9403f'],
  accent:['#f2c84b','#f4f1ea','#1d1512','#f08a6c','#2fb5a8','#d9372f']
 };
 function rng(seed){let a=(seed>>>0)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
 // deterministic look for NPC number i (same i -> same look)
 function randomLook(seed=0){
  const r=rng((seed+1)*2654435761>>>0),pick=a=>a[Math.floor(r()*a.length)];
  const tpl=pick(POOL.tpl),skin=pick(POOL.skin),shirt=pick(POOL.shirt);
  const L={tpl,skin,sleeve:shirt,shirt,pants:pick(POOL.pants),shoes:pick(POOL.shoes),hair:pick(POOL.hair),hairStyle:'short'};
  if(r()<.2)L.sleeve=skin;
  if(r()<.3)L.accent=pick(POOL.accent);
  if(tpl==='woman'?r()<.55:r()<.15)L.hairStyle='long';
  else if(r()<.1)L.hairStyle='bald';
  if(r()<.32){L.hat=pick(POOL.hat);L.hatStyle=r()<.35?2:1}
  if(r()<.22)L.glasses=1;
  if(tpl!=='woman'&&r()<.28)L.beard=1;
  return L;
 }
 return {FW,FH,DIRS,FRAMES,NAMES,KEY,TPL,POOL,HERO,LOOKS,drawBody,drawOverlay,templateSheet,bodySheet,overlaySheet,sheet,draw,dirOf,randomLook,rng};
})();
