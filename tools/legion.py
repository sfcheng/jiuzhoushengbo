"""Run Blender -b --factory-startup --python-exit-code 1 -P tools/legion.py -- [unit IDs].
Rebuilds the packed Blender sources and web GLBs. Coordinates in half mm x4,
Y down, Z towards the viewer. Source plates are measured on a 275-wide grid.
"""
import bpy, bmesh, json, random, sys, math
import numpy as np
from mathutils import Vector as V
from math import pi,tau,sin,cos,sqrt,exp
from pathlib import Path
from functools import lru_cache
base=Path(__file__).resolve().parent
root=base.parent/'assets'/'legion'
def clamp(x,l,h):return max(l,min(x,h))
def lerp(x,anchors):
    for (a,u),(b,v) in zip(anchors,anchors[1:]):
        if x<=b:return u+(v-u)*clamp((x-a)/(b-a),0,1)
    return anchors[-1][1]
def mat(name,color,metal=0,rough=.65,paint=False,image=None):
    m=bpy.data.materials.new(name);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    rgba=[(x/255.)**2.2 for x in bytes.fromhex(color)]+[1.]
    bs.inputs['Base Color'].default_value=rgba
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    if paint:
        img=m.node_tree.nodes.new('ShaderNodeTexImage');img.image=image if image is not None else atlas
        m.node_tree.links.new(img.outputs[0],bs.inputs['Base Color'])
    if name=='Jewel':
        bs.inputs['Emission Color'].default_value=rgba
        bs.inputs['Emission Strength'].default_value=.55
    mats.append(m)
    return len(mats)-1

def vertex(p):
    x,y,z=p
    i=len(points);points.append((x*.002,-z*.002,(1000-y)*.002))
    groups.setdefault(joint,[]).append(i)
    return i
def poly(ids,m,uv=None):
    faces.append(ids);material.append(m)
    tex.extend([(x/W,1-y/H) for x,y in uv] if uv else [(0.,0.)]*len(ids))

def shell(rows,m,uv=None,n=24,deform=None):
    """Capped sections. Each face projects to its own elevation at UV seams."""
    rings=[]
    for y,c,w,z,d in rows:
        row=[]
        for i in range(n):
            a=i*tau/n
            p=(c+w*sin(a),y,z+d*cos(a))
            if deform:p=deform(*p,a)
            row.append((vertex(p),p))
        if rings:
            for i in range(n):
                a=(i-.5)*tau/n
                pair=[rings[-1][i-1],row[i-1],row[i],rings[-1][i]]
                poly([j for j,p in pair],m,[uv(*p,a) for j,p in pair] if uv else None)
        rings.append(row)
    for row in [rings[0],rings[-1]]:
        poly([j for j,p in row],m,[uv(*p,0) for j,p in row] if uv else None)
def orb(c,size,m,uv=None,n=12,h=7):
    x,y,z=c;w,r,d=size
    shell([(y-r*cos(a),x,w*sin(a),z,d*sin(a)) for a in [.026+(pi-.052)*i/h for i in range(h+1)]],m,uv,n)
def tube(path,m,n=8,project=None,flat=1):
    prev=None;u=None
    for i,pt in enumerate(path):
        p=V(pt[:3]);r=pt[3]
        tangent=V(path[min(i+1,len(path)-1)][:3])-V(path[max(0,i-1)][:3])
        v=tangent.normalized()
        if u is None or abs(u.dot(v))>.996:u=V((0,0,1)) if abs(v.z)<.95 else V((1,0,0))
        u=(u-v*u.dot(v)).normalized()
        w=v.cross(u);cur=[]
        for j in range(n):
            a=tau*j/n;b=p+u*(r*cos(a)*flat)+w*(r*sin(a))
            cur.append((vertex(b),project(b,i,a) if project else (0,0)))
        if prev:
            for j in range(n):
                pair=[prev[j-1],prev[j],cur[j],cur[j-1]]
                poly([k for k,t in pair],m,[t for k,t in pair])
        if i==0 or i==len(path)-1:poly([k for k,t in cur],m,[t for k,t in cur])
        prev=cur
def ring(x,y,z,w,h,r,m,vertical=False,n=24):
    tube([(x+w*cos(a),y+h*sin(a)*vertical,z+h*sin(a)*(not vertical),r) for a in [tau*i/n for i in range(n+1)]],m,6)
def lock(x,y,z,X,Y,Z,w,m):
    tube([(x,y,z,w*.54),((x+X)/2,(y+Y)/2,(z+Z)/2+w*.42,w),(X,Y,Z,.38)],m,6,flat=.59)
def bone(name,x,y,z,parent=None):
    global joint
    joint=name
    joints[name]=(parent,x,y,z)
def export(body=None):
    mesh=bpy.data.meshes.new('Rank'+key)
    mesh.from_pydata(points,[],faces);mesh.update()
    for m in mats:mesh.materials.append(m)
    for p,i in zip(mesh.polygons,material):p.material_index=i;p.use_smooth=True
    layer=mesh.uv_layers.new()
    layer.data.foreach_set('uv',np.asarray(tex,dtype=np.float32).ravel())
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh);bm.free()
    model=bpy.data.objects.new('Unit'+key,mesh);bpy.context.collection.objects.link(model)
    rig=bpy.data.armatures.new('Rig'+key)
    arm=bpy.data.objects.new('Formation',rig);bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm;arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(parent,x,y,z) in joints.items():
        b=rig.edit_bones.new(name);b.head=(x*.002,-z*.002,(1000-y)*.002);b.tail=b.head+V((0,0,.1))
        if parent:b.parent=rig.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    for name,indices in groups.items():
        model.vertex_groups.new(name=name).add(indices,1,'REPLACE')
    assert sum(map(len,groups.values()))==len(points) and set(groups)<=set(joints)
    if key=='15':
        # Blend the whisk across both bends so the fibres stay continuous.
        for n in (0,1):
            prior=model.vertex_groups['Silk'+str(n)]
            following=model.vertex_groups['Silk'+str(n+1)]
            for j,i in enumerate(groups[following.name]):
                weight=max(0,1-(j//5%7+1)/6)
                if weight:
                    prior.add([i],weight,'REPLACE')
                    following.add([i],1-weight,'REPLACE')
    if body is None and key=='24':
        balanceCheek(mesh)
        for i,leg,weight in clothWeights:
            model.vertex_groups[leg].add([i],weight,'REPLACE')
            model.vertex_groups['Core'].add([i],1-weight,'REPLACE')
    if body is not None:
        if key=='56':blendRoyalHair(model)
        if key in daoBeards or key in {'01','02','55'}:blendRoyalHair(model,tripoSkin)
        # Keep the imported body's UVs, split normals and interpolated skin.
        # Attach the rigid weapon to the same skin as the character.
        bpy.ops.object.select_all(action='DESELECT')
        body.select_set(True);model.select_set(True)
        bpy.context.view_layer.objects.active=body
        if points:
            bpy.ops.object.join()
        else:
            bpy.data.objects.remove(model,do_unlink=True)
            bpy.data.meshes.remove(mesh)
        model=body;mesh=model.data
        model.name='Unit'+key;mesh.name='Rank'+key
    elif key in likeness:toneSkin(mesh)
    if body is None and (key in portraitUnits or key in likeness):
        # Transfer the neck's influence gradually from the skull to the chest.
        for i,weight in neckWeights.items():
            model.vertex_groups['Core'].add([i],weight,'REPLACE')
            model.vertex_groups['Head'].add([i],1-weight,'REPLACE')
    if key in portraitUnits:
        if body is not None:wulinExpression(model,len(points))
        model.shape_key_add(name='Basis')
        for name,deltas in portraitKeys.items():
            shape=model.shape_key_add(name=name,from_mix=False)
            for i,(dx,dy,dz) in deltas.items():
                shape.data[i].co+=V((dx*.002,-dz*.002,-dy*.002))
    model.parent=arm;model.modifiers.new('Game rig','ARMATURE').object=arm
    rig.display_type='STICK'
    bpy.context.view_layer.objects.active=model;model.select_set(True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/(key+'.blend')),compress=True)
    morph_options={'export_try_sparse_sk':True,'export_morph_normal':False} if key in portraitUnits else {}
    if body is None and (key=='24' or key in likeness):
        morph_options.update(export_vertex_color='NAME',export_vertex_color_name='Cheek',export_all_vertex_colors=False)
    bpy.ops.export_scene.gltf(filepath=str(root/(key+'.glb')),export_format='GLB',export_image_format='JPEG',export_image_quality=97 if key in portraitUnits else 94,export_animations=False,export_yup=True,export_skins=True,export_influence_nb=4,**morph_options)
    print('EXPORTED',key,len(mesh.vertices),'verts',len(mesh.loop_triangles),'triangles',flush=True)

# Rows give front, profile and rear centre lines, top, eyes, waist, fist, soles,
# cheek radius, centre of fist relative to front centre, headpiece height.
guides={
'00':(51,135,223,2,14,71,95,189,7.8,34,0),
'01':(51,136,223,195,207,277,296,407,8.3,36,0),
'02':(51,135,223,1,20,70,96,194,8,40,47),
'03':(51,135,222,198,210,265,292,409,9,40,0),
'04':(51,136,223,3,14,69,91,185,7,34,0),
'05':(51,137,223,192,217,269,295,409,7.1,36,75),
}

guides.update({
'06':(51,136,224,1,19,73,99,185,9,35,34),
'10':(51,135,224,191,208,263,293,407,7.8,34,24),
'11':(51,135,224,1,19,81,103,201,7.5,37,48),
'12':(51,135,224,207,222,287,307,408,8.5,41,21),
'15':(51,136,224,3,17,66,93,185,7.2,35,29),
'16':(51,135,224,189,219,271,297,407,7.4,34,104),
})

heavy={'02','03','12','22','25','30','31','34','50','51','53'}
robes={'01','04','05','06','14','15','16','32','33','35','54','57','55','56'}
female={'05','21','23','32','33','35'}
animals={'30','31','34','53'}

def human():
    global joint
    fx,sx,bx,top,eyes,belt,fist,sole,cheek,hand,cap=guides[key]
    bulky=key in heavy
    long=key in robes
    lady=key in female
    animal=key in animals
    # Find silhouette intervals on each scanline. Keep sleeve, hem and boot
    # samples inside their own island even when a hand is clear of the hip.
    @lru_cache(None)
    def intervals(row,center,sign):
        scale=atlas.size[0]/W
        xx=np.arange(0,round(45*scale))
        line=foreground[row,np.clip(round(center*scale)+sign*xx,0,atlas.size[0]-1)]
        edges=np.flatnonzero(np.diff(np.r_[False,line,False])).reshape(-1,2)
        return [(a/scale,b/scale) for a,b in edges if b-a>=scale*2.3]
    def pick(center,offset,y,part='body',local=0):
        s=1 if offset>0 else -1
        spans=intervals(round(y*atlas.size[0]/W),center,s)
        if not spans:return center+offset,y
        if part=='arm':
            lo,hi=spans[-1]
            lo=max(lo,hi-(15 if long else 14 if bulky else 10))
            v=lo+(hi-lo)*clamp(.5+.41*local,.14,.86)
        elif part=='foot':
            lo,hi=min(spans,key=lambda p:abs((p[0]+p[1])*.5-hand*.53))
            lo=max(lo,hi-16)
            v=lo+(hi-lo)*clamp(.5+.31*local,.19,.81)
        else:
            # Light silk can be the same value as the paper. Never collapse
            # interior pattern islands to a single UV.
            hi=spans[-1][1]
            v=min(abs(offset),max(hi-1,6))
        return center+s*v,y
    plate=armor if bulky or key in {'14','16','33','56'} else silk
    bulk=1.23 if key in {'31','34'} else 1.12 if bulky else .92 if lady else 1
    C=(115 if animal else 102)*bulk
    A=(128 if animal else 112)*bulk
    B=A+49
    F=B+46
    R=81*bulk
    # Joint locations do not depend on the silhouette of the headdress.
    def Y(y):
        return lerp(y,[(16-cap,top+1.2),(92,eyes),(151,eyes+cheek*(1.22 if animal else 1.45)),(414,belt),(536,fist),(1000,sole-1)])
    def front(x,y,z,a):
        return pick(fx if cos(a)>0 else bx,x*(1 if cos(a)>0 else -1)*(sole-belt)/610,Y(y))
    def torso(x,y,z,a):
        if not animal:y=lerp(y,[(145,171),(178,202),(270,270)]) if y<270 else y
        if abs(cos(a))<.45:return pick(sx,-z*.137,Y(y))
        return front(.89*x,y,z,a)
    def fold(x,y,z,a):
        f=(1+(.028+.021*sin(a*3))*sin(13*a+y*.004)+.014*cos(23*a-y*.007))
        if not animal and y<177:
            v=max(0,cos(a))**5*(177-y)/32
            y+=24*v
            z+=8*v
        return x*f,y,z*f
    bone('Core',0,540,0)
    if animal:collar=[(122,0,43,0,42),(155,0,52,0,51)]
    else:
        collar=[(146,0,25,0,27),(145,0,35,0,37),(158,0,46,0,49)]
        for y,w,d,r in [(145,35,37,1.7),(158,46,49,1)]:
            tube([(*fold(w*sin(a),y,d*cos(a),a),r) for a in [i*tau/64 for i in range(65)]],trim,6)
    shell(collar+[(177,0,C*.96,0,64),(213,0,C*1.16,0,79),
            (265,0,C*1.09,5,89*bulk),(319,0,C,4,86*bulk),(383,0,C*.84,0,74*bulk),(433,0,C*.85,0,73*bulk),(498,0,C,0,88*bulk),(543,0,C,0,91*bulk)],plate,torso,40,fold)
    # Belt, enamel badge and nested skirt. Each robe has its own fluted hem.
    if key not in {'00','01','04','05','06','32','35'}:
        for y in (392,437):ring(0,y,0,C*.905,78*bulk,2.1,trim)
        orb((0,413,78*bulk),(31,26,9),armor,front,20,9)
        ring(0,413,83*bulk,29,24,2,trim,True)
    end=938 if long else 701 if bulky else 612
    if key in {'11','13','24','25','26'}:end=787
    width=(173 if long else 152)*bulk
    def skirt(x,y,z,a):
        u=(y-436)/(end-436)
        return fold(x,y+u**3*(9*sin(5*a)+13*cos(2*a)),z,a)
    def hem(x,y,z,a):
        if abs(cos(a))<.53:return pick(sx,-z*.11,Y(y))
        return front(x*(.726 if long else .75),y,z,a)
    shell([(436,0,C*.86,0,78*bulk),(486,0,C*1.03,0,95*bulk),(531,0,C*1.19,0,103*bulk),
           ((end+540)/2,0,width*.95,0,116*bulk),(end-26,0,width*.99,0,127*bulk),(end,0,width,0,130*bulk)],plate,hem,64,skirt)
    if bulky and key!='03':
        for i in range(4):
            u=(i+1)/4;y=457+(end-457)*u;w=C+u*(width-C)+6
            d=(100+34*u)*bulk
            shell([(y-78,0,w-12,0,d-9),(y-5,0,w+4,0,d+4),(y,0,w+3,0,d+4)],armor,hem,32)
            ring(0,y,0,w+4,d+4,1.8,trim)
    if long or bulky:
        tab=[(437,0,36,80*bulk,4),(500,0,48,109*bulk,6),(end-40,0,58,143*bulk,6),(end+9,0,52,145*bulk,5)]
        shell(tab,plate,front,20,lambda x,y,z,a:(x,y+16*(1-abs(x)/54) if y>end else y,z))
        for s in [-1,1]:tube([(x+s*w,y,z,1.4) for y,x,w,z,d in tab],trim)
    # The elders' robe plates already carry their full strings of beads.
    if key in {'00','03'}:
        necklace=[(73*cos(a),177+139*sin(a),43+61*sin(a),1.6) for a in [pi*j/22 for j in range(23)]]
        tube(necklace,wood)
        for x,y,z,r in necklace:orb((x,y,z),(9,9,9),wood)
        orb((0,342,102),(16,22,9),trim)
    if key in {'05','06','16','04'}:
        for r in [138,155]:ring(0,98,-139,r,r,3,trim,True,48)
        for i in range(24):
            a=i*tau/24
            lock(146*cos(a),98+146*sin(a),-139,176*cos(a),98+176*sin(a),-138,7,gold)
    if key in {'05','06'}:
        for i in range(12):
            a=i*tau/12
            tube([(0,960,0,22),(128*cos(a),947,128*sin(a),53),(188*cos(a),885,188*sin(a),1)],rose if key=='05' else gold,10,flat=.56)
    if key=='35':
        for i in range(-4,5):
            a=i*.30
            path=[]
            for j in range(13):
                t=j/12
                path.append((sin(a)*(120+308*t)+24*sin(6*t),595-539*cos(a)*t+125*sin(t*pi),-65-152*sin(t*pi*.76)-100*t,2+62*sin(t*pi)**.63))
            tube(path[:10],white,13)
            tube(path[-4:],rose,13)
            for j in range(3,11):
                x,y,z,r=path[j]
                for k in range(9):
                    u=k*tau/9+random.random()*.38
                    lock(x+r*cos(u)*.73,y,z+r*sin(u)*.73,x+sin(a)*52+r*cos(u),y-cos(a)*78,z+r*sin(u),12,white if j<9 else rose)
    if key=='33':
        for s in (-1,1):
            for i in range(4):
                x=240+i*43;y=-4+i*128
                tube([(s*73,265+i*56,-74,30),(s*x,y,-157,14),(s*(x+74),y+212,-95,9),(s*(x+43),y+371,24,1)],iron,9)
                orb((s*x,y,-157),(16,26,16),jade)
    # Face uses its own landmarks and profile. Relief for brow, nose and lips.
    bone('Head',0,152,3,'Core')
    if not animal:
        skin,skinSample=rankPortrait(cap,plate,bulky,lady)
    else:
        hw={'31':114,'34':101,'53':73,'30':82}[key]
        def portrait(x,y,z,a):
            if abs(cos(a))<.44:return pick(sx,-z*cheek/(hw*1.36),Y(y))
            return pick(fx if cos(a)>0 else bx,x*cheek/hw*(.944 if cos(a)>0 else -.87),Y(y))
        head=[(16,.19,-4,.31),(20,.51,-4,.59),(32,.76,-5,.83),(51,.93,-5,1.04),(76,1,-4,1.1),(87,.993,-4,1.1),(94,.986,-3,1.07),(101,.979,-1,1.09),(110,.93,0,1.09),(116,.894,3,1.02),(123,.83,5,.965),(128,.80,6,.94),(137,.70,11,.84),(146,.49,19,.69),(152,.25,27,.42)]
        shell([(y,0,hw*w,z,hw*d) for y,w,z,d in head],silk,portrait,40)
        muzzle={'53':123,'31':62,'34':79,'30':99}[key]
        def snout(x,y,z,a):return pick(fx,x*cheek/hw,Y(clamp(y,83,148)))
        if key=='31':
            orb((0,130,71),(110,48,62),silk,snout,32,14)
            tube([(105*sin(a),130+6*cos(a),72+63*cos(a),3) for a in [j*.1 for j in range(-13,14)]],wood)
        elif key=='53':
            shell([(81,0,53,62,49),(122,0,48,111,54),(172,0,46,143,51),(199,0,38,149,41),(211,0,26,139,31)],silk,snout,24)
            for s in (-1,1):
                orb((s*26,177,184),(10,13,9),black)
                tube([(s*59,74,36,4),(s*51,127,119,4),(s*36,151,177,4),(0,151,190,4)],gold)
        else:
            orb((0,133,68),(hw*.57,36,muzzle),silk,snout,26,12)
            orb((0,117,65+muzzle),(27,16,13),black)
            for s in [-1,1]:
                lock(s*28,137,52+muzzle,s*27,165,59+muzzle,6,white)
        for s in [-1,1]:
            if key=='34':orb((s*75,41,0),(27,28,17),black)
            elif key!='31':lock(s*52,69,0,s*84,-29,0,27,black)
            if key=='31':
                orb((s*59,69,95),(33,32,28),silk,snout)
                orb((s*59,66,117),(19,19,10),gold)
                orb((s*59,66,124),(9,14,6),black)
        beastPortrait(hw)
    for s,label in [(-1,'R'),(1,'L')]:
        bone('Arm'+label,s*A,211,0,'Core')
        def sleeve(x,y,z,a):
            cx=lerp(y,[(179,A),(361,B),(526,F)])
            u=lerp(y,[(170,.48),(250,.78),(365,.9),(525,1)])
            offset=s*(hand*u+(abs(x)-cx)*.117)
            return pick(fx if cos(a)>0 else bx,offset if cos(a)>0 else -offset,Y(clamp(y,193,509)),'arm',(abs(x)-cx)/50)
        def arm(rows,m):
            size=bulk*(.86 if lady and not bulky else 1)
            shell([(y,s*x,w*size,z,d*size) for y,x,w,z,d in rows],m,sleeve,24)
        arm([(174,A-18,26,0,30),(194,A,52,0,57),(234,A+9,55,0,58),(297,B-19,46,1,47),(372,B,37,2,39)],plate)
        if bulky:
            for i in range(3):
                x=s*(A+8+i*11);y=181+i*33;w=(58-i*2)*bulk
                shell([(y-22,x-s*18,w*.5,0,w*.7),(y,x,w*.9,0,w),(y+32,x,w,0,w*1.17)],armor,sleeve)
                ring(x,y+32,0,w,w*1.17,2.6,trim)
                for j in range(6):
                    a=j*pi/6
                    orb((x+s*w*sin(a),y+21,w*1.11*cos(a)),(3,3,3),gold,n=6,h=4)
        bone('Elbow'+label,s*B,361,0,'Arm'+label)
        r=55 if long else 31
        arm([(331,B-8,38,0,41),(363,B,44,1,47),(405,B+12,45,5,48),(472,F-6,r,16,r+6),(495,F,r,23,r+7)],plate)
        ring(s*F,490,22,r*bulk,(r+7)*bulk,2,trim)
        if long:
            shell([(398,s*(F-26),29,-21,29),(491,s*F,50,-18,59),(573,s*(F-5),40,-49,48),(676,s*(F-9),14,-76,23)],silk,sleeve)
            tube([(s*(F+40),482,53,2),(s*(F+43),522,-10,2),(s*(F+27),581,-46,2),(s*(F+4),672,-82,2)],trim)
            ring(s*A,224,0,51*bulk,60*bulk,2,trim)
            for i in range(3):
                orb((s*(A+i*8),224+11*i,60*bulk),(5,7,5),trim)
        def palm(x,y,z,a):return fx+s*hand+(x-s*F)*.096,fist+(y-532)*.101
        if animal:
            orb((s*F,525,37),(29,39,34),silk,palm,16,9)
            for i in range(4):orb((s*(F-17+i*11),535,62),(8,17,11),silk,palm,9,5)
            orb((s*(F-21),520,62),(11,20,11),silk,palm)
        else:rankHand(s,F,skin,skinSample)
        if s==1:
            bone('Grip',F,530,43,'ElbowL')
            weapon(F,530,43)
        if s==-1 and key=='22':shield(-F,529,73)
        def boot(x,y,z,a):
            u=s*(min(hand*.57,19)+(abs(x)-R)*.117)
            return pick(fx if cos(a)>0 else bx,u if cos(a)>0 else -u,Y(min(y,983)),'foot',(abs(x)-R)/51)
        bone('Leg'+label,s*R,540,0)
        shell([(521,s*R,47,0,49),(595,s*R,65,0,71),(697,s*R,64,0,64),(763,s*R,41,0,43),(785,s*R,32,0,36)],silk,boot)
        bone('LegShin'+label,s*R,755,0)
        shell([(717,s*R,37,0,41),(759,s*R,49,0,58),(806,s*R,50,0,54),(903,s*R,33,0,40),(962,s*R,39,0,45)],plate,boot)
        if not long:
            for y,w in [(782,51),(803,52),(909,36)]:ring(s*R,y,0,w,w+4,2,trim)
        bone('LegFoot'+label,s*R,941.5,0)
        shell([(909,s*R,32,0,39),(945,s*R,39,20,62),(965,s*R,46,29,85),(996,s*R,47,28,88)],silk,boot)
        ring(s*R,994,28,47,88,5,wood)


guides.update({
'13':(52,135,223,1,18,69,99,195,7.3,33,32),
'14':(51,134,224,199,221,273,301,410,7.5,36,59),
'20':(52,135,222,2,17,75,99,194,8,35,18),
'21':(51,137,224,199,218,272,301,409,7.4,36,36),
'22':(50,135,225,2,21,77,98,189,7,37,50),
'24':(49,133,225,1,17,68,94,192,7.5,30,34),
'25':(50,134,225,194,219,271,297,410,7.8,36,72),
})
guides.update({
'26':(50,135,224,3,18,69,94,190,7,34,26),
'30':(51,135,224,1,19,78,102,199,12,38,20),
'31':(49,135,224,210,217,280,303,406,20,41,0),
'32':(50,135,224,194,211,258,289,409,7,34,18),
'33':(52,135,224,4,29,86,103,198,6.7,33,73),
'34':(52,135,224,209,225,285,307,410,13,42,0),
'35':(50,135,224,4,25,69,95,201,6.9,34,44),
'50':(50,135,224,206,229,281,304,408,7.7,34,61),
'51':(49,134,224,1,16,76,99,189,8.5,38,20),
'53':(49,135,224,195,216,287,307,407,9.8,38,45),
'54':(52,137,222,1,35,80,108,201,6.7,34,103),
'57':(52,137,222,207,239,286,313,408,6.7,34,103),
'55':(50,134,224,2,21,80,101,190,8,37,46),
'56':(50,134,224,201,218,286,308,409,8.5,40,39),
})
def run_code(name):
    path=base/name
    exec(compile(path.read_text(encoding='utf-8-sig'),str(path),'exec'),globals())
run_code('armory.py')
portraitUnits={'23':'archer','24':'swordsman'}
run_code('portrait.py')
for script in portraitUnits.values():run_code(script+'.py')
run_code('effigies.py')
run_code('yanluo.py')
run_code('court.py')
run_code('dharma.py')
run_code('kunlun.py')
run_code('kunlun_grip.py')
run_code('wulin.py')
run_code('beasts.py')
run_code('spirits.py')
if (base/'chimeras.py').exists():run_code('chimeras.py')
selection=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for index,ids,_ in json.loads((root/'plates.json').read_text('utf-8-sig'))+[(None,['52'],None)]:
    for key in ids:
        if selection and key not in selection:continue
        # Preserve the two independently authored, opposite-handed wardens.
        # Their existing .blend files are the sources for this paired rig.
        if key in {'54','57'}:
            bpy.ops.wm.open_mainfile(filepath=str(root/(key+'.blend')),load_ui=False)
            bpy.ops.export_scene.gltf(filepath=str(root/(key+'.glb')),export_format='GLB',export_image_format='JPEG',export_image_quality=94,export_animations=False,export_yup=True,export_skins=True,export_influence_nb=4)
            continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        random.seed(int(key)+932)
        mats=[];points=[];faces=[];tex=[];material=[];groups={};joints={}
        if key=='36':
            W=H=1
            export(nineSerpents())
            continue
        if key in beastProfiles:
            W=H=1
            export(ancientBeast())
            continue
        if key in {'04','05'}:
            W=H=1
            export(skyUnit())
            continue
        if key=='56' or key in tripoProfiles:
            W=H=1
            export(yanluo() if key=='56' else tripoUnit())
            continue
        atlas=bpy.data.images.load(str(root/(portraitUnits[key]+'/turnaround.png' if key in portraitUnits else str(index)+'.png')))
        W=1536 if key in portraitUnits else 275 if len(ids)==2 else 460
        H=atlas.size[1]*W/atlas.size[0]
        atlas.pack()
        pixels=np.empty(atlas.size[1]*atlas.size[0]*4,np.float32)
        atlas.pixels.foreach_get(pixels)
        pixels=pixels.reshape(atlas.size[1],atlas.size[0],4)[::-1,:,:3]
        foreground=(pixels.mean(axis=2)<.67)|(np.ptp(pixels,axis=2)>.045)|(pixels.mean(axis=2)>.87)
        silk=mat('Silk','ffffff',0,.79,True)
        armor=mat('Relief','ffffff',.23,.48,True)
        gold=mat('Bronze','ad7938',.56,.39)
        trim=mat('Gilt','e5b76b' if key not in {'50','53','54','57','21','22','24','33','46'} else '99aabe',.48,.33)
        iron=mat('Onyx','343039',.45,.41)
        steel=mat('Steel','ccd6e1',.52,.3)
        wood=mat('Wood','62321c')
        black=mat('Ink','211b21')
        rose=mat('SilkThread','dc8496' if key in {'04','05','35'} else 'a01b24')
        jade=mat('Jewel','ff5721' if key in animals or key in {'44','56'} else '32a994')
        white=mat('Pearl','eadccb')
        if key=='23':archer()
        elif key=='24':swordsman()
        elif len(ids)==2:human()
        else:beast()
        export()
