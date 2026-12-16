'use strict';
// Material maps are embedded, so even a file:// launch can upload them to WebGL.
const survey = surveyImages.map((uri,i)=>{
 const t=new T.TextureLoader().load(uri); t.wrapS=t.wrapT=T.RepeatWrapping;
 t.userData.shared=true;t.anisotropy=4;t.colorSpace=i===1||i===4?T.NoColorSpace:T.SRGBColorSpace;return t
});
const foregroundLimit={value:0},breeze={value:0};
const meadowMaterials = {tGrass:survey[0],tNormal:survey[1],tEarth:survey[2],tRocks:survey[3],tCliffN:survey[4]};
const worldFragment=`
 varying vec3 areaPos;
 varying float distanceBank;
 uniform sampler2D tGrass,tNormal,tEarth,tRocks,tCliffN;
 float luma(vec3 c){return dot(c,vec3(.25,.6,.15));}
 float hash21(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
 }
 float groundNoise(vec2 p){
  vec2 a=floor(p),q=fract(p);q=q*q*(3.0-2.0*q);
  return mix(mix(hash21(a),hash21(a+vec2(1,0)),q.x),mix(hash21(a+vec2(0,1)),hash21(a+1.),q.x),q.y);
 }
`;
function surface(mode,config={}){
 let {fabric,stride,...options}=config;
 let mat=new T.MeshStandardMaterial({roughness:.91,vertexColors:mode!=='ground',side:mode==='ground'?T.FrontSide:T.DoubleSide,...options});
 mat.customProgramCacheKey=()=>mode+'-'+(land?.map??0)+'-'+fabric;
 mat.onBeforeCompile=program=>{
  let v=program.vertexShader,f=program.fragmentShader;
  program.uniforms.dusk=townView?.dusk||{value:0};
  program.uniforms.cutoffDist=foregroundLimit;program.uniforms.seasonTime=breeze;program.uniforms.stride=stride||{value:0};
  f='uniform float cutoffDist,dusk;\n'+f;
  for(let [name,value] of Object.entries(meadowMaterials))program.uniforms[name]={value};
  program.vertexShader='varying vec3 areaPos; varying float distanceBank; attribute float banks;\n'+v.replace('#include <begin_vertex>',`#include <begin_vertex>
   areaPos=position;distanceBank=banks;`);
  if(fabric){
   let wave=fabric==='pennant'?`
     float billow=smoothstep(.04,.61,position.x);
     transformed.z+=billow*(sin(seasonTime*2.06-position.x*6.+position.y)*.066+sin(seasonTime*4.9-position.x*9.)*.022);
     transformed.y+=billow*.028*cos(position.x*8.-seasonTime*2.06);
   `:`
     float mantle=smoothstep(.13,.23,-position.z)*(1.-smoothstep(.32,1.33,position.y));
     transformed.z-=mantle*(.044+.048*sin(position.x*8.+position.y*4.+seasonTime*2.1));
     transformed.x+=mantle*.038*sin(seasonTime*1.65-position.y*2.);
     float drape=1.-smoothstep(.32,1.02,position.y);
     transformed.z+=stride*drape*(smoothstep(-.10,.10,position.z)*.40-.185);
     transformed.y+=stride*drape*.083;
     float ribbon=smoothstep(.32,.51,-position.x)*smoothstep(1.27,1.4,position.y);
     transformed.y+=ribbon*.055*sin(seasonTime*3.15+12.*position.x);
   `;
   program.vertexShader='uniform float seasonTime,stride;\n'+program.vertexShader.replace('areaPos=position;',wave+'\nareaPos=position;')
  }
  let albedo,normal='';
  if(mode==='ground'){
   albedo=`
    vec2 st=areaPos.xz;
    vec2 surfUV=st*.242;
    vec3 micro=texture2D(tGrass,surfUV).rgb;
    float m=luma(micro), damp=groundNoise(st*.43);
    float specks=groundNoise(st*8.75)*.65+groundNoise(st*43.)*.35;
    float offset=(specks-.5)*.46+(groundNoise(st*2.)-.5)*.28;
    vec3 painted=texture2D(map,vMapUv+(vec2(offset,damp-.5)*.0022)).rgb;
    float road=smoothstep(.22,.68,painted.r+offset*.83+(m-.16)*.42);
    float gravel=clamp(luma(texture2D(tEarth,st*.265).rgb)*6.9,.15,2.5);
    float shore=1.-smoothstep(.01,.83,distanceBank+offset*.71);
    float hue=groundNoise(st*.21)*.45+damp*.42+specks*.13;
    vec3 low=${land.map===2?'vec3(.23,.14,.065)':[8,11].includes(land.map)?'vec3(.145,.202,.213)':'vec3(.037,.064,.035)'};
    vec3 high=${land.map===2?'vec3(.50,.35,.19)':[8,11].includes(land.map)?'vec3(.72,.805,.86)':'vec3(.29,.318,.091)'};
    vec3 sod=mix(low,high,smoothstep(.21,.88,hue))*(.32+5.6*m)*(.65+.47*specks);
    sod=mix(sod,vec3(.175,.15,.106)*gravel,smoothstep(.39,.86,gravel)*.18+shore*.76);
    float rut=smoothstep(.48,.76,painted.r)-smoothstep(.79,.99,painted.r);
    vec3 pathColor=vec3(.41,.277,.143)*(.38+gravel*.68+offset)*(.85+painted.r*.19-rut*.20);
    diffuseColor.rgb=mix(sod,pathColor,road)*(.37+.63*painted.g)*mix(.28,1.,smoothstep(-.2,.23,distanceBank));
   `;
   normal=`vec3 groundNormal=texture2D(tNormal,surfUV).xyz-.5;
    normal=normalize(normal+mat3(viewMatrix)*vec3(groundNormal.x,0.,-groundNormal.y)*mix(.84,.32,road));`;
  }else if(mode==='hillside'){
   albedo=`
    vec2 uvTown=areaPos.xz*.154;
    float pool=groundNoise(areaPos.xz*.42)*.38+groundNoise(areaPos.xz*.076)*.5+.16*groundNoise(areaPos.xz*6.);
    float blades=luma(texture2D(tGrass,uvTown).rgb);
    float stones=luma(texture2D(tEarth,uvTown*1.44).rgb);
    vec3 turf=mix(vec3(.026,.068,.036),vec3(.308,.342,.097),smoothstep(.19,.82,pool))*(.34+5.2*blades);
    float worn=1.-smoothstep(.174,.471,pool);
    diffuseColor.rgb=mix(turf,vec3(.334,.237,.131)*(.39+4.*stones),worn);
   `;
   normal=`vec3 gin=texture2D(tNormal,uvTown).xyz-.5;
    normal=normalize(normal+mat3(viewMatrix)*vec3(gin.x,0.,-gin.y)*.67);`;
  }else if(mode==='hide'){
   albedo=`
    vec2 strand=vec2(areaPos.x+.49*areaPos.z,areaPos.y+.36*areaPos.z);
    float grain=groundNoise(strand*vec2(68.,228.));
    float mottles=groundNoise(strand*vec2(14.,18.));
    diffuseColor.rgb*=.67+.4*grain+.32*mottles;
   `;
  }else if(mode==='field'){
   albedo=`
    vec2 p=areaPos.xz;
    float spots=groundNoise(p*2.37)*.21+groundNoise(p*.56)*.52+groundNoise(p*.182)*.27;
    float grass=luma(texture2D(tGrass,p*.136).rgb);
    float sand=luma(texture2D(tEarth,p*.162).rgb);
    vec3 low=${[8,11].includes(land.map)?'vec3(.16,.22,.21)':land.map===2?'vec3(.13,.087,.039)':'vec3(.028,.097,.033)'};
    vec3 high=${[8,11].includes(land.map)?'vec3(.68,.79,.81)':land.map===2?'vec3(.44,.32,.12)':'vec3(.317,.399,.119)'};
    vec3 sod=mix(low,high,smoothstep(.14,.9,spots))*(.32+grass*5.41)*(.81+.38*groundNoise(p*19.));
    float worn=1.-smoothstep(.04,.38,spots+grass*.28);
    vec3 soil=vec3(.37,.275,.157)*(.3+4.7*sand);
    vec2 board=abs(p)-vec2(${fieldX.toFixed(3)},${fieldZ.toFixed(3)});
    float outside=max(board.x,board.y);
    vec2 cell=board/${spacing.toFixed(3)};
    vec2 edge=abs(fract(cell+.5)-.5)/max(fwidth(cell),vec2(.0001));
    float grid=1.-smoothstep(.18,1.07,min(edge.x,edge.y));
    float border=1.-smoothstep(.014,.038,abs(outside));
    float inner=1.-smoothstep(.01,.09,outside);
    float alt=mod(floor(cell.x)+floor(cell.y),2.);
    vec3 turf=mix(sod,soil,worn*.86);
    turf*=1.+inner*(alt*.086-grid*.41);
    diffuseColor.rgb=mix(turf,vec3(.75,.63,.32),border*.61);
   `;
   normal=`vec3 grassN=texture2D(tNormal,p*.193).xyz-.5;
    normal=normalize(normal+mat3(viewMatrix)*vec3(grassN.x,0.,-grassN.y)*.56);`;
  }else if(fabric==='silk'){
   albedo=`
    vec2 weave=vec2(areaPos.x+.5*areaPos.z,areaPos.y)*920.;
    float nearCloth=1.-smoothstep(.35,2.7,length(vViewPosition));
    float threads=sin(weave.x+sin(weave.y))*.058+cos(weave.y)*.04;
    float motif=sin(weave.x*.084+cos(weave.y*.129)*2.)*cos(weave.y*.081);
    diffuseColor.rgb*=.964+.09*motif+nearCloth*threads;
   `
  }else if(mode==='stone'){
   albedo=`
    vec3 p=areaPos*.427;
    vec3 weights=pow(abs(normalize(cross(dFdx(p),dFdy(p)))),vec3(3.));
    weights/=max(.001,weights.x+weights.y+weights.z);
    vec2 front=p.xy+vec2(.0,p.x*.14);
    vec3 cliff=texture2D(tRocks,front).rgb*weights.z+texture2D(tRocks,p.zy).rgb*weights.x+texture2D(tRocks,p.xz).rgb*weights.y;
    float flecks=groundNoise(p.xz*4.1+p.y);
    float moss=smoothstep(.52,.96,weights.y*.58+flecks*.44+.11*groundNoise(front*32.));
    vec3 rockTint=mix(vec3(.23,.29,.33),vec3(.63,.575,.455),groundNoise(front*2.5));
    diffuseColor.rgb*=rockTint*(luma(cliff)*6.8+.091)*mix(.63,1.12,smoothstep(-.14,2.,areaPos.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,${[8,11].includes(land.map)?'vec3(.66,.71,.72)':'vec3(.068,.114,.046)'}*(.35+luma(cliff)*5.),moss*.95);
   `;
   normal=`vec3 chip=texture2D(tCliffN,front).xyz-.5;
    normal=normalize(normal+mat3(viewMatrix)*vec3(chip.x,chip.y,chip.z)*.91);`;
  }else{
   albedo=`
    if(cutoffDist>0. && vViewPosition.z<cutoffDist) discard;
    vec2 stoneUV=(areaPos.xz+vec2(areaPos.y*.24,areaPos.y))*1.2;
    float mottling=luma(texture2D(tRocks,stoneUV).rgb);
    float grit=groundNoise(stoneUV*141.)-.5;
    diffuseColor.rgb*=.61+mottling*1.81+grit*.23;
    float stain=groundNoise(stoneUV*vec2(11.,3.));
    diffuseColor.rgb*=.89+.24*stain;
   `
  }
  if(mode==='patina')f=f.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float lamp=smoothstep(.52,.807,vColor.r)*(1.-smoothstep(.49,.727,vColor.g))*(1.-smoothstep(.16,.256,vColor.b));
    totalEmissiveRadiance+=dusk*lamp*(.31*vec3(1.,.22,.023)+.82*vColor.rgb);`);
  program.fragmentShader=worldFragment+f.replace('#include <map_fragment>',albedo)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal);
 };
 return mat
}
function cartography(){
 const doc=document.createElement('canvas'),d=doc.getContext('2d'),N=3072,S=N/96;
 doc.width=doc.height=N;d.fillStyle='#00ff00';d.fillRect(0,0,N,N);d.translate(N/2,N/2);d.scale(S,S);
 d.lineCap=d.lineJoin='round';
 for(let [w,r] of [[1.37,14],[1.16,36],[.99,75],[.84,141],[.72,187],[.56,229],[.33,254]]){
  d.lineWidth=w;d.strokeStyle='rgb('+r+',255,0)';
  for(let l of land.links){d.beginPath();for(let k of l){let p=mapSites[k];d.lineTo(p.x,p.z)}d.stroke()}
 }
 for(let n of land.cities){
  let p=land.pts[n];d.strokeStyle='rgb(253,255,0)';d.lineWidth=1.6;
  d.beginPath();d.moveTo(p.x,p.z+1);d.lineTo(p.x,p.z+4.32);d.stroke();
  for(let a of [-1,1]){
   d.lineWidth=.975;d.beginPath();d.moveTo(p.x,p.z+3.98);
   d.bezierCurveTo(p.x+2.9*a,p.z+3.24,p.x+2.77*a,p.z+2.4,p.x+3.094*a,p.z+.08);d.stroke()
  }
 }
 let texture=new T.CanvasTexture(doc);texture.colorSpace=T.NoColorSpace;texture.anisotropy=4;
 function shade(x,z,r,alpha=.67){
  d.globalCompositeOperation='multiply';let g=d.createRadialGradient(x,z,0,x,z,r);
  for(let k of [0,.44,1])g.addColorStop(k,'rgba(255,0,0,'+alpha*(1-k)+')');d.fillStyle=g;d.fillRect(x-r,z-r,2*r,2*r)
 }
 return {texture,shade}
}
function meadows(){
 let {texture,shade}=cartography();
 let g=new T.PlaneGeometry(96,96,512,512);g.rotateX(-PI/2);
 let p=g.attributes.position,a=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i);p.setY(i,ground(x,z));a[i]=bank(x,z)
 }
 g.setAttribute('banks',new T.BufferAttribute(a,1));g.computeVertexNormals();
 const field=new T.Mesh(g,surface('ground',{map:texture}));field.receiveShadow=true;stage.add(field);
 return {field,shade}
}
function outcrop(b,x,y,z,w,h,d,n=12,tilt=.14){
 // Unequal strata, fractured ridge and joints along a weathered face.
 const count=n>10?10:5,angle=rand()*tau,crown=rand()*.23+.52;
 let last,edge=Array.from({length:n},()=>.68+rand()*.4),c='#aeafa5';
 for(let j=0;j<=count;j++){
  const t=j/count,radius=j===count?(n>13?.28:.05):1-.28*t-.42*Math.max(0,(t-crown)/(1-crown));
  let ring=[],seam=j%3===2?.935:1;
  for(let k=0;k<n;k++){
   let a=tau*k/n,r=radius*edge[k]*seam*(.91+.15*rand());
   ring.push([x+w*(r*cos(a)+t*tilt*cos(angle)),y+h*(t+.047*sin(3*a+t)+rand()*.056),z+d*(r*sin(a)+t*tilt*sin(angle))])
  }
  if(j)for(let k=0;k<n;k++){let m=(k+1)%n;b.quad(last[k],ring[k],ring[m],last[m],c,.72+edge[k]*.24+rand()*.06)}
  last=ring
 }
 for(let k=1;k<n-1;k++)b.tri(last[0],last[k],last[k+1],c)
}
function rocksAndHills(b,clear,shade,forest){
 let cliffs=[];
 function peak(x,z,r,h){
   land.obstacles.push({x,z,r:r*1.06+.13});
   shade(x,z,r*1.45);
   outcrop(b,x,-.36,z,r,h,r*.88,19,.24);
   for(let k=0;k<10;k++){
    let a=rand()*tau,d=(.25+rand()*.56)*r,X=x+cos(a)*d,Z=z+sin(a)*d;
    let l=(1-d/r)*h*(.43+rand()*1.05),w=(.13+rand()*.38)*r;
    outcrop(b,X,-.26,Z,w,l+.3,w*.84,13,.34);
    if(k<4)forest(X,ground(X,Z),Z,.62+rand()*.8,0)
   }
   for(let k=0;k<9;k++){
    let a=rand()*tau,w=r*(.09+rand()*.21);
    outcrop(b,x+.86*r*cos(a),.09,z+.89*r*sin(a),w,w*(1+rand()*.65),w*.86,8)
   }
 }
 for(let j=0;j<475;j++){
  let x=rand()*78-39,z=rand()*78-39,r=1.3+rand()*3.28;
  if(!clear({x,z},r)||cliffs.some(q=>dist(q,{x,z})<.72*(q.r+r)))continue;
  let far=Math.hypot(x,z)>land.R+9;
  if(!far&&r>3.3)continue;
  if(Math.hypot(x,z)>land.R-1&&Math.abs(z)>land.R+3&&x< -3&&x> -15&&z<land.R+11)continue;
  cliffs.push({x,z,r});peak(x,z,r,r*(far?1.75+rand()*1.92:.75+rand()*.78))
 }
 for(let i=0;i<73;i++){
  let a=i*tau/73,r=40+rand()*7,h=4+rand()*7+5.5*sin(5*a)**2;
  let x=sin(a)*r,z=cos(a)*r;
  outcrop(b,x,-1,z,5+rand()*3,h,4+rand()*3,19,.22);
  for(let j=0;j<6;j++){
   let s=rand()*tau,r=rand()*3.51,X=x+cos(s)*r,Z=z+sin(s)*r;
   outcrop(b,X,-1,Z,1.53+rand()*1.64,h*(.51+rand()*.635),1.41+rand()*1.45,12,.24)
  }
 }
 for(let i=0;i<6;i++){
  let start=land.pts[land.cities[i]];
  for(let side of [-1,1]){
   let x=start.x+4.3*side,z=start.z-5.4;
   if(clear({x,z},1.48))peak(x,z,1.65,3.65)
  }
 }
}
let stream;
function riverSurface(){
 const g=new T.PlaneGeometry(2.35,94,24,440);g.rotateX(-PI/2);
 let p=g.attributes.position;
 for(let i=0;i<p.count;i++){let z=p.getZ(i);p.setXYZ(i,river(z)+p.getX(i)*riverWidth(z),.135,z)}
 g.computeBoundingSphere();
 const mirror=new T.WebGLRenderTarget(768,512,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
 const uniforms={flow:{value:0},mirror:{value:mirror.texture},res:{value:new T.Vector2()},rockN:{value:survey[4]}};
 const mat=new T.ShaderMaterial({
  uniforms,vertexShader:`varying vec2 flowUV;varying vec3 pt;
   void main(){flowUV=uv;pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 flowUV;varying vec3 pt;
  uniform sampler2D mirror,rockN;uniform float flow;uniform vec2 res;
  void main(){
   vec2 st=pt.xz;
   float t=flow*.058;
   vec2 a=texture2D(rockN,st*vec2(.089,.19)+vec2(t*.2,-t)).xy-.5;
   vec2 b=texture2D(rockN,st*vec2(.24,.47)+vec2(-t*.33,-t*1.32)).xy-.5;
   vec2 swell=vec2(sin(st.x*12.+st.y*5.+t*7.),cos(st.y*16.+st.x*5.-t*19.))*.066;
   vec2 n=a+b*.58+swell;
   float bankDist=abs(flowUV.x-.5)*2.35;
   float shallow=smoothstep(.47,1.,bankDist+n.y*.21);
   vec2 rUV=gl_FragCoord.xy/res;
   vec3 refl=texture2D(mirror,vec2(1.-rUV.x,rUV.y)+n*vec2(.027,.046)).rgb;
   vec3 N=normalize(vec3(n.x*.74,1.,n.y*.78));
   vec3 V=normalize(cameraPosition-pt);
   vec3 H=normalize(V+normalize(vec3(-.58,.89,-.63)));
   float fres=pow(1.-max(dot(V,N),.0),3.);
   vec3 col=mix(vec3(.009,.073,.081),vec3(.043,.207,.183),.49+shallow*.47+n.x*.44);
   col=mix(col,clamp(refl,0.,1.),.164+.579*fres);
   col+=vec3(.56,.71,.64)*smoothstep(.74,1.1,bankDist+abs(n.x)*.54)*(.24+abs(a.y));
   col+=vec3(1.,.88,.62)*pow(max(0.,dot(H,N)),108.)*1.7;
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 });
 let plane=new T.Mesh(g,mat);stage.add(plane);
 stream={plane,uniforms,mirror,last:'',eye:new T.PerspectiveCamera()};
}
function updateWater(ms){
 let {plane,uniforms,mirror,eye}=stream;
 breeze.value=ms*.001;
 foregroundLimit.value=portraitView||pitch<.33&&span<7?Math.max(.02,cam.position.distanceTo(vec(focus.x,lookY,focus.z))-.85):0;
 uniforms.flow.value=ms*.001;renderer.getDrawingBufferSize(uniforms.res.value);
 let id=[focus.x,focus.z,yaw,pitch,lookY,span,innerWidth,innerHeight].join('-');
 if(stream.last===id)return;
 stream.last=id;
 eye.copy(cam);eye.position.y=.27-cam.position.y;eye.up.set(0,-1,0);eye.lookAt(focus.x,.27-lookY,focus.z);
 plane.visible=false;field.visible=false;pathGroup.visible=false;
 renderer.setRenderTarget(mirror);
 renderer.render(stage,eye);
 renderer.setRenderTarget(null);plane.visible=true;field.visible=true;pathGroup.visible=true
}
