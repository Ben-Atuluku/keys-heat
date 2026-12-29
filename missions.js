// Mission chain. Each job is a list of marker steps. Add a job to CHAIN to extend it.
const Missions=(()=>{
 const north=Roads.edges.find(e=>e.a=='K'&&e.b=='T'),mp=north.pts[north.pts.length>>1];
 const CHAIN=[{
  id:'marina-run',title:'MARINA RUN',reward:450,
  steps:[
   {text:'Meet Ray at the Key Marina docks',x:-50,z:258,r:4.2,onFoot:true,
    near:'Get out of the car to meet Ray.',done:'Package collected. Bring a car.'},
   {text:'Drive the package to the north loop drop',x:mp[0],z:mp[1],r:7,drive:true,
    near:'You need a car to carry the package.',done:'Package delivered!'}],
  done:'Ray paid you. MISSION COMPLETE +$450'}];
 let mi=0,si=0,hintCd=0,group=null,ring,ring2,beam,marker=null,lastHud='';
 function init(){group=new THREE.Group();
  ring=new THREE.Mesh(new THREE.RingGeometry(2.4,3.1,28),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.46;
  ring2=new THREE.Mesh(new THREE.RingGeometry(.9,1.3,24),new THREE.MeshBasicMaterial({color:0xfff3b0,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));
  ring2.rotation.x=-Math.PI/2;ring2.position.y=.47;
  beam=new THREE.Mesh(new THREE.CylinderGeometry(1.7,2.5,18,20,1,true),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  beam.position.y=9.4;group.add(ring,ring2,beam);group.visible=false;scene.add(group);hud()}
 function hud(){const m=CHAIN[mi];let h;
  if(m)h='<b style="color:#ffd23f">'+m.title+'</b> <span style="opacity:.7">'+(mi+1)+'/'+CHAIN.length+'</span><br><span style="color:#fff3b0">&#9654;</span> '+m.steps[si].text+'<br><span style="color:#7be04a">REWARD $'+m.reward+'</span>';
  else h='<b style="color:#ffd23f">ALL JOBS DONE</b><br>New missions are coming soon.';
  if(h!==lastHud){$('mission').innerHTML=h;lastHud=h}}
 function update(dt,t){if(!group)init();
  const m=CHAIN[mi];if(!m){group.visible=false;marker=null;hud();return}
  const s=m.steps[si];marker={x:s.x,z:s.z,r:s.r};group.visible=true;group.position.set(s.x,0,s.z);
  ring.rotation.z=t*.8;ring.scale.setScalar(1+Math.sin(t*4)*.07);ring2.rotation.z=-t*1.3;beam.material.opacity=.14+Math.sin(t*3)*.05;
  hintCd-=dt;if(Math.hypot(me.x-s.x,me.z-s.z)<s.r){
   if(s.drive&&!car){if(hintCd<=0){hintCd=3.5;say(s.near)}}
   else if(s.onFoot&&car){if(hintCd<=0){hintCd=3.5;say(s.near)}}
   else{si++;hintCd=0;if(si>=m.steps.length){cash+=m.reward;mi++;si=0;say(m.done)}else say(s.done)}}
  hud()}
 return{init,update,CHAIN,get marker(){return marker},get index(){return mi},get step(){return si}}})();
