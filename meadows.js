'use strict';
// Append a fixed grid after the road IDs. An obstacle changes edges, never save IDs.
function connectMeadows(){
 const step=.52,radius=land.R+5,width=2*Math.ceil(radius/step)+1;
 const start=mapSites.length,half=(width-1)/2;
 const bins=new Map(),key=(x,z)=>Math.floor(x)+128*Math.floor(z);
 for(const n of Object.keys(G.shrines)){
  const {x,z}=mapSites[n];land.obstacles.push({x,z,r:.81})
 }
 for(const o of land.obstacles){
  for(let x=Math.floor(o.x-o.r);x<=o.x+o.r;x++)for(let z=Math.floor(o.z-o.r);z<=o.z+o.r;z++){
   const k=key(x,z);if(!bins.has(k))bins.set(k,[]);
   bins.get(k).push(o)
  }
 }
 const castles=land.cities.map(n=>land.pts[n]);
 function clear(x,z){
  if(x*x+z*z>radius*radius||bank(x,z)<.19)return false;
  for(const c of castles)if(Math.abs(x-c.x)<2.48&&Math.abs(z-c.z)<2.12)return false;
  const near=bins.get(key(x,z));
  if(near)for(const o of near)if((x-o.x)**2+(z-o.z)**2<o.r*o.r)return false;
  return true
 }
 const id=(i,j)=>start+(j+half)*width+i+half;
 function link(a,b){
  if(!b?.open)return;
  const dx=(b.x-a.x)/5,dz=(b.z-a.z)/5;
  for(let k=1;k<=4;k++)if(!clear(a.x+k*dx,a.z+k*dz))return;
  a.to.push(b.n);b.to.push(a.n)
 }
 const offsets=[[-1,0],[-2,0],[-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],[-1,-2],[0,-2],[1,-2]];
 for(let j=-half;j<=half;j++)for(let i=-half;i<=half;i++){
  const x=i*step,z=j*step,n=id(i,j),p={x,z,n,to:[],grass:true,open:clear(x,z)};
  mapSites.push(p);land.pts.push(p);
  if(p.open)for(const [u,v] of offsets)link(p,mapSites[id(i+u,j+v)])
 }
 for(let n=0;n<start;n++){
  const p=mapSites[n],a=G.shrines[n]?{...p,z:p.z+1}:p;
  if(!clear(a.x,a.z))continue;
  const i=Math.round(a.x/step),j=Math.round(a.z/step);
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
   const b=mapSites[id(i+dx,j+dz)];
   if(b?.open&&dist(a,b)<1.18)link(a,b)
  }
 }
 // Hide unreachable pockets between cliffs from ground selection.
 const todo=[0],seen=new Uint8Array(mapSites.length);seen[0]=1;
 for(let i=0;i<todo.length;i++)for(const n of mapSites[todo[i]].to)if(!seen[n]){todo.push(n);seen[n]=1}
 land.walkable=todo.map(i=>mapSites[i]);
 land.sites=mapSites
}
function selectGround(v){
 let best=null,score=.73;
 for(const p of land.walkable){
  const d=Math.hypot(p.x-v.x,p.z-v.z)+(p.grass?.115:0);
  if(d<score){score=d;best=p.n}
 }
 if(best!=null)selectNode(best,false);
 else{selectNode(null);toast('此处无法落脚，请选择附近的草地或道路')}
}
// A single breadth-first search also supplies all destinations scored by the AI.
// Among equal day costs, favour short, straight runs and existing roads.
function meadowRoute(p,target,shortcuts){
 const sites=land.sites,stamp=p.id+'/'+p.n+'/'+Object.keys(shortcuts).join(',');
 if(land.search?.stamp!==stamp){
  const count=sites.length,prev=new Int32Array(count).fill(-1),steps=new Uint16Array(count),cost=new Float32Array(count);
  const queue=new Int32Array(count);
  let i=0,end=1;queue[0]=p.n;steps[p.n]=1;
  while(i<end){
   const a=queue[i++],u=sites[a],before=sites[prev[a]],depth=steps[a]+1;
   for(const n of shortcuts[a]==null?u.to:[shortcuts[a],...u.to]){
    if(steps[n]&&steps[n]<depth)continue;
    const v=sites[n],dx=v.x-u.x,dz=v.z-u.z;
    let score=cost[a]+Math.sqrt(dx*dx+dz*dz)+(v.grass?.038:0);
    if(before)score+=.095*(Math.abs(dx-u.x+before.x)+Math.abs(dz-u.z+before.z));
    if(!steps[n]){queue[end++]=n;steps[n]=depth}
    else if(score>=cost[n])continue;
    prev[n]=a;cost[n]=score
   }
  }
  land.search={stamp,prev}
 }
 const path=[],prev=land.search.prev;
 for(let n=+target;prev[n]>=0;n=prev[n])path.push(n);
 return path.reverse()
}
