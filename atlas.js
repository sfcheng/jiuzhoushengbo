'use strict';
// Six seats in clockwise order, in hundredths of the map radius. Roads
// terminate in the forecourt, leaving the actual city footprint unwalkable.
const seats=[
 [[-47,74],[-91,-6],[-39,-81],[47,-70],[88,11],[41,75]],
 [[-54,68],[-85,4],[-54,-70],[35,-84],[84,-18],[56,59]],
 [[-36,79],[-89,23],[-64,-59],[51,-68],[82,-8],[64,57]],
 [[-55,63],[-79,-12],[-33,-86],[57,-75],[85,14],[34,76]],
 [[-35,83],[-77,27],[-62,-65],[35,-82],[74,-31],[58,61]],
 [[-53,54],[-92,-8],[-36,-66],[44,-86],[81,1],[48,69]],
 [[-38,81],[-85,11],[-49,-74],[37,-78],[86,-12],[62,58]],
 [[-61,65],[-88,-21],[-36,-78],[54,-69],[89,7],[38,73]],
 [[-39,64],[-87,19],[-66,-51],[42,-82],[81,-29],[56,67]],
 [[-61,60],[-89,13],[-33,-82],[35,-79],[83,6],[61,56]],
 [[-40,76],[-83,17],[-50,-65],[68,-57],[81,24],[31,85]],
 [[-49,72],[-86,-8],[-45,-78],[49,-74],[89,-1],[44,75]]
];
const forecourt=3.64;
function channel(map,z){return 1.45*Math.sin(.225*z+map*.5)+.36*Math.cos(.55*z)-.8}
function channelWidth(map,z,expanded){
 const lake=[3,7,10].includes(map);
 return 1.19+.28*Math.sin(z*.41)+(lake?(expanded?1.61+1.29*Math.cos(z*.235+map):1.85):0)
}
const mapVersion=6;
function geography(map,version=mapVersion){
 if(version<3){const legacy=legacyGeography(map);return placeWorks(legacy,legacy.passes)}
 const kunlun=map===11&&version>=6;
 const wide=version>=4,size=Math.floor(map/3),R=kunlun?105:(wide?[50,62,74,86]:[24,29,35,41])[size],rng=seed(map*471+41);
 const pts=[],links=[],drops={},guards={},forks=[],hubs=[],passes=[];
 const land={map,size,R,pts,links,drops,guards,forks,hubs,extent:Math.max(48,R+21),district:9.6+size*1.12};
 function dot(x,z){
  const n=pts.length;pts.push({x,z,n,to:[]});return n
 }
 // Keep each map's irregular silhouette, opening up the tightest pairs.
 land.wide=wide;
 if(wide)land.district=15+size*1.8;
 const cities=land.cities=seats[map].map(([x,z],i)=>{
  if(!wide)return dot(R*x/100,R*z/100);
  const angle=Math.PI*(2+i)/3;
  return dot(R*(.004*x+.546*Math.cos(angle)),R*(.004*z+.546*Math.sin(angle)))
 });
 const gate=n=>cities.includes(n)?{...pts[n],z:pts[n].z+forecourt}:pts[n];
 const outside=(x,z)=>cities.every(n=>Math.abs(x-pts[n].x)>2.93||Math.abs(z-pts[n].z)>2.53);
 // Joints at opposing banks split the river crossings from the wilderness.
 const delta=(map%3-1)*.085;
 for(const [i,n] of cities.entries()){
  const {x,z}=gate(n),side=Math.sign(x),middle=i===1||i===4;
  forks.push(dot(x-side*(middle?5.65:4.26),z+(middle?.19:.85)));
  const north=i===2||i===3,sign=north?-1:1;
  const hx=side*(middle?R*(.36+delta*.45):5.5+size*.65+rng()*1.3);
  const hz=middle?(rng()-.5)*R*.24:sign*R*(.28+delta*.5+rng()*.116);
  hubs.push(dot(hx,hz));
  passes.push(dot(side*R*(middle?.625:.50+delta*.32),middle?hz+R*(i===1?-.16:.16):sign*R*(.34+rng()*.085)));
 }
 // Keep mines out of the junctions, even in the narrow northern passes.
 for(const n of passes){
  const p=pts[n],anchors=[...forks,...hubs,...passes.filter(v=>v!==n)];
  let best=Infinity,place;
  for(let i=0;i<180;i++){
   const d=i/18,x=p.x+d*Math.sin(i*2.4),z=p.z+d*Math.cos(i*2.4);
   if(Math.abs(x)<5.7||cities.some(c=>dist(pts[c],{x,z})<5.7)||!outside(x,z))continue;
   const score=d+10*Math.max(0,5-Math.min(...anchors.map(k=>dist(pts[k],{x,z}))));
   if(score<best){place={x,z};best=score}
   if(best<=d)break
  }
  Object.assign(p,place)
 }
 // Route blocked segments via visible corners instead of crossing walls.
 const corners=cities.flatMap(n=>[-1,1].flatMap(s=>[-1,1].map(t=>({x:pts[n].x+3.44*s,z:pts[n].z+3.02*t}))));
 function clear(a,b){
  const count=Math.ceil(dist(a,b)*4);
  for(let j=0;j<count;j++)if(!outside(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count))return false;
  return true
 }
 function detour(a,b){
  const nodes=[a,b,...corners],cost=nodes.map(()=>Infinity),prev=[],done=new Set();
  cost[0]=0;
  while(!done.has(1)){
   let k=-1;
   for(let j=0;j<nodes.length;j++)if(!done.has(j)&&cost[j]<(cost[k]??Infinity))k=j;
   if(k<0)throw Error('Unreachable gate on map '+map);
   done.add(k);
   for(let j=1;j<nodes.length;j++){
    const d=cost[k]+dist(nodes[k],nodes[j]);
    if(d<cost[j]&&clear(nodes[k],nodes[j])){cost[j]=d;prev[j]=k}
   }
  }
  const path=[];
  for(let j=1;j!==0;j=prev[j])path.unshift(nodes[j]);
  return path
 }
 function road(a,b,bend=0,min=2){
  const A=gate(a),B=gate(b),length=dist(A,B),n=Math.max(min,Math.ceil(length/1.09));
  const path=[a],curve=[];
  for(let j=1;j<n;j++){
   const t=j/n,q=bend*Math.sin(t*Math.PI)+.29*Math.sin(t*Math.PI*2);
   curve.push({x:A.x+(B.x-A.x)*t+(B.z-A.z)*q/length,z:A.z+(B.z-A.z)*t-(B.x-A.x)*q/length})
  }
  curve.push(B);
  const line=curve.every((p,j)=>clear(curve[j-1]||A,p))?curve:detour(A,B);
  let start=A;
  for(const p of line){
   const count=line===curve?1:Math.ceil(dist(p,start)/1.09);
   for(let j=1;j<=count;j++){
    const id=j===count&&p===B?b:dot(start.x+(p.x-start.x)*j/count,start.z+(p.z-start.z)*j/count),last=path.at(-1);
    pts[id].to.push(last);pts[last].to.push(id);path.push(id)
   }
   start=p
  }
  links.push(path);return path
 }
 const guard=(n,i,tier)=>guards[n]={f:i%6,army:[[5+size*2,2+size,0,0,0,0,0],[8+size*2,3,1,0,0,0,0],[10,6,4,2,1,0,0]][tier].slice()};
 const mid=path=>path[Math.floor(path.length/2)];
 const central=dot(map%2?5.1:-6.7,(rng()-.5)*5);
 for(let i=0;i<6;i++){
  const next=(i+1)%6,side=i<3?-1:1;
  const approach=road(cities[i],forks[i],-.49*side,5);
  drops[approach[3]]=2;
  const local=road(forks[i],passes[i],side*(1+rng()));
  drops[local[Math.max(1,Math.floor(local.length*.42))]]=i%2?1:0;
  guard(passes[i],4,1);
  const high=road(passes[i],hubs[i],.95*side);
  drops[mid(high)]=i%2?4:5;
  // Long outer roads allow armies to avoid the contested inland passes.
  const border=road(forks[i],forks[next],(i===2||i===5?-.47:1.04)*(1+rng()));
  drops[border[2]]=3;drops[border.at(-3)]=i%2?0:1;
  if(wide){
   // Give every starting province a second day of exploration and building supplies.
   drops[border[8]]=i%2?0:1;
   drops[border.at(-10)]=9;
   drops[border.at(-15)]=i%2?4:5;
   if(local.length>18)drops[local.at(-5)]=2
  }
  guard(border[Math.floor(border.length*(i===2||i===5?.29:.5))],i+4,0);
  const inner=road(hubs[i],hubs[next],.35+delta*5);
  drops[inner[Math.max(1,Math.floor(inner.length*.24))]]=6+(i+map)%6;
  if(map%3===2||i%3===1||map===9&&i%2===0){
   const spur=road(forks[i],hubs[i],-side*(2.4+size*.5));
   drops[mid(spur)]=9
  }
  if(i%3===1||map%3===1&&i%2===0||map%3===2&&i%3===0){
   const path=road(hubs[i],central,.89*side);
   const site=path[Math.max(1,Math.floor(path.length*.31))];
   drops[site]=12+(i+map)%4;guard(site,i+1,1)
  }
  if(size>0&&i!==2&&i!==5){
   const branch=road(passes[i],mid(border),.62);
   drops[mid(branch)]=7+i%2
  }
 }
 drops[central]=10;guard(central,3,2);
 // Leave the bridge decks clear. Keep an associated guard with its treasure.
 const occupied=[...passes,...forks];
 for(const key of Object.keys(drops)){
  const n=+key;
  const free=p=>Math.abs(p.x-channel(map,p.z))>channelWidth(map,p.z,true)+.63&&
   occupied.every(i=>dist(pts[i],p)>1.14);
  if(!free(pts[n])){
   const alt=pts.filter(p=>p.n>central&&drops[p.n]==null&&!guards[p.n]&&free(p))
     .sort((a,b)=>dist(pts[n],a)-dist(pts[n],b))[0];
   if(alt){
    drops[alt.n]=drops[n];delete drops[n];
    if(guards[n]){guards[alt.n]=guards[n];delete guards[n]}
    occupied.push(alt.n);continue
   }
  }
  occupied.push(n)
 }
 // Append additional provinces without renumbering old saves.
 if(version>=5&&size>=2)for(let i=0;i<6;i++){
  const home=pts[cities[i]],angle=Math.atan2(home.z,home.x);
  const gap=kunlun?34:12;
  let site,best=-Infinity;
  for(let j=0;j<72;j++){
   const a=angle+(j%2?1:-1)*(.72+Math.floor(j/2)*.072);
   const x=home.x+gap*Math.cos(a),z=home.z+gap*Math.sin(a);
   if(Math.hypot(x,z)>R-(kunlun?7:1)||Math.abs(x)<9||pts.some(p=>Math.hypot(p.x-x,p.z-z)<5.2))continue;
   const rivals=cities.filter((n,j)=>j!==i&&(kunlun||j<6));
   const score=Math.min(...rivals.map(n=>dist(pts[n],{x,z})));
   if(score>best){best=score;site={x,z}}
  }
  if(site==null)throw Error('Missing second city');
  const n=dot(site.x,site.z);cities.push(n);
  for(const s of [-1,1])for(const t of [-1,1])corners.push({x:site.x+3.44*s,z:site.z+3.02*t});
  road(n,kunlun?passes[i]:forks[i],.4);road(n,cities[i],-.37)
 }
 return placeWorks(land,passes)
}
// Road IDs stay stable across saves. Each home region has four ordinary
// producers, with guarded deposits of rare materials farther inland.
function placeWorks(land,passes){
 const {pts,cities,forks,drops,guards,map}=land,works=land.works={};
 for(const [i,n] of passes.entries())works[n]={kind:4+(i+map)%2,owner:-1};
 const blocked=[...Object.keys(drops),...Object.keys(guards),...passes].map(n=>pts[n]);
 const choices=pts.filter(p=>!cities.includes(p.n)&&!forks.includes(p.n)&&p.to.length===2&&
  Math.abs(p.x-channel(map,p.z))>channelWidth(map,p.z,true)+1.8&&
  cities.every(n=>dist(p,pts[n])>5.2)&&blocked.every(q=>dist(p,q)>1.95));
 const placed=passes.map(n=>pts[n]);
 for(const kind of [2,3,1,0])for(const [i,n] of forks.entries()){
  const origin=pts[n],target=[13,10,4,6][kind]*land.R/50;
  let best=Infinity,site;
  for(const p of choices){
   const d=dist(p,origin),value=Math.abs(d-target)+.2*d;
   if(value>=best||placed.some(q=>dist(p,q)<4))continue;
   best=value;site=p
  }
  if(site){works[site.n]={kind,owner:-1};placed.push(site)}
 }
 return land
}
