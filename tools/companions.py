"""Blender 5.3: sculpt and dress four companions per mounted faction rig."""
from pathlib import Path
import bpy, numpy as np, sys
from math import sin,cos,pi
from mathutils import Vector, Matrix
base=Path(__file__).resolve().parents[1]/'assets'
out=base/'companions'
out.mkdir(exist_ok=True)
sources=['xuanzhao','yunxu','lu','feiyue','canglan','yinming']
eyes=[1.664,1.681,1.674,1.649,1.692,1.664]
colors=['13736a','993c30','395086','593d66','326488','526b40','83354d','24433e','784425','284967','62272b','29493f','486193','981c45','543783','1b6d69','315567','85382a','7d632f','304230','44407e','7b2735','205156','52302a']
def rgb(hexcode):
    return tuple((int(hexcode[i:i+2],16)/255)**2.2 for i in [0,2,4])
def mat(name,color,metal=.2):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb(color),1)
    m.metallic=metal;m.roughness=.38
    m.use_nodes=True
    bsdf=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value=(*rgb(color),1)
    bsdf.inputs['Metallic'].default_value=metal*.72
    bsdf.inputs['Roughness'].default_value=.38
    return m

def adorn(rig,f,k):
    # Local head ornaments, individually attached to the moving skull.
    gold=mat('Gilt','e8b866' if k!=2 else 'b9ced3',.75)
    stone=mat('Jade',['85e8df','ffae78','88cafa','dba2fb'][k],.36)
    silk=mat('Brocade',colors[4*f+k])
    y=eyes[f]
    def part(pos,scale,m,slope=0):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=pos)
        a=bpy.context.object;a.scale=scale;a.rotation_euler.y=slope
        a.data.materials.append(m)
        for p in a.data.polygons:p.use_smooth=True
        bpy.context.view_layer.update()
        world=a.matrix_world.copy()
        a.parent=rig;a.parent_type='BONE';a.parent_bone='Head';a.matrix_world=world
    def band(h,r,d,w,m):
        bpy.ops.mesh.primitive_torus_add(major_segments=56,minor_segments=10,major_radius=r,minor_radius=w,location=(0,0,y+h))
        a=bpy.context.object;a.scale.y=d/r;a.data.materials.append(m)
        bpy.context.view_layer.update()
        world=a.matrix_world.copy()
        a.parent=rig;a.parent_type='BONE';a.parent_bone='Head';a.matrix_world=world
    for h in [.048,.066]:band(h,.099,.117,.004,gold)
    band(.057,.098,.115,.011,silk)
    # Accessories stay clear of ears, topknots and original headgear.
    ivory=mat('Ivory','c7a879',.26)
    dark=mat('Oxidised bronze','392b23',.52)
    def pendant(s,length):
        for j in range(length):
            part((s*.111,-.039,y+.046-j*.015),(.006,.006,.009),stone if j%2 else gold)
        part((s*.111,-.039,y+.033-length*.015),(.009,.009,.018),stone)
    def rod(a,b,w,m):
        a,b=Vector(a),Vector(b)
        part(((a+b)/2), (w,w,(a-b).length*.55),m)
        obj=bpy.context.object
        mat4=(b-a).to_track_quat('Z','Y').to_matrix().to_4x4()
        mat4.translation=(a+b)/2
        obj.matrix_world=mat4 @ Matrix.Diagonal((w,w,(a-b).length*.55,1))
    def bloom(x,depth,z,m):
        for j in range(7):
            a=j*2*pi/7
            part((x+.021*sin(a),depth,z+.021*cos(a)),(.012,.009,.021),m,a)
        part((x,depth-.011,z),(.012,.009,.012),gold)
    style=[
        ['lotus','cap','beads','hat'],
        ['pin','lotus','wings','hat'],
        ['band','helmet','plume','hat'],
        ['flower','lotus','wings','antler'],
        ['fang','helmet','antler','plume'],
        ['beads','helmet','wings','veil']
    ][f][k]
    if style in ('band','veil','beads'):
        for j in range(17):
            a=j*pi/16
            part((.104*cos(a),-.119*sin(a),y+.056),(.011,.011,.011),ivory if j%2 else stone)
        for s in [-1,1]:
            if style!='band':pendant(s,11 if f==5 else 5)
    elif style=='pin':
        rod((-.164,.006,y+.10),(.164,.026,y+.157),.009,gold)
        bloom(-.106,-.025,y+.106,stone)
        pendant(-1,5)
    elif style=='flower':
        for s in (-1,1):
            bloom(s*.092,-.078,y+.083,stone)
            bloom(s*.062,-.096,y+.072,ivory)
            pendant(s,7)
    elif style=='fang':
        for s in (-1,1):
            for j in range(3):
                part((s*(.067+.015*j),-.086+.015*j,y+.081),(.013,.011,.037+.012*j),ivory,s*(.49+j*.147))
    elif style=='antler':
        for s in (-1,1):
            a=(s*.082,-.048,y+.055)
            for u,v,w,r in [(.131,.131,-.033,.022),(.156,.179,.006,.016),(.15,.235,.026,.009)]:
                b=(s*u,w,y+v)
                rod(a,b,r,ivory)
                part(a,(r,r,r),gold if v==.131 else ivory)
                a=b
            rod((s*.142,-.017,y+.146),(s*.106,-.029,y+.203),.01,ivory)
            rod((s*.156,.006,y+.176),(s*.196,.004,y+.217),.008,ivory)
            if f==3:pendant(s,5)
    elif style=='plume':
        for s in [-1,1]:
            for j in range(3):
                rod((s*.082,-.064,y+.061),(s*(.138+j*.014),.156,y+.24-.051*j),.017,silk if j!=1 else gold)
            part((s*.095,-.046,y+.069),(.018,.014,.022),gold)
    elif style in ('cap','helmet'):
        # Ribbed dome starts above the brow. No underside through forehead.
        def plate(z1,z2,r1,r2,m):
            bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r1,radius2=r2,depth=z2-z1,location=(0,0,y+(z1+z2)/2))
            a=bpy.context.object;a.scale.y=1.23;a.data.materials.append(m)
            bpy.context.view_layer.update()
            world=a.matrix_world.copy()
            a.parent=rig;a.parent_type='BONE';a.parent_bone='Head';a.matrix_world=world
        shell=silk if style=='cap' else dark
        profile=[(.062,.108),(.072,.114),(.083,.111),(.134,.105),(.158,.093),(.185,.072),(.206,.028)]
        for j,((z1,r1),(z2,r2)) in enumerate(zip(profile,profile[1:])):
            plate(z1,z2,r1,r2,gold if j==0 else shell)
            if j>1:
                for t in [i*pi/3 for i in range(6)]:
                    rod((r1*sin(t),-1.23*r1*cos(t),y+z1),(r2*sin(t),-1.23*r2*cos(t),y+z2),.0035,gold)
        band(.133,.106,.13,.003,gold)
        part((0,0,y+.209),(.024,.024,.024),gold)
        if style=='helmet':
            for s in [-1,1]:
                for j in range(6):
                    part((s*(.101-.003*j),-.026,y+.034-.021*j),(.012,.069-.005*j,.019),silk if j<5 else gold,s*.22)
                    part((s*(.111-.003*j),-.056,y+.034-.021*j),(.005,.006,.005),gold)
                if f==5:rod((s*.091,-.037,y+.063),(s*.158,.008,y+.197),.018,ivory)
    elif style=='lotus':
        for j in range(-3,4):
            part((.017*j,-.119+.002*j*j,y+.084-.003*j*j),(.011,.006,.037-.003*abs(j)),gold,j*.29)
            part((.017*j,-.125+.002*j*j,y+.084-.003*j*j),(.006,.004,.028-.003*abs(j)),stone,j*.29)
    elif style=='wings':
        for s in [-1,1]:
            for j in range(5):
                part((s*(.105+.009*j),-.016+.019*j,y+.074+.016*j),(.013,.014,.076+.006*j),gold if j%2==0 else stone,s*((.86 if f==5 else 1.29)-.135*j))
            if f==3:pendant(s,8)
    else: # travelling rain hat, sculpted profile
        for j in range(3):
            bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=[.288,.273,.164][j],radius2=[.273,.164,.026][j],depth=[.018,.057,.096][j],location=(0,.012,y+[.077,.114,.190][j]))
            a=bpy.context.object;a.data.materials.append([gold,silk,silk][j])
            world=a.matrix_world.copy()
            a.parent=rig;a.parent_type='BONE';a.parent_bone='Head';a.matrix_world=world
        band(.143,.166,.166,.005,gold)
        part((0,0,y+.237),(.019,.02,.02),gold)
    if style in ('veil','hat') and f in (2,5):
        # Pleated silk wrapping the nose and jaw with a low pointed hem.
        verts,faces=[],[]
        for j in range(17):
            t=j/16
            for i in range(33):
                angle=(i-16)*.073
                c=cos(angle)
                drape=.003*sin(14*t+angle*angle*3)*sin(pi*t)
                verts.append(((.103-.017*t+drape)*sin(angle),
                              -.018-(.124-.035*t+drape)*c-.008*c**8*(1-t),
                              y-.021-.014*(1-c)-t*(.071+.078*c**3)))
                if i*j:
                    q=len(verts)-1
                    faces.append((q-34,q-1,q,q-33))
        mesh=bpy.data.meshes.new('Face wrap')
        mesh.from_pydata(verts,[],faces)
        mesh.materials.append(mat('Woven silk',colors[4*f+k],0))
        mesh.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.89
        mesh.materials[0].use_backface_culling=False
        for poly in mesh.polygons:poly.use_smooth=True
        a=bpy.data.objects.new('Veil',mesh)
        bpy.context.collection.objects.link(a)
        world=a.matrix_world.copy()
        a.parent=rig;a.parent_type='BONE';a.parent_bone='Head';a.matrix_world=world
    part((0,-.127,y+.057),(.023,.011,.026),gold)
    part((0,-.137,y+.057),(.015,.007,.019),stone)
def make(f,k):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(base/sources[f]/'gallery.glb'))
    rig=next(a for a in bpy.context.scene.objects if a.type=='ARMATURE')
    body=next(a for a in bpy.context.scene.objects if a.type=='MESH')
    key='%d%d'%(f,k+1)
    body.name='Companion'+key
    for shape in body.data.shape_keys.key_blocks:
        vs=shape.data
        data=np.empty(len(vs)*3,'f')
        vs.foreach_get('co',data)
        x,d,h=data.reshape((-1,3)).T
        face=np.exp(-((h-eyes[f])/.105)**4-(x/.115)**4)
        jaw=face*np.exp(-((h-eyes[f]+.068)/.04)**2)
        x*=1+face*[-.05,.05,-.025,.018][k]+jaw*[-.10,.09,.04,-.12][k]+[0,.045,-.04,.018][k]*np.exp(-((h-1.37)/.14)**2)
        d+=face*[-.006,.003,-.003,.001][k]*np.exp(-(x/.021)**2)
        h+=jaw*[-.009,.008,.012,-.006][k]
        d+=face*.009*(k-1.5)*np.exp(-((h-eyes[f]+.055)/.031)**2)
        vs.foreach_set('co',data)
    for image in list(bpy.data.images):
        if image.name.startswith('Color'):
            image.scale(1536,1536)
            image.pack()
        elif image.size[0]>768:image.scale(768,768);image.pack()
    adorn(rig,f,k)
    bpy.ops.export_scene.gltf(filepath=str(out/(key+'.glb')),export_format='GLB',export_image_format='JPEG',export_jpeg_quality=90,export_animations=False,export_cameras=False,export_lights=False)
for i in range(24):
    if '--' not in sys.argv or str(i) in sys.argv[sys.argv.index('--')+1:]:make(i//4,i%4)

