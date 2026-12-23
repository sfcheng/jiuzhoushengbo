// Run the production strategy and tactical rules without a browser.
const fs = require('node:fs'), vm = require('node:vm');
const context = vm.createContext({console,structuredClone,assert:require('node:assert/strict')});
for(const name of ['data.js','world.js','atlas.js','combat.js','scene.js','meadows.js','townscape.js','realms.js','landmarks.js','spell-show.js']) {
 vm.runInContext(fs.readFileSync(name,'utf8'),context,{filename:name});
}
vm.runInContext(`
assert.equal(spellBook.length,31);
assert.equal(spellBeats.length,spellBook.length);
spellBeats.forEach((accents,id)=>{
 assert(spellPeriod(id)<=3520);
 assert(accents.length>0&&accents.every((v,k)=>v>(accents[k-1]||0)&&v<1));
});
console.log('31 spell timelines fit the sound bank');
assert.equal(cityPlans.length,factions.length);
assert.equal(new Set(cityPlans.map(plan=>JSON.stringify(plan.sites.map(site=>site.slice(0,2))))).size,factions.length);
for(const plan of cityPlans){
 assert.equal(plan.sites.length,townNames().length);
 assert(Object.values(plan.camera).every(Number.isFinite));
 for(const site of plan.sites)assert(site.every(Number.isFinite));
 if(plan.river)continue;
 const nodes=plan.sites.concat(plan.nodes);
 assert(plan.roads.length>=7);
 const reachable=new Set([0]);
 for(const node of reachable){
  for(const [a,b] of plan.roads){
   if(a===node)reachable.add(b);
   if(b===node)reachable.add(a);
  }
 }
 assert.equal(reachable.size,nodes.length);
 for(const [a,b] of plan.roads){
  const [x,z,,,r]=nodes[a],[X,Z,,,R]=nodes[b];
  assert(Math.hypot(X-x,Z-z)>r+R,'City road needs a free span between its landings');
 }
}
console.log('6 distinct city layouts and connected districts pass');
startState(0,2,false);
assert(G.ps.every(p=>p.mp===12));
me().mp=2;
me().items.push(13);
G.ps[0].mp=0;
dawn();
assert(G.ps.every(p=>p.mp===(p===me()?13:12)));
const oldGame={version:1,ps:[{n:1,mp:2},{n:2,mp:6},{n:-1,mp:0}]};
restoreMovement(restoreMovement(oldGame));
assert.deepEqual(oldGame.ps.map(p=>p.mp),[8,12,0]);
console.log('12 daily steps, boot bonus and save upgrade pass');
{
 startState(0,2,false);
 const hero=me(),guard={f:G.you,army:[5,0,0,0,0,0,0]};
 const points=[[1,3],[0,2],[1,4],[0,4],[3,2]].map((to,n)=>({n,x:n,z:0,to}));
 land.pts=points;G.works={};G.cities=[];hero.n=0;
 for(const p of G.ps)if(p!==hero)p.n=-1;
 for(const sites of [null,points]){
  land.sites=sites;G.guards={1:guard};
  assert.deepEqual(route(hero,2),[3,4,2]);
  assert.deepEqual(route(hero,1),[1]);
  assert.equal(routeThreat(hero,route(hero,2)),null);
  const foe=routeThreat(hero,route(hero,1)).foe;
  assert(foe.guard&&playerEncounter(foe)&&foe.q===-1);
  assert(!playerEncounter(enemy(G.ps[1],1)),'neutral guards do not belong to a matching player faction');
  assert(playerEncounter(enemy(G.ps[1],0)));
  G.guards[3]=guard;
  assert.deepEqual(route(hero,2),[],'a blocked path must not force a fight');
  delete G.guards[1];
  assert.deepEqual(route(hero,2),[1,2],'defeating a guard reopens the road');
 }
 G.cities=[{id:G.you,n:2,army:guard.army}];
 assert(playerEncounter(enemy(G.ps[1],2)),'real player garrisons can be attacked');
 points[1].grass=true;land.guardGrass={3:[1]};land.search=null;
 assert.deepEqual(route(hero,1),[]);
 G.ps[1].n=1;
 assert.deepEqual(route(hero,1),[1],'rival near a guard is still attackable');
 assert.deepEqual(route(hero,2),[],'the detour cannot pass through the rival');
 G.ps[1].n=-1;
 assert.deepEqual(route(hero,1),[]);
}
{
 startState(0,0,false);
 G.guards={};G.works={};me().n=0;
 land.sites=[[0,0,[1,2]],[-3,2,[0,4]],[1,1,[0,3]],[2,2,[2,4]],[3,3,[1,3]]].map(([x,z,to],n)=>({x,z,n,to}));
 assert.deepEqual(route(me(),4),[2,3,4],'avoid a backwards detour even if it uses one fewer hop')
}
console.log('Guard detours, explicit targets, blocked routes, cache invalidation and neutral ownership pass');
const player=2;startState(0,player,false);
const p=me(),base=towns(p)[0],occupier=G.ps[3],alt=G.cities[2];
p.n=-1;checkLife();assert(!p.out);p.n=land.forks[0];G.day=5;
alt.id=p.id;base.id=3;checkLife();assert.equal(p.lost,null);alt.id=alt.origin;checkLife();
assert.equal(p.lost,5);G.sunset=true;G.day=11;checkLife();assert(!p.out);G.day=12;G.sunset=false;capture(p,alt.n);assert.equal(p.lost,null);alt.id=alt.origin;checkLife();assert.equal(p.lost,12);G.day=19;G.sunset=true;checkLife();assert(p.out);
startState(0,2,false);towns(me())[0].id=1;me().n=-1;checkLife();assert(me().out);
console.log('city rules pass');
{
 for(let id=0;id<6;id++){
  startState(6,id,false);
  const house=me(),[home,other]=towns(house);
  assert.equal(G.cities.length,12);
  assert.equal(new Set(G.cities.map(cityName)).size,12);
  assert.equal(roster(house).length,5);
  house.res.fill(90000);
  house.moved=true;house.mp=2;
  assert(hire(house,0,3,other));assert.equal(other.army[0],3);
  assert.equal(house.army[0],10);assert.equal(home.army[0],0);
  assert(improveWall(other));assert.equal(wallGuard(other),4);assert.equal(wallGuard(home),2);
  assert(!improveWall(other));
  const h=member(id,1);
  assert(enlist(other,h));assert(!enlist(other,h));assert.equal(h.mp,dailySteps);
  chooseHero(h);h.mp=4;h.skills=[1];h.xp=1110;h.items=[12];
  G.goal=land.forks[3];chooseHero(house);assert.equal(me().mp,2);
  assert.equal(G.goal,null);chooseHero(h);assert.equal(G.goal,land.forks[3]);
  assert(!route(h,house.n).length);
  G=restoreRoster(JSON.parse(JSON.stringify(G)));
  assert.equal(me().slot,1);assert.equal(me().res,G.ps[id].res);
  assert.equal(me().xp,1110);
  const foe=G.ps[(id+1)%6],battle=enemy(foe,me().n);
  assert.equal(commander(battle,1),me());
  const b=combat(battle);assert.equal(b.us.filter(a=>a.wall).length,1);
  assert(b.us.find(a=>a.wall).life===4*hp[3]);
  assert.equal(resultOf(b).b[0],8);assert.equal(resultOf(b).archers,4);
  const gold=me().res[0],otherGold=foe.res[0];
  resolve(battle,{win:true,exit:'surrender',a:foe.army.slice(),b:[5,0,0,0,0,0,0]});
  assert.equal(me().res[0],gold-1000);assert.equal(foe.res[0],otherGold+1000);
  assert.equal(me().xp,1110);assert.equal(me().army[0],5);
  assert.equal(me().n,-1);assert(!me().out);
  assert.equal(heroPrice(me()),0);
 }
 for(const status of ['fallen','fled']){
  startState(0,2,false);
  const h=me(),c=towns(h)[0],foe=G.ps[0];h.xp=1500;h.skills=[0];
  const e=enemy(h,foe.n);
  resolve(e,{win:false,exit:status==='fled'?status:null,a:zero(),b:e.army.slice()});
  dawn();assert.equal(h.n,-1);assert.equal(h.skills.length,status==='fallen'?0:1);
  assert.equal(h.xp,status==='fallen'?0:1500);assert(!h.out);
  const siege=enemy(foe,c.n),defence=combat(siege);
  assert(defence.us.some(u=>u.wall&&ranged(u.f,u.k)));
  assert(!resultOf(defence).win);assert(!total(resultOf(defence).b));
  assert(enlist(c,h));assert.equal(h.mp,0);assert.equal(total(h.army),1)
 }
 startState(0,2,false);
 const house=me(),c=towns(house)[0],h=member(2,1);
 assert(enlist(c,h));dismissHero(house);c.id=4;checkLife();
 assert(!house.out);readyHero();assert.equal(me(),h);
 dismissHero(h);checkLife();assert(house.out);
 startState(0,1,false);
 const old=JSON.parse(JSON.stringify(G));delete old.selected;
 for(const p of old.ps){delete p.retainers;delete p.slot}
 for(const c of old.cities){delete c.name;delete c.wall}
 G=restoreRoster(old);assert.equal(me().slot,0);assert.equal(roster(me()).length,5);
 assert.equal(wallGuard(towns(me())[0]),2)
}
console.log('Six taverns, shared treasury, hero switching, saves, retreat, surrender and wall archers pass');

{
 assert.deepEqual([4,5,6].map(k=>units(0,k)[0]),['金翅大鹏','散花天女','拈花尊者']);
 assert.deepEqual([4,5,6].map(k=>[ranged(0,k),fly(0,k)]),[[false,true],[true,true],[true,false]]);
 const team=(s,k,x,z)=>({s,f:s,k,x,z,hits:0,life:9999,ret:0,gear:[],skills:[]});
 const bird=team(0,4,0,0),sage=team(0,6,0,3),maiden=team(0,5,0,4);
 const first=team(1,0,1,0),second=team(1,0,2,0);
 const battle={us:[bird,sage,maiden,first,second],seen:[{},{}],round:2};
 bird.life=bird.max=hp[4]*5;sage.life=sage.max=hp[6];
 strike(battle,bird,first,bird);
 assert(first.life<9999&&first.life===second.life&&!first.slow);
 strike(battle,bird,first,bird);
 assert(first.life<second.life);
 strike(battle,sage,first,sage);
 assert.equal(first.slow,2);
 hurt(battle,sage,sage.life);assert.equal(sage.life,0);
 hurt(battle,bird,bird.life);assert.equal(bird.life,hp[4]*2);
 hurt(battle,bird,bird.life);assert.equal(bird.life,0);
}
startState(0,0,false);
me().moved=true;me().mp=0;me().n=land.forks[0];
assert.equal(buildIssue(me(),3),'需讲武堂');
assert.equal(buildIssue(me(),2),'物资不足');
assert.equal(new Set(trainingSites).size,7);
for(const site of trainingSites.slice(2)){
 const p={built:buildings.map((_,i)=>i===buildingIndex(site))};
 assert.deepEqual(trainingSites.filter((_,i)=>available(p,i)),[5,6,site])
}
{
 const p=me(),old=JSON.parse(JSON.stringify(G));
 assert.deepEqual(prices.map(cost=>cost[0]),[400,800,1500,2200,3600,5500,9000]);
 assert.deepEqual(buildings.map(v=>v[1][0]),[4000,5000,6000,8000,12000,4000]);
 assert(!exchange(p,0,1,1));
 const income=dailyIncome(p,2);
 p.built[0]=true;assert(!available(p,2));
 assert.deepEqual(dailyIncome(p,2),income);
 const stash=p.res;p.res=goods.map(()=>12000);
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  if(i===j){assert(!exchange(p,i,j,1));continue}
  const q=marketQuote(p,i,j),before=p.res.slice();
  for(const n of [-1,0,1.5,NaN,q.max+1])assert(!exchange(p,i,j,n));
  assert.deepEqual(p.res,before);
  assert(exchange(p,i,j,1));assert.equal(q.give*saleValues[i],q.get*saleValues[j]*(j?2:1));
  before[i]-=q.give;before[j]+=q.get;assert.deepEqual(p.res,before)
 }
 p.res=stash;p.built[0]=false;
 delete old.economyVersion;
 old.ps[0].res[0]=123;old.ps[0].built=[true,false,true,false,false];
 restoreRoster(old);restoreRoster(old);
 assert.equal(old.ps[0].res[0],1230);assert(available(old.ps[0],2)&&available(old.ps[0],4))
}
assert(build(me(),1));assert.equal(me().mp,0);assert(hireMax(me(),0)>0);
me().res.fill(99999);
assert.equal(buildIssue(me(),0),'今日已建');assert(!build(me(),0));
dawn();me().moved=true;assert(build(me(),3));
dawn();towns(me())[0].id=1;assert(!build(me(),0));
console.log('city construction independent of movement, prerequisites and daily cap pass');
startState(0,player,false);
const walker=me(),logPile=land.links[0][3],junction=land.forks[0];
walker.n=logPile;walker.pickup=true;G.goal=junction;walker.mp=0;
assert.equal(claimDrop(walker),undefined);assert.equal(G.drops[logPile],2);
G.goal=logPile;walker.pickup=false;assert.equal(claimDrop(walker),undefined);
walker.pickup=true;assert.equal(claimDrop(walker),2);assert.equal(claimDrop(walker),undefined);
const npc=G.ps[3];npc.n=logPile;npc.target=junction;npc.pickup=true;G.drops[logPile]=0;
assert.equal(claimDrop(npc),undefined);npc.target=logPile;assert.equal(claimDrop(npc),0);
console.log('target-only pickup pass');
{
 for(let map=0;map<12;map++){
  startState(map,2,false);
  const offers=Object.entries(G.chestTiers);
  assert.equal(new Set(offers.map(([,tier])=>tier)).size,3);
  for(const [n,tier] of offers){
   assert.equal(G.drops[n],9);
   const h=me();h.n=+n;
   const gold=h.res[0];
   h.xp=0;take(h,9,0);
   assert.equal(h.res[0],gold+[10000,15000,20000][tier]);
   assert.equal(h.xp,0);
   take(h,9,1);
   assert.equal(h.xp,[500,1000,1500][tier]);
   assert.equal(h.res[0],gold+chestAt(n).gold);
   assert.equal(heroLevel(h.xp),tier?2:1)
  }
 }
 const h=me();
 h.xp=999;grantXP(h,1);assert.equal(heroLevel(h.xp),2);assert(needsSpecialty(h));
 h.skills.push(0);assert(!needsSpecialty(h));
 grantXP(h,2250);assert.equal(heroLevel(h.xp),4);assert.equal(h.xp,3250);assert(needsSpecialty(h));
 take(h,8);assert.equal(h.xp,3750);
 take(h,7);assert.equal(h.xp,3780);
 take(h,2);assert.equal(h.xp,3780);
 grantXP(h,50000);assert.equal(h.xp,levelXP.at(-1));
 const coins=h.res[0];take(h,9,1);assert.equal(h.res[0],coins+chestAt(h.n).gold);
 const old=JSON.parse(JSON.stringify(G));delete old.xpVersion;delete old.chestTiers;
 old.ps[2].xp=5;old.ps[2].skills=[0,3];
 restoreProgress(restoreProgress(old));
 assert.equal(old.ps[2].xp,2500);assert.equal(old.ps[2].skills.join(','),'0,3');
 assert.equal(JSON.stringify(old.chestTiers),JSON.stringify(G.chestTiers));
 for(const win of [true,false]){
  startState(0,2,false);
  const e={p:2,f:4,q:4,n:G.ps[4].n,army:G.ps[4].army.slice()};
  const result={win,a:win?G.ps[2].army.slice():zero(),b:win?zero():e.army.slice()};
  const amount=10*hp[0]+6*hp[1];
  assert.equal(battleXP(e,result),amount);
  assert.equal(battleXP({...e,practice:true},result),0);
  assert.equal(G.ps[2].xp+G.ps[4].xp,0);
  resolve(e,result);
  assert.equal(G.ps[win?2:4].xp,amount);assert.equal(G.ps[win?4:2].xp,0)
 }
 console.log('Chest tiers, XP choices, save migration, combat awards and multi-level gains pass')
}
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
const casts=[];
battle.onCast=(f,a,p)=>casts.push([f,a.id,p.x,p.z,a.x,a.z]);
assert.equal(castSpell(battle,0,infantry,rock),false);
assert.equal(casts.length,0);
pushUnit(battle,{x:infantry.x-1,z:infantry.z},infantry,2);assert.equal(infantry.x,rock.x-1);
assert.equal(castSpell(battle,0,infantry,{x:rock.x-1,z:rock.z+1}),true);
assert.deepEqual(casts,[[2,infantry.id,rock.x-1,rock.z,rock.x-1,rock.z+1]]);
assert.deepEqual(battle.rocks,combat(meet).rocks);
console.log('12 x 10 terrain, movement and deployment pass');
{
 // The lancer starts two files west, close enough to walk around the dragon.
 const B=combat(meet),lancer=B.us[0],dragon=B.us.at(-1),archer=B.us[1];
 B.rocks=[];
 Object.assign(lancer,{x:3,z:5,k:5,life:hp[5]*4,max:hp[5]*4,skills:[]});
 Object.assign(dragon,{x:5,z:5,life:hp[6]*20,max:hp[6]*20});
 const spots=()=>attackSpots(B,lancer,dragon);
 assert.equal(spots().length,8);
 for(const spot of spots()){
  let v=spot;
  while(v.prev){assert.equal(distance(v,v.prev),1);v=v.prev}
  assert.equal(distance(v,lancer),0);
  assert.equal(inMelee(spot,dragon),true);
  const C=structuredClone(B);C.u=C.us[lancer.id];
  const a=C.u,b=C.us[dragon.id],before=a.life;
  turnAction(C,spot,b);
  assert.equal(b.ret,0);
  assert(a.life<before);
  assert.equal(distance(a,spot),0,'dragon retaliation must not push the lancer back')
 }
 B.rocks=[cellID(4,4)];
 Object.assign(archer,{x:5,z:6});
 assert(spots().every(t=>!blocked(B,t)&&!atCell(B,t)));
 Object.assign(archer,{x:6,z:6});
 assert.equal(attackSpot(B,archer,dragon).n,0);
 assert.equal(attackSpot(B,archer,B.us[5]),null);
 lancer.root=true;assert.equal(spots().length,0);
 lancer.root=false;lancer.skip=true;assert.equal(spots().length,0);
 lancer.skip=false;B.rocks=[];
 Object.assign(lancer,{x:0,z:7});Object.assign(dragon,{x:2,z:9});
 assert.equal(spots().length,5);
 assert(spots().every(inField));
 console.log('Eight melee approaches, diagonal retaliation, pinned shooters and edge targets pass')
}
{
 const B=combat(meet),first=B.u,life=first.life;
 first.dot=2;first.turns=2;first.skip=true;first.root=true;
 const second=B.line[0];
 assert(waitTurn(B));
 assert.equal(B.u.id,second);
 assert.equal(B.line.at(-1),first.id);
 assert(first.skip&&first.root&&first.turns===2&&first.life===life);
 assert(waitTurn(B));
 while(B.u!==first)turnAction(B,null,null);
 assert.equal(B.round,1);
 assert(!canWait(B)&&!waitTurn(B));
 turnAction(B,{x:first.x,z:first.z,n:0},null);
 assert(!first.block&&!first.skip&&!first.root);
 assert.equal(first.turns,1);assert.equal(first.life,life-2);
 assert.equal(B.u.id,second);
 assert(!canWait(B));
 turnAction(B,null,null);assert.equal(B.round,2);
 assert.equal(first.waitedRound,1);
 const C=combat(meet),defender=C.u;
 turnAction(C,null,null);assert(defender.block);
 C.line.forEach(id=>C.us[id].life=0);assert(!canWait(C));
 const D=combat(meet),attacker=D.us[0],victim=D.us[5];
 attacker.x=4;victim.x=5;attacker.z=victim.z=4;
 D.u=attacker;D.line=[victim.id];
 const hpBefore=attacker.life;
 let counters=0;
 turnAction(D,{x:attacker.x,z:attacker.z},victim,()=>{counters++;assert.equal(attacker.life,hpBefore)});
 assert.equal(counters,1);assert(attacker.life<hpBefore)
}
console.log('wait, defend, skip, delayed status and counter timing pass');
let wins=[0,0,0,0,0,0],bad=[],days=0;for(let r=0;r<72;r++){let i=r%12;
 startState(i,Math.floor(r/12),false);G.spectate=true;let battles=0,rounds=0;
 for(;G.day<151&&!G.finished;){
  for(let idx of G.order){
   for(const p of ownHeroes(G.ps[idx])){if(p.out||p.n<0)continue;
   let journey=[];
   while(p.mp>0&&p.n>=0&&!G.finished){
    if(!p.moved||p.target==null||p.target===p.n){aiPlan(p);journey=[]}
    if(!journey.length)journey=route(p,p.target);
    let n=journey.shift();if(n==null)break;
    const e=enemy(p,n);if(e)journey=[];p.moved=true;p.mp--;
    if(e){let b=combat(e),r=simulate(b);battles++;rounds+=b.round;resolve(e,r)}else capture(p,n);
    if(p.n===n){let k=claimDrop(p);if(k!=null)take(p,k);occupyWork(p,n)}
    const alive=fieldHeroes();
    if(new Set(alive.map(o=>o.n)).size!==alive.length)throw Error('stacked')
   }
   if(G.finished)break;
   }
  }
  G.sunset=true;checkLife();G.sunset=false;if(!G.finished)dawn()
 }
 days+=G.day;if(G.day>=150)bad.push(r);else wins[G.ps.find(p=>!p.out).id]++ }console.log({bad,wins,days:days/72})
assert.deepEqual(bad,[]);
assert.equal(total(wins),72);
// Use the rendered gate positions and real river banks with a known test obstacle.
const {sin,cos}=Math;
const layouts=new Set();
for(let map=0;map<12;map++){
 // The Daoist seat rotates with the chosen faction, including on lake maps.
 for(let faction=0;faction<6;faction++){
  startState(map,faction,false);approachRoads();
  for(const plot of roadsidePlots().filter(Boolean)){
   assert(bank(plot.x,plot.z)>1);
   for(const v of mapSites)assert(dist(v,plot)>=plot.r+.979)
  }
  const c=G.cities.find(c=>c.origin===1),p=land.pts[c.n],gate=mapSites[c.n];
  assert(ground(p.x,p.z)>2.45);
  assert(ground(gate.x,gate.z)>2.12);
  assert.equal(bridgeHeight(gate.x,gate.z),0);
  for(const v of mapSites){
   if(bank(v.x,v.z)>.19)assert(ground(v.x,v.z)>.135);
   if(bank(v.x,v.z)<.48)assert(ground(v.x,v.z)<.628);
  }
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,r=land.R+55;
   assert(ground(r*cos(a),r*sin(a))<.135)
  }
 }
 startState(map,2,false);approachRoads();
 land.verges=roadsidePlots();
 const plots=workPlots();
 assert.equal(Object.keys(plots).length,30);
 for(const p of Object.values(plots)){
  assert(p.r>.78&&bank(p.x,p.z)>1);
  assert(mapSites.every(q=>dist(p,q)>p.r))
 }
 const old=geography(map,2);
 assert(land.R>old.R&&land.R>geography(map,3).R);
 layouts.add(land.cities.map(n=>land.pts[n].x+','+land.pts[n].z).join('/'));
 const seatsOnMap=land.cities.map(n=>land.pts[n]);
 for(const c of seatsOnMap){
  assert.equal(mapSites[c.n].z,c.z+forecourt);
  assert(bank(c.x,c.z)>2.6)
 }
 for(const p of mapSites){
  for(const n of p.to)if(p.n<n){
   const q=mapSites[n];
   for(const t of [0,.25,.5,.75,1]){
    const x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;
    assert(!seatsOnMap.some(c=>Math.abs(x-c.x)<2.56&&Math.abs(z-c.z)<2.29),'road intersects a city')
   }
  }
 }
 for(const n in G.drops)assert(bank(mapSites[n].x,mapSites[n].z)>.6);
 const roadSteps=G.cities.map(c=>route(me(),c.n,false).length);
 land.obstacles=[{x:8,z:4,r:1.55},...Object.values(plots)];connectMeadows();
 for(const p of G.ps)for(const c of G.cities)if(c.id!==p.id){
  assert(route(p,c.n,false).length>dailySteps*[3,4,4,5][land.size],'starting cities too close on map '+map)
 }
 if(map===11){
  const previous=geography(map,5);
  for(const [i,home] of G.cities.slice(0,6).entries()){
   const p=G.ps[home.id],old=previous.cities;
   assert(Math.abs(dist(previous.pts[old[i]],previous.pts[old[i+6]])-12)<.01);
   const steps=route(p,G.cities[i+6].n,false).length;
   assert(steps>2*dailySteps&&steps<=3*dailySteps,'Kunlun seats should take three days to reach')
  }
 }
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
 const footprints=new Set(Object.values(land.guardGrass).flat());
 assert(footprints.size>0);
 G.cities.forEach((c,i)=>{
  const path=route(me(),c.n);
  if(i)assert.equal(path.at(-1),c.n);
  assert(path.every(n=>!G.guards[n]&&!footprints.has(n)));
  assert(route(me(),c.n,false).length<=roadSteps[i])
 });
 for(const id in G.guards){
  const attack=route(me(),+id);
  assert.equal(attack.at(-1),+id,'guard must remain selectable on map '+map);
  assert(attack.slice(0,-1).every(n=>!G.guards[n]&&!footprints.has(n)))
 }
 const sites=Object.entries(G.works);
 for(const [n] of sites)assert.equal(route(me(),+n).at(-1),+n);
 assert.equal(sites.length,30);
 for(let kind=0;kind<6;kind++){
  const nodes=sites.filter(([,s])=>s.kind===kind);
  assert.equal(nodes.length,kind<4?6:3);
  const n=+nodes[0][0],p=me(),rival=G.ps[3],before=dailyIncome(p,2)[kind];
  assert(G.drops[n]==null);
  p.n=n;G.goal=null;assert(!occupyWork(p,n));
  G.goal=n;
  if(G.guards[n]){assert(!occupyWork(p,n));delete G.guards[n]}
  assert(occupyWork(p,n));assert(!occupyWork(p,n));
  assert.equal(dailyIncome(p,2)[kind],before+workYield[kind]);
  p.n=land.cities[0];rival.n=rival.target=n;
  assert(occupyWork(rival,n));assert.equal(dailyIncome(p,2)[kind],before);
  assert.equal(dailyIncome(rival,2)[kind],before+workYield[kind])
 }
 const n=sites[0][0],saved={shrines:{[n]:{owner:4,type:1}}};
 restoreWorks(saved,land);assert.equal(saved.works[n].owner,4);assert(!saved.shrines)
}
assert.equal(layouts.size,12);
console.log('12 expanded maps, gates, dry loot, meadow paths, obstacles, production and recapture pass');
`, context);

// Exercise the real bone transforms, without a WebGL context or texture load.
const gait = vm.createContext({THREE:require('three'),console,assert:require('node:assert/strict')});
for(const name of ['data.js','models.js','assets/legion/rigs.js','legion.js','wild-units.js','walking.js','scene.js','combat.js','kunlun-fx.js','details.js']){
 vm.runInContext(fs.readFileSync(name,'utf8'),gait,{filename:name});
}
vm.runInContext(`
wildAssets.set('wolf',{ready:Promise.resolve(null)});
const wolf=wildUnit('wolf'),r=wolf.rig,victim=wildUnit('wolf');
const end=vec(1.55,0,3.1),hit=vec(3.1,0,3.1);
const track=[vec(0,0,0),vec(1.55,0,0),end];
const walk=walkCycle(wolf,track,false,hit);
let airborne=false;
for(let i=0;i<=100;i++){
 walk.pose(i/100);
 wolf.updateMatrixWorld();
 for(const leg of r.legs)assert(leg.shin.matrixWorld.elements.every(Number.isFinite));
 airborne ||= r.legs.every(leg=>leg.foot.position.y>.075);
}
assert(airborne && wolf.position.distanceTo(end)<1e-6);
assert(Math.abs(sin(wolf.rotation.y)-1)<1e-6);
for(const approach of [walk,null]){
 const f={m:wolf,walk:approach,hit,victim};
 if(!approach)wolf.rotation.y=-PI/2;
 wolfPounce(f,.4);
 assert(r.jaw.rotation.x>.55 && r.legs.every(leg=>leg.foot.position.y>.1));
 wolfPounce(f,.55);
 assert(r.jaw.rotation.x===0 && Math.abs(sin(wolf.rotation.y)-1)<1e-6);
 const reaction={m:victim,origin:hit,direction:vec(1,0,0),side:1,yaw:-PI/2};
 damagePose(reaction,.24);
 assert(victim.position.x>hit.x);
 damagePose(reaction,1);
 wolfPounce(f,1);
 assert(wolf.position.distanceTo(end)<1e-6 && victim.position.equals(hit));
 assert(r.torso.position.equals(vec(0,r.hip,0)));
 for(const l of r.legs)assert(l.foot.position.distanceTo(vec(l.x,.063,l.z))<1e-6);
}
const fall={m:victim,origin:hit,direction:vec(1,0,0),dead:true,side:1,yaw:-PI/2};
damagePose(fall,.72);
assert(victim.visible&&victim.rig.torso.position.y<victim.rig.hip*.6);
damagePose(fall,1);
assert(!victim.visible&&wolf.visible);
console.log('wolf gallop, turning, bite timing, recoil and collapse pass');
assert.equal(wildKey(4,0),'wolf');
assert.equal(wildKey(4,1),'ape');
assert.equal(wildKey(5,2),'niutou');
assert.equal(Object.keys(rankBinds).length,41);
for(const key in rankBinds)wildAssets.set(key,{ready:Promise.resolve(null)});
// The counter is queued while the lancer model is still at its starting tile.
const chars=[wildUnit('rank25'),wildUnit('rank46')],spacing=1.55,autoPlay=false;
const BT={us:[{id:0,f:2,k:5},{id:1,f:4,k:6}]},gameAudio={attack:()=>['snarl','burst']};
{
 const contact=vec(3*spacing,.119,8*spacing),dragon=vec(2*spacing,.119,9*spacing);
 stage=new T.Scene();
 chars[0].position.set(0,.119,7*spacing);chars[1].position.copy(dragon);
 stageStrike(BT.us[1],BT.us[0],dragon,contact,null,0,[120,300],[90,300],true);
 const counter=fx.shift(),reaction=counter.reactions[0];
 assert(reaction.origin.equals(contact));
 reaction.yaw=0;
 for(const t of [0,.25,.5,1]){
  damagePose(reaction,t);
  assert(chars[0].position.distanceTo(contact)<.15);
 }
 assert(chars[0].position.equals(contact));
 clean(stage);stage=null;
 console.log('Dragon counter stays on the lancer contact tile')
}
for(let f=0;f<6;f++)for(let k=0;k<7;k++){
 const key=wildKey(f,k);
 assert(key);
 if(!rankBinds[key])continue;
 const m=wildUnit(key),rig=m.rig;
 assert.equal(rig.legs.length,key==='rank36'||f===0&&(k===4||k===5)?0:f===4&&k!==4?4:2);
 if(key==='rank54'){
  assert.equal(m.children.length,2);
  assert.equal(rig.tips[0].bone.parent.name,'WristL');
  assert.equal(rig.tips[1].bone.parent.name,'WristR')
 }
 const check=()=>{
  m.updateMatrixWorld(true);
  m.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),key));
 };
 const legLengths=()=>{
  for(const leg of rig.legs){
   assert(Math.abs(leg.thigh.scale.y-1)<1e-5&&Math.abs(leg.shin.scale.y-1)<1e-5,key+' leg stretch');
   assert(leg.foot.position.y>=.117-1e-6,key+' ankle below ground')
  }
 };
 const fitted=rig.legs[0]?.thighLength;
 if(fitted)for(const l of rig.legs){
  assert(Math.abs(l.hipX)<Math.abs(l.x)&&rig.hip>.96,key+' hip under belt');
  assert(l.thighLength/l.shinLength>1&&l.thighLength/l.shinLength<(key==='rank31'?1.34:1.3),key+' thigh to shin');
 }
 const stride=walkCycle(m,track);
 for(const t of [0,.22,.6,1]){
  stride.pose(t);check();
  if(fitted)legLengths()
 }
 if(fitted)for(const leg of rig.legs){
  assert(leg.thigh.quaternion.angleTo(new T.Quaternion())<.001&&leg.shin.quaternion.angleTo(new T.Quaternion())<.001,key+' restore bind axes');
 }
 const action={m,hit,projectile:ranged(f,k),thrust:key==='rank25'||key==='rank51'};
 if(f===3){
  const prefix={3:'Talon',5:'Fan',6:'Neck'}[k];
  const joints=[];
  if(prefix)m.traverse(o=>{if(o.name.startsWith(prefix))joints.push(o)});
  assert.equal(joints.length,prefix?k===3?8:9:0);
  const initial=joints.map(b=>b.quaternion.clone());
  const world=new T.Scene();
  action.hitHeight=1.03;action.sound=['spell'];
  if(action.projectile)action.sparks=addBlast(m.position.clone(),hit,action,world);
  for(const t of [0,.18,.29,.39,.55,.74,1]){
   strikePose(action,t);check();
   if(action.projectile){
    animateBlast(action,t);
    if(t===.39){
     assert(action.origins[0].toArray().every(Number.isFinite));
     if(k===3)assert(action.web.visible)
    }
   }
   if(t===.55)joints.forEach((b,i)=>assert(b.quaternion.angleTo(initial[i])>.001))
  }
  if(k===3)assert(!action.web.visible);
  clean(world);delete action.sparks
 }
 if((f===0&&[0,1,2,6].includes(k))||f===1||f===2&&k!==6||f===5&&k!==4){
  assert.equal(rig.arms[0].grip.mesh.name,'Grip',key+' must wield with anatomical right');
  assert.equal(rig.arms[0].grip.wrist.parent.name,'ElbowR');
  assert.equal(rig.arms[1].grip?.mesh.name,['rank12','rank20','rank25'].includes(key)?'Support':undefined);
  const facing=m.rotation.y;
  for(const delta of [Math.PI,-Math.PI/2]){
   m.rotation.y=facing+delta;
   const turn=prepareStrikeTurn({m,hit,pace:.77});
   assert(turn.duration>0);
   let feet;
   for(let i=0;i<=120;i++){
    turn.pose(i/120);legLengths();
    const now=rig.legs.map(leg=>leg.foot.getWorldPosition(vec()));
    if(feet)assert(now.some((p,j)=>p.distanceTo(feet[j])<1e-6),key+' pivot foot slides');
    feet=now
   }
  }
  m.rotation.y=facing;
  const blow={m,hit,hitHeight:1.03,projectile:false,thrust:action.thrust};
  strikePose(blow,.55);check();
  const left=rig.legs.find(l=>l.s===1),right=rig.legs.find(l=>l.s===-1);
  const support=()=>vec(0,-.117,forefootZ[key]).applyQuaternion(left.foot.quaternion).add(left.foot.position);
  const planted=support(),ankle=left.foot.position.clone(),front=right.foot.position.clone();
  assert(Math.abs(front.y-.117)<1e-5&&front.z>ankle.z+.08,key+' must land the right step before impact');
  assert(Math.abs(left.foot.rotation.y)>.32&&left.foot.rotation.x>.24,key+' must turn and raise the left heel');
  for(let i=0;i<=100;i++){
   strikePose(blow,i/100);legLengths();
   if(key==='rank25'&&i>=38&&i<=70){
    const hip=right.thigh.position,knee=right.shin.position;
    const slope=180/PI*Math.atan2(hip.y-knee.y,knee.z-hip.z);
    assert(slope>39&&slope<50,'lancer thigh diagonal from plant through follow-through');
    assert(Math.abs(knee.z-front.z)<.17,'lancer knee tracks over boot')
   }
   if(rig.drape&&i===55){
    const down=vec(0,-1,0).applyQuaternion(rig.drape.quaternion).applyQuaternion(rig.torso.quaternion);
    assert(down.z<-.12,key+' coat clears rear leg')
   }
   const ball=support();
   assert(Math.abs(right.foot.position.y-.117)<1e-6||Math.abs(ball.y)<1e-6,key+' strike needs ground support');
   if(i===28)assert(ankle.distanceTo(left.foot.position)>.05,key+' left ankle is locked');
   if(i>=40&&i<=60)assert(ball.distanceTo(planted)<1e-6,key+' left forefoot skates through impact');
   if(i>=40&&i<=70)assert(front.distanceTo(right.foot.position)<1e-6,key+' right boot slides');
   if(i===65)assert(ball.y>.01,key+' lift before the follow step');
   if(i===71)assert(ball.z-planted.z>.05&&ball.z-planted.z<.12&&Math.abs(ball.y)<1e-6,key+' short left follow step')
  }
  for(const leg of rig.legs){
   assert(leg.foot.position.distanceTo(vec(leg.x,.117,0))<1e-6&&Math.abs(leg.foot.quaternion.w-1)<1e-6,key+' recover stance')
  }
  check()
 }
 if(key==='niutou'){
  const {mesh:axe,wrist,neutral}=rig.arms[0].grip;
  const rest=new T.Quaternion().setFromEuler(new T.Euler(PI/2,.16,0,'YXZ'));
  const socket=vec(0,-.099,0);
  assert(axe.position.clone().applyQuaternion(rest).distanceTo(socket)<1e-5);
  for(let i=0;i<=100;i++){
   strikePose(action,i/100);check();
   assert(wrist.quaternion.angleTo(rest)<PI/5,'ox wrist folds against the bracer');
   const palm=socket.clone().applyQuaternion(rest.clone().invert());
   assert(wrist.localToWorld(palm).distanceTo(axe.getWorldPosition(vec()))<1e-5,'axe slips out of fist');
   if(i===55){
    const blade=axe.localToWorld(vec(-.042,.743,.296));
    assert(blade.distanceTo(hit.clone().add(vec(0,1.03,0)))<.23,'axe blade misses target')
   }
  }
  assert(wrist.quaternion.angleTo(neutral)<1e-6)
 }
 if(f===4&&k>=2){
  assert(rig.beastStrike&&rig.strikeTime>800);
  for(const t of [0,.5,1]){stride.pose(t);check()}
  for(let i=0;i<=40;i++){
   strikePose(action,i/40);check();
   assert(rig.legs.every(leg=>leg.foot.position.y>=.062))
  }
  assert(Math.abs(rig.torso.position.y-rig.hip)<1e-6);
  if(k===4||k===6){
   assert(rig.glide&&rig.breath);
   const world=new T.Scene();
   action.hitHeight=1.03;
   action.sparks=addBlast(m.position.clone(),hit,action,world);
   const spray=action.sparks.o.children[0];
   for(const t of [.42,.51,.55,.71,1]){
    strikePose(action,t);animateBlast(action,t);
    if(t===.55)assert(spray.visible&&spray.count>0);
    assert(spray.instanceMatrix.array.every(Number.isFinite))
   }
   assert(!spray.visible);
   clean(world);delete action.sparks
  }
 }
 if(key==='rank54'){
  const glide=walkCycle(m,track,false,hit);
  glide.pose(0);check();
  const heading=m.rotation.y;
  glide.pose(.5);check();
  assert(m.position.y>.95&&Math.abs(m.rotation.y-heading)>2.8,'wardens orbit in midair');
  assert(rig.legs.every(l=>l.foot.position.z<-.12),'boots trail instead of stepping');
  glide.pose(1);check();
  assert(m.position.y>.15&&Math.abs(sin(m.rotation.y)-1)<1e-6,'attack glide stays airborne');
  const approach={m,walk:glide,march:glide.duration,act:1160,hit,projectile:false};
  const handoff=m.rotation.y;
  glide.pose(.99);
  const approachSpeed=(m.rotation.y-handoff)/(.01*glide.duration);
  glide.pose(1);
  strikePose(approach,.01);check();
  assert(m.rotation.y<handoff-.1&&m.position.y>.15,'spin continues into the attack');
  const attackSpeed=(handoff-m.rotation.y)/(.01*approach.act);
  assert(Math.abs(approachSpeed-attackSpeed)<.002,'no braking at attack handoff');
  assert(Math.abs(wardenOrbit(approach,.341+wardenLag)-wardenOrbit(approach,.341)-1.5)<1e-6);
  strikePose(approach,1);check();
  assert(m.position.distanceTo(end)<1e-6,'settles after striking');
  const tipAt=i=>rig.tips[i].bone.localToWorld(rig.tips[i].point.clone());
  for(const height of [1.03,.72]){
   const blow={m,hit,hitHeight:height,projectile:false};
   const target=hit.clone().add(vec(0,height,0));
   for(const i of [0,1]){
    const contact=i*wardenLag+.55*(1-wardenLag);
    strikePose(blow,contact-.01);check();
    const angle=m.rotation.y;
    strikePose(blow,contact);check();
    assert(m.rotation.y<angle-.19,'spinning at contact');
    assert(rig.wardens.every(w=>w.group.position.y>0),'wardens remain airborne');
    const front=rig.wardens[i].group.getWorldPosition(vec());
    assert(front.distanceTo(hit)<m.position.distanceTo(hit)-.15,'striker passes in front');
    assert(tipAt(i).distanceTo(target)<.15,'staff contacts the target');
    assert(tipAt(1-i).distanceTo(target)>.55,'partner waits or recovers')
   }
   strikePose(blow,1);check();assert(!rig.duet);
  }
 }
 if(f===1){
  assert.equal(rig.flying,[3,5,6].includes(k));
  assert.equal(!!rig.glide,rig.flying);
  if(rig.glide){
   stride.pose(.5);check();
   assert(m.position.y>1);
   assert.equal(!!rig.board,k===3);
   if(k===3)assert(rig.board.visible&&rig.legs.every(l=>Math.abs(l.foot.position.x)<.09));
   stride.pose(1);check();
   assert(!rig.board?.visible);
   for(const leg of rig.legs)assert(leg.foot.position.distanceTo(vec(leg.x,.117,0))<1e-5)
  }
  const {mesh:weapon,wrist,neutral}=rig.weaponArm.grip;
  assert.equal(rig.weaponArm.s,-1);
  assert.equal(!!rig.maul,k===2);
  const guard=wrist.quaternion.clone();
  assert.equal(weapon.parent,wrist);
  assert.equal(wrist.parent,rig.weaponArm.lower);
  const rest=weapon.quaternion.clone(),offset=weapon.position.clone();
  const shoots=action.projectile;
  assert.equal(rig.weaponArm.upper.parent,rig.spine);
  assert.equal(rig.spine.parent,rig.torso);
  for(const height of [.72,1.03])for(const rangedAttack of shoots?[false,true]:[false]){
   action.projectile=rangedAttack;
   action.hitHeight=height;
   const prev=guard.clone(),elbow=rig.weaponArm.lower.quaternion.clone();
   for(let i=0;i<=100;i++){
    strikePose(action,i/100);legLengths();
    if(i>=40&&i<=60)for(const leg of rig.legs){
     const toe=leg.s>0?forefootZ[key]:0;
     const planted=vec(0,-.117,toe).applyQuaternion(leg.foot.quaternion).add(leg.foot.position);
     assert(Math.abs(planted.y)<1e-6,key+' unsupported strike');
     if(action.projectile)assert(Math.abs(leg.foot.position.z)<1e-6,key+' caster shuffle')
    }
    assert(wrist.quaternion.angleTo(prev)<(rig.maul?.28:.07),key+' smooth wrist motion');
    if(rig.maul){
     const support=rig.offArm.grip.mesh;
     assert(support.getWorldPosition(vec()).distanceTo(weapon.localToWorld(vec(0,-.148,0)))<.0001,'both hands on the hammer');
     assert(support.localToWorld(vec(0,.148,0)).distanceTo(weapon.getWorldPosition(vec()))<.0001,'shaft angle')
    }else assert(wrist.quaternion.angleTo(neutral)<.9,key+' wrist bend');
    assert(rig.weaponArm.lower.quaternion.angleTo(elbow)<.32,key+' continuous elbow');
    elbow.copy(rig.weaponArm.lower.quaternion);
    assert(weapon.position.equals(offset)&&weapon.quaternion.angleTo(rest)<1e-6,key+' rigid grip');
    prev.copy(wrist.quaternion)
   }
   strikePose(action,action.projectile?.29:.55);check();
   const target=weapon.worldToLocal(hit.clone().add(vec(0,height,0)));
   assert(target.y>0&&Math.hypot(target.x,target.z)<.0001,key+' aims at the enemy');
   if(!action.projectile){
    const point=vec(0,Math.min(target.y,[.888,.798,.642,1.078,.858,.428,.766][k]),0);
    const current=weapon.localToWorld(point.clone());
    strikePose(action,.545);
    const speed=current.distanceTo(weapon.localToWorld(point))*200000/kunlunDuration[k];
    assert(speed>.65,key+' weapon stalls before impact');
   }
   strikePose(action,1);check();
   assert(rig.spine.quaternion.angleTo(new THREE.Quaternion())<1e-6);
   assert(wrist.quaternion.angleTo(guard)<1e-6)
  }
  action.projectile=shoots;
  action.facing=Math.atan2(hit.x-m.position.x,hit.z-m.position.z);
  action.hitHeight=kunlunHeight[k];
  const act=kunlunDuration[k],hold=kunlunHold[k];
  for(const pace of [.48,.77,1]){
   const contact=.55*(pace*act);
   assert.equal(kunlunClock(m,contact+hold*pace*.8,act*pace),contact);
   assert(Math.abs(kunlunClock(m,(act+hold)*pace,act*pace)-act*pace)<1e-6)
  }
  if(k===2){
   const head=t=>{strikePose(action,t);return weapon.localToWorld(vec(0,.642,0))};
   const load=head(.35),follow=head(.68);
   assert(load.distanceTo(follow)>2&&Math.abs(load.y-follow.y)<.38,'level hammer sweep');
   const speed=t=>head(t+.005).distanceTo(head(t-.005));
   const contact=speed(.55);
   assert(contact>speed(.47)&&contact>speed(.63),'hammer accelerates through impact');
   // The leg drive leads chest rotation, then the head catches up.
   const peaks=[0,0,0],at=[0,0,0];
   let prev;
   for(let i=30;i<=65;i++){
    const tip=head(i/100),hip=rig.torso.rotation.y,chest=hip+rig.spine.rotation.y;
    if(prev)[hip-prev.hip,chest-prev.chest,tip.distanceTo(prev.tip)].forEach((v,j)=>{
     if(v>peaks[j]){peaks[j]=v;at[j]=i}
    });
    prev={tip,hip,chest}
   }
   assert(at[0]<at[1]&&at[1]<at[2]&&Math.abs(at[2]-55)<=2,'hip, shoulders, hammer timing');
   head(.55);
   assert(rig.torso.position.y<.65&&rig.legs[0].foot.position.distanceTo(rig.legs[1].foot.position)>1,'low wide bow stance');
   for(const arm of rig.arms){
    const span=arm.upper.getWorldPosition(vec()).distanceTo(arm.grip.wrist.getWorldPosition(vec()));
    const extension=span/m.scale.y/(arm.lower.position.length()+arm.grip.wrist.position.length());
    assert(extension>.95&&extension<.998,'both arms extended without locking')
   }
  }
  if(k===3){
   const tip=t=>{strikePose(action,t);return weapon.localToWorld(vec(0,1.078,0))};
   assert(tip(swordRise+.04).y-tip(swordRise-.04).y>.82,'rising cut');
   assert(tip(.503).y-tip(.6).y>.72,'diagonal finish');
   for(const contact of [swordRise,.55]){
    strikePose(action,contact);
    const p=weapon.worldToLocal(hit.clone().add(vec(0,action.hitHeight,0)));
    assert(Math.hypot(p.x,p.z)<1e-4&&p.y>0&&p.y<1.078,'target lies on the blade')
   }
   for(let i=0;i<=100;i++){
    strikePose(action,i/100);
    assert(rig.legs.some(l=>Math.abs(l.foot.position.y+vec(0,-.117,l.s>0?forefootZ[key]:0).applyQuaternion(l.foot.quaternion).y)<1e-6),'swordsman needs a planted foot')
   }
  }
  const world=new T.Scene();
  action.sparks=addBlast(m.position.clone(),hit,action,world);
  for(const t of [.15,.29,.48,.55,.6,.81,1]){
   strikePose(action,t);
   const tip=weapon.getWorldPosition(vec());
   animateBlast(action,t);
   assert(weapon.getWorldPosition(vec()).distanceTo(tip)<1e-6,'trail sampling must restore the pose');
   world.updateMatrixWorld(true);
   world.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),key+' invalid effect transform'))
  }
  clean(world);delete action.sparks;action.hitHeight=1.03
 }
 if((f===0||f===1||f===5)&&action.projectile){
  assert.equal(rig.tips.length,key==='rank54'?2:1);
  const target=hit.clone().add(vec(0,1.03,0));
  for(const [i,{bone,point}] of rig.tips.entries()){
   strikePose(action,key==='rank54'?i*wardenLag+.29*(1-wardenLag):.29);check();
   if(key==='rank05'){
    assert(bone.getWorldPosition(vec()).distanceTo(bone.localToWorld(point.clone()))<.06,'petals start on palm');
   }else assert(bone.worldToLocal(target.clone()).normalize().dot(point.clone().normalize())>.999);
   if(key==='rank54'){
    const pos=rankBinds[rig.wardens[i].group.name].find(([n])=>n==='Grip');
    assert(bone.position.distanceTo(vec(...pos.slice(2)))<1e-6,'staff stays in fist')
   }
  }
 }
 if(f===0&&(k===4||k===5)){
  assert(rig.glide&&rig.flying);
  stride.pose(.5);check();
  assert(m.position.y>1);
  stride.pose(1);check();
  assert.equal(rig.beast,k===4);
  if(k===4){
   assert(!action.projectile);
   strikePose(action,.55);check();
   assert(rig.torso.position.z>.5,'talons reach forward');
  }else assert(action.projectile&&rig.tips[0].bone.name==='Palm');
  strikePose(action,1)
 }
 if(f===0&&k===3){
  const {upper,lower}=rig.arms[1];
  for(const height of [1.03,.72]){
   action.hitHeight=height;strikePose(action,.55);check();
   const shoulder=upper.getWorldPosition(vec());
   const aim=hit.clone().add(vec(0,height,0)).sub(shoulder).normalize();
   const fist=lower.localToWorld(rig.hand.clone()).sub(shoulder).normalize();
   assert(fist.dot(aim)>.999,'palm and fist align with victim')
  }
  strikePose(action,1)
 }
 if(key==='rank56'){
  const {mesh:grip,wrist}=rig.arms.find(a=>a.grip).grip;
  const rest=wrist.quaternion.clone();
  for(const height of [1.03,.72]){
   action.hitHeight=height;
   strikePose(action,.55);check();
   const target=hit.clone();target.y+=height;
   const local=grip.worldToLocal(target);
   assert(Math.hypot(local.x,local.z)<1e-5 && local.y>0,'staff must point at the victim');
   if(height===1.03)assert(Math.abs(local.y-.934)<.12,'ring must reach the enemy on impact');
   strikePose(action,1);check();
   assert(wrist.quaternion.angleTo(rest)<1e-6);
  }
 }
 if(key==='rank20'||key==='rank25'){
  assert(rig.pole);
  const {weaponArm,offArm}=rig.pole;
  for(let i=0;i<=100;i++){
   strikePose(action,i/100);check();
   const support=offArm.grip.mesh.getWorldPosition(vec());
   assert(support.distanceTo(weaponArm.grip.mesh.localToWorld(vec(0,-.148,0)))<1e-5,'pole slips from palm')
  }
 }
 if(key==='rank21'){
  const {knife}=rig;
  for(const t of [.35,.548]){
   strikePose(action,t);check();
   const point=knife.localToWorld(vec(0,.32,0));
   assert(point.distanceTo(hit.clone().add(vec(0,1.12,0)))<.18,'knife misses its target')
  }
  strikePose(action,1);
  assert.equal(knife.scale.x,1);
  assert(knife.position.length()<1e-6)
 }
 if(key==='rank22'){
  for(const t of [.27,.44,.55,.69]){
   strikePose(action,t);check();
   const facing=rig.shield.getWorldDirection(vec());
   assert(Math.abs(facing.y)<.18,'shield tilted out of guard')
  }
  strikePose(action,1);
  assert(rig.shield.quaternion.angleTo(new T.Quaternion())<1e-6)
 }
 if(key==='rank24'){
  const {bones,attach}=rig.portrait;
  const weights=[0,0,0];
  attach({morphTargetDictionary:{Ease:0,Blink:1,Glance:2},morphTargetInfluences:weights});
  rig.sway(2.23);
  assert(weights[1]>.99);
  const rest=bones.WristR.quaternion.clone(),anchor=bones.WristR.position.clone();
  for(const t of [0,.31,.43,.52,.55,.63,.8,1]){
   strikePose(action,t);check();
   // The same point inside the cuff must remain fixed throughout the cut.
   const wrist=bones.Grip.localToWorld(vec(0,0,-.057));
   assert(wrist.distanceTo(bones.ElbowR.localToWorld(anchor.clone()))<1e-6);
   if(t===.31)assert(bones.WristR.quaternion.angleTo(rest)>.2);
   if(t===.55){
    const impact=bones.Grip.worldToLocal(hit.clone().add(vec(0,1.03,0)));
    assert(impact.y>0&&impact.y<1.034&&Math.hypot(impact.x,impact.z)<1e-5,'jian must cross target')
   }
  }
  assert(bones.WristR.quaternion.angleTo(rest)<1e-6);
  assert(weights[1]===0&&weights[0]>.3)
 }
 if(key==='rank23'){
  const {bones,serving}=rig.archer;
  const weights=[0,0,0,0];
  rig.archer.attach({morphTargetDictionary:{Ease:0,Blink:1,Glance:2,Open:3},morphTargetInfluences:weights});
  rig.sway(2.23);
  assert(weights[1]>.99&&weights[3]>.65);
  strikePose(action,.34);check();
  assert(weights[0]<.01&&weights[1]<.3&&weights[3]<.01);
  assert(bones.Draw.getWorldPosition(vec()).distanceTo(bones.Nock.getWorldPosition(vec()))<1e-5);
  assert(bones.Nock.position.z<serving.z-.32);
  assert(bones.TipLower.rotation.x>.2&&bones.TipUpper.rotation.x<-.2);
  strikePose(action,.43);check();
  assert(weights[3]>.9);
  strikePose(action,1);
  assert(bones.Nock.position.distanceTo(serving)<1e-6);
  assert(weights[0]>.7&&weights[1]===0&&weights[3]>.65);
 }
 for(const t of [0,.28,.55,.84,1]){strikePose(action,t);check()}
 const down={m,origin:end,direction:vec(1,0,0),dead:true,side:1,yaw:0};
 for(const t of [0,.43,.77,1]){damagePose(down,t);check()}
 assert(!m.visible);
}
console.log('All 40 legion ranks pass stride, strike and collapse tests');
`,gait);
