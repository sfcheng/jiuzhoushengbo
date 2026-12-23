"""Compile the remaining Tripo cast for both offline and browser builds.
blender -b --factory-startup --python-exit-code 1 -P tools/roster.py
Pass a subset of asset keys after -- to build individual models.
"""
import sys
from pathlib import Path
from math import pi
import numpy as np
import bpy
from mathutils import Matrix, Vector

ASSETS=Path(__file__).resolve().parents[1]/'assets'
# Target height, centre offset, lateral boot centre, finger height, wrist x.
RIDERS={
    'xuanzhao': (1.78,.008,.191,.68,.387),
    'yunxu': (1.86,.009,.17,.71,.347),
    'feiyue': (1.84,.012,.124,.746,.321),
    'canglan': (1.88,.012,.167,.708,.36),
    'yinming': (1.875,.006,.143,.702,.338)
}
# Source saddle z and height above paws, side-to-side scale, longitudinal
# scale, tail boundary and front/rear ankle and knee centres in source space.
MOUNTS={
    'hound':(-.008,.576,2.39,2.68,[-.335,-.315,-.288,-.293,-.318],(.211,.19,.104),(-.244,-.234,.119)),
    'qilin':(.072,.486,2.9,2.85,[-.2,-.184,-.172,-.177,-.172],(.303,.292,.069),(-.1,-.11,.08)),
    'fox':(.091,.491,2.96,3.16,[-.172,-.121,-.109,-.126,-.161],(.269,.261,.066),(-.072,-.077,.065)),
    'stag':(-.063,.591,2.69,2.67,[-.6]*5,(.127,.113,.064),(-.291,-.315,.088)),
    'lion':(-.032,.515,2.53,2.59,[-.354,-.347,-.333,-.322,-.315],(.234,.223,.101),(-.271,-.263,.112)),
}

def point(x,y,z):
    return Vector((x,-z,y))

def smooth(a,b,t):
    u=max(0,min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)

def load(key,is_rider):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS/key/'tripo.glb'))
    obj,=[o for o in bpy.context.scene.objects if o.type=='MESH']
    obj.name=key
    mesh=obj.data
    mesh.name=key
    mesh.transform(Matrix.Rotation(-pi/2,4,'Z') @ obj.matrix_world)
    obj.matrix_world=Matrix.Identity(4)
    bpy.context.view_layer.objects.active=obj
    # Keep the face and cloth silhouette detailed and reduce geometry bandwidth.
    mod=obj.modifiers.new(name='Game resolution',type='DECIMATE')
    mod.ratio=.43 if is_rider else .48
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh=obj.data
    mesh.transform(Matrix.Translation((0,0,-min(v.co.z for v in mesh.vertices))))
    for mat in mesh.materials:
        for node in mat.node_tree.nodes:
            if node.type=='TEX_IMAGE':
                img=node.image
                size=2048 if img.name.startswith('Color') else 1024
                if img.size[0]>size:
                    img.scale(size,size)
                    img.pack()
    return obj

def save(obj,joints,weights):
    mesh=obj.data
    mesh.update()
    arm=bpy.data.armatures.new("Motion")
    rig=bpy.data.objects.new("Rig",arm)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode="EDIT")
    for name,(parent,x,y,z) in joints.items():
        bone=arm.edit_bones.new(name)
        bone.head=point(x,y,z)
        bone.tail=point(x,y+.09,z)
        if parent:bone.parent=arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    groups={name:obj.vertex_groups.new(name=name) for name in joints}
    for i,skin in enumerate(weights):
        assert abs(sum(skin.values())-1)<.00001
        for name,amount in skin.items():
            if amount>0:groups[name].add([i],amount,'REPLACE')
    obj.parent=rig
    obj.modifiers.new(name='Skin',type='ARMATURE').object=rig
    bpy.ops.export_scene.gltf(filepath=str(ASSETS/obj.name/'gallery.glb'),export_format='GLB',
        export_image_format='JPEG',export_jpeg_quality=94,export_tangents=False,
        export_morph_normal=True,export_animations=False,export_cameras=False,export_lights=False)

def rider(key):
    obj=load(key,True)
    mesh=obj.data
    height,center,boot,fingers,wrist=RIDERS[key]
    mesh.transform(Matrix.Scale(height/max(v.co.z for v in mesh.vertices),4) @
                   Matrix.Translation((0,center,0)))
    obj.shape_key_add(name='Basis')
    saddle=obj.shape_key_add(name='Saddle')
    joints={'Pelvis':(None,0,.96,0),'Spine':('Pelvis',0,1.055,0),'Head':('Spine',0,1.526,.007)}
    for s,k in [(-1,'R'),(1,'L')]:
        joints['Arm'+k]=('Spine',s*.185,1.4,0)
        joints['Elbow'+k]=('Arm'+k,s*.28,1.108,0)
        joints['Hand'+k]=('Elbow'+k,s*.322,.92,.035)
    weights=[]
    for v in mesh.vertices:
        x,depth,y=v.co
        z=-depth
        w=abs(x)
        s=1 if x>0 else -1
        k='L' if x>0 else 'R'
        # Keep the tunic hem together, open the knees and pin boots to irons.
        arm=y>fingers and w>max(.173,wrist-.091-.55*max(0,y-.914)) and y<1.47
        if arm:
            hand=smooth(.944,.854,y)
            elbow=smooth(1.176,1.043,y)
            upper=smooth(1.456,1.307,y)*smooth(.154,.229,w)
            weights.append({'Spine':1-upper,'Arm'+k:upper*(1-elbow),'Elbow'+k:upper*(elbow-hand),'Hand'+k:hand})
            curl=smooth(.946,fingers,y)
            saddle.data[v.index].co=point(x-s*(wrist-.317)*elbow-s*.042*curl,
                                            y+curl*.091,z+.032*curl)
        elif y>1.03:
            head=smooth(1.493,1.575,y)
            spine=smooth(1.03,1.146,y)
            weights.append({'Head':head,'Spine':spine-head,'Pelvis':1-spine})
        else:
            weights.append({'Pelvis':1})
            leg=point(x+s*smooth(0,.08,w)*(.37-boot+.043*smooth(.08,.4,y)),
                      .178+.852*y,z+.115+.186*smooth(.03,.496,y))
            spread=smooth(1.055,.47,y)
            bridge=1-smooth(.02,.16,w)
            front=smooth(-.085,.12,z)
            drape=point(x+s*spread*(.23*(1-bridge)+.044*w),
                        y+.086*spread+(.24+.135*front)*bridge*spread-.035*spread*(1-front),
                        z+spread*(.089+.145*front-.163*bridge*(1-front)))
            saddle.data[v.index].co=leg.lerp(drape,smooth(.407,.57,y))
    save(obj,joints,weights)

def mount(key):
    obj=load(key,False)
    mesh=obj.data
    center,seat,width,length,tail,front,rear=MOUNTS[key]
    h=1.565/seat
    mesh.transform(Matrix.Diagonal(Vector((width,length,h,1))) @ Matrix.Translation((0,center,0)))
    joints={'Barrel':(None,0,1.08,0),'Poll':(None,0,1.42,.55),'Plume':(None,0,1.401,-.789)}
    for side,s in [('R',-1),('L',1)]:
        for name,d in [('Fore',1),('Hind',-1)]:
            for label,y in [('',1.08),('Shin',.541),('Foot',.063)]:
                joints[name+side+label]=(None,s*.184,y,d*.548)
    # Tail and rear paws sometimes occupy the same longitudinal slice;
    # use a height-dependent dividing curve in the original model.
    weights=[]
    for v in mesh.vertices:
        x,depth,y=v.co
        z=-depth
        s=1 if x>0 else -1
        cutoff=(np.interp(y,[0,.44,.8,1.15,1.4],tail)-center)*length
        if key!='stag' and z<cutoff and y<1.55:
            t=smooth(1.52,1.19,y)*max(smooth(1.38,1.09,y),smooth(cutoff,cutoff-.14,z))
            weights.append({'Barrel':1-t,'Plume':t})
        elif y>1.16 and z>.08:
            t=smooth(1.38,1.68,y+.42*(z-.48))*smooth(.108,.38,z)
            weights.append({'Barrel':1-t,'Poll':t})
        else:
            fore=z>0
            name=('Fore' if fore else 'Hind')+('L' if s>0 else 'R')
            ankle,knee,spread=front if fore else rear
            # Match the targets used in riding.js and keep the paw's own relief.
            reach=smooth(.57,.1,y)
            offset=(knee+(ankle-knee)*reach-center)*length
            ratio=smooth(1.13,.64,y)*max(smooth(.035,.151,abs(x)),smooth(.93,.75,y))
            outside=smooth(.24,.45,abs(z))
            if y<.82:outside=max(outside,smooth(.82,.59,y)*smooth(.192,.36,abs(z)))
            v.co.x+=s*(.184-spread*width)*ratio*outside
            v.co.y-=(.548*(1 if fore else -1)-offset)*ratio*outside
            leg=smooth(1.27,.735,y)*max(smooth(.012,.153,abs(x)),smooth(.91,.76,y))*outside
            shin=smooth(.664,.432,y)
            foot=smooth(.216,.082,y)
            weights.append({'Barrel':1-leg,name:leg*(1-shin),name+'Shin':leg*(shin-foot),name+'Foot':leg*foot})
    save(obj,joints,weights)

if __name__=='__main__':
    selection=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [*RIDERS,*MOUNTS]
    for key in selection:
        (rider if key in RIDERS else mount)(key)
