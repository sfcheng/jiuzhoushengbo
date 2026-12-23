"""Native Tripo fists. Loaded after the humanoid profiles by legion.py.

Measurements in millimetres: right-hand |X|, bore height, depth, wrist
height, bore radius. +Z passes from the little finger to the thumb. The
shaft overlaps the inside wall slightly, even at a tapered leather wrap.
"""
sockets={
    '00':(476,1065,61,1132,18), '01':(469,1052,69,1118,18),
    '02':(491,1020,-9,1098,24),'06':(489,1058,1,1124,9),
    '10':(475,1091,-37,1167,17),'11':(439,1077,23,1142,17),
    '12':(543,1003,36,1086,24),'13':(405,1057,85,1120,17),
    '14':(444,1003,35,1086,17),'15':(421,1081,-30,1154,17),
    '16':(466,1062,52,1124,17),
    '20':(390,1007,36,1076,17),'21':(380,1029,33,1090,17),
    '22':(476,992,27,1065,17),'23':(402,1068,13,1127,17),
    '24':(401,1066,26,1123,17),'25':(393,1028,42,1099,17),
    '50':(477,1029,35,1104,17),'51':(496,1004,83,1100,18),
    '52':(552,936,65,1035,24),'53':(494,983,23,1060,20),
    '55':(430,1019,78,1103,24),
    '56':(511,1004,57,1088,16),
}
twoHands={'12','20','25'}

def socket(side=-1):
    x,y,z,h,r=sockets[key]
    return side*x*.001,y*.001,z*.001,h*.001,r*.001

def openGrip(obj,side):
    x,h,z,_,radius=socket(side)
    slant=.16 if key=='52' else 0
    mesh=obj.data
    for v in mesh.vertices:
        a,d,b=v.co
        if abs(a-x)>.103 or abs(d+z)>.112 or abs(b-h)>.112:continue
        if key=='06':
            # Curl the Venerable's extended fingers around the thin stem.
            bend=clamp((h-b)/.072,0,1)*clamp((x-a+.023)/.027,0,1)
            v.co.x+=.043*bend*bend
            v.co.z+=.043*bend*bend
            a,d,b=v.co
        distance=math.hypot((a-x)*cos(slant)+(d+z)*sin(slant),b-h)
        pad=clamp((radius*1.94-distance)/radius,0,1)
        v.co.y+=radius*.4*pad*pad*clamp((-d-z)/.045,-1,1)
    mesh.update()
    bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=radius,depth=.25,
        location=(x,-z,h),rotation=(pi/2,0,slant))
    cutter=bpy.context.object
    bpy.context.view_layer.objects.active=obj
    mod=obj.modifiers.new('Handle channel','BOOLEAN')
    mod.operation='DIFFERENCE'
    mod.solver='FLOAT'
    mod.object=cutter
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter,do_unlink=True)
    obj.data.validate()
    obj.data.update()

def fitHands(obj,pivot):
    for side in ([-1,1] if key in twoHands else [-1]):
        x,h,z,wh,_=socket(side)
        tag='R' if side==-1 else 'L'
        openGrip(obj,side)
        pivot('Wrist'+tag,'Elbow'+tag,x,wh,z)
        pivot('Grip' if side==-1 else 'Support','Wrist'+tag,x,h,z)
    if key=='23':pivot('Draw','ElbowL',.402,1.068,.013)
    return joints['Grip'][1:]

def handWeights(x,h,z):
    # Original UVs and fingers on both sides. Only the weapon hand (and
    # any supporting palm) pivots inside its existing bracer.
    if key not in sockets:return
    side=-1 if x<0 else 1
    if side>0 and key not in twoHands and key!='23':return
    cx,cy,cz,wh,r=socket(side)
    width=max(.079,4.6*r)
    if abs(x-cx)>width or h>wh+.044 or abs(z-cz)>max(.105,r*5.4) or h<cy-.104:return
    if key=='16' and abs(x)<.392:return
    if key=='52':
        wh+=.27*(z-.039)+.14*(abs(x)-.561)
    tag='R' if side<0 else 'L'
    bone='Draw' if key=='23' and side>0 else 'Wrist'+tag
    u=clamp((wh+.009-h)/min(.044,wh-cy-r),0,1)
    u=u*u*(3-2*u)
    if key=='16':
        u*=clamp((abs(x)-.402)/.044,0,1)*clamp((h-.98)/.04,0,1)*clamp((z+.012)/.04,0,1)
    return {'Elbow'+tag:1-u,bone:u}

def fitWeapon(start):
    # Rotate only the weapon and its articulated descendants, leaving the
    # original armour, shield, quiver, braids and costume untouched.
    gx,h,z,_,_=socket()
    roll=1.43 if key=='52' else 0
    slant=.16 if key=='52' else 0
    def turn(x,d,y):
        radial=(x-gx)*cos(roll)-(d+z)*sin(roll)
        depth=(x-gx)*sin(roll)+(d+z)*cos(roll)
        return (gx+radial*cos(slant)+(y-h)*sin(slant),
                -z+radial*sin(slant)-(y-h)*cos(slant),h+depth)
    for name,(parent,x,y,d) in list(joints.items()):
        if parent=='Grip' or name.startswith('Silk'):
            a,b,c=turn(x*.002,-d*.002,(1000-y)*.002)
            joints[name]=(parent,a*500,1000-c*500,-b*500)
    shield=set(groups.get('Shield',[]))
    for i in range(start,len(points)):
        if i not in shield:points[i]=turn(*points[i])
