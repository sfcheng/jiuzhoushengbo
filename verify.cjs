// Run the production strategy and tactical rules without a browser.
const fs = require('node:fs'), vm = require('node:vm');
const context = vm.createContext({console,assert:require('node:assert/strict')});
for(const name of ['data.js','world.js','combat.js','scene.js','meadows.js']) {
 vm.runInContext(fs.readFileSync(name,'utf8'),context,{filename:name});
}
vm.runInContext(`
const player=2;startState(0,player,false);
const p=me(),base=towns(p)[0],occupier=G.ps[3],alt=G.cities[2];
p.n=-1;checkLife();assert(!p.out);p.n=land.forks[0];G.day=5;
alt.id=p.id;base.id=3;checkLife();assert.equal(p.lost,null);alt.id=alt.origin;checkLife();
assert.equal(p.lost,5);G.sunset=true;G.day=11;checkLife();assert(!p.out);G.day=12;G.sunset=false;capture(p,alt.n);assert.equal(p.lost,null);alt.id=alt.origin;checkLife();assert.equal(p.lost,12);G.day=19;G.sunset=true;checkLife();assert(p.out);
startState(0,2,false);towns(me())[0].id=1;me().n=-1;checkLife();assert(me().out);
console.log('city rules pass')
startState(0,player,false);
const walker=me(),logPile=land.links[0][3],junction=land.forks[0];
walker.n=logPile;walker.pickup=true;G.goal=junction;walker.mp=0;
assert.equal(claimDrop(walker),undefined);assert.equal(G.drops[logPile],2);
G.goal=logPile;walker.pickup=false;assert.equal(claimDrop(walker),undefined);
walker.pickup=true;assert.equal(claimDrop(walker),2);assert.equal(claimDrop(walker),undefined);
const npc=G.ps[3];npc.n=logPile;npc.target=junction;npc.pickup=true;G.drops[logPile]=0;
assert.equal(claimDrop(npc),undefined);npc.target=logPile;assert.equal(claimDrop(npc),0);
console.log('target-only pickup pass');
startState(0,2,false);
me().army=[5,4,3,2,1,0,0];
const meet={p:2,f:4,q:4,n:22,army:[0,0,0,0,3,2,2]},battle=combat(meet);
assert.equal(cols*rows,120);
assert.equal(new Set(battle.us.map(a=>cellID(a.x,a.z))).size,8);
for(let i=0;i<120;i++){
 const pos=cell(i);assert.equal(cellID(pos.x,pos.z),i);
 assert.equal(inCamp(0,pos),pos.x<2);assert.equal(inCamp(1,pos),pos.x>9)
}
for(let u of battle.us){
 assert(inCamp(u.s,u));assert(!blocked(battle,u));
 assert(moves(battle,u).every(t=>inField(t)&&!blocked(battle,t)))
}
const infantry=battle.us[0],archer=battle.us[1],bird=battle.us[5];
assert.equal(speed(battle,infantry),5);assert.equal(speed(battle,archer),3);assert.equal(speed(battle,bird),7);
const rock=cell(battle.rocks[0]);
infantry.x=rock.x-1;infantry.z=rock.z;
let detour=moves(battle,infantry).find(t=>t.x===rock.x+1&&t.z===rock.z);
assert.equal(detour.n,4);for(let t=detour;t;t=t.prev)assert(!blocked(battle,t));
const flyer={...bird,x:infantry.x,z:infantry.z};
assert.equal(moves(battle,flyer).find(t=>t.x===rock.x+1&&t.z===rock.z).n,2);
assert.equal(castSpell(battle,0,infantry,rock),false);
pushUnit(battle,{x:infantry.x-1,z:infantry.z},infantry,2);assert.equal(infantry.x,rock.x-1);
assert.equal(castSpell(battle,0,infantry,{x:rock.x-1,z:rock.z+1}),true);
assert.deepEqual(battle.rocks,combat(meet).rocks);
console.log('12 x 10 terrain, movement and deployment pass');
let wins=[0,0,0,0,0,0],bad=[],days=0;for(let r=0;r<72;r++){let i=r%12;
 startState(i,Math.floor(r/12),false);G.spectate=true;let battles=0,rounds=0;
 for(;G.day<151&&!G.finished;){
  for(let idx of G.order){
   let p=G.ps[idx];if(p.out||p.n<0)continue;
   while(p.mp>0&&p.n>=0&&!G.finished){
    if(!p.moved||p.target==null||p.target===p.n)aiPlan(p);
    let n=route(p,p.target)[0];if(n==null)break;
    const e=enemy(p,n);p.moved=true;p.mp--;
    if(e){let b=combat(e),r=simulate(b);battles++;rounds+=b.round;resolve(e,r)}else capture(p,n);
    if(p.n===n){let k=claimDrop(p);if(k!=null)take(p,k);let s=G.shrines[n];if(s){s.owner=p.id;s.type=p.id===1?2:1}}
    const alive=G.ps.filter(o=>o.n>=0&&!o.out);
    if(new Set(alive.map(o=>o.n)).size!==alive.length)throw Error('stacked')
   }
   if(G.finished)break;
  }
  G.sunset=true;checkLife();G.sunset=false;if(!G.finished)dawn()
 }
 days+=G.day;if(G.day>=150)bad.push(r);else wins[G.ps.find(p=>!p.out).id]++ }console.log({bad,wins,days:days/72})
assert.deepEqual(bad,[]);
assert.equal(total(wins),72);
// Use the rendered gate positions and real river banks with a known test obstacle.
const {sin,cos}=Math;
for(let map=0;map<12;map++){
 startState(map,2,false);approachRoads();
 const roadSteps=G.cities.map(c=>route(me(),c.n).length);
 land.obstacles=[{x:8,z:4,r:1.55}];connectMeadows();
 const turf=land.walkable.filter(v=>v.grass);
 assert(turf.length>100);
 for(const v of turf){
  assert(bank(v.x,v.z)>=.19);
  assert(Math.hypot(v.x-8,v.z-4)>=1.55);
  for(const n of v.to)assert(mapSites[n].to.includes(v.n))
 }
 const goal=turf[Math.floor(turf.length*.57)];
 assert.equal(route(me(),goal.n).at(-1),goal.n);
 assert.equal(route(G.ps[3],goal.n).at(-1),goal.n);
 G.cities.forEach((c,i)=>{
  const path=route(me(),c.n);
  if(i)assert.equal(path.at(-1),c.n);
  assert(path.length<=roadSteps[i])
 });
 const shrine=Object.values(G.shrines)[0];
 me().n=shrine.start;assert(route(me(),shrine.end).length>1);
 shrine.owner=me().id;shrine.type=1;
 assert.deepEqual(route(me(),shrine.end),[shrine.end])
}
console.log('12 maps meadow paths, obstacles and shrine shortcuts pass');
`, context);
