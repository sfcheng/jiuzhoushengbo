'use strict';
// Contact shadows from linearized perspective depth. Occlusion radius is in
// scene units, so small folds, the feet and stone joints keep their scale.
let finalPass;
function lightingPass(){
 const size=new T.Vector2(),target=new T.WebGLRenderTarget(1,1,{
  type:T.HalfFloatType,depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  samples:Math.min(4,renderer.capabilities.maxSamples),minFilter:T.LinearFilter,magFilter:T.LinearFilter
 });
 let uniforms={colorTex:{value:target.texture},zTex:{value:target.depthTexture},unit:{value:new T.Vector2()},lens:{value:new T.Vector2()},planes:{value:new T.Vector2()}};
 uniforms.worldMap={value:false};
 // Extract highlights before display conversion. Two quarter-resolution
 // passes scatter light from bright spell cores, leaving fine edges intact.
 const blur=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType}));
 const scatter=new T.ShaderMaterial({
  uniforms:{source:{value:null},axis:{value:new T.Vector2()},extract:{value:false}},
  depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 st;
   uniform vec2 axis;
   uniform sampler2D source;
   uniform bool extract;
   void main(){
    vec3 glow=vec3(0.);
    for(int i=-6;i<=6;i++){
     float q=float(i);
     vec2 uv=st+axis*q;
     vec3 light=texture2D(source,uv).rgb;
     if(extract){
      vec2 halfRow=vec2(0.,.5*axis.x);
      light=.5*(texture2D(source,uv+halfRow).rgb+texture2D(source,uv-halfRow).rgb);
      light*=smoothstep(.46,1.5,max(max(light.r,light.g),light.b));
     }
     glow+=min(light,vec3(5.))*.15*exp(-.068*q*q);
    }
    gl_FragColor=vec4(glow,1.);
   }`
 });
 uniforms.radiance={value:blur[1].texture};uniforms.spill={value:0};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 st;
   uniform vec2 unit,lens,planes;
   uniform float spill;
   uniform bool worldMap;
   uniform sampler2D radiance;
   uniform sampler2D colorTex,zTex;
   vec3 eyePoint(vec2 uv){
    float raw=texture2D(zTex,uv).r;
    float d=planes.x*planes.y/(planes.y-(planes.y-planes.x)*raw);
    return vec3((uv*2.-1.)*lens,-1.)*d;
   }
   vec3 delta(vec3 p,vec2 stepUV){
    vec3 a=eyePoint(st+stepUV)-p,b=p-eyePoint(st-stepUV);
    return abs(a.z)<abs(b.z)?a:b;
   }
   void main(){
    vec3 p=eyePoint(st);
    vec3 base=texture2D(colorTex,st).rgb;
    float occ=0.;
    if(p.z>-46.){
     vec3 normal=normalize(cross(delta(p,vec2(unit.x,0.)),delta(p,vec2(0.,unit.y))));
     float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
     float angle=noise*6.283;
     vec2 dir=vec2(sin(angle),cos(angle));
     float radius=clamp(-.021*p.z,.119,.43);
     vec2 extent=vec2(radius)/(-2.*p.z*lens);
     for(int i=0;i<16;i++){
      float k=(float(i)+noise+.39)*.061;
      vec2 offset=dir*extent*(.055+.945*k*k);
      vec3 dif=eyePoint(st+offset)-p;
      float l=max(length(dif),.0001);
      float a=max(0.,(dot(dif,normal)-radius*.012)/l-.066);
      occ+=a*(1.-smoothstep(.08*radius,radius*1.5,l));
      dir=mat2(-.73736,.67549,-.67549,-.73736)*dir;
     }
     occ=min(.55,occ*(2./16.))*(1.-smoothstep(18.,45.,-p.z));
    }
    base*=1.-occ;
    vec3 warmLight=vec3(1.088,1.015,.933);
    vec3 coolShade=vec3(.88,.995,1.14);
    vec3 grade=mix(coolShade,warmLight,smoothstep(.005,.39,dot(base,vec3(.24,.66,.10))));
    if(!worldMap)base=mix(base*grade,base,smoothstep(14.,35.,-p.z));
    base=pow(max(base,vec3(.0)),vec3(1.055))*1.145;
    if(spill>0.){
     base+=texture2D(radiance,st).rgb*spill;
     vec3 excess=max(base-.68,vec3(0.));
     base=min(base,vec3(.68))+.32*excess/(excess+.32);
    }
    if(!worldMap)base*=1.-.23*dot(st-.5,st-.5);
    gl_FragColor=vec4(base,1.);
    #include <colorspace_fragment>
  }`
 }));
 quad.frustumCulled=false;
 const post=new T.Scene(),lens=new T.Camera();post.add(quad);
 return ()=>{
  renderer.getDrawingBufferSize(size);
  if(size.x!==target.width||size.y!==target.height)target.setSize(size.x,size.y);
  uniforms.unit.value.set(1/size.x,1/size.y);uniforms.planes.value.set(cam.near,cam.far);
  uniforms.lens.value.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5]);
  uniforms.worldMap.value=stage===worldView;
  renderer.setRenderTarget(target);renderer.render(stage,cam);
  uniforms.spill.value=spellShow ? .62 : stage.userData.casts?.length ? .4 : 0;
  if(uniforms.spill.value){
   const normal=quad.material,w=Math.ceil(size.x/4),h=Math.ceil(size.y/4);
   quad.material=scatter;
   blur.forEach((rt,i)=>{
    rt.setSize(w,h);
    scatter.uniforms.source.value=i?blur[0].texture:target.texture;
    scatter.uniforms.axis.value.set(i?0:1/w,i?1/h:0);
    scatter.uniforms.extract.value=!i;
    renderer.setRenderTarget(rt);renderer.render(post,lens)
   });
   quad.material=normal
  }
  renderer.setRenderTarget(null);
  renderer.render(post,lens)
 }
}
function renderFrame(){
 if(renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')){
  finalPass??=lightingPass();finalPass()
 }else renderer.render(stage,cam)
}
