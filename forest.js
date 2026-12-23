'use strict';
// A twig carries individual leaf pairs. Bake the veins and needles once per species.
function sprayMap(pine){
 const c=document.createElement('canvas'),d=c.getContext('2d'),r=seed(pine?941:45);
 c.width=c.height=768;d.scale(2,2);d.translate(192,375);d.lineCap='round';
 function leaf(x,y,a,l){
  const w=l*(pine?.043:.19+.075*r()),h=.56+.44*r();
  d.save();d.translate(x,y);d.rotate(a);
  const tone=v=>'rgb('+[255,250,219].map(k=>Math.round(k*h*v)).join(',')+')';
  if(pine){
   d.fillStyle=tone(1);d.beginPath();d.moveTo(-w,0);d.lineTo(w,0);
   d.quadraticCurveTo(w*1.5,-l*.66,0,-l);d.fill()
  }else{
   const grad=d.createLinearGradient(-w,0,w,0);
   grad.addColorStop(0,tone(.89));grad.addColorStop(.49,tone(1));grad.addColorStop(.54,tone(.72));grad.addColorStop(1,tone(.86));
   d.fillStyle=grad;d.beginPath();d.moveTo(0,0);
   d.bezierCurveTo(w,-l*.13,1.3*w,-l*.46,0,-l);
   d.bezierCurveTo(-1.13*w,-l*.56,-1.13*w,-l*.19,0,0);d.fill();
   d.strokeStyle=tone(1.17);d.lineWidth=.42;
   d.beginPath();d.moveTo(0,.75);d.lineTo(0,-l*.92);
   for(let i=1;i<4;i++)for(const s of [-1,1]){
    d.moveTo(0,-l*.16*i);d.lineTo(w*.66*s,-l*(.16*i+.16))
   }
   d.stroke()
  }
  d.restore()
 }
 function twig(x,z,a,l,depth){
  const X=x+l*sin(a),Z=z-l*cos(a);
  d.strokeStyle=depth?'#997957':'#c9b688';d.lineWidth=depth*.75+.63;
  d.beginPath();d.moveTo(x,z);d.lineTo(X,Z);d.stroke();
  const count=depth?5:pine?11:4;
  for(let i=1;i<=count;i++){
   const t=(i-.15)/count,q=x+(X-x)*t,w=z+(Z-z)*t;
   if(depth)twig(q,w,a+(i%2?-1:1)*(.32+r()*.83),l*(.34+r()*.32),depth-1);
   else for(const side of [-1,1]){
    const turn=side*(.32+r()*.9)*(1.14-t*.46);
    leaf(q,w,a+turn,pine?13+15*r():9+11*r())
   }
  }
 }
 for(let i=-1;i<=1;i++)twig(0,0,i*.41,148+15*r(),2);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.userData.shared=true;return t
}
let needles,leaves,bark;
function barkMap(){
 const c=document.createElement('canvas'),d=c.getContext('2d'),r=seed(93041);
 c.width=256;c.height=512;
 d.fillStyle='#b6a897';d.fillRect(0,0,256,512);d.lineCap='round';
 for(let i=0;i<3200;i++){
  const x=256*r(),y=512*r(),w=.65+4*r(),len=6+r()**2*109;
  const slope=6*r()-3,grain=10*r()-5;
  for(const offset of [-512,0,512]){
   const v=y+offset;
   d.beginPath();d.moveTo(x,v);d.bezierCurveTo(x+grain,v+len*.23,x-grain,v+len*.6,x+slope,v+len);
   d.strokeStyle=i%3?'#47322659':'#fff7de8a';d.lineWidth=w;d.stroke();
   if(!(i%5)){d.strokeStyle='#1c1915ad';d.lineWidth=.66;d.stroke()}
  }
 }
 const t=new T.CanvasTexture(c);t.wrapT=t.wrapS=T.RepeatWrapping;t.anisotropy=4;t.userData.shared=true;return t
}
// Tapered rings follow each branch's tangent. The UV seam runs along the grain.
function woodyForm(pine,lean,seedValue){
 const r=seed(seedValue),pos=[],uv=[],norm=[],color=[],indices=[];
 function branch(points,n){
  let side,height=r();
  const ridges=Array.from({length:n},()=>.84+.28*r());
  for(let j=0;j<points.length;j++){
   const [center,radius]=points[j];
   const axis=points[Math.min(points.length-1,j+1)][0].clone().sub(points[Math.max(0,j-1)][0]).normalize();
   if(!side)side=Math.abs(axis.x)<.88?vec(1,0,0):vec(0,0,1);
   side.addScaledVector(axis,-side.dot(axis)).normalize();
   const perp=vec().crossVectors(axis,side);
   if(j)height+=center.distanceTo(points[j-1][0])*1.85;
   const ring=pos.length/3;
   for(let i=0;i<=n;i++){
    const a=tau*i/n+.061*j;
    const outward=side.clone().multiplyScalar(cos(a)).addScaledVector(perp,sin(a));
    const p=center.clone().addScaledVector(outward,radius*ridges[i%n]);
    const light=(.91+.09*cos(a*3))*clamp(.27+p.y*4.3,.22,1);
    pos.push(p.x,p.y,p.z);norm.push(outward.x,outward.y,outward.z);uv.push(i/n,height);
    color.push(light*.46,light*(pine?.315:.34),light*.25);
    if(j&&i<n){
     const current=ring+i,previous=current-n-1;
     indices.push(previous,previous+1,current,current,previous+1,current+1)
    }
   }
  }
 }
 const arch=.014+.027*r(),wave=.013+.018*r();
 const trunk=y=>vec(lean*y+arch*sin(y*9),y,wave*sin(y*6));
 branch([[-.064,.061],[.03,.038],[.12,.029],[.29,.026],[.46,.022],[.61,.017],[.79,.012],[.97,.003]].map(([y,w])=>[trunk(y),w]),10);
 for(let i=0;i<6;i++){
  const a=i*2.4+r()*.42,len=.066+r()*.046;
  const joint=trunk(.037);
  branch([[trunk(.047+.047*r()),.012],[joint.add(vec(.038*sin(a),-.01-.016*r(),.038*cos(a))),.011+.006*r()],[vec(len*sin(a+.24),-.024,len*cos(a+.24)),.004]],5)
 }
 function finish(){
  const g=new T.BufferGeometry();g.setIndex(indices);
  for(const [name,arr,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
  bark??=barkMap();
  return new T.Mesh(g,new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.004,roughness:.94,vertexColors:true}))
 }
 return {branch,trunk,finish}
}

function plantForm(type,v){
 const pine=type===0,rr=seed(v*311+type*521+17),pos=[],uv=[],tint=[],norm=[],indices=[];
 const palette=[['#27443b','#4c6241','#7a8946'],['#3d552f','#698732','#b6ae4d'],['#863311','#bc5923','#eea23a'],['#9d5960','#d19179','#ffe2c9'],['#2c453d','#65907f','#dfebe8']];
 palette.push(['#854510','#dc8e12','#ffe577'],['#401d46','#894d8c','#e588bf'],['#391428','#8a1625','#d23521']);
 const colors=palette[type>3?type:[8,11].includes(land.map)?4:type],lean=rr()*.14-.07;
 function sprig(x,y,z,ang,up,len,width,dye,lum){
  const ex=sin(ang),ez=cos(ang),h=sin(up),w=cos(up),twist=(rr()-.5)*.75;
  const start=pos.length/3,d=c3(dye);
  // Arch each spray through the midrib, with the outermost leaves hanging lower.
  for(const t of [0,.52,1])for(const side of [-1,1]){
   const q=t*len,across=side*width*(.48+.05*t),bow=t*(1-t)*len;
   pos.push(x+q*ex*w-across*ez,y+q*h+bow*.61+across*(twist-.21*t),z+q*ez*w+across*ex);
   uv.push(side<0?0:1,t);
   const outward=.14+.6*t;
   norm.push(ex*outward-side*ez*.26,.98-.31*t,ez*outward+side*ex*.26);
   const m=lum*(.55+.89*t+twist*side*.23);
   tint.push(d.r*m,d.g*m,d.b*m)
  }
  for(const i of [0,2,3,0,3,1,2,4,5,2,5,3])indices.push(start+i)
 }
 const wood=woodyForm(pine,lean,411+type*7+v);
 if(pine){
  for(let k=0;k<40;k++){
   const t=k/40,base=.165+t*.79,ang=k*2.396+rr()*.27,w=(1-t*.76)*(.278+rr()*.19);
   const p=wood.trunk(base);
   for(let j=-1;j<=1;j++){
    const up=rr()*.451-.13+t*.67;
    if(j===0&&k%2===0){
     const tip=dist=>vec(p.x+sin(ang)*w*dist*cos(up),base+w*(dist*sin(up)+.095),p.z+cos(ang)*w*dist*cos(up));
     wood.branch([[p,.009-.005*t],[tip(.34),.005],[tip(.81),.001]],4)
    }
    sprig(p.x,base,p.z,ang+j*.46,up,w*(j?.93:1.29),w*.91,colors[t<.23?0:1],.8+rr()*.66)
   }
  }
 }else{
  for(let k=0;k<13;k++){
   let a=k*2.397,level=k/13,r=(1-level*.61)*(.185+.187*rr()),x=sin(a)*r+lean*.4,z=cos(a)*r,y=.52+level*.49+rr()*.077;
   const joint=wood.trunk(y*(.49+.15*rr())),bend=rr()*.16-.08;
   const fork=vec(x*.67+bend*cos(a),y-.128-.064*rr(),z*.67-bend*sin(a));
   const elbow=joint.clone().lerp(fork,.6).add(vec(.25*bend,.031*sin(a*5),-.35*bend));
   wood.branch([[joint,.017-level*.009],[elbow,.013-level*.006],[fork,.01-level*.005],[vec(x,y,z),.003]],5);
   const twig=vec(x+.132*cos(a),y-.04-.076*rr(),z-.132*sin(a));
   wood.branch([[fork,.007],[twig,.002]],4);
   for(let j=0;j<10;j++){
    const t=rr(),ang=a+j*2.4+rr()*.87,s=.164+.169*rr();
    const low=j<3,start=low?twig:vec(x,y,z);
    const shade=rr()+.4*level+(low?-.23:0)+.15*t;
    sprig(start.x,start.y,start.z,ang,t*1.76-(low?.74:.48),s,s*1.08,
     colors[shade>.97?2:shade>.42?1:0],(low?.79:.94)+rr()*.42)
   }
  }
 }
 let g=new T.BufferGeometry();g.setIndex(indices);
 for(let [n,k,d] of [['position',pos,3],['normal',norm,3],['color',tint,3],['uv',uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(k,d));
 return [wood.finish(),new T.Mesh(g,new T.MeshLambertMaterial({map:pine?needles:leaves,alphaTest:.31,vertexColors:true,side:T.DoubleSide}))];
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
    // Use a single depth per tree to keep roots and canopy together as it fades.
    material.onBeforeCompile=shader=>{
      shader.uniforms.foreground=foregroundLimit;
      if(material.map!==bark){
       shader.uniforms.groveTime=breeze;
       shader.vertexShader='uniform float groveTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef USE_INSTANCING
         float phase=groveTime*1.74+dot(instanceMatrix[3].xz,vec2(.73,.37))+position.y*4.;
         transformed.x+=.009*uv.y*sin(phase);
         transformed.y+=.006*uv.y*sin(phase*1.8+position.x*9.);
        #endif
       `);
       shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*(gl_FrontFacing ? .12 : .52);
        #include <opaque_fragment>
       `)
      }
      shader.vertexShader='varying float eyeDepth;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\neyeDepth=-(modelViewMatrix*instanceMatrix*vec4(0.,.45,0.,1.)).z;');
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
     dummy.rotation.y=theta;dummy.position.set(x,y-.019,z);dummy.scale.set(h*.89,h,h*.89);dummy.updateMatrix();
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
 const patches=new Map();
 const limit=land.R+8;
 // Break up the canopy into copses and continuous stretches of open grass.
 for(let j=0;j<limit*39;j++){
  let x=(2*rand()-1)*(limit+9),z=(2*rand()-1)*(limit+9),t=choose(types);
  if(Math.hypot(x,z)>limit+7+3*sin(x*.38+z*.35))continue;
  const grove=sin(.41*x+.28*z+land.map)+.73*cos(z*.62-x*.49)+.55*sin(x*.89+z*.16);
  if(grove<-.39&&rand()>.19)continue;
  const area=provinceAt(x,z);
  if(area&&rand()<area.strength){
   if(rand()<.59)continue;
   t=choose(regions[area.id].trees)
  }
  if(!clear({x,z},.67))continue;
  for(let k=0;k<3;k++){
    let X=x+rand()*2.7-1.35,Z=z+rand()*2.7-1.35,y=ground(X,Z),h=.65+rand()*1.67;
    if(y<.22||!clear({x:X,z:Z},.18+h*.26))continue;
    if(k===0&&rand()<.21){
     meadowStone(b,X,Z,.17+rand()*.18,.55);
     shade(X,Z,.38)
    }else if(rand()<.65){
     land.obstacles.push({x:X,z:Z,r:.24+h*.06});
     plant(X,y,Z,h*(t===0?1.26:1),t);shade(X,Z,h*.55,.91)
    }else plant(X,y,Z,h*.25,1)
  }
 }
 // Clumps of narrow curved blades, with shaded roots and sunlit tips.
 const seeds=seed(745+land.map);
 for(let i=0;i<40600;i++){
  let x=(2*seeds()-1)*limit,z=(2*seeds()-1)*limit,y=ground(x,z);
  if(x*x+z*z>limit*limit)continue;
  if(bank(x,z)<-.16||!clear({x,z},-.167))continue;
  // Cull by meadow instead of submitting every blade across the map.
  const key=Math.floor(x/10)+64*Math.floor(z/10);
  if(!patches.has(key))patches.set(key,new Batch());
  const brush=patches.get(key);
  let reeds=bank(x,z)<.29;
  let h=(.027+seeds()**1.7*.155)*(reeds?1.77:.88);
  let dye=choose([8,11].includes(land.map)?['#919c85','#c4c4aa']:['#6d7538','#c0b960','#959345','#b99c52','#71823f']);
  const area=provinceAt(x,z);
  if(area&&seeds()<area.strength)dye=choose(regions[area.id].grass);
  for(let j=0;j<11;j++){
   let X=x+.127*seeds(),Z=z+.105*seeds(),a=j*2.399+i,k=h*(.45+seeds()*.77),w=.0032+.004*seeds();
   let base=ground(X,Z)-.007,dx=.49*k*cos(a)+k*.19,dz=.48*k*sin(a);
   let px=w*sin(a),pz=-w*cos(a);
   let A=[X-px,base,Z-pz],B=[X+px,base,Z+pz],
     C=[X+.32*dx+px*.56,base+k*.67,Z+.32*dz+pz*.56],D=[X+.32*dx-px*.56,base+k*.67,Z+.32*dz-pz*.56],E=[X+dx,base+k,Z+dz];
   for(let q of [A,B,D,B,C,D,C,E,D])brush.vert(...q,dye,q===A||q===B?.15:q===E?1.39:.822)
  }
  if(i%7===0){
   let c=area?regions[area.id].flowers:i%3?'#f3e5ae':'#b6a0ce';
   for(let j=0;j<4;j++){
    let X=x+.14*seeds(),Z=z+.154*seeds();
    for(let a=0;a<6;a++){
     let point=t=>[X+.017*cos(t*tau/6),y+h+.009,Z+.017*sin(t*tau/6)];
     brush.tri([X,y+h,Z],point(a),point(a+1),c)
    }
   }
  }
 }
 const grass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 stage.userData.meadows=[];
 for(const brush of patches.values()){
  const g=brush.mesh(grass);
  g.castShadow=false;g.geometry.computeBoundingSphere();
  // Grass is subpixel in the distant mist and in water reflections.
  g.layers.set(1);stage.userData.meadows.push(g);stage.add(g)
 }
}
function meadowDetail(camera){
 // Patches are seeded in random order. Thin only the subpixel blades in the distance.
 for(const patch of worldView.userData.meadows){
  const g=patch.geometry,b=g.boundingSphere;
  const d=camera.position.distanceTo(b.center)-b.radius;
  const density=clamp((42-d)/23,0,1);
  patch.visible=density>0;
  g.setDrawRange(0,3*Math.floor(g.attributes.position.count*density/3))
 }
}
