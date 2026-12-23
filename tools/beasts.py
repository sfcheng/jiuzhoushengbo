"""Fit the five wild Tripo sculpts to the battle skeleton in legion.py.
Coordinates here refer to the 2.08 high source mesh, before tile fitting.
The fore and hind ankle axes set the body origin, not the tip of the tail.
"""
# source, scale, longitudinal centre, hip, front/rear ankles (half-width, depth),
# neck pivot, tail pivot, plume pivot, shoulder and wing tip (optional)
beastProfiles={
    '42':('menghu',.512,.008,1.32,(.236,.987),(.284,-.968),
          (1.65,1.34),(1.61,-1.31),(.66,-1.57),None),
    '43':('xuanxi',.566,-.32,1.32,(.313,.33),(.277,-1.37),
          (1.41,.91),(1.56,-1.73),(.98,-1.91),None),
    '44':('zhuque',.684,1.015,1.01,None,(.114,1.29),
          (1.52,1.54),(.91,.843),(.54,-.41),((.29,1.175,1.1),(.98,1.31,.41))),
    '45':('linshou',.865,.31,1.047,(.154,.836),(.161,-.28),
          (1.45,.792),(1.075,-.144),(1.145,-.68),None),
    '46':('yinglong',.74,.87,.962,(.208,1.5),(.249,.05),
          (1.37,1.565),(.843,.133),(.523,-.89),((.3,1.14,.956),(.95,1.357,.413))),
}

def restoreHocks(mesh):
    # The reconstruction duplicates both hind feet behind the shins.
    # The pairs cross in projection, but are separate below the hock.
    bm=bmesh.new()
    bm.from_mesh(mesh)
    patch={f for v in bm.verts if .14<-v.co.y<.72 and .39<v.co.z<.53 for f in v.link_faces}
    lines={e for f in patch for e in f.edges}
    bmesh.ops.bisect_plane(bm,geom=[*patch,*lines,*{v for e in lines for v in e.verts}],
                           plane_co=(0,0,.466),plane_no=(0,0,1),dist=1e-6)
    seeds=[v for v in bm.verts if v.co.z<.18 and .39<-v.co.y<.71]
    discard=set(seeds)
    while seeds:
        v=seeds.pop()
        for e in v.link_edges:
            u=e.other_vert(v)
            if u not in discard and u.co.z<.465998:
                discard.add(u)
                seeds.append(u)
    assert len(discard)>500 and all(.18<-v.co.y<.8 for v in discard)
    border={u for v in discard for e in v.link_edges for u in [e.other_vert(v)] if u not in discard}
    bmesh.ops.delete(bm,geom=list(discard),context='VERTS')
    edges={e for v in border if v.is_valid for e in v.link_edges if e.is_boundary}
    uv=bm.loops.layers.uv.active
    # Use a local patch of the dark inner thigh for the two small closures.
    fixed=bmesh.ops.holes_fill(bm,edges=list(edges),sides=0)['faces']
    for sign in [-1,1]:
        rim=[v for v in border if v.is_valid and sign*v.co.x>0]
        sample=min([f for v in rim for f in v.link_faces if f not in fixed],
                   key=lambda f:abs(f.calc_center_median().x-.14*sign))
        colour=sample.loops[0][uv].uv.copy()
        for f in fixed:
            if f.calc_center_median().x*sign>0:
                f.smooth=True
                for loop in f.loops:loop[uv].uv=colour
        for _ in range(5):
            bmesh.ops.smooth_vert(bm,verts=rim,factor=.51,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    assert fixed and not any(e.is_boundary for e in edges if e.is_valid)
    bm.to_mesh(mesh)
    bm.free()

def ancientBeast():
    name,factor,centre,hip,front,rear,neck,tail,tip,wing=beastProfiles[key]
    bird=key=='44'
    offset=.31 if bird else -.031 if key=='46' else 0
    obj=tripoBody(name,.54,3072,1.46,.58)
    mesh=obj.data
    mesh.validate()
    if key=='46':restoreHocks(mesh)
    for m in mesh.materials:m.name=name+' hide'
    def place(label,x,h,z,parent=None):
        bone(label,x*factor*500,1000-500*(h*factor+offset),(z-centre)*factor*500,parent)
    def smooth(a,b,t):
        u=clamp((t-a)/(b-a),0,1)
        return u*u*(3-2*u)
    place('Core',0,hip,centre)
    place('Head',0,*neck,'Core')
    place('Tail',0,*tail,'Core')
    place('Tuft',0,*tip,'Tail')
    if key=='42':place('Jaw',0,1.49,1.68,'Head')
    for side,sign in [('R',-1),('L',1)]:
        for part,pair in [('B',rear),('F',front)]:
            if not pair:continue
            x,z=pair
            floor=(.063-offset)/factor
            for prefix,level in [('Leg',hip),('Shin',hip*.47+floor*.53),('Foot',floor)]:
                place(prefix+side+part,sign*x,level,z)
        if wing:
            for prefix,(x,h,z),parent in [('Wing',wing[0],'Core'),('Pinion',wing[1],'Wing'+side)]:
                place(prefix+side,sign*x,h,z,parent)
    slots={n:obj.vertex_groups.new(name=n) for n in joints}
    for v in mesh.vertices:
        x,d,h=v.co
        z=-d
        w=abs(x)
        height=factor*h+offset
        if key=='45':height-=.026*smooth(.38,.69,z)*smooth(.76,.23,h)
        if key=='46':height+=.15*smooth(-.16,-1.32,z)
        v.co=(factor*x,factor*(centre-z),height)
        side='L' if x>0 else 'R'
        # Fade from the anatomical extremities inward. Each mask consumes
        # the remaining weight so tails never inherit a nearby ankle.
        weights={}
        remaining=1.
        def take(label,mask):
            nonlocal remaining
            weights[label]=mask*remaining
            remaining*=1-mask
        if key=='42':
            take('Jaw',smooth(1.58,1.77,z)*smooth(1.49,1.39,h))
            take('Head',smooth(1.09,1.6,z)*smooth(.95,1.39,h))
            tailMask=smooth(-1.1,-1.36,z)*smooth(.228,.122,w)
            plume=smooth(1.05,.32,h)
            limb=smooth(1.45,.73,h)*smooth(.33,.78,abs(z))
        elif key=='43':
            take('Head',smooth(.66,1.16,z))
            tailMask=smooth(-1.59,-1.83,z)*smooth(.24,.12,w)
            plume=smooth(1.19,.77,h)
            limb=smooth(1.18,.51,h)*smooth(.34,.68,abs(z+.5))*smooth(.083,.226,w)
        elif bird:
            # The primary feathers overlap the train in profile, but clear
            # it vertically. Hips drive the legs only below the abdomen.
            fan=smooth(.21,.47,w)*smooth(.75,.93,h)
            outer=smooth(.76,1.27,w)
            weights['Pinion'+side]=fan*outer
            weights['Wing'+side]=fan*(1-outer)
            remaining=1-fan
            take('Head',smooth(1.29,1.68,h)*smooth(.69,1.35,z))
            tailMask=smooth(1.04,.55,z)
            plume=smooth(.07,-.89,z)
            limb=smooth(.88,.54,h)*smooth(.92,1.15,z)
        elif key=='45':
            # Pendants at the rear of the antlers follow the head.
            take('Head',smooth(1.21,1.56,h) if z>.0 else 0)
            tailMask=smooth(-.074,-.243,z)*smooth(.7,.975,h)
            plume=smooth(-.39,-.91,z)
            limb=smooth(1.068,.63,h)*smooth(.218,.464,abs(z-.404))
        else:
            fan=smooth(.283,.46,w)*smooth(.76,1.,h)*smooth(1.46,1.13,z)
            outer=smooth(.76,1.24,w)
            weights['Pinion'+side]=fan*outer
            weights['Wing'+side]=fan*(1-outer)
            remaining=1-fan
            take('Head',smooth(1.127,1.56,h)*smooth(.87,1.3,z))
            tailMask=smooth(.211,-.119,z)*smooth(.34,.61,h) if z>-.24 else 1
            plume=smooth(-.54,-1.31,z)
            limb=smooth(.96,.495,h)*smooth(.265,.52,abs(z-.9))
        take('Tuft',tailMask*plume)
        take('Tail',tailMask*(1-plume)/max(1e-7,1-tailMask*plume))
        tag=side+('F' if front and z>centre else 'B')
        ankle=.063/factor
        lower=smooth(hip*.68,hip*.34,h)
        foot=smooth(ankle+.17,ankle-.014,h)
        weights['Foot'+tag]=remaining*limb*lower*foot
        weights['Shin'+tag]=remaining*limb*lower*(1-foot)
        weights['Leg'+tag]=remaining*limb*(1-lower)
        weights['Core']=remaining*(1-limb)
        active=sorted(((a,n) for n,a in weights.items() if a>1e-5),reverse=True)[:4]
        total=sum(a for a,n in active)
        for a,n in active:slots[n].add([v.index],a/total,'REPLACE')
    mesh.update()
    return obj
