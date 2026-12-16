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
function wallet(cls='wallet'){return `<div class="${cls}">${me().res.map((n,i)=>`<span class="good" title="${goods[i]}  ·  ${['建设与招募','招兵时消耗','扩建城池','建造大殿','精锐兵种','高阶兵种'][i]}">${icon(i)}<span><small>${goods[i]}</small>${n}</span></span>`).join('')}</div>`}
function ring(hz=420,d=.25,vol=.08){
 if(!music)return;let a=audioCtx??=new AudioContext();a.resume();
 let s=a.createOscillator(),g=a.createGain();s.frequency.value=hz;s.type='sine';s.connect(g);g.connect(a.destination);
 g.gain.setValueAtTime(.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(vol,a.currentTime+.023);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);s.start();s.stop(a.currentTime+d)
}
function sound(){
 music=!music;clearInterval(notes);document.querySelectorAll('.sound').forEach(t=>t.textContent=music?'♫':'♪');
 if(music){let i=0;ring();notes=setInterval(()=>{let hz=[294,370,440,554,494,440,370,330,294,220,247,330,370,494,440,330][i++%16];ring(hz,2.4,.037);if(i%4===1)ring(hz*.5,3,.052)},780)}toast(music?'音律已开启':'音律已关闭')
}
const soundBtn=()=>btn(music?'♫':'♪','sound()','round sound',false,'开关音律');
function toast(s){clearTimeout(toastTimer);let o=get('toast');o.textContent=s;o.classList.add('show');toastTimer=setTimeout(()=>o.classList.remove('show'),2200)}
function panel(title,html,sz='',close=true){
 over.hidden=false;over.innerHTML=`<section class="panel ${sz}"><div class="heading"><h2>${title}</h2>${close?btn('×','shut()','round',false,'返回'):''}</div>${html}</section>`;modal=close?'panel':'locked';if(html.includes('data-model'))miniatures()
}
function shut(){over.hidden=true;modal='';over.innerHTML=''}
function save(){if(pending?.practice||townView?.tour)return;try{localStorage.setItem(slot,JSON.stringify(G))}catch{}}
function loadGame(){try{return JSON.parse(localStorage.getItem(slot)||'null')}catch{return null}}
function home(){
 document.body.classList.remove('panorama');
 shut();if(G&&!G.finished&&!busy&&!BT)save();screenPage='home';screenEl.hidden=false;hud.innerHTML=tags.innerHTML='';let data=loadGame();
 screenEl.innerHTML=`<div class="corner">${soundBtn()}${btn('？','help()','round')}</div>
 <div class="intro"><div class="overline">六派争锋</div><h1>九州神魔录<span class="stamp">九<br>州</span></h1>
 <p>山河万里，一局定乾坤</p><div class="menu">
 ${data&&!data.finished?btn('继续征程','launch(true)','heroBtn',false,maps[data.map][0]+'　第'+data.day+'日'):''}
 ${btn('地图模式','selectMap()','heroBtn')}
 ${btn('英雄图鉴','openHeroGallery()','sub')}
 ${btn('六派兵谱','bestiary(2)','sub')}
 ${btn('城景巡游','townTour()','sub',false,'查看六派建成后的城景，不影响存档')}</div></div>
 <div class="footnote">单人战局　·　自由视角 3D 地图</div>${Array.from({length:17},(_,i)=>`<i class="petal" style="left:${Math.random()*123}%;top:0;animation-delay:-${Math.random()*16}s;animation-duration:${11+i%6}s"></i>`).join('')}`
}
function selectMap(f='全部'){
 filt=f;panel('选择地图',`<div class="tab">${['全部',...sizeNames].map(k=>btn(k,`selectMap('${k}')`,k===f?'on':'')).join('')}</div>
 <div class="maplist">${maps.map(([n,s,t,desc],i)=>f!=='全部'&&f!==s?'':btn(`<img class="chart" src="${chart(i)}" alt=""><div class="row"><h3>${n}</h3><span>${s} · ${['20–30','35–50','50–75','75–100'][Math.floor(i/3)]} 分钟</span></div><small>${t}</small>`,`setup.map=${i};chooseSide()`,'mapcard')).join('')}</div>`,'wide')
}
function chooseSide(i=setup.f){
 setup.f=i;let f=factions[i];panel(maps[setup.map][0]+' · 选择派系',`<div class="choices">${factions.map((x,j)=>btn(face(j)+`<div><h3>${x[0]} · ${names[j]}</h3><small>${x[1]}　${x[2]}</small></div>`,`chooseSide(${j})`,'choice '+(j===i?'selected':''))).join('')}</div>
 ${info(`<h3>${f[4]}</h3><p>${f[5]}　${f[6]}</p><small>${f[8].map(u=>u[0]).join('　·　')}</small>`)}
 <div class="row" style="flex-wrap:wrap;margin-top:18px"><div class="tab">${['行旅 · 标准','弈者 · 困难'].map((k,j)=>btn(k,`setup.hard=${!!j};chooseSide()`,!!j===setup.hard?'on':'')).join('')}</div><small>一人执掌一派，对阵五路独立势力。</small></div>${controls(btn('重选地图','selectMap(filt)')+btn('出征','confirmNew()','primary'))}`,'wide')
}
function confirmNew(){let d=loadGame();if(d&&!d.finished)panel('另启新局','新战局会替换当前自动存档。'+controls(btn('返回','chooseSide()')+btn('开始新局','launch()','primary')),'narrow');else launch()}
function launch(resume=false){
 shut();screenEl.innerHTML='<div class="loading">铺开山河长卷…</div>';
 setTimeout(()=>{
 try{
 if(!renderer)init3();
 if(resume){G=loadGame();land=geography(G.map)}else startState(setup.map,setup.f,setup.hard);
 busy=false;BT=pending=actionTarget=null;motion=[];clearOrder();autoPlay=false;pausedRun=false;
 buildWorld();if(!resume)openVista();screenEl.hidden=true;screenPage='';refresh();save();ring(330,.9)
 }catch(e){console.error(e);screenEl.innerHTML='<div class="loading">浏览器未能创建 3D 场景</div>';panel('启动失败','请使用启用了硬件加速的 Chrome 或 Edge。'+e.message+controls(btn('返回','home()')),'narrow',false)}
 },70)
}
function help(){panel('行军要诀',`<div class="content"><h4>壹　先建城，再出发</h4><p>从下方「城池」建讲武堂，招募三阶前排。每派每日可造一项建筑。英雄迈出第一步后当天停止整军。</p>
 <h4>贰　沿路寻宝，攻打城池</h4><p>点一下目标看路线，再点同一目标就出发。改点别处可换目标。只拾取选作目标的物品，经过时会保留。直接点击宝物模型即可选中。骑马可穿过草地，过河请走桥。红色标记代表守军。步数用完可次日续行。左键拖动平移，滚轮缩放，右键单击取消路线。</p><h4>转动视角</h4><p>按住右键或 Shift 加左键拖动，左右环绕，上下调节俯仰。WASD 平移镜头，Q / E 转动，↑ ↓ 调节高度，空格回到英雄。按 F 切换随行视角，H 隐藏或显示界面。战场上也能旋转、平移和缩放，按 F 切到临阵视角，空格回看全阵。</p>
 <h4>叁　战场手动指挥</h4><p>战场共 12 列 10 行，双方各有两列布阵。近战移动 5 格，远程 3 格，飞行 7 格。地面队伍要绕开山石。下方头像依次显示本轮尚未行动的队伍。亮圈表示当前队伍。点青色格移动，红色敌队可攻击。远程被贴身时只能近战。每场可用一次英雄神通。十轮未分胜负由守方获胜。也可以直接自动结算。</p>
 <h4>肆　最后存续的一派胜利</h4><p>有任意城池就能延续。无城有英雄，从次日起算七天，夺城即清零。无城无英雄立即覆灭。五个对手也会互相攻城。</p></div>`)}
function bestiary(i){
 let f=factions[i];panel('六派兵谱',`<div class="tab">${factions.map((v,j)=>btn(v[0],`bestiary(${j})`,i===j?'on':'')).join('')}</div>
 ${row(`<h3>${names[i]} · ${f[4]}</h3>${f[5]}`,screenEl.hidden?face(i,57):btn('本派试阵',`practice(${i})`,'primary',false,'满编试阵，不影响地图存档'))}
 ${f[8].map(([n,t,s],k)=>row(`${modelTag(i,k)}<h4>${grades[k]}阶　${n}　<small style="display:inline">${t}　体魄 ${hp[k]}　攻击 ${atk[k]}</small></h4><small>${s}</small>`,btn('查看 3D',`viewRank(${i},${k})`,'btn'))).join('')}`)
}
function settings(){if(busy||BT)return;save();panel('行军手札',`<div class="content"><p>${maps[G.map][0]}　·　${kind(me())}　·　第 ${G.day} 日</p><small>行军与每日收兵后自动保存。当前进度已保存在本机浏览器中。</small></div>${controls(btn('行军要诀','help()')+btn('英雄图鉴','openHeroGallery(G.you)')+btn('六派兵谱','bestiary(G.you)')+btn('返回卷首','home()')+btn('继续征程','shut()','primary'))}`,'narrow')}
function army(){
 let p=me(),f=factions[p.id];panel(names[p.id]+' · 行军帐',row(`<h3>${kind(p)}　${f[4]}</h3><small>${f[5]}</small>`,face(p.id,55))+info(`阅历 ${p.xp}　·　${p.skills.map(i=>['先锋','护阵','压阵','稳军'][i]).join(' / ')||'累积 2 点阅历可选专长'}<br>法宝　${p.items.map(k=>loot[k]+' · '+relics[k-12]).join('，')||'尚未获得'}`)+p.army.map((n,k)=>n?row(`${modelTag(p.id,k)}<h4>${units(p.id,k)[0]} × ${n}　${units(p.id,k)[1]}</h4><small>${units(p.id,k)[2]}</small>`,'攻击 '+atk[k]+' · 生命 '+hp[k]):'').join('')+controls(btn('兵谱','bestiary(G.you)')+btn('招募','city(1)','primary')))
}
function report(){panel('九州战报',G.ps.map(p=>row(`<span style="color:${colors[p.id]}">${kind(p)} · ${names[p.id]}</span>　${p.id===G.you?'我方':''}`,p.out?'已覆灭':held(p)?held(p)+' 城　'+towns(p).map(c=>factions[c.origin][1]).join('、'):'无城 · 第 '+(p.lost+7)+' 日日落前须夺城')).join('')+'<div class="hr"></div>'+G.log.map(([d,t])=>`<p>第 ${d} 日　${t}</p>`).join(''))}

function refresh(){
 if(!G||BT)return;
 let p=me(),path=routeSel;
 syncWorld();showPath(path,actionTarget,actionPickup);
 hud.innerHTML=`<header class="top"><button class="brand" onclick="settings()">九州神魔录<i>战</i></button>${wallet()}${soundBtn()}${btn('？','help()','round')}${btn('☰','settings()','round',busy,'系统')}</header>
 <div class="location">${badge(p.id)} ${maps[G.map][0]} <small>第 ${G.day} 日　·　尚存 ${G.ps.filter(o=>!o.out).length} 派</small></div>
 <div class="lens"><button onclick="inspectHero()" id="inspect">随行视角　F</button>${p.n>=0&&!busy?btn('英雄特写','heroPortrait()',''):''}<span>按住右键环绕 · 滚轮缩放</span></div>
 <div class="minimap"><canvas id="mini" width="360" height="360"></canvas>${btn('−','zoom(1.18)','round',false,'拉远')}${btn('＋','zoom(.84)','round',false,'拉近')}${btn('北','resetView()','round',false,'回到英雄')}${btn('⟳','yaw+=Math.PI/6;redraw=true','round',false,'转动视角')}</div>
 ${!held(p)?`<div class="crisis">无城　·　第 ${p.lost+7} 日日落前夺城</div>`:''}
 <div class="footbar">${btn(face(p.id)+`<div><h3>${names[p.id]}<small>${kind(p)}</small></h3><small>步数 ${p.mp}　·　兵力 ${total(p.army)}　·　城池 ${held(p)}</small><div class="pips">${Array.from({length:Math.max(6,p.mp)},(_,i)=>`<i class="${i<p.mp?'lit':''}"></i>`).join('')}</div></div>`,'homeCamera()','plate party',false,'回到英雄')}
 <div class="nav plate">${['城池','部队','战报','全图','招募'].map((s,i)=>btn(glyph(i)+s,['city()','army()','report()','overview()','city(1)'][i],'',busy)).join('')}</div>
 ${btn(`${busy?'各派行动中':'结束回合'}<small>${busy?'请稍候':'第 '+G.day+' 日  ·  收兵'}</small>`,'endDay()','endday primary',busy)}
 </div><div id="orders"></div>`;
 get('mini').onclick=e=>{let r=e.target.getBoundingClientRect(),d=2*(land.R+5);portraitView=false;focus.x=((e.clientX-r.left)/r.width-.5)*d;focus.z=((e.clientY-r.top)/r.height-.5)*d;redraw=true};
 makePins();showOrders();if(!busy&&!pending)save()
}
function showOrders(){
 let p=me(),steps=routeSel.length,box=get('orders');if(!box)return;
 let selected=actionTarget!=null&&!busy&&(steps||actionPickup&&p.n===actionTarget);
 let title=(n,pickup)=>pickup&&G.drops[n]!=null?loot[G.drops[n]]:G.drops[n]!=null&&!heroAt(n)?(G.guards[n]?'山野守军':'古道'):nodeName(n);
 if(selected){
  let repeat=steps&&!p.mp?'今日步数已用完':actionPickup?'再点目标拾取':'再点目标出发';
  let when=!steps?'原地':steps+' 步'+(steps>p.mp?' · 需跨日':'');
  box.innerHTML=`<div class="tipbar go order"><div><b>${title(actionTarget,actionPickup)}</b>　${when}<small>${forecast(actionTarget)}</small></div><strong>${repeat}</strong></div>`
 }else{
  let text=busy?'行军中…':!p.mp?'今日步数已用完，结束回合以恢复步数':G.goal!=null?btn('继续前往 '+title(G.goal,p.pickup)+'　›','selectNode(G.goal,me().pickup===true)',''):'点选目标查看路线　·　再点同一目标出发';
  box.innerHTML=`<div class="tipbar">${text}</div>`
 }
 for(let o of pins)o.div.classList.toggle('aimed',!!selected&&o.n===actionTarget&&!actionPickup);
 redraw=true
}
function makePins(){
 tags.innerHTML='';pins=[];
 function pin(t,n,y,cls,title,p=null,click=null){
  let div=document.createElement('button');div.className='pin '+cls;div.innerHTML=t+'<span class="hint">'+title+'</span>';div.onclick=()=>{if(!busy)click?click():selectNode(n,false)};div.setAttribute('aria-label',title);tags.appendChild(div);
  pins.push({div,n,y,p,cls})
 }
 for(let c of G.cities)pin(`<span class="title">${badge(c.id)} ${factions[c.origin][1]}</span>`,c.n,4.58,'city',kind(G.ps[c.id])+' · 驻军 '+total(c.army),null,c.id===G.you&&me().n===c.n?()=>city():null);
 for(let p of G.ps)if(p.n>=0)pin(face(p.id),p.n,1.58,p===me()?'self':'enemy',names[p.id]+' · '+total(p.army)+' 人',p,p===me()?()=>army():null);
 for(let n in G.shrines){let s=G.shrines[n];pin(`<span class="title">${s.owner<0?'灵山':badge(s.owner)+(s.type===1?'山驿':'灵脉')}</span>`,+n,3.09,'mountain',nodeName(+n))}
 for(let n in G.guards)if(!G.shrines[n])pin('<span class="threat">战</span>',+n,1.19,'guard',nodeName(+n));
 redraw=true
}
function placePins(){
 let taken=[];
 let tip=hud.querySelector('.tipbar:not(.go)');if(tip)tip.hidden=span>60||portraitView;
 let label=get("inspect"),lensText=portraitView?"返回战略　F":"随行视角　F";if(label&&label.textContent!==lensText)label.textContent=lensText;
 for(let o of pins){
  let v=o.p?heroModels[o.p.id].position:o.cls==='city'?land.pts[o.n]:o.cls==='guard'?lootModels['g'+o.n].position:mapSites[o.n],p=project(v.x,(o.p?v.y:height(v.x,v.z))+o.y,v.z),d=o.div;
  if(o.p)p[1]-=Math.min(44,22+26*sin(pitch));
  let w=(o.cls==='city'?68:o.cls==='mountain'?38:o.p?20:11);
  let distance=Math.hypot(v.x-focus.x,v.z-focus.z);
  let hide=!!entrance||portraitView||pitch<.235||span<6||distance>span*(pitch<.55?.52:1.02)||(pitch<.52&&distance>span*.34&&o.cls!=='city'&&o.cls!=='self')||(span>44&&(o.cls==='guard'))||p[0]<-50||p[0]>innerWidth+50||p[1]<50||p[1]>innerHeight+30||(!o.p&&o.n!==me().n&&taken.some(t=>Math.abs(t[0]-p[0])<t[2]+w&&Math.abs(t[1]-p[1])<28));
  d.hidden=hide;
  if(!hide){d.style.transform=`translate(${Math.round(p[0])}px,${Math.round(p[1])}px) translate(-50%,-50%)`;taken.push([...p,w])}
 }
 let m=get('mini');if(!m)return;let c=m.getContext('2d'),l=180/(land.R+5);
 c.setTransform(l,0,0,l,180,180);c.fillStyle='#203b34';c.fillRect(-35,-35,70,70);
 c.strokeStyle='#367c80';c.lineWidth=2.7;c.beginPath();for(let z=-35;z<36;z++)c.lineTo(river(z),z);c.stroke();
 c.strokeStyle='#a1885c';c.lineWidth=.34;for(let a of land.links){c.beginPath();for(let n of a){let p=mapSites[n];c.lineTo(p.x,p.z)}c.stroke()}
 for(let a of G.cities){let p=land.pts[a.n];c.fillStyle=colors[a.id];c.fillRect(p.x-1.51,p.z-1.51,3.02,3.02)}
 for(let a of G.ps)if(a.n>=0){let p=mapSites[a.n];c.beginPath();c.arc(p.x,p.z,1,0,tau);c.fillStyle=colors[a.id];c.fill();if(a===me()){c.strokeStyle='white';c.lineWidth=.5;c.stroke()}}
 c.strokeStyle='#ffe8b6';c.lineWidth=.24;c.beginPath();for(let [x,z] of [[0,0],[1,0],[1,1],[0,1]]){let p=unproject(innerWidth*x,innerHeight*z);c.lineTo(p.x,p.z)}c.closePath();c.stroke()
}
function tiltCamera(a){pitch=clamp(pitch+a,-.085,PI/2-.018);redraw=true}
function zoom(k){
 entrance=null;
 span=clamp(span*k,Math.min(2.12,innerWidth/innerHeight)*(portraitView?.236:.97),158);
 if(portraitView&&span>12){portraitView=false;pitch=Math.max(.43,pitch)}
 redraw=true
}
function overview(){entrance=null;portraitView=false;focus={x:0,z:2.9};span=(land.R*2+11)*Math.max(1,Math.min(2.12,innerWidth/innerHeight))*1.29;yaw=0;pitch=1.535;redraw=true}
function resetView(){yaw=0;homeCamera(true)}
function nodeName(n){
 let c=cityAt(n),p=heroAt(n);return c?factions[c.origin][1]:p?names[p.id]:G.shrines[n]?'灵山':G.drops[n]!=null?loot[G.drops[n]]:G.guards[n]?'山野守军':land.pts[n]?.grass?'草地':'古道'
}
function forecast(n){
 let e=enemy(me(),n);
 if(e)return '敌军 '+total(e.army)+' 人　'+(sumPower(e.army)>sumPower(me().army)?'劲敌':'可战')+(actionPickup?' · 胜后拾取':'');
 if(actionPickup)return '到达后拾取';
 if(cityAt(n))return cityAt(n).id===G.you?'我方城池':'空城可取';
 return '右键取消 · 途经物品保留'
}
function clearOrder(){
 routeSel=[];actionTarget=null;actionPickup=false
}
function selectNode(n,pickup=G.drops[n]!=null){
 if(busy||BT||modal)return;
 if(n===null){
  clearOrder();G.goal=null;me().pickup=false;save()
 }else{
  pickup=!!pickup&&G.drops[n]!=null;
  if(actionTarget===n&&actionPickup===pickup)return travel();
  clearOrder();let path=route(me(),n);
  if(path.length||pickup&&me().n===n){actionTarget=n;actionPickup=pickup;routeSel=path}
 }
 showPath(routeSel,actionTarget,actionPickup);showOrders()
}
function travel(){
 let p=me();if(busy||BT||modal||actionTarget==null)return;
 if(routeSel.length&&!p.mp)return toast('今日步数已用完');
 if(!routeSel.length&&!(actionPickup&&p.n===actionTarget))return;
 G.goal=actionTarget;p.pickup=actionPickup;busy=true;clearOrder();refresh();
 if(p.n===G.goal&&arrived(p,p.n))return;
 run()
}
function endDay(){
 if(busy||BT||modal)return;
 busy=true;clearOrder();G.turn=1;refresh();setTimeout(run,65)
}
function run(){
 if(G.finished)return finish();
 while(G.turn<G.order.length){
  let p=active();
  if(p===me()&&(!p.mp||G.goal===null||G.goal===p.n)){stopPlayer();return}
  if(p.out||p.n<0||p.mp<1){G.turn++;continue}
  if(p!==me()&&(!p.moved||p.target===p.n||p.target==null))aiPlan(p);
  let target=p===me()?G.goal:p.target,steps=route(p,target);
  if(!steps.length){if(p===me()){stopPlayer();return}G.turn++;continue}
  let n=steps[0],e=enemy(p,n);
  if(e&&(e.f===G.you||p===me())){
    pending=e;presentEncounter();return
  }
  if(p===me()){
   const nodes=[];
   for(let k of steps.slice(0,p.mp)){
    if(enemy(p,k))break;
    nodes.push(k);
    if(G.shrines[k]||cityAt(k))break
   }
   p.moved=true;
   startMarch(p,nodes,()=>{
    for(let k of nodes){p.mp--;capture(p,k);if(G.finished)return finish();if(arrived(p,k))return}
    run()
   });
   return
  }
  p.moved=true;p.mp--;
  if(e){resolve(e,simulate(combat(e)));if(G.finished)return finish();if(p.n<0)continue}
  else capture(p,n);
  arrived(p,n);
  if(G.finished)return finish()
 }
 G.sunset=true;checkLife();G.sunset=false;if(G.finished)return finish();dawn();busy=false;refresh();ring(523,.9);toast('第 '+G.day+' 日　·　'+(G.log[0]?.[0]===G.day-1?G.log[0][1]:'援粮已至，行军步数恢复'))
}
function stopPlayer(){
 let p=me();busy=false;if(p.n===G.goal||p.n<0){G.goal=null;p.pickup=false}refresh();
 let lvl=p.skills.length;
 if(lvl<2&&p.xp>=[2,5][lvl])panel('阅历精进','选择一项英雄专长'+controls((lvl?['压阵 · 首轮增伤 15%','稳军 · 首轮减伤 15%']:['先锋 · 首次近战免反击','护阵 · 首次远射受伤减半']).map((t,i)=>btn(t,`me().skills.push(${i+lvl*2});shut();stopPlayer()`)).join('')),'narrow',false)
}
function arrived(p,n){
 let s=G.shrines[n];
 if(s&&s.owner!==p.id){
  if(p===me()){choice={n,shrine:true};panel('占领灵山','开通从路口到腹地的快速驿道，或每日获得一枚灵石。'+controls(btn('开山驿','pick(0)')+btn('聚灵脉','pick(1)')),'narrow',false);return true}
  s.owner=p.id;s.type=p.id===1?2:1
 }
 let k=claimDrop(p);if(k==null)return false;
 if(p===me()){
  let opts=({9:['600 铜钱','1 点阅历'],10:['2 玄铁','2 灵石'],11:['售得 500 铜钱','两日后获得 4 名二阶兵']})[k];
  if(k>=12&&p.items.length===2&&!p.items.includes(k))opts=['替换'+loot[p.items[0]],'替换'+loot[p.items[1]],'出售'];
  if(opts){choice={n,k};panel(loot[k],(k>=12?relics[k-12]:'此处可取一物。')+controls(opts.map((t,i)=>btn(t,'pick('+i+')')).join('')),'narrow',false);return true}
  toast(take(p,k));ring(770);syncWorld();makePins()
 }else take(p,k)
 return false
}
function pick(i){let p=me();if(choice.shrine){let s=G.shrines[choice.n];s.owner=p.id;s.type=i+1}else toast(take(p,choice.k,i));choice=null;shut();syncWorld();makePins();run()}
function finish(){
 busy=false;save();shut();syncWorld();makePins();let win=!me().out;
 panel(win?'一统九州':'兵败山河',`<div class="center">${face(G.you,94)}<h2 style="margin:20px">${kind(me())} · ${names[G.you]}</h2><p>${maps[G.map][0]}　第 ${G.day} 日</p><p>${win?'其余五派皆已覆灭，九州归于一统。':G.log.find(x=>x[1].startsWith(kind(me())))?.[1]||'本派已出局。'}</p></div>`+controls(btn('返回卷首','home()')+btn('再战此图','restart()','primary')),'narrow',false)
}
function restart(){setup={map:G.map,f:G.you,hard:G.hard};home();chooseSide()}

function presentEncounter(){
 get("toast").classList.remove("show");
 syncWorld();makePins();let e=pending,attack=e.p===G.you,id=attack?e.f:e.p,hero=attack?me().army:e.army,foes=attack?e.army:active().army;
 panel((attack?'出击 · ':'来袭 · ')+nodeName(e.n),`<div class="vs"><div>${face(G.you,88)}<h3>${names[G.you]}</h3><small>我方 · ${total(hero)} 人</small></div><b>战</b><div>${face(id,88)}<h3>${e.guard?'山野守军':factions[id][0]}</h3><small>敌方 · ${total(foes)} 人</small></div></div>${info('我方　'+mix(G.you,hero)+'<br>敌方　'+mix(id,foes))}`+controls((attack?btn('取消行军','cancelMarch()'):'')+btn('自动结算','quick()')+btn('手动布阵','beginFight()','primary')),'',false)
}
function cancelMarch(){pending=null;G.goal=null;me().pickup=false;shut();stopPlayer()}
function quick(){
 let b=combat(pending),r=simulate(b);showResult(r,true)
}
function showResult(r,quickMode=false){
 document.body.classList.remove('panorama');
 let e=pending,attack=e.p===G.you,win=attack===r.win,army=attack?active().army:e.army,live=attack?r.a:r.b;
 panel(win?'战斗得胜':'战斗失利',`<div class="content"><p>${win?'胜局已定。':'我军未能守住战局。'}　我方战后尚存 ${total(live)} 人</p><small>战中损失　${mix(G.you,army.map((n,i)=>n-live[i])).replace('暂无兵力','全员平安')}</small>
  ${e.practice?'<p>试阵结束，地图存档保持不变。</p>':!win&&!held(me())?'<p class="red">无城可退，战败将使本派覆灭。</p>':'<p>战后按城池与医馆规则救治伤员。</p>'}</div>`+controls((quickMode?btn('改为手动','beginFight()'):'')+btn('确认战果','acceptResult()','primary')),'narrow',false);pending.result=r
}
function acceptResult(){
 if(pending.practice)return leavePractice();
 document.body.classList.remove('panorama');heldKeys.clear();
 let e=pending,p=active();shut();pending=null;BT=null;fx=[];motion=[];autoPlay=false;
 stage=worldView;mapMode=true;clean(fightView);fightView=null;p.moved=true;p.mp--;
 resolve(e,e.result);if(G.finished)return finish();
 function resumeMarch(){refresh();if(p.n>=0&&arrived(p,p.n))return;run()}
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
 const fieldArmy=f=>f===4?[17,0,9,0,5,4,2]:f===2?[22,16,11,0,0,4,2]:[0,14,9,0,5,4,2];
 me().army=fieldArmy(id);
 pending={p:id,f:foe,q:foe,n:22,army:fieldArmy(foe),practice:true};
 busy=true;screenEl.hidden=true;beginFight()
}
function leavePractice(){
 if(!pending?.practice)return;
 pending=BT=G=null;busy=autoPlay=combatLock=false;mapMode=true;
 heldKeys.clear();fx=[];markers=[];chars=[];tiles=[];shut();
 stage=worldView;clean(fightView);fightView=null;
 if(location.hash==='#battle')history.replaceState(null,'',location.href.split('#')[0]);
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
function fightUI(){
 if(!BT)return;
 const B=BT,a=B.u,player=B.player,same=a.s===player,deploy=Bphase==='deploy',range=moves(B,a);
 const ready=new Set(range.map(v=>cellID(v.x,v.z)));
 for(let i=0;i<tiles.length;i++){
  const m=tiles[i],t=cell(i),o=atCell(B,t);
  let color=null;
  if(deploy?inCamp(player,t):same&&ready.has(i))color='#39caba';
  if(!deploy&&same&&o&&attackSpot(B,a,o,range))color='#fc5031';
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
  o.innerHTML=`<span>${nameOf(u)} </span>${count(u)}<i style="width:${u.life/u.max*100}%"></i>`;
  o.title=nameOf(u)+' × '+count(u)+'　'+units(u.f,u.k)[2];o.onmouseenter=()=>inspectStack(u.id);o.onmouseleave=resetInspection;
  o.onclick=()=>combatClick(u);tags.appendChild(o);markers.push({o,m,u})
 }
 const turn=deploy?'布阵阶段':autoPlay?'自动战斗':same?'我方行动':'敌军行动';
 const hint=deploy?(swap?nameOf(swap)+' 已选中，点青色格移动或交换。':'选中己方队伍，在青色两列内调整站位。'):spellMode?(spellUnit?'选择目标格或交换的友军。':G.you===3?'选择一支敌军。':'选择施法目标。'):same?(a.skip?'受迷魂香影响，只能移动或防守。':'点红格进攻，青格移动。'+units(a.f,a.k)[2]):'敌军正在行动…';
 function leader(s){
  const f=s?pending.f:pending.p,host=B.ids[s],army=squad(B,s);
  const name=host<0?(pending.guard?'山野守军':'驻城守军'):names[f];
  return `<div class="commander ${s?'east':''} ${s!==player?'foe':''}">${face(f,52)}<div><b>${name}</b><small>${factions[f][0]}　${army.length} 队 · ${army.reduce((n,u)=>n+count(u),0)} 人</small></div></div>`
 }
 const order=[a,...B.line.map(i=>B.us[i])].filter(u=>u.life>0);
 const queue=order.map((u,i)=>`<button class="nextUnit ${u.s!==player?'foe':''} ${i===0?'first':''}" onmouseenter="inspectStack(${u.id})" onmouseleave="resetInspection()" onclick="combatClick(BT.us[${u.id}])" aria-label="${nameOf(u)} ${count(u)}">${modelTag(u.f,u.k)}<b>${count(u)}</b></button>`).join('');
 let passive=player===1&&pending.q===-1;
 hud.innerHTML=leader(0)+leader(1)+`<div class="roundHead"><b>${turn}</b><span>第 ${B.round} 轮</span></div>
 <div class="tacticsLens"><button id="battleLens" onclick="toggleBattleLens()">临阵视角　F</button><button onclick="frameArmy()">全阵　空格</button>${pending.practice?btn('退出试阵','leavePractice()','leavePractice'):''}</div>
 <div class="turnTrack">${queue}</div>
 <div class="combatNote"><b id="battleSubject">${deploy?'沙场点兵':nameOf(a)+' × '+count(a)}</b><small id="battleTip">${hint}</small></div>
 <div class="commands">${deploy?btn('开战','goBattle()','primary'):(passive?'':btn(spellMode?'取消施法':factions[G.you][4],'magic()','btn',!same||autoPlay||B.cast[player]))+btn('防守','perform(null,null)','btn',!same||autoPlay)+btn(autoPlay?'停止托管':'自动战斗','toggleAuto()','primary')}</div>`;
 for(let id of ['battleSubject','battleTip'])get(id).dataset.base=get(id).textContent;
 miniatures();redraw=true
}
function inspectStack(id){
 if(!BT||combatLock)return;
 const u=BT.us[id],a=get('battleSubject'),b=get('battleTip');
 if(!a||!b||!u.life)return;
 a.textContent=nameOf(u)+' × '+count(u)+'　'+units(u.f,u.k)[1];
 b.textContent='生命 '+u.life+'/'+u.max+'　移动 '+speed(BT,u)+' 格　'+units(u.f,u.k)[2];
 if(Bphase==='fight'&&BT.u.s===BT.player&&attackSpot(BT,BT.u,u))showPrediction(u);
 markers.find(item=>item.u===u)?.o.classList.add('inspected')
}
function resetInspection(){
 for(let id of ['battleSubject','battleTip'])if(get(id))get(id).textContent=get(id).dataset.base;
 for(let {o} of markers)o.classList.remove('inspected')
}
function combatClick(t){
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
  spellMode=false;spellUnit=null;ring(786,.65);fightUI();return
 }
 if(o===a)return toast(units(a.f,a.k)[2]);
 let path=moves(B,a),spot=o?attackSpot(B,a,o,path):path.find(v=>v.x===t.x&&v.z===t.z);
 if(!spot)return toast('当前无法到达，青色格可移动，红色格可攻击。');
 perform(spot,o)
}
function magic(){
 if(!BT||combatLock||BT.u.s!==BT.player||BT.cast[BT.player])return;
 if(G.you===4){castSpell(BT,BT.player,BT.u);ring(770);fightUI();return}
 spellMode=!spellMode;spellUnit=null;fightUI()
}
function goBattle(){
 let us=BT.us;BT=combat(pending);BT.us.forEach((a,i)=>{a.x=us[i].x;a.z=us[i].z});Bphase='fight';queueTurn()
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
 combatLock=true;spellMode=false;spellUnit=null;
 const B=BT,a=B.u,m=chars[a.id],before=B.us.map(v=>v.life);
 const path=[];for(let t=spot;t?.n;t=t.prev)path.unshift(bPoint(t));
 const hit=target?chars[target.id].position.clone():null,end=path.at(-1)||m.position.clone();
 const projectile=target&&ranged(a.f,a.k)&&end.distanceTo(hit)>spacing*1.1;
 const walk=path.length?walkCycle(m,[m.position.clone(),...path]):null;
 const march=walk?(walk.steps+1)*(autoPlay?54:145):0,act=autoPlay?201:target?468:136;
 turnAction(B,spot,target);
 fx.push({m,walk,march,act,elapsed:0,hit,projectile,before,impact:false,sparks:null});
 if(hit){
  const f=fx[0];f.sparks=addBlast(end,hit,projectile);f.sparks.o.visible=false
 }
}
function animateCombat(ms){
 const f=fx[0];if(!f)return;
 const {m,walk,march,act,hit}=f;
 f.elapsed+=Math.min(66,Math.max(0,ms-(f.last??ms)));f.last=ms;
 if(walk)walk.pose(Math.min(1,f.elapsed/march));
 if(f.elapsed<march)return;
 let t=clamp((f.elapsed-march)/act,0,1);
 if(hit){
  m.rotation.y=Math.atan2(hit.x-m.position.x,hit.z-m.position.z);
  const lean=sin(t*PI);m.rig.torso.rotation.x=.21*lean;
  if(m.rig.arms)m.rig.arms[1].upper.rotation.x=-1.275*lean;
  f.sparks.o.visible=true;animateBlast(f,t)
 }
 if(t>=.55&&!f.impact){
  f.impact=true;ring(hit?147:310,.23);
  for(let u of BT.us)if(u.life<f.before[u.id]){
   let q=chars[u.id].position,p=project(q.x,1.94,q.z),o=document.createElement('div');o.className='float';o.textContent='−'+(f.before[u.id]-u.life);o.style.left=p[0]+'px';o.style.top=p[1]+'px';hud.appendChild(o);setTimeout(()=>o.remove(),810)
  }
 }
 if(t===1){
  if(f.sparks){stage.remove(f.sparks.o);clean(f.sparks.o)}
  fx.shift();queueTurn()
 }
}
function unitUnder(e){
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 let hit=ray.intersectObjects(chars.filter(m=>m.visible),true)[0]?.object;
 if(hit){while(hit.parent&&hit.parent!==stage)hit=hit.parent;let o=BT.us[chars.indexOf(hit)];if(o)return {x:o.x,z:o.z}}
 let v=unproject(e.clientX,e.clientY,groundY);return {x:Math.floor((v.x+fieldX)/spacing),z:Math.floor((v.z+fieldZ)/spacing)}
}
let drag=null;
const viewport=get('view');
window.addEventListener('pointerdown',()=>{if(entrance){entrance=null;redraw=true}},true);
viewport.onpointerdown=e=>{
 if(e.button!==0&&e.button!==2)return;
 drag={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,orbit:e.button===2||e.shiftKey,id:e.pointerId};
 viewport.setPointerCapture(e.pointerId)
};
viewport.onpointerleave=()=>{if(townView)townView.cursor=null};
viewport.onpointermove=e=>{
 if(townView)townView.cursor=e.pointerType==='touch'?null:{x:e.clientX,y:e.clientY};
 if(BT&&!drag){if(!combatLock){const o=atCell(BT,unitUnder(e));resetInspection();if(o)inspectStack(o.id)}return}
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
 if(BT){if(orbit||document.body.classList.contains("panorama"))return;let {x,z}=unitUnder(e);if(inField({x,z}))combatClick({x,z});return}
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
  if(n===me().n&&o!==lootModels[n]){if(!busy)cityAt(n)?city():army();return}
  selectNode(n,o===lootModels[n]);return
 }
 if(!soil)return;
 selectGround(soil.point)
};
viewport.oncontextmenu=e=>e.preventDefault();
viewport.onwheel=e=>{e.preventDefault();if(townView){townView.to=null;townView.a.range=clamp(townView.a.range*(e.deltaY>0?1.1:.902),4.881,41);redraw=true;return}if(!BT)zoom(e.deltaY>0?1.1:.9);else{arena.range=clamp(arena.distance*(e.deltaY>0?1.115:.895),2.07,54);redraw=true}};
window.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(heroGallery){heroGallery.key(e);return}
 if(e.key==='Escape'){
  if(document.body.classList.contains('panorama'))document.body.classList.remove('panorama');
  else if(townView){if(townView.tab>=0||townView.selected>=0)townTab(-1);else leaveTown()}
  else if(modal==='panel')shut();else if(!modal&&G&&!busy&&!BT&&screenEl.hidden)selectNode(null);return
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
  if(['KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();heldKeys.add(e.code)}
  return
 }
 if(busy)return;
 if(e.code==='Space'){e.preventDefault();homeCamera(true)}
 if(e.key==='Enter'&&actionTarget!=null){e.preventDefault();travel()}
 if(e.code==='KeyF'&&!e.repeat)inspectHero();
 if(['KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();heldKeys.add(e.code)}
};
window.onkeyup=e=>heldKeys.delete(e.code);
window.addEventListener('blur',()=>{heldKeys.clear();drag=null});
home();
if(location.hash==='#battle')practice();
if(location.hash==='#city')townTour();
if(location.hash==='#heroes')openHeroGallery();
if(location.hash==='#tripo')openHeroGallery(2,'tripo');
if(location.hash==='#ride'||location.hash==='#steed')openHeroGallery(2,'ride')
