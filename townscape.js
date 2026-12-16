'use strict';
// An open river valley. The banks, footpaths, landings and terraces share a height field.
const bends=z=>-2.68+3.21*cos((z+.55)*.273);
const breadth=z=>1.43+.218*sin(z*.92)+.28*cos(z*.46)+Math.max(0,z-4)*.25;
function easeTown(a,b,x){let u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
function townGround(x,z){
 let l=Math.abs(x-bends(z))-breadth(z);
 let slope=easeTown(-1.3,-6.64,z)*(x<bends(z)?1.58:2.09);
 let h=.345+slope*easeTown(.17,2.24,l);
 const outer=easeTown(10.1,17.3,Math.abs(x))+.94*easeTown(-8,-14,z);
 h+=outer*(2.27+1.24*cos(x*.9+z*.64)+.9*sin(z*.86));
 return -.48+(.48+h)*easeTown(-.21,.25,l)+.037*cos(2*x+z)*sin(z*2.1)
}
const hamlets=[
 {roof:'#ad6421',tile:'#55543f',stone:'#ba9362',accent:'#e4821e',leaf:[1,1,2,0],sun:'#ffd296',mist:'#f3d6ae',blossom:'#ffbd54',title:'金莲浮屠'},
 {roof:'#38766e',tile:'#2c5155',stone:'#babbb5',accent:'#33988e',leaf:[0,0,3,3],sun:'#f9f4d5',mist:'#abd4db',blossom:'#f6e1d0',title:'悬空玉阙'},
 {roof:'#365063',tile:'#39414b',stone:'#a99a83',accent:'#c33623',leaf:[0,1,2,2,3],sun:'#ffdfaf',mist:'#bdd2d1',blossom:'#ea6838',title:'凌云剑阁'},
 {roof:'#6c3c61',tile:'#40364d',stone:'#a48a84',accent:'#b24162',leaf:[3,3,3,0],sun:'#ffdfdf',mist:'#d8b9d8',blossom:'#fdbdd2',title:'九华灵树'},
 {roof:'#447265',tile:'#3e4b41',stone:'#827f63',accent:'#d57221',leaf:[0,1,1,0],sun:'#ffe1a6',mist:'#adcbc1',blossom:'#ffd165',title:'苍麟石坛'},
 {roof:'#37344b',tile:'#26283b',stone:'#82737b',accent:'#a72626',leaf:[0,2,2,0],sun:'#ffc1a1',mist:'#918398',blossom:'#f85536',title:'幽都引魂塔'}
];
const cityLots=[
 [-7.51,3.32,.44, .235], [7.29,-.72,.656,-.41],[-5.78,-.92,.56,.27],
 [3.36,-6.67,2.62,-.138],[-9.15,-5.87,2.33,.244],[.65,6.21,.449,-.29],[7.35,4.51,.45,-.297]
];
const townNames=()=>[...buildings.map(v=>v[0]),'招募营','驻军府'];
function cityMesh(b,parent=stage,material=surface('patina')){
 if(!b.p.length)return;
 const mesh=b.mesh(material);parent.add(mesh);return mesh
}
function parapet(b,x,y,z,X,Y,Z,porcelain=false){
 const body=porcelain?'#d1c1a5':'#802d1d',top=porcelain?'#ede0c5':'#b65726';
 for(let h of [.139,.285])b.bar(x,y+h,z,X,Y+h,Z,.042,h>.2?top:body);
 let n=Math.ceil(Math.hypot(X-x,Z-z)/.537);
 for(let i=0;i<=n;i++){
  let t=i/n,u=x*(1-t)+X*t,v=y*(1-t)+Y*t,w=z*(1-t)+Z*t;
  b.box(u,v+.198,w,.081,.396,.081,body);
  b.box(u,v+.378,w,.106,.04,.106,top);
  b.rock(u,v+.432,w,.057,.07,.057,porcelain?top:bronze,1)
 }
}
function marble(b,x,y,z,w,d,stone){
 b.box(x,y-.821,z,2*w,1.57,d*2,stone);
 b.box(x,y-.117,z,w*2+.097,.106,d*2+.097,'#776c60');
 b.box(x,y-.046,z,w*2+.172,.092,d*2+.172,'#c1b49b');
 for(let s of [-1,1])for(let i=-w+.21;i<w-.1;i+=.564){
  b.box(x+i,y-.348,z+s*(d+.018),.52,.322,.068,stone);
  b.box(x+i,y-.348,z+s*(d+.053),.399,.212,.022,'#82786a')
 }
}
function stairway(b,x,y,z,w,h,depth,n){
 for(let i=0;i<n;i++){
  const t=i/n;
  b.box(x,y-t*h-.09,z+(i+.5)*depth/n,w,.18,depth/n+.015,'#b6a893');
  b.box(x,y-t*h-.02,z+(i+1)*depth/n,w+.046,.047,.046,'#decdb2')
 }
 for(let s of [-1,1]){
  let X=x+s*w*.5;
  b.bar(X,y-.039,z,X,y-h-.039,z+depth,.187,'#948572');
  parapet(b,X,y,z,X,y-h,z+depth,true)
 }
}
// Adapt each roof to the span of its bay. Cedar columns carry layered dougong brackets.
function greatHall(b,x,y,z,w,h,d,c,sign=true){
 const crimson='#9e3520',ebony='#431e18',gild='#cd9643',teal='#33736b';
 const n=w>2.4?7:5;
 b.box(x,y+h*.47,z,w*1.43,h*.98,d*1.25,'#46241d');
 for(let s of [-1,1]){
  for(let side=0;side<2;side++){
   let wide=side?d:w,m=side?3:n,span=wide*1.53/m;
   const block=(u,r,v,a,k,l,col)=>b.box(x+(side?s*(w*.725+r):u),y+v,z+(side?u:s*(d*.637+r)),side?l:a,k,side?a:l,col);
   for(let j=0;j<m;j++){
    let u=(j-m*.5+.5)*span;
    block(u,.008,h*.48,span*.96,h*.72,.045,crimson);
    block(u,.045,h*.526,span*.825,h*.487,.026,'#e6ad5d');
    for(let i=-2;i<=2;i++)block(u+i*.153*span,.069,h*.523,.018,h*.493,.015,ebony);
    for(let t of [.348,.461,.667])block(u,.068,h*t,span*.84,.014,.02,ebony);
    block(u,.064,h*.18,span*.65,h*.117,.039,'#6d2417');
    block(u,.086,h*.18,span*.59,h*.084,.022,crimson)
   }
   for(let j=0;j<=m;j++){
    let u=(j-m*.5)*span;
    block(u,.15,h*.46,.099,h*.91,.099,crimson);
    for(let i of [0,1,2])block(u,.15,.044+i*.044,.181-i*.024,.049,.181-i*.024,'#c6ac85');
    for(let i=0;i<4;i++)block(u,.15+i*.022,h*.846+i*.054,.128+i*.093,.052,.16+i*.053,[gild,teal,crimson,gild][i]);
    for(let a of [.173,.739])block(u,.15,h*a,.108,.027,.108,gild)
   }
   for(let j=0;j<3;j++)block(0,.148,h-.111+j*.064,wide*1.711,.063,.106,[teal,gild,ebony][j])
  }
 }
 if(sign){
  b.box(x,y+.889*h,z+d*.637+.27,.89,.277,.065,gild);
  b.box(x,y+.889*h,z+d*.637+.314,.823,.223,.032,'#163339');
  for(let i of [-1,0,1])b.box(x+.217*i,y+.889*h,z+d*.637+.333,.089,.088,.024,gild,0,.785)
 }
 eaves(b,x,y+h+.063,z,w,.212+w*.252,d,c);
 for(let s of [-1,1]){
  lantern(b,x+w*.628*s,y+h*.654,z+d*.638+.245,1.385);
  for(let k=0;k<4;k++){
   let X=x+s*w*(.981-k*.062);
   b.rock(X,y+h+.279+w*.029,z+d*(.977-k*.103),.046,.084,.057,gild,1)
  }
 }
}
function silkStall(b,x,y,z,w,c){
 for(let s of [-1,1])for(let d of [-1,1])b.cyl(x+w*s,y+.522,z+.43*d,.032,.038,1.05,timber,7);
 b.box(x,y+.227,z,w*2,.45,.79,'#683a24');
 b.box(x,y+.454,z,w*2+.133,.066,.868,'#b17b43');
 for(let i=0;i<10;i++){
  let a=x-w-.058+i*(w+.058)/5,q=a+(w+.058)/5,shade=i%2?c:'#eed6a3';
  b.quad([a,y+1.128,z-.55],[q,y+1.128,z-.55],[q,y+1.218,z],[a,y+1.218,z],shade);
  b.quad([a,y+1.218,z],[q,y+1.218,z],[q,y+.937,z+.574],[a,y+.937,z+.574],shade);
  b.quad([a,y+.937,z+.574],[q,y+.937,z+.574],[q,y+.827,z+.574],[a,y+.827,z+.574],shade);
  for(let j=0;j<3;j++)b.rock((q+a)*.5,y+.516,z+.18*j-.12,.072,.065,.068,i<3?'#d65421':i<6?'#7d9b35':'#db9631',1)
 }
}
function lotBuilding(id,done,theme,faction){
 const group=new T.Group(),b=new Batch(),{roof:roofTint,tile,stone,accent}=theme;
 const [x,z,y,turn]=cityLots[id];group.position.set(x,y,z);group.rotation.y=turn;
 const w=[2.452,2.96,2.23,3.86,1.97,2.06,2.297][id],d=[1.727,1.95,1.784,2.16,1.86,1.339,1.57][id];
 marble(b,0,0,0,w,d,stone);
 if(id===0){
  pavilion(b,0,0,-.765,1.86,.839,.955,tile);
  silkStall(b,-1.261,0,.617,.81,accent);
  silkStall(b,.942,0,.739,.867,done?'#296951':'#8e6c41');
  if(done){
   greatHall(b,0,1.116,-.765,1.472,.82,.797,roofTint);
   for(let s of [-1,1]){
    b.cyl(s*2.147,1.07,.107,.035,.048,2.14,timber,8);
    for(let j=0;j<4;j++)lantern(b,s*2.147,1.959-j*.359,.107,1.11)
   }
  }
 }else if(id===1){
  b.cyl(0,.017,.387,1.385,1.42,.045,'#776453',48);
  b.cyl(0,.045,.387,1.287,1.298,.037,'#ceac78',48);
  if(done)greatHall(b,0,0,-.954,2.67,1.447,1.081,roofTint);
  else pavilion(b,0,0,-1.029,1.417,.703,.789,tile);
  for(let s of [-1,1]){
   b.bar(s*1.748,.079,.672,s*1.748,.71,.672,.091,timber);
   b.rock(1.748*s,.721,.672,.413,.412,.273,'#aa371f',2);
   b.rock(1.748*s,.721,.824,.382,.379,.154,'#e4bd83',2);
   for(let j=0;j<16;j++){
    let a=j*tau/16;b.rock(s*1.748+.319*cos(a),.721+.319*sin(a),.917,.026,.026,.026,bronze,1)
   }
  }
 }else if(id===2){
  pavilion(b,0,.013,-.525,1.834,1.013,1.117,done?'#25635c':tile);
  if(done){
   pavilion(b,.39,1.343,-.584,1.156,.825,.85,roofTint);
   for(let i=-2;i<=2;i++)b.cyl(i*.34,1.485,.549,.052,.091,.27,bronze,9)
  }
  for(let j=-2;j<=2;j++)for(let i=0;i<2;i++){
   b.box(j*.681,.094,.612+i*.599,.609,.167,.49,'#8b532f');
   for(let k=0;k<6;k++)b.rock(j*.681+.169*sin(k),.254,.624+i*.599+.134*cos(k),.112,.169,.102,k%2?'#448444':'#97a64d',1)
  }
 }else if(id===3){
  marble(b,0,.366,-.105,3.53,1.759,stone);
  greatHall(b,0,.366,-.154,3.43,1.588,1.921,roofTint);
  if(done){
   greatHall(b,0,2.439,-.22,2.748,1.197,1.563,roofTint);
   eaves(b,0,4.113,-.218,2.122,.903,1.242,roofTint);
   b.cyl(0,5.215,-.218,.014,.086,.544,bronze,10)
  }
  for(let s of [-1,1]){
   parapet(b,s*1.364,.366,1.618,s*3.397,.366,1.618,true);
   parapet(b,s*3.489,.366,1.597,s*3.489,.366,-1.795,true);
   b.rock(1.544*s,.643,1.796,.159,.247,.138,bronze,2)
  }
  stairway(b,0,.366,1.651,2.412,.361,.62,4)
 }else if(id===4){
  sanctuary(b,faction,done,theme)
 }else if(id===5){
  for(let i of [-1,1]){
   const c=i>0?accent:'#936235';
   b.box(i*.921,.392,-.159,1.246,.751,1.243,'#d9b37c');
   eaves(b,i*.921,.771,-.159,.889,.597,.837,c);
   b.box(i*.921,.39,.466,.489,.772,.038,'#422d21');
   lantern(b,i*1.342,.652,.559,1)
  }
 }else{
  greatHall(b,0,0,-.186,1.992,1.121,1.215,tile);
  eaves(b,0,1.487,-.186,1.429,.583,.966,roofTint)
 }
 if(id!==3&&id!==4)stairway(b,0,0,d,1.208,.165,.318,2);
 if(id===1||id===3||id===5||id===6){
  for(let side of [-1,1]){
   let f=new Batch();pennant(f,me().id);
   const flag=put(f.mesh(surface('patina',{fabric:'pennant'})),side*(w-.22),.015,d-.238,group);
   flag.rotation.y=side===-1?PI:0;flag.scale.setScalar(id===3?1.264:.826)
  }
 }
 cityMesh(b,group);
 group.userData.lot=id;
 return group
}
function sanctuary(b,id,done,theme){
 const gold='#c98a3e',bone='#ecd5a1',teal=theme.roof;
 for(let i=0;i<3;i++)b.cyl(0,.091+i*.174,0,1.636-.109*i,1.715-.109*i,.172,i===1?gold:theme.stone,16);
 if(id===0){
  b.cyl(0,1.013,0,.947,1.16,1,bone,24);
  b.rock(0,1.467,0,.999,.939,.999,gold,4);
  for(let i=0;i<(done?10:4);i++)b.cyl(0,2.283+i*.168,0,.595-i*.051,.407-i*.035,.176,i%2?gold:bone,24);
  b.rock(0,done?4.096:3.127,0,.163,.232,.163,gold,2);
  for(let j=0;j<14;j++){
   let a=j*tau/14;b.rock(sin(a)*1.097,.892,cos(a)*1.097,.251,.467,.13,j%2?gold:bone,2,a)
  }
 }else if(id===3){
  const r=seed(320);
  for(let i=0;i<17;i++){
   let a=i*2.4,l=(.92+r())*(done?1.23:.74),X=sin(a)*l,Z=cos(a)*l,h=1.911+r()*1.7;
   plume(b,[[.53*sin(a),.372,.53*cos(a),.184],[.061,.991,-.086,.152],[.37*sin(a),1.62,.281*cos(a),.136],[X*.836,h-.528,Z*.898,.07],[X,h,Z,.016]],'#54322c',8,1,3);
   for(let j=0;j<18;j++){
    const q=j*2.399;
    b.rock(X+.29*sin(q),h+.401*r(),Z+.36*cos(q),.23,.156,.204,choose(['#ea8689','#bf6383','#e49aaa','#fbe4d1']),1,q)
   }
   if(i%2)lantern(b,X,h-.287,Z,.87)
  }
 }else if(id===4){
  for(let s of [-1,1]){
   plume(b,[[.725*s,.4,0,.572],[1.035*s,1.31,0,.413],[1.15*s,2.249,0,.245],[.813*s,3.02,0,.119],[.565*s,3.423,0,.008]],(t,k)=>t>.562?gold:'#413e37',19);
   b.cyl(s*1.04,1.406,0,.447,.468,.116,gold,12)
  }
  const q=done?1:.647;
  b.rock(0,1.936,0,.657*q,.657*q,.657*q,'#6abcd0',3);
  circlet(b,0,1.936,0,.846*q,.059,gold)
 }else{
  const levels=(done?6:3)+(id===1?1:0);
  for(let j=0;j<levels;j++){
   let w=1.632-.133*j,y=.522+j*.696;
   b.box(0,y+.284,0,w*1.135,.581,w*1.021,id===5?'#38232b':timber);
   for(let k=0;k<4;k++){
    let a=k*PI/2;
    for(let q=-2;q<=2;q++){
     let u=q*w*.191,r=w*(k%2?.571:.515);
     b.box(sin(a)*r+cos(a)*u,y+.349,cos(a)*r-sin(a)*u,w*.103,.284,.042,id===5?'#db6031':'#e6b068',a)
    }
   }
   eaves(b,0,y+.579,0,w,.504,w*.937,teal);
   if(id===5)for(let s of [-1,1])lantern(b,w*s,y+.527,w*.836,.86)
  }
  let h=1.017+levels*.696;
  b.cyl(0,h+.361,0,.008,.098,.861,gold,10);
  for(let j=0;j<5;j++)b.rock(0,h+.16+j*.107,0,.149-j*.021,.048,.149-j*.021,gold,1)
 }
}
function townBridge(b,z,height,radius,covered){
 const x=bends(z),span=breadth(z)+.758;
 const point=(i,d,y=0)=>[x+span*i/12,height+(1-(i/12)**2)*radius+y,z+d];
 for(let i=-12;i<12;i++){
  b.quad(point(i,-.647),point(i,.647),point(i+1,.647),point(i+1,-.647),i%2?'#c5b399':'#b9a990');
  for(let s of [-1,1]){
   let q=.649*s,t=i/12,u=(i+1)/12;
   b.quad(point(i,q),point(i+1,q),point(i+1,q,-.208-.61*u**4),point(i,q,-.208-.61*t**4),i%2?'#978a7b':'#837a6e');
   b.bar(...point(i,q,.254),...point(i+1,q,.254),.052,vermilion);
   b.bar(...point(i,q,.097),...point(i+1,q,.097),.034,bronze);
   if(i%2===0)b.cyl(...point(i,q,.163),.033,.041,.334,timber,7);
   if(i%4===0)lantern(b,...point(i,q,.384),.641)
  }
 }
 if(covered){
  for(let s of [-1,1])for(let d of [-1,1])b.cyl(x+s*.796,height+radius+.588,z+d*.514,.05,.063,1.324,timber,10);
  eaves(b,x,height+radius+1.184,z,1.238,.518,.951,slate)
 }
}
function streetSurface(t){
 let landmass=new T.PlaneGeometry(75,65,260,240);landmass.rotateX(-PI*.5);
 let p=landmass.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,townGround(p.getX(i),p.getZ(i)));
 landmass.computeVertexNormals();
 let turf=new T.Mesh(landmass,surface('hillside',{vertexColors:false}));
 turf.receiveShadow=true;stage.add(turf);t.turf=turf;
 const b=new Batch();
 // Paved paths follow the changing slope, including the landing at each end of a bridge.
 function path(points,w){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>vec(x,0,z)));
  let N=Math.ceil(curve.getLength()/.392),side=Math.ceil(w/.44);
  function at(i,u){
   const k=i/N,a=curve.getPoint(k),v=curve.getTangent(k);
   let x=a.x+v.z*u*w,z=a.z-v.x*u*w;
   return [x,townGround(x,z)+.044,z]
  }
  for(let j=0;j<N;j++)for(let i=0;i<side;i++){
   const u=i/side-.5,v=(i+1)/side-.5-.008;
   b.quad(at(j,u),at(j+.984,u),at(j+.984,v),at(j,v),choose(['#9f9481','#ada18c','#b4a795','#ab9b8b','#bcab8f']))
  }
 }
 path([[-15,6.561],[-12,6.2],[-7.9,5.686],[-4.82,4.973],[-3.139,2.33],[-2.846,.6],[-3.93,-2.671],[-6.73,-4.47],[-8.848,-3.533],[-12.34,-2.75]],1.31);
 path([[3.8,17.75],[3.75,11.6],[2.76,8.81],[4.03,5.02],[3.819,2.941],[3.676,.6],[3.203,-1.374],[2.5,-3.9]],1.74);
 path([[4.056,4.566],[5.634,6.418],[8.82,6.784],[10.937,4.854],[10.597,1.84],[8,1.762],[5.117,1.813],[3.592,1.34]],1.01);
 for(let [z,h,r,covered] of [[.985,.395,.532,false],[6.85,.395,.428,true],[-4.018,1.423,.287,false]]){
  townBridge(b,z,h,r,covered);
  for(let s of [-1,1]){
   let x=bends(z)+s*(breadth(z)+.712);
   path([[x,z],[x+1.04*s,z],[x+2.09*s,z-s*.319]],1.26)
  }
 }
 stairway(b,3.025,2.626,-4.455,2.132,2.231,3.164,23);
 stairway(b,-8.745,2.311,-4.049,1.528,1.911,2.87,17);
 cityMesh(b);
 const water=new T.PlaneGeometry(95,95);water.rotateX(-PI/2);
 const lake=t.id===5?'vec3(.119,.018,.038)':'vec3(.009,.146,.154)';
 t.reflect=new T.WebGLRenderTarget(702,438);t.mirrorEye=new T.PerspectiveCamera();
 const mat=new T.ShaderMaterial({
  uniforms:{mirror:{value:t.reflect.texture},resolution:{value:new T.Vector2()},seasonTime:breeze,noiseMap:{value:survey[4]},light:{value:1}},
  vertexShader:`varying vec3 world;void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 world;uniform float seasonTime,light;uniform sampler2D mirror;uniform vec2 resolution;uniform sampler2D noiseMap;
  void main(){
   vec2 p=world.xz;float t=seasonTime*.065;
   vec2 n=texture2D(noiseMap,p*vec2(.144,.32)+vec2(t*.34,-t)).xy-.5;
   n+=.41*(texture2D(noiseMap,p*vec2(.61,.73)+vec2(t,-t*.7)).xy-.5);
   vec3 v=normalize(cameraPosition-world);
   vec3 a=normalize(vec3(n.x*.88,1.,n.y*.88));
   float sun=pow(max(0.,dot(normalize(vec3(-.35,.64,-.43)+v),a)),125.);
   float fres=pow(1.-max(0.,dot(a,v)),2.);
   float foam=abs(p.x+2.68-3.21*cos((p.y+.55)*.273))-1.43-.218*sin(p.y*.92)-.28*cos(p.y*.46)-max(0.,p.y-4.)*.25;
   vec3 base=mix(${lake},vec3(.166,.452,.389),clamp(.31+.21*foam+n.y,.01,.99));
   base+=smoothstep(-.25,.09,foam+n.x*.34)*vec3(.24,.28,.22);
   vec2 uv=gl_FragCoord.xy/resolution;
   vec3 reflectColor=texture2D(mirror,vec2(1.-uv.x,uv.y)+n*vec2(.024,.058)).rgb;
   vec3 lakeColor=(base+fres*vec3(.21,.29,.31)+sun*vec3(.98,.87,.56))*light;
   gl_FragColor=vec4(mix(lakeColor,reflectColor,.26+fres*.437),1.);
   #include <colorspace_fragment>
  }`
 });
 t.water=mat;t.stream=new T.Mesh(water,mat);stage.add(t.stream)
}
function riverVillage(t){
 const {theme,id}=t,b=new Batch(),cliff=new Batch(),rock=new Batch(),{plant,flush}=nursery();
 function peak(x,z,w,h){
  outcrop(cliff,x,-.71,z,w,h,w*.81,16,.115);
  for(let j=0;j<7;j++){
   let a=j*2.4;
   outcrop(cliff,x+w*.66*sin(a),-.73,z+w*.71*cos(a),w*.536,h*(.3+rand()*.68),w*.461,12);
   plant(x+w*.321*sin(a),h*.919-1.13,z+w*.31*cos(a),2+rand()*2,0)
  }
 }
 for(let i=0;i<49;i++){
  let a=i/49*tau,d=32+rand()*31;
  peak(d*cos(a),d*sin(a),4.5+rand()*5,9+rand()*21)
 }
 for(let i=0;i<25;i++){
  let a=i/25*tau,d=24+rand()*7;
  peak(d*cos(a),d*sin(a),2.8+rand()*2.4,6+rand()*7.3)
 }
 // Two uneven riverside streets continue between the wooded slopes.
 for(let i=0;i<46;i++){
  let back=i<16,x=back?-22+i*2.91:(i%2?1:-1)*(13.9+rand()*4.85),z=back?-11.97-2.5*rand():-12.7+(i-16)*.94;
  if(Math.abs(x-bends(z))<2.65)continue;
  let y=townGround(x,z),w=.816+rand()*.838,h=.81+rand()*.49;
  b.box(x,y-1.14,z,w*1.56,2.31,w*1.19,'#918477');
  pavilion(b,x,y,z,w,h,w*.782,theme.tile,false);
  if(i%4===0)pavilion(b,x,y+h+.316,z,w*.78,h*.76,w*.589,theme.roof,false);
  for(let j=0;j<3;j++)plant(x+w*(rand()*3.83-1.911),y-.57,z+1.18+rand()*1.46,2.126+rand()*2.891,choose(theme.leaf))
 }
 for(let j=0;j<100;j++){
  let x=rand()*41-20.5,z=rand()*32-19;
  if(Math.abs(x)<13.21&&z>-11.16&&z<17.68||Math.abs(x-bends(z))<breadth(z)+.7)continue;
  const y=townGround(x,z);
  plant(x,y-.148,z,1.51+rand()*4.84,choose(theme.leaf))
 }
 // The waterfall is visible through a break in the backdrop.
 const lip=bends(-12);
 peak(lip-2.94,-15.6,3.017,9.323);peak(lip+2.652,-15.156,2.367,8.153);
 outcrop(cliff,lip,-1.23,-15.05,2.648,7.468,2.774,16);
 // Curving water sheets peel away from a rock ledge in staggered ribbons.
 for(let i=0;i<14;i++){
  const h=i%2?5.8:6.2;
  outcrop(cliff,lip+rand()*4.3-2.15,-.4,-12.912-rand()*.9,.94,h+rand()*.55,1.14,11)
 }
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let z=-11.261+j*.519,x=lip+s*(1.21+j*.123);
  outcrop(cliff,x,-.24,z,.531+rand()*.673,1.39+rand()*2.39,.858,12,.36);
  for(let i=0;i<4;i++)outcrop(rock,x-s*.518+rand()*.219,-.091,z,.267,.157+rand()*.47,.271,8)
 }
 for(let i=0;i<7;i++){
  const u=i/6,offset=(u-.5)*1.85,depth=-11.982+rand()*.284;
  const falls=new T.PlaneGeometry(1,1,9,35),att=falls.attributes.position;
  for(let j=0;j<att.count;j++){
   let a=att.getX(j),v=.5-att.getY(j),y=6.141-6.22*v**1.83;
   att.setXYZ(j,lip+offset*(.75+v*.48)+a*(.283+.281*v)+.022*sin(36*u+v*12),y,depth+v*2.576+.031*sin(a*8+i))
  }
  falls.computeBoundingSphere();
  const cascade=new T.Mesh(falls,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{clock:breeze,band:{value:i*13.5},dusk:t.dusk},vertexShader:`
    varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:worldFragment+`
    uniform float clock,band,dusk;varying vec2 st;
    void main(){
     vec2 uv=vec2(st.x+band,st.y+clock*.61);
     float spray=groundNoise(uv*vec2(24.,13.))*.46+groundNoise(uv*vec2(6.,3.))*.54;
     float strands=groundNoise(vec2(st.x*14.+band,st.y*2.+clock*.77));
     float alpha=smoothstep(.01,.282,min(st.x,1.-st.x)+.093*spray);
     vec3 c=mix(vec3(.102,.227,.212),vec3(.85,.962,1.),spray*.73+strands*.45);
     gl_FragColor=vec4(c*(1.-dusk*.758),alpha*(.47+spray*.738));
     #include <colorspace_fragment>
    }`}));
  stage.add(cascade)
 }
 const spray=[];
 for(let i=0;i<295;i++)spray.push(lip+rand()*2.9-1.45,rand(),-9.58+rand()*1.23);
 const mist=new T.BufferGeometry();mist.setAttribute('position',new T.Float32BufferAttribute(spray,3));
 const cloud=new T.Points(mist,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock:breeze,dusk:t.dusk},
  vertexShader:`uniform float clock;varying float opacity;
   void main(){
    vec3 p=position;float u=fract(p.y+clock*(.38+.17*fract(p.z*6.)));
    p.x+=sin(p.z*5.+p.y)*.46*u;p.z+=u*.815;p.y=u*u*.866;
    opacity=.21*(1.-u);vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_PointSize=780./max(.23,-eye.z);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`uniform float dusk;varying float opacity;
   void main(){float v=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(vec3(.83,.943,.98)*(1.-dusk*.73),opacity*v);
    #include <colorspace_fragment>
   }`}));
 stage.add(cloud);
 for(let s of [-1,1]){
  for(let j=0;j<126;j++){
   let z=-11+rand()*26,x=bends(z)+s*(breadth(z)+rand()*.37),w=.09+.205*rand();
   outcrop(rock,x,-.113,z,w,w*.96+.092,w*.83,7);
   if(j%3===0)for(let k=0;k<11;k++){
    let X=x-s*.236+.19*rand(),Z=z+.19*rand();
    b.tri([X,-.045,Z],[X+.031,0,Z],[X+.17*rand(),.232+rand()*.37,Z+.121*sin(k)],k%2?'#8c983d':'#62824c')
   }
  }
 }
 for(let [x,z,h,k] of [[-11.8,-4.6,3.6,0],[-7.04,-3.633,2.43,3],[-10.816,-1.88,3.878,2],[-3.104,-2.52,1.956,0],[-9.49,1.024,2.417,0],[-4.904,1.721,1.921,2],[-5.017,4.41,1.447,3],[-1.011,4.342,2.194,0],[4.81,4.063,2.384,3],[2.44,-1.37,1.748,1],[.031,-4.643,3,0],[7.86,-4.823,3.12,3],[11,1.051,3.024,2],[5.04,7.737,3.33,2],[-7.723,7.948,2.127,3],[10.76,6.14,4.513,0],[-9.56,10.22,3.142,0],[.219,11.381,1.637,3],[10.852,-6.148,3.94,0],[.361,-8.66,4.6,2],[6.7,-9.117,3.75,1]]){
  let y=townGround(x,z);
  plant(x,y-.116,z,h,id===3?3:id===5?choose(theme.leaf):k);
  for(let j=0;j<11;j++){
   let X=x+.786*cos(j*2.4)*rand(),Z=z+.744*sin(j*2.4)*rand();
   b.rock(X,townGround(X,Z)+.044,Z,.241,.081+rand()*.218,.201,choose(['#51642f','#81913c','#89944a','#486551']),1);
   if(j%3===2)for(let v=0;v<6;v++)b.rock(X+.161*cos(v),townGround(X,Z)+.257,Z+.175*sin(v),.043,.049,.052,theme.blossom,0)
  }
 }
 for(let i=0;i<2;i++){
  const x=i?-13.86:10.814,z=i?-10.662:-7.236,y=townGround(x,z);
  b.box(x,y-.764,z,2.666,1.79,2.61,theme.stone);
  if(i)greatHall(b,x,y,z,1.511,1.04,1.194,theme.tile,false);
  else ridgeMark(t,b,x,y+.134,z,plant)
 }
 // Lanterns along the quays, and a garland crossing the market.
 for(let [x,z] of [[-4.437,3.387],[-4.729,4.93],[-2.135,2.557],[3.036,2.011],[3.238,4.875],[3.414,6.237],[2.383,.23],[4.51,-1.254],[1.551,-1.249],[-3.148,.114],[-7.733,-2.093],[-.357,4.127],[6.34,1.971],[8.62,2.202]]){
  let y=townGround(x,z);
  b.cyl(x,y+.691,z,.031,.049,1.441,timber,9);
  b.box(x,y+1.37,z,.66,.052,.062,timber);
  for(let s of [-1,1])lantern(b,x+.238*s,y+1.148,z,1.209)
 }
 for(let j=0;j<3;j++){
  let x=-9.434+j*1.901,z=5.713-j*.36;
  b.cyl(x,1.563,z,.033,.043,2.422,timber);
  if(j<2)for(let k=0;k<5;k++){
   const at=i=>[x+i*.38,2.69-.207*sin(i*PI/5),z-i*.072];
   b.bar(...at(k),...at(k+1),.017,timber);
   const [X,Y,Z]=at(k);lantern(b,X,Y-.142,Z,.812)
  }
 }
 if(id===1)for(let j=0;j<4;j++){
  const x=j%2?12+j:-9-j,z=-17+j*.6,y=7+.973*j;
  b.cyl(x,y-.981,z,1.809,.021,2.087,'#5f695b',11);
  tower(b,x,y,z,1.243,2,theme.roof,1);
  plant(x+1,y,z,1.922,3)
 }
 lampFleet(t);quays(t,b,plant);
 flush();cityMesh(b);cityMesh(cliff,stage,surface('stone'));cityMesh(rock,stage,surface('stone'));
 for(let j=0;j<4;j++){
  let z=[4.074,-1.332,9.31,-7.412][j],x=bends(z)+(j%2?-.483:.197);
  let boat=new Batch();
  for(let s of [-1,1]){
   const rail=i=>.126+.186*(2*i/12-1)**4;
   for(let i=0;i<12;i++){
    const edge=q=>[s*.307*(1-.95*(q/6-1)**2),rail(q),q*.149-.894];
    boat.quad(edge(i),edge(i+1),[0,-.133,(i+1)*.149-.894],[0,-.133,i*.149-.894],timber);
    boat.bar(...edge(i),...edge(i+1),.032,bronze)
   }
   boat.cyl(s*.239,.315,-.14,.016,.016,.521,timber,7)
  }
  boat.box(0,.113,0,.373,.054,1.015,'#8e6237');
  for(let i=0;i<10;i++){
   let edge=(k,l)=>[.337*cos(k*PI/10),.479+.196*sin(k*PI/10),l];
   boat.quad(edge(i,.268),edge(i,-.492),edge(i+1,-.492),edge(i+1,.268),i%2?'#bb8140':'#9a6937')
  }
  lantern(boat,0,.358,.561,.655);
  let m=put(boat.mesh(),x,0,z);m.rotation.y=.597*sin(z*.241);
  t.boats.push(m)
 }
 const petals=new T.BufferGeometry(),dots=[];
 for(let i=0;i<495;i++)dots.push(rand()*29-14,rand()*8,rand()*23-11);
 petals.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 t.petals=new T.Points(petals,new T.PointsMaterial({size:.038,color:theme.blossom,opacity:.724,transparent:true,depthWrite:false}));
 stage.add(t.petals)
}

// Timber jetties and a water-powered mill mark the lower reach of the river.
function quays(t,b,plant){
 const slate=t.theme.tile;
 function house(x,z,w,angle,levels,style){
  const home=new Batch(),y=townGround(x,z),d=w*.745,h=.847;
  home.box(0,y-1.06,0,w*1.67,2.12,d*1.673,'#857c71');
  for(let j=0;j<levels;j++){
   let base=y+j*1.086;
   home.box(0,base+.415,0,w*1.518,h,d*1.414,j%2?'#d4c6a3':style?'#924029':'#e7d6ad');
   for(let s of [-1,1]){
    let r=s*d*.733;
    for(let k=-2;k<=2;k++)home.box(k*.371*w,base+.39,r,.056,.918,.053,timber);
    for(let k=-1;k<=1;k++){
     home.box(k*.463*w,base+.425,r,.313*w,.392,.105,timber);
     home.box(k*.463*w,base+.425,r+.06*s,.257*w,.304,.035,'#e4a459');
     for(let v=-1;v<=1;v++)home.box((k*.463+.069*v)*w,base+.425,r+.084*s,.014,.308,.023,timber)
    }
    home.box(0,base+.147,r,w*1.515,.07,.091,timber);
    if(!j)lantern(home,s*w*.679,base+.634,d*.843,.867)
   }
   eaves(home,0,base+h,0,w,.396*w,d,j?slate:'#3c4749',w>1.05)
  }
  let m=home.mesh(surface('patina'));put(m,x,0,z);m.rotation.y=angle
 }
 for(let args of [[-11.471,.17,1.124,.418,2,0],[-11.4,2.675,1.426,.86,1,1],[-11.651,4.99,1.285,1.274,2,0],
 [-9.417,8.287,1.178,1.67,1,0],[-10.84,9.45,1.072,1.74,1,0],[9.263,8.437,1.293,-2.76,1,0],[6.9,8.858,1.121,-2.69,1,1],[5.296,10.5,1.06,-2.338,2,0],[1.68,10.147,1.31,-1.139,1,0],
 [-1.71,-6.854,1.14,.51,1,0],[-.014,-8.389,.878,.367,1,1],[8.39,-4.179,1.08,-.666,1,0],[10.595,-3.73,1.222,-.98,2,0],[11.081,3.156,1.111,-.944,1,0]])house(...args);
 const wheel=new Batch();
 for(let j=0;j<24;j++){
  const a=j*tau/24,edge=(u,z,d=1)=>[sin(u)*.924*d,cos(u)*.924*d,z];
  for(let s of [-1,1]){
   let z=s*.183;
   wheel.bar(...edge(a,z),...edge(a+tau/24,z),.065,timber);
   if(j%3===0)wheel.bar(0,0,z,...edge(a,z),.055,'#9e6338');
   wheel.rock(...edge(a,z),.041,.041,.041,bronze,1)
  }
  wheel.box(...edge(a,0,1.017),.189,.051,.491,'#81492d',0,-a)
 }
 wheel.bar(0,0,-.323,0,0,.327,.168,'#9b6e40');
 t.wheel=put(wheel.mesh(),-2.246,.868,8.962);
 for(let s of [-1,1]){
  b.bar(-2.592,.05,8.962+.348*s,-2.246,.879,8.962+.348*s,.097,timber);
  b.bar(-1.88,.05,8.962+.348*s,-2.246,.879,8.962+.348*s,.097,timber);
  b.bar(-2.246,.859,8.962+.348*s,-.435,.859,8.962+.348*s,.086,timber)
 }
 function dock(x,z,dir){
  for(let j=0;j<20;j++){
   const X=x+j*.138*dir;
   b.box(X,.307,z,.135,.071,1.193+rand()*.059,choose(['#845333','#9c6842','#905f38']));
   if(j%6===0)for(let s of [-1,1]){
    b.cyl(X,.103,z+.518*s,.065,.06,.782,timber,9);
    b.cyl(X,.467,z+.518*s,.074,.073,.039,bronze,10)
   }
  }
  for(let i=0;i<3;i++){
   let X=x+(i%2)*.364*dir;
   b.cyl(X,.538,z+i*.126,.201,.178,.427,'#91603b',13);
   for(let y of [.421,.678])b.cyl(X,y,z+i*.126,.209,.209,.028,'#443628',13)
  }
 }
 dock(-.08,8.103,-1);dock(-9.651,9.914,1);
 for(let j=0;j<15;j++){
  let z=7.71+j*.17;
  b.box(.529,.372,z,.699,.06,.162,'#90734d')
 }
 for(let i=0;i<42;i++){
  const x=rand()*9-1.48,z=rand()*3.17+7.717;
  if(x<1||x>4.38)continue;
  let y=townGround(x,z);
  for(let j=0;j<4;j++)b.rock(x+.231*cos(j),y+.059,z+.241*sin(j),.136,.129,.154,choose(['#56812c','#95a62e','#687c33']),1)
 }
 plant(10.87,townGround(10.87,9.48),9.48,2.967,1);
 plant(-11.488,.33,7.557,3.446,0);
 for(let i=0;i<8;i++){
  let a=i*.231,x=7.624+cos(a)*.933,z=-5.284+sin(a)*.745;
  b.rock(x,townGround(x,z),z,.445,.351,.487,'#757367',1)
 }
}

// High ground across the gorge carries a different silhouette in each domain.
function ridgeMark(t,b,x,y,z,plant){
 const golden='#c99443',pale='#f0d18a';
 if(t.id===0){
  tower(b,x,y,z,1.31,2,t.theme.roof,1.069);
  for(let j=0;j<2;j++)circlet(b,x,y+3.64,z,1.064+j*.147,.043,golden);
  for(let i=0;i<8;i++){
   const a=tau*i/8;
   b.bar(x,y+3.64,z,x+1.184*cos(a),y+3.64+1.184*sin(a),z,.056,golden);
   b.rock(x+1.248*cos(a),y+3.64+1.248*sin(a),z,.059,.15,.056,pale,1,0,a-PI/2)
  }
  b.rock(x,y+3.64,z,.203,.203,.176,pale,2)
 }else if(t.id===1){
  const hill=new Batch();
  for(let j=0;j<23;j++){
   const a=j*2.4,r=1.13*Math.sqrt(j/23),l=(1.918-r)*(.693+rand()*.467);
   hill.cyl(x+r*cos(a),y+2.12-l*.5,z+r*sin(a),.596,.03,l,'#977d6b',7)
  }
  cityMesh(hill,stage,surface('stone'));
  pavilion(b,x,y+2.11,z,1.577,.972,1.111,t.theme.roof);
  eaves(b,x,y+3.45,z,1.045,.461,.909,t.theme.roof);
  plant(x+1.21,y+2.082,z+.157,1.965,3);
  for(let i=0;i<7;i++){
   let a=i*.618;
   b.box(x+sin(a)*2,y+.19+.279*i,z+cos(a)*2,.769,.102,.532,'#bfb398',a)
  }
 }else if(t.id===2){
  for(let d of [-1,1]){
   const X=x+1.077*d;
   b.cyl(X,y+1.617,z,.041,.065,3.263,timber,10);
   b.box(X,y+3.098,z,.984,.059,.073,golden);
   for(let j=0;j<24;j++){
    const at=(i,u)=>[X+.417*u+.105*sin(i*.24),y+3.068-i*.094+.162*Math.abs(u)*(i/24)**6,z+.112*cos(i*.47+u)];
    for(let i=-5;i<5;i++)b.quad(at(j,i/5),at(j,(i+1)/5),at(j+1,(i+1)/5),at(j+1,i/5),i===-5||i===4||j===21||Math.abs(Math.abs(i+.5)+Math.abs(j-9)*.41-2.68)<.41?golden:'#a7271d')
   }
  }
  tower(b,x,y,z,1.154,4,t.theme.roof,1.269)
 }else if(t.id===3){
  const start=y+.27;
  for(let i=0;i<3;i++){
   const X=x+i*.143-.41;
   b.cyl(X,y+1.46,z,.063,.166,2.921,'#56272f',9);
   plant(X,start+1.56,z,3.66+i*.51,3)
  }
  for(let i=0;i<15;i++){
   let a=i*2.4;
   b.bar(x+1.271*sin(a),y+3.58,z+1.051*cos(a),x+1.271*sin(a),y+2+.654*sin(3*a),z+1.051*cos(a),.019,'#bf5324');
   lantern(b,x+1.271*sin(a),y+1.952+.654*sin(a*3),z+1.051*cos(a),1.228)
  }
 }else if(t.id===4){
  const model=troop(4,5);
  model.traverse(m=>{if(m.isMesh){m.material.dispose();m.material=new T.MeshStandardMaterial({color:'#a39061',metalness:.4,roughness:.528,side:T.DoubleSide})}});
  put(model,x,y+.276,z);model.scale.setScalar(2.099);model.rotation.y=-1.035;
  b.cyl(x,y+.138,z,1.411,1.556,.286,'#655d44',10)
 }else{
  for(let s of [-1,1]){
   b.cyl(x+s*.991,y+1.633,z,.231,.371,3.263,'#342637',8);
   b.cyl(x+s*.991,y+3.432,z,.019,.292,.458,golden,8);
   for(let i=0;i<3;i++)b.cyl(x+s*.991,y+2.598+i*.198,z,.266,.277,.091,golden,8)
  }
  for(let j=0;j<17;j++){
   const u=j/16;
   b.rock(x+1.571*u-.786,y+2.88-.572*sin(PI*u),z,.085,.058,.044,'#9b7f53',1)
  }
  circlet(b,x,y+1.35,z,.885,.089,'#8c642e');
  b.rock(x,y+1.35,z,.516,.733,.482,'#ff5724',2)
 }
}
function lampFleet(t){
 const lights=new Batch(),r=seed(420);
 for(let i=0;i<43;i++){
  let z=-7.86+19.579*r(),x=bends(z)+(.5-r())*breadth(z)*1.459;
  if((Math.abs(z-9.31)<1.05||Math.abs(z-4.07)<.74)&&Math.abs(x-bends(z))<.533)continue;
  const size=.64+r()*.51;
  lights.cyl(x,.052,z,size*.12,size*.069,.083,'#8c3629',8);
  lights.cyl(x,.133,z,.061*size,.061*size,.118,'#ff9146',8);
  lights.rock(x,.211,z,.021,.045,.021,'#ffdd9a',1)
 }
 t.fleet=cityMesh(lights);t.fleet.castShadow=false;
}
