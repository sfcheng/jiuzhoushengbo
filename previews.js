'use strict';
const charts=[],portraits={};
function chart(i){
 if(charts[i])return charts[i];
 const map=geography(i),r=seed(831+i),paper=document.createElement('canvas');
 paper.width=paper.height=280;
 const c=paper.getContext('2d'),unit=120/(map.R+4);
 c.translate(140,140);c.scale(unit,unit);
 c.fillStyle=['#3e6351','#325642','#aa774a','#60794d','#745837','#594d42','#3c6057','#427773','#879fa6','#6f7041','#448a8a','#677782'][i];
 c.fillRect(-42,-42,84,84);
 for(let j=0;j<610;j++){
  let x=r()*72-36,z=r()*72-36,w=.56+r()*3.2;
  c.fillStyle=j%2?'#deb56131':'#0f3d393c';c.beginPath();
  c.moveTo(x-w,z+w);c.lineTo(x,z-w);c.lineTo(x+w,z+w);c.fill()
 }
 const keep=land;land=map;
 c.beginPath();for(let z=-36;z<37;z+=.2)c.lineTo(river(z),z);
 c.lineWidth=riverWidth(0)*2;c.strokeStyle='#3db5bc';c.stroke();land=keep;
 c.lineWidth=.36;c.strokeStyle='#fae7ad';
 for(let link of map.links){
  c.beginPath();for(let n of link)c.lineTo(map.pts[n].x,map.pts[n].z);c.stroke()
 }
 for(let n of map.cities){
  let p=map.pts[n];c.beginPath();c.arc(p.x,p.z,1.84,0,tau);c.fillStyle='#892d1d';c.fill();c.stroke()
 }
 return charts[i]=paper.toDataURL()
}
function miniatures(){
 let cards=Array.from(document.querySelectorAll('[data-model]'));if(!cards.length)return;
 cards=cards.filter(im=>{const cached=portraits[im.dataset.model];if(!cached)return true;im.src=cached;return false});
 if(!cards.length)return;
 try{
 if(!renderer)init3();
 const w=renderer.domElement.width,h=renderer.domElement.height,min=Math.min(190,w,h);
 let preview=new T.Scene(),lens=new T.PerspectiveCamera(29,1,.05,20);
 const prior=foregroundLimit.value;foregroundLimit.value=0;
 preview.background=new T.Color('#314d49');
 preview.add(new T.HemisphereLight('#fff6ee','#c3c6c8',1.8));
 let sun=new T.DirectionalLight('#fff2d0',2.8);sun.position.set(-3,6,5);preview.add(sun);
 lens.position.set(.9,1.7,4.3);lens.lookAt(0,.812,0);
 let ratio=renderer.getPixelRatio();renderer.setScissorTest(true);
 renderer.setScissor(0,0,min/ratio,min/ratio);
 renderer.setViewport(0,0,min/ratio,min/ratio);
 for(let im of cards){
  let tag=im.dataset.model;
  if(!portraits[tag]){
   let [f,k]=tag.split('-').map(Number);
   const existing=BT&&chars[BT.us.find(u=>u.f===f&&u.k===k)?.id],model=existing?existing.clone():troop(f,k);
   model.position.set(0,0,0);model.scale.setScalar(1);model.rotation.y=-.57;
   preview.add(model);
   const beast=(existing||model).rig.beast;
   const [Y,Z,D]=!beast?[1.53,.033,1.55]:f===3&&k===6?[1.08,0,2.56]:f===4&&k>=4?[1.241,.392,2.25]:f===3&&(k===1||k===3)?[.45,.327,1.626]:[.827,.481,1.833];
   lens.position.set(-.554*Z,Y+.125*D,D+Z*.83);lens.lookAt(-.554*Z,Y,Z*.83);
   renderer.render(preview,lens);let c=document.createElement('canvas');c.width=c.height=min;
   c.getContext('2d').drawImage(renderer.domElement,0,h-min,min,min,0,0,min,min);
   portraits[tag]=c.toDataURL();preview.remove(model);if(!existing)clean(model)
  }
  im.src=portraits[tag]
 }
 foregroundLimit.value=prior;
 }finally{if(renderer){renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);redraw=true}}
}
const modelTag=(f,k)=>'<img class="model" alt="" data-model="'+f+'-'+k+'">';
let modelRenderer;
function viewRank(f,k){
 const [name,range,trait]=units(f,k);
 panel(name+' · '+grades[k]+'阶',`<div class="rankStage" id="rankStage"></div>
  <div class="stat"><b>${factions[f][0]} · ${range}</b><small>${trait}</small></div>
  <small>拖动旋转 · 滚轮缩放 · 双击复位</small>${controls(btn('返回兵谱','bestiary('+f+')')+btn('上一名','viewRank('+f+','+((k+6)%7)+')')+btn('下一名','viewRank('+f+','+((k+1)%7)+')','primary'))}`,'narrow');
 const host=get('rankStage'),scene=new T.Scene(),lens=new T.PerspectiveCamera(31,1,.05,19);
 const view=modelRenderer??=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=view.domElement;
 host.appendChild(canvas);view.setPixelRatio(Math.min(devicePixelRatio*1.32,2));
 view.shadowMap.enabled=true;view.shadowMap.type=T.PCFSoftShadowMap;
 let model=troop(f,k),lamp=new T.DirectionalLight('#ffdfaf',3.24),rim=new T.DirectionalLight('#aadeff',2.32);
 lamp.position.set(-2,4,4);lamp.castShadow=true;lamp.shadow.mapSize.setScalar(1024);lamp.shadow.normalBias=.006;
 Object.assign(lamp.shadow.camera,{left:-1.65,right:1.65,top:1.65,bottom:-1.65,far:10});
 rim.position.set(1,2,-3);
 scene.add(model,lamp,rim,new T.HemisphereLight('#fffbef','#d3bda4',1.66));
 const b=new Batch();
 b.cyl(0,-.109,0,1.035,1.04,.179,'#1b292b',80);b.cyl(0,-.012,0,1.005,1.021,.024,'#827055',80);
 b.cyl(0,-.001,0,.975,.975,.003,'#30433d',80);
 for(let i=0;i<64;i++){
  let a=i*tau/64;b.box(sin(a)*.926,.002,cos(a)*.926,.016,.005,i%4?.045:.089,'#b8a06e',a)
 }
 scene.add(b.mesh());
 let yaw=-.642,pitch=.115,zoom=1.055,drag=null,auto=true,last=0;
 canvas.onpointerdown=e=>{auto=false;drag=e;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag.clientX)*.011;pitch=clamp(pitch+(e.clientY-drag.clientY)*.008,-.021,1.39);drag=e}};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 const box=new T.Box3().setFromObject(model);
 const center=(box.max.y+box.min.y)*.49,base=Math.max(3.68,(box.max.y-box.min.y)*2.12,box.getSize(vec()).x*(model.rig.hover?2.32:2.02));
 let aim=center;
 canvas.onwheel=e=>{
  e.preventDefault();auto=false;
  const next=clamp(zoom*(e.deltaY>0?1.134:.882),.263,1.49);
  const bounds=canvas.getBoundingClientRect();
  const dy=(bounds.top+bounds.height/2-e.clientY)/Math.min(bounds.height,bounds.width);
  const target=aim+dy*(zoom-next)*2*base*Math.tan(lens.fov*PI/360)*cos(pitch);
  aim=clamp(target,center-2*Math.max(0,1.055-next)*center,center+2*Math.max(0,1.055-next)*center);
  zoom=next
 };
 canvas.ondblclick=()=>{yaw=-.642;pitch=.115;zoom=1.055;aim=center;auto=true};
 function display(ms){
  if(!host.isConnected){clean(scene);return}
  requestAnimationFrame(display);if(ms-last<30&&!drag)return;
  let w=host.clientWidth,h=host.clientHeight;
  if(canvas.clientWidth!==w||canvas.clientHeight!==h)view.setSize(w,h);
  if(auto&&!matchMedia('(prefers-reduced-motion: reduce)').matches)yaw+=Math.min(ms-last,70)*.00026;
  last=ms;lens.aspect=w/h;lens.updateProjectionMatrix();
  let y=aim,d=base*zoom/Math.min(1,w/h);
  lens.position.set(d*sin(yaw)*cos(pitch),y+d*sin(pitch),d*cos(yaw)*cos(pitch));lens.lookAt(0,y,0);
  let cut=foregroundLimit.value;foregroundLimit.value=0;breeze.value=ms*.001;
  idlePose(model,ms*.001);view.render(scene,lens);foregroundLimit.value=cut
 }
 requestAnimationFrame(display)
}
