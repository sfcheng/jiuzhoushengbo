'use strict';
// Separate instances for the map and gallery so posing one cannot move the other.
async function loadLuModel(){
 const source=get('luMesh');
 let buffer;
 if(source.textContent){
  const binary=atob(source.textContent),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  buffer=bytes.buffer
 }else{
  const response=await fetch(source.dataset.src);
  if(!response.ok)throw Error('HTTP '+response.status);
  buffer=await response.arrayBuffer()
 }
 const gltf=await new GLTFLoader().parseAsync(buffer,'');
 gltf.scene.traverse(o=>{if(o.isMesh)shadeLu(o.material)});
 return gltf.scene
}
// Match the frontal portrait to the normalized model's eye, nose and mouth
// heights. Fade to Tripo's own texture before the temples, hairline and jaw.
function shadeLu(material){
 material.onBeforeCompile=shader=>{
  shader.uniforms.luPortrait={value:heroAtlases[1]};
  shader.vertexShader='varying vec3 luPos;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nluPos=position;');
  shader.fragmentShader='varying vec3 luPos; uniform sampler2D luPortrait;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    float h=luPos.y, x=abs(luPos.x);
    float faceMask=smoothstep(.061,.093,luPos.z)*(1.-smoothstep(.052,.069,x))
      *smoothstep(1.558,1.581,h)*(1.-smoothstep(1.726,1.751,h));
    float py=230.+(1.674-h)*1740.;
    float px=276.+luPos.x*1770.;
    vec3 detail=texture2D(luPortrait,vec2(px/1536.,1.-py/1024.)).rgb;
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

function disposeLuMesh(node){
 const textures=new Set(Object.values(node.material).filter(t=>t?.isTexture));
 node.geometry.dispose();node.material.dispose();node.skeleton?.dispose();
 for(const texture of textures){texture.dispose();texture.image?.close?.()}
}
function disposeLuModel(root){
 root.traverse(node=>{if(node.isMesh)disposeLuMesh(node)})
}
