'use strict';
// Gallery pivot and distance, then portrait height, forward offset and distance.
const rankCameras={
 wolf:[.63,3.68],ape:[.909,3.97],niutou:[1.03,4.67,1.68,.12,2.24],
 rank51:[1.04,4.59,1.77,.06,2.15],
 rank53:[1.04,4.58,1.76,.09,2.12],
 rank54:[.89,4.15,1.41,0,2.75],
 rank10:[1.044,4.52,1.865,.035,1.77],
 rank11:[1.064,4.63,1.857,.056,1.95],
 rank12:[1.054,4.74,1.827,.027,2.04],
 rank13:[1.047,4.64,1.855,.081,1.82],
 rank14:[1.064,4.75,1.783,.063,2.05],
 rank15:[1.045,4.54,1.816,.081,2.08],
 rank16:[1.076,4.73,1.756,.074,2.32],
 rank00:[1.03,4.57,1.842,.04,1.8],
 rank01:[1.04,4.66,1.806,.065,1.98],
 rank03:[1.03,4.54,1.831,.042,1.91],
 rank04:[1.19,5.98,1.69,.36,2.46],
 rank05:[1.12,4.85,1.88,.065,1.85],
 rank06:[1.106,4.87,1.853,.037,2.06],
 rank20:[1.08,4.84,1.853,.045,1.86],
 rank21:[1.04,4.5,1.861,.052,1.71],
 rank25:[1.13,5.16,1.79,.055,2.09],
 rank26:[1.043,4.56,1.817,.067,2.02],
 rank02:[1.04,4.65,1.74,.04,2.15],
 rank22:[1.03,4.47,1.78,.04,1.92],
 rank50:[1.03,4.47,1.78,.04,1.97],
 rank55:[1.03,4.47,1.75,.04,2.03],
 rank56:[1.03,4.47,1.766,.04,2.08],
 rank30:[1.04,4.49,1.838,.126,2.08],
 rank31:[1.04,4.55,1.806,.14,2.37],
 rank32:[1.04,4.51,1.878,.055,1.74],
 rank34:[1.04,4.54,1.82,.15,2.29],
 rank36:[1.116,5.24,1.58,.35,3.48],
 rank42:[.54,3.86,.817,.884,1.67],
 rank43:[.616,4.27,.84,.873,2.48],
 rank44:[.966,5.8,1.443,.39,1.87],
 rank45:[.934,4.64,1.366,.548,2.14],
 rank46:[.898,6.03,1.103,.664,2.12],
 rank35:[1.075,4.95,1.82,.04,1.86],
 rank33:[1,4.75,1.78,.04,2.07],
 rank23:[1.044,4.52,1.866,.075,1.71],
 rank24:[1.045,4.56,1.858,.058,1.77]
};
// The Blender bones are stored in their local coordinate systems. Build the
// neutral pose before an asynchronous load can race with a walk or a strike.
function legionUnit(key,statue=false){
 const f=key==='niutou'?5:+key[4],k=key==='niutou'?2:+key[5],beast=f===4||key==='rank36'||key==='rank04';
 function actor(id){
  const group=new T.Group(),bones={},legs=[],arms=[],inverses={};
  for(const [name,parent,x,y,z] of rankBinds[id]){
   const node=bones[name]=new T.Bone();
   node.name=name;node.position.set(x,y,z);
   (parent?bones[parent]:group).add(node)
  }
  // The native fists close around +Z. Rebase each wrist to weapon-local
  // +Y without moving any joint in world space, including the bowstring
  // and the articulated hairs of the whisk.
  if(key!=='rank54')for(const pivot of [bones.WristR,bones.WristL,bones.Draw]){
   if(!pivot)continue;
   pivot.rotation.set(PI/2,id==='niutou'?.16:0,0,'YXZ');
   const inv=pivot.quaternion.clone().invert();
   pivot.traverse(child=>{if(child!==pivot)child.position.applyQuaternion(inv)})
  }
  group.updateMatrixWorld(true);
  for(const [name,bone] of Object.entries(bones)){
   inverses[name]=bone.matrixWorld.clone().invert();
   if(/^Leg[RL]/.test(name)){
    const label=name.slice(3),{x,z}=bone.position;
    const shin=bones['Shin'+label]||bones['LegShin'+label],foot=bones['Foot'+label]||bones['LegFoot'+label];
    const leg={x,z,s:Math.sign(x),thigh:bone,shin,foot};
    if(!beast&&foot.position.x!==x){
     // A splayed bind stance has narrower hips than boots. Store both
     // centres and the actual bone axes before animation moves the joints.
     leg.hipX=x;leg.x=foot.position.x;
     leg.upperAxis=shin.position.clone().sub(bone.position);
     leg.lowerAxis=foot.position.clone().sub(shin.position);
     leg.thighLength=leg.upperAxis.length();leg.shinLength=leg.lowerAxis.length();
     leg.upperAxis.normalize();leg.lowerAxis.normalize()
    }
    legs.push(leg)
   }
  }
  for(const [s,label] of [[-1,'R'],[1,'L']]){
   if(!bones['Arm'+label])continue;
   const upper=bones['Arm'+label],lower=bones['Elbow'+label],wrist=bones['Wrist'+label];
   const rest=wrist?-1.13:id==='rank05'?0:s===1&&!bones.WristR?-.34:-.17;
   lower.rotation.x=rest;
   const arm={s,upper,lower,rest};
   if(wrist){
    // Both the palm and the handle belong to the same rigid child. The
    // wrist, not the shaft, is the joint that bends relative to the cuff.
    wrist.rotation.set(1.49,s*.41,-s*.08,'XYZ');
    arm.grip={mesh:bones.Grip.parent===wrist?bones.Grip:bones.Support,wrist,neutral:wrist.quaternion.clone()}
   }
   arms.push(arm)
  }
  group.name=id;
  const r=group.rig={unit:id,torso:bones.Core,head:bones.Head,drape:bones.Drape,hip:bones.Core.position.y,beast,arms,legs,
   flying:fly(f,k),hover:!!bones.WingL,tail:bones.Tail};
  if(f===5){
   r.strikeTime=[950,1140,1350,1070,1160,1210,1330][k]
  }else if(f===2&&bones.WristR){
   if(bones.Support){
    r.maul=true;
    r.pole={weaponArm:arms[0],offArm:arms[1]};
    wulinPole(r,0)
   }
   if(bones.Knife)r.knife=bones.Knife;
   if(bones.Shield)r.shield=bones.Shield
  }else if(f===1&&bones.WristR){
   r.spine=bones.Spine;
   r.weaponArm=arms.find(a=>a.grip?.mesh===bones.Grip);
   r.offArm=arms.find(a=>a!==r.weaponArm);
   if(bones.Silk0)r.whisk=[bones.Silk0,bones.Silk1,bones.Silk2];
   if(bones.Support){
    r.maul=true;
    maulGuard(r)
   }
  }
  // Centres of the free fist and open palm relative to ElbowL.
  if(id==='rank03')r.hand=vec(.091,-.291,.064);
  // Release points in grip space, including the jewel and lotus stamens.
  const tips={rank11:[0,.798,0],rank14:[0,.858,0],rank16:[0,.766,0],rank01:[0,.852,0],rank06:[0,.36,0],rank51:[0,1.048,0],rank54:[0,.678,0],rank57:[0,.678,0],rank55:[.072,.722,0]};
  if(tips[id])r.tips=[{bone:bones.Grip,point:vec(...tips[id])}];
  if(bones.Nock||id==='rank24'){
   const portrait=r.portrait={bones};
   // Per-actor weights, even when the skin arrives partway through a shot.
   const pose={Ease:.78,Blink:0,Glance:0,Open:.78},targets=[];
   function setFaceAndHand(skin){
    const ids=skin.morphTargetDictionary,weights=skin.morphTargetInfluences;
    if(!ids)return;
    for(const name in pose)if(ids[name]!==undefined)weights[ids[name]]=pose[name]
   }
   portrait.attach=skin=>{targets.push(skin);setFaceAndHand(skin)};
   portrait.expression=(ease,blink,glance,open=pose.Open)=>{
    pose.Ease=ease;pose.Blink=blink;pose.Glance=glance;pose.Open=open;
    for(const skin of targets)setFaceAndHand(skin)
   };
   if(bones.Nock){
    bones.Draw.rotation.set(1.48,-.07,.15,'XYZ');
    r.archer={...portrait,rest:bones.WristR.quaternion.clone(),serving:bones.Nock.position.clone(),wrist:bones.Draw.quaternion.clone()}
   }else{
    r.swordsman=true
   }
   r.sway=(t,stride=0)=>{
    const cycle=t%9.7;
    const blink=cycle<4?cycle-2.23:cycle-7.44;
    const lid=1-easeSlope(Math.abs(blink)/(blink<0?.076:.122));
    const look=easeSlope((cycle-.84)/.17)*(1-easeSlope((cycle-2.22)/.14))
     -.8*easeSlope((cycle-5.4)/.13)*(1-easeSlope((cycle-6.05)/.17));
    portrait.expression((bones.Nock?.79:.38)+.17*sin(t*1.34),lid,look,.76+.035*sin(t*1.85));
    bones.Head.rotation.set(.018*sin(t*1.76)+.018*lid,.05*sin(t*.96)+.044*look,.026*sin(t*.91-.9));
    bones.Pony.rotation.set((.035+.13*stride)*sin(t*2.7)-.085*stride,.04*cos(t*1.2),.047*sin(t*1.7));
    bones.Sash.rotation.set(.045*sin(t*2.7)-.12*stride,0,.025+.04*cos(t*2.1))
   }
  }
  if(r.hover)r.fly=(phase,u)=>{
   const flap=.13+.72*u*sin(phase);
   bones.WingL.rotation.z=flap;bones.WingR.rotation.z=-flap
  };
  if(f===4)bindBeast(r,bones,k);
  if(id==='rank04'){
   // Fold the primaries back while perching above a battle tile. On the
   // downstroke the outer feathers trail the shoulder rather than hinging as one.
   r.fly=(phase,strength,sweep=0,reach=0)=>{
    for(const [side,sign] of [['L',1],['R',-1]]){
     bones['Wing'+side].rotation.set(.09*strength*cos(phase),sign*(.12+.46*sweep),sign*(-.11+.42*strength*sin(phase)),'YXZ');
     bones['Pinion'+side].rotation.set(0,sign*(.13+.36*sweep),sign*(.21*strength*sin(phase-.87)-.11*sweep));
     bones['Claw'+side].rotation.x=-.94*reach+.11*strength*cos(phase)
    }
    bones.Tail.rotation.x=.14*strength*sin(phase-.6)-.32*reach
   };
   r.glide=(phase,lift)=>r.fly(phase,.79*lift,(1-lift)*.53);
   r.idle=t=>{
    const phase=t*3.78;
    r.torso.position.y=r.hip+.068*cos(phase);
    r.torso.rotation.x=.05*sin(phase-.6);
    r.head.rotation.set(.045*cos(phase),.13*sin(t*1.3),0);
    r.fly(phase,.65,r.inFormation?1:0)
   }
  }
  if(id==='rank05'){
   r.tips=[{bone:bones.Palm,point:vec(-.016,.045,.012)}];
   r.glide=(phase,lift)=>{
    bones.Skirt.rotation.set(.31*lift+.039*sin(phase),0,.04*cos(phase));
    for(const [side,sign] of [['L',1],['R',-1]]){
     bones['Silk'+side].rotation.set(.29*lift+.072*sin(phase+sign),0,sign*.07*cos(phase));
     bones['Stream'+side].rotation.set(.19*lift+.125*sin(phase-.72+sign),0,sign*.13*cos(phase-.67))
    }
   };
   r.idle=t=>{
    r.torso.position.y=r.hip+.051*sin(2.1*t);
    r.torso.rotation.x=.017*sin(1.74*t);
    r.head.rotation.set(.026*cos(1.74*t),.066*sin(1.13*t),0);
    bones.ArmR.rotation.x=.041*sin(2.1*t);
    r.glide(t*1.92,0)
   }
  }
  if(f===1&&r.flying){
   // The sword materialises under both boots during the ascent.
   if(k===3){
    const b=new Batch();
    for(const side of [-1,1]){
     const edge=[side*.135,-.028,.61],root=[side*.153,-.028,-.78];
     for(const sign of [-1,1]){
      const h=-.028+sign*.026;
      b.quad([0,h,-.78],root,edge,[0,h,.61],side===sign?'#bdfaff':'#519cb8');
      b.tri(edge,[0,h,.61],[0,-.028,1.16],'#ccffff')
     }
     b.bar(0,-.027,-.78,side*.29,-.027,-.72,.047,'#ffd875')
    }
    b.bar(0,-.027,-1.19,0,-.027,-.78,.073,'#244761');
    b.rock(0,-.027,-1.19,.087,.052,.064,'#ffca59',1);
    r.board=b.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.42,roughness:.33,emissive:0x114047}));
    r.board.visible=false;group.add(r.board)
   }
   r.glide=(phase,lift)=>{
    if(r.board){
     r.board.visible=lift>.001;
     r.board.scale.setScalar(Math.max(.001,easeSlope(lift/.52)))
    }
    for(const leg of legs){
     const foot=leg.foot;
     foot.position.set(leg.x*(1-(r.board?.77:.14)*lift),.117+(r.board?0:.058*lift),
       (r.board?.32*leg.s:-.14+.05*leg.s)*lift);
     foot.rotation.set(r.board?0:-.32*lift,0,0);
    }
    solveStance(r,0)
    for(const a of arms){
     a.upper.rotation.set((a.s>0?-.18:.19)*lift,0,a.s*(.074+lift*(.19+.044*sin(phase))));
     a.lower.rotation.set(a.rest-.14*lift,0,0)
    }
   }
  }
  if(f===3){
   r.strikeTime=[865,1090,1050,1130,1280,1220,1320][k];
   if(bones.Cast)r.tips=[k===1?{bone:bones.Head,point:vec(0,.127,.344)}:{bone:bones.Cast,point:vec(0,-.042,.025)}];
   if(bones.Hem){
    r.spirit=(t,power=0,stride=0)=>{
     bones.Hem.rotation.set(.033*sin(3*t)+.22*stride-.19*power,.084*sin(2*t),.095*stride*cos(3*t));
     if(bones.Spur0)for(let i=0;i<8;i++){
      const s=i<4?1:-1,j=i%4,u=t*2.9-j*.79+s*.28;
      bones['Spur'+i].rotation.set(.054*cos(u),-s*(.046*sin(u)+.81*power),s*(.048*cos(u)+(.25-j*.14)*power));
      bones['Talon'+i].rotation.x=.094*sin(u)-.69*power
     }
     if(bones.Fan0)for(let i=0;i<9;i++){
      const a=(i-4)/4,u=t*2.32-i*.47;
      bones['Fan'+i].rotation.set(.073*sin(u)+power*(.27-.49*Math.abs(a)),.081*cos(u)+a*power*.52,.058*sin(u+.7)-a*.15*power)
     }
    };
    r.sway=t=>r.spirit(t)
   }
  }
  if(bones.Neck0)r.sway=(t,attack=0)=>{
   for(let i=0;i<9;i++){
    const b=bones['Neck'+i];
    b.rotation.z=.054*sin(t*2.4+i*2.27);
    b.rotation.y=-.061*(i-4)*attack;
    b.rotation.x=.052*cos(t*2.3+i*.82)+attack*(i===4?.59:.21+.14*cos(i*2))
   }
  };
  function attach(parts){
   if(!parts||group.userData.retired)return;
   const order=parts[0].skeleton.bones.map(b=>b.name);
   const skeleton=new T.Skeleton(order.map(n=>bones[n]),order.map(n=>inverses[n]));
   const bronze=statue&&new T.MeshStandardMaterial({color:'#bf9450',metalness:.36,roughness:.56,side:T.DoubleSide});
   for(const part of parts){
    const skin=part.clone(false);
    skin.bind(skeleton,new T.Matrix4());
    r.portrait?.attach(skin);
    skin.userData.sharedUnit=true;
    if(bronze){skin.material=bronze;skin.userData.ownsFinish=true}
    skin.frustumCulled=false;skin.castShadow=skin.receiveShadow=true;
    group.add(skin)
   }
   if(worldView?.userData.sun)worldView.userData.sun.shadow.needsUpdate=true;
   redraw=true
  }
  const asset=wildAsset(id);
  if(asset.source)attach(asset.source);else asset.ready.then(attach);
  return {group,bones}
 }
 const first=actor(key);
 if(key!=='rank54')return first.group;
 // Black and white wardens are one selectable squad with a shared stride.
 const second=actor('rank57'),pair=new T.Group();
 pair.rig=first.group.rig;
 pair.rig.tips.push(...second.group.rig.tips);
 pair.add(first.group,second.group);
 first.group.position.x=.407;second.group.position.x=-.407;
 first.group.scale.setScalar(.83);second.group.scale.setScalar(.83);
 // Mirror idle and hit reactions, but let the two staves strike independently.
 pair.rig.wardens=[first,second];
 // Apply movement relative to each bind pose to keep the hat lettering readable.
 const links=Object.entries(first.bones).map(([name,a])=>{
  const other=name.replace(/[LR]$/,side=>side==='L'?'R':'L');
  const b=second.bones[other];
  const offset=b.position.clone().sub(a.position);
  offset.x=b.position.x+a.position.x;
  return [a,b,offset]
 });
 pair.updateMatrixWorld=function(force){
  if(!pair.rig.duet)for(const [a,b,offset] of links){
   b.position.set(-a.position.x,a.position.y,a.position.z).add(offset);
   const {x,y,z,w}=a.quaternion;
   b.quaternion.set(x,-y,-z,w);b.scale.copy(a.scale)
  }
  T.Group.prototype.updateMatrixWorld.call(this,force)
 };
 return pair
}

// Two-hand hammer. The lead hand drives the head and the rear hand pulls
// the butt. Solve both elbows to the same shaft in chest coordinates.
function maulPalm(axis,s){
 const across=vec(1,0,0).cross(axis).normalize();
 return axis.clone().cross(across).multiplyScalar(-s).addScaledVector(across,.42-.39*axis.z).normalize()
}
function maulGuard(r,p=vec(-.095,.352,.445),axis=vec(-.42,.86,.28).normalize()){
 for(const arm of r.arms){
  const {s,upper,lower,grip:{wrist,mesh}}=arm;
  const center=p.clone().addScaledVector(axis,s===1?-.148:0);
  const palm=maulPalm(axis,s);
  const side=axis.clone().cross(palm);
  const frame=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side,axis,palm));
  const goal=center.addScaledVector(palm,-mesh.position.z).sub(upper.position);
  const l=lower.position.length(),h=wrist.position.length(),d=goal.length();
  const line=goal.clone().normalize(),pole=vec(s,-1,-.23);
  const along=clamp((l*l+d*d-h*h)/(2*d),0,l);
  const elbow=line.clone().multiplyScalar(along).addScaledVector(
   pole.addScaledVector(line,-line.dot(pole)).normalize(),Math.sqrt(Math.max(0,l*l-along*along)));
  const orient=(a,b)=>new T.Quaternion().setFromUnitVectors(a.clone().normalize(),b.normalize());
  const fore=orient(wrist.position,goal.sub(elbow));
  upper.quaternion.copy(orient(lower.position,elbow));
  lower.quaternion.copy(upper.quaternion).invert().multiply(fore);
  wrist.quaternion.copy(fore.invert().multiply(frame))
 }
}
