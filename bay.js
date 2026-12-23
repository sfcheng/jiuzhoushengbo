'use strict';
// Keep the bind matrices and vertex weights authored in tools/bay.py.
// The existing IK targets provide the live bone transforms for the gallery and the map.
function bindMount(root,group,torso,neck,tail,legs,wind,style){
 const drivers={Barrel:torso,Poll:neck,Plume:tail};
 for(const leg of legs){
  const limb=(leg.z>0?'Fore':'Hind')+(leg.s<0?'R':'L');
  drivers[limb]=leg.thigh;
  drivers[limb+'Shin']=leg.shin;
  drivers[limb+'Foot']=leg.foot
 }
 root.traverse(node=>{
  if(!node.isSkinnedMesh)return;
  const skeleton=node.skeleton;
  node.userData.joints??=skeleton.bones.map(b=>b.name);
  skeleton.bones=node.userData.joints.map(name=>drivers[name]);
  node.frustumCulled=false;
  node.castShadow=node.receiveShadow=true;
  if(style.mount==='bay'){
   node.material.normalScale.setScalar(.62);
   shadeBay(node.material);
   node.material.userData.wind.value=wind
  }
 });
 group.add(root);
 const b=new Batch();
 for(const s of [-1,1]){
  b.bar(s*.297,.236,.11,s*.372,-.19,.11,.021,'#432427');
  b.box(s*.37,-.195,.105,.15,.026,.109,'#d6a451')
 }
 const stirrups=smoothHero(b,.8);
 stirrups.position.y=0;torso.add(stirrups);
 if(style.mount!=='bay')return vec(...style.bit);
 // Small convex corneas catch the key light over the flat, dark eye texture.
 for(const s of [-1,1]){
  const eye=new T.Mesh(new T.SphereGeometry(1,20,14),
   new T.MeshStandardMaterial({color:0x24120d,roughness:.23}));
  eye.scale.set(.009,.012,.021);
  eye.position.set(s*.111,1.924-1.42,1.092-.55);
  eye.rotation.set(.33,s*-.42,0);
  neck.add(eye);
  const glint=new T.Mesh(new T.SphereGeometry(.0023,10,8),new T.MeshBasicMaterial({color:0xe8dbc7}));
  glint.position.copy(eye.position).add(vec(s*.008,.005,.002));
  neck.add(glint)
 }
 return vec(...style.bit)
}

// Shared noise tile for the short coat on the Tripo mesh.
let bayGroom;
function bayFibers(){
 if(bayGroom)return bayGroom;
 const size=512,noise=new Uint8Array(size*size);
 let seed=721;
 for(let i=0;i<noise.length;i++){
  seed=Math.imul(seed,1664525)+1013904223;
  noise[i]=seed>>>24
 }
 bayGroom=new T.DataTexture(noise,size,size,T.RedFormat);
 bayGroom.wrapS=bayGroom.wrapT=T.RepeatWrapping;
 bayGroom.generateMipmaps=true;bayGroom.magFilter=T.LinearFilter;
 bayGroom.minFilter=T.LinearMipmapLinearFilter;bayGroom.anisotropy=4;
 bayGroom.needsUpdate=true;
 return bayGroom
}

// Use the unposed surface to keep short hair stationary as the skin bends.
// Preserve the imported leather, embroidery, metal and wet muzzle.
function shadeBay(material){
 material.userData.wind={value:null};
 material.onBeforeCompile=shader=>{
  shader.uniforms.wind=material.userData.wind;
  shader.uniforms.groom={value:bayFibers()};
  shader.vertexShader='uniform vec2 wind; varying vec3 rest, restN;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>',`#include <begin_vertex>
    rest=position;
    restN=normal;
    float wave=sin(wind.x*2.+rest.z*11.+rest.y*4.);
    float mane=smoothstep(1.56,1.77,rest.y-.54*rest.z)
       *smoothstep(.08,.32,rest.z)*(1.-smoothstep(.58,.88,rest.z));
    float tail=(1.-smoothstep(-.98,-.88,rest.z))*(1.-smoothstep(.19,1.38,rest.y));
    transformed.x+=wind.y*wave*(tail*.108+mane*.017);
    transformed.z+=wind.y*(tail*.072*wave-mane*.036);
    transformed.y+=wind.y*mane*(.025+.014*wave);
   `);
  shader.fragmentShader='varying vec3 rest, restN; uniform sampler2D groom;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec3 p=rest;
    float blanket=(1.-smoothstep(.29,.4,abs(p.z+.06)))*smoothstep(.87,1.04,p.y);
    float coat=smoothstep(.009,.054,diffuseColor.r-diffuseColor.b)*(1.-blanket);
    float neck=smoothstep(.37,.76,p.z)*smoothstep(1.22,1.52,p.y);
    float down=max(neck,1.-smoothstep(.84,1.16,p.y));
    vec3 planes=pow(abs(normalize(restN)),vec3(4.));
    planes/=max(.001,planes.x+planes.y+planes.z);
    float ripple=texture2D(groom,p.yz*.035).r-.5;
    float slope=.28*sin(p.z*5.+p.y*3.);
    vec2 side=mix(p.yz+vec2(.05*sin(p.z*6.),0.),p.zy+vec2(.05*sin(6.*p.y),0.),down);
    side.x+=ripple*.007+.004*sin(slope*9.);
    vec2 freq=vec2(1.84,.38);
    float strand=dot(planes,vec3(texture2D(groom,side*freq).r,
       texture2D(groom,p.xz*freq).r,texture2D(groom,p.xy*freq).r))-.5;
    diffuseColor.rgb*=1.+coat*(strand*.97+ripple*.18);
   `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.74-.11*strand),coat);
   `)
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor*=1.-coat;
   `)
 }
}
