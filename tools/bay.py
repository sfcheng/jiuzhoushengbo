"""Fit the Tripo bay to the existing game-space gallop.
blender -b --factory-startup --python-exit-code 1 -P tools/bay.py
"""
from pathlib import Path
from math import pi
import bpy
from mathutils import Matrix, Vector

folder=Path(__file__).resolve().parents[1]/"assets"/"bay"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(folder/"tripo.glb"))
horse,=[obj for obj in bpy.context.scene.objects if obj.type=='MESH']
mesh=horse.data
mesh.transform(Matrix.Rotation(-pi/2,4,'Z') @ horse.matrix_world)
horse.matrix_world=Matrix.Identity(4)
def xyz(v):
    return v.co.x,v.co.z,-v.co.y

def smooth(a,b,t):
    u=min(1,max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)

# The seat lies at y=1.57 in game space. The Tripo source has a small
# fore/aft offset between its feet and the centres of the carpal joints.
feet=min(v.co.z for v in mesh.vertices)
mesh.transform(Matrix.Translation((0,-.022,0)) @ Matrix.Scale(2.64,4) @ Matrix.Translation((0,0,-feet)))
joints={'Barrel':(0,1.08,0),'Poll':(0,1.42,.55),'Plume':(0,1.401,-.789)}
for side,s in [('R',-1),('L',1)]:
    for name,d in [('Fore',1),('Hind',-1)]:
        for label,h in [('',1.08),('Shin',.541),('Foot',.063)]:
            joints[name+side+label]=(s*.184,h,d*.548)

def components(verts,points):
    # Tripo duplicates vertices at UV seams. Join coincident vertices before
    # flooding so thin wisps on the near side of the hocks stay with the tail.
    parent=list(range(len(points)))
    def find(i):
        while i!=parent[i]:
            parent[i]=parent[parent[i]]
            i=parent[i]
        return i
    def join(i,j):
        parent[find(i)]=find(j)
    seen={}
    for i in verts:
        key=tuple(round(v,5) for v in points[i])
        join(i,seen.setdefault(key,i))
    for edge in mesh.edges:
        a,b=edge.vertices
        if a in verts and b in verts:
            join(a,b)
    islands={}
    for i in verts:
        islands.setdefault(find(i),[]).append(i)
    return sorted(islands.values(),key=len,reverse=True)

bind=[xyz(v) for v in mesh.vertices]
lower=components({i for i,p in enumerate(bind) if p[1]<1.35},bind)
plume=set(next(indices for indices in lower if min(bind[i][2] for i in indices)<-1.2))

def weights(index,x,y,z):
    # Part the tail from the hind legs and fade it into the dock.
    if index in plume or (y>=1.35 and z<-.91):
        w=smooth(1.57,1.19,y)*max(smooth(1.35,1.24,y),smooth(-.91,-1.04,z))
        return {'Barrel':1-w,'Plume':w}
    if y>1.21 and z>.08:
        w=smooth(1.48,1.79,y+.41*(z-.48))*smooth(.12,.37,z)
        return {'Barrel':1-w,'Poll':w}
    front=z>0
    outside=max(smooth(.29,.53,abs(z)),smooth(.98,.81,y)*smooth(.31,.433,abs(z)))
    # The midline must not split when opposite legs swing past one another.
    leg=outside*smooth(1.31,.76,y)*max(smooth(.016,.169,abs(x)),smooth(.98,.8,y))
    name=('Fore' if front else 'Hind')+('L' if x>0 else 'R')
    shin=smooth(.64,.45,y)
    foot=smooth(.228,.082,y)
    return {'Barrel':1-leg,name:leg*(1-shin),name+'Shin':leg*(shin-foot),name+'Foot':leg*foot}

# Align each pastern and hock with the IK bind line without shifting the
# shoulders, saddle or dock. Use original positions for segmentation.
for v,(x,y,z) in zip(mesh.vertices,bind):
    if v.index in plume or abs(z)<.26 or y>=1.14:
        continue
    front=z>0
    s=1 if x>0 else -1
    taper=smooth(1.14,.6,y)*smooth(.26,.433,abs(z))*max(smooth(.016,.14,abs(x)),smooth(.98,.8,y))
    reach=smooth(.59,.09,y)
    if front:
        v.co.z-=.027*smooth(.4,.13,y)
        dz=.032-.039*reach
        dx=.06-.022*reach
    else:
        dz=.166-.086*reach
        dx=.008-.045*reach
    v.co.x+=s*dx*taper
    v.co.y-=dz*taper

horse.name="Bay"
mesh.name="Tripo bay"
mesh.update()
for mat in mesh.materials:
    for node in mat.node_tree.nodes:
        if node.type!='TEX_IMAGE':
            continue
        image=node.image
        if not image.name.startswith("Color") and image.size[0]>2048:
            image.scale(2048,2048)
            image.pack()
arm=bpy.data.armatures.new("Gallop")
rig=bpy.data.objects.new("Mount",arm)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
for name,(x,y,z) in joints.items():
    bone=arm.edit_bones.new(name)
    bone.head=Vector((x,-z,y))
    bone.tail=bone.head+Vector((0,0,.09))
bpy.ops.object.mode_set(mode='OBJECT')
groups={name:horse.vertex_groups.new(name=name) for name in joints}
for vertex in mesh.vertices:
    for name,amount in weights(vertex.index,*bind[vertex.index]).items():
        if amount>0:
            groups[name].add([vertex.index],amount,'REPLACE')
horse.parent=rig
horse.modifiers.new(name='Gallop',type='ARMATURE').object=rig
bpy.ops.export_scene.gltf(filepath=str(folder/'gallery.glb'),export_format='GLB',
    export_image_format='JPEG',export_jpeg_quality=91,export_tangents=True,
    export_animations=False,export_cameras=False,export_lights=False)
