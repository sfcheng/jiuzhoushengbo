'use strict';
// The offline pack replaces only these paths. No service calls during play.
const townScore=(()=>{
 let player,fade,enabled=true;
 try{enabled=localStorage.getItem('jiuzhou.townMusic')!=='off'}catch{}
 function play(inside){
  clearInterval(fade);
  if(inside&&enabled){
   if(!player){player=new Audio('assets/sfx/courtyard.mp3');player.loop=true;player.volume=0}
   player.play().catch(()=>{})
  }
  if(!player)return;
  const to=inside&&enabled?.51:0,start=player.volume,at=performance.now();
  fade=setInterval(()=>{
   const t=Math.min(1,(performance.now()-at)/(to?1400:600));
   player.volume=start+(to-start)*t;
   if(t===1){clearInterval(fade);if(!to)player.pause()}
  },40)
 }
 function toggle(){
  enabled=!enabled;
  try{localStorage.setItem('jiuzhou.townMusic',enabled?'on':'off')}catch{}
  play(true);redrawTownHUD()
 }
 return {play,toggle,button:()=>btn(enabled?'♫ 音乐':'♪ 静音','townScore.toggle()','',false,'开关城内音乐')}
})();
const gameAudio=(()=>{
 const clips={
  excavation:'assets/sfx/excavation.mp3',sawmill:'assets/sfx/sawmill.mp3',
  incantations:'assets/sfx/incantations.mp3',
  hoof0:'assets/sfx/hoof0.mp3',hoof1:'assets/sfx/hoof1.mp3',hoof2:'assets/sfx/hoof2.mp3',
  hoof3:'assets/sfx/hoof3.mp3',hoof4:'assets/sfx/hoof4.mp3',hoof5:'assets/sfx/hoof5.mp3',
  paw0:'assets/sfx/paw0.mp3',paw1:'assets/sfx/paw1.mp3',bridge:'assets/sfx/bridge.mp3',
  lion0:'assets/sfx/lion0.mp3',lion1:'assets/sfx/lion1.mp3',lion2:'assets/sfx/lion2.mp3',
  lion3:'assets/sfx/lion3.mp3',lion4:'assets/sfx/lion4.mp3',lion5:'assets/sfx/lion5.mp3',
  blade:'assets/sfx/blade.mp3',thrust:'assets/sfx/thrust.mp3',sweep:'assets/sfx/sweep.mp3',
  clash:'assets/sfx/clash.mp3',thud:'assets/sfx/thud.mp3',
  arrow:'assets/sfx/arrow.mp3',spell:'assets/sfx/spell.mp3',burst:'assets/sfx/burst.mp3',snarl:'assets/sfx/snarl.mp3'
 };
 const key='jiuzhou.effects',samples=new Map(),voices=new Map();
 const surroundings=new Map();
 let nextListen=0;
 let enabled=true,output;
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 function stop(previewOnly=false){
  if(!previewOnly)surroundings.clear();
  for(const [voice,preview] of voices){
   if(previewOnly&&!preview)continue;
   voice.stop();voices.delete(voice)
  }
 }
 function unlock(){
  if(!enabled||!window.AudioContext)return;
  try{
   const ctx=audioCtx??=new AudioContext();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   if(output)return;
   output=ctx.createGain();output.connect(ctx.destination);
   for(const [name,path] of Object.entries(clips)){
    fetch(path).then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
     .then(sample=>samples.set(name,sample)).catch(()=>console.warn('无法加载音效',name))
   }
  }catch{console.warn('当前浏览器不支持游戏音效')}
 }
 window.addEventListener('pointerdown',unlock,true);
 window.addEventListener('keydown',unlock,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 // Listen from the moving rider. Overlapping sites share one loop per sound.
 function landscape(ms){
  if(!enabled||!output||ms<nextListen||audioCtx.state!=='running')return;
  nextListen=ms+85;
  const targets=new Map(),now=audioCtx.currentTime;
  if(G&&stage===worldView&&mapMode&&!townView&&!modal&&!heroGallery&&!pending&&!document.hidden&&screenEl.hidden&&!G.finished){
   const h=me(),rider=h.n>=0&&heroModels[modelIndex(h)];
   if(rider?.visible)for(const n in G.works){
    const {kind}=G.works[n],site=land.plots[n];
    if(kind===1||!site)continue;
    const dx=site.x-rider.position.x,dz=site.z-rider.position.z,d=Math.hypot(dx,dz);
    if(d>=5)continue;
    const name=kind===2?'sawmill':'excavation';
    if(!samples.has(name)||targets.get(name)?.distance<=d)continue;
    const volume=(kind===2?.036:.038)*Math.min(1,(5-d)/3);
    targets.set(name,{distance:d,volume,pan:(dx*Math.cos(yaw)-dz*Math.sin(yaw))*.14})
   }
  }
  for(const [name,target] of targets){
   if(!surroundings.has(name)){
    const voice=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    const stereo=audioCtx.createStereoPanner?.();
    voice.buffer=samples.get(name);voice.loop=true;gain.gain.value=0;
    voice.connect(gain);
    if(stereo)gain.connect(stereo).connect(output);else gain.connect(output);
    voice.start(0,Math.random()*voice.buffer.duration);
    voices.set(voice,false);voice.onended=()=>voices.delete(voice);
    surroundings.set(name,{voice,gain,stereo})
   }
   const loop=surroundings.get(name);
   loop.last=now;
   loop.gain.gain.setTargetAtTime(target.volume,now,.16);
   loop.stereo?.pan.setTargetAtTime(target.pan,now,.12)
  }
  for(const [name,loop] of surroundings)if(!targets.has(name)){
   loop.gain.gain.setTargetAtTime(0,now,.085);
   if(now-loop.last>.55){loop.voice.stop();surroundings.delete(name)}
  }
 }
 function play(name,gain,rate=1,pan=0,delay=0,preview=false){
  const buffer=samples.get(name);
  if(!enabled||document.hidden||!buffer||audioCtx.state!=='running')return;
  const ctx=audioCtx,voice=ctx.createBufferSource(),vol=ctx.createGain();
  voice.buffer=buffer;voice.playbackRate.value=rate*(.966+Math.random()*.068);
  vol.gain.value=gain*(preview?.74:1);
  voice.connect(vol);
  if(pan&&ctx.createStereoPanner){
   const stereo=ctx.createStereoPanner();stereo.pan.value=pan;
   vol.connect(stereo);stereo.connect(output)
  }else vol.connect(output);
  voices.set(voice,preview);voice.onended=()=>voices.delete(voice);
  voice.start(ctx.currentTime+delay)
 }
 // Short plucked notes for the catalogue. Generate once locally so that
 // the very first selection doesn't have to wait for the battle samples.
 function browse(rank){
  stop(true);
  if(!enabled||!output||document.hidden)return;
  if(!samples.has('pluck')){
   const hz=audioCtx.sampleRate,buffer=audioCtx.createBuffer(1,Math.ceil(hz*.32),hz);
   const pcm=buffer.getChannelData(0);
   for(let i=0;i<pcm.length;i++){
    const t=i/hz,a=2*Math.PI*440*t;
    pcm[i]=(1-Math.exp(-800*t))*Math.exp(-22*t)*
     (.62*Math.sin(a)+.24*Math.sin(2.006*a)+.14*Math.exp(-48*t)*Math.sin(4.07*a))
   }
   samples.set('pluck',buffer)
  }
  const note=rank==null?-7:[-3,0,2,5,7,9,12][rank];
  play('pluck',.106,2**(note/12),0,0,true)
 }
 // Each cast occupies one 3.52-second slot. Join the animation at its current
 // offset after a slow decode, a tab switch or an unmute.
 let castVoice;
 function castLoading(){
  return enabled&&output&&!samples.has('incantations')
 }
 function silenceCast(){
  if(castVoice){castVoice.stop();voices.delete(castVoice);castVoice=null}
 }
 function incantation(id,elapsed){
  const buffer=samples.get('incantations');
  if(!enabled||document.hidden||!buffer||audioCtx.state!=='running'||castVoice&&voices.has(castVoice))return;
  const duration=spellPeriod(id)/1000;
  if(elapsed>=duration-.08)return;
  const voice=castVoice=audioCtx.createBufferSource(),gain=audioCtx.createGain();
  voice.buffer=buffer;
  gain.gain.setValueAtTime(0,audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(.85,audioCtx.currentTime+.012);
  voice.connect(gain);gain.connect(output);
  voices.set(voice,false);voice.onended=()=>voices.delete(voice);
  voice.start(0,id*3.52+elapsed,duration-elapsed)
 }
 function button(){
  const icon=enabled?'<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>':'<path d="M16 9l6 6m0-6-6 6"/>';
  return '<button class="round effectButton" onclick="gameAudio.toggle()" aria-pressed="'+enabled+'" aria-label="游戏音效" title="'+(enabled?'关闭':'开启')+'音效"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+icon+'</svg></button>'
 }
 function toggle(){
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  if(enabled)unlock();else stop();
  document.querySelectorAll('.effectButton').forEach(b=>b.outerHTML=button());
  toast(enabled?'音效已开启':'音效已关闭')
 }
 function march(action,distance,dt){
  const {cycle,m}=action,q=distance/cycle.stride,prev=action.phase??0;
  action.phase=q;
  if(!enabled||!m.rig.mounted||q<=prev)return;
  const mount=m.rig.style.mount,soft=['fox','hound'].includes(mount);
  const pace={fox:1.26,hound:.93,stag:1.13,qilin:.78,bay:.88}[mount]??1;
  const wood=bridgeHeight(m.position.x,m.position.z)>.54;
  const level=(portraitView?.92:clamp(20/span,.42,.8))*(.72+.28*m.rig.stride.value);
  // Quantize to actual hoof contacts rather than repeating a fixed-speed recording.
  // If frames are delayed, stagger simultaneous contacts and skip stale ones.
  let last=-1;
  for(let n=Math.floor(prev);n<=Math.floor(q);n++)for(let j=0;j<4;j++){
   const beat=n+cycle.beats[j];
   if(beat<prev||beat>=q||mount==='lion'&&j%2)continue;
   const age=dt*(q-beat)/(q-prev);
   if(age>.115)continue;
   const delay=Math.max(0,.032-age,last+.033);last=delay;
   const side=j%2?.14:-.14,accent=[.92,.72,1,.78][j]*level;
   if(mount==='lion'){
    // A single padded landing for each pair of paws, with a little more
    // weight at the front. Keep recent samples out of the next draw.
    const recent=action.pads??=[];
    const pads=[0,1,2,3,4,5].filter(i=>!recent.includes(i));
    const pad=pads[Math.floor(Math.random()*pads.length)];
    recent.push(pad);if(recent.length>2)recent.shift();
    const weight=(j?.18:.135)*level*(.84+Math.random()*.28);
    const time=delay+Math.random()*.009;
    play('lion'+pad,weight,(j?.88:1)+Math.random()*.1,j?.07:-.07,time);
    if(wood&&j===2)play('bridge',.047*level,.83,0,time);
    continue
   }
   const sound=soft?'paw'+j%2:'hoof'+(n*2+j)%6;
   play(sound,(wood?.19:soft?.28:.32)*accent,pace*(j<2?.94:1.06),side,delay);
   if(wood)play('bridge',.39*accent,pace*(j<2?.96:1.16),side,delay);
   else if(!soft&&j%2===0)play('paw'+j/2,.14*accent,pace*1.05,side,delay)
  }
 }
 function attack(unit,projectile){
  const {f,k}=unit;
  if(projectile){
   if(f===4&&k===1)return ['blade','thud',1.43];
   if(f===2)return k===3?['arrow','thud',1]:['blade','clash',1.55];
   return ['spell','burst',f===5?.82:1.07]
  }
  if(f===1){
   if(k===2)return ['sweep','thud',.88];
   if(k===5)return ['blade','burst',1.39];
   if(k===0)return ['thrust','thud',1.18]
  }
  if(f===2&&k===5||f===5&&k===1)return ['thrust','clash',1];
  if(f===5&&k===2)return ['sweep','clash',.95];
  if(f===2&&k===0||f===0&&k<=3)return ['sweep','thud',k===2?.92:1.18];
  if(f===4&&[0,2,3].includes(k)||f===3&&[0,4].includes(k))
   return ['snarl','thud',k===0?.82:.68];
  if(f===4&&k===6)return ['snarl','burst',.64];
  if(f===4&&k===5)return ['spell','thud',1.14];
  if(f===2&&k>0||f===5&&k<4||f===1&&k===3)return ['blade','clash',1.09];
  return ['blade','thud',k>=4?.82:1]
 }
 // Air reaches its peak just before contact. Scale the lead time to the
 // actual animation length, including accelerated battles and counters.
 const airPeakMs={blade:114,thrust:88,sweep:168};
 function combat(f,t){
  const [wind,impact,rate]=f.sound;
  const cue=(name,gain,speed,pan,delay)=>play(name,gain,speed,pan,delay,f.preview);
  const direction=clamp(f.m.position.x/fieldX,-1,1)*.45;
  const style=f.m.rig.weaponArm?+f.m.rig.unit[5]:-1;
  if(style===3&&!f.drewSword&&t>=.145){
   f.drewSword=true;cue('blade',.22,1.37,direction)
  }
  if(style===3&&!f.risingHit&&t>=swordRise){
   f.risingHit=true;cue('clash',.22,1.36,direction)
  }
  const knives=f.projectile&&f.m.rig.knife;
  if(knives&&!f.firstThrow&&t>=.207){
   f.firstThrow=true;cue(wind,.19,rate*1.08,direction)
  }
  if(knives&&!f.firstHit&&t>=.352){
   f.firstHit=true;cue(impact,.29,1.21,clamp(f.hit.x/fieldX,-1,1)*.45)
  }
  const air=airPeakMs[wind];
  const swing=air&&!f.projectile?clamp(.55-(air/rate+55)/(f.act||1050),.28,.46)
   :style>=0?.11:knives?.405:f.arrow&&f.m.rig.archer?.38:f.rock?.17:f.m.rig.unit==='wolf'?.19:0;
  if(!f.swung&&t>=swing){
   f.swung=true;
   cue(wind,air?.28:wind==='arrow'?.61:.39,rate,direction)
  }
  if(t>=.55&&!f.soundedImpact){
   f.soundedImpact=true;
   const pan=clamp(f.hit.x/fieldX,-1,1)*.45;
   cue(impact,impact==='clash'?.56:.43,impact==='thud'?.87:1,pan);
   if(style===2){
    cue('clash',.41,.65,pan);cue('burst',.27,.69,pan,.046)
   }else if(style===4||style===6)cue('thud',.31,.69,pan);
   if(impact==='clash')cue('thud',.22,.82,pan)
  }
 }
 return {button,toggle,march,landscape,combat,attack,stop,browse,stopPreview:()=>stop(true),incantation,silenceCast,castLoading}
})();
