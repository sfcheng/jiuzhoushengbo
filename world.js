'use strict';
let G, land;
const dailySteps=12;
// The thresholds are cumulative. Deriving the level keeps saves and previews
// consistent even when a single encounter awards several levels at once.
const levelXP=[0,1000,2000,3200,4600,6200,8000,10000,12200,14700,17500,20600,24300,28800,34100];
const chestRewards=[{gold:10000,xp:500},{gold:15000,xp:1000},{gold:20000,xp:1500}];
const heroLevel=xp=>1+levelXP.findLastIndex(min=>xp>=min);
const levelDamage=xp=>(heroLevel(xp)-1)*2;
const skillLevels=[2,3];
function needsSpecialty(p){
 return p.skills.length<skillLevels.length&&heroLevel(p.xp)>=skillLevels[p.skills.length]
}
function npcSpecialties(p){
 while(needsSpecialty(p))p.skills.push(2*p.skills.length+p.id%2)
}
function restoreProgress(game){
 // Map format controls terrain generation, so migrate hero data separately.
 if(!game.xpVersion){
  for(const p of game.ps){
   p.xp=Math.min((p.xp||0)*500,levelXP.at(-1));
   if(p.id!==game.you){
    if(p.skills.length===2&&p.skills[1]===p.skills[0])p.skills.pop();
    npcSpecialties(p)
   }
  }
  for(const line of game.log)line[1]=line[1].replace('阅历 +1','经验值 +500');
  game.xpVersion=1
 }
 // Keep the offer attached to the chest across saves and pickup orders.
 if(!game.chestTiers){
  const sites=Object.keys(game.drops).filter(n=>game.drops[n]===9);
  const random=seed(811+game.map*43);
  game.chestTiers={};
  for(let i=sites.length-1;i>=0;i--){
   const j=Math.floor(random()*(i+1));
   game.chestTiers[sites[j]]=(i+game.map)%chestRewards.length;
   sites[j]=sites[i]
  }
 }
 return game
}
function chestAt(n){return chestRewards[G.chestTiers[n]??0]}
function xpReward(p,amount){
 const xp=Math.min(levelXP.at(-1),p.xp+amount);
 const before=heroLevel(p.xp),level=heroLevel(xp);
 return {xp,level,gain:xp-p.xp,up:level>before}
}
function grantXP(p,amount){
 const reward=xpReward(p,amount);
 p.xp=reward.xp;
 if(p.id!==G.you||G.spectate)npcSpecialties(p);
 return '经验值 +'+reward.gain+(reward.up?'　'+heroName(p)+'升至 '+reward.level+' 级':'')
}
function battleXP(e,result){
 if(e.practice)return 0;
 const before=result.win?e.army:commander(e,0).army,after=result.win?result.b:result.a;
 return before.reduce((sum,n,i)=>sum+Math.max(0,n-after[i])*hp[i],0)
}
function restoreMovement(game){
 // Old saves already account for steps spent and items used that day.
 if(game.version===1){
  for(const p of game.ps)if(!p.out&&p.n>=0)p.mp+=dailySteps-6;
  game.version=2
 }
 return game
}
// Each house owns a treasury and a stable roster. Slot zero is the original
// leader. Encounters carry slot numbers so a change of selection is harmless.
const companions=[
 ['慧远','净持','明空','行舟'],['青微','玉衡','凌霄','松鹤'],
 ['谢长风','沈沧海','燕知秋','顾千山'],['苏绮罗','红鸾','紫菀','白露'],
 ['赤霄','拓跋烈','望舒','孤岳'],['夜阑','封无咎','幽篁','渡川']
];
const secondSeats=['梵音寺','太清峰','听雨庄','落霞谷','栖麟岭','忘川渡'];
const heroName=p=>p.slot?companions[p.id][p.slot-1]:names[p.id];
const cityName=c=>c.name||factions[c.origin][1];
const roster=house=>[house,...(house.retainers||[])];
const member=(id,slot=0)=>slot?G.ps[id]?.retainers[slot-1]:G.ps[id];
const fieldHeroes=()=>G.ps.flatMap(roster).filter(h=>h.n>=0&&!h.out);
const ownHeroes=p=>roster(G.ps[p.id]).filter(h=>h.n>=0&&!h.out);
const commander=(e,s)=>s?member(e.q,e.def):member(e.p,e.att);
const modelIndex=p=>p.id+6*(p.slot||0);
const me=()=>member(G.you,G.selected);
const active=()=>G.turn===0?me():member(G.order[G.turn],G.aiSlot);
function restoreRoster(game){
 if(!game.economyVersion){
  for(const p of game.ps){p.res[0]*=10;p.built[5]=!!p.built[0]}
  game.economyVersion=1
 }
 game.selected??=0;game.aiSlot??=0;
 for(const p of game.ps){
  p.slot=0;
  p.retainers??=Array.from({length:4},(_,i)=>({id:p.id,slot:i+1,n:-1,mp:0,xp:0,skills:[],items:[],army:zero(),status:'new'}));
  if(p.n<0&&!p.status){p.status='fallen';p.xp=0;p.skills=[];p.items=[];p.army=zero()}
  for(const h of p.retainers)for(const key of ['built','builtToday','stock','res','out','lost','eggs','revenge']){
   Object.defineProperty(h,key,{configurable:true,get:()=>p[key],set:v=>p[key]=v})
  }
 }
 game.cities.forEach((c,i)=>{c.name??=i<6?factions[c.origin][1]:secondSeats[c.origin];c.wall??=1;c.army??=zero()});
 return game
}
function chooseHero(h){
 if(h.id!==G.you||h===me())return;
 const prev=me();prev.goal=G.goal;prev.guardGoal=G.guardGoal;
 G.selected=h.slot;G.goal=h.goal??null;G.guardGoal=h.guardGoal??null
}
function readyHero(){
 if(me().n<0){const next=ownHeroes(me())[0];if(next)chooseHero(next)}
}
function heroPrice(h){
 if(h.status==='surrender')return 0;
 if(h.status==='fled')return 3000;
 return h.status==='fallen'?5000:10000
}
function musterSite(c){
 const site=(land.sites||land.pts)[c.n];
 return [c.n,...site.to].find(n=>!heroAt(n)&&!G.guards[n]&&!G.works[n]&&G.drops[n]==null&&(n===c.n||!cityAt(n)))
}
function enlist(c,h){
 if(!h||c.id!==h.id||h.out||h.n>=0||h.res[0]<heroPrice(h))return false;
 const n=musterSite(c);if(n==null)return false;
 h.res[0]-=heroPrice(h);
 if(!total(h.army))h.army=[h.status==='new'?5:1,0,0,0,0,0,0];
 h.mp=h.status==='new'?dailySteps:0;h.moved=false;h.n=n;h.status=null;
 logBook(cityName(c)+' · '+heroName(h)+'归队',h.id);
 return true
}
function dismissHero(h,status='fallen',army=zero()){
 if(status==='fallen'){h.xp=0;h.skills=[];h.items=[]}
 h.status=status;h.n=-1;h.mp=0;h.army=army;h.pickup=false;
 h.target=h.goal=h.guardGoal=null;
 if(h===me())G.goal=G.guardGoal=null
}
function wallGuard(c){return [0,2,4,7][c.wall||0]}
const walls=['','木栅','砖城','金城'];
const wallCosts=[null,[6000,0,3,3],[12000,0,4,6,1]];
function improveWall(c){
 const cost=wallCosts[c.wall],p=G.ps[c.id];
 if(!cost||p.builtToday||!pay(p,cost))return false;
 inc(p.res,cost,-1);c.wall++;p.builtToday=true;return true
}
function alliedBlock(p,n){return roster(G.ps[p.id]).some(h=>h!==p&&h.n===n)}
function planRecruitment(p){
 const cities=towns(p);if(!cities.length||p.out)return;
 const list=roster(p),count=ownHeroes(p).length;
 const h=list.find(h=>h.n<0&&h.status!=='new')||list.find(h=>h.n<0);
 if(h&&(!count||G.day>=count*7&&p.res[0]>=heroPrice(h)+5000)){
  const city=cities.find(c=>musterSite(c)!=null);if(city)enlist(city,h)
 }
 if(G.day%8===0)improveWall(cities.slice().sort((a,b)=>a.wall-b.wall)[0])
}
function nextAI(){
 const p=G.ps[G.order[G.turn]];
 while(++G.aiSlot<5)if(member(p.id,G.aiSlot).n>=0&&!p.out)return;
 G.turn++;G.aiSlot=0
}
const trainingSites=[5,6,8,1,2,3,4];
// Town scene indices 5–7 belong to the two starter halls and the inn.
const buildingIndex=site=>site===8?5:site<5?site:-1;
const towns=p=>G.cities.filter(c=>c.id===p.id),held=p=>towns(p).length,
  cityAt=n=>G.cities.find(c=>c.n===n),heroAt=n=>n>=0?fieldHeroes().find(p=>p.n===n):null,
  bag=(p,k)=>p.items.includes(k), kind=p=>factions[p.id][0],viewDay=p=>G.day-p.lost,
  daysLeft=p=>p.lost===null?null:Math.max(0,7-viewDay(p)),
  pay=(p,c)=>c.every((v,i)=>v<=p.res[i]),available=(p,i)=>i>=0&&i<trainingSites.length&&(i<2||!!p.built[buildingIndex(trainingSites[i])]),
  logBook=(s,who=-1)=>{if(who===-1||who===G.you){G.log.unshift([G.day,s]);G.log.length=Math.min(60,G.log.length)}};
function legacyGeography(map){
 const size=Math.floor(map/3), rand=seed(56+map*123), R=18+size*2,pts=[],links=[],cities=[],forks=[],hubs=[],drops={},passes=[],guards={};
 function dot(x,z){let n=pts.length;pts.push({x,z,n,to:[]});return n}
 function polar(i,r,t=0){let a=Math.PI*(2/3+i/3)+t;return dot(Math.cos(a)*r,Math.sin(a)*r)}
 function road(a,b,steps,bend=0){
  let u=pts[a],v=pts[b],path=[a],d=dist(u,v),count=Math.max(steps,2),prev=a;
  for(let k=1;k<=count;k++){
   let l=k/count,q=bend*Math.sin(l*Math.PI)+.2*Math.sin(l*Math.PI*2);
   let n=k===count?b:dot(u.x+(v.x-u.x)*l+(v.z-u.z)/d*q,u.z+(v.z-u.z)*l-(v.x-u.x)/d*q);
   pts[prev].to.push(n);pts[n].to.push(prev);path.push(n);prev=n
  }
  links.push(path);return path
 }
 for(let i=0;i<6;i++){
   cities.push(polar(i,R,(rand()-.5)*.13));forks.push(polar(i,R-6,(rand()-.5)*.19));
   hubs.push(polar(i,5.3+size,(rand()-.5)*.32));
 }
 const center=dot(0,0);
 for(let i=0;i<6;i++){
  const next=(i+1)%6,variant=map%3;
  let a=road(cities[i],forks[i],6,.55);drops[a[3]]=2;
  let b=road(cities[i],cities[next],[15,18,24,30][size],-1.4-rand()*1.4);
  drops[b[4]]=i%2?1:0;drops[b[b.length-5]]=3;
  guards[b[Math.floor(b.length/2)]]={f:(i+4)%6,army:[5+size*2,2+size,0,0,0,0,0]};
  let c=road(forks[i],hubs[i],[6,9,15,21][size],.63);
  drops[c[3]]=i%2?4:5;
  let mountain=polar(i+.42,R-7);
  let branch=road(forks[i],mountain,6+size,1.1);drops[branch[3]]=9;
  passes.push(mountain);
  guards[mountain]={f:4,army:[7+size*2,3,1,0,0,0,0]};
  road(mountain,variant===1?forks[next]:hubs[variant===0?i:next],6+size*3,-.75);
  let ring=road(hubs[i],hubs[next],5+size,.5);
  drops[ring[2]]=6+(i+map)%6;
  if(variant!==1||i%2===0){
   let inner=road(hubs[i],center,5+size,.6);drops[inner[2]]=12+(i+map)%4;
   guards[inner[2]]={f:(i+1)%6,army:[9,5,3,2,0,0,0]};
  }
  if(variant===1||size>1){const cross=road(mountain,b[Math.floor(b.length/2)],4+size,.6);drops[cross[2]]=i%2?7:8}
 }
 drops[center]=10;guards[center]={f:3,army:[12,8,4,2,1,0,0]};
 // Give each region a distinct silhouette without changing its movement costs.
 const [sx,sz,skew]=[[1,1,0],[1.11,.92,.13],[.99,1.08,-.16],[1.12,.87,-.1],[.88,1,.18],[.93,.98,-.15],[1.02,1.03,.16],[1.04,.94,-.13],[1.1,.87,0],[1,1,-.14],[1.04,.95,.09],[.87,1,.17]][map];
 for(const p of pts){p.x=sx*p.x+skew*p.z;p.z*=sz}
 return {pts,links,cities,forks,hubs,drops,passes,guards,R,size,map}
}
function startState(map,you,hard){
 land=geography(map);
 G={version:mapVersion,economyVersion:1,xpVersion:1,day:1,map,you,hard,turn:0,order:[you,...[0,1,2,3,4,5].filter(i=>i!==you)],log:[],finished:false,goal:null,
   cities:land.cities.map((n,i)=>({n,id:(you+i)%6,origin:(you+i)%6,army:zero()})),
   drops:land.drops,works:land.works,guards:land.guards,
   ps:factions.map((_,id)=>({id,n:land.cities[(id-you+6)%6],res:[12000,12,4,2,1,1],army:[10,6,0,0,0,0,0],stock:stocks.slice(),built:buildings.map(()=>false),moved:false,builtToday:false,mp:dailySteps,lost:null,out:false,xp:0,skills:[],items:[],eggs:[],target:null}))}
 restoreRoster(restoreProgress(G));
 logBook('六派入世，'+kind(me())+'自'+factions[you][1]+'出征。')
}
function route(p,t,avoidGuards=p===me()&&!G.spectate){
 if(p.n<0||t==null)return [];
 const allies=ownHeroes(p).filter(h=>h!==p).map(h=>h.n);
 let q=[p.n],prev={[p.n]:-1},j=0;
 if(land.sites||G.spectate)return meadowRoute(p,t,avoidGuards);
 while(j<q.length){let a=q[j++];if(+a===+t)break;
 if(avoidGuards&&a!==p.n&&G.guards[a])continue;
 const choices=land.pts[a].to;
 for(let n of choices)if(prev[n]===undefined&&!allies.includes(n)){prev[n]=a;q.push(n)}
 }
 let ret=[];for(let k=+t;prev[k]>=0;k=prev[k])ret.unshift(k);return ret
}
function buildIssue(p,i){
 if(!held(p))return '暂无城池';
 if(p.built[i])return '已落成';
 if(p.builtToday)return '今日已建';
 const need=i===3?1:i===4?3:-1;
 if(need>=0&&!p.built[need])return '需'+buildings[need][0];
 return pay(p,buildings[i][1])?null:'物资不足'
}
function build(p,i){
 if(buildIssue(p,i))return false;
 inc(p.res,buildings[i][1],-1);p.built[i]=p.builtToday=true;logBook('建成'+buildings[i][0],p.id);return true
}
// A quote is the smallest whole bundle. Buying costs twice the sale value.
const saleValues=[1,100,400,400,1200,1200];
function marketQuote(p,from,to){
 if(!p.built[0]||!held(p)||from===to||![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<goods.length))return null;
 const price=saleValues[to]*(to===0?1:2),value=saleValues[from];
 let a=price,b=value;
 while(b)[a,b]=[b,a%b];
 const give=price/a,get=value/a;
 return {give,get,max:Math.floor(p.res[from]/give)}
}
function exchange(p,from,to,count){
 const quote=marketQuote(p,from,to);
 if(!quote||!Number.isSafeInteger(count)||count<1||count>quote.max)return false;
 p.res[from]-=quote.give*count;
 p.res[to]+=quote.get*count;
 return true
}
function hireMax(p,i,c=null){
 const army=c?c.army:p.army;
 if(!held(p)||c&&c.id!==p.id||!available(p,i)||(!army[i]&&army.filter(Boolean).length>=5)||i===6&&(ownHeroes(p).some(h=>h.army[6])||towns(p).some(c=>c.army[6])))return 0;
 return Math.min(p.stock[i],i===6?1:99,...prices[i].map((n,k)=>n?Math.floor(p.res[k]/n):Infinity))
}
function hire(p,i,n,c=null){
 n=Math.min(hireMax(p,i,c),n);if(!Number.isInteger(n)||n<=0)return false;
 inc(p.res,prices[i],-n);(c?c.army:p.army)[i]+=n;p.stock[i]-=n;return true
}
function checkLife(){
 for(const p of G.ps){
  if(p.out)continue;
  if(held(p)){if(p.lost!==null)logBook(kind(p)+'重据城池，解除了无城危机。');p.lost=null;continue}
  const alive=ownHeroes(p).length;
  if(p.lost===null){p.lost=G.day;if(alive)logBook(kind(p)+'失去最后一城，须在第 '+(G.day+7)+' 日日落前夺城。')}
  if(!alive||(G.sunset&&viewDay(p)>=7)){
    logBook(kind(p)+(!alive?'失去城池与英雄':'连续七天无城')+'，退出九州。');p.out=true;for(const h of roster(p))h.n=-1;
    for(const w of Object.values(G.works))if(w.owner===p.id)w.owner=-1
  }
 }
 G.finished=(!G.spectate&&me().out)||G.ps.filter(p=>!p.out).length===1;
}
function capture(p,n){
 let c=cityAt(n);
 if(c&&c.id!==p.id){logBook(kind(p)+'攻下'+cityName(c)+'，'+kind(G.ps[c.id])+'撤出。');G.ps[c.id].revenge=n;c.army=zero();c.id=p.id}
 p.n=n;checkLife()
}
function grant(p,i,n){
 if(!p.army[i]&&p.army.filter(Boolean).length>=5){if(held(p))towns(p)[0].army[i]+=n;else p.res[0]+=n*prices[i][0]}else p.army[i]+=n
}
// Visiting a node, even as the last move of the day, does not request its loot.
function claimDrop(p){
 const target=p===me()&&!G.spectate?G.goal:p.target;
 if(!p.pickup||p.n!==target||G.drops[target]==null)return;
 const item=G.drops[target];delete G.drops[target];p.pickup=false;return item
}
function take(p,k,option){
 const full=p.xp>=levelXP.at(-1);
 if(k===9&&(option==null||full)){
  const offer=chestAt(p.n);
  option=!full&&p.res[0]>=5000&&xpReward(p,offer.xp).up?1:0
 }
 option??=0;
 let txt=loot[k]+' · ';
 if(k<6){let a=[3000,8,3,2,1,1][k];p.res[k]+=a;txt+=goods[k]+' +'+a;if(bag(p,12))p.res[0]+=1000}
 if(k===6){grant(p,0,3);txt+='一阶援军 +3'}
 if(k===7){p.mp+=2;txt+='步数 +2'}
 if(k===8){
  if(full){p.res[0]+=3000;txt+='折价 3000 铜钱'}
  else txt+=grantXP(p,500)
 }
 if(k===9){
  const offer=chestAt(p.n);
  if(option===1)txt+=grantXP(p,offer.xp);
  else{p.res[0]+=offer.gold;txt+='铜钱 +'+offer.gold}
 }
 if(k===10){p.res[4+option]+=2;txt+=goods[4+option]+' +2'}
 if(k===11){if(option){p.eggs.push(G.day+2);txt+='两日后得到援军'}else{p.res[0]+=5000;txt+='铜钱 +5000'}}
 if(k>=12){
  if(p.items.includes(k)||option===2){p.res[0]+=3000;txt+='折价 3000 钱'}
  else{if(p.items.length>1){p.res[0]+=3000;p.items.splice(option,1)}p.items.push(k);txt+=relics[k-12]}
 }
 if(!full&&k>=6&&k!==8&&k!==9)txt+='　'+grantXP(p,30);
 logBook(txt,p.id);return txt
}
const workNames=['铜矿','农庄','伐木场','采石场','玄铁矿','灵石矿'];
const workYield=[1500,4,1,1,1,1];
function restoreWorks(game,map){
 if(!game.works){
  game.works=map.works;
  for(const [n,s] of Object.entries(game.shrines||{})){
   if(game.works[n])game.works[n].owner=s.owner
  }
 }
 delete game.shrines
}
function occupyWork(p,n){
 const w=G.works[n],target=p===me()&&!G.spectate?G.goal:p.target;
 if(!w||target!==n||p.n!==n||G.guards[n]||w.owner===p.id)return false;
 w.owner=p.id;
 logBook(heroName(p)+'占领'+workNames[w.kind],p.id);
 return true
}
function dailyIncome(p,day){
 const rare=+(day%3===0);
 const income=held(p)?[5000,8,1,1,rare,rare]:[0,0,0,0,0,0];
 for(const w of Object.values(G.works))if(w.owner===p.id)income[w.kind]+=workYield[w.kind];
 return income
}
function dawn(){
 G.day++;G.turn=G.aiSlot=0;G.order.push(G.order.splice(1,1)[0]);
 for(let p of G.ps)if(!p.out){
  p.builtToday=false;for(const h of roster(p)){h.moved=false;h.mp=h.n<0?0:dailySteps+(bag(h,13)?1:0)}
  if(held(p)){
   if(p.id!==G.you||G.spectate)planRecruitment(p)
   if(G.day%7===1)p.stock=p.stock.map((n,i)=>Math.min(stocks[i]*2,n+stocks[i]))
  }
  inc(p.res,dailyIncome(p,G.day));
  if(p.built[0]&&held(p)&&(p.id!==G.you||G.spectate)){
   // Trade spare construction materials for a missing elite supply.
   const need=p.res[4]===0&&available(p,4)?4:p.res[5]===0&&available(p,5)?5:null;
   if(need!==null){
    const spare=p.res[2]>p.res[3]?2:3;
    if(p.res[spare]>=marketQuote(p,spare,need).give+5)exchange(p,spare,need,1)
   }
  }
  p.eggs=p.eggs.filter(d=>{if(d<=G.day){const h=ownHeroes(p)[0];if(h)grant(h,1,4);else if(held(p))towns(p)[0].army[1]+=4;logBook('灵兽引来四名二阶援军。',p.id);return false}return true})
 }
}
function aiPlan(p){
 p.pickup=false;
 if(held(p)&&!p.builtToday){
  let order=p.id===0?[1,2,3,5,4,0]:p.id===1?[5,1,3,4,2,0]:[1,5,3,2,4,0];
  for(const i of order)if(build(p,i))break;
 }
 if(held(p)&&!p.moved){
  if(p.army.filter(Boolean).length===5&&[6,5].some(k=>available(p,k)&&p.stock[k]&&!p.army[k]&&pay(p,prices[k]))){
    let i=p.army.findIndex(n=>!!n);
    if(i<2){towns(p)[0].army[i]+=p.army[i];p.army[i]=0}
  }
  for(let i of [6,5,4,3,2,1,0])hire(p,i,G.hard?4:2);
  let own=towns(p);
  for(let c of own){
   if(!total(c.army)&&p.army[0]>3){p.army[0]-=3;c.army[0]=3}
  }
 }
 let options=[],power=sumPower(p.army);
 if(G.day>27&&held(p)&&G.ps.filter(q=>!q.out).length<=3){
  const rivals=fieldHeroes().filter(q=>q.id!==p.id);
  const closest=list=>list.map(q=>({q,path:route(p,q.n)})).filter(x=>x.path.length).sort((a,b)=>a.path.length-b.path.length)[0]?.q;
  const prey=closest(rivals);
  if(!prey||held(prey)&&power>2*sumPower(prey.army)){
   const siege=cityAt(p.target);
   const target=siege&&siege.id!==p.id&&route(p,siege.n).length?siege:closest(G.cities.filter(c=>c.id!==p.id));
   if(target){p.target=target.n;return route(p,target.n)}
  }
  if(prey&&((p.id+G.day)%11!==0||held(p)>1)){
   p.target=prey.n;return route(p,p.target)
  }
 }
 if(p.revenge!=null&&held(p)){
  let ret=p.revenge;p.revenge=null;
  if((G.day+p.id*3)%7<=3&&cityAt(ret).id!==p.id){p.target=ret;return route(p,ret)}
 }
 // Hold a threatened pass instead of swapping cities indefinitely.
 if(held(p)){
  let visible=fieldHeroes().filter(q=>q.id!==p.id&&!q.out&&q.n>=0&&(q.lost!==null||dist(land.pts[q.n],land.pts[p.n])<7||towns(p).some(c=>dist(land.pts[c.n],land.pts[q.n])<6)));
  let rivals=G.ps.filter(q=>!q.out).length;
  for(let q of visible){
   let chase=route(p,q.n),foe=sumPower(q.army);
   if(chase.length<=p.mp&&(power>foe*.8||q.lost!==null)){p.target=q.n;return chase}
   let threatened=towns(p).map(c=>({c,steps:route(q,c.n)})).sort((a,b)=>a.steps.length-b.steps.length)[0];
   if((rivals<=3||q.lost!==null)&&threatened.steps.length<=13&&power>=foe*.69){
    let h=threatened.c.n,path=route(p,h);
    if(!path.length){p.target=q.n;return chase}
    if(path.length<=threatened.steps.length){p.target=h;return path}
    if(q.lost!==null){p.target=q.n;return chase}
   }
  }
 }
 function add(n,value,threat,pickup=false){
  if(n===p.n||alliedBlock(p,n))return;
  let steps=route(p,n).length;
  let cost=steps+Math.max(0,threat/power-.8)*9;
  options.push({n,pickup,s:value-cost+(p.target===n?3:0)})
 }
 for(let c of G.cities)if(c.id!==p.id){
  let other=heroAt(c.n);add(c.n,30+Math.sin(Math.floor(G.day/5)*3.13+p.id*1.61+c.origin*2.19)*(G.day>28?19:5),sumPower(c.army)+(other?sumPower(other.army):0))
 }
 if(held(p)){
  for(let q of fieldHeroes())if(!q.out&&q.id!==p.id&&q.n>=0&&(q.lost!==null||dist(land.pts[q.n],land.pts[p.n])<4))
   add(q.n,q.lost!==null?29:21,sumPower(q.army));
  if(G.day<=18)for(const n in G.works){
   const w=G.works[n];
   if(w.owner!==p.id&&dist(land.pts[n],land.pts[p.n])<13)
    add(+n,G.day<7?21:14,G.guards[n]?sumPower(G.guards[n].army):0)
  }
  if(G.day<6)for(let n in G.drops)if(dist(land.pts[n],land.pts[p.n])<7)add(+n,(G.day===1?26:14-G.day*2),0,true)
 }
 const plan=options.sort((a,b)=>b.s-a.s)[0];p.target=plan?.n;p.pickup=!!plan?.pickup;return route(p,p.target)
}
function enemy(p,n){
 let q=heroAt(n),city=cityAt(n),guard=G.guards[n];
 if(q?.id===p.id)return null;
 if(!q&&(!city||city.id===p.id||!city.wall&&!total(city.army))&&!guard)return null;
 let f=q?.id??city?.id??guard.f, army=(q?.army||guard?.army||zero()).slice();
 if(city)inc(army,city.army)
 return {p:p.id,att:p.slot,def:q?.slot,wall:city?.wall,archers:city?wallGuard(city):0,n,q:q?.id??-1,f,army,guard:!q&&!city&&!!guard}
}
function playerEncounter(e){
 // Wild troops borrow a faction's unit roster, never its hero or ownership.
 return e.p===G.you||e.q===G.you||(!e.guard&&e.q<0&&cityAt(e.n)?.id===G.you)
}
function routeThreat(p,path){
 for(const [i,n] of path.entries()){
  const foe=enemy(p,n);
  if(foe)return {foe,step:i+1}
 }
 return null
}
function retreatTerms(e,r){
 const side=e.p===G.you?0:1,h=commander(e,side),foe=commander(e,1-side);
 if(!h||e.practice)return null;
 const survivors=(side?r.b:r.a).map((n,i)=>Math.min(n,h.army[i]));
 const price=Math.ceil(survivors.reduce((v,n,i)=>v+n*prices[i][0],0)/2);
 return {h,foe,survivors,price}
}
function resolve(e,result){
 const p=commander(e,0),q=commander(e,1),city=cityAt(e.n),won=result.win;
 function survivors(start,live){
  return start.map((n,i)=>Math.min(n,live[i]+Math.floor((n-live[i])/2)))
 }
 const winner=won?p:q,loser=won?q:p,reward=battleXP(e,result);
 if(result.exit){
  const terms=retreatTerms(e,result);
  if(!terms||loser!==terms.h)throw Error('Invalid withdrawal');
  if(result.exit==='surrender'){
   if(!terms.foe||!terms.price||loser.res[0]<terms.price)throw Error('Invalid surrender');
   loser.res[0]-=terms.price;terms.foe.res[0]+=terms.price;
   dismissHero(loser,'surrender',terms.survivors);
   logBook(heroName(loser)+'投降，支付 '+terms.price+' 铜钱，保留残部。')
  }else{dismissHero(loser,'fled');logBook(heroName(loser)+'撤离战场，保留专长。')}
 }else if(loser)dismissHero(loser);
 if(winner&&reward&&winner.xp<levelXP.at(-1))logBook('战斗得胜　'+grantXP(winner,reward),winner.id);
 if(won){
  p.army=survivors(p.army,result.a);
  delete G.guards[e.n];capture(p,e.n)
 }else{
  const live=survivors(e.army,result.b);
  if(city){
   // Keep the garrison separate and never let a visitor take wall archers.
   if(q){
    q.army=q.army.map((n,i)=>Math.min(n,live[i]));
    inc(live,q.army,-1);
    if(!total(q.army))dismissHero(q)
   }
   city.army=live
  }else if(q)q.army=live;
  else G.guards[e.n].army=live;
  checkLife()
 }
}
