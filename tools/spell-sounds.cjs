// Rebuild with node tools/spell-sounds.cjs. Uses only local audio and FFmpeg.
const fs=require('node:fs'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const score=vm.runInNewContext(fs.readFileSync('spell-show.js','utf8')+
 '\n({spellBook,spellBeats,spellPeriod,spellMotion})');
const rate=44100,slot=Math.round(rate*3.52),tau=Math.PI*2;
const pcm=new Float32Array(score.spellBook.length*slot*2);
const samples={};
for(const key of ['blade','thrust','sweep','snarl','thud','clash','hoof1','paw0']){
 const raw=execFileSync('ffmpeg',['-v','error','-i','assets/sfx/'+key+'.mp3','-ac','1','-ar',String(rate),'-f','f32le','-']);
 samples[key]=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
}
// Two isolated Sound recordings, stored losslessly for future remixes.
for(const key of ['thunder','lion']){
 const raw=execFileSync('ffmpeg',['-v','error','-i','tools/spell-audio/'+key+'.flac','-ac','2','-ar',String(rate),'-f','f32le','-'],{maxBuffer:4*1024*1024});
 samples[key]=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
}
function encode(data,name){
 execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','-','-b:a','192k','assets/sfx/'+name+'.mp3'],{input:Buffer.from(data.buffer)})
}
function render(id){
 const short=id<0,duration=short?.66:score.spellPeriod(id)/1000;
 const beats=short?[.24]:score.spellBeats[id].map(v=>v*duration/score.spellMotion);
 const [a,b,c]=beats;
 const mix=[new Float32Array(slot),new Float32Array(slot)];
 let seed=874+id*173;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const range=()=>rand()*1.75-.875;
 function voice(start,seconds,vol,pan,signal){
  const at=Math.round(start*rate),count=Math.floor(rate*seconds);
  const l=vol*Math.sqrt((1-pan)*.5),r=vol*Math.sqrt((1+pan)*.5);
  for(let i=0;i<count&&i+at<slot;i++){
   const v=signal(i/rate,i/count)*Math.min(1,i/35,(count-i)/160);
   if(at+i>=0){mix[0][at+i]+=v*l;mix[1][at+i]+=v*r}
  }
 }
 function clip(key,at,v,speed=1,pan=0){
  const data=samples[key];
  voice(at,(data.length-2)/rate/speed,v,pan,t=>{
   const x=t*rate*speed,i=Math.floor(x);
   return data[i]+(data[i+1]-data[i])*(x-i)
  })
 }
 function stereo(key,at,volume,speed){
  const data=samples[key],n=data.length/2;
  for(let ch=0;ch<2;ch++)voice(at,(n-2)/rate/speed,volume,2*ch-1,t=>{
   const f=t*rate*speed,i=Math.floor(f),k=i*2+ch;
   return data[k]+(data[k+2]-data[k])*(f-i)
  })
 }
 function note(at,hz,vol,len,pan=0,attack=.005){
  voice(at,len,vol,pan,(t,u)=>Math.sin(tau*hz*t)*Math.min(1,t/attack)*Math.exp(-4.8*u))
 }
 // Struck bronze, soft plucked silk and suspended harmonics.
 function bowl(at,hz,v,len=1.9,pan=0){
  [1,1.004,2.02,2.73,4.13,5.42].forEach((n,i)=>note(at,hz*n,v*[.63,.4,.29,.14,.065,.048][i],len/(1+i*.27),pan,.006))
 }
 function string(at,hz,v,pan=0){
  for(let j=1;j<=5;j++)note(at,hz*j*(1+.00042*j*j),v/(j*j),1.15/j**.7,pan,.002)
  air(at,.054,.12*v,2100,.08,pan)
 }
 function pad(at,hz,len,v){
  for(const s of [-1,1])for(const n of [1,1.5,2,3]){
   voice(at,len,v/n,s*.67,(t,u)=>Math.sin(Math.PI*u)**1.6*Math.sin(tau*(hz*n+s*.56)*t+.16*Math.sin(t*5)))
  }
 }
 function air(at,len,v,hz,peak=.4,pan=0){
  let x=0,y=0,z=0;
  const q=1-Math.exp(-tau*hz/rate);
  voice(at,len,v,pan,(t,u)=>{
   x+=q*(rand()*2-1-x);y+=q*(x-y);z+=q*.23*(y-z);
   const e=(u-peak)/(u<peak?peak:1-peak);
   return (y-z)*Math.exp(-4.4*e*e)/Math.sqrt(q)
  })
 }
 function drum(at,v,hz=60,pan=0){
  voice(at,.67,v*.51,pan,(t,u)=>Math.sin(tau*(hz*t+1.54*(1-Math.exp(-t*42))))*Math.exp(-7.8*u));
  clip('thud',at,v*.74,.86,pan)
 }
 function drops(at,len,n,v,base=660){
  const notes=[1,1.125,1.25,1.5,1.666,2,2.5];
  for(let i=0;i<n;i++){
   const p=range(),d=at+len*rand(),f=base*notes[Math.floor(rand()*notes.length)];
   note(d,f,v*(.35+rand()*.65),.16+rand()*.49,p);
   note(d+.006,2.003*f,v*.21,.09,p)
  }
 }
 function roll(at,len,v){
  air(at,len,v,118,.07);
  for(let j=0;j<9;j++)air(at+rand()*len*.76,.2+rand()*.22,v*.41,170+rand()*90,.08,range())
 }
 function slash(t,pan,v=1){
  clip('blade',t-.159,v,1.02+rand()*.24,pan);
  clip('clash',t,.36*v,.96+rand()*.24,pan);
  drum(t,.5*v,84,pan)
 }
 // A common short release for ranged spell attacks outside the catalogue.
 if(short){
  air(0,.39,.67,850,.45);air(.07,.33,.33,3100,.42);
  string(.14,587,.14,-.17);bowl(.204,880,.116,.47,.26);drops(.17,.14,6,.05,1100)
 }else if(id===0){
  pad(0,293.66,2.3,.062);bowl(.04,587,.19);bowl(a,880,.2);drops(a,1.22,18,.05);string(b,1174,.088)
 }else if(id===1){
  air(.02,a,.47,370,.79);drum(a,.87,72);bowl(a,146.83,.46,3.5);bowl(a+.027,440,.17,2.7);bowl(b,294,.135)
 }else if(id===2){
  for(const s of [-1,1])air(.01,2.41,.19,4900,.31,s*.7);
  drops(.12,1.94,72,.042,587);beats.forEach((t,i)=>bowl(t,[587,734,880][i],.15,1.1,(i-1)*.6))
 }else if(id===3||id===22){
  const lion=id===3;stereo('lion',a-.29,lion?1.83:1.31,lion?.94:.81);
  if(!lion)clip('snarl',a-.17,.56,.74);
  roll(a,1.53,.6);beats.forEach((t,i)=>{drum(t,.47/(1+i*.7),lion?57:76);air(t-.06,.6,.38,460,.19)});
  if(lion)bowl(a,220,.17);else clip('snarl',b,.51,.58,.46)
 }else if(id===4){
  pad(.01,146.83,3.26,.126);pad(.15,220,3.1,.086);bowl(.07,293.66,.19,3.1);
  [a,b,c].forEach((t,j)=>{bowl(t,[440,587,880][j],.24);air(t-.41,.93,.22,1350)});
  drum(b,.64,48);drops(b,1.23,23,.052)
 }else if([5,7,9].includes(id)){
  air(0,a,.44,1250,.8);
  stereo('thunder',a-.074,id===7?1.37:1.63,id===9?.97:id===7?1.22:1.36);
  roll(a,1.69,.43);
  for(const [j,t] of beats.entries()){
   const pan=[0,-.59,.59][j%3],v=id===7?[.87,.32,.51,.29,.95][j]:1;
   air(t-.008,.14,v*1.38,6100,.07,pan);air(t,.47,1.36*v,750,.069,pan);
   for(let n=0;n<11;n++)air(t+rand()*.145,.016+rand()*.05,.7*v,4200,.05,pan);
   drum(t+.027,v*.48,56+rand()*16,pan);roll(t+.021,id===9?1.34:.76,v*.57)
  }
 }else if(id===6||id===11||id===26){
  const cold=id===26;
  air(0,1.78,.37,cold?285:680,.39,-.79);air(.46,1.79,.38,cold?505:1620,.4,.84);
  if(cold){pad(0,73.42,2.47,.089);roll(b,1,.3);drops(a,.94,11,.043,392)}
  else{string(a,440,.18,-.44);string(b,660,.19,.48);drops(b,.84,9,.039);if(id===11)clip('thrust',b-.07,.56,1.25)}
 }else if(id===8||id===14){
  const n=id===8?6:14;
  pad(.08,110,2.51,.092);string(.14,440,.174);
  for(let j=0;j<n;j++){
   const t=a-.42+j*(c-a+.46)/n,p=range();
   clip('blade',t,.59,1.21+rand()*.35,p);note(t+.054,[587,734,880,1174][j%4],.1,.36,p);
  }
  beats.forEach((t,j)=>{drum(t,.74,65);clip('clash',t,.42,.8+.18*j,(j-1)*.52)})
 }else if([10,12,13,28].includes(id)){
  if(id===12){string(.05,330,.19);bowl(a,587,.21);clip('sweep',b-.28,.85);slash(c,0)}
  else beats.forEach((t,j)=>slash(t,(j-1)*.65,id===28?.75:1));
  if(id===10)for(let j=0;j<15;j++)clip('paw0',c+rand()*.38,.24,.77+rand(),range());
  if(id===13)air(a-.23,1.37,.4,625,.45);
  if(id===28){roll(c,1.32,.73);bowl(c,110,.22);drum(c,.85,47)}
 }else if(id<20){
  pad(.02,id===19?196:220,2.4,.067);
  if(id===15)for(let j=0;j<9;j++)string(.07+j*.122,[880,660,587,440,392][j%5],.144,range());
  if(id===16){
   for(let j=0;j<5;j++)air(.13+j*.2,.74,.51,980,.36,range());
   drum(b,.62);air(b,.88,.6,440,.085);
   for(let j=0;j<59;j++)air(.22+rand()*1.94,.029,.25,3500,.1,range())
  }
  if(id===17){bowl(.05,660,.18);string(a,880,.21,-.71);string(b,880,.21,.71);drops(a,1.08,17,.066)}
  if(id===18){clip('sweep',a-.145,.74,1,-.65);clip('sweep',b-.16,.86,1.1,.65);bowl(c,440,.23);drum(c,.44)}
  if(id===19){bowl(.06,392,.24,3);bowl(a,587,.18);drops(.29,1.61,31,.052);air(b-.27,1.4,.21,1910);string(c,784,.18)}
 }else if(id===20){
  beats.forEach((t,i)=>{clip('blade',t-.11,.77,1.48,i*.42-.45);drum(t,.47,92)});clip('snarl',c,.64,.76)
 }else if(id===21||id===23){
  roll(.02,2.05,.54);
  for(const t of beats){drum(t,.94,53);air(t,.42,.74,320,.07);
   for(let j=0;j<13;j++)clip('paw0',t+rand()*.56,.34,.58+rand()*.84,range())}
  if(id===23)roll(b,1.15,.76)
 }else if(id===24){
  for(let j=0;j<16;j++)clip('hoof1',.1+j*.119,.31+Math.min(j,10)*.024,.82+(j%3)*.07,j*.1-.8);
  beats.forEach(t=>drum(t,.57,64));stereo('lion',b-.26,.79,1.12);air(.27,2.2,.25,330)
 }else if(id<30){
  pad(.01,82.41,2.59,.11);bowl(.046,164.81,.22,2.61);
  if(id===25){air(a-.27,1.44,.29,483,.48);drops(a,b-a,15,.062,392);bowl(b,494,.15)}
  if(id===27){
   for(let j=0;j<12;j++){const t=.153+.064*j;clip('clash',t,.23,1.14+rand()*.59,range());note(t,980+rand()*560,.038,.16,range())}
   drum(b,.86);clip('clash',b,.61,.67);bowl(c,247,.156)
  }
  if(id===29){roll(a,2.14,.59);beats.forEach((t,i)=>{bowl(t,[165,247,330][i],.17);air(t-.46,.93,.32,400,.54,i*.7-.7)});drum(b,.71,54)}
 }else{
  clip('thrust',a-.169,.97);air(.023,a,.38,1600,.8);bowl(a,880,.184);drum(a,.69,89);drops(a,.55,13,.06,880)
 }
 // Early stereo reflections, then diffuse cross-channel decay.
 let power=0;
 for(let n=0;n<slot;n++)for(let ch=0;ch<2;ch++){
  const x=mix[ch],d=ch?2603:1973;
  if(n>d)x[n]+=.25*mix[1-ch][n-d];
  if(n>4157)x[n]+=.21*x[n-4157];
  x[n]*=Math.min(1,Math.max(0,(duration-.045-n/rate)/(short?.16:.39)));
  power+=x[n]*x[n]
 }
 if(!Number.isFinite(power)||!power)throw Error('Invalid mix '+id);
 const gain=(short?.124:.072)*Math.sqrt(rate*duration*2/power);
 const out=new Float32Array((short?Math.round(rate*duration):slot)*2);
 for(let n=0;n<out.length;n++)out[n]=.91*Math.tanh(gain*mix[n%2][n>>1]);
 return out
}
for(let i=0;i<score.spellBook.length;i++)pcm.set(render(i),2*i*slot);
encode(pcm,'incantations');
encode(render(-1),'spell');

