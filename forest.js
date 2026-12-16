'use strict';
// Build small branching sprays once. Each spray is fixed to a limb in world space.
function sprayMap(pine){
 const c=document.createElement('canvas'),d=c.getContext('2d'),r=seed(pine?941:45);
 c.width=c.height=384;d.translate(192,376);d.strokeStyle='#83694b';d.lineCap='round';
 function twig(x,z,a,l,depth){
  const X=x+l*sin(a),Z=z-l*cos(a);
  d.beginPath();d.lineWidth=depth+1;d.moveTo(x,z);d.lineTo(X,Z);d.stroke();
  for(let i=1;i<=5;i++){
   let t=(i-.15)/5,sign=i%2?-1:1,q=x+(X-x)*t,w=z+(Z-z)*t;
   if(depth>0){twig(q,w,a+sign*(.31+r()*.88),l*(.32+r()*.37),depth-1)}
   else{
    for(let j=0;j<(pine?4:2);j++){
     let h=r()*.43+.57;d.fillStyle='rgb('+[255,250,228].map(v=>Math.round(h*v)).join(',')+')';
     d.beginPath();d.ellipse(q+r()*13-6,w+r()*14-6,pine?1.1:2.4+r()*1.7,pine?9+r()*12:6+r()*5,a+r()*2-1,0,tau);d.fill()
    }
   }
  }
 }
 for(let i=-1;i<=1;i++)twig(0,0,i*.32,158,2);
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.userData.shared=true;return t
}
let needles,leaves,grassTex;
function plantForm(type,v){
 const pine=type===0,rr=seed(v*311+type*521+17),trunk=new Batch(),pos=[],uv=[],tint=[],norm=[];
 const palette=[['#27443b','#4c6241','#7a8946'],['#3d552f','#698732','#b6ae4d'],['#863311','#bc5923','#eea23a'],['#9d5960','#d19179','#ffe2c9'],['#2c453d','#65907f','#dfebe8']];
 const colors=palette[[8,11].includes(land.map)?4:type],lean=rr()*.14-.07;
 function sprig(x,y,z,ang,up,len,width,dye,lum){
  let ex=sin(ang),ez=cos(ang),h=sin(up),w=cos(up),twist=(rr()-.5)*.49;
  let corners=[[0,0,0],[-width*ez*.43,-width*twist,width*ex*.43],[len*ex*w-width*ez*.55,len*h-width*twist,len*ez*w+width*ex*.55],[len*ex*w+width*ez*.55,len*h+width*twist,len*ez*w-width*ex*.55],[width*ez*.43,width*twist,-width*ex*.43]];
  for(let i of [1,2,3,1,3,4]){
   let p=corners[i],high=i===2||i===3;
   pos.push(x+p[0],y+p[1],z+p[2]);uv.push(i<3?0:1,high?1:0);
   norm.push(ex*.45,.895,ez*.45);
   let t=c3(dye),m=lum*(high?1.38:.49);tint.push(t.r*m,t.g*m,t.b*m)
  }
 }
 for(let j=0;j<5;j++)trunk.cyl(lean*(j+.5)/5,.1+.199*j,0,.021-.0036*j,.026-.0037*j,.227,'#584632',7,0,-lean);
 if(pine){
  for(let k=0;k<40;k++){
   const t=k/40,base=.15+t*.86,ang=k*2.396+rr()*.27,w=(1-t*.82)*(.245+rr()*.17);
   let X=sin(ang)*w*.63+lean*base,Z=cos(ang)*w*.63;
   if(k%3===0)trunk.bar(lean*base,base,0,X,base+.026,Z,.006,'#4e382a');
   for(let j=-1;j<=1;j++)sprig(lean*base,base,0,ang+j*.46,rr()*.451-.13+t*.67,w*(j?.93:1.29),w*.854,colors[t<.23?0:1],.74+rr()*.66)
  }
 }else{
  for(let k=0;k<13;k++){
   let a=k*2.397,level=k/13,r=(1-level*.61)*(.185+.187*rr()),x=sin(a)*r+lean*.4,z=cos(a)*r,y=.52+level*.49+rr()*.077;
   let ax=lean*y,ay=y*.58;
   trunk.bar(ax,ay,0,x*.67,y-.143,z*.67,.021-level*.009,'#513620');
   trunk.bar(x*.67,y-.143,z*.67,x,y,z,.011,'#65503c');
   for(let j=0;j<10;j++){
    let t=j/10,ang=a+j*2.4,s=.17+.188*rr();
    sprig(x,y-.048,z,ang,t*2-.56,s,s*.97,colors[t>.66?2:t>.35?1:0],.81+rr()*.5)
   }
  }
 }
 let g=new T.BufferGeometry();
 for(let [n,k,d] of [['position',pos,3],['normal',norm,3],['color',tint,3],['uv',uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(k,d));
 return [trunk.mesh(),new T.Mesh(g,new T.MeshLambertMaterial({map:pine?needles:leaves,alphaTest:.31,vertexColors:true,side:T.DoubleSide}))];
}
function nursery(){
 needles??=sprayMap(true);leaves??=sprayMap(false);
 const groups=new Map();
 function plant(x,y,z,h,t){
   let variant=t*2+Math.floor(rand()*2);
   if(!groups.has(variant))groups.set(variant,[]);
   groups.get(variant).push([x,y,z,h,rand()*tau,.74+rand()*.47])
 }
 function flush(){
  let dummy=new T.Object3D();
  for(let [variant,arr] of groups){
   const pair=plantForm(variant>>1,variant%2);
   for(let {geometry,material} of pair){
    // Fade only foliage between a low camera and its subject.
    material.onBeforeCompile=shader=>{
      shader.uniforms.foreground=foregroundLimit;
      shader.vertexShader='varying float eyeDepth;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\neyeDepth=-mvPosition.z;');
      shader.fragmentShader='uniform float foreground; varying float eyeDepth;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       if(foreground>.01 && eyeDepth<foreground){
         float screenNoise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
         if(screenNoise>smoothstep(foreground-.32,foreground,eyeDepth))discard;
       }
      `)
    };
    let m=new T.InstancedMesh(geometry,material,arr.length);
    arr.forEach(([x,y,z,h,theta,lum],i)=>{
     dummy.rotation.y=theta;dummy.position.set(x,y-.048,z);dummy.scale.set(h*.89,h,h*.89);dummy.updateMatrix();
     m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(lum,lum,lum))
    });
    m.castShadow=m.receiveShadow=true;stage.add(m)
   }
  }
 }
 return {plant,flush}
}
function greenBelt(clear,shade,plant,b){
 const types=[[0,0,0,1,1,2,3],[0,0,0,0,1],[0,2,2],[1,1,3,3,3],[0,2,2,2,1],[1,2,3,3],[0,0,0,1,1],[1,1,1,3],[0,0,0,1],[0,1,1,2,2,3],[1,1,3],[0,0,0,3]][land.map];
 let brush=new Batch();
 for(let j=0;j<1320;j++){
  let x=rand()*65-32,z=rand()*65-32,t=choose(types);
  if(!clear({x,z},.49))continue;
  for(let k=0;k<4;k++){
    let X=x+rand()*2.7-1.35,Z=z+rand()*2.7-1.35,y=ground(X,Z),h=.65+rand()*1.67;
    if(!clear({x:X,z:Z},h*.23))continue;
    if(k===0){
     land.obstacles.push({x:X,z:Z,r:.41});
     outcrop(b,X,y-.16,Z,.24+rand()*.28,.23+rand()*.43,.25,7);
     shade(X,Z,.59)
    }else if(rand()<.63){
     land.obstacles.push({x:X,z:Z,r:.24+h*.06});
     plant(X,y,Z,h*(t===0?1.26:1),t);shade(X,Z,h*.55,.91)
    }else plant(X,y,Z,h*.25,1)
  }
 }
 // Clumps of narrow curved blades, with shaded roots and sunlit tips.
 const seeds=seed(745+land.map);
 for(let i=0;i<40600;i++){
  let x=seeds()*56-28,z=seeds()*56-28,y=ground(x,z);
  if(bank(x,z)<-.16||!clear({x,z},-.167))continue;
  let reeds=bank(x,z)<.29;
  let h=(.027+seeds()**1.7*.155)*(reeds?1.77:.88);
  let dye=choose([8,11].includes(land.map)?['#919c85','#c4c4aa']:['#6d7538','#c0b960','#959345','#b99c52','#71823f']);
  for(let j=0;j<11;j++){
   let X=x+.127*seeds(),Z=z+.105*seeds(),a=j*2.399+i,k=h*(.45+seeds()*.77),w=.0032+.004*seeds();
   let base=ground(X,Z)-.007,dx=.49*k*cos(a)+k*.19,dz=.48*k*sin(a);
   let px=w*sin(a),pz=-w*cos(a);
   let A=[X-px,base,Z-pz],B=[X+px,base,Z+pz],
     C=[X+.32*dx+px*.56,base+k*.67,Z+.32*dz+pz*.56],D=[X+.32*dx-px*.56,base+k*.67,Z+.32*dz-pz*.56],E=[X+dx,base+k,Z+dz];
   for(let q of [A,B,D,B,C,D,C,E,D])brush.vert(...q,dye,q===A||q===B?.15:q===E?1.39:.822)
  }
  if(i%7===0){
   let c=i%3?'#f3e5ae':'#b6a0ce';
   for(let j=0;j<4;j++){
    let X=x+.14*seeds(),Z=z+.154*seeds();
    for(let a=0;a<6;a++){
     let point=t=>[X+.017*cos(t*tau/6),y+h+.009,Z+.017*sin(t*tau/6)];
     brush.tri([X,y+h,Z],point(a),point(a+1),c)
    }
   }
  }
  if(brush.p.length>1000000)finishPatch()
 }
 if(brush.p.length)finishPatch();
 function finishPatch(){
  let g=brush.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));g.castShadow=false;stage.add(g);brush=new Batch()
 }
}
