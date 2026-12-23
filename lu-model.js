'use strict';
const ridingRoster=[
 {hero:'xuanzhao',mount:'lion',name:'莲座金狮',stride:3.88,lift:.30,bob:.095,pitch:.085,tail:.43,focus:[1.76,1.1],bit:[.19,.513,1.16]},
 {hero:'yunxu',mount:'stag',name:'衔玉白鹿',stride:4.65,lift:.47,bob:.16,pitch:.095,tail:.09,focus:[2.01,1.02],bit:[.102,.719,1.105]},
 {hero:'lu',mount:'bay',name:'枣红骏马',stride:4.35,lift:.375,bob:.109,pitch:.123,tail:.65,focus:[1.87,1.04],bit:[.089,.585,1.088]},
 {hero:'feiyue',mount:'fox',name:'踏月灵狐',stride:3.78,lift:.42,bob:.146,pitch:.14,tail:.32,focus:[1.78,1.05],bit:[.098,.59,1.07]},
 {hero:'canglan',mount:'qilin',name:'青鳞麒麟',stride:4.54,lift:.40,bob:.125,pitch:.095,tail:.51,focus:[1.94,.96],bit:[.142,.764,.985]},
 {hero:'yinming',mount:'hound',name:'幽冥獒',stride:4.02,lift:.33,bob:.091,pitch:.103,tail:.41,focus:[1.79,1.08],bit:[.139,.497,1.151]}
];
// Separate instances for the map and gallery so posing one cannot move the other.
function loadMount(id){return loadGalleryAsset(ridingRoster[id].mount+'Mesh')}
async function loadGalleryAsset(id){
 const source=get(id);
 let buffer;
 if(source.textContent){
  const binary=atob(source.textContent),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  // Only the single-file build contains compressed model payloads.
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  buffer=await new Response(stream).arrayBuffer()
 }else{
  const response=await fetch(source.dataset.src);
  if(!response.ok)throw Error('HTTP '+response.status);
  buffer=await response.arrayBuffer()
 }
 const gltf=await new GLTFLoader().parseAsync(buffer,'');
 return gltf.scene
}
async function loadRider(id){
 const root=await loadGalleryAsset(ridingRoster[id].hero+'Mesh');
 root.traverse(o=>{if(o.isMesh){
  o.castShadow=true;
  shadeRider(o.material,id)
 }});

 return root
}
// Match the frontal portrait to the normalized model's eye, nose and mouth
// heights. Fade to Tripo's own texture before the temples, hairline and jaw.
// Eye height, midline and pixels per metre in each portrait, in bind pose.
const faceProjection=[
 [1.664,0,1720,1750],
 [1.681,-.001,1610,1770],
 [1.674,0,1770,1740],
 [1.649,.001,1610,1810],
 [1.692,-.004,1730,1790],
 [1.664,0,1830,1940]
];
function shadeRider(material,id){
 const [eyeY,mid,xScale,yScale]=faceProjection[id];
 const [cx,cy]=faceStudy[id];
 material.onBeforeCompile=shader=>{
  shader.uniforms.portrait={value:heroAtlases[id>>1]};
  shader.uniforms.landmarks={value:new T.Vector4(cx,cy,mid,eyeY)};
  shader.uniforms.portraitScale={value:new T.Vector2(xScale,yScale)};
  shader.vertexShader='varying vec3 bindPos;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nbindPos=position;');
  shader.fragmentShader='varying vec3 bindPos; uniform sampler2D portrait; uniform vec4 landmarks; uniform vec2 portraitScale;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    float h=bindPos.y, x=abs(bindPos.x);
    vec2 offset=bindPos.xy-landmarks.zw;
    float faceMask=smoothstep(.046,.083,bindPos.z)*(1.-smoothstep(.052,.069,abs(offset.x)))
      *smoothstep(-.115,-.087,offset.y)*(1.-smoothstep(.043,.074,offset.y));
    vec2 pixel=landmarks.xy+offset*portraitScale*vec2(1.,-1.);
    vec3 detail=texture2D(portrait,vec2(pixel.x/1536.,1.-pixel.y/1024.)).rgb;
    diffuseColor.rgb=mix(diffuseColor.rgb,detail*1.06,faceMask);
    float skin=max(smoothstep(1.52,1.59,h),smoothstep(.27,.31,x)*(1.-smoothstep(.98,1.05,h)));
   `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(mix(normal,nonPerturbedNormal,skin*.87));`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=max(roughnessFactor,mix(.32,.78,skin));`)
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor*=1.-skin;`)
 }
}

function disposeHeroMesh(node){
 const textures=new Set(Object.values(node.material).filter(t=>t?.isTexture));
 node.geometry.dispose();node.material.dispose();node.skeleton?.dispose();
 for(const texture of textures){texture.dispose();texture.image?.close?.()}
}
function disposeHeroModel(root){
 root.traverse(node=>{if(node.isMesh)disposeHeroMesh(node)})
}
