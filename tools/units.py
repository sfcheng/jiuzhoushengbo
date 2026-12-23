"""Rig the Tripo wolf and stone thrower for Three.js.
blender -b --factory-startup --python-exit-code 1 -P tools/units.py -- wolf ape
"""
import sys
import bmesh
import numpy as np
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from roster import load,save,smooth,Matrix

# Rest positions in game coordinates, matched to wildUnit() and walkCycle().
def rig(key):
    wolf=key=='wolf'
    hip=.685 if wolf else .92
    joints={'Core':(None,0,hip,0),'Head':('Core',0,.878 if wolf else 1.466,.486 if wolf else 0)}
    if wolf:
        joints['Tail']=('Core',0,.75,-.51)
        joints['Jaw']=('Head',0,.943,.79)
    for s,name in [(-1,'R'),(1,'L')]:
        if not wolf:
            joints['Arm'+name]=('Core',.211*s,1.354,-.06)
            joints['Elbow'+name]=('Arm'+name,.382*s,1.092,-.103)
            joints['Hand'+name]=('Elbow'+name,.501*s,.848,-.022)
        for part,z in ([('Fore',.435),('Hind',-.456)] if wolf else [('Leg',0)]):
            tag=part+name
            x=s*(.083 if part=='Fore' else .168 if wolf else .207)
            joints[tag]=(None,x,hip,z)
            joints[tag+'Shin']=(None,x,hip-(.53*(hip-.063) if wolf else .43),z)
            joints[tag+'Foot']=(None,x,.063 if wolf else .117,z)
    return joints

def lip(z):
    return .943-.22*(z-.79)


def separate_jaw(mesh):
    # Split the closed muzzle along the painted lip line. Cap both surfaces
    # with a dark swatch of the existing atlas so the skin stays one draw call.
    bm=bmesh.new()
    bm.from_mesh(mesh)
    # A detached tuft is hidden behind the tail at rest but floats in a gallop.
    tuft=[v for v in bm.verts if abs(v.co.x)<.055 and .34<v.co.z<.44 and .41<v.co.y<.51]
    if tuft and all(e.other_vert(v) in tuft for v in tuft for e in v.link_edges):
        bmesh.ops.delete(bm,geom=tuft,context='VERTS')
    faces=[f for f in bm.faces if -f.calc_center_median().y>.735]
    patch={e for f in faces for e in f.edges}
    cut=bmesh.ops.bisect_plane(bm,geom=[*{v for e in patch for v in e.verts},*patch,*faces],
        plane_co=(0,-.79,.943),plane_no=(0,-.22,1),dist=1e-6)
    edges=[e for e in cut['geom_cut'] if isinstance(e,bmesh.types.BMEdge)
           and all(-v.co.y>.77 for v in e.verts)]
    assert len(edges)>8
    bmesh.ops.split_edges(bm,edges=edges)
    uv=bm.loops.layers.uv.active
    color=next(n.image for n in mesh.materials[0].node_tree.nodes
               if n.type=='TEX_IMAGE' and n.image.name.startswith('Color'))
    pixels=np.empty(len(color.pixels),dtype=np.float32)
    color.pixels.foreach_get(pixels)
    w,h=color.size
    light=pixels.reshape(h,w,4)[:,:,:3].mean(axis=2)
    j,i=np.unravel_index(light.reshape(h//8,8,w//8,8).mean(axis=(1,3)).argmin(),(h//8,w//8))
    dark=((8*i+4)/w,(8*j+4)/h)
    rims=[e for e in bm.edges if e.is_boundary and all(
        -v.co.y>.77 and abs(v.co.z-lip(-v.co.y))<.00001 for v in e.verts)]
    for lower in (True,False):
        inner=bm.verts.new((0,-.847,lip(.847)+(-.001 if lower else .001)))
        seam=set()
        for e in rims:
            c=e.link_faces[0].calc_center_median()
            if (c.z<lip(-c.y))!=lower:continue
            loop=e.link_loops[0]
            cap=bm.faces.new((loop.link_loop_next.vert,loop.vert,inner))
            for l in cap.loops:l[uv].uv=dark
            seam.update(e.verts)
        assert seam
        for v in seam:
            v.co.z+=-.00002 if lower else .00002
    bm.to_mesh(mesh)
    bm.free()


def weights(key,x,y,z):
    side='L' if x>0 else 'R'
    w=abs(x)
    if key=='ape':
        # The waist pouch reaches the outside of the elbow. Follow the gap
        # down to the fingers, fading the shoulder into the armoured tunic.
        border=min(.363,.203+.81*(1.12-y))
        if .54<y<1.492 and w>max(.15,border):
            a=smooth(1.492,1.185,y)*smooth(.151,.25,w)
            e=smooth(1.175,1.005,y)
            f=smooth(.914,.794,y)
            return {'Core':1-a,'Arm'+side:a*(1-e),'Elbow'+side:a*(e-f),'Hand'+side:a*f}
        head=smooth(1.431,1.532,y)
        leg='Leg'+side
        amount=smooth(.944,.603,y)*max(smooth(.01,.132,w),smooth(.68,.56,y))
        shin=smooth(.593,.406,y)
        foot=smooth(.186,.083,y)
    else:
        if z>.75:
            jaw=smooth(.778,.824,z) if y<lip(z) else 0
            head=smooth(.736,.975,y)
            head+=smooth(.75,.778,z)*(1-head)
            return {'Core':1-head,'Head':head-jaw,'Jaw':jaw}
        # The plume passes behind the hocks. Use the actual slope of the
        # inside contour to separate it, including the low tip.
        if z<min(-.491,-.797+.69*y):
            tail=smooth(-.464,-.685,z)
            return {'Core':1-tail,'Tail':tail}
        leg=('Fore' if z>0 else 'Hind')+side
        amount=smooth(.798,.42,y)*smooth(.12,.289,abs(z))
        # Keep the wolf's midline attached to the body between the thighs.
        if z<0:
            amount*=smooth(.043,.112,w)
        else:
            amount*=max(smooth(.012,.097,w),smooth(.54,.394,y))
        shin=smooth(.45,.279,y)
        foot=smooth(.14,.053,y)
        head=smooth(.736,.975,y)*smooth(.24,.566,z)
    return {'Core':(1-amount)*(1-head),'Head':head*(1-amount),
            leg:amount*(1-shin),leg+'Shin':amount*(shin-foot),leg+'Foot':amount*foot}


def build(key):
    height={'wolf':1.26,'ape':1.82}[key]
    obj=load(key,key=='ape')
    mesh=obj.data
    mesh.transform(Matrix.Scale(height/max(v.co.z for v in mesh.vertices),4))
    if key=='wolf':separate_jaw(mesh)
    skin=[weights(key,v.co.x,v.co.z,-v.co.y) for v in mesh.vertices]
    joints=rig(key)
    assert set(joints)=={name for row in skin for name,value in row.items() if value>0}
    save(obj,joints,skin)


if __name__=='__main__':
    for key in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['wolf','ape']):
        build(key)
