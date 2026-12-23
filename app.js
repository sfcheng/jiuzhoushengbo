'use strict';
const hud=get('hud'),tags=get('tags'),screenEl=get('screen'),over=get('overlay'),slot='jiuzhou.autosave.1';
let setup={map:0,f:2,hard:false},filt='全部',screenPage='',modal='',busy=false,choice=null,routeSel=[],actionTarget=null,actionPickup=false,pending=null,BT=null,combatLock=false,spellMode=false,spellUnit=null,autoPlay=false,pausedRun=false;
let audioCtx,music=false,notes,toastTimer;
const btn=(s,f,c='btn',off=false,title='')=>`<button class="${c}" onclick="${f}" ${off?'disabled':''} title="${title}">${s}</button>`,
 face=(i,w='')=>`<i class="face" style="background-position:${(i%3)*50}% ${i<3?0:100}%;${w?'--w:'+w+'px':''}"></i>`,
 badge=i=>`<i class="flag" style="--c:${silk[i]}">${seals[i]}</i>`,coins=v=>v.map((n,i)=>n?n+' '+goods[i]:'').filter(Boolean).join('　'),
 controls=(s)=>`<div class="actions">${s}</div>`,row=(a,b='')=>`<div class="entry"><div>${a}</div>${b}</div>`,
 mix=(f,a)=>a.map((n,i)=>n?nameOf({f,k:i})+' ×'+n:'').filter(Boolean).join('　')||'暂无兵力',
 bar=(a,b)=>`<div class="row">${a}${b}</div>`,info=t=>`<div class="info">${t}</div>`;
function icon(i){
 const shapes=[
 '<circle cx="16" cy="16" r="13" fill="#e59323" stroke="#ffdb73" stroke-width="2"/><circle cx="16" cy="16" r="10" fill="none" stroke="#ae5c12"/><path d="M11 11h10v10H11Z" fill="#613510" stroke="#ffdd72" stroke-width="2"/>',
 '<path d="M11 4l5 2 6-2-3 7q14 14 2 17H10Q0 25 13 11Z" fill="#e1af68" stroke="#ffe9a9"/><path d="M11 10h10M15 13v11M18 15l-3 3-3-3m6 4-3 3-3-3" stroke="#894420" fill="none" stroke-width="2"/>',
 '<path d="M2 15L17 4l10 2 3 11-15 12-11-3Z" fill="#9b522c" stroke="#f1b267"/><path d="M11 14L24 4M16 21l14-11" stroke="#df9154" stroke-width="2"/><g fill="#efbf7e" stroke="#91542f"><circle cx="7" cy="22" r="5"/><circle cx="15" cy="24" r="5"/><circle cx="10" cy="15" r="5"/></g>',
 '<path d="M2 23L9 9l13-5 7 10-3 12-17 2Z" fill="#87989a" stroke="#d4e3d7"/><path d="M9 9l8 7 5-12Z" fill="#eff2dc"/><path d="M17 16l12-2-3 12-17 2Z" fill="#5d737a"/>',
 '<path d="M2 20l9-13 19 1-8 15-17 3Z" fill="#665789" stroke="#c8c1ec"/><path d="M2 20l9-13 19 1-11 12Z" fill="#9496c1"/><path d="M2 20l17 0 3 5H5Z" fill="#525576"/>',
 '<path d="M16 1L27 10l-2 12-9 9-10-9-2-12Z" fill="#1fc3ad" stroke="#aaffe6"/><path d="M16 2l-3 11 3 17-11-20Z" fill="#a9fff4"/><path d="M13 13l14-3-11 20Z" fill="#007d8d"/>'];
 return `<svg viewBox="0 0 32 32">${shapes[i]}</svg>`
}
function glyph(i){return `<svg class="ico" viewBox="0 0 32 32"><path d="${[
'M2 26h28M6 26V15h20v11M2 15Q9 14 16 6q7 8 14 9H2M11 26v-8h10v8M16 6V2M5 10q6 0 11-6 5 6 11 6M8 20v2m16-2v2',
'M6 25q-1-9 1-14l9-7 9 7q2 5 1 14l-5-4-2 7h-6l-2-7-5 4ZM5 16h22M11 16l2 5h6l2-5M16 3v11M12 4l4 5 4-5',
'M4 5h24v22H4ZM4 10h24M10 5v22M15 15h8m-8 5h8',
'M3 7l8-3 10 4 8-3v21l-8 3-10-4-8 3ZM11 4v21M21 8v21M6 19l7-6 5 5 7-4',
'M4 9h24v18H4ZM7 9V5h18v4M4 16h10m4 0h10M14 14h4v6h-4Z'
 ][i]}"/></svg>`}
function wallet(cls='wallet'){const income=dailyIncome(me(),G.day+1);return `<div class="${cls}">${me().res.map((n,i)=>`<span class="good" title="${goods[i]} · 明日 +${income[i]} · ${['建设与招募','招兵时消耗','扩建城池','建造大殿','精锐兵种','高阶兵种'][i]}">${icon(i)}<span><small>${goods[i]}</small>${n}</span></span>`).join('')}</div>`}
function ring(hz=420,d=.25,vol=.08){
 if(!music)return;let a=audioCtx??=new AudioContext();a.resume();
 let s=a.createOscillator(),g=a.createGain();s.frequency.value=hz;s.type='sine';s.connect(g);g.connect(a.destination);
 g.gain.setValueAtTime(.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(vol,a.currentTime+.023);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);s.start();s.stop(a.currentTime+d)
}
function sound(){
 music=!music;clearInterval(notes);document.querySelectorAll('.sound').forEach(t=>t.textContent=music?'♫':'♪');
 if(music){let i=0;ring();notes=setInterval(()=>{if(townView)return;let hz=[294,370,440,554,494,440,370,330,294,220,247,330,370,494,440,330][i++%16];ring(hz,2.4,.037);if(i%4===1)ring(hz*.5,3,.052)},780)}toast(music?'音律已开启':'音律已关闭')
}
const soundBtn=()=>btn(music?'♫':'♪','sound()','round sound',false,'开关音律');
function toast(s){clearTimeout(toastTimer);let o=get('toast');o.textContent=s;o.classList.add('show');toastTimer=setTimeout(()=>o.classList.remove('show'),2200)}
function panel(title,html,sz='',close=true,tools=''){
 over.hidden=false;over.innerHTML=`<section class="panel ${sz}"><div class="heading"><h2>${title}</h2>${tools}${close?btn('×','shut()','round',false,'返回'):''}</div>${html}</section>`;modal=close?'panel':'locked';if(html.includes('data-model'))miniatures()
}
function shut(){gameAudio.stopPreview();over.hidden=true;modal='';over.innerHTML=''}
function save(){if(pending?.practice||townView?.tour)return;try{localStorage.setItem(slot,JSON.stringify(G))}catch{}}
function loadGame(){try{return JSON.parse(localStorage.getItem(slot)||'null')}catch{return null}}
function home(){
 document.body.classList.remove('panorama');
 shut();if(G&&!G.finished&&!busy&&!BT)save();screenPage='home';screenEl.hidden=false;hud.innerHTML=tags.innerHTML='';let data=loadGame();
 screenEl.innerHTML=`<div class="corner">${gameAudio.button()}${soundBtn()}${btn('？','help()','round')}</div>
 <div class="intro"><div class="overline">六派争锋</div><h1>九州神魔录<span class="stamp">九<br>州</span></h1>
 <p>山河万里，一局定乾坤</p><div class="menu">
 ${data&&!data.finished?btn('继续征程','launch(true)','heroBtn',false,maps[data.map][0]+'　第'+data.day+'日'):''}
 ${btn('地图模式','selectMap()','heroBtn')}
 ${btn('英雄图鉴','openHeroGallery()','sub')}
 ${btn('六派兵谱','bestiary(2)','sub')}
 ${btn('法术演示','openSpellShow()','sub')}
 ${btn('城景巡游','townTour()','sub',false,'查看六派建成后的城景，不影响存档')}</div></div>
 <div class="footnote">单人战局　·　自由视角 3D 地图</div>${Array.from({length:17},(_,i)=>`<i class="petal" style="left:${Math.random()*123}%;top:0;animation-delay:-${Math.random()*16}s;animation-duration:${11+i%6}s"></i>`).join('')}`
}
function selectMap(f='全部'){
 filt=f;panel('选择地图',`<div class="tab">${['全部',...sizeNames].map(k=>btn(k,`selectMap('${k}')`,k===f?'on':'')).join('')}</div>
 <div class="maplist">${maps.map(([n,s,t,desc],i)=>f!=='全部'&&f!==s?'':btn(`<img class="chart" src="${chart(i)}" alt=""><div class="row"><h3>${n}</h3><span>${s} · ${['20–30','35–50','50–75','75–100'][Math.floor(i/3)]} 分钟</span></div><small>${t}</small>`,`setup.map=${i};chooseSide()`,'mapcard')).join('')}</div>`,'wide')
}
function chooseSide(i=setup.f){
 setup.f=i;let f=factions[i];panel(maps[setup.map][0]+' · 选择派系',`<div class="choices">${factions.map((x,j)=>btn(face(j)+`<div><h3>${x[0]} · ${names[j]}</h3><small>${x[1]}　${x[2]}</small></div>`,`chooseSide(${j})`,'choice '+(j===i?'selected':''))).join('')}</div>
 ${info(`<h3>${f[4]}</h3><p>${f[5]}　${f[6]}</p><div class="factionSample">${f[8].map((u,k)=>'<div title="'+u[2]+'">'+modelTag(i,k)+'<small>'+u[0]+'</small></div>').join('')}</div>`)}
 <div class="row" style="flex-wrap:wrap;margin-top:18px"><div class="tab">${['行旅 · 标准','弈者 · 困难'].map((k,j)=>btn(k,`setup.hard=${!!j};chooseSide()`,!!j===setup.hard?'on':'')).join('')}</div><small>一人执掌一派，对阵五路独立势力。</small></div>${controls(btn('重选地图','selectMap(filt)')+btn('出征','confirmNew()','primary'))}`,'wide')
}
function confirmNew(){let d=loadGame();if(d&&!d.finished)panel('另启新局','新战局会替换当前自动存档。'+controls(btn('返回','chooseSide()')+btn('开始新局','launch()','primary')),'narrow');else launch()}
function launch(resume=false){
 shut();screenEl.innerHTML='<div class="loading">铺开山河长卷…</div>';
 setTimeout(()=>{
 try{
 if(!renderer)init3();
 if(resume){G=restoreRoster(restoreProgress(restoreMovement(loadGame())));land=geography(G.map,G.version);restoreWorks(G,land)}else startState(setup.map,setup.f,setup.hard);
 aimedCity=null;busy=false;BT=pending=actionTarget=null;motion=[];clearOrder();autoPlay=false;pausedRun=false;
 buildWorld();if(!resume)openVista();screenEl.hidden=true;screenPage='';refresh();offerSpecialty(save);ring(330,.9)
 }catch(e){console.error(e);screenEl.innerHTML='<div class="loading">浏览器未能创建 3D 场景</div>';panel('启动失败','请使用启用了硬件加速的 Chrome 或 Edge。'+e.message+controls(btn('返回','home()')),'narrow',false)}
 },70)
}
function help(){panel('行军要诀',`<div class="content"><h4>壹　城内建设与整军</h4><p>从右侧点城池定位，再点进入，建军械坊可招募三阶兵，建市集可交易六种资源。每派每日可造一项建筑。行军前后都能建设，招兵不受行军影响，新兵先驻城。进酒馆可招募本派英雄，每派最多五位。城墙升级会增加常备弓手。点自己的英雄或坐骑查看属性和部队，悬停建筑查看名称。点击己方城内建筑可直接入城。点城门规划行军，再点一次出发，抵达己方城门后自动进城。</p>
 <h4>贰　沿路寻宝，攻打城池</h4><p>各派英雄每天有 ${dailySteps} 步，余步不累积。点一下目标看路线，再点同一目标就出发。改点别处可换目标。只拾取选作目标的物品，经过时会保留。直接点击宝物模型即可选中。选中野外矿场、农庄、伐木场或采石场并抵达即可占领，次日起每天获得对应资源。有守军时先点守军迎战。小地图菱形表示产地。骑马可穿过草地，过河请走桥。行军会绕开山野守军。点守军或红色「战」字预览进攻，再点一次确认。若守军堵住唯一通道，请另选目标或主动迎战。步数用完可次日续行。左键拖动平移，滚轮缩放，右键单击取消路线。</p><h4>经验值与升级</h4><p>红漆宝箱可选铜钱或经验值。竹简提供 500 经验值，战斗获胜按击杀敌兵的总生命值获得经验值。累计 1000 经验值升至 2 级，2000 升至 3 级，各选一次专长。此后每级所需经验值逐步增加，最高 15 级。每升一级，部队攻击和反击的伤害加成增加 2%。</p><h4>转动视角</h4><p>按住右键或 Shift 加左键拖动，左右环绕，上下调节俯仰。地图上按 N 切换可行动英雄，E 结束回合，WASD 平移镜头，← → 转动，↑ ↓ 调节高度，空格回到英雄。按 F 切换随行视角，H 隐藏或显示界面。战场上也能旋转、平移和缩放，按 F 切到临阵视角，空格回看全阵。</p>
 <h4>叁　战场手动指挥</h4><p>战场共 12 列 10 行，双方各有两列布阵。近战移动 5 格，远程 3 格，飞行 7 格。地面队伍要绕开山石。下方头像依次显示本轮尚未行动的队伍。右键点击单位或行动队列头像查看兵种详情，按 W 等待可移至本轮队尾，每队每轮一次。按 D 防御，受到的攻击伤害降低 40%，持续至下次行动。按 S 跳过本次行动。战场平移可用鼠标左键拖动或 Shift 加 WASD。亮圈表示当前队伍。点青色格移动，红色敌队可攻击。远程被贴身时只能近战。每场可用一次英雄神通。十轮未分胜负由守方获胜。也可以直接自动结算。</p>
 <h4>肆　最后存续的一派胜利</h4><p>有任意城池就能延续。无城有英雄，从次日起算七天，夺城即清零。无城无英雄立即覆灭。五个对手也会互相攻城。</p></div>`)}
function bestiary(i){
 gameAudio.browse();
 let f=factions[i];panel('六派兵谱',`<div class="tab">${factions.map((v,j)=>btn(v[0],`bestiary(${j})`,i===j?'on':'')).join('')}</div>
 ${row(`<h3>${names[i]} · ${f[4]}</h3>${f[5]}`,screenEl.hidden?face(i,57):btn('本派试阵',`practice(${i})`,'primary',false,'满编试阵，不影响地图存档'))}
 ${f[8].map(([n,t,s],k)=>row(`${modelTag(i,k)}<h4>${grades[k]}阶　${n}　<small style="display:inline">${t}　体魄 ${hp[k]}　攻击 ${atk[k]}</small></h4><small>${s}</small>`,btn('查看 3D',`viewRank(${i},${k})`,'btn'))).join('')}`,'',true,gameAudio.button())
}
function settings(){if(busy||BT)return;save();panel('行军手札',`<div class="content"><p>${maps[G.map][0]}　·　${kind(me())}　·　第 ${G.day} 日</p><small>行军与每日收兵后自动保存。当前进度已保存在本机浏览器中。</small></div>${controls(btn('战报','report()')+btn('全图','shut();overview()')+btn('行军要诀','help()')+btn('英雄图鉴','openHeroGallery(G.you)')+btn('六派兵谱','bestiary(G.you)')+btn('返回卷首','home()')+btn('继续征程','shut()','primary'))}`,'narrow')}
function xpMeter(p,amount=0){
 const r=xpReward(p,amount),min=levelXP[r.level-1],next=levelXP[r.level];
 const progress=next?(r.xp-min)/(next-min):1;
 const headline=r.up?'升至 '+r.level+' 级':heroName(p)+'　'+r.level+' 级';
 return `<div class="xpMeter"><div><b>${headline}</b><span>经验值 ${r.xp}${next?' / '+next:' · 已满级'}</span></div>
  <div class="xpTrack"><i style="width:${100*progress}%"></i></div>
  <small>${next?'距 '+(r.level+1)+' 级还差 '+(next-r.xp)+' 经验值':'已达最高等级'}　·　部队伤害 +${levelDamage(r.xp)}%</small></div>`
}
function treasureChest(p,n){
 const {gold,xp}=chestAt(n),after=xpReward(p,xp);
 const preview=after.up?'升至 '+after.level+' 级':'升级还差 '+(levelXP[after.level]-after.xp);
 choice={n,k:9};
 panel('红漆宝箱',xpMeter(p)+`<p class="rewardHint">选择一份奖励</p>
  <div class="rewards">
   <button onclick="pick(0)">${icon(0)}<b>${gold} 铜钱</b><small>可用铜钱增至 ${p.res[0]+gold}</small></button>
   <button onclick="pick(1)"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#efe3b4" stroke="#ba8a43" d="M6 4h19v20a4 4 0 0 1-4 4H5c5-4 4-8 4-19H3V7q0-3 3-3Z"/><path fill="#8f6630" d="M4 5h4v3H4zM6 24h16l-1 3H5z"/><path fill="none" stroke="#896537" stroke-width="1.4" d="M13 9h8m-8 4h8m-8 4h5"/><path fill="#b34c2c" d="M19 18h4v4h-4z"/></svg><b>${xp} 经验值</b><small>${preview}</small></button>
  </div>`,'narrow',false)
}
const specialties=[
 ['先锋','首次主动近战免受反击'],['护阵','首次受到的远射伤害减半'],
 ['压阵','首轮全军伤害提高 15%'],['稳军','首轮全军承伤降低 15%']
];
function offerSpecialty(done){
 const p=me();
 if(!needsSpecialty(p))return done();
 const k=p.skills.length*2;
 panel('英雄升级',xpMeter(p)+`<p class="rewardHint">选择一项 ${skillLevels[k/2]} 级专长</p>
  <div class="rewards">${specialties.slice(k,k+2).map(([name,desc])=>`<button><b>${name}</b><small>${desc}</small></button>`).join('')}</div>`,'narrow',false);
 over.querySelectorAll('.rewards button').forEach((button,i)=>button.onclick=()=>{
  p.skills.push(k+i);logBook(heroName(p)+'习得专长「'+specialties[k+i][0]+'」',p.id);
  shut();offerSpecialty(done)
 })
}
function army(){
 const p=me(),f=factions[p.id];
 const skillSlots=skillLevels.map((lv,i)=>{
  const id=p.skills[i];
  return id==null?'<div class="sealedSlot">'+commandArt('defend')+lv+' 级解锁</div>':
   '<div><b>'+commandArt(['route','defend','next','center'][id])+specialties[id][0]+'</b><small>'+specialties[id][1]+'</small></div>'
 }).join('');
 const itemSlots=[0,1].map(i=>{
  const id=p.items[i];
  return id==null?'<div class="sealedSlot">'+glyph(4)+'空位</div>':
   '<div><b>'+glyph(4)+loot[id]+'</b><small>'+relics[id-12]+'</small></div>'
 }).join('');
 const troops=p.army.map((n,k)=>n?'<button data-type="'+k+'" onclick="showRankFacts('+k+')" title="'+units(p.id,k)[2]+'">'+modelTag(p.id,k)+'<strong>'+n+'</strong><span>'+units(p.id,k)[0]+'</span></button>':'').join('');
 const visit=cityAt(p.n);
 panel(kind(p)+' · 行军帐',
  '<div class="campHero">'+btn(portrait(p,94),"openHeroGallery("+p.id+",'ride',"+p.slot+")",'campFace',false,'查看英雄')+xpMeter(p)+'</div>'+
  '<div class="campStats"><span>'+commandArt('route')+p.mp+' 步</span><span>'+glyph(1)+total(p.army)+' 人</span><span>'+glyph(0)+(visit?cityName(visit):'野外')+'</span></div>'+
  '<div class="campArmy">'+troops+'</div><div id="rankFacts"></div>'+
  '<div class="campArt">'+commandArt('spell')+'<b>'+f[4]+'</b><small>'+f[5]+'</small></div>'+
  '<div class="campGear"><section><h4>专长</h4>'+skillSlots+'</section><section><h4>法宝</h4>'+itemSlots+'</section></div>'+
  controls(btn('兵谱','bestiary(G.you)')+btn('招募','city(1)','primary',!held(p))),'warBook');
 showRankFacts(p.army.findIndex(n=>n>0))
}
function showRankFacts(k){
 if(k<0)return;
 const p=me(),u=units(p.id,k);
 get('rankFacts').innerHTML='<b>'+u[0]+'</b>　'+u[1]+'　攻击 '+atk[k]+'　生命 '+hp[k]+'<small>'+u[2]+'</small>';
 over.querySelectorAll('.campArmy button').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.type===k))
}
function report(){panel('九州战报',G.ps.map(p=>row(`<span style="color:${colors[p.id]}">${kind(p)} · ${heroName(p)}</span>　${p.id===G.you?'我方':''}`,p.out?'已覆灭':held(p)?held(p)+' 城　'+towns(p).map(c=>cityName(c)).join('、'):'无城 · 第 '+(p.lost+7)+' 日日落前须夺城')).join('')+'<div class="hr"></div>'+G.log.filter(([,s])=>!/^.+挑战.+(?:获胜|败退)。$/.test(s)).map(([d,t])=>`<p>第 ${d} 日　${t}</p>`).join(''))}

let aimedCity=null;
function portrait(h,w=42){
 return h.slot?'<img class="heroIcon" src="'+companionFaces[4*h.id+h.slot-1]+'" width="'+w+'" height="'+w+'" alt="">':face(h.id,w)
}
function housePanel(){
 const p=me(),cities=towns(p),people=ownHeroes(p);
 return '<aside class="house plate"><h4>城池 <small>'+cities.length+'</small></h4>'+
 cities.map(c=>btn('<span class="seatIcon">'+glyph(0)+'</span><span>'+cityName(c)+'<small>'+walls[c.wall]+' · 驻军 '+total(c.army)+'</small></span>','focusCity('+c.n+')',aimedCity===c.n?'chosen':'',busy,'定位城池，再点进入')).join('')+
 '<h4>英雄 <small>'+people.length+' / 5</small></h4>'+
 people.map(h=>btn(portrait(h,36)+'<span>'+heroName(h)+'<small>'+heroLevel(h.xp)+' 级 · '+h.mp+' 步</small><span class="moveGauge"><i style="width:'+Math.min(100,100*h.mp/dailySteps)+'%"></i></span></span>','focusRider('+h.slot+')',(p===h?'chosen':'')+(h.mp?'':' tired'),busy,'定位英雄，再点查看部队')).join('')+
 (!people&&cities.length?btn('前往酒馆','city(3)','',busy):'')+'</aside>'
}
function focusCity(n){
 if(busy||BT||modal)return;
 const c=cityAt(n);if(!c||c.id!==G.you)return;
 if(aimedCity===n){aimedCity=null;return openTown(c,-1,false)}
 clearOrder();aimedCity=n;entrance=null;portraitView=false;
 const v=land.pts[n];focus={x:v.x,z:v.z+1};span=15;yaw=-.31;pitch=.54;refresh()
}
function focusRider(slot){
 const h=member(G.you,slot);
 if(busy||BT||modal||!h||h.n<0)return;
 const again=h===me()&&aimedCity==null&&dist(focus,mapSites[h.n])<2;
 clearOrder();aimedCity=null;chooseHero(h);homeCamera();refresh();if(again)army()
}
function withdrawal(){
 if(!BT||pending.practice||combatLock||autoPlay||fx.length||modal)return;
 const terms=retreatTerms(pending,resultOf(BT));if(!terms)return;
 const {h,foe,price}=terms;
 panel('撤离战场',info('逃跑会放弃全部兵力，保留等级、专长和法宝。可在酒馆花 3000 铜钱重招。'+
  (foe?'<br>向'+heroName(foe)+'投降需付剩余部队招募价的一半。保留残部，回酒馆免费接回。':'<br>对方没有英雄，无法接受投降。')+
  (BT.player&&cityAt(pending.n)?'<br>撤离将放弃本城和驻军。':'')+
  (!held(h)&&ownHeroes(h).length===1?'<br>无城且仅剩一名英雄，撤离将导致覆灭。':''))+
  controls(btn('继续战斗','shut()')+btn('逃跑','withdrawNow(false)')+
   (foe?btn('投降 · '+price+' 铜钱','withdrawNow(true)','primary',!price||price>h.res[0]):'')),'narrow')
}
function withdrawNow(payGold){
 if(!BT||combatLock||autoPlay||pending.practice)return;
 const r=resultOf(BT),terms=retreatTerms(pending,r);
 if(!terms||payGold&&(!terms.foe||!terms.price||terms.h.res[0]<terms.price))return;
 pending.result={...r,win:BT.player===1,exit:payGold?'surrender':'fled'};
 acceptResult()
}
function refresh(){
 if(!G||BT)return;
 const offset=hud.querySelector('.house')?.scrollTop||0;
 let p=me(),path=routeSel;
 syncWorld();showPath(path,actionTarget,actionPickup);
 hud.innerHTML=`<header class="top"><button class="brand" onclick="settings()">九州神魔录<i>战</i></button>${wallet()}${gameAudio.button()}${soundBtn()}${btn('？','help()','round')}${btn('☰','settings()','round',busy,'系统')}</header>`+campaignMap(p);
 miniatures();
 const rosterEl=hud.querySelector('.house');rosterEl.scrollTop=offset;
 const chosen=rosterEl.querySelector('.chosen');if(chosen)chosen.scrollIntoView({block:'nearest'});
 get('mini').onclick=e=>{let r=e.target.getBoundingClientRect(),d=2*(land.R+5);portraitView=false;focus.x=((e.clientX-r.left)/r.width-.5)*d;focus.z=((e.clientY-r.top)/r.height-.5)*d;redraw=true};
 makePins();showOrders();if(!busy&&!pending)save()
}
function showOrders(){
 const p=me(),box=get('orders');if(!box)return;
 const selected=actionTarget!=null&&!busy;
 box.replaceChildren();
 if(!selected&&!busy&&p.mp>0&&G.goal!=null){
  const n=G.goal,title=G.guards[n]?'山野守军':p.pickup&&G.drops[n]!=null?loot[G.drops[n]]:G.drops[n]!=null&&!heroAt(n)?'古道':nodeName(n);
  box.innerHTML='<div class="tipbar">'+btn(commandArt('route')+' 继续前往 '+title,'selectNode(G.goal,me().pickup===true,G.guardGoal===G.goal)','continueRoute')+'</div>'
 }
 for(let o of pins)o.div.classList.toggle('aimed',!!selected&&o.n===actionTarget&&!actionPickup);
 redraw=true
}
let mapCursor=null,mapHoverFrame=0;
function hideMapLabel(){
 mapCursor=null;
 const tip=get('mapLabel');
 if(tip){tip.hidden=true;viewport.style.cursor=''}
}
function rewardLabel(n){
 const k=G.drops[n];
 if(k===0)return bag(me(),12)?'3000 铜钱 · 乾坤袋 +1000':'固定获得 3000 铜钱';
 if(k!==9)return k>=12?relics[k-12]:['','粮草 +8','木材 +3','石料 +2','玄铁 +1','灵石 +1','一阶援军 ×3','今日步数 +2',me().xp>=levelXP.at(-1)?'已满级 · 3000 铜钱':'经验值 +500','','玄铁或灵石','出售或孵化'][k];
 const {gold,xp}=chestAt(n);
 return me().xp>=levelXP.at(-1)?'已满级 · '+gold+' 铜钱':gold+' 铜钱 或 '+xp+' 经验值'
}
function hoverLandmark(){
 mapHoverFrame=0;
 if(!mapCursor||!mapMode||townView||BT||modal||busy||drag||entrance)return;
 const tip=get('mapLabel');if(!tip)return;
 const {x,y}=mapCursor;
 const ray=pointerRay(x,y);
 const targets=worldView.userData.landmarks.concat(Object.values(lootModels).filter(m=>m.visible),heroModels.filter(m=>m.visible));
 const hit=ray.intersectObjects(targets,true).find(h=>h.object.isMesh);
 tip.hidden=true;viewport.style.cursor='';
 if(!hit)return;
 let o=hit.object;while(o.userData.node==null)o=o.parent;
 const n=o.userData.node,c=cityAt(n),work=G.works[n],gate=hit.object.userData.gate;
 const drop=lootModels[n]===o,guard=lootModels['g'+n]===o,rider=heroModels.includes(o)?heroAt(n):null;
 if(!rider&&!guard&&!drop&&!c&&!work)return;
 const head=rider?badge(rider.id)+heroName(rider):guard?'山野守军':drop?loot[G.drops[n]]:c?badge(c.id)+cityName(c):(work.owner<0?'':badge(work.owner))+workNames[work.kind];
 const action=(n===actionTarget&&forecast(n))||(rider?heroLevel(rider.xp)+' 级 · 兵力 '+total(rider.army):guard?total(G.guards[n].army)+' 人':drop?rewardLabel(n):c?(gate?(me().n===n?'城门 · 已抵达':'城门 · 前往'):c.id===G.you?'进入城内':'驻军 '+total(c.army)+' · 弓手 '+wallGuard(c)):workInfo(work,n));
 const p=project(o.position.x,o.position.y+(rider?1.5:guard?1:drop?(G.drops[n]===0?.45:.74):o.userData.top)+.14,o.position.z);
 tip.innerHTML='<span class="title">'+head+(action?' <small>'+action+'</small>':'')+'</span>';
 tip.hidden=false;
 const w=tip.offsetWidth/2+5;
 const top=p[1]<91?y-19:Math.min(y-14,p[1]);
 tip.style.transform='translate('+Math.round(clamp(p[0],w,innerWidth-w))+'px,'+Math.round(top)+'px) translate(-50%,-100%)';
 viewport.style.cursor='pointer'
}
function makePins(){
 hideMapLabel();tags.innerHTML='<div class="pin" id="mapLabel" hidden></div>';pins=[];
 function pin(t,n,y,cls,title,click=null){
  let div=document.createElement('button');div.className='pin '+cls;div.innerHTML=t+'<span class="hint">'+title+'</span>';div.onclick=()=>{if(!busy)click?click():selectNode(n,false)};div.setAttribute('aria-label',title);tags.appendChild(div);
  pins.push({div,n,y,cls})
 }
 for(let n in G.guards)pin('<span class="threat">战</span>',+n,1.19,'guard','山野守军 · '+total(G.guards[n].army)+' 人',()=>selectNode(+n,false,true));
 redraw=true
}
function placePins(){
 hoverLandmark();
 let tip=hud.querySelector('.tipbar');if(tip)tip.hidden=span>60||portraitView;
 const label=get('inspect');if(label)label.title=portraitView?'返回战略视角 (F)':'随行视角 (F)';
 for(let o of pins){
  const v=lootModels['g'+o.n].position,p=project(v.x,v.y+o.y,v.z),d=o.div;
  d.hidden=!!entrance||portraitView||pitch<.235||span<6||span>44||p[1]<50||Math.hypot(v.x-focus.x,v.z-focus.z)>span*(pitch<.52?.34:1);
  if(!d.hidden)d.style.transform='translate('+Math.round(p[0])+'px,'+Math.round(p[1])+'px) translate(-50%,-50%)'
 }
 let m=get('mini');if(!m)return;let c=m.getContext('2d'),l=180/(land.R+5);
 c.setTransform(l,0,0,l,180,180);c.fillStyle='#26453d';c.fillRect(-180/l,-180/l,360/l,360/l);
 paintRiver(c,land);
 c.strokeStyle='#baa16e';c.lineWidth=1.35/l;for(let a of land.links){c.beginPath();for(let n of a){let p=mapSites[n];c.lineTo(p.x,p.z)}c.stroke()}
 for(const a of G.cities){
  const p=land.pts[a.n],w=12/l;
  c.fillStyle=colors[a.id];c.strokeStyle=a.id===G.you?'#ffe294':'#151510';c.lineWidth=2/l;
  c.fillRect(p.x-w/2,p.z-w/2,w,w);c.strokeRect(p.x-w/2,p.z-w/2,w,w)
 }
 for(const [n,w] of Object.entries(G.works)){
  const p=mapSites[n],r=4.6/l;
  c.beginPath();c.moveTo(p.x,p.z-r);c.lineTo(p.x+r,p.z);c.lineTo(p.x,p.z+r);c.lineTo(p.x-r,p.z);c.closePath();
  c.fillStyle=w.owner<0?'#dac8a4':colors[w.owner];c.fill();
  c.strokeStyle=w.owner===G.you?'#fff4a1':'#29261b';c.lineWidth=1.15/l;c.stroke()
 }
 for(const a of fieldHeroes()){
  const p=mapSites[a.n];c.beginPath();c.arc(p.x,p.z,5/l,0,tau);c.fillStyle=colors[a.id];c.fill();
  c.strokeStyle=a===me()?'#fff':a.id===G.you?'#ffe892':'#172018';c.lineWidth=2/l;c.stroke()
 }
 c.strokeStyle='#ffe8b6';c.lineWidth=1.8/l;c.beginPath();for(let [x,z] of [[0,0],[1,0],[1,1],[0,1]]){let p=unproject(innerWidth*x,innerHeight*z);c.lineTo(p.x,p.z)}c.closePath();c.stroke()
}
function tiltCamera(a){pitch=clamp(pitch+a,-.085,PI/2-.018);redraw=true}
function zoom(k){
 entrance=null;
 span=clamp(span*k,Math.min(2.12,innerWidth/innerHeight)*(portraitView?.236:.97),Math.max(260,(land.R*2+11)*2.75));
 if(portraitView&&span>12){portraitView=false;pitch=Math.max(.43,pitch)}
 redraw=true
}
function overview(){entrance=null;portraitView=false;focus={x:0,z:2.9};span=(land.R*2+11)*Math.max(1,Math.min(2.12,innerWidth/innerHeight))*1.29;yaw=0;pitch=1.535;redraw=true}
function resetView(){yaw=0;homeCamera(true)}
function workInfo(w,n){
 return (G.guards[n]?'守军驻守':w.owner<0?'无主':w.owner===G.you?'我方':factions[w.owner][0])+' · 每日 '+goods[w.kind]+' +'+workYield[w.kind]
}
function nodeName(n){
 let c=cityAt(n),p=heroAt(n);return c?cityName(c):p?heroName(p):G.works[n]?workNames[G.works[n].kind]:G.drops[n]!=null?loot[G.drops[n]]:G.guards[n]?'山野守军':land.pts[n]?.grass?'草地':'古道'
}
function forecast(n){
 const threat=routeThreat(me(),routeSel);
 if(threat){
  const {foe:e,step}=threat;
  const who=e.q>=0?heroName(commander(e,1)):e.guard?'山野守军':'驻城守军';
  const opponent=n===e.n&&e.guard?'无英雄':(n===e.n?'':'第 '+step+' 步遇到 ')+who;
  return opponent+' · '+(total(e.army)+(e.archers||0))+' 人　'+(sumPower(e.army)+(e.archers||0)*27>sumPower(me().army)?'劲敌':'可战')+(n===e.n&&actionPickup?' · 胜后拾取':'')
 }
 return ''
}
function clearOrder(){
 routeSel=[];actionTarget=null;actionPickup=false
}
function selectNode(n,pickup=G.drops[n]!=null,attackGuard=false){
 if(busy||BT||modal)return;
 if(n!==null&&me().n<0)return toast('暂无在场英雄，请到酒馆招募。');
 aimedCity=null;if(n===null){
  clearOrder();G.goal=G.guardGoal=null;me().pickup=false;save()
 }else if(G.guards[n]&&!attackGuard){
  clearOrder();toast('此处有山野守军。请先点守军或「战」标记迎战。')
 }else{
  pickup=!G.guards[n]&&!!pickup&&G.drops[n]!=null;
  if(actionTarget===n&&actionPickup===pickup)return travel();
  clearOrder();let path=route(me(),n);
  if(me().n===n&&G.works[n]){G.goal=n;arrived(me(),n);stopPlayer();return}
  if(path.length||pickup&&me().n===n){actionTarget=n;actionPickup=pickup;routeSel=path}
  else if(me().n!==n)toast('没有可通行的路线。可另选目标，或先击败挡路的守军。')
 }
 showPath(routeSel,actionTarget,actionPickup);showOrders()
}
function travel(){
 let p=me();if(busy||BT||modal||actionTarget==null)return;
 if(routeSel.length&&!p.mp)return toast('今日步数已用完');
 if(!routeSel.length&&!(actionPickup&&p.n===actionTarget))return;
 G.goal=actionTarget;G.guardGoal=G.guards[G.goal]?G.goal:null;p.pickup=actionPickup;busy=true;clearOrder();refresh();
 if(p.n===G.goal&&arrived(p,p.n))return;
 run()
}
function endDay(){
 if(busy||BT||modal)return;
 busy=true;clearOrder();G.aiSlot=0;G.turn=1;refresh();setTimeout(run,65)
}
function run(){
 if(G.finished)return finish();
 if(needsSpecialty(me()))return offerSpecialty(run);
 let marchPlan,trail=[],marcher=null;
 while(G.turn<G.order.length){
  let p=active();
  if(p===me()&&(!p.mp||G.goal===null||G.goal===p.n)){stopPlayer();return}
  if(p.out||p.n<0||p.mp<1){nextAI();continue}
  if(p!==me()&&(!p.moved||p.target===p.n||p.target==null))aiPlan(p);
  const target=p===me()?G.goal:p.target;
  const steps=marchPlan?.hero===p&&marchPlan.to===target&&marchPlan.from===p.n?marchPlan.rest:route(p,target);
  if(!steps.length){if(p===me()){stopPlayer();return}nextAI();continue}
  let n=steps[0],e=enemy(p,n);
  if(e&&playerEncounter(e)){
    if(e.guard&&G.guardGoal!==n){
     G.goal=G.guardGoal=null;p.pickup=false;stopPlayer();toast('前方有山野守军，请主动选择守军迎战。');return
    }
    pending=e;
    if(e.q===G.you)chooseHero(commander(e,1));
    if(p===me())presentEncounter();
    else showApproach(p,n,trail);
    return
  }
  if(p===me()){
   const nodes=[];
   for(let k of steps.slice(0,p.mp)){
    if(enemy(p,k))break;
    nodes.push(k);
    if(cityAt(k))break
   }
   p.moved=true;
   startMarch(p,nodes,()=>{
    for(let k of nodes){p.mp--;capture(p,k);if(G.finished)return finish();if(arrived(p,k))return}
    run()
   });
   return
  }
  // Reuse the rest of the route until a fight or change of goal.
  if(marcher!==p||trail.at(-1)!==p.n){marcher=p;trail=[p.n]}
  trail.push(n);if(trail.length>6)trail.shift();
  marchPlan=e?null:{hero:p,from:n,to:target,rest:steps.slice(1)};
  p.moved=true;p.mp--;
  if(e){resolve(e,simulate(combat(e)));if(G.finished)return finish();if(p.n<0)continue}
  else capture(p,n);
  arrived(p,n);
  if(G.finished)return finish()
 }
 G.sunset=true;checkLife();G.sunset=false;if(G.finished)return finish();dawn();busy=false;refresh();ring(523,.9)
}
function stopPlayer(){
 let p=me();busy=false;if(p.n===G.goal||p.n<0){G.goal=G.guardGoal=null;p.pickup=false}refresh()
}
function arrived(p,n){
 if(p===me()&&G.goal===n&&cityAt(n)?.id===G.you){
  stopPlayer();openTown(cityAt(n),-1,false);return true
 }
 if(occupyWork(p,n)&&p===me()){
  const w=G.works[n];toast('占领'+workNames[w.kind]+' · 每日 '+goods[w.kind]+' +'+workYield[w.kind]);ring(710)
 }
 let k=claimDrop(p);if(k==null)return false;
 if(p===me()){
  if(k===9&&p.xp<levelXP.at(-1)){treasureChest(p,n);return true}
  let opts=({10:['2 玄铁','2 灵石'],11:['售得 5000 铜钱','两日后获得 4 名二阶兵']})[k];
  if(k>=12&&p.items.length===2&&!p.items.includes(k))opts=['替换'+loot[p.items[0]],'替换'+loot[p.items[1]],'出售'];
  if(opts){choice={n,k};panel(loot[k],(k>=12?relics[k-12]:'此处可取一物。')+controls(opts.map((t,i)=>btn(t,'pick('+i+')')).join('')),'narrow',false);return true}
  toast(take(p,k));ring(770);syncWorld();makePins()
 }else take(p,k)
 return false
}
function pick(i){let p=me();toast(take(p,choice.k,i));choice=null;shut();syncWorld();makePins();run()}
function finish(){
 busy=false;save();shut();syncWorld();makePins();let win=!me().out;
 panel(win?'一统九州':'兵败山河',`<div class="center">${face(G.you,94)}<h2 style="margin:20px">${kind(me())} · ${names[G.you]}</h2><p>${maps[G.map][0]}　第 ${G.day} 日</p><p>${win?'其余五派皆已覆灭，九州归于一统。':G.log.find(x=>x[1].startsWith(kind(me())))?.[1]||'本派已出局。'}</p></div>`+controls(btn('返回卷首','home()')+btn('再战此图','restart()','primary')),'narrow',false)
}
function restart(){setup={map:G.map,f:G.you,hard:G.hard};home();chooseSide()}

// Replay only the incoming hero's last few real steps. The simulation has
// already spent these steps, and the contested tile stays with the defender.
function showApproach(p,n,trail){
 const e=pending;
 e.view={focus:{...focus},yaw,span,pitch,portraitView};
 entrance=null;portraitView=false;
 syncWorld();makePins();
 const m=heroModels[modelIndex(p)];
 const target=anchor({n}),at=anchor(p);
 focus={x:(target.x+at.x)*.5,z:(target.z+at.z)*.5};
 yaw=-.38;pitch=.56;span=12;redraw=true;
 m.rotation.y=Math.atan2(target.x-at.x,target.z-at.z);
 const arrival=()=>setTimeout(()=>{if(pending===e)presentEncounter()},520);
 if(trail.at(-1)!==p.n)trail=[p.n];
 // Only animate the last contiguous stretch of the approaching army.
 for(let j=trail.length-1;j>0;j--)if(dist(mapSites[trail[j]],mapSites[trail[j-1]])>2.5){trail=trail.slice(j);break}
 toast(heroName(p)+(trail.length>1?' 正在接近':' 已在附近，即将进攻'));
 if(trail.length===1){arrival();return}
 m.position.copy(anchor({n:trail[0]}));
 startMarch(p,trail.slice(1),arrival)
}
function forcePortrait(host,f,army,size){
 if(host>=0)return portrait(commander(pending,host===pending.p?0:1),size);
 const k=army.findIndex(n=>n>0);
 return k<0&&pending.archers?'<span class="guardPortrait" style="--diameter:'+size+'px">'+modelTag(2,3)+'</span>':k<0?badge(f):`<span class="guardPortrait" style="--diameter:${size}px">${modelTag(f,k)}</span>`
}
function presentEncounter(){
 get('toast').classList.remove('show');
 syncWorld();makePins();
 const e=pending,attack=e.p===G.you;
 const left=attack?e.p:e.q,right=attack?e.q:e.p;
 const id=attack?e.f:e.p,hero=attack?me().army:e.army,foes=attack?e.army:active().army;
 const summary=(host,f,army,side)=>{
  const title=host<0?(e.guard?'山野守军':'驻城守军'):heroName(commander(e,host===e.p?0:1))+' · '+heroLevel(commander(e,host===e.p?0:1).xp)+' 级';
  const label=host<0?'无英雄':factions[f][0];
  return `<div>${forcePortrait(host,f,army,88)}<h3>${title}</h3><small>${side} · ${label} · ${total(army)+(host===e.q?e.archers||0:0)} 人</small></div>`
 };
 const defence=(f,army)=>[total(army)?mix(f,army):'',e.archers?'城防弓手 ×'+e.archers:''].filter(Boolean).join('　');
 const title=e.guard?'迎战山野守军':attack?'出击 · '+nodeName(e.n):heroName(commander(e,0))+'来袭 · '+nodeName(e.n);
 panel(title,`<div class="vs">${summary(left,G.you,hero,'我方')}<b>战</b>${summary(right,id,foes,'敌方')}</div>`+
  info((e.wall?walls[e.wall]+' · '+cityName(cityAt(e.n))+'<br>':'')+'我方　'+(attack?mix(G.you,hero):defence(G.you,hero))+'<br>敌方　'+(attack?defence(id,foes):mix(id,foes)))+
  controls((attack?btn('取消行军','cancelMarch()'):'')+btn('自动结算','quick()')+btn('手动布阵','beginFight()','primary')),'',false)
}
function cancelMarch(){pending=null;G.goal=G.guardGoal=null;me().pickup=false;shut();stopPlayer()}
function quick(){
 let b=combat(pending),r=simulate(b);showResult(r,true)
}
function showResult(r,quickMode=false){
 if(BT)clearBattleHover();
 document.body.classList.remove('panorama');
 let e=pending,attack=e.p===G.you,win=attack===r.win,army=attack?active().army:e.army,live=attack?r.a:r.b;
 const reward=win&&(attack||e.q===G.you)?battleXP(e,r):0;
 const wallLeft=attack?0:r.archers||0,wallLost=attack?0:(e.archers||0)-wallLeft;
 const losses=army.map((n,i)=>n-live[i]);
 const casualties=[total(losses)?mix(G.you,losses):'',wallLost?'城防弓手 ×'+wallLost:''].filter(Boolean).join('　')||'全员平安';
 panel(win?'战斗得胜':'战斗失利',`<div class="content"><p>${win?'胜局已定。':'我军未能守住战局。'}　我方战后尚存 ${total(live)+wallLeft} 人</p><small>战中损失　${casualties}</small>
  ${reward?'<h4>经验值 +'+xpReward(me(),reward).gain+'</h4>'+xpMeter(me(),reward):''}
  ${e.practice?'<p>试阵结束，地图存档保持不变。</p>':!win&&!held(me())&&ownHeroes(me()).length===1?'<p class="red">无城可退，战败将使本派覆灭。</p>':!win&&(attack||e.q===G.you)?'<p>英雄战败后，等级、专长和法宝将重置。可到酒馆重新招募。</p>':'<p>胜方救治伤员。'+(e.wall?'城防弓手留守城池。':'')+'</p>'}</div>`+controls((quickMode?btn('改为手动','beginFight()'):'')+btn('确认战果','acceptResult()','primary')),'narrow',false);pending.result=r
}
function acceptResult(){
 if(pending.practice)return leavePractice();
 document.body.classList.remove('panorama');heldKeys.clear();
 let e=pending,p=active();shut();pending=null;BT=null;fx=[];motion=[];autoPlay=false;
 if(e.view)({focus,yaw,span,pitch,portraitView}=e.view);
 gameAudio.stop();stage=worldView;mapMode=true;clean(fightView);fightView=null;p.moved=true;p.mp--;
 resolve(e,e.result);readyHero();if(G.finished)return finish();
 function resumeMarch(){if(e.p===G.you&&!e.result.win)return stopPlayer();refresh();if(p.n>=0&&arrived(p,p.n))return;run()}
 if(p===me()&&e.result.win){
  hud.innerHTML=tags.innerHTML='';markers=[];pins=[];updateCamera();
  startMarch(p,[p.n],resumeMarch)
 }else resumeMarch()
}
const spacing=1.55,fieldX=cols*spacing/2,fieldZ=rows*spacing/2,groundY=.119;
const bx=x=>(x+.5)*spacing-fieldX,bz=z=>(z+.5)*spacing-fieldZ,bPoint=a=>vec(bx(a.x),groundY,bz(a.z));
let chars=[],tiles=[],Bphase='',swap=null,markers=[];
// A temporary encounter reachable from the title. Never enter world resolution or saving.
function practice(id=2){
 if(screenEl.hidden||BT)return;
 if(!renderer)init3();
 const foe=id===4?3:4;
 startState(0,id,false);
 const fieldArmy=f=>{
  if(f===id&&(id===0||id===3||id===5))return [21,15,10,7,5,4,2];
  if(f===4)return id===4?[17,14,10,7,5,4,2]:[17,14,0,0,5,4,2];
  if(f===1)return [18,14,9,7,5,4,2];
  if(f===2)return [22,16,11,7,5,4,2];
  return [0,14,9,0,5,4,2]
 };
 me().army=fieldArmy(id);
 pending={p:id,f:foe,q:foe,n:22,army:fieldArmy(foe),practice:true};
 busy=true;screenEl.hidden=true;beginFight()
}
function leavePractice(){
 if(!pending?.practice)return;
 clearBattleHover();
 gameAudio.stop();pending=BT=G=null;busy=autoPlay=combatLock=false;mapMode=true;
 heldKeys.clear();fx=[];markers=[];chars=[];tiles=[];shut();
 stage=worldView;clean(fightView);fightView=null;
 if(['#beasts','#battle','#spells'].includes(location.hash))history.replaceState(null,'',location.href.split('#')[0]);
 home()
}
function beginFight(){
 document.body.classList.remove('panorama');heldKeys.clear();
 get("toast").classList.remove("show");
 shut();BT=combat(pending);mapMode=false;autoPlay=false;spellMode=false;spellUnit=swap=null;Bphase='deploy';combatLock=false;
 stage=fightView=sceneBase(true);rand=seed(79+G.map);chars=[];tiles=[];fx=[];
 arenaDecor();foregroundLimit.value=0;
 for(let i=0;i<cols*rows;i++)tiles.push(markTile(cell(i)));
 for(let a of BT.us)chars.push(makeSquad(a));
 frameArmy();fightUI()
}
const battleOrders={
 KeyW:['等待','移至本轮队尾，每队每轮限一次'],
 KeyD:['防御','受到的攻击伤害降低 40%，持续到下次行动'],
 KeyS:['跳过','放弃本次行动，不获得防御减伤']
};
function orderButtons(B){
 const locked=B.u.s!==B.player||autoPlay;
 return Object.entries(battleOrders).map(([code,[name,tip]])=>{
  const key=code.slice(-1),unavailable=code==='KeyW'&&!canWait(B);
  if(unavailable&&!locked)tip=B.u.waitedRound===B.round?'本轮已等待':'已是本轮最后一队';
  return `<button class="btn orderKey" aria-label="${name}" aria-keyshortcuts="${key}" title="${name}（${key}） · ${tip}" onclick="battleOrder('${code}')" ${locked||unavailable?'disabled':''}>${commandArt(({KeyW:'wait',KeyD:'defend',KeyS:'skip'})[code])}<span>${name}</span><kbd>${key}</kbd></button>`
 }).join('')
}
function battleOrder(code){
 if(!BT||Bphase!=='fight'||BT.done||BT.u.s!==BT.player||combatLock||autoPlay||modal||fx.length)return;
 if(code==='KeyW'){
  if(!waitTurn(BT))return;
  spellMode=false;spellUnit=null;queueTurn()
 }else if(code==='KeyD')perform(null,null);
 else if(code==='KeyS')perform({x:BT.u.x,z:BT.u.z,n:0},null)
}
function fightUI(){
 if(!BT)return;
 clearBattleHover();
 const B=BT,a=B.u,player=B.player,same=a.s===player,deploy=Bphase==='deploy',range=moves(B,a);
 const ready=new Set(range.map(v=>cellID(v.x,v.z))),meleeTargets=new Set();
 for(let i=0;i<tiles.length;i++){
  const m=tiles[i],t=cell(i),o=atCell(B,t);
  let color=null;
  if(deploy?inCamp(player,t):same&&ready.has(i))color='#39caba';
  if(!deploy&&same&&o){
   const spot=attackSpot(B,a,o,range);
   if(spot){
    color='#fc5031';
    if(!spellMode&&inMelee(spot,o))meleeTargets.add(o)
   }
  }
  if(o&&(deploy?swap===o:a===o))color='#ffd060';
  m.visible=!!color;
  if(color){m.material.color.set(color);m.material.opacity=color==='#39caba'?.29:.51}
 }
 tags.innerHTML='';markers=[];
 for(let u of B.us){
  let m=chars[u.id];m.visible=u.life>0;m.position.copy(bPoint(u));if(!m.visible)continue;
  const current=deploy?u===swap:u===a;
  m.userData.halo.visible=current;
  const o=document.createElement('button');o.className='pin stack '+(u.s!==player?'foe ':'')+(current?'turn':'');
  if(meleeTargets.has(u))o.classList.add('meleeTarget');
  o.innerHTML=`<span>${nameOf(u)} </span>${count(u)}<i style="width:${u.life/u.max*100}%"></i>`;
  o.dataset.stack=u.id;o.title=nameOf(u)+' × '+count(u)+'　'+units(u.f,u.k)[2];o.onmouseenter=()=>inspectStack(u.id,o);o.onmouseleave=resetInspection;
  o.onclick=()=>combatClick(u);tags.appendChild(o);markers.push({o,m,u})
 }
 if(meleeTargets.size)tags.insertAdjacentHTML('beforeend','<svg id="attackGuide" width="100%" height="100%" stroke="#392010" stroke-width="1.6" stroke-linejoin="round"></svg>');
 const turn=deploy?'布阵阶段':autoPlay?'自动':same?'我方行动':'敌军行动';
 const hint=deploy?(swap?nameOf(swap)+' 已选中，点青色格移动或交换。':'点选己方部队调整站位'):spellMode?(spellUnit?'选择目标格或交换的友军。':G.you===3?'选择一支敌军。':'选择施法目标。'):same?(a.skip?'受迷魂香影响，本次行动无法主动攻击。':[units(a.f,a.k)[1],'移动 '+speed(B,a)+' 格',...stackStates(a)].join(' · ')):'敌军正在行动…';
 function leader(s){
  const f=s?pending.f:pending.p,host=B.ids[s],army=squad(B,s);
  const name=host<0?(pending.guard?'山野守军':'驻城守军'):heroName(commander(pending,s));
  const label=host<0?'无英雄':factions[f][0]+' · '+heroLevel(commander(pending,s).xp)+' 级';
  return `<div class="commander ${s?'east':''} ${s!==player?'foe':''}">${forcePortrait(host,f,pending.army,52)}<div><b>${name}</b><small>${label}　${army.length} 队 · ${army.reduce((n,u)=>n+count(u),0)} 人</small></div></div>`
 }
 const order=[a,...B.line.map(i=>B.us[i])].filter(u=>u.life>0);
 const queue=order.map((u,i)=>`<button data-stack="${u.id}" title="${nameOf(u)} · 右键查看详情" class="nextUnit ${u.s!==player?'foe':''} ${i===0?'first':''}" onmouseenter="inspectStack(${u.id},this)" onmouseleave="resetInspection()" onclick="combatClick(BT.us[${u.id}])" aria-label="${nameOf(u)} ${count(u)}">${modelTag(u.f,u.k)}${u.waitedRound===B.round?'<i class="waitMark" title="本轮已等待">待</i>':u.block?'<i class="waitMark">守</i>':''}<b>${count(u)}</b></button>`).join('');
 let passive=player===1&&pending.q===-1;
 hud.innerHTML=leader(0)+leader(1)+`<div class="roundHead"><b>${turn}</b><span>第 ${B.round} 轮</span></div>
 <div class="tacticsLens">${gameAudio.button()}${commandKey('follow','临阵视角 (F)','toggleBattleLens()',false,'battleLens')}${commandKey('wide','回看全阵 (空格)','frameArmy()')}${!pending.practice&&!passive&&(deploy||same&&!autoPlay)?commandKey('retreat','撤退 / 投降','withdrawal()'):''}${pending.practice?btn('退出试阵','leavePractice()','leavePractice'):''}</div>
 <div class="turnTrack" aria-label="本轮行动顺序" style="--stacks:${order.length}">${queue}</div>
 <div class="combatNote"><b id="battleSubject">${deploy?'沙场点兵':nameOf(a)+' × '+count(a)}</b><small id="battleTip">${hint}</small></div>
 <div class="commands">${deploy?btn('开战','goBattle()','primary'):(passive?'':btn(commandArt('spell')+(spellMode?'取消施法':factions[G.you][4]),'magic()','btn heroSpell',!same||autoPlay||B.cast[player],B.cast[player]?'本场已施法':factions[G.you][5]))+btn(autoPlay?'停止':'自动','toggleAuto()','primary',false,autoPlay?'恢复手动指挥':'自动指挥战斗')+orderButtons(B)}</div>`;
 for(let id of ['battleSubject','battleTip'])get(id).dataset.base=get(id).textContent;
 miniatures();redraw=true
}
function inspectStack(id,element=viewport,aim=null){
 if(!BT||combatLock||autoPlay)return;
 const u=BT.us[id],a=get('battleSubject'),b=get('battleTip');
 if(!a||!b||!u.life)return;
 a.textContent=nameOf(u)+' × '+count(u)+'　'+units(u.f,u.k)[1];
 b.textContent=['生命 '+u.life+'/'+u.max,'移动 '+speed(BT,u)+' 格',...stackStates(u)].join(' · ');
 if(u.s!==BT.player){
  const spot=aim?aim.spot:Bphase==='fight'&&BT.u.s===BT.player&&!spellMode?attackSpot(BT,BT.u,u):null;
  element.style.cursor=enemyPointer(u,spot);
  if(spot)showPrediction(u,spot);
  else if(!spellMode&&Bphase==='fight'&&BT.u.s===BT.player)b.textContent='无法攻击　·　'+b.textContent
 }
 markers.find(item=>item.u===u)?.o.classList.add('inspected');
 hud.querySelector('.nextUnit[data-stack="'+id+'"]')?.classList.add('inspected')
}
function resetInspection(){
 get('attackGuide')?.replaceChildren();
 for(let id of ['battleSubject','battleTip'])if(get(id))get(id).textContent=get(id).dataset.base;
 hud.querySelectorAll('.nextUnit.inspected').forEach(el=>el.classList.remove('inspected'));
 for(let {o} of markers)o.classList.remove('inspected')
}
function combatClick(t,pointer=null){
 if(!BT||combatLock||autoPlay)return;
 let B=BT,a=B.u,o=atCell(B,t),s=B.player;
 if(Bphase==='deploy'){
  if(!inCamp(s,t))return toast('只能在己方两列布阵');
  if(!swap){if(!o)return toast("先选择己方队伍");swap=o;fightUI();return}
  let x=t.x,z=t.z;if(o){o.x=swap.x;o.z=swap.z}swap.x=x;swap.z=z;swap=null;fightUI();return
 }
 if(a.s!==s)return;
 if(blocked(B,t))return toast("山石不可停留，飞行兵种可以越过。");
 if(spellMode){
  if((G.you===1||G.you===2)&&!spellUnit){
    if(o?.s!==s)return toast('先选择己方队伍');spellUnit=o;fightUI();return
  }
  if(!castSpell(B,s,spellUnit||o,t)){spellUnit=null;return toast('无法作用在该目标上，请重选')}
  spellMode=false;spellUnit=null;fightUI();return
 }
 if(o===a)return toast(units(a.f,a.k)[2]);
 let path=moves(B,a),spot=o?aimAttack(o,path,pointer).spot:path.find(v=>v.x===t.x&&v.z===t.z);
 if(!spot)return toast('当前无法到达，青色格可移动，红色格可攻击。');
 perform(spot,o)
}
function magic(){
 if(!BT||combatLock||BT.u.s!==BT.player||BT.cast[BT.player])return;
 if(G.you===4){castSpell(BT,BT.player,BT.u);fightUI();return}
 spellMode=!spellMode;spellUnit=null;fightUI()
}
function goBattle(){
 let us=BT.us;BT=combat(pending);BT.onCast=battleCast;BT.us.forEach((a,i)=>{a.x=us[i].x;a.z=us[i].z});Bphase='fight';queueTurn()
}
function toggleAuto(){autoPlay=!autoPlay;spellMode=false;if(!combatLock)queueTurn();else if(!fx.length)fightUI()}
function queueTurn(){
 if(BT.done){combatLock=true;return showResult(resultOf(BT))}
 combatLock=false;fightUI();
 if(autoPlay||BT.u.s!==BT.player){
   combatLock=true;const battle=BT;setTimeout(()=>{if(BT!==battle)return;if(!autoPlay&&BT.u.s===BT.player){combatLock=false;fightUI();return}perform(...autoOrder(BT))},autoPlay?80:410)
 }
}
function perform(spot,target){
 if(!BT||fx.length||BT.done)return;
 clearBattleHover();
 combatLock=true;spellMode=false;spellUnit=null;
 const B=BT,a=B.u,m=chars[a.id],before=B.us.map(v=>v.life);
 const path=[];for(let t=spot;t?.n;t=t.prev)path.unshift(bPoint(t));
 const hit=target?chars[target.id].position.clone():null,end=path.at(-1)||m.position.clone();
 const walk=path.length?walkCycle(m,[m.position.clone(),...path],false,hit):null;
 const march=!walk?0:walk.duration?walk.duration*(autoPlay?.49:1):(walk.steps+1)*(autoPlay?54:145);
 let contact;
 turnAction(B,spot,target,()=>{contact=B.us.map(u=>u.life)});
 const after=B.us.map(u=>u.life);
 stageStrike(a,target,end,hit,walk,march,before,contact||after);
 if(contact)stageStrike(target,a,hit,end,null,0,contact,after,true)
}
function animateCombat(ms){
 const f=fx[0];if(!f)return;
 const {walk,march,act,hit}=f;
 f.elapsed+=clamp(ms-(f.last??ms),0,66);f.last=ms;
 if(walk&&!f.arrived){
  walk.pose(Math.min(1,f.elapsed/march));
  if(f.elapsed<march)return;
  f.arrived=true
 }
 if(hit&&forefootZ[f.m.rig.unit])f.turn??=prepareStrikeTurn(f);
 const msAfterTurn=f.elapsed-march-(f.turn?.duration||0);
 const elapsed=hit?kunlunClock(f.m,msAfterTurn,act):msAfterTurn;
 if(elapsed<0){f.turn.pose((f.elapsed-march)/f.turn.duration);return}
 const t=clamp(elapsed/act,0,1);
 if(hit&&!f.recovered){
  strikePose(f,t);
  for(const blow of f.blows||[f]){
   const phase=f.blows?wardenTime(t,blow.index):t;
   if(phase===0||blow.done)continue;
   blow.sparks.o.visible=true;animateBlast(blow,phase);gameAudio.combat(blow,phase);
   if(f.blows){
    blow.impact=phase>=.55;
    blow.done=phase===1
   }
  }
  f.recovered=t===1
 }
 if(!f.blows&&t>=.55&&!f.impact){
  f.impact=true;if(!hit)ring(310,.23)
 }
 for(const v of f.reactions){
  if(elapsed<v.delay||v.finished)continue;
  if(v.yaw===undefined)showHit(v);
  const progress=clamp((elapsed-v.delay)/v.duration,0,1);
  damagePose(v,progress);
  if(progress===1){v.finished=true;v.m.userData.reacting=false}
 }
 if(elapsed>=f.duration){
  if(hit)for(const blow of f.blows||[f]){stage.remove(blow.sparks.o);clean(blow.sparks.o)}
  fx.shift();if(!fx.length)queueTurn()
 }
}
function unitUnder(e){
 const v=unproject(e.clientX,e.clientY,groundY);
 const tile={x:Math.floor((v.x+fieldX)/spacing),z:Math.floor((v.z+fieldZ)/spacing)};
 // A wing or spear over a red cell must not swallow one of its sectors.
 if(Bphase==='fight'&&!spellMode&&BT.u.s===BT.player&&atCell(BT,tile)?.s===1-BT.player)return tile;
 const ray=pointerRay(e.clientX,e.clientY);
 let hit=ray.intersectObjects(chars.filter(m=>m.visible),true)[0]?.object;
 if(hit){while(hit.parent&&hit.parent!==stage)hit=hit.parent;let o=BT.us[chars.indexOf(hit)];if(o)return {x:o.x,z:o.z}}
 return tile
}
let drag=null,battleHover=null,battleHoverFrame=0,hoveredStack=null,hoveredSpot=null;
function clearBattleHover(){
 battleHover=null;hoveredStack=null;hoveredSpot=null;
 viewport.style.cursor='';
 if(battleHoverFrame)cancelAnimationFrame(battleHoverFrame);
 battleHoverFrame=0;
 if(BT)resetInspection()
}
function hoverSquad(){
 battleHoverFrame=0;
 if(!battleHover||!BT||drag||combatLock||autoPlay||modal)return;
 const unit=atCell(BT,unitUnder(battleHover));
 const aim=unit&&unit.s!==BT.player&&BT.u.s===BT.player&&Bphase==='fight'&&!spellMode
  ?aimAttack(unit,moves(BT,BT.u),battleHover):null;
 const tile=aim?.spot?cellID(aim.spot.x,aim.spot.z):null;
 if(unit!==hoveredStack||tile!==hoveredSpot){
  hoveredStack=unit;hoveredSpot=tile;viewport.style.cursor='';resetInspection();
  if(unit)inspectStack(unit.id,viewport,aim)
 }else if(aim)viewport.style.cursor=enemyPointer(unit,aim.spot);
 if(aim)drawAttackGuide(aim)
}
const viewport=get('view');
window.addEventListener('pointerdown',()=>{if(entrance){entrance=null;redraw=true}},true);
viewport.onpointerdown=e=>{
 if(e.button!==0&&e.button!==2)return;
 if(BT)clearBattleHover();
 hideMapLabel();drag={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,orbit:e.button===2||e.shiftKey,id:e.pointerId};
 viewport.setPointerCapture(e.pointerId)
};
viewport.onpointerleave=()=>{hideMapLabel();if(townView)townView.cursor=null;if(BT)clearBattleHover()};
viewport.onpointermove=e=>{
 if(townView)townView.cursor=e.pointerType==='touch'?null:{x:e.clientX,y:e.clientY};
 if(BT&&!drag){
  if(!combatLock&&!autoPlay&&e.pointerType!=='touch'){
   battleHover=e;
   if(!battleHoverFrame)battleHoverFrame=requestAnimationFrame(hoverSquad)
  }
  return
 }
 if(!drag&&mapMode&&!townView&&!BT&&e.pointerType!=='touch'){
  mapCursor={x:e.clientX,y:e.clientY};
  if(!mapHoverFrame)mapHoverFrame=requestAnimationFrame(hoverLandmark);
  return
 }
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.px,dy=e.clientY-drag.py;
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;
 if(!drag.moved)return;
 if(townView)townDrag(dx,dy,drag.orbit);
 else if(BT){
  if(drag.orbit)battleOrbit(dx,dy);
  else{let v=arena.distance*.69/innerHeight;battlePan(-dx*v,-dy*v/Math.max(.42,sin(arena.pitch)))}
 }else if(drag.orbit){yaw-=dx*.006;tiltCamera(dy*.005)}
 else{
  let scale=span/Math.min(innerWidth,innerHeight*2.12);
  moveCamera(-dx*scale,-dy*scale/Math.max(.57,sin(pitch)))
 }
 drag.px=e.clientX;drag.py=e.clientY;updateCamera()
};
viewport.onpointercancel=()=>drag=null;
viewport.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let click=!drag.moved,orbit=drag.orbit;drag=null;if(!click)return;
 if(townView){if(!orbit)townPick(e);return}
 if(BT&&orbit&&e.button===2&&!document.body.classList.contains('panorama')){
  if(spellMode){spellMode=false;spellUnit=null;fightUI();return}
  const u=atCell(BT,unitUnder(e));if(u)inspectUnitCard(u.f,u.k,count(u),u);return
 }
 if(BT){if(orbit||document.body.classList.contains("panorama"))return;let {x,z}=unitUnder(e);if(inField({x,z}))combatClick({x,z},e);return}
 if(document.body.classList.contains('panorama'))return;
 if(orbit){selectNode(null);return}
 let ray=pointerRay(e.clientX,e.clientY);
 const objects=stage.children.filter(o=>o.userData.node!=null&&o.visible);
 const hits=ray.intersectObjects(objects,true);
 // An item at the horse's feet may be partly behind the saddle.
 const underfoot=lootModels[me().n];
 const hit=(underfoot?.visible&&hits.find(h=>h.object===underfoot))||hits[0];
 let soil=ray.intersectObjects([field,stream.plane])[0];
 if(hit&&(!soil||hit.distance<soil.distance)){
  let o=hit.object;while(o.userData.node==null)o=o.parent;
  let n=o.userData.node;
  const c=cityAt(n);
  if(c&&o.userData.landmark){
   if(busy)return;
   if(!hit.object.userData.gate&&c.id===G.you){openTown(c,-1,false);return}
   if(n===me().n){selectNode(null);if(c.id===G.you)openTown(c,-1,false);return}
   selectNode(n,false);return
  }
  const h=heroAt(n);if(h?.id===G.you&&o===heroModels[modelIndex(h)]){if(!busy){if(h===me())army();else focusRider(h.slot)}return}
  selectNode(n,o===lootModels[n],o===lootModels['g'+n]);return
 }
 if(!soil)return;
 selectGround(soil.point)
};
viewport.oncontextmenu=e=>e.preventDefault();
for(const host of [hud,tags])host.addEventListener('contextmenu',e=>{
 const el=e.target.closest('[data-stack],[data-rank]');
 if(!el)return;
 e.preventDefault();
 if(el.dataset.stack!=null){
  const u=BT?.us[+el.dataset.stack];if(u)inspectUnitCard(u.f,u.k,count(u),u)
 }else if(!busy||townView){
  const k=+el.dataset.rank,p=me();
  inspectUnitCard(p.id,k,townView?+el.dataset.amount:p.army[k])
 }
});
viewport.onwheel=e=>{e.preventDefault();if(townView){townView.to=null;townView.a.range=clamp(townView.a.range*(e.deltaY>0?1.1:.902),4.881,41);redraw=true;return}if(!BT)zoom(e.deltaY>0?1.1:.9);else{arena.range=clamp(arena.distance*(e.deltaY>0?1.115:.895),2.07,54);redraw=true}};
window.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(spellShow){spellShow.key(e);return}
 if(heroGallery){heroGallery.key(e);return}
 if(e.key==='Escape'){
  if(document.body.classList.contains('panorama'))document.body.classList.remove('panorama');
  else if(modal==='panel')shut();
  else if(townView){if(townView.tab>=0||townView.selected>=0)townTab(-1);else leaveTown()}
  else if(!modal&&G&&!busy&&!BT&&screenEl.hidden)selectNode(null);return
 }
 if(!screenEl.hidden||modal)return;
 if(e.code==='KeyH'&&!e.repeat){document.body.classList.toggle('panorama');return}
 if(townView){
  if(e.code==='Space'){e.preventDefault();townTab(-1)}
  if(['KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();heldKeys.add(e.code)}
  return
 }
 if(BT){
  if(e.code==='Space'){e.preventDefault();frameArmy()}
  if(e.code==='KeyF'&&!e.repeat)toggleBattleLens();
  if(!e.shiftKey&&battleOrders[e.code]){
   e.preventDefault();
   if(!e.repeat&&!e.isComposing&&!drag&&!document.body.classList.contains('panorama'))battleOrder(e.code);
   return
  }
  if(['KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();heldKeys.add(e.code)}
  return
 }
 if(busy)return;
 if(e.code==='KeyN'&&!e.repeat&&!drag)nextReadyHero();
 if(e.code==='KeyE'){
  if(!e.repeat&&!e.isComposing&&!e.shiftKey&&!drag&&!G.finished)endDay();
  return
 }
 if(e.code==='Space'){e.preventDefault();homeCamera(true)}
 if(e.key==='Enter'&&actionTarget!=null){e.preventDefault();travel()}
 if(e.code==='KeyF'&&!e.repeat)inspectHero();
 if(['ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();heldKeys.add(e.code)}
};
window.onkeyup=e=>heldKeys.delete(e.code);
window.addEventListener('blur',()=>{heldKeys.clear();drag=null});
home();
if(location.hash==='#battle')practice();
if(location.hash==='#spells')openSpellShow();
if(location.hash==='#niutou')viewRank(5,2);
if(location.hash==='#units')bestiary(0);
if(/^#unit[0-5][0-6]$/.test(location.hash))viewRank(+location.hash[5],+location.hash[6]);
if(location.hash==='#beasts')practice(4);
if(location.hash==='#city')townTour();
if(location.hash==='#heroes')openHeroGallery();
if(location.hash==='#wolf'||location.hash==='#ape')viewRank(4,location.hash==='#wolf'?0:1);
if(location.hash==='#tripo')openHeroGallery(2,'stand');
if(['#ride','#steed','#tripo-horse'].includes(location.hash))openHeroGallery(2,'ride')
