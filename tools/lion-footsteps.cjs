// Run from the repo root with Node and ffmpeg. Recut the existing paw and
// air recordings without changing the samples shared by the other mounts.
const {execFileSync}=require('node:child_process');
const hz=44100, raw=['-ar',String(hz),'-ac','1','-f','f32le'];
const file=name=>'assets/sfx/'+name+'.mp3';
function read(name,filter){
 const pcm=execFileSync('ffmpeg',['-loglevel','error','-i',file(name),'-af',filter,...raw,'-']);
 return new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4)
}
function sample(pcm,ms){
 const t=ms*hz/1000,i=Math.floor(t);
 return pcm[i]+(pcm[i+1]-pcm[i])*(t-i)
}
const paws=[0,1].map(i=>read('paw'+i,'highpass=f=82,lowpass=f=1150'));
const grass=read('sweep','highpass=f=460,lowpass=f=2550');
const variants=[
 // recording, offset (ms), speed, tail (ms), brush offset (ms), brush gain
 [0,5,.93,125,112,.16],[1,13,.85,118,140,.25],[0,27,1.08,108,102,.22],
 [1,3,1.02,136,96,.17],[0,16,.82,130,136,.19],[1,29,.96,115,122,.27]
];
variants.forEach(([id,start,rate,length,brush,mix],index)=>{
 const pcm=new Float32Array(Math.round(length*hz/1000));
 let sum=0;
 for(let i=0;i<pcm.length;i++){
  const ms=i*1000/hz;
  const fade=Math.sin(Math.min(1,ms/10)*Math.PI/2)**2*Math.cos(ms/length*Math.PI/2)**2;
  const step=sample(paws[id],start+ms*rate);
  const soft=sample(grass,brush+ms)*mix;
  pcm[i]=fade*(step+soft);sum+=pcm[i]**2
 }
 const scale=.112/Math.sqrt(sum/pcm.length);
 for(let i=0;i<pcm.length;i++)pcm[i]*=scale;
 execFileSync('ffmpeg',['-loglevel','error','-y',...raw,'-i','-','-b:a','160k',file('lion'+index)],{input:Buffer.from(pcm.buffer)})
});
