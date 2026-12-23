"""Blender 5.3 -b --factory-startup --python-exit-code 1 -P tools/niutou.py
The three elevations share a pixel datum at the soles. Sculpt in those
coordinates, then export in metres, with the muzzle facing engine +Z.
"""
import bpy, math, random, bmesh
from pathlib import Path
from math import sin,cos,pi,tau
from mathutils import Vector as V
root=Path(__file__).resolve().parents[1]/'assets'/'niutou'
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(873)
atlas=bpy.data.images.load(str(root/'turnaround.png'))
atlas.pack()
mats=[]
def mat(name,hexcolor,metal=0,rough=.7,tex=False):
    m=bpy.data.materials.new(name);m.use_nodes=True
    nodes=m.node_tree.nodes;links=m.node_tree.links
    bs=nodes.get("Principled BSDF")
    rgba=[(x/255.)**2.2 for x in bytes.fromhex(hexcolor)]+[1.]
    bs.inputs['Base Color'].default_value=rgba
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    if tex:
        img=nodes.new('ShaderNodeTexImage');img.image=atlas
        links.new(img.outputs[0],bs.inputs['Base Color'])
    if name=='Ember':
        bs.inputs['Emission Color'].default_value=rgba
        bs.inputs['Emission Strength'].default_value=1.4
    mats.append(m)
    return len(mats)-1
hide=mat('Onyx','ffffff',0,.88,True)
armor=mat('Relief','ffffff',.19,.53,True)
bronze=mat('Antique','b38342',.52,.38)
edge=mat('Gold','f1c678',.43,.28)
iron=mat('Iron','343039',.46,.39)
steel=mat('Edge','c9d0d4',.54,.25)
black=mat('Mane','241d22')
hair=mat('Lock','372931')
nose=mat('Nose','382b30',0,.38)
pit=mat('Black','100c0e',0,.6)
ember=mat('Ember','ff4120',0,.26)
cloth=mat('Silk','4a243f')
red=mat('Carmine','962434')
bone=mat('Horn','d7b995',.02,.47)
darkgold=mat('Patina','75522e',.38,.49)
points=[];faces=[];tex=[];material=[];groups={}
def world(p):
    x,y,z=p
    return x*.002,-z*.002,(1009-y)*.002
def vertex(p):
    i=len(points);points.append(world(p));groups.setdefault(joint,[]).append(i);return i
def poly(ids,m,uv=None):
    faces.append(ids);material.append(m)
    tex.extend([(x/1536,1-y/1024) for x,y in uv] if uv else [(0,0)]*len(ids))
def shell(rows,m,uv=None,n=32,side=None,sector=5,deform=None):
    # Horizontal oval sections. Front and back keep their own painted
    # landmarks while the outer sectors use the profile for deep forms.
    rings=[]
    for j,(y,c,w,z,d) in enumerate(rows):
        ring=[]
        for i in range(n):
            a=i*tau/n
            p=(c+w*sin(a),y,z+d*cos(a))
            if deform:p=deform(*p,a)
            ring.append((vertex(p),p))
        rings.append(ring)
    for j in range(1,len(rings)):
        for i in range(n):
            a=(i+.5)*tau/n
            pairs=[rings[row][col%n] for row,col in [(j-1,i),(j,i),(j,i+1),(j-1,i+1)]]
            useSide=side and abs(cos(a))<sin(tau*sector/n)
            coords=None
            if uv:
                coords=[side(*p) if useSide else uv(*p,cos(a)>0) for _,p in pairs]
            poly([idx for idx,_ in pairs],m,coords)
    for j in [0,-1]:
        ids=[v for v,p in rings[j]]
        poly(ids,m,[uv(*p,True) for _,p in rings[j]] if uv else None)
def front(x,y,d,f):return (303+x,y) if f else (1239-x,y)
def sphere(c,size,m,n=12,rings=7,uv=None):
    x,y,z=c;w,h,d=size
    shell([(y-h*cos(a),x,w*sin(a),z,d*sin(a)) for a in [.021+(pi-.042)*i/rings for i in range(rings+1)]],m,uv,n)
def tube(path,m,n=9,project=None,flat=1):
    prev=None;u=None
    for i,pt in enumerate(path):
        p=V(pt[:3]);r=pt[3]
        v=(V(path[min(i+1,len(path)-1)][:3])-V(path[max(0,i-1)][:3])).normalized()
        if u is None:u=V((0,0,1)) if abs(v.z)<.95 else V((1,0,0))
        u=(u-v*u.dot(v)).normalized()
        w=v.cross(u)
        cur=[]
        for j in range(n):
            a=tau*j/n;b=p+u*(r*cos(a)*flat)+w*(r*sin(a))
            cur.append((vertex(b),project(b,i,j,a) if project else (0,0)))
        if prev:
            for j in range(n):
                pair=[prev[j-1],prev[j],cur[j],cur[j-1]]
                poly([k for k,t in pair],m,[t for k,t in pair])
        if i==0 or i==len(path)-1:poly([k for k,t in cur],m,[t for k,t in cur])
        prev=cur
def ring(c,w,h,r,m,plane='xy',n=22,turn=0):
    x,y,z=c
    path=[]
    for j in range(n+1):
        a=tau*j/n
        u,v=w*cos(a),h*sin(a)
        path.append((x+u*cos(turn),y+v,z+u*sin(turn),r) if plane=='xy' else (x+u,y+turn*u,z+v,r))
    tube(path,m,7)
def trim(row,r,m):
    y,x,w,z,d=row;ring((x,y,z),w,d,r,m,'xz',36)
def tuft(x,y,z,X,Y,Z,w,m):
    tube([(x,y,z,w*.54),((x+X)/2,(y+Y)/2,(z+Z)/2+w*.42,w),(X,Y,Z,.38)],m,6,flat=.59)
def rect(x,y,z,w,h,d,m):
    shell([(y-h/2,x,w*.7,z,d*.7),(y+h/2,x,w*.7,z,d*.7)],m,n=4)
joint='Core'
# Barrel chest and overlapping waist girdle
body=[(154,0,65,0,58),(194,0,122,0,90),(243,0,137,1,116),(293,0,137,2,128),(331,0,130,0,127),(364,0,122,-2,119),(405,0,109,-1,110),(457,0,104,0,101),(492,0,116,0,108)]
shell(body,armor,front,48,lambda x,y,z:(780-z*.74,y),6)
for y,w,d in [(404,111,112),(417,116,114),(432,111,113),(461,114,113),(474,121,117)]:
    trim((y,0,w,0,d),2.4,bronze if y!=417 else cloth)
shell([(401,0,108,0,107),(416,0,116,0,114),(434,0,109,0,107),(438,0,113,0,110),(465,0,113,0,110),(482,0,120,0,114)],armor,lambda x,y,d,f:front(x*.84,y,d,f),40)
# Forged relief follows the chest instead of flattening the gilded mask.
for y,w,h,z in [(323,91,74,119),(453,52,47,111)]:
    sphere((0,y,z),(w,h,23),armor,40,22,lambda x,v,d,f:(303+x,v))
for s in (-1,1):
    for i in range(7):
        a=i*.14+.29
        sphere((s*126*sin(a),384-9*cos(a),120*cos(a)),(2,2,2),bronze,6,3)
    tube([(s*119,203,48,3),(s*100,239,88,4),(s*90,303,105,3),(s*103,351,78,2)],bronze)
    # Large rings and interlocking chain, arcing across the waist.
    ring((s*76,480,109),12,18,3.3,bronze)
    for i in range(9):
        u=(i+.4)/9
        ring((s*76*(1-u),493+48*sin(u*pi/2),116+26*u),5.7,7.8,1.58,edge if i%2 else bronze,n=12,turn=i%2*.94)
    for i in range(7):
        ring((s*79,493+i*7,118+i*1.85),4.7,6.1,1.6,bronze,n=10,turn=i%2*1.1)
    sphere((s*81,549,135),(11,14,10),bronze)
    for i in range(13):
        a=i*tau/13
        tube([(s*81+8*cos(a),555,136+6*sin(a),2.1),(s*83+14*cos(a),588,146+9*sin(a),3),(s*86+17*cos(a),634+random.random()*6,156+12*sin(a),1.9)],red if i%4 else cloth,5)
# Armored skirt plates flare out. Their raised lips carry actual silhouettes.
shell([(464,0,117,0,108),(495,0,128,0,118),(602,0,152,0,120),(709,0,170,0,123),(721,0,176,0,120)],hide,front,44,lambda x,y,z:(761-z*.77,min(y,685)),6)
for i in range(5):
    w=126+i*13;y=[484,523,572,622,663][i];end=[536,586,629,669,683][i]
    shell([(y,0,w,0,117+i*3),(end-6,0,w+10,0,127+i*3),(end,0,w+11,0,129+i*3)],armor,lambda x,y,d,f:front(x*.91,y,d,f),48,lambda x,y,z:(756-z*.72,604+(y-484)*.39),6)
    trim((end,0,w+11,0,129+i*3),1.85,bronze)
for s in (-1,1):
    def hem(x,y,z,a):
        if y>704:y+=(39*(1-abs(x)/68))
        return x,y,z
    shell([(478,0,47,118*s,6),(537,0,52,133*s,9),(656,0,61,145*s,7),(724,0,65,151*s,5)],hide,lambda x,y,z,f:front(x,y,z,s>0),36,deform=hem)
joint='Head'
# The muzzle projects 17 cm beyond the brow. The cheeks transition into
# the side elevation. The back of the mane uses the rear elevation.
def mane(x,y,z,f):
    return (1239+x*.74, max(61,min(199,y))) if not f else (303+x*.8,max(61,min(218,y)))
shell([(39,0,23,4,20),(53,0,56,1,47),(83,0,71,-6,76),(123,0,76,-7,95),(177,0,99,-10,106),(222,0,115,-22,102),(247,0,83,-38,82)],hide,mane,44,lambda x,y,z:(800-z*.76,max(70,min(217,y))),6)
for i in range(104):
    a=tau*i/94
    x=sin(a);z=cos(a);j=random.random()
    if z>.77:continue
    y=56+random.random()*92
    length=82+j*65
    wave=5+random.random()*8
    lock=[]
    for t in (0,.22,.47,.73,1):
        w=wave*(.1+sin(pi*t)) if t<1 else .18
        lock.append((x*(54+66*t)+13*sin(6*t+i*.6),y+t*length,z*(82+56*t)-13-8*sin(8*t+i),w))
    tube(lock,hide,6,lambda p,l,q,a:(1239+p.x*.51,68+22*l+7*sin(a)),.65)
for i in range(25):
    q=i/24-.5
    tube([(q*79,98,93,3),(q*117,72+abs(q)*21,89,8),(q*125,49+abs(q)*29,63,9),
          (q*110+random.uniform(-9,9),32+random.random()*12+abs(q)*33,33,7),(q*143,42+abs(q)*34,3,.2)],hide,7,
          lambda p,l,q,a:(1239+p.x*.57,106-12*l+6*sin(a)))
def face(x,y,z,f):
    return (303+x,y)
def cheek(x,y,z):
    return (808-z*.935,y)
shell([(64,0,32,53,28),(81,0,57,55,42),(105,0,68,63,50),(126,0,62,73,53),(136,0,60,76,50),(155,0,63,83,52),(178,0,56,81,51),(201,0,49,87,47),(219,0,33,95,30),(225,0,16,98,19)],hide,face,48,cheek,6)
shell([(128,0,16,113,9),(147,0,26,121,21),(166,0,34,135,26),(183,0,35,139,29),(195,0,30,140,26),(201,0,29,136,22),(209,0,19,132,17)],hide,face,40,cheek,5)
shell([(159,0,19,152,9),(165,0,30,155,14),(176,0,31,156,17),(187,0,29,157,14),(192,0,23,155,11)],hide,face,32)
tube([(-25,195,151,1),(0,198,163,2),(25,195,151,1)],pit,8)
ring((0,191,171),18,18.4,3.3,edge,n=36)
# Two separate bridge pads and the short soft lip below the metal.
for s in [-1,1]:
    tube([(s*4,163,168,4),(s*12,165,169,4),(s*21,166,163,2)],nose)
    for i in range(11):
        tuft(s*(30+i*2.2),159+i*2,123-i*2,s*(37+i*3.1),203+i*2,131-i*3,4,black if i%2 else hair)
for i in range(19):
    q=i/18-.5
    tuft(67*q,205,124-abs(q)*23,q*42+random.uniform(-6,6),257-48*abs(q)+random.random()*12,130,6,hair if i%4==0 else black)
for s in [-1,1]:
    # Eye sockets, lids, iris and the catchlight.
    sphere((s*27,132,122),(10.7,5.4,4),pit)
    sphere((s*27,132,125),(6,3.4,2.5),ember)
    sphere((s*26,132,127),(1.8,3.1,1.2),pit,8,5)
    sphere((s*25,131,128),(1,1,1),edge,6,4)
    tube([(s*11,130,126,4),(s*20,124,127,7),(s*35,118,121,9),(s*51,108,106,2)],hide,12,lambda p,i,j,a:(303+p.x,p.y))
    sphere((s*17,177,169),(5,6.1,2.2),pit)
    tube([(s*10,175,170,1.5),(s*15,169,169,2.1),(s*21,171,167,2),(s*24,181,165,.6)],nose)
    # Curved ears with a thin russet inner fold.
    tube([(s*45,128,48,13),(s*71,133,43,16),(s*97,137,39,10),(s*118,137,29,1)],hide,14,lambda p,i,j,a:(303+p.x,134+(p.y-134)*.65),flat=.58)
    tube([(s*57,133,62,3),(s*73,136,56,6),(s*105,137,45,.4)],hair,10)
    # Horn centreline and changing radii traced from the frontal view.
    horn=[(53,93,45,21),(79,94,47,24),(98,94,49,21),(117,90,48,19),(135,82,43,17),(149,68,36,14),(150,51,26,11),(143,34,20,8),(127,17,13,4),(105,6,8,.45)]
    def hornuv(p,i,j,a):
        x,y,_,r=horn[i]
        return 302+s*(x+(abs(p.x)-x)*.78),y+(p.y-y)*.78
    tube([(x*s,y,d,r) for x,y,d,r in horn],hide,22,hornuv)
    for x in [72,76,96,100]:
        tube([((x-1)*s,94,47,24),((x+1)*s,94,47,24)],edge if x in [76,96] else darkgold,24)
    for j in range(6):
        w=8-j*.8
        tube([(s*60,139+j*4,75,6),(s*(65+j*2),170,91-j*3,w),(s*(71+j*1.8),209+j*5,96-j*3,1)],black)
    for i in range(13):
        y=161+5*i
        sphere((s*(60+3*sin(i)),y,100+sin(i*2)*3),(7,6,6),bronze if 5<=i<=7 else hair,9,4)
# Paired sleeves, bracers and gauntlets. Each segment overlaps its neighbour.
for s,label in [(-1,'R'),(1,'L')]:
    def limb(rows,m,side=None,sector=4,n=32,warp=None):
        def inside(x,y,d,f):
            # The elbow and raised shoulder edges extend beyond the painted
            # contour. Compress only the border of each UV island.
            cy=min(rows,key=lambda row:abs(row[0]-y))
            mid=cy[1]
            if joint.startswith('Elbow'):
                mid=min(248,211+.35*(y-390))
                scale=.61 if y<520 else .57
                y=max(393+(230-mid)*.4,min(y,578))
            elif joint.startswith('Arm'):
                scale=.76 if m==armor else .54
                y=max(211,min(390,y))
            elif joint.startswith('LegFoot'):
                scale=.83;y=min(y,1005)
            elif 'Shin' in joint:
                scale=.91
            else:
                return front(s*(103+.44*(abs(x)-mid)),min(728,y),d,f)
            return front(s*(mid+scale*(abs(x)-mid)),y,d,f)
        shell([(y,x*s,w,d,r) for y,x,w,d,r in rows],m,inside,n,side,sector,warp)
    joint='Arm'+label
    limb([(221,140,37,0,46),(253,153,67,1,69),(301,169,57,0,63),(354,190,49,-2,58),(390,204,44,0,45),(411,207,34,0,37)],hide)
    def shoulder(x,y,d):return (820-d*.83,max(207,y))
    def slope(x,y,d,a):return x,y+(abs(x)-154)*.28,d
    limb([(204,151,16,0,32),(215,151,53,0,63),(246,155,76,0,88),(270,161,72,0,84),(310,171,61,0,69)],armor,shoulder,6,40,slope)
    for i in range(3):
        y=231+31*i;x=162+10*i
        limb([(y,x-8,57,0,73),(y+23,x,63,0,82),(y+40,x+4,64,0,86)],armor,shoulder,5,36,slope)
        ring((s*(x+4),y+40+(x+4-154)*.28,0),64,86,2.4,bronze,'xz',36,.28*s)
    sphere((s*155,236,69),(49,40,30),armor,32,16,lambda x,y,d,f:(819+(abs(x)-155)*.86,232+(y-236)*.83))
    for side in [-1,1]:
        tube([(s*155+side*23,219,87,9),(s*155+side*36,209,87,7),(s*155+side*32,192,81,.7)],bronze)
    for j in range(9):
        a=j*pi/8
        sphere((s*155+39*cos(a),237+30*sin(a),87),(2.7,2.7,3.1),edge,7,4)
    for i in range(3):
        for j in range(4):
            a=j*.32+.1
            sphere((s*(170+i*10+56*sin(a)),261+i*34+12*sin(a),82*cos(a)),(3,3,3),edge,7,4)
    joint='Elbow'+label
    limb([(348,192,24,0,33),(375,203,47,0,54),(421,222,51,8,52),(469,238,32,15,40),(537,246,28,26,36)],hide)
    def cuff(x,y,d,a):return x,y-(abs(x)-231)*.32,d
    limb([(399,212,49,7,59),(416,218,51,10,59),(435,226,48,15,52),(492,244,32,24,41),(513,249,35,26,40),(525,249,32,27,39)],armor,n=36,warp=cuff)
    for x,y,w,d,r in [(212,399,49,7,59),(218,416,51,10,59),(245,497,33,24,41),(249,518,35,27,41)]:
        ring((s*x,y-(x-231)*.32,d),w,r,2,bronze,'xz',28,-.32*s)
    limb([(508,248,21,29,29),(533,248,31,32,41),(556,246,37,37,44),(577,245,34,40,36),(593,242,18,39,24)],hide)
    for i in range(4):
        x=228+11*i
        sphere((s*x,564-i*2,66),(10,20,14),hide,12,7,front)
    sphere((s*222,554,55),(13,19,20),hide,12,7,lambda x,y,d,f:(303+x*.95+22*s,y))
    joint='Leg'+label
    limb([(529,88,35,0,58),(594,94,41,0,70),(677,101,51,0,73),(714,111,55,0,69),(769,122,49,0,56),(790,123,36,0,40)],hide)
    joint='LegShin'+label
    def shin(x,y,d):return 786-d*.93,y
    limb([(731,121,25,0,36),(757,124,55,0,65),(795,125,59,0,72),(830,129,50,0,62),(884,140,39,0,49),(910,142,44,0,53),(921,143,41,0,45),(964,144,36,0,42)],armor,shin,5,36)
    for y,x,w,d in [(780,124,59,71),(891,141,41,49),(911,142,43,51)]:
        trim((y,x*s,w,0,d),2.1,bronze)
    sphere((s*126,802,60),(44,48,19),armor,24,12,lambda x,y,d,f:front(x,y,d,True))
    joint='LegFoot'+label
    limb([(900,141,29,0,37),(938,144,42,10,58),(962,149,51,29,83),(979,151,55,37,99),(993,151,55,38,97),(1009,151,55,39,97)],armor,lambda x,y,d:(797-d*.94,y),6,36)
    trim((994,151*s,55,38,97),3,iron)
# The pole is centred on the gripping palm and fitted after the arm.
joint='Axe'
cx=246;cz=51
tube([(cx,141,cz,12),(cx,291,cz,11),(cx,942,cz,10)],iron,14)
for y in [167,190,278,288,304,405,466,485,622,641,860,891,908,926,939]:
    tube([(cx,y-4,cz,13),(cx,y+4,cz,13)],bronze,14)
for i in range(37):
    y=490+i*5
    ring((cx,y,cz),11,11,1.7,red if i%5 else bronze,'xz',12,.24)
tube([(cx,166,cz,13),(cx,134,cz,21),(cx,85,cz,1)],steel)
for s in [-1,1]:
    def axe(i,t,d):
        a=(i/22-.5)*2.15
        return (cx+s*(7+131*t)*cos(a),222+(38+118*t)*sin(a),cz+(16-7*t-8*max(0,(t-.77)/.23))*d)
    for i in range(22):
        for d in [-1,1]:
            for l,r,m in [(0,.18,bronze),(.18,.65,iron),(.65,.69,edge),(.69,.77,darkgold),(.77,1,steel)]:
                poly([vertex(axe(j,t,d)) for j,t in [(i,l),(i+1,l),(i+1,r),(i,r)]],m)
        for t in [0,1]:
            poly([vertex(axe(j,t,d)) for j,d in [(i,1),(i+1,1),(i+1,-1),(i,-1)]],steel if t else iron)
    for d in [-1,1]:
        tube([(*axe(i,.47+.077*sin(1.05*i),d*1.15),2) for i in range(23)],bronze,6)
        for j in range(2,22,3):sphere(axe(j,.31,d*1.14),(3,3,3),edge,7,4)
        for j in range(1,21,2):
            tube([(*axe(j,.53,1.13*d),1),(*axe(j+1,.63,1.13*d),1.7),(*axe(j+2,.53,1.13*d),1)],darkgold,5)
for s in [-1,1]:
    sphere((cx,218,cz+s*16),(43,53,16),armor,22,16,lambda x,y,z,f:(303+x-cx,454+(y-218)*.77))
    ring((cx,218,cz+s*22),41,51,2.8,edge)
    for j in range(6):
        tuft(cx+s*8,297,cz,cx+s*(24+random.random()*6),382+random.random()*66,cz+random.uniform(-23,23),5,red if j%2 else cloth)
mesh=bpy.data.meshes.new('OxGuard')
mesh.from_pydata(points,[],faces)
mesh.update()
for m in mats:mesh.materials.append(m)
for p,i in zip(mesh.polygons,material):
    p.material_index=i;p.use_smooth=True
uv=mesh.uv_layers.new()
for i,t in enumerate(tex):uv.data[i].uv=t
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh);bm.free()
model=bpy.data.objects.new('Warden',mesh);bpy.context.collection.objects.link(model)
# Joint positions in the game's Y-up metres.
joints={'Core':(None,0,.92,0),'Head':('Core',0,1.604,.042)}
for s,l in [(-1,'R'),(1,'L')]:
    joints['Arm'+l]=('Core',s*.292,1.504,0)
    joints['Elbow'+l]=('Arm'+l,s*.406,1.238,0)
    joints['Leg'+l]=(None,s*.248,.92,0)
    joints['LegShin'+l]=(None,s*.248,.49,0)
    joints['LegFoot'+l]=(None,s*.248,.117,0)
joints['Axe']=('ElbowL',.492,.898,.102)
rig=bpy.data.armatures.new('OxRig')
arm=bpy.data.objects.new('OxRig',rig);bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active=arm;arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for name,(parent,x,y,z) in joints.items():
    b=rig.edit_bones.new(name);b.head=(x,-z,y);b.tail=(x,-z,y+.12)
    if parent:b.parent=rig.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
for name,indices in groups.items():
    model.vertex_groups.new(name=name).add(indices,1,'REPLACE')
assert sum(map(len,groups.values()))==len(points)
model.parent=arm;model.modifiers.new('Game rig','ARMATURE').object=arm
arm.hide_set(False);rig.display_type='STICK'
bpy.context.view_layer.objects.active=model
model.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'niutou.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'gallery.glb'),export_format='GLB',export_image_format='JPEG',export_image_quality=96,export_animations=False,export_yup=True,export_skins=True,export_influence_nb=4)
print('Bull guard:',len(points),'vertices',len(mesh.loop_triangles),'triangles')
