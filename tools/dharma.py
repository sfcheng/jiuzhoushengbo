"""Buddhist ranks. Loaded by legion.py after the shared Tripo rig.
Coordinates use the same drawing grid as the other handheld weapons.
"""

tripoProfiles.update({
 '00':('gunseng',.325,1.829,(.222,1.651,0),(.373,1.345,-.012),(.482,1.072,.068),.24,.607),
 '01':('songjing',.227,1.829,(.224,1.632,-.01),(.364,1.327,-.015),(.475,1.05,.077),.231,.293),
 '02':('jingang',.308,1.726,(.273,1.552,-.06),(.411,1.283,-.068),(.5,1.028,-.006),.247,.484),
 '03':('fuhu',.322,1.828,(.295,1.64,-.04),(.444,1.333,-.052),(.535,1.042,.012),.287,.565),
 '06':('nianhua',.201,1.845,(.217,1.627,-.04),(.361,1.33,-.052),(.505,1.054,-.026),.227,.233),
})

tripoFaces.update({
 '00':(1.949,.036,.114,1.903,1.875),
 '01':(1.953,.039,.122,1.903,1.868),
 '02':(1.822,.034,.081,1.782,1.75),
 '03':(1.964,.037,.093,1.918,1.883),
 '06':(1.967,.035,.086,1.92,1.89),
})

def petal(x,y,z,a,baseRadius,length,width,rise,material,vein):
    # A tapered, cupped cross-section with the vein raised above the rim.
    path=[]
    prev=None
    for i in range(9):
        t=i/8
        r=baseRadius+length*t
        w=width*(.014+sin(pi*t)**.72)*(1.23-.56*t)
        h=y-rise*(.24*t+.76*t*t)
        d=max(.4,w*.13)
        row=[]
        for j in range(10):
            b=tau*j/10
            u=w*sin(b)
            v=h-.31*w*sin(b)**2-d*cos(b)
            row.append(vertex((x+r*cos(a)-u*sin(a),v,z+r*sin(a)+u*cos(a))))
        if prev is None:poly(row,material)
        else:
            for j in range(10):poly([prev[j-1],prev[j],row[j],row[j-1]],material)
        prev=row
        path.append((x+r*cos(a),h-d,z+r*sin(a),max(.18,min(1.35,w*.055))))
    poly(prev,material)
    tube(path,vein,5)

def aureole(chin):
    gold=mat('Aureole','e8ac4c',.61,.32)
    light=mat('Gilt wire','ffe193',.41,.33)
    enamel=mat('Enamel','b15221',.2,.4)
    y=1000-500*(chin+.096)
    z=-128
    r=137
    for offset,size,m in [(-7,1.3,light),(0,3.3,gold),(7,1.8,light)]:
        ring(0,y,z,r+offset,r+offset,size,m,True,80)
    count=24
    for i in range(count):
        a=i*tau/count
        x,h=r*cos(a),y+r*sin(a)
        orb((x,h,z),(4,4,4),enamel if i%3==0 else light,n=8,h=4)
        size=16 if i%2 else 24
        for sign in [-1,1]:
            tube([((r+dr)*cos(a)-sign*q*sin(a),y+(r+dr)*sin(a)+sign*q*cos(a),z,w)
                 for dr,q,w in [(3,0,2),(10,4,2.5),(size*.8,3,1.4),(size,0,.55)]],gold,6)

def templeWeapon(x,y,z):
    gold=mat('Gilt bronze','c08a44',.59,.36)
    edge=mat('Hammered gold','f9d886',.51,.35)
    cord=mat('Rust silk','99281d',0,.74)
    jewel=mat('Jewel','4ba998' if key!='02' else 'e16036',.24,.28)
    stem=mat('Staff',{'00':'81502c','01':'4e2420','02':'393540','06':'436a53'}[key],.16,.47)
    bottom,top,r={'00':(416,464,10),'01':(384,356,10),'02':(269,309,13),'06':(60,128,5)}[key]
    tube([(x,y+bottom,z,r),(x,y,z,r+.25),(x,y-top,z,r)],stem,18)
    def band(h,rad):
        tube([(x,y-h+d,z,rad+b) for d,b in [(-6,0),(-4,1.5),(4,1.5),(6,0)]],gold,16)
        ring(x,y-h,z,rad+1,rad+1,1.25,edge)
    for h in [-bottom+5,-48,48,top-6]:band(h,r+1.7)
    if key=='06':
        milk=mat('Cream petals','fff1dc',0,.49)
        pink=mat('Lotus blush','f38a94',0,.5)
        for i in range(8):
            a=i*tau/8
            petal(x,y-top,z,a,3,67,20,28,pink,milk)
            petal(x,y-top,z,a+.39,4,46,18,51,milk,pink)
            petal(x,y-top,z,a,3,29,12,65,pink,milk)
        orb((x,y-top-44,z),(15,21,15),edge,n=16)
        return
    tube([(x+r*cos(i*pi/7),y+43-i*.48,z+r*sin(i*pi/7),1.55) for i in range(181)],cord,5)
    for h in (-bottom+25,top-30):band(h,r+1)
    if key=='00':
        for s in (-1,1):
            h=y+bottom if s<0 else y-top
            tube([(x,h,z,10.5),(x,h+s*12,z,11.5),(x,h+s*14,z,9.5)],gold,14)
            for i in range(3):ring(x,h+s*(29+i*7),z,r,r,1,edge)
        return
    if key=='01':
        cy=y-top-70
        for radius,size,m in [(68,6,gold),(58,2,edge),(32,3,edge)]:
            ring(x,cy,z,radius,radius,size,m,True,42)
        for s in (-1,1):
            for i in range(3):
                ring(x+s*(67-10*i),cy+11+i*20,z+3*i,12,19,2.7,edge,True,n=20)
            curve([(x,cy+59,z,5),(x+s*40,cy+36,z,6),(x+s*31,cy-26,z,4),
                   (x+s*13,cy-61,z,3),(x,cy-80,z,1)],gold,n=9)
        orb((x,cy,z),(21,28,15),jewel,n=22,h=12)
        orb((x,cy-85,z),(10,17,10),edge)
    else:
        cy=y-top-61
        orb((x,cy,z),(44,49,44),stem,n=24,h=12)
        for h in (-51,-38,38,51):band(top+61+h,22)
        for j in range(8):
            a=tau*j/8
            curve([(x+cos(a)*rr,cy+h,z+sin(a)*rr,w) for rr,h,w in [
                (15,60,8),(49,38,12),(67,0,11),(56,-50,9),(23,-83,6),(0,-117,1)]],gold,n=9)
            orb((x+65*cos(a),cy,z+65*sin(a)),(13,14,13),edge,n=10)
        tube([(x,cy+5,z,20),(x,cy-98,z,17),(x,cy-135,z,.5)],edge,10)
        orb((x,cy,z+76),(9,12,7),jewel)

def templeWhiskers(mesh,chin):
    # Hair is seated on the actual curved chin. Reject hits on the collar.
    from mathutils.bvhtree import BVHTree
    surface=BVHTree.FromPolygons([v.co for v in mesh.vertices],[p.vertices[:] for p in mesh.polygons])
    elder=key=='01'
    dark=mat('Beard undercoat','ada599' if elder else '201d1b',0,.85)
    light=mat('Beard highlights','e6dfd2' if elder else '3b312b',0,.87)
    rng=random.Random(int(key))
    for j in range(128):
        q=rng.uniform(-1,1)
        phase=rng.uniform(0,tau)
        h0=chin+(rng.uniform(-.016,.036) if elder else rng.uniform(-.016,.009))-.014*abs(q)
        h1=chin-rng.uniform(.213,.265)+.066*q*q if elder else chin-rng.uniform(.029,.046)+.025*q*q
        path=[]
        for i in range(19):
            t=i/18
            h=lerp(t,[(0,h0),(1,h1)])
            x=q*(.054*(1-.75*t) if elder else .062*(1-.36*t))+.0012*sin(t*7+phase)
            point=surface.ray_cast(V((x,-.36,h)),V((0,1,0)))[0]
            if not point or -point.y<(.13 if elder else .086):break
            z=-point.y*500
            if path and abs(path[-1][2]-z)>6:break
            path.append((500*x,1000-500*h,z+.24*sin(pi*t)**.8-.32*(1-sin(pi*t)**.36),.012+.176*sin(t*pi)**.75))
        if len(path)>5:tube(path,light if j%3 else dark,4)

def arhatCuffs(elbow,fist):
    # Fine beads on the wrist above the bare knuckles.
    global joint
    wood=mat('Rosewood','51271b',.04,.44)
    gold=mat('Bead spacers','edb350',.48,.38)
    for s,tag in [(-1,'R'),(1,'L')]:
        joint='Elbow'+tag
        cx,cy,cz=V(fist).lerp(V(elbow),.26)
        for i in range(17):
            a=i*tau/17
            orb((s*(500*cx+30*cos(a)),1000-500*cy-9*cos(a),500*cz+30*sin(a)),(6.8,6.7,6.7),
                gold if i in (3,4,12) else wood,n=9,h=6)

def skyUnit():
    # The two flying sculpts include their props. Work in game coordinates,
    # with the chest centred above the tile and clearance under the hem/tail.
    bird=key=='04'
    obj=tripoBody('dapeng' if bird else 'tiannv',.54,3072,1.36 if bird else 1.48,.53)
    mesh=obj.data
    def jointAt(name,parent,x,h,z):
        bone(name,500*x,1000-500*h,500*z,parent)
    def ramp(a,b,x):
        t=clamp((x-a)/(b-a),0,1)
        return t*t*(3-2*t)
    jointAt('Core',None,0,1.19,0)
    if bird:
        jointAt('Head','Core',0,1.51,.25)
        jointAt('Tail','Core',0,.91,-.18)
        for sign,side in [(-1,'R'),(1,'L')]:
            jointAt('Wing'+side,'Core',sign*.33,1.31,.02)
            jointAt('Pinion'+side,'Wing'+side,sign*.93,1.70,-.18)
            jointAt('Claw'+side,'Core',sign*.21,.89,.08)
    else:
        jointAt('Head','Core',0,1.80,.025)
        jointAt('Skirt','Core',0,1.20,0)
        jointAt('ArmR','Core',-.16,1.69,.04)
        jointAt('ElbowR','ArmR',-.36,1.56,.19)
        jointAt('Palm','ElbowR',-.56,1.65,.38)
        for sign,side in [(-1,'R'),(1,'L')]:
            jointAt('Silk'+side,'Core',sign*.42,1.51,-.13)
            jointAt('Stream'+side,'Silk'+side,sign*.54,1.01,-.16)
    slots={name:obj.vertex_groups.new(name=name) for name in joints}
    for v in mesh.vertices:
        x,d,h=v.co
        z=-d
        w=abs(x)
        side='L' if x>0 else 'R'
        if bird:
            v.co=(x,.32-z,h+.20)
            wing=ramp(.29,.52,w)*ramp(.66,.92,h)
            tip=ramp(.75,1.13,w)
            head=ramp(1.26,1.52,h)*ramp(.35,.18,w)*ramp(.17,.39,z)
            tail=ramp(.95,.57,h)*ramp(.22,-.04,z)
            claw=ramp(.83,.49,h)*ramp(.04,.29,z)
            weights={'Wing'+side:wing*(1-tip),'Pinion'+side:wing*tip,
                     'Head':head,'Tail':tail,'Claw'+side:claw}
        else:
            v.co=(x-.03,.11-z,h+.12)
            head=ramp(1.61,1.75,h)*ramp(.23,.14,w)
            # Separate both strands from the skirt by depth as well as width.
            edge=lerp(h,[(.2,.32),(.64,.55),(.8,.41),(1.2,.43),(1.46,.34)])
            silk=ramp(edge-.04,edge+.035,w)*ramp(1.48,1.23,h)
            if x>0:silk*=ramp(-.09,-.28,z)
            skirt=ramp(1.17,.63,h)*(1-silk)
            arm=ramp(.11,.236,-x)*ramp(1.29,1.50,h)*ramp(.015,.19,z)
            elbow=ramp(.24,.45,-x)
            # The Palm pivot is also the emission point for flower magic.
            palm=ramp(.45,.53,-x)
            weights={'Head':head,'Skirt':skirt,'ArmR':arm*(1-elbow),
                     'ElbowR':arm*elbow*(1-palm),'Palm':arm*elbow*palm,
                     'Silk'+side:silk*ramp(.78,1.09,h),'Stream'+side:silk*ramp(1.09,.78,h)}
        weights['Core']=max(0,1-sum(weights.values()))
        parts=sorted(((a,n) for n,a in weights.items() if a>0),reverse=True)[:4]
        total=sum(a for a,n in parts)
        for value,name in parts:slots[name].add([v.index],value/total,'REPLACE')
    mesh.update()
    return obj
