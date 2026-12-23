'use strict';
// The showcase uses the practice arena. No world saves or combat rules are modified.
let spellShow=null;
const spellBook=[
 ["清心咒","净化","4","移除友队一项负面状态，优先解除禁攻和定身"],
 ["金钟罩","护盾","7","友队获得 25＋8P 点护盾，最多保留两轮"],
 ["甘露法雨","治疗","10","全体友军各恢复 12＋4P 点生命"],
 ["狮子吼","牵制","14","目标及相邻敌队本轮不能反击"],
 ["万佛朝宗","守护","21","净化全军各一项异常，本轮全军受到的部队伤害降低 30%"],
 ["引雷符","攻击","5","对一队造成 18＋7P 点伤害"],
 ["御风诀","加速","6","友队下次移动可多走 2 格，可越过障碍，落点须为空"],
 ["五雷正法","范围","11","目标受到 30＋9P 点伤害，相邻敌队受到一半"],
 ["天罡剑阵","布阵","15","选三个相连空格，持续两轮。敌队首次踏入时受到 35＋8P 点伤害，每队限一次"],
 ["九霄雷劫","连锁","23","首队受到 64＋14P 点伤害，向距离两格内最近的未命中敌队跳跃两次，每跳保留 70%"],
 ["破甲诀","削弱","4","目标下次受到部队攻击时额外承受 10＋3P 点伤害"],
 ["听风辨位","远射","6","友队下一次远射增伤 30%，且击退一格，受阻则原地停留"],
 ["借力打力","反击","9","友队本轮额外获得一次反击机会，反击增伤 25%"],
 ["剑气纵横","直线","13","以友队为起点，向一个正方向发出三格剑气，对路径敌队各造成 32＋8P 点伤害"],
 ["万剑归宗","进攻","18","全军本轮主动攻击额外造成 15＋4P 点伤害，首个近战攻击不受反击，额外伤害每队限一次"],
 ["缠丝术","迟缓","4","敌队下次移动减少 2 格，至少保留 1 格"],
 ["狐火","持续伤害","7","立即造成 12＋4P 点伤害，目标下次行动结束再受等量伤害"],
 ["蜃楼幻影","幻术","10","友队下次受到的远射伤害降低 75%，至下轮结束失效"],
 ["颠倒乾坤","移位","14","交换两支相距不超过 3 格的敌队，行动顺序不变"],
 ["镜花水月","控场","20","指定一支本轮尚未行动的敌队移到队尾，该队及相邻敌队本轮攻击伤害降低 25%"],
 ["追猎印","标记","4","友队攻击被标记者时，若另有友队紧邻目标，额外造成 8＋3P 点伤害，持续一轮"],
 ["磐石皮","守护","6","友队两轮内免疫强制位移，近战减伤 20%"],
 ["虎啸山林","威慑","10","一支友队身旁的敌人各向外退一格，受阻者承受 24＋6P 点伤害"],
 ["踏地震岳","范围","14","友队相邻敌人各受 36＋8P 点伤害，下次移动减少 1 格"],
 ["百兽朝王","冲锋","19","本轮友队每移动一格，随后近战伤害提高 10%，每队上限 30%，移动至少三格免反击"],
 ["噬魂灯","吸取","5","对一队造成 14＋5P 点伤害，生命缺口最大的友队恢复实际伤害的一半"],
 ["阴风蚀骨","削弱","7","敌队接下来两次攻击伤害降低 20%"],
 ["黄泉锁","禁锢","10","敌队下次不能移动或被移位，仍可攻击和反击"],
 ["无常索命","收割","14","造成 36＋9P 点伤害，目标剩余生命低于初始一半则伤害提高 50%"],
 ["幽冥夜行","消耗","22","所有敌队受到 24＋6P 点伤害，每支友队获得实际总伤害 10% 的护盾，持续两轮"],
 ["灵光指","攻击","4","一道灵光直击敌队，造成 12＋5P 点伤害"]
];
// Normalized accent times shared by the renderer and tools/spell-sounds.cjs.
const spellBeats=[
 [.34,.58],[.37,.58],[.24,.46,.64],[.24,.39,.54],[.27,.47,.67],
 [.255],[.32,.52],[.19,.295,.4,.505,.61],[.49,.55,.61],[.19,.373,.556],
 [.22,.35,.48],[.27,.48],[.23,.43,.57],[.19,.32,.45],[.42,.54,.66],
 [.26,.47,.62],[.31,.58,.74],[.31,.57],[.26,.46,.67],[.24,.49,.65],
 [.14,.2,.26],[.32,.51],[.26,.46],[.28,.47,.6],[.26,.42,.58],
 [.32,.64],[.29,.48],[.25,.46,.61],[.19,.32,.45],[.26,.49,.68],[.29]
];
const spellPeriod=id=>id%5===4?3520:2820;
const spellMotion=1.18;
function openSpellShow(){
 if(spellShow||screenEl.hidden)return;
 practice(2);
 stage.getObjectByName('ArenaRocks').visible=false;
 stage.fog.color.set('#1c384b');
 for(const obj of stage.children){
  if(obj.isHemisphereLight){obj.color.set('#b2d5ff');obj.groundColor.set('#8191ac');obj.intensity=.82}
  if(obj.isDirectionalLight){obj.color.set('#ffe1be');obj.intensity=1.28}
 }
 const rim=new T.DirectionalLight('#9ecbff',1.44);
 rim.position.set(2,1.4,-4);stage.add(rim);
 const fill=new T.PointLight('#ffc995',8,6);
 fill.position.set(-1.8,2.6,2.7);stage.add(fill);
 hud.innerHTML=tags.innerHTML='';markers=[];tiles.forEach(t=>t.visible=false);
 for(const m of chars){m.visible=false;m.userData.halo.visible=false}
 const party=[chars[0],chars[1],chars[2]];
 const root=document.createElement('div');
 root.className='spellShow';
 root.innerHTML=`<header><strong>法术演示</strong><div>${gameAudio.button()}<button class="exitShow">返回</button></div></header>
 <section><nav></nav><div class="spellPicks"></div><p></p></section>`;
 document.body.appendChild(root);
 let i=0,school=0,start,art,cycle,firstFrame;
 function close(){
  gameAudio.silenceCast();root.remove();spellShow=null;leavePractice()
 }
 function play(n){
  gameAudio.silenceCast();
  i=(n+31)%31;school=Math.floor(i/5);
  const [title,type,mana,detail]=spellBook[i];
  root.querySelector('strong').textContent=title+'　·　'+type;
  root.querySelector('nav').innerHTML=[...factions.map(f=>f[0]),'通法'].map((f,j)=>`<button data-spell="${5*j}" aria-pressed="${school===j}">${f}</button>`).join('');
  root.querySelector('.spellPicks').innerHTML=spellBook.slice(school*5,school*5+5).map(([name],j)=>`<button data-spell="${school*5+j}" aria-pressed="${i%5===j}">${grades[j]} · ${name}</button>`).join('');
  root.querySelector('p').textContent=type+'　法力 '+mana+'　·　'+detail.replaceAll('P',' × 灵力');
  if(art){stage.remove(art.group);clean(art.group)}
  party.forEach((m,j)=>{
   m.visible=j===0||[2,4,7,8,9,13,14,18,19,22,23,24,29].includes(i)&&(j===1||i!==18);
   m.position.set(j===0?0:j===1?-2.12:2.12,groundY,j?-.65:.25);
   m.rotation.x=0;m.rotation.y=j===0?-.44:j===1?.61:-.69
  });
  art=spellArt(i,party);stage.add(art.group);start=null;cycle=firstFrame=undefined
 }
 root.onclick=e=>{if(e.target.dataset.spell!=null)play(+e.target.dataset.spell)};
 root.querySelector('.exitShow').onclick=close;
 spellShow={play,key(e){
  if(e.key==='Escape')close();
  else if(['ArrowLeft','ArrowRight',' '].includes(e.key)){
   e.preventDefault();play(i+(e.key===' '?0:e.key==='ArrowRight'?1:-1))
  }
 },frame(ms){
  // Render the stage once before starting the first cast. Shader compilation
  // and audio decoding can otherwise swallow its opening notes.
  const warm=firstFrame===undefined;
  firstFrame??=ms;
  const loading=warm||ms-firstFrame<2200&&(gameAudio.castLoading()||art.group.userData.pending>0);
  if(!loading)start??=ms;
  const period=spellPeriod(i),t=(ms-(start??ms))/period;
  if(cycle!==Math.floor(t)){gameAudio.silenceCast();cycle=Math.floor(t)}
  if(!loading)gameAudio.incantation(i,(t-cycle)*period/1000);
  const u=Math.min(1,(t-cycle)*spellMotion),wide=party[1].visible||[3,17,30].includes(i);
  const range=i===4?10.6:i===14?10.45:wide?9.5:i===1?8.9:8.15;
  const impact=spellBeats[i].reduce((v,k)=>v+Math.exp(-(((u-k-.025)*16)**2)),0);
  arena={x:i===18?-1:0,y:i===4||i===14?1.36:1.13,z:0,yaw:(i===18?-.76:-.15)+.19*sin(t*PI),pitch:.19+.033*cos(t*PI),
   range:Math.max(range, (wide?14:9)*innerHeight/innerWidth)-.25*sin(PI*u)**2-.065*impact,follow:null};
  art.pose(u)
 }};
 play(0)
}
// Transparent magic is built around lit physical objects. The haze has a
// separate soft edge so that even a thin filament lights the air around it.
function spellMist(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const d=c.getContext('2d'),r=seed(314),data=d.createImageData(128,128);
 const waves=Array.from({length:10},(_,i)=>[r()*tau,r()*tau,6+i*3]);
 for(let i=0;i<128*128;i++){
  const x=i%128/64-1,y=Math.floor(i/128)/64-1;
  let n=0;
  for(const [a,b,f] of waves)n+=sin((x*cos(a)+y*sin(a))*f+b)/10;
  data.data.set([255,255,255,255*Math.min(1,Math.max(0,1-x*x-y*y)**3*(.72+n))],i*4)
 }
 d.putImageData(data,0,0);
 const t=new T.CanvasTexture(c);t.userData.shared=true;return t
}
let conjuredMist;
function reliefSurface(fn,w=24,h=12){
 const g=new T.PlaneGeometry(1,1,w,h),p=g.attributes.position;
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)p.setXYZ(j*(w+1)+i,...fn(i/w,j/h));
 g.computeVertexNormals();return g
}
function bronzeRelief(){
 const c=document.createElement('canvas');c.width=1536;c.height=768;
 const d=c.getContext('2d'),r=seed(51);
 d.fillStyle='#703815';d.fillRect(0,0,1536,768);
 for(let i=0;i<46000;i++){
  d.fillStyle=i%2?'#ffc77727':'#301c1240';d.fillRect(r()*1536,r()*768,r()*5,r()*4)
 }
 for(const y of [28,52,134,148,530,546,648,675,704]){
  d.fillStyle='#f3b448';d.fillRect(0,y,1536,9)
 }
 for(let j=0;j<16;j++){
  d.save();d.translate(48+j*96,0);d.strokeStyle='#f4bb61';d.lineWidth=4;
  for(const y of [95,601]){
   d.beginPath();d.moveTo(-48,y);d.lineTo(-20,y-24);d.lineTo(25,y-24);d.lineTo(25,y+21);d.lineTo(-11,y+21);d.lineTo(-11,y-6);d.lineTo(10,y-6);d.stroke()
  }
  d.save();d.translate(0,342);d.scale(.86,1.77);
  d.beginPath();d.ellipse(0,0,49,96,0,0,tau);d.stroke();
  d.fillStyle='#ffda7f';d.textAlign='center';d.font='bold 76px serif';d.fillText('慈悲喜舍清净自在'[j%8],0,22);d.restore();d.restore()
 }
 const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;return t
}
const spellPalette=[['#ff9521','#fff3a1'],['#30bfff','#e2ffff'],['#e85029','#fffac8'],['#b03bff','#ffc6ff'],['#1acc86','#deff90'],['#325eff','#83ffea'],['#ff9714','#ffffcb']];
function spellArt(id,party){
 const group=new T.Group(),tracks=[],rng=seed(720+id);
 const [ink,light]=spellPalette[Math.floor(id/5)];
 const center=vec(0,.15,.25),up=vec(0,1,0);
 const step=(t,a,b)=>easeSlope((t-a)/(b-a));
 // Time windows live in normalized cast time. Fade preserving the depth silhouettes.
 function part(geo,color,opacity,a,b,pose,solid=false){
  const Material=solid?T.MeshStandardMaterial:T.MeshBasicMaterial;
  const mesh=new T.Mesh(geo,new Material({color,transparent:true,side:T.DoubleSide,depthWrite:solid&&opacity>.84,
   blending:solid?T.NormalBlending:T.AdditiveBlending,toneMapped:false}));
  group.add(mesh);
  tracks.push(t=>{
   const u=(t-a)/(b-a);
   mesh.visible=u>0&&u<1;
   if(!mesh.visible)return;
   mesh.material.opacity=opacity*step(u,0,.12)*(1-step(u,.68,1));
   pose(mesh,u)
  });
  return mesh
 }
 conjuredMist??=spellMist();
 function haze(path,size,color,a,b,power,opaque=false){
  const m=new T.Sprite(new T.SpriteMaterial({map:conjuredMist,color,blending:opaque?T.NormalBlending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  group.add(m);tracks.push(t=>{
   const u=(t-a)/(b-a);
   m.visible=u>0&&u<1;if(!m.visible)return;
   m.position.copy(path(u));m.scale.setScalar(size*(.42+.81*u));
   m.material.rotation=2*u+a*24;m.material.opacity=power*sin(PI*u)
  })
 }
 function plume(p,a,r,count,color,smoke=false){
  for(let j=0;j<count;j++){
   const ang=tau*j/count,h=rng(),drift=.36+.67*rng(),start=a+.114*rng();
   haze(u=>{
    const radius=r*drift*(1-(1-u)**3);
    return vec(p.x+radius*sin(ang+u*.4),p.y+.22+u*(.32+h*.74),p.z+radius*cos(ang+u*.4))
   },1.17+h,color,start,Math.min(1,start+.42+rng()*.18),smoke?.56:.33,smoke)
  }
 }
 // Expanding concave wave front. The lip catches light before it breaks.
 function wave(x,z,r,a,b,h=0,vertical=false){
  const shell=reliefSurface((u,v)=>{
   const theta=u*tau,crest=sin(5*theta)+.45*sin(13*theta),rad=.72+v*.28+.03*crest;
   return [rad*sin(theta),.05+(.32+.086*crest)*(1-v)**2,rad*cos(theta)]
  },100,7);
  const m=part(shell,ink,.52,a,b,(o,u)=>{
   o.position.set(x,.16+h*(vertical?1:u),z);o.rotation.set(vertical?PI/2:0,u*1.45,0);
   const s=r*(.14+.9*(1-(1-u)**3));o.scale.set(s,s*(1-u),s)
  });
  const color=[];
  for(let i=0;i<shell.attributes.position.count;i++){
   const v=shell.attributes.uv.getY(i),energy=(1-v)**2+.05;
   color.push(energy,energy,energy)
  }
  shell.setAttribute('color',new T.Float32BufferAttribute(color,3));m.material.vertexColors=true;
 }
 const ring=wave;
 function metal(m,emission,strength=.23){
  m.material.emissive.set(emission);m.material.emissiveIntensity=strength;
  m.material.roughness=.33;m.material.metalness=.46;return m
 }
 function strand(points,color,w,a,b){
  const path=new T.CatmullRomCurve3(points),n=Math.max(36,points.length*3);
  const electric=[5,7,9].includes(id);
  const slash=[10,12,13,20,24,28].includes(id);
  const width=slash?.28:electric?w*3.5:.15;
  // A sharp leading edge and a sweeping, twisted wake.
  const pts=path.getPoints(n);
  const fan=reliefSurface((u,v)=>{
   const p=pts[Math.round(u*n)],l=width*v*Math.pow(Math.max(0,sin(PI*u)),.64);
   const angle=u*(electric?8:3.5)+a*19;
   return [p.x+l*cos(angle),p.y+l*(slash?1.48:sin(angle)),p.z-l*(1+sin(angle))]
  },n,6);
  const colors=[];
  for(let i=0;i<fan.attributes.position.count;i++){
   const v=fan.attributes.uv.getY(i),q=v*v;
   colors.push(q,q,q)
  }
  fan.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const grow=(g,u)=>g.setDrawRange(0,Math.floor(g.index.count*step(u,0,electric?.13:.37)/3)*3);
  const wake=part(fan,ink,.74,a,b,(m,u)=>m.scale.setScalar(.97+.03*step(u,0,.23)));
  wake.material.vertexColors=true;
  // The indexed plane runs across the path first. Reveal all rows together.
  const idx=[];
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){
   const q=i+j*(n+1);idx.push(q,q+n+1,q+1,q+n+1,q+n+2,q+1)
  }
  fan.setIndex(idx);
  tracks.push(t=>grow(fan,(t-a)/(b-a)));
  for(const k of [1,3,7]){
   const geo=new T.TubeGeometry(path,n,w*k,6,false);
   part(geo,k===1?color:ink,k===1?.82:k===3?.16:.041,a,b,(m,u)=>{
    grow(geo,u);
    if(electric)m.material.opacity*=.75+.25*cos(u*47)
   })
  }
 }
 const ball=new T.SphereGeometry(1,16,10);
 function orb(path,a,b,size){
  haze(path,size*(id===19?6:11),ink,a,b,id===19?.46:.92);
  if([16,25,29].includes(id)){
   for(const k of [0,1,2]){
    const fire=reliefSurface((x,y)=>{
     const a=x*tau,w=Math.pow(Math.max(0,sin(y*PI)),.72)*(1-y*.81);
     return [w*cos(a),y,w*sin(a)]
    },18,14);
    const initial=fire.attributes.position.array.slice();
    part(fire,k?ink:light,k===0?.94:k===1?.51:.21,a,b,(m,u)=>{
     const pos=fire.attributes.position,phase=u*18+a*66;
     for(let i=0;i<pos.count;i++){
      const y=initial[i*3+1],drift=sin(y*9-phase)*.48*y;
      const width=1+.16*cos(y*7+phase);
      pos.setXYZ(i,initial[i*3]*width+drift,y,initial[i*3+2]*width+cos(y*6-phase)*y*.44)
     }
     pos.needsUpdate=true;
     m.position.copy(path(u));m.position.y-=.16;
     const r=size*(.79+k*.64);
     m.scale.set(r,size*(3.1+k)*(1+.18*sin(phase)),r);
     m.rotation.z=.35*sin(phase*.25)
    })
   }
   return
  }
  if(id===19){
   const moon=new T.SphereGeometry(size,64,48),pos=moon.attributes.position,colors=[];
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const maria=sin(x*13+sin(y*19))*cos(z*16-y*8)+.3*sin(x*78+y*24)+.19*rng();
    const l=clamp(.69+maria*.28,.18,1);
    colors.push(l,l,l)
   }
   moon.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   const globe=metal(part(moon,'#dbb3ff',1,a,b,(m,u)=>{
    m.position.copy(path(u));m.rotation.y=u*1.55;m.scale.setScalar(.55+.5*step(u,0,.24))
   },true),'#b681ff',.64);
   globe.material.vertexColors=true;globe.material.roughness=.97;globe.material.metalness=0;
   return
  }
  for(const k of [1,1.9])part(ball,k===1?light:ink,.98/(k*k),a,b,(m,u)=>{
   m.position.copy(path(u));m.scale.setScalar(size*k*(.72+.28*sin(PI*u)))
  })
 }
 const origin=vec(0,1.1,.25);
 const lightning=(from,to,a)=>{
  const pts=Array.from({length:15},(_,j)=>from.clone().lerp(to,j/14).add(vec(rng()-.5,0,rng()-.5).multiplyScalar(j%14?.54:0)));
  strand(pts,ink,.026,a,a+.19);strand(pts,light,.012,a,a+.21);
  for(const k of [3,7,10]){
   const fork=[pts[k]],side=k===7?-1:1;
   for(let n=1;n<7;n++)fork.push(fork[n-1].clone().add(vec(side*(rng()*.29-.04),-rng()*.26,rng()*.24-.12)));
   strand(fork,light,.009,a+.015,a+.16);
  }
  orb(()=>to,a+.044,a+.29,.12);
  plume(to,a+.046,.9,8,ink);plume(vec(to.x,.14,to.z),a+.059,1.24,7,"#726e66",true);
  for(let j=1;j<14;j+=3)haze(()=>pts[j],1.27,ink,a,a+.23,.48)
 };
 const multi=party.filter(m=>m.visible).map(m=>m.position.clone());
 weaveSpell({id,group,party,multi,tracks,step,rng,part,metal,haze,plume,orb,ink,light,center,origin,wave});
 // Petals, a bronze bell, rain, sonic waves and a radiant wheel.
 if(id===0||id===4){
  for(const p of multi)for(let j=0;j<12;j++){
   const a=j*PI/6;
   const petal=reliefSurface((u,v)=>{
    const s=u*2-1,l=Math.pow(Math.max(0,sin(PI*v)),.65);
    return [s*.38*l,v*1.31-.61,.32*v*v+.23*l*s*s+.03*cos(26*u)*l]
   });
   metal(part(petal,j%2?'#ffc45e':'#fff2a1',.92,.1+j*.012,.93,(m,u)=>{
    const r=.33+.46*step(u,0,.47);
    m.position.set(p.x+r*sin(a),.46+.63*u*u,p.z+r*cos(a));
    m.rotation.set(0,a,-.1,'YXZ');m.rotateX(.81*step(u,0,.56));
    m.scale.setScalar(.37+.64*step(u,0,.41))
   },true),'#ff8b20',.37)
  }
  if(id===4)for(let j=0;j<32;j++){
   const a=j*PI/16;
   part(new T.ConeGeometry(.048,1.6,5),light,.34,.24,.96,(m,u)=>{
    m.position.set(1.57*sin(a+u),2.18+1.57*cos(a+u),-3.18);m.rotation.z=-a-u;m.scale.y=step(u,0,.35)
   })
  }
 }
 if(id===1){
  const rise=u=>2*(1-step(u,0,.35));
  const move=(m,u)=>m.position.set(0,rise(u),.25);
  const shell=new T.LatheGeometry([[0,2.88],[.33,2.82],[.68,2.64],[.87,2.38],[.97,2.03],[1,1.73],[1.02,1.12],[1.06,.65],[1.18,.43],[1.3,.32],[1.3,.22]].map(v=>new T.Vector2(...v)),96);
  const bell=metal(part(shell,'#ffda84',.62,.08,.97,move,true),'#842f00',.24);
  bell.material.map=bronzeRelief();bell.material.bumpMap=bell.material.map;bell.material.bumpScale=.016;
  bell.material.metalness=.18;bell.material.side=T.FrontSide;
  for(const [y,r,w] of [[.26,1.29,.065],[.41,1.19,.039],[.65,1.06,.034],[1.94,.99,.034],[2.32,.9,.032],[2.43,.86,.03],[2.84,.34,.07],[3.05,.19,.06]]){
   metal(part(new T.TorusGeometry(r,w,10,72),'#ffc55a',1,.08,.97,(m,u)=>{
    m.position.set(0,y+rise(u),.25);m.rotation.x=y>3?0:PI/2
   },true),'#f28d18',.47)
  }
  for(let j=0;j<16;j++){
   const q=j*PI/8;
   metal(part(ball,'#e9a13b',.9,.08,.97,(m,u)=>{
    m.position.set(.945*sin(q),2.13+rise(u),.25+.945*cos(q));m.scale.setScalar(.076)
   },true),'#d07511')
  }
  wave(0,.25,2.69,.37,.86);plume(center,.34,1.9,18,'#ffc656')
 }
 if(id===2)for(const p of multi)ring(p.x,p.z,.75,.27,.94,2.15);
 if(id===3||id===22)for(const a of spellBeats[id])ring(0,.23,2.8,a,a+.44,.36);
 if([5,7,9].includes(id)){
  for(let j=0;j<(id===5?1:id===9?3:5);j++){
   const to=multi[j%multi.length].clone().add(vec(0,.86,0));
   const from=id===9&&j?multi[(j-1)%3].clone().add(up):vec(to.x+rng()*2-1,5,to.z);
   const at=spellBeats[id][j]-.033;
   lightning(from,to,at);ring(to.x,to.z,1.12,at+.07,at+.4)
  }
 }
 // Cutting arcs, orbiting blades and the shattering seal.
 if(id===8||id===14){
  const count=id===14?21:9;
  for(let j=0;j<count;j++){
    const a=tau*j/count;
    const blade=new T.Group();group.add(blade);
    const steel=new T.LatheGeometry([[0,-.84],[.11,-.52],[.13,.29],[.09,.4]].map(v=>new T.Vector2(...v)),4);
    steel.computeVertexNormals();
    for(const [g,y,c] of [[steel,0,'#d4eeff'],[new T.BoxGeometry(.48,.075,.13),.42,'#efae37'],[new T.CylinderGeometry(.044,.041,.33),.59,'#81261c'],[new T.OctahedronGeometry(.084),.77,'#ffc964']]){
     const piece=part(g,c,.93,.07+j*.008,.92,(m,u)=>{
      const at=spellBeats[id][j%3],t=.07+j*.008+u*(.85-j*.008);
      const v=step(t,at-.218,at),ang=a+u*.68,r=id===8?1.06:2.48-1.68*v;
      const mark=multi[j%multi.length];
      blade.position.set(sin(ang)*r+mark.x*(id===8?1:v),(id===8?2.47:3.11)-v*(id===8?1.56:2.2),cos(ang)*r+mark.z);
      blade.rotation.set(id===8?0:.64,ang,0,'YXZ');m.position.y=y;
      if(!y)m.scale.z=.43
     },true);metal(piece,y?'#ff880f':ink,y?.21:.52);blade.add(piece)
    }
    for(const s of [-1,1]){
     const wing=part(new T.ConeGeometry(.074,.19,6),'#ffd35b',1,.07+j*.008,.92,m=>{
      m.position.set(.187*s,.38,0);m.rotation.z=2.63*s
     },true);
     blade.add(metal(wing,'#ff9600'))
    }
    for(const k of [1,2]){
     const trail=part(new T.ConeGeometry(.11*k,1,10),ink,.27/k,.26+j*.008,.81,(m,u)=>{
      m.scale.y=1.13*sin(u*PI);m.position.y=.32+m.scale.y/2
     });blade.add(trail)
    }
  }
 }
 if(id===27){
  for(let j=0;j<6;j++){
    const helix=Array.from({length:42},(_,k)=>{
     const u=k/41,a=j*PI/3+u,r=2.3-u*1.94;
     return vec(sin(a)*r,.19+u*1.57,.25+cos(a)*r)
    });
    const path=new T.CatmullRomCurve3(helix);
    for(let k=0;k<16;k++){
     const v=k/16,axis=path.getTangentAt(v);
     const link=metal(part(new T.TorusGeometry(.102,.035,8,24),'#44658d',1,.12+j*.018+v*.21,.96,(m,u)=>{
      m.position.copy(path.getPointAt(v));m.position.y-=.29*(1-step(u,0,.37));
      m.quaternion.setFromUnitVectors(up,axis);m.rotateY((k%2)*PI/2+u*.52);
      m.scale.set(1,1.61,1)
     },true),'#1b6595',.41);
     link.material.roughness=.26
    }
    strand(helix,ink,.011,.21,.9)
  }
 }
 if(id===19)orb(u=>vec(.33*sin(u*4),2.54,-1.52),.01,.93,.78);
 if(id===20)for(const p of multi)for(let j=-1;j<=1;j++){
  const a=p.clone().add(vec(j*.3-.38,2.49,.66));
  strand([a,a.clone().add(vec(.72,-.88,.17)),a.clone().add(vec(.97,-1.69,0))],light,.026,.17+.06*j,.74)
 }
 if(id===21||id===23)for(let j=0;j<20;j++){
  const a=j*tau/20,r=id===21?1:2.32;
  const stone=new T.DodecahedronGeometry(.12+rng()*.21,1);
  const face=stone.attributes.position;
  for(let k=0;k<face.count;k++){
   const x=face.getX(k),y=face.getY(k),z=face.getZ(k);
   const scale=.97+.19*sin(14*x+29*y)*cos(17*z-13*x);
   face.setXYZ(k,x*scale,y*scale,z*scale)
  }
  stone.computeVertexNormals();
  part(stone,j%3?'#463e32':'#826d45',1,.12+.006*j,.9,(m,u)=>{
   const h=id===21?step(u,0,.4)*(j%2?.88:1.52):1.26*sin(u*PI);
   m.position.set(r*sin(a+u*.48),h,.25+r*cos(a+u*.48));m.rotation.set(a,u*3,a);m.scale.set(.8,1.32,.73)
  },true);
  if(id===23&&j%2===0){
   const crack=Array.from({length:12},(_,i)=>{
    const r=i*.27,q=a+(rng()-.5)*.19;
    return vec(r*sin(q),.162,.25+r*cos(q))
   });
   strand(crack,ink,.017,.19,.83)
  }
  for(let k=0;k<4;k++){
   const speed=.63+rng()*1.95,h=.46+rng()*1.47;
   part(new T.IcosahedronGeometry(.028+rng()*.068),'#7f6544',1,.15+.069*k,.83,(m,u)=>{
    const x=.69+u*speed;
    m.position.set(x*cos(a),.14+4*h*u*(1-u),x*sin(a)+.25);
    m.rotation.set(a+u*8,0,u*9);m.scale.z=.47
   },true)
  }
 }
 if(id===2||id===4)for(const p of multi)plume(p,.14,1,8,'#efb860');
 if([3,22,23,24,21].includes(id)){
  plume(center,.13,2.9,26,'#9e8460',true);
  plume(center,.18,2.2,14,ink);
 }
 if([6,10,11,12,13,15,16,17,18,19,20,25,26,27,28,29,30].includes(id)){
  for(const p of multi)plume(p,.17,1.37,10,ink)
 }
 if(id===8||id===14){
  multi.forEach((p,k)=>{
   const at=spellBeats[id][k];
   plume(p,at,1.26,9,'#9e8460',true);plume(p,at+.016,1.12,8,ink);
   wave(p.x,p.z,1.49,at,.97)
  })
 }
 // One instanced draw for all falling dew, embers or motes.
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:light,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),id===2?450:175);
 dust.material.color.multiplyScalar(2.2);
 const dummy=new T.Object3D();
 const sparks=Array.from({length:dust.count},()=>[rng()*tau,rng(),rng(),rng()]);
 dust.frustumCulled=false;group.add(dust);
 const flash=new T.PointLight(ink,0,6);flash.position.set(.35,1.77,1.5);group.add(flash);
 return {group,pose(t){
  for(const track of tracks)track(t);
  const beat=spellBeats[id],electric=[5,7,9].includes(id);
  const hit=beat.findLastIndex(k=>k<=t);
  const spike=hit<0?0:Math.exp(-25*(t-beat[hit]));
  if(electric&&hit>=0)flash.position.copy(multi[hit%multi.length]).add(vec(.24,1.45,.67));
  flash.intensity=(id===1?3:6)*sin(t*PI)**2+(electric?29:9)*spike;
  sparks.forEach(([a,d,h,s],k)=>{
   const u=clamp((t-d*.45)/.55,0,1),p=multi[k%multi.length],r=.28+h*(id===2?1.55:.5+1.5*u);
   const scale=(.004+s*.014)*sin(PI*u);
   dummy.position.set(p.x+sin(a+u)*r,id===2?4*(1-u):.18+u*(2.78-h),p.z+cos(a+u)*r);
   dummy.scale.set(scale,scale*(id===2?11:1.88),scale);dummy.updateMatrix();dust.setMatrixAt(k,dummy.matrix)
  });
  dust.instanceMatrix.needsUpdate=true;
  if([3,5,7,9,10,13,22,23,28,30].includes(id)){
   multi.forEach((p,j)=>{
    const kick=beat.reduce((v,k,n)=>{
     if(electric&&n%multi.length!==j)return v;
     return v+sin(PI*clamp((t-k)/.213,0,1))**2
    },0);
    party[j].position.x=p.x+(id===22&&j?Math.sign(p.x)*.58*kick:0);
    party[j].position.z=p.z-.19*kick;
    party[j].rotation.x=-.2*kick
   })
  }
  if(id===18){
   const u=step(t,.26,.67);
   party[0].position.set(-2.12*u,groundY,.25-.9*u+1.44*sin(PI*u));
   party[1].position.set(-2.12*(1-u),groundY,-.65+.9*u-1.44*sin(PI*u))
  }
 }}
}
