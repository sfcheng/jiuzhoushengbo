'use strict';
function addBlast(start,end,projectile){
 const o=new T.Group(),g=new T.SphereGeometry(1,8,6),mat=new T.MeshBasicMaterial({color:'#fffbb8'}),orange=new T.MeshBasicMaterial({color:'#ff9f31'});
 for(let i=0;i<30;i++){let m=new T.Mesh(g,i%3?mat:orange);o.add(m)}
 stage.add(o);
 return {o,g,mat,orange,start,end,projectile}
}
function animateBlast(f,t){
 if(!f.sparks)return;
 let {o,start,end,projectile}=f.sparks;
 o.children.forEach((m,i)=>{
  let a=i*2.4,v=Math.max(0,(t-.57)/.43),s=clamp((t-.15-i*.008)/.36,0,1);
  if(t<.57&&projectile){
   m.position.lerpVectors(start,end,s);m.position.y+=.91+Math.sin(PI*s)*1.29;
   m.scale.setScalar(.113*(1-i/30))
  }else{
   let d=(.48+.6*(i%7)/7)*v;m.position.set(end.x+d*sin(a),end.y+.67+Math.sin(PI*v)*.5+d*cos(a),end.z+d*cos(a));
   m.scale.setScalar(t<.57?0:(1-v)*.097)
  }
 })
}
function showPrediction(t){
 const o=get('battleTip');if(!o||!BT||BT.done||combatLock||spellMode||Bphase!=='fight')return;
 if(!o.dataset.base)o.dataset.base=o.textContent;
 const u=atCell(BT,t),a=BT.u;
 if(!u){o.textContent=o.dataset.base;return}
 let spot=attackSpot(BT,a,u);
 if(!spot){o.textContent=nameOf(u)+' · '+units(u.f,u.k)[2];return}
 let copy=structuredClone(BT),b=copy.us[u.id],actor=copy.u;
 turnAction(copy,spot,b);
 o.textContent='预计击倒 '+nameOf(u)+' × '+(count(u)-count(b))+'　己方损失 '+(count(a)-count(actor))+' 人'
}
function refineHero(id,k){
 let m=fighter(id,k),b=new Batch(),cream='#faf2ce';
 if(id===4&&k===1){
  let c='#a76335';b.rock(0,1.04,0,.324,.39,.313,c,2);
  b.rock(0,1.08,.158,.269,.242,.223,cream,1);
  for(let a of [-1,1]){
   b.rock(a*.311,1.12,.041,.118,.123,.081,c,1);
   b.rock(a*.104,1.13,.372,.037,.048,.036,umber,1);
   b.bar(a*.222,.79,.03,a*.419,.461,.261,.178,c);
   b.rock(a*.393,.401,.283,.091,.114,.132,cream)
  }
  b.rock(0,.996,.365,.101,.06,.05,umber,1);b.rock(0,1.5,.025,.206,.176,.21,'#83816f',1);
  b.cyl(0,.771,0,.33,.29,.13,crimson);
 }else if(id===4){
  for(let a of [-1,1]){
   b.rock(a*.235,.85,.672,.077,.046,.033,gold,1);
   b.bar(a*.065,.495,.731,a*.071,.638,.723,.043,cream)
  }
 }else{
  if(k===2){b.cyl(-.33,.615,.26,.32,.32,.105,'#804029',12,PI/2,PI/2);b.cyl(-.33,.615,.332,.21,.26,.053,gold,8,PI/2,PI/2)}
  if(k===3||k===5){b.box(0,1.386,.002,.57,.061,.384,gold);b.cyl(0,1.435,0,.148,.254,.161,silk[id])}
  if(k>=4){for(let a of [-1,1])b.cyl(a*.303,.96,.027,.012,.104,.29,gold,6,0,-a*.73)}
  if(k===6){let halo=new T.Mesh(new T.TorusGeometry(.49,.026,8,40),new T.MeshBasicMaterial({color:'#fff199'}));put(halo,0,1.33,-.291,m)}
 }
 if(b.p.length)m.add(b.mesh());return m
}
