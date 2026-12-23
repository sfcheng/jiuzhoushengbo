'use strict';
const cols=12,rows=10,deployDepth=2;
const inField=t=>t.x>=0&&t.x<cols&&t.z>=0&&t.z<rows,
 inCamp=(side,t)=>inField(t)&&(side? t.x>=cols-deployDepth:t.x<deployDepth),
 blocked=(B,t)=>!inField(t)||B.rocks.includes(cellID(t.x,t.z));
// Derive the same terrain for deployment, manual play and fast resolution.
function fieldRocks(e){
 let v=(e.n*13+G.map*7)%6,x=3+v%3,z=1+Math.floor(v/2);
 return [cellID(x,z),cellID(cols-1-x,rows-1-z)]
}
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z),adj=(a,b)=>distance(a,b)===1,count=a=>Math.ceil(Math.max(0,a.life)/hp[a.k]),is=(a,f,k)=>a.f===f&&a.k===k,hasSkill=(a,i)=>a.skills.includes(i),
 squad=(B,side)=>B.us.filter(a=>a.life>0&&a.s===side),others=(B,a)=>squad(B,1-a.s),allies=(B,a)=>squad(B,a.s),
 nameOf=a=>a.wall?'城防弓手':units(a.f,a.k)[0],
 atCell=(B,t)=>B.us.find(a=>a.life>0&&a.x===t.x&&a.z===t.z),
 cellID=(x,z)=>x+z*cols,cell=n=>({x:n%cols,z:Math.floor(n/cols)}),near=t=>[[0,1],[1,0],[0,-1],[-1,0]].map(([x,z])=>({x:x+t.x,z:z+t.z})).filter(inField);
function combat(e){
 let B={us:[],e,rocks:fieldRocks(e),round:0,done:false,cast:[false,false],seen:[{},{}],line:[],ids:[e.p,e.q],player:e.p===G.you?0:1};
 [commander(e,0).army,e.army].forEach((army,s)=>{
  const leader=commander(e,s);
  const bonus=leader?levelDamage(leader.xp):0;
  const f=s?e.f:e.p,size=army.filter(Boolean).length;let j=0;
  const gap=Math.min(3,(rows-1)/Math.max(1,size-1));
  army.forEach((n,k)=>{if(n)B.us.push({id:B.us.length,f,s,k,life:hp[k]*n,max:n*hp[k],x:s?cols-1:0,z:Math.floor((rows-1)/2+(j++-(size-1)/2)*gap),speed:fly(f,k)?6:ranged(f,k)?3:4+(k%2),hits:0,bonus,skills:leader?.skills||[],gear:leader?.items||[]})})
 });
 if(e.archers){
  const life=e.archers*hp[3];
  B.us.push({id:B.us.length,f:2,s:1,k:3,wall:true,life,max:life,x:cols-2,z:4,speed:3,hits:0,bonus:0,skills:[],gear:[]})
 }
 nextActor(B);return B
}
function nextActor(B){
 if(!squad(B,0).length||!squad(B,1).length){B.done=true;return}
 let u;
 while(!u||u.life<=0){
  if(!B.line.length){
   if(++B.round>10){B.done=true;return}
   B.line=B.us.filter(a=>a.life>0).sort((a,b)=>+!!a.last-+!!b.last||b.speed-a.speed||(B.round%2?b.s-a.s:a.s-b.s)||a.k-b.k).map(a=>a.id);
   for(let a of B.us){a.ret=is(a,0,0)?2:1;a.last=false;a.march=0}
  }
  u=B.us[B.line.shift()]
 }
 u.block=false;B.u=u
}
function canWait(B){
 return !B.done&&B.u.waitedRound!==B.round&&B.line.some(id=>B.us[id].life>0)
}
function waitTurn(B){
 if(!canWait(B))return false;
 // Postpone the same action. Debuffs and damage tick only when it is spent.
 B.u.waitedRound=B.round;
 B.line.push(B.u.id);
 nextActor(B);
 return true
}
function resultOf(B){
 let a=zero(),b=zero();for(let u of B.us)if(!u.wall)(u.s?b:a)[u.k]=count(u);
 const archers=B.us.find(u=>u.wall);
 return {a,b,archers:archers?count(archers):0,win:!squad(B,1).length}
}
function speed(B,a){
 let free=allies(B,a).some(o=>is(o,4,5)&&adj(a,o));
 return !free&&a.root?0:Math.max(1,(fly(a.f,a.k)?7:ranged(a.f,a.k)?3:5)+(B.round===1&&is(a,4,0)?2:0)+(a.march||0)-(free?0:a.slow||0))
}
function moves(B,a){
 let steps=[{x:a.x,z:a.z,n:0}],dest=[steps[0]],seen=new Set([cellID(a.x,a.z)]);
 const limit=speed(B,a),flying=fly(a.f,a.k);
 for(let v of steps)if(v.n<limit)for(let t of near(v)){
  let id=cellID(t.x,t.z);if(seen.has(id))continue;seen.add(id);
  let o=atCell(B,t);t.n=v.n+1;t.prev=v;
  const wall=blocked(B,t);
  if(flying||!wall&&(!o||is(a,5,3)&&o.s===a.s))steps.push(t);
  if(!wall&&!o)dest.push(t)
 }
 return dest
}
// Melee includes the four corners. Movement, auras and area effects
// keep their original four-neighbour distances.
function inMelee(a,b){
 return Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))===1
}
function attackSpots(B,a,b,path=moves(B,a)){
 if(a.skip||!b||!b.life||b.s===a.s)return [];
 if(ranged(a.f,a.k)){
  // A pinned shooter can only fight an adjacent enemy from its own tile.
  if(!others(B,a).some(o=>inMelee(a,o))||inMelee(a,b))return [path[0]];
  return []
 }
 return path.filter(t=>inMelee(t,b))
}
// Path order is shortest first for AI, the initiative strip and central clicks.
function attackSpot(B,a,b,path){
 return attackSpots(B,a,b,path)[0]||null
}
function pushUnit(B,a,b,spaces=1){
 if(is(b,1,2))return;
 let dx=b.x-a.x,dz=b.z-a.z,dir=Math.sign(spaces);
 let x=Math.abs(dx)>=Math.abs(dz)?Math.sign(dx)*dir:0,z=x&&!inMelee(a,b)?0:Math.sign(dz)*dir;
 for(let i=0;i<Math.abs(spaces);i++){let t={x:b.x+x,z:b.z+z};if(atCell(B,t)||blocked(B,t))return;Object.assign(b,t)}
}
function castSpell(B,s,a,t){
 if(B.cast[s]||B.ids[s]<0)return false;
 let f=B.ids[s];if(!a||!a.life||a.s!==(f===3?1-s:s))return false;
 const from={x:a.x,z:a.z};
 if(f===0)a.ward=2;
 if(f===1){
  let o=atCell(B,t);if(!o||o.s!==s||o===a)return false;
  [o.x,a.x]=[a.x,o.x];[o.z,a.z]=[a.z,o.z]
 }
 if(f===2){if(blocked(B,t)||atCell(B,t)||distance(a,t)>2)return false;a.x=t.x;a.z=t.z}
 if(f===3)a.skip=true;
 if(f===4)allies(B,a).forEach(o=>o.march=2);
 if(f===5){if(count(a)===a.max/hp[a.k])return false;a.life=Math.min(a.max,a.life+Math.ceil((a.max/hp[a.k]-count(a))/2)*hp[a.k])}
 B.cast[s]=true;B.onCast?.(f,a,from);return true
}
function hurt(B,a,n){
 a.life=Math.max(0,a.life-Math.round(n));
 if(!a.life){
  if(is(a,5,0)&&!a.saved){a.life=hp[0];a.saved=true}
  else if(a.k!==6){let saint=allies(B,a).find(v=>is(v,0,5)&&!v.saved);if(saint){saint.saved=true;a.life=Math.ceil(a.max/hp[a.k]/4)*hp[a.k]}}
 }
}
function strike(B,a,b,from,ret=false,onCounter){
 let melee=inMelee(a,b),d=atk[a.k]*count(a),first=a.hits===0,step=distance(from,a),team=B.seen[a.s],other=B.seen[b.s];a.hits++;
 if(a.bonus)d*=1+a.bonus/100;
 if(melee&&ranged(a.f,a.k)&&!is(a,2,6))d*=.5;
 if(B.round===1)d*=(hasSkill(a,2)?1.15:1)*(hasSkill(b,3)?.85:1);
 if(is(a,2,1))d*=1.2;if(is(a,2,3)&&distance(a,b)>=5)d*=1.3;
 if(is(a,5,1)&&b.life<b.max/2)d*=1.3;
 if(is(a,1,3)&&step>=3)d*=1.3;
 if(is(a,3,4)&&a.life<a.max/2)d*=1.4;
 if(is(a,3,0)&&allies(B,a).some(o=>o!==a&&adj(o,b)))d*=1.3;
 if(is(a,4,2))d*=1+Math.min(4,step)*.1;
 if(b.block)d*=.6;if(b.ward){d*=.5;b.ward--}
 if(b.mark){d*=1.3;b.mark=false}
 let nearby=allies(B,b).filter(o=>adj(o,b));
 if(nearby.some(o=>is(o,0,2)&&o.block))d*=.8;
 if(melee){
  if(is(b,1,5)&&!b.mirror){b.mirror=true;d=0}
  if(b.gear.includes(14)&&!other.jade){other.jade=true;d*=.5}
 }else{
  if(is(b,3,2)&&!b.mirror){b.mirror=true;d=0}
  if(hasSkill(b,1)&&!other.shelter){other.shelter=true;d*=.5}
  if(nearby.some(o=>is(o,2,2)&&o.z===b.z&&(o.x-b.x)*(b.s?-1:1)===1))d*=.5
 }
 hurt(B,b,d);
 if(ret||!d)return;
 let noRet=is(a,2,4)||is(a,4,3)&&step>=3||hasSkill(a,0)&&!team.vanguard||is(a,0,3);
 if(melee)team.vanguard=true;
 if(is(a,0,1)){let o=allies(B,a).find(t=>t.life%hp[t.k]);if(o)o.life=Math.min(o.life+Math.round(d*.3),count(o)*hp[o.k])}
 if(is(a,0,3))b.ret=0;
 if(is(a,0,6))b.slow=2;
 if(is(a,1,1)||is(a,3,1)){b.dot=d*(a.f===1?.3:.2);b.turns=a.f===1?1:2}
 if(is(a,1,6)&&first)[b,...nearby].forEach(o=>o.slow=10);
 if(is(a,3,3)&&first)b.root=true;
 if(is(a,5,2))b.last=true;
 if(is(a,5,5))b.mark=true;
 if(is(a,5,6)&&first&&b.life<=b.max*.2)hurt(B,b,b.life);
 if(is(a,3,6)&&first)B.pool={x:a.x,z:a.z,s:a.s,end:B.round+1};
 if(is(a,2,0)||is(a,1,4))if(nearby.length)hurt(B,nearby[0],d*.5);
 if(is(a,0,4)&&first||is(a,4,4))nearby.filter(t=>a.f===0||t.x===b.x).forEach(t=>hurt(B,t,d*(a.f===0?1:.5)));
 if(is(a,4,6)||is(a,2,5))for(let j=1;j<=(a.f===2?1:2);j++){
  let t=atCell(B,{x:b.x+j*(b.x-a.x),z:b.z+j*(b.z-a.z)});if(t&&t.s!==a.s)hurt(B,t,d*(a.f===2?.7:1))
 }
 if(melee&&b.life>0&&b.ret>0&&!noRet){
  b.ret--;onCounter?.();strike(B,b,a,b,true)
 }
 if(b.life>0){
  if(is(a,3,5)||is(a,5,4)&&first)pushUnit(B,a,b,a.f===3?-1:-2);
  else if(is(a,2,6)&&melee||is(a,4,1)&&first||a.gear.includes(15)&&!melee&&!team.fan){pushUnit(B,a,b);if(!melee)team.fan=true}
 }
 if(is(a,1,0)){a.x=from.x;a.z=from.z}
}
function turnAction(B,spot,target,onCounter){
 let a=B.u,from={x:a.x,z:a.z};if(!spot)a.block=true;else{a.x=spot.x;a.z=spot.z}
 if(target)strike(B,a,target,from,false,onCounter);
 if(a.turns&&a.life){hurt(B,a,a.dot);a.turns--}
 if(B.pool&&B.pool.s!==a.s&&B.round<=B.pool.end&&adj(a,B.pool)&&a.life)hurt(B,a,a.max*.1);
 a.skip=a.root=false;a.slow=0;nextActor(B)
}
function autoOrder(B){
 let a=B.u,s=a.s,foes=others(B,a),friends=allies(B,a),f=B.ids[s];
 if(!B.cast[s]&&f>=0){
  let top=list=>list.sort((a,b)=>count(b)*atk[b.k]-count(a)*atk[a.k])[0];
  if(f===0||f===4)castSpell(B,s,top(friends));
  if(f===3)castSpell(B,s,top(foes));
  if(f===5)castSpell(B,s,friends.find(o=>o.life<o.max*.7));
  if(f===2&&ranged(a.f,a.k)&&foes.some(o=>inMelee(a,o))){
    let t=moves(B,a).find(t=>t.n&&t.n<=2&&!foes.some(o=>inMelee(o,t)));if(t)castSpell(B,s,a,t)
  }
  if(f===1&&ranged(a.f,a.k)&&foes.some(o=>inMelee(a,o))){
    let o=friends.find(o=>!ranged(o.f,o.k));if(o)castSpell(B,s,a,o)
  }
 }
 let path=moves(B,a),target=foes.sort((u,v)=>atk[v.k]*count(v)/(v.life+2)-atk[u.k]*count(u)/(u.life+2)).find(b=>attackSpot(B,a,b,path));
 if(target)return [attackSpot(B,a,target,path),target];
 // Reverse flood avoids stopping in front of rocks or a line of allies.
 const queue=foes.slice(),cost=Array(cols*rows).fill(Infinity),air=fly(a.f,a.k);
 for(let u of queue)cost[cellID(u.x,u.z)]=0;
 for(let u of queue)for(let t of near(u)){
  let i=cellID(t.x,t.z);
  if(cost[i]!==Infinity)continue;
  if(!air&&(blocked(B,t)||atCell(B,t)&&!is(a,5,3)))continue;
  cost[i]=cost[cellID(u.x,u.z)]+1;queue.push(t)
 }
 let q=path.sort((v,w)=>cost[cellID(v.x,v.z)]-cost[cellID(w.x,w.z)]||v.n-w.n)[0];
 return [q.n?q:null,null]
}
function simulate(B){
 while(!B.done)turnAction(B,...autoOrder(B));
 return resultOf(B)
}
