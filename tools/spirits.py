"""Wan Yao Guo. Positions measured on the normalized Tripo sculpts."""
tripoProfiles.update({
 '30':('langyao',.301,1.728,(.261,1.596,-.052),(.392,1.31,-.047),(.459,1.017,.041),.246,.568),
 '31':('hama',.31,1.682,(.325,1.57,-.015),(.49,1.313,.03),(.596,1.005,.13),.342,.527),
 '32':('huapi',.143,1.827,(.165,1.659,-.006),(.263,1.41,-.021),(.367,1.139,.043),.15,.16),
 '33':('zhizhu',.171,1.691,(.184,1.548,.046),(.303,1.29,.091),(.408,1.047,.145),.163,.17),
 '34':('heixiong',.32,1.695,(.311,1.557,-.018),(.478,1.298,-.062),(.533,.995,.062),.299,.53),
 '35':('jiuwei',.146,1.729,(.178,1.578,.024),(.276,1.322,.052),(.411,1.086,.104),.166,.22),
})

def spiritJoints(pivot,fist):
    if key in {'32','33','35'}:pivot('Hem','Core',0,.823,0)
    if key in {'31','33','35'}:pivot('Cast','ElbowL',*fist)
    if key=='33':
        for i in range(8):
            side=1 if i<4 else -1
            j=i%4
            pivot('Spur'+str(i),'Core',side*.118,1.533-j*.104,-.122)
            pivot('Talon'+str(i),'Spur'+str(i),side*(.493+j*.099),2.016-j*.281,-.32)
    if key=='35':
        for i in range(9):
            pivot('Fan'+str(i),'Core',(i-4)*.031,.914,-.101)

def spiritGear():
    global joint
    if key=='33':
        black=mat('Violet chitin','292037',.42,.34)
        rim=mat('Chased silver','a59eb2',.56,.28)
        jade=mat('Jewel','b97bde',.25,.28)
        for i in range(8):
            side=1 if i<4 else -1
            joint='Spur'+str(i)
            _,a,b,c=joints[joint]
            _,x,y,z=joints['Talon'+str(i)]
            tube([(a,b,c,27),(.46*a+.54*x,.62*b+.38*y,-189,23),
                  (x-22*side,y+12,z-16,16),(x,y,z,11)],black,12)
            orb((x,y,z),(19,21,17),rim,n=16)
            orb((x,y,z+11),(12,14,10),jade,n=16)
            joint='Talon'+str(i)
            for delta,r,metal in [(0,15,black),(11,2.1,rim)]:
                tube([(x+side*delta,y,z,r),(x+side*(46+delta),y+53,z+11,r*.87),
                      (x+side*(72+delta),y+139,z+42,r*.69),
                      (x+side*(69+delta),y+232,z+93,r*.41),
                      (x+side*33,y+318,z+156,.35)],metal,12)
    elif key=='35':
        pearl=mat('Ivory guard hairs','f4e2c9',0,.84)
        baseCoat=mat('Fox undercoat','c8a792',0,.91)
        tips=mat('Copper tips','bd5940',0,.79)
        silk=mat('Winter fur','fff6ea',0,.87)
        for i in range(9):
            joint='Fan'+str(i)
            a=(i-4)*.33
            def line(t):
                curl=sin(t*pi)
                # Alternating plumes crest at different depths. Curl the
                # last third away from the face, exposing the copper ends.
                side=1 if a>0 else -1
                sweep=side*(48*sin(2*pi*t)-68*sin(3*pi*t)*t+42*t**3)
                return V((sin(a)*(43+526*t)+sweep*cos(a),
                          544-(614-56*(i%2))*cos(a)*t+168*curl+sweep*sin(a),
                          -66-207*curl-134*t-103*(i%2)*t-63*sin(i+4*t)*t))
            def radius(t):return 3+65*sin(pi*t**1.36)**.71
            tube([(*line(j/23),radius(j/23)) for j in range(24)],baseCoat,14)
            # Overlapping tapered locks follow the sweep of each plume.
            for j in range(19):
                for k in range(11):
                    u=(j+random.uniform(.0,.7))/21
                    angle=(k+.42*j)*tau/11
                    direction=V((cos(a)*cos(angle),sin(a)*cos(angle),sin(angle)))
                    path=[]
                    for q,width,spread in [(0,4,.69),(.048,12,.95),(.094,7,1.04),(.14,.28,1.28)]:
                        t=min(.999,u+q)
                        path.append((*(line(t)+direction*radius(t)*spread),width))
                    tube(path,tips if u>.76+.055*sin(angle*3+j) else silk if (k+j)%3==0 else pearl,5)

def nineSerpents():
    """Keep a continuous centre neck. Root the other eight inside the coils."""
    obj=tripoBody('xiangliu',.123,3072,3,2)
    mesh=obj.data
    bm=bmesh.new()
    bm.from_mesh(mesh)
    branch=bm.verts.layers.int.new('NeckIndex')
    cut=.51
    upper=[v for v in bm.verts if v.co.z>cut]
    segment=upper+[e for e in bm.edges if all(v.co.z>cut for v in e.verts)]
    segment.extend(f for f in bm.faces if all(v.co.z>cut for v in f.verts))
    bone('Core',0,894,0)
    for i in range(9):
        d=abs(i-4)
        side=1 if i>4 else -1
        x=side*[0,.31,.55,.79,1.01][d]
        z=[.32,.53,-.26,.08,.42][d]
        h=cut if not d else .192
        bone('Neck'+str(i),x*128,1000-500*h,500*z,'Core')
        if d:
            for v in bmesh.ops.duplicate(bm,geom=segment)['geom']:
                if isinstance(v,bmesh.types.BMVert):v[branch]=i+1
    for v in upper:v[branch]=5
    ids=[]
    for v in bm.verts:
        i=v[branch]-1
        if i<0:
            ids.append((i,0))
            continue
        d=abs(i-4)
        side=1 if i>4 else -1
        x,y,h=v.co
        u=(h-cut)/(2.08-cut)
        t=min(1,u*1.43)
        s=t*t*(3-2*t)
        a=side*[0,.31,.55,.79,1.01][d]
        depth=[.32,.53,-.26,.08,.42][d]
        base=cut if not d else .192
        top=[2.24,1.46,1.97,1.62,1.16][d]
        width=[.59,.419,.47,.42,.395][d]
        if not d:width=1-(1-width)*s
        v.co=(x*width+a*(.256+.744*s)+a*.092*sin(2*pi*u),
              -depth+(y+.32)*width,base+(top-base)*u)
        ids.append((i,min(1,u*4)))
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    groups={n:obj.vertex_groups.new(name=n) for n in joints}
    for index,(i,w) in enumerate(ids):
        if w:groups['Neck'+str(i)].add([index],w,'REPLACE')
        if w<1:groups['Core'].add([index],1-w,'REPLACE')
    mesh.update()
    return obj


def sleeveWeights(mesh):
    # Diffuse across shared cloth edges, never across the air gap between
    # wrists and skirt. Pressure on a sleeve must not drag the skirt up.
    names=['Core','Hem','Head','ArmL','ArmR','ElbowL','ElbowR']
    weights=np.zeros((len(mesh.vertices),len(names)))
    strength=np.zeros(len(weights))
    for v in mesh.vertices:
        x,_,h=v.co
        w=abs(x)
        if h>1.29:
            for name,a in tripoBindings(x,h,-v.co.y).items():
                weights[v.index,names.index(name)]=a
        else:
            u=clamp((.95-h)/.63,0,1)
            a=clamp((w-.22)/.091,0,1)*clamp((h-.76)/.22,0,1)
            if key=='32':a=clamp((w-.208)/.116,0,1)*clamp((h-.59)/.36,0,1)
            weights[v.index,0]=(1-a)*(1-u)
            weights[v.index,1]=(1-a)*u
            weights[v.index,5 if x>0 else 6]=a
        strength[v.index]=.83 if .48<h<1.54 else .31
        if .64<h<1.37 and w>.19:strength[v.index]=.98
        if .96<h<1.19 and w>.355:strength[v.index]=.24
    edges=np.array([e.vertices[:] for e in mesh.edges])
    dst,src=np.vstack((edges,edges[:,::-1])).T
    count=np.maximum(1,np.bincount(dst,minlength=len(weights)))
    anchor=weights*(1-strength[:,None])
    for _ in range(22):
        average=np.stack([np.bincount(dst,a[src],minlength=len(weights))/count for a in weights.T],axis=1)
        weights=anchor+average*strength[:,None]
    result=[]
    for row in weights:
        use=row.argsort()[-4:]
        total=sum(row[i] for i in use)
        result.append({names[i]:float(row[i]/total) for i in use if row[i]>0})
    return result
