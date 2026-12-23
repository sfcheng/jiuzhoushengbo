"""Tripo Yanluo Wang. Loaded from legion.py -- 56.
The untouched source and four elevations are in assets/legion/yanluo.
Use game coordinates (X, height, forward) for the fit and convert once for
the existing legion armature. The staff, beads and fine beard strands use the sculpt's drawing grid.
"""
def imperialStaff(x,y,z):
    # Keep the ringed, ember-centred staff readable from the battle camera.
    bronze=mat('Patinated bronze','ac7435',.68,.37)
    gilt=mat('Fire gilt','e8b75e',.54,.33)
    shaft=mat('Lacquer','2a1720',.18,.42)
    cord=mat('Grip cord','8f2419',.07,.71)
    ember=mat('Jewel','ff5114',.16,.29)
    top=y-406
    tube([(x,y+393,z,8),(x,y+354,z,10),(x,y+45,z,9),(x,y-46,z,9),(x,top,z,12)],shaft,16)
    for h,r in [(y+386,11),(y+367,11),(y+51,12),(y-51,12),(top+44,13),(top+22,14),(top,17)]:
        tube([(x,h-4,z,r),(x,h,z,r+1),(x,h+4,z,r)],bronze,16)
        ring(x,h,z,r+1,r+1,1.8,gilt)
    tube([(x+9*cos(a),y+47-i*.47,z+9*sin(a),2.2) for i,a in enumerate([j*pi/8 for j in range(201)])],cord,5)
    orb((x,y+395,z),(11,15,11),bronze)
    cy=top-61
    for r,b,m in [(63,6,bronze),(56,2.1,gilt),(42,3.2,bronze)]:
        ring(x,cy,z,r,r,b,m,True,44)
    for i in range(12):
        a=i*tau/12
        tube([(x+r*sin(a),cy+r*cos(a),z,b) for r,b in [(23,2.4),(45,5),(59,2.5)]],gilt,7)
        orb((x+62*sin(a),cy+62*cos(a),z+4),(3,3,3),gilt,n=8,h=5)
    orb((x,cy,z),(25,31,19),ember,n=22,h=12)
    ring(x,cy,z,26,32,3.3,bronze,True,32)
    for s in (-1,1):
        curve([(x,top+26,z,7),(x+s*32,top-7,z,9),(x+s*71,cy,z,8),
               (x+s*53,cy-48,z,7),(x+s*38,cy-79,z,1)],bronze,n=10)
        for i in range(3):
            ring(x+s*(68-i*12),cy+15+i*19,z+i*3,12,18,2.2,gilt,True,n=18)
    orb((x,cy-65,z),(8,13,8),gilt)

def imperialCrown():
    # The source fuses the short tassels on the Mian into zigzag strips.
    # Replace them with eleven strands of individual beads on silk cords.
    gold=mat('Crown gold','dfa94e',.66,.36)
    jade=mat('Jade','2c6455',.2,.35)
    shell([(-28,0,66,95,11),(-24,0,67,95,11)],gold,n=36)
    tube([(-66,-25,96,3.6),(66,-25,96,3.6)],gold,12)
    for i in range(-5,6):
        x=i*12.3
        z=96-.15*i*i
        count=8 if abs(i)==5 else 7 if abs(i)==4 else 6
        tube([(x,-26,z,.59),(x,-22+count*9,z,.58)],gold,6)
        for j in range(count):
            orb((x,-16+9*j,z),(3.26,3.74,3.26),jade if j in (2,5) else gold,n=10,h=6)
        orb((x,-22+9*count,z),(2.05,2.35,2.05),gold,n=8,h=5)

def beardStrands(mesh):
    # Follow the actual reconstructed locks with fine tapered strands.
    # Project each point from the front, rejecting paths that hit the robe.
    from mathutils.bvhtree import BVHTree
    solid=BVHTree.FromPolygons([v.co for v in mesh.vertices],[p.vertices[:] for p in mesh.polygons])
    dark=mat('Black beard','201a19',0,.84)
    warm=mat('Chestnut beard','3b2e28',0,.8)
    judge=key=='55'
    rng=random.Random(int(key))
    for j in range(124):
        q=rng.uniform(-1,1)
        phase=rng.uniform(-pi,pi)
        width=rng.uniform(.17,.46)
        start=1.76+.024*abs(q)**3-rng.uniform(.001,.049)
        stop=1.484+.114*abs(q)**1.55+rng.uniform(-.015,.048)
        if judge:
            start=1.793-rng.uniform(.006,.039)-.012*abs(q)
            stop=1.496+.082*abs(q)+rng.uniform(-.02,.06)
        path=[]
        for i in range(22):
            t=i/21
            h=start+(stop-start)*t
            x=q*(.077+.019*sin(t*pi)-.019*t)+(.004*sin(10*t+phase)+.003*sin(5*t+q*12))*sin(t*pi)
            if judge:x=.043*q*(1-t**1.6)+.003*sin(8*t+phase)+.004*t
            hit=solid.ray_cast(V((x,-.42,h)),V((0,1,0)))[0]
            if hit is None:break
            z=-hit.y
            if (h<1.65 and z<(.142 if judge else .187)) or (path and abs(z*500-path[-1][2])>12):break
            offset=.52+.34*sin(t*11+phase)-1.16*(1-sin(pi*t)**.38)
            path.append((x*500,1000-h*500,z*500+offset,.026+width*sin(pi*t)**.63))
        if len(path)>5:
            tube(path,warm if j%3 else dark,4)

def royalSkin(x,y,z):
    def ramp(a,b,d):
        u=clamp((d-a)/(b-a),0,1)
        return u*u*(3-2*u)
    w=abs(x)
    side='L' if x>0 else 'R'
    if y>1.75 or (y>1.36 and w<.158):
        # Share the long beard between the head and tunic to avoid
        # shearing the face or lifting its lower edge off the embroidery.
        chin=ramp(1.48,1.72,y) if z>.14 else ramp(1.656,1.786,y)
        head=chin*ramp(.202,.142,w) if y<1.794 else 1
        return {'Core':1-head,'Head':head}
    if y<legFit['56'][1]+.104 and (y<=.925 or w<.314):
        return skirtSkin(x,y,z,.269,.226)
    if y>.925:
        # The inner edge of the bell sleeve runs diagonally from the
        # armpit to the cuff. Below that, the fist clears the tassels.
        edge=lerp(y,[(.93,.402),(1.06,.38),(1.115,.315),(1.28,.265),(1.36,.242),(1.56,.215),(1.79,.235)])
        spread=lerp(y,[(.93,.044),(1.19,.025),(1.305,.015),(1.43,.055),(1.61,.082)])
        arm=ramp(edge-spread,edge+spread,w)
        # The upper part of each heavy pauldron follows less of the
        # swing than the softer sleeve below it.
        arm*=1-.56*ramp(1.49,1.74,y)
        elbow=ramp(1.372,1.16,y)
        return {'Core':1-arm,'Arm'+side:arm*(1-elbow),'Elbow'+side:arm*elbow}


def royalPortrait(obj,frame=None):
    """Bake a dedicated face UV island in Blender. Keep the Tripo colour
    at the boundary and use the previous portrait for detail in the centre.
    No extra transparent geometry, texture blending or shader in the game.
    """
    if key in wulinPortraits:
        folder,cx,eye,e,nose,lip,chin,hairline,_=wulinPortraits[key]
        face=bpy.data.images.load(str(root/folder/'face.png'))
    else:
        page,cx,eye,e,nose,lip,chin,hairline,_=likeness['04' if key=='06' else key]
        face=bpy.data.images.load(str(root/'faces'/f'{page}.png'))
    width,height=face.size
    def coordinates(point):
        if not frame:return point
        x,d,h=point
        pupil,spacing,plane,tip,mouth=frame
        return x*.041/spacing,d+plane-.12,lerp(h,[
            (mouth-.06,1.73),(mouth,1.79),(tip,1.831),(pupil,1.872),(pupil+.09,1.962)])
    src=obj.data
    patch=[]
    for p in src.polygons:
        x,d,h=coordinates(p.center)
        if 1.737<h<1.949 and abs(x)<.089 and -d>.083 and p.normal.y<-.18:
            patch.append(p)
    assert len(patch)>35,len(patch)
    indices=sorted(set(i for p in patch for i in p.vertices))
    lookup={i:j for j,i in enumerate(indices)}
    temp=bpy.data.meshes.new('Face transfer')
    temp.from_pydata([src.vertices[i].co for i in indices],[],[[lookup[i] for i in p.vertices] for p in patch])
    tmp=bpy.data.objects.new('Transfer',temp)
    bpy.context.collection.objects.link(tmp)
    temp.uv_layers.new(name='Source')
    temp.uv_layers.new(name='Reference')
    temp.uv_layers.new(name='Portrait')
    mask=temp.color_attributes.new(name='Blend',type='FLOAT_COLOR',domain='POINT')
    temp.update()
    border=set()
    import collections
    edges=collections.Counter(e for p in patch for e in p.edge_keys)
    for edge,n in edges.items():
        if n==1:border.update(edge)
    def smooth(a,b,t):
        t=clamp((t-a)/(b-a),0,1)
        return t*t*(3-2*t)
    for j,i in enumerate(indices):
        x,d,h=coordinates(src.vertices[i].co)
        fade=smooth(.086,.06,abs(x))*smooth(1.75,1.792,h)*smooth(1.939,1.905,h)*smooth(.088,.121,-d)
        if key in ('50','51'):
            # Use the reconstructed cheekbones, exposed teeth and tusks.
            fade*=smooth(1.83,1.867,h)*smooth(1.918,1.895,h)
        elif frame:
            fade*=smooth(1.925,1.904,h)
            if key=='02':fade*=smooth(1.80,1.835,h)*smooth(1.915,1.90,h)
            if key=='01':fade*=smooth(1.784,1.814,h)
            if key.startswith('1'):
                # Stop short of the moustache, brows and side locks.
                if key not in {'10','13'}:
                    fade*=smooth(1.807,1.854,h)*smooth(1.924,1.893,h)
                fade*=smooth(.075,.052,abs(x))
            if key.startswith('2'):
                fade*=smooth(.079,.056,abs(x))
                if key in {'22','25','26'}:
                    fade*=smooth(1.819,1.856,h)*smooth(1.915,1.887,h)
                if key=='20':fade*=smooth(1.908,1.888,h)
            if key=='55':fade*=smooth(1.818,1.837,h)
            if key=='57':fade*=smooth(1.797,1.83,h)
        if i in border:fade=0
        mask.data[j].color=(fade,fade,fade,1)
    original=src.uv_layers.active
    for originalPoly,target in zip(patch,temp.polygons):
        for a,b in zip(originalPoly.loop_indices,target.loop_indices):
            x,d,h=coordinates(src.vertices[src.loops[a].vertex_index].co)
            v=lerp(h,[(1.72,1240),(1.765,1147),(1.79,1035),(1.831,944),(1.872,841),(1.938,663),(1.966,644)])
            u=954+lerp(h,[(1.76,2080),(1.831,2360),(1.872,2230),(1.94,2130)])*x
            if frame:
                u=cx+x*e/.041
                v=lerp(h,[(1.74,chin),(1.79,lip),(1.831,nose),(1.872,eye),(1.94,hairline or max(0,eye-1.76*e))])
            temp.uv_layers['Reference'].data[b].uv=(u/width,1-v/height)
            temp.uv_layers['Source'].data[b].uv=original.data[a].uv
            temp.uv_layers['Portrait'].data[b].uv=(.5+4.65*x,.5+4.03*(h-1.843))
    temp.uv_layers.active_index=2
    temp.uv_layers['Portrait'].active_render=True
    albedo=next(n.image for n in src.materials[0].node_tree.nodes if n.type=='TEX_IMAGE' and n.image.name.startswith('Color'))
    material=bpy.data.materials.new('Bake portrait')
    material.use_nodes=True
    tree=material.node_tree
    tree.nodes.clear()
    node=tree.nodes.new
    link=tree.links.new
    mixer=node('ShaderNodeMixRGB')
    blend=node('ShaderNodeVertexColor')
    blend.layer_name='Blend'
    link(blend.outputs[0],mixer.inputs[0])
    for socket,layer,img in [(1,'Source',albedo),(2,'Reference',face)]:
        uv=node('ShaderNodeUVMap');uv.uv_map=layer
        sampler=node('ShaderNodeTexImage');sampler.image=img
        link(uv.outputs[0],sampler.inputs[0])
        link(sampler.outputs[0],mixer.inputs[socket])
    emit=node('ShaderNodeEmission')
    link(mixer.outputs[0],emit.inputs[0])
    link(emit.outputs[0],node('ShaderNodeOutputMaterial').inputs[0])
    baked=bpy.data.images.new('Portrait '+key,width=768,height=768,alpha=False)
    target=node('ShaderNodeTexImage');target.image=baked
    tree.nodes.active=target
    temp.materials.append(material)
    bpy.ops.object.select_all(action='DESELECT')
    tmp.select_set(True)
    bpy.context.view_layer.objects.active=tmp
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.samples=1
    assert 'FINISHED' in bpy.ops.object.bake(type='EMIT',margin=5,uv_layer='Portrait')
    baked.pack()
    m=bpy.data.materials.new('Portrait '+key)
    m.use_nodes=True
    tree=m.node_tree
    shader=tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.71
    detail=tree.nodes.new('ShaderNodeTexImage');detail.image=baked
    tree.links.new(detail.outputs[0],shader.inputs['Base Color'])
    src.materials.append(m)
    for p,t in zip(patch,temp.polygons):
        p.material_index=len(src.materials)-1
        for a,b in zip(p.loop_indices,t.loop_indices):
            original.data[a].uv=temp.uv_layers['Portrait'].data[b].uv
    bpy.data.objects.remove(tmp,do_unlink=True)
    bpy.data.meshes.remove(temp)
    bpy.data.materials.remove(material)
    bpy.data.images.remove(face)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)

def tripoBody(folder,ratio,colorSize,headHeight,handEdge):
    from mathutils import Matrix
    source=root/folder/'tripo.glb'
    bpy.ops.import_scene.gltf(filepath=str(source))
    obj,=[ob for ob in bpy.context.scene.objects if ob.type=='MESH']
    mesh=obj.data
    mesh.transform(Matrix.Rotation(-pi/2,4,'Z') @ obj.matrix_world)
    obj.parent=None
    obj.matrix_world=Matrix.Identity(4)
    low=min(v.co.z for v in mesh.vertices)
    high=max(v.co.z for v in mesh.vertices)
    mesh.transform(Matrix.Scale(2.08/(high-low),4) @ Matrix.Translation((0,0,-low)))
    # UV islands were split at export. Rejoin the actual surface before
    # simplifying so there are no open cracks when the robe bends.
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000006)
    if folder=='yanluo':
        fringe=[v for v in bm.verts if 1.874<v.co.z<2.049 and -v.co.y>.155]
        bmesh.ops.delete(bm,geom=fringe,context='VERTS')
    bm.to_mesh(mesh);bm.free()
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    preserve=obj.vertex_groups.new(name='Silhouette')
    preserve.add([v.index for v in mesh.vertices if v.co.z>headHeight or
                  (.84<v.co.z<1.14 and abs(v.co.x)>handEdge)],1.0,'REPLACE')
    mod=obj.modifiers.new(name='Battle detail',type='DECIMATE')
    mod.ratio=ratio
    mod.vertex_group=preserve.name
    mod.vertex_group_factor=6
    mod.invert_vertex_group=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.vertex_groups.clear()
    mesh=obj.data
    for material in mesh.materials:
        material.name=folder+' silk and armour'
        for node in material.node_tree.nodes:
            if node.type!='TEX_IMAGE':continue
            img=node.image
            size=colorSize if img.name.startswith('Color') else 1024
            if img.size[0]>size:img.scale(size,size)
            img.pack()
    return obj

def yanluo():
    obj=tripoBody('yanluo',.55,4096,1.69,.42)
    mesh=obj.data
    # Tone down facial specular without flattening the engraved armour.
    face=mesh.materials[0].copy()
    face.name='Vermilion'
    shader=face.node_tree.nodes.get('Principled BSDF')
    for channel,value in [('Roughness',.74),('Metallic',.0)]:
        socket=shader.inputs[channel]
        for link in list(socket.links):face.node_tree.links.remove(link)
        socket.default_value=value
    mesh.materials.append(face)
    for p in mesh.polygons:
        x,d,h=p.center
        if (1.738<h<1.933 and abs(x)<.128 or .935<h<1.093 and abs(x)>.43):
            p.material_index=1
    royalPortrait(obj)
    def pivot(name,parent,x,y,z):
        p=(x*500,1000-y*500,z*500)
        bone(name,*p,parent)
        return p
    hipX,hip,kneeX,knee=fittedLegs(.269)
    pivot('Core',None,0,hip,0)
    pivot('Drape','Core',0,hip,-.03)
    pivot('Head','Core',0,1.742,.011)
    imperialCrown()
    beardStrands(mesh)
    for s,tag in [(-1,'R'),(1,'L')]:
        pivot('Arm'+tag,'Core',s*.30,1.59,.002)
        pivot('Elbow'+tag,'Arm'+tag,s*.425,1.293,-.014)
        pivot('Leg'+tag,None,s*hipX,hip,0)
        pivot('LegShin'+tag,None,s*kneeX,knee,0)
        pivot('LegFoot'+tag,None,s*.269,.117,0)
    grip=fitHands(obj,pivot)
    mesh=obj.data
    slots={name:obj.vertex_groups.new(name=name) for name in joints}
    for v in mesh.vertices:
        x,d,y=v.co
        weights=handWeights(x,y,-d) or royalSkin(x,y,-d)
        assert abs(sum(weights.values())-1)<1e-6 and min(weights.values())>=0
        assert sum(a>0 for a in weights.values())<=4
        for name,value in weights.items():
            if value>0:slots[name].add([v.index],value,'REPLACE')
    start=len(points)
    imperialStaff(*grip)
    fitWeapon(start)
    return obj

def blendRoyalHair(model,skin=royalSkin):
    # Follow the same neck/chest blend as the surface under each strand.
    slots={n:model.vertex_groups.new(name=n) for n in ('Core','Spine') if n in joints}
    for i in groups['Head']:
        x,d,y=points[i]
        weights=skin(x,y,-d)
        for name,slot in slots.items():
            if weights.get(name):slot.add([i],weights[name],'REPLACE')
        model.vertex_groups['Head'].add([i],1-sum(weights.get(n,0) for n in slots),'REPLACE')
