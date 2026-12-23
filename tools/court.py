"""Shared Tripo humanoid rig and Underworld weapons. Loaded by legion.py, using the same metric frame as Yanluo.
The arm path follows the centre of the forearm, not the wider sleeve.
"""
# folder, boot x, chin, shoulder, elbow, fist, armpit x, height of hem
tripoProfiles={
 '50':('yinbing',.193,1.724,(.238,1.566,-.03),(.354,1.314,-.043),(.482,1.034,.044),.209,.573),
 '51':('yecha',.233,1.716,(.286,1.568,-.01),(.409,1.304,.005),(.503,1.013,.088),.255,.56),
 '52':('niutou',.272,1.586,(.327,1.475,-.04),(.481,1.193,-.018),(.552,.925,.084),.31,.464),
 '53':('mamian',.226,1.69,(.264,1.55,-.041),(.38,1.297,-.025),(.5,.987,.027),.221,.438),
 '54':('heiwuchang',.206,1.616,(.185,1.488,0),(.289,1.233,0),(.374,.986,.043),.17,.401),
 '55':('panguan',.219,1.717,(.222,1.569,0),(.341,1.312,.006),(.435,1.023,.083),.201,.327),
 '57':('baiwuchang',.188,1.612,(.174,1.49,0),(.27,1.246,0),(.35,.979,.059),.16,.319),
}

# (half hip span, hip height, knee height). On the armoured lancer the
# red belt is at 1.29, the cuirass ends at 1.22 and the cuisses overlap
# the trousers at .56. The top of the greave (.42) sits below the knee.
legFit={
    '00':(.152,1.067,.544), '01':(.15,1.076,.552), '02':(.172,1.006,.522),
    '03':(.175,1.071,.552), '06':(.132,1.081,.55),
    '11':(.128,1.049,.536), '13':(.119,1.084,.558), '14':(.152,1.044,.537),
    '15':(.121,1.072,.549), '16':(.126,1.05,.536),
    '22':(.147,1.035,.538), '24':(.125,1.078,.552), '25':(.144,1.06,.546),
    '26':(.14,1.074,.548), '30':(.169,1.043,.543), '31':(.193,1.026,.51),
    '34':(.195,1.043,.526), '50':(.12,1.047,.543), '51':(.144,1.025,.529),
    '52':(.169,.982,.503), '53':(.144,1.006,.518), '55':(.135,1.058,.54),
    '56':(.156,1.035,.532),
}

def fittedLegs(boot):
    hipX,hip,knee=legFit.get(key,(boot,.92,.49))
    kneeX=hipX+(boot-hipX)*(hip-knee)/(hip-.117)
    return hipX,hip,kneeX,knee

longCoats={'01','06','13','14','15','16','24','55','56'}

def splitCoat(mesh):
    # On the sword master's split coat the fabric almost touches both
    # calves. Trace each panel below the slit along real mesh edges.
    h=np.array([v.co.z for v in mesh.vertices])
    edges=np.array([tuple(e.vertices) for e in mesh.edges])
    neighbors=[[] for _ in h]
    for i,j in edges:
        neighbors[i].append(j)
        neighbors[j].append(i)
    weight=np.zeros(len(h))
    seeds=[v.index for v in mesh.vertices if .28<v.co.z<.67 and v.co.y>.132]
    weight[seeds]=1
    for i in seeds:
        for j in neighbors[i]:
            if not weight[j] and h[j]<.735:
                weight[j]=1
                seeds.append(j)
    assert not np.any(weight[h<.2]),'Coat connected to boot'
    # Blend into the waist without crossing the opening between panels.
    band=(h>=.735)&(h<1.08)
    for i in np.nonzero(band)[0]:
        x,d,y=mesh.vertices[i].co
        weight[i]=clamp(max((d-.018)/.092,(abs(x)-.145)/.094),0,1)*clamp((1.08-y)/.24,0,1)
    a,b=edges.T
    degree=np.maximum(1,np.bincount(edges.ravel(),minlength=len(h)))
    band=(h>.56)&(h<1.08)
    for _ in range(72):
        avg=(np.bincount(a,weight[b],len(h))+np.bincount(b,weight[a],len(h)))/degree
        weight[band]=.5*(weight[band]+avg[band])
    return weight

def skirtSkin(x,y,z,boot,hem,panel=None):
    weights=legSkin(x,y,z,boot,hem)
    if key not in longCoats:return weights
    # Back panels hang from the belt rather than folding around both
    # knees. Keep the boot inside the robe independently articulated.
    def ramp(a,b,v):
        u=clamp((v-a)/(b-a),0,1)
        return u*u*(3-2*u)
    hip=legFit[key][1]
    w=abs(x)
    if key=='13':
        amount=panel if panel is not None else 0
    else:
        outer=max(ramp(-.048,-.174,z),ramp(boot+.012,boot+.109,w))
        cloth=max(outer,ramp(hem-.063,hem+.106,y))
        side=ramp(.174,-.165,z)
        amount=cloth*side*ramp(hip+.035,hip-.335,y)*ramp(.076,.158,y)
    if not amount:return weights
    skin={k:v*(1-amount) for k,v in weights.items() if v>0}
    skin['Drape']=amount
    if len(skin)>4:
        del skin[min(skin,key=skin.get)]
        total=sum(skin.values())
        skin={k:v/total for k,v in skin.items()}
    return skin

def legSkin(x,y,z,boot,hem):
    # The belt fixes the top of the skirt. The hem determines how much
    # cloth spans the legs, never the height of the hips or knee hinge.
    def ramp(a,b,v):
        u=clamp((v-a)/(b-a),0,1)
        return u*u*(3-2*u)
    _,hip,knee=legFit[key]
    w=abs(x)
    s,other=('L','R') if x>0 else ('R','L')
    long=hem<.46
    # Keep a continuous strip across the centre, including dangling sashes.
    width=boot*(.9 if long else .61)
    if key=='30':width=.185
    own=.5+.5*ramp(0,width,w)
    if y>knee+.1:
        flex=ramp(hip+.104,hip-(.195 if long else .128),y)
        return {'Core':1-flex,'Leg'+s:flex*own,'Leg'+other:flex*(1-own)}
    # Below the thigh keep the pleats together until each boot emerges.
    # Limit the influence of a turning ankle to the boot itself.
    shin=ramp(knee+.1,knee-(.16 if long else .104),y)
    split=ramp(hem+.015,hem-.1,y)
    if key=='30':split=0
    own+=(1-own)*split*ramp(.036,.11,w)
    if y>=.186:
        return {'Leg'+s:(1-shin)*own,'Leg'+other:(1-shin)*(1-own),
                'LegShin'+s:shin*own,'LegShin'+other:shin*(1-own)}
    foot=ramp(.186,.08,y)
    return {'LegShin'+s:(1-foot)*own,'LegShin'+other:(1-foot)*(1-own),'LegFoot'+s:foot}

def tripoSkin(x,y,z,panel=None):
    grip=handWeights(x,y,z)
    if grip is not None:return grip
    if key in {'23','24'}:
        # Fade the moving ponytail into the nape and keep the sash
        # attached to the belt, without detaching adjacent folds.
        if z<-.116 and y>1.276 and abs(x)<.126:
            tail=clamp((-z-.116)/.074,0,1)*clamp((1.965-y)/.144,0,1)
            return {'Pony':tail,'Head' if y>1.754 else 'Core':1-tail}
        start,fade=(.99,.144) if key=='24' else (.76,.096)
        if start<y<1.254 and .114<x<.273 and z>.096:
            silk=clamp((z-.096)/.07,0,1)*clamp((1.254-y)/.173,0,1)*clamp((y-start)/fade,0,1)
            return {'Core':1-silk,'Sash':silk}
    weights=tripoBindings(x,y,z,panel)
    if key.startswith('1') and weights.get('Core',0) and y>1.03 and 'Drape' not in weights:
        # Transfer the rib cage, not the belt or pelvis. The blend band
        # also covers the loose fabric between the sternum and the sleeves.
        t=clamp((y-1.03)/.325,0,1)
        weights['Spine']=weights['Core']*t*t*(3-2*t)
        weights['Core']-=weights['Spine']
    return weights

def tripoBindings(x,y,z,panel=None):
    def ramp(lo,hi,t):
        t=clamp((t-lo)/(hi-lo),0,1)
        return t*t*(3-2*t)
    _,boot,chin,shoulder,elbow,fist,pit,hem=tripoProfiles[key]
    w=abs(x)
    s='L' if x>0 else 'R'
    # Long arms can reach below the hip. Separate their outermost
    # vertices from the robe before distributing the leg weights.
    if key=='16' and w>.245 and .73<y<1.26:
        weight=ramp(.247,.39,w)*ramp(.735,.992,y)
        return {'Core':1-weight,'Elbow'+s:weight}
    hand=w>fist[0]*.77 and y>fist[1]-.147
    if key in legFit and not hand and y<legFit[key][1]+.104:
        return skirtSkin(x,y,z,boot,hem,panel)
    if y<.92 and not hand:
        # Cross-fade only the cloth bridging both legs. The boots are
        # independently weighted from the sole through the ankle.
        foot=ramp(.186,.08,y)
        shin=ramp(.64,.32,y)
        motion=ramp(.92,hem-.035,y)
        own=.5+.5*ramp(0,boot*.82,w)
        if y<hem-.06:own=1
        other='R' if s=='L' else 'L'
        return {'Core':1-motion,'Leg'+s:motion*(1-shin),
                'LegShin'+s:motion*(shin-foot)*own,'LegShin'+other:motion*(shin-foot)*(1-own),
                'LegFoot'+s:motion*foot}
    # Let the jaw follow the head while the mane and long beard remain
    # anchored to the chest. Keep ears and horns rigid above the brows.
    if y>=chin+.065:return {'Head':1}
    if y>chin-.185 and w<pit:
        start=chin-(.196 if key in {'01','55','14','15','16','26'} and z>.135 else .104)
        head=ramp(start,chin+.039,y)*ramp(pit,pit*.64,w)
        return {'Core':1-head,'Head':head}
    fx,fy,_=fist
    joint=elbow[1]
    split=lerp(y,[(fy+.035,fx*.777),(joint-.146,fx*.65),(joint,pit),(shoulder[1],pit*.95)])
    span=lerp(y,[(joint-.1,.035),(joint,.017),(shoulder[1]-.045,.067)])
    arm=ramp(split-span,split+span,w)*(1-ramp(shoulder[1]-.07,chin+.062,y))
    bend=ramp(joint+.098,joint-.098,y)
    return {'Core':1-arm,'Arm'+s:arm*(1-bend),'Elbow'+s:arm*bend}

# Eye height and half pupil spacing, orbital depth, nose and lips.
tripoFaces={
 '50':(1.858,.035,.096,1.814,1.786),
 '51':(1.904,.037,.17,1.864,1.837),
 '54':(1.757,.031,.094,1.718,1.693),
 '55':(1.889,.035,.109,1.841,1.808),
 '57':(1.744,.031,.097,1.703,1.681)
}

def tripoFinish(obj,chin,fist):
    mesh=obj.data
    matte=mesh.materials[0].copy()
    matte.name='Skin and hair'
    shader=matte.node_tree.nodes.get('Principled BSDF')
    for channel,value in [('Roughness',.72),('Metallic',0)]:
        socket=shader.inputs[channel]
        for link in list(socket.links):matte.node_tree.links.remove(link)
        socket.default_value=value
    mesh.materials.append(matte)
    top={'02':1.924,'11':1.972,'12':1.959,'14':1.896,'16':1.87,'50':1.897,'54':1.793,'55':1.94,'57':1.78}.get(key,2.08)
    for p in mesh.polygons:
        x,d,h=p.center
        bare=(key=='03' and h>1.22 or key=='00' and h>1.33)
        if bare or chin-.088<h<top and abs(x)<(.22 if key in ('51','52','53') else .108) or (
                abs(fist[1]-h)<.10 and abs(x)>fist[0]-.094):
            p.material_index=1
    if key in tripoFaces:
        # Bake the detail island before reducing the large colour map.
        royalPortrait(obj,tripoFaces[key])
        img=next(n.image for n in mesh.materials[0].node_tree.nodes
                 if n.type=='TEX_IMAGE' and n.image.name.startswith('Color'))
        size=3072 if key.startswith(('1','2')) else 2560
        img.scale(size,size)
        img.pack()

def tripoUnit():
    folder,boot,chin,shoulder,elbow,fist,_,_=tripoProfiles[key]
    dao=key.startswith('1')
    obj=tripoBody(folder,.49 if dao else .43,4096 if key in tripoFaces or key=='52' else 3072 if dao or key.startswith("2") else 2560,chin-.05,fist[0]-.085)
    tripoFinish(obj,chin,fist)
    def pivot(name,parent,x,y,z):
        p=(x*500,1000-y*500,z*500)
        bone(name,*p,parent)
        return p
    hipX,hip,kneeX,knee=fittedLegs(boot)
    pivot('Core',None,0,hip,0)
    chest='Spine' if dao else 'Core'
    if key in longCoats:pivot('Drape','Core',0,hip,-.03)
    if dao:pivot('Spine','Core',0,1.128,0)
    pivot('Head',chest,0,chin-.02,.014)
    if key in daoBeards:daoHair(obj.data)
    if key=='55':beardStrands(obj.data)
    if key in {'01','02'}:templeWhiskers(obj.data,chin)
    if key=='06':aureole(chin)
    for sign,tag in [(-1,'R'),(1,'L')]:
        pivot('Arm'+tag,chest,sign*shoulder[0],*shoulder[1:])
        pivot('Elbow'+tag,'Arm'+tag,sign*elbow[0],*elbow[1:])
        pivot('Leg'+tag,None,sign*hipX,hip,0)
        pivot('LegShin'+tag,None,sign*kneeX,knee,0)
        pivot('LegFoot'+tag,None,sign*boot,.117,0)
    if key in sockets:grip=fitHands(obj,pivot)
    if key.startswith('2'):wulinJoints(pivot)
    elif key.startswith('3'):spiritJoints(pivot,fist)
    slots={name:obj.vertex_groups.new(name=name) for name in joints}
    panels=splitCoat(obj.data) if key=='13' else None
    cloth=sleeveWeights(obj.data) if key in {'32','33','35'} else None
    for v in obj.data.vertices:
        x,d,y=v.co
        weights=cloth[v.index] if cloth is not None else tripoSkin(x,y,-d,None if panels is None else panels[v.index])
        assert abs(sum(weights.values())-1)<1e-6 and min(weights.values())>=0
        assert sum(a>0 for a in weights.values())<=4
        for name,value in weights.items():
            if value>0:slots[name].add([v.index],value,'REPLACE')
    global joint
    start=len(points)
    joint='Grip'
    if key=='03':arhatCuffs(elbow,fist)
    elif key.startswith('0'):templeWeapon(*grip)
    elif dao:kunlunWeapon(*grip)
    elif key.startswith('2'):wulinGear()
    elif key.startswith('3'):spiritGear()
    else:courtWeapon(*grip)
    if key in sockets:fitWeapon(start)
    return obj

def courtWeapon(x,y,z):
    """All dimensions relative to the centre of the closed fist."""
    bronze=mat('Old bronze','a16a38',.63,.42)
    gilt=mat('Burnished edges','f3c77b',.6,.34)
    iron=mat('Blued iron','435466',.68,.35)
    edge=mat('Honed steel','dee7eb',.52,.28)
    lacquer=mat('Lacquer','341c1a',.18,.38)
    thread=mat('Cord','6a3025' if key=='52' else '982c23',.03,.7)
    jewel=mat('Jewel','ec4815' if key in ('52','55') else '5ae6d1',.12,.29)
    def ferrule(h,r):
        tube([(x,y-h+i,z,r+w) for i,w in [(-7,-2),(-5,1),(0,0),(5,1),(7,-2)]],bronze,16)
        ring(x,y-h,z,r,r,1.8,gilt)
    def haft(bottom,top,r):
        tube([(x,y-bottom,z,r*.9),(x,y-top,z,r)],lacquer,16)
        wrap=56 if key=='52' else 45
        for a in (bottom+7,-wrap-6,wrap+6,top-21,top):ferrule(a,r+3)
        def cord(i):
            offset=wrap-i*.5
            # The wrap compresses against the palm inside the ox's grip.
            radius=r-2.1*clamp((47-abs(offset))/12,0,1) if key=='52' else r
            return (x+radius*cos(i*pi/7),y+offset,z+radius*sin(i*pi/7),1.65)
        tube([cord(i) for i in range(4*wrap+1)],thread,5)
        orb((x,y-bottom,z),(r+1,r+9,r+1),bronze)
    def blade(rows):
        # Rows go from the socket to the tip. A raised central ridge,
        # two steel bevels and a dark fuller run along the cutting edge.
        last=None
        for h,left,right,depth in rows:
            mid=(left+right)*.5
            section=[(-1,0),(-.78,.62),(0,1),(.78,.62),(1,0),(.78,-.62),(0,-1),(-.78,-.62)]
            row=[vertex((x+mid+t*(right-left)*.5,y-h,z+w*depth)) for t,w in section]
            if last:
                for i in range(8):
                    poly([last[i-1],last[i],row[i],row[i-1]],edge if i%4<2 else iron)
            else:poly(row,bronze)
            last=row
        poly(last,edge)
        for side in (-1,1):
            tube([(x+(l+r)*.5,y-h,z+side*w,min(w*.45,2.3)) for h,l,r,w in rows],gilt,6)
    if key=='50':
        haft(-98,67,9)
        orb((x,y-69,z),(39,8,21),bronze,n=20)
        ring(x,y-69,z,38,20,2.4,gilt)
        blade([(70,-14,13,6),(132,-13,16,6),(233,-15,19,5),(311,-28,17,5),
               (368,-44,-3,4),(402,-57,-29,3),(435,-69,-68,.5)])
        ring(x,y+118,z,15,19,4,bronze,True)
    elif key=='51':
        haft(-369,343,10)
        blade([(338,-10,10,7),(384,-22,22,8),(431,-12,12,5),(524,-.6,.6,.5)])
        for s in (-1,1):
            curve([(x,y-333,z,11),(x+s*32,y-362,z,9),(x+s*62,y-377,z,11),
                   (x+s*66,y-412,z,9),(x+s*49,y-473,z,.6)],bronze,n=12)
            orb((x+s*59,y-388,z+9),(5,9,4),jewel)
        orb((x,y-366,z+7),(12,16,7),jewel)
        ring(x,y-366,z+12,12,16,2.6,gilt,True)
    elif key=='52':
        haft(-297,409,13)
        for side in (-1,1):
            rows=[(218,142,146,1),(257,90,138,7),(288,35,146,11),
                  (305,0,150,13),(351,0,151,16),(394,0,144,12),
                  (425,69,134,9),(475,109,114,1)]
            blade([(h,min(side*a,side*b),max(side*a,side*b),w) for h,a,b,w in rows])
            for offset in (0,14):
                curve([(x+side*q,y-h,z+18,r) for q,h,r in [(0,329+offset,6),(47,344+offset,5),(83,367+offset,3),(99,396+offset,.5)]],bronze)
        orb((x,y-353,z),(46,60,25),bronze,n=20)
        for s in (-1,1):
            ring(x,y-353,z+s*19,32,42,5,gilt,True)
            orb((x,y-353,z+s*24),(17,27,8),jewel)
        tube([(x,y-400,z,15),(x,y-445,z,19),(x,y-501,z,1)],bronze,12)
    elif key=='53':
        haft(-391,239,11)
        blade([(231,-17,23,9),(269,-26,32,10),(304,-32,63,9),(339,-48,44,10),
               (378,-63,47,10),(429,-84,17,8),(480,-101,-32,6),(526,-113,-81,4),(554,-122,-121,.6)])
        for i in range(3):
            ring(x+51-4*i,y-312-i*32,z,13,18,2.6,gilt,True)
        orb((x,y-254,z),(32,32,18),bronze)
        orb((x,y-254,z+16),(12,14,5),jewel)
    elif key=='55':
        haft(-129,229,13)
        for i in range(3):ferrule(164+i*18,14+i*2)
        ivory=mat('Wolf hair','e4c79b',0,.8)
        ink=mat('Cinnabar','96160f',.08,.46)
        shell([(y-h,x+c,r,z,r) for h,c,r in [(216,0,17),(235,0,24),(261,0,29),(284,2,26),(304,7,19)]],ivory)
        shell([(y-h,x+c,r,z,r) for h,c,r in [(303,7,19.5),(324,13,13),(344,22,7),(361,36,.4)]],ink)
        for i in range(36):
            a=i*tau/36
            curve([(x+c+cos(a)*r,y-h,z+r*sin(a),.9) for h,c,r in [(223,0,20),(260,0,29),(285,2,26),(310,9,17)]],ivory if i%3 else bronze)
        ring(x,y+166,z,17,23,3,gilt,True)
        orb((x,y+151,z),(8,12,8),jewel)
    else:
        haft(-178,319,9)
        paper=mat('Funeral silk','ebe4d1' if key=='57' else '292633',0,.73)
        for i in range(3):
            top=318-i*50
            for j in range(16):
                a=tau*(j+.5*i)/16
                length=104+24*sin(3*a+i)
                curve([(x+r*cos(a+t*.32),y-top+t*length,z+r*sin(a+t*.32),w)
                       for t,r,w in [(0,12,4),(.15,27,6),(.58,47-i*8,5),(1,51-i*9+6*cos(a*5),.7)]],
                      gilt if j%7==0 else paper,n=6)
            ferrule(top,14)
        orb((x,y-339,z),(13,18,13),jewel)
        ring(x,y-339,z,20,26,3,gilt,True)
