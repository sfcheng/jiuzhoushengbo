// Run with Node and FFmpeg from the project root. These are dry air
// transients only. Metal and body impacts play separately at contact.
const {execFileSync}=require('node:child_process');
const hz=48000;
function swish(name,seed,seconds,peak,bands){
 const pcm=new Float32Array(Math.round(seconds*hz));
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1;
 // Shifting, broad bands of turbulent air. No sustained pitched source.
 for(const [low,high,level,offset,rise,fall] of bands){
  let smooth=0,mid=0,base=0;
  for(let i=0;i<pcm.length;i++){
   const t=i/hz-peak-offset;
   const env=Math.exp(-.5*(t/(t<0?rise:fall))**2);
   const cut=high*(1-.38*Math.tanh(t/.032));
   const a=1-Math.exp(-2*Math.PI*cut/hz),b=1-Math.exp(-2*Math.PI*low/hz);
   smooth+=a*(noise()-smooth);
   mid+=a*(smooth-mid);
   base+=b*(mid-base);
   pcm[i]+=level*env*(mid-base)/Math.sqrt(a)
  }
 }
 const max=pcm.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
 for(let i=0;i<pcm.length;i++){
  const fade=Math.min(1,i/320,(pcm.length-1-i)/640);
  pcm[i]=fade*.84*Math.tanh(1.6*pcm[i]/max)
 }
 execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(hz),'-ac','1','-i','-','-b:a','160k','assets/sfx/'+name+'.mp3'],{input:Buffer.from(pcm.buffer)})
}
// Pass-by peak in seconds, then each band's limits, gain, lag and envelope.
swish('blade',7249,.245,.114,[
 [180,830,.79,.003,.039,.041],[720,2950,.54,-.006,.029,.025],
 [2850,8550,.22,-.011,.019,.017],[125,430,.54,.018,.038,.035]
]);
swish('thrust',533,.19,.088,[
 [190,630,.75,.01,.027,.029],[620,2050,.66,0,.024,.023],
 [2400,7500,.24,-.008,.017,.018]
]);
swish('sweep',371,.343,.168,[
 [68,257,.95,.019,.056,.055],[115,495,.66,0,.053,.051],
 [400,1520,.39,-.012,.04,.038],[1750,5300,.135,-.02,.028,.029]
]);
