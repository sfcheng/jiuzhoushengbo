'use strict';
// Interfaces share icon geometry, but keep their own camera and input handling.
const commandPaths={
 follow:'M4 25L6 18 12 12 10 6 17 9 23 6 27 16 25 28H12L16 21 11 20 8 23ZM14 14h1M16 9Q25 13 21 24',
 portrait:'M5 11V5H11M21 5H27V11M27 21V27H21M11 27H5V21M9 24Q10 18 16 18Q22 18 23 24M21 12A5 5 0 1 1 11 12A5 5 0 1 1 21 12',
 next:'M5 25Q5 17 12 17Q17 17 18 22M17 11A5 5 0 1 1 7 11A5 5 0 1 1 17 11M21 11L28 18 21 25',
 center:'M5 16A11 11 0 1 0 27 16A11 11 0 1 0 5 16M16 2V10M16 22V30M2 16H10M22 16H30M14 16A2 2 0 1 0 18 16A2 2 0 1 0 14 16',
 zoomIn:'M4 14A10 10 0 1 0 24 14A10 10 0 1 0 4 14M21 21L29 29M9 14H19M14 9V19',
 zoomOut:'M4 14A10 10 0 1 0 24 14A10 10 0 1 0 4 14M21 21L29 29M9 14H19',
 rotate:'M26 14A11 11 0 1 0 25 22M20 11L27 15 29 7',
 wait:'M7 4H25M7 28H25M9 4Q8 12 16 16Q24 12 23 4M9 28Q8 20 16 16Q24 20 23 28M13 10H19M13 24H19',
 defend:'M16 3Q20 7 27 7V14Q27 24 16 29Q5 24 5 14V7Q12 7 16 3ZM16 9V23M10 13L16 9 22 13',
 skip:'M6 7L21 16 6 25ZM25 7V25',
 spell:'M16 9Q10 5 3 6V24Q10 23 16 27Q22 23 29 24V6Q22 5 16 9V27M7 12L12 14M7 17L12 19M20 14L25 12M20 19L25 17',
 retreat:'M9 28V4Q14 1 19 5T29 5L25 11 29 17Q23 20 19 17T9 16M3 22H20M7 18L3 22 7 26',
 wide:'M3 12V4H11M21 4H29V12M29 20V28H21M11 28H3V20M5 23L13 11 19 19 23 14 27 22',
 night:'M23 25A12 12 0 1 1 16 4Q10 18 27 21ZM22 5V13M18 9H26',
 day:'M9 16A7 7 0 1 0 23 16A7 7 0 1 0 9 16M16 2V5M16 27V30M2 16H5M27 16H30M6 6L8 8M24 24L26 26M6 26L8 24M24 8L26 6',
 route:'M4 24Q9 11 15 17T26 9M18 8L27 6 28 15M4 24A3 3 0 1 0 10 24A3 3 0 1 0 4 24'
};
function commandArt(key){
 return '<svg aria-hidden="true" viewBox="0 0 32 32" class="commandArt"><path d="'+commandPaths[key]+'"/></svg>'
}
function commandKey(key,label,fn,disabled=false,id=''){
 return '<button type="button" class="medallion" '+(id?'id="'+id+'" ':'')+'title="'+label+'" aria-label="'+label+'" onclick="'+fn+'" '+(disabled?'disabled':'')+'>'+commandArt(key)+'</button>'
}
function calendarText(){
 const d=G.day-1;
 return '第 '+(1+Math.floor(d/28))+' 月 · 第 '+(1+Math.floor(d/7)%4)+' 周 · 第 '+(1+d%7)+' 日'
}
function nextReadyHero(){
 if(busy||BT||modal||townView)return;
 const all=ownHeroes(me()),start=all.indexOf(me());
 for(let j=1;j<=all.length;j++){
  const next=all[(start+j)%all.length];
  if(next.mp>0&&next!==me()){focusRider(next.slot);return}
 }
 if(me().n>=0)homeCamera()
}
function endTurnDial(){
 const tip=calendarText()+' · '+(7-(G.day-1)%7)+' 日后补充兵源';
 const rays=Array.from({length:24},(_,i)=>'<path transform="rotate('+15*i+' 32 32)" d="M30 20L32 '+(i%3===0?5:12)+' 34 20Z"/>').join('');
 const disc='<svg viewBox="0 0 64 64" aria-hidden="true">'+rays+'<circle cx="32" cy="32" r="11"/></svg>';
 return '<button class="endday sunDial" onclick="endDay()" title="'+tip+' · 结束回合 (E)" aria-label="结束回合" '+(busy?'disabled':'')+'>'+disc+'<span>'+(busy?'行动中':'结束回合')+'</span></button>'
}
function campaignMap(p){
 const ready=ownHeroes(p).some(h=>h!==p&&h.mp);
 return '<div class="location" title="'+maps[G.map][0]+' · 尚存 '+G.ps.filter(o=>!o.out).length+' 派">'+badge(p.id)+maps[G.map][0]+'</div>'+
  '<div class="fieldTools">'+commandKey('follow','随行视角 (F)','inspectHero()',p.n<0,'inspect')+commandKey('portrait','英雄特写','heroPortrait()',busy||p.n<0)+'</div>'+
  '<div class="minimap"><canvas id="mini" width="360" height="360" title="点击定位"></canvas><div class="chartKeys">'+
  commandKey('zoomOut','拉远','zoom(1.18)')+commandKey('zoomIn','拉近','zoom(.84)')+commandKey('center','回到当前英雄 (空格)','resetView()')+commandKey('rotate','旋转视角','yaw+=Math.PI/6;redraw=true')+'</div></div>'+
  (!held(p)?'<div class="crisis">无城 · 第 '+(p.lost+7)+' 日日落前夺城</div>':'')+housePanel()+
  '<div class="footbar"><div class="dayCommands"><div>'+
   commandKey('next','下一位可行动英雄 (N)','nextReadyHero()',busy||!ready)+
   '<span title="'+calendarText()+'">第 '+G.day+' 日</span></div>'+endTurnDial()+'</div></div><div id="orders"></div>'
}
function inspectUnitCard(f,k,n,u=null){
 if(modal||!n||BT&&(combatLock||autoPlay||BT.done||fx.length))return;
 const name=u?nameOf(u):units(f,k)[0];
 const states=u?stackStates(u):[];
 const facts=[['攻击',atk[k]],['生命',hp[k]],['移动',u?speed(BT,u):fly(f,k)?7:ranged(f,k)?3:5],['数量',n]];
 if(u)facts.push(['总生命',u.life+' / '+u.max],['剩余反击',u.ret]);
 panel(name+' · '+grades[k]+'阶','<div class="troopRecord">'+modelTag(f,k)+'<dl>'+facts.map(([label,v])=>'<div><dt>'+label+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></div>'+
  info(units(f,k)[1]+'　'+units(f,k)[2]+(states.length?'<br>'+states.join(' · '):'')),'narrow')
}
function stackStates(u){
 return [u.block&&'防御',u.waitedRound===BT.round&&'已等待',u.slow&&'减速',u.root&&'定身',u.skip&&'迷惑',u.mark&&'标记',u.ward&&'护盾',u.turns&&'持续伤害'].filter(Boolean)
}

