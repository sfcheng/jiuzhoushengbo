// Lu Jinghong's bay. Local transforms are supplied by the same leg IK and
// saddle frame as the other mounts. Blender stores UV distances in metres.
const makeSteedPart=(()=>{
 const decoded=new Map();
 let groom;
 function randomSource(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 }
 function fibers(){
  if(groom)return groom;
  const size=512,noise=new Uint8Array(size*size),random=randomSource(721);
  for(let i=0;i<noise.length;i++)noise[i]=random()*256;
  groom=new T.DataTexture(noise,size,size,T.RedFormat);
  groom.wrapS=groom.wrapT=T.RepeatWrapping;
  groom.generateMipmaps=true;groom.magFilter=T.LinearFilter;
  groom.minFilter=T.LinearMipmapLinearFilter;groom.anisotropy=4;
  groom.needsUpdate=true;
  return groom
 }
 function finish(kind,wind){
  const mat=new T.MeshPhysicalMaterial({
   vertexColors:true,side:T.DoubleSide,metalness:kind==='Gold'?.55:0,
   roughness:({Coat:.703,Cloth:.84,Mane:.54,Eye:.2,Trim:.62,Gold:.27})[kind]
  });
  if(kind!=='Coat'&&kind!=='Mane')return mat;
  // Short coat scatters light at grazing angles. Keep specular
  // highlights on wet eyes and metal, and soften the base coat.
  const mane=kind==='Mane';
  mat.specularIntensity=mane?.54:.345;
  mat.sheen=mane?.24:.47;
  mat.sheenRoughness=mane?.58:.79;
  mat.sheenColor.setRGB(.29,.204,.162);
  mat.bumpMap=fibers();mat.bumpScale=mane?.19:.33;
  mat.defines={...mat.defines,LONG_HAIR:kind==='Mane'?1:0};
  mat.onBeforeCompile=shader=>{
   if(kind==='Mane'){
    // V runs from the root to the tip of every lock. Delay the tips relative
    // to the gallop, leaving the roots and the short forelock attached.
    shader.uniforms.strideWind={value:wind};
    shader.vertexShader='uniform vec2 strideWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float spring=uv.y*uv.y*strideWind.y;
     float ripple=sin(strideWind.x-4.5*uv.y+position.z*9.);
     if(position.y<.08){
      transformed.x+=spring*.084*ripple;
      transformed.z+=spring*.119*cos(strideWind.x-4.*uv.y);
     }else if(position.z<.935){
      transformed.z-=spring*(.042+.016*ripple);
      transformed.y+=spring*(.037+.023*ripple);
      transformed.x+=spring*.021*sin(strideWind.x+position.y*15.);
     }
    `)
   }
   shader.fragmentShader=shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 flow=vBumpMapUv;
     // Dappled undercoat, small changes in growth direction and two
     // overlapping layers of guard hairs. All samples are mip filtered.
     float under=texture2D(bumpMap,flow*.023).r-.5;
     float clump=texture2D(bumpMap,flow*.094).r-.5;
     flow.x+=.012*under+.002*clump;
     #if LONG_HAIR
      flow*=vec2(2.8,.049);
     #else
      flow*=vec2(1.85,.39);
     #endif
     float fiber=texture2D(bumpMap,flow).r-.5;
     float tuft=texture2D(bumpMap,flow*vec2(.58,.83)+vec2(.006*clump,0.)).r-.5;
     float grain=1.+fiber*.87+tuft*.61+clump*.18+under*.28;
     diffuseColor.rgb*=max(.23,grain);
    `)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=clamp(roughnessFactor-.15*fiber-.06*tuft,.43,.91);
    `)
    .replace('#include <normal_fragment_maps>',`
     normal=perturbNormalArb(-vViewPosition,normal,bumpScale*vec2(dFdx(grain),dFdy(grain)),faceDirection);
    `)
    .replace('#include <opaque_fragment>',`
     float fuzz=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
     outgoingLight+=vec3(.028,.019,.014)*grain*fuzz;
     #include <opaque_fragment>
    `)
  };
  return mat
 }
 function unpack([kind,count,src]){
  // xyz i16 / normal i8 / sRGB u8 / flow i16; then the triangle indices.
  const bytes=Uint8Array.from(atob(src),ch=>ch.charCodeAt(0)),data=new DataView(bytes.buffer);
  const positions=new Float32Array(count*3),normals=new Int8Array(count*3);
  const colors=new Float32Array(count*3),uv=new Float32Array(count*2);
  for(let i=0,k=0;i<count;i++,k+=16){
   for(let j=0;j<3;j++){
    positions[3*i+j]=data.getInt16(k+2*j,true)/16000;
    normals[3*i+j]=data.getInt8(k+6+j);
    colors[3*i+j]=(bytes[k+9+j]/255)**2.2
   }
   uv[2*i]=data.getInt16(k+12,true)/8000;
   uv[2*i+1]=data.getInt16(k+14,true)/8000
  }
  const indices=new Uint16Array(bytes.buffer,count*16);
  return {kind,positions,normals,colors,uv,indices}
 }

 // A fine silhouette layer for close views. Sample by surface area, then
 // follow decreasing V (towards the flank or down the neck) on each triangle.
 function flyaways({positions:p,normals:n,colors:c,uv,indices:idx}){
  const random=randomSource(617),points=[],shades=[],normal=[];
  const a=vec(),ab=vec(),ac=vec(),dir=vec(),side=vec(),up=vec(),root=vec();
  for(let i=0;i<idx.length;i+=3){
   const x=idx[i],y=idx[i+1],z=idx[i+2];
   a.fromArray(p,x*3);ab.fromArray(p,y*3).sub(a);ac.fromArray(p,z*3).sub(a);
   const area=up.crossVectors(ab,ac).length()*.5;
   const u=uv[2*y]-uv[2*x],v=uv[2*z]-uv[2*x];
   const det=u*(uv[2*z+1]-uv[2*x+1])-v*(uv[2*y+1]-uv[2*x+1]);
   if(Math.abs(det)<1e-9||area<1e-9)continue;
   dir.copy(ab).multiplyScalar(v).addScaledVector(ac,-u).normalize().multiplyScalar(Math.sign(det));
   const count=Math.floor(area*20900+random());
   for(let j=0;j<count;j++){
    let b=random(),d=random();
    if(b+d>1){b=1-b;d=1-d}
    const interpolate=(buffer,k)=>buffer[3*x+k]*(1-b-d)+buffer[3*y+k]*b+buffer[3*z+k]*d;
    up.set(interpolate(n,0),interpolate(n,1),interpolate(n,2)).normalize();
    side.crossVectors(dir,up).normalize();
    root.copy(a).addScaledVector(ab,b).addScaledVector(ac,d).addScaledVector(up,.00045);
    const width=.00036+random()*.00062;
    points.push(root.x,root.y,root.z);
    root.addScaledVector(side,width);
    points.push(root.x,root.y,root.z);
    root.addScaledVector(dir,.003+random()*.006).addScaledVector(up,.001+random()*.0017)
        .addScaledVector(side,(random()-.5)*.004);
    points.push(root.x,root.y,root.z);
    const shade=.58+random()*.96;
    for(let k=0;k<3;k++){
     normal.push(up.x,up.y,up.z);
     for(let h=0;h<3;h++)shades.push(interpolate(c,h)*shade*(k===2?1.32:1))
    }
   }
  }
  return {positions:new Float32Array(points),colors:new Float32Array(shades),normals:new Float32Array(normal)}
 }
 function geometry({positions,normals,colors,uv,indices}){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,normals instanceof Int8Array));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  if(uv)geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(indices)geo.setIndex(new T.BufferAttribute(indices,1));
  return geo
 }
 return function(name,close=false,wind=null){
  if(!decoded.has(name))decoded.set(name,steedParts[name].map(unpack));
  const group=new T.Group();
  group.name='Steed_'+name;
  for(const part of decoded.get(name)){
   group.add(new T.Mesh(geometry(part),finish(part.kind,wind)));
   if(close&&part.kind==='Coat'){
    part.hairs??=flyaways(part);
    group.add(new T.Mesh(geometry(part.hairs),new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide})))
   }
  }
  return group
 }
})();
