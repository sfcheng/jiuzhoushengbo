"""Chasing Wind | Blender -b --factory-startup -P tools/legion.py -- 24.
Coordinates follow the frontal elevation. Y increases down, Z towards camera.
"""
def swordsman():
    global joint,portraitKeys,neckWeights,clothWeights
    portraitKeys={name:{} for name in ('Ease','Blink','Glance')}
    neckWeights={};clothWeights=[]
    ink=mat('Silken black','211c1d',.04,.47)
    pearl=mat('Cloud silver','d5cdbe',.57,.36)
    blue=mat('Midnight brocade','293044',.08,.66)
    edge=mat('Silk piping','e0d9ca',.06,.57)
    ruby=mat('Cinnabar','9d2623',.16,.33)
    hide=mat('Ink leather','252331',.08,.5)
    metal=mat('Chased silver','ffffff',.32,.45,True)
    text=mat('Ribbon','ffffff',.045,.55,True)
    face=bpy.data.images.load(str(root/'swordsman/face.png'));face.pack()
    skin=mat('Warm complexion','ffffff',0,.69,True,face)
    bone('Core',0,540,0)
    swordsmanHead(skin,ink,pearl,ruby,text)
    joint='Core'
    # Deep crossed collar, turning back inside the neckline. Upper-body
    # contours follow the waist, lower ribs and deltoids of the front plate.
    def fabric(x,y,z,a):
        if y<173 and cos(a)<.34:
            return 757-z*.7,clamp(y+7,145,177)
        if cos(a)<0:
            return 1229-math.copysign(max(31,abs(x)*.82),x),clamp(y,172,385)
        width=lerp(y,[(140,28),(167,46),(183,84),(226,83),(275,79),(330,63),(380,64)])
        u=clamp(x*.965,-width,width)
        if y<178:u=math.copysign(max(abs(u),(178-y)*.78),sin(a))
        return 305+u,clamp(y,139,389)
    def coat(x,y,z,a):
        if y<181:
            v=(1-abs(sin(a)))**1.16 if cos(a)>0 else 0
            t=min(1,(181-y)/39)
            return x,max(142,y)+t*(36*v-4*max(0,-cos(a)))+max(0,142-y)*2,z+18*v*t
        c=max(0,cos(a))
        fold=sin(y*.21+3*sin(a*2)+x*.026)*1.7*exp(-((y-313)/21)**2)
        return x+fold*sin(a),y,z+fold*cos(a)+c*c*(4*exp(-((abs(x)-36)/32)**2-((y-236)/26)**2))
    ribs=[(142,0,31,0,33),(153,0,38,0,40),(168,0,62,1,49),(181,0,93,1,55),
          (205,0,100,1,61),(236,0,92,3,67),(269,0,85,2,61),(306,0,73,0,56),
          (325,0,72,0,57),(341,0,66,0,54),(385,0,68,0,54),(444,0,85,0,65),(548,0,85,0,66)]
    sections=spline(ribs)
    shell([(138,0,15,0,18),(141,0,29,0,30)]+sections,silk,fabric,64,coat)
    # A rolled ivory edge at the opening and a narrow silver binding tucked
    # below it give the collar a visible thickness in profile.
    for s in [-1,1]:
        path=[]
        for j in range(37):
            a=s*j*pi/36
            x,y,z=coat(31*sin(a),142,33*cos(a),a)
            path.append((x,y-.15,z,.91))
        tube(path,edge,7)
        path=[]
        for j in range(29):
            a=s*(.45+j*(pi-.45)/28)
            x,y,z=coat(38*sin(a),153,40*cos(a),a)
            path.append((x,y,z,.74*min(1,.04+j/6)))
        tube(path,pearl,7)
    # Fine silver thread follows the curving embroidered lapel over the ribs.
    for off in (-13,13):
        path=[]
        for y in range(176,331,3):
            x=lerp(y,[(176,26),(199,16),(226,1),(254,-16),(286,-37),(310,-51),(330,-61)])+off
            w,zc,d=[lerp(y,[(r[0],r[i]) for r in sections]) for i in (2,3,4)]
            a=math.asin(clamp(x/w,-.99,.99))
            x,y,z=coat(x,y,zc+d*cos(a),a)
            path.append((x,y,z+.64,.61))
        tube(path,pearl,6)
    # Belt with repoussé buckle and interlaced knot.
    shell([(328,0,72,0,59),(337,0,72,0,61),(358,0,71,0,60),(375,0,74,0,61)],metal,fabric,56)
    for y,w,d in [(330,72,60),(376,74,61)]:
        ring(0,y,0,w,d,1.7,hide,n=50);ring(0,y+1,0,w,d,.64,pearl,n=50)
    orb((0,354,61),(28,19,6),metal,lambda x,y,z,a:(305+x,y),36,15)
    for j in range(4):
        a=j*pi/2
        ring(16*sin(a),354+12*cos(a),67,9,7,1.5,pearl,True)
    orb((0,354,69),(6,6,3),pearl);orb((0,354,72),(3,3,1.6),ruby)
    swordCoat(edge,pearl,text,ruby)
    for s,l in [(-1,'R'),(1,'L')]:
        swordLeg(s,l,pearl,hide,metal)
        swordSleeve(s,l,pearl,metal,blue,edge)
        swordHand(s,l,skin,pearl,blue,hide,ruby)

def swordEar(s,skin):
    # Trace the outer rim on the profile plate. Loft towards the concha
    # from the front and fold the back under the rim into the mastoid.
    outline=[(1182,419),(1193,394),(1215,374),(1241,366),(1267,373),
             (1285,390),(1296,417),(1293,448),(1284,480),(1266,506),
             (1242,529),(1221,551),(1205,559),(1188,556),(1179,546),
             (1180,525),(1188,500),(1187,482),(1180,472),(1183,455),(1192,448)]
    contour=spline(outline[-1:]+outline+outline[:2],3)[3:-4]
    n=len(contour)
    def station(u,v,t):
        # Front attachment is near the cheek. The upper helix tilts
        # outwards, leaving a distinct lobe and a recessed ear canal.
        def pad(a,b,w,h):return exp(-((u-a)/w)**2-((v-b)/h)**2)
        x=40.85+.039*(u-1184)-.011*(v-425)
        x+=1.64*exp(-((t-.88)/.10)**2)-.76*exp(-((t-.69)/.105)**2)
        x+=1.45*pad(1254,454,12,35)+1.16*pad(1234,491,19,13)
        x+=1.18*pad(1226,436,24,9)+.82*pad(1233,411,11,22)
        x+=1.52*pad(1190,461,12,14)+1.24*pad(1203,509,13,11)
        x-=1.63*pad(1219,469,22,21)+.83*pad(1204,462,9,12)
        x+=1.54*pad(1208,534,25,24)-1.33*t**22
        x-=1.43*pad(1201,557,23,11)
        x-=1.15*exp(-((u-1177)/14)**2)+1.95*pad(1194,535,15,19)
        x-=1.25*pad(1220,534,20,31)
        # Bury the root of the tragus in the cheek, not the concha.
        x-=6.8*clamp((1198-u)/14,0,1)**2
        return x,99+(v-461)*.156,1.5-(u-1180)*.163
    def join(last,row):
        for j in range(n):
            quad=[last[j-1],row[j-1],row[j],last[j]]
            poly([i for i,uv in quad],skin,[uv for i,uv in quad])
    last=None
    for k in range(1,24):
        t=sin(pi*.5*k/23)
        row=[]
        for a,b in contour:
            u=1224+(a-1224)*t;v=461+(b-461)*t
            x,y,z=station(u,v,t)
            row.append((vertex((s*x,y,z)),(u,v)))
        if last:join(last,row)
        else:poly([i for i,uv in row],skin,[uv for i,uv in row])
        last=row
    def back(u,v):return 1208+(u-1224)*.46,632+(v-461)*.49
    last=[(i,back(u,v)) for i,(u,v) in last]
    for shrink,depth in [(.972,1.04),(.91,2.3),(.78,4.04),(.5,6.81),(.22,9.2)]:
        row=[]
        for a,b in contour:
            x,y,z=station(a,b,1)
            p=(s*(x-depth),99+(y-99)*shrink,-4+(z+4)*shrink)
            row.append((vertex(p),back(a,b)))
        join(last,row);last=row
    poly([i for i,uv in last],skin,[uv for i,uv in last])

def swordHair(head,throat,skin,ink):
    # Sweep one continuous cap from the knot to the hairline. Rows follow
    # the very same skull sections used by the face, including the nape.
    sections=spline(head,5)[:-5]+[(p[0],0,p[1],p[2],p[2]-p[6]) for p in throat]
    table=[[(p[0],p[i]) for p in sections] for i in (2,3,4)]
    def comb(a,t):
        arc=abs((a+pi)%tau-pi)
        h=lerp(arc,[(0,57),(.36,55),(.67,60),(.92,70),(1.15,75),(1.36,85),
                    (1.51,81),(1.74,82),(1.94,95),(2.17,108),(2.5,120),(pi,126)])
        h+=.47*sin(a*17)+.33*cos(23*a)
        y=19+(h-19)*t**1.55
        w,c,d=[lerp(y,q) for q in table]
        # Combed ridges taper into the skin and disappear under the crown.
        r=(2.11+.55*cos(19*a+.44*t)+.22*sin(47*a-.76*t)+.14*sin(96*a))*sin(.23+t*2.49)
        r+=1.26*(1-t)-2.16*t**22+clamp((arc-1.6)*3,0,1)*(1.25*t**10-3.7*t**90)
        r-=2.5*clamp((1.28-arc)/.56,0,1)*clamp((t-.78)/.22,0,1)
        if y>116:y+=cos(a)**2*lerp(y,[(116,0),(121,-1),(125,-2),(128,-2)])
        return (sin(a)*(w+r),y-.63*(1-t),c+cos(a)*(d+r))
    last=None
    for k in range(33):
        t=k/32
        row=[]
        for j in range(144):
            a=tau*j/144
            x,y,z=comb(a,t)
            # Long axis follows the direction of growth in the reference.
            arc=abs((a+pi)%tau-pi)
            q=math.copysign(1,sin(a))*lerp(arc,[(0,0),(.77,.82),(1.01,1),(pi,-.98)])
            u,v=387+q*(102+77*t),95+92*t
            # Meet the hairline on the forehead in the same UVs as the
            # face underneath. The side locks turn towards the crown.
            blend=clamp((1.23-arc)/.34,0,1)*clamp((t-.48)/.3,0,1)
            u+=blend*(387+x*lerp(y,[(21,2.3),(48,4.45),(68,6.05)])-u)
            v+=blend*(lerp(y,[(20,98),(55,185),(92,421)])-v)
            row.append((vertex((x,y,z)),(u,v)))
        if last:
            for j in range(len(row)):
                quad=[last[j-1],last[j],row[j],row[j-1]]
                poly([i for i,uv in quad],skin,[uv for i,uv in quad])
        else:poly([i for i,uv in row],skin,[uv for i,uv in row])
        last=row
    # Loose locks follow the temples, narrowing out over the cheek.
    for s in (-1,1):
        for i in range(6):
            k=i*.67
            curve([(s*(17+k),46,42,.52),(s*(26+k),62,41,.66),
                   (s*(31+k),78,36-k,.47),(s*(31+k),100,33-k,.31),
                   (s*(29+k),118+6*cos(i),31-k,.036)],ink,n=5)
        for i in range(7):
            a=s*(1.27+i*.029)
            path=[(*comb(a+(1-t)*1.32*s,t),r) for t,r in [(.59,.02),(.75,.12),(.91,.33)]]
            path.extend([(s*(39.35-.21*i),92,13-i,.25),(s*(38.1-.29*i),102,12-i,.24),
                         (s*(36.6-.25*i),110+4*cos(i),11-i,.06)])
            curve(path,ink,n=5)

def swordsmanHead(skin,ink,pearl,ruby,text):
    global swordFace
    bone('Head',0,144,0,'Core')
    def portrait(x,y,z,a):
        if cos(a)>.60:
            u=lerp(y,[(21,2.3),(48,4.45),(68,6.05),(100,6.1),(126,6.12),(145,5.75),(180,3.8)])
            v=lerp(y,[(20,98),(55,185),(92,421),(113,562),(125,640),(144,769),(178,976)])
            w=abs(x)
            u=math.copysign(u*(w-max(0,w-24)*.32*clamp((y-86)/11,0,1)),x)
            return 387+u,clamp(v,66,987-abs(u)*1.16)
        # Sample bare temple up to the ear root. The area behind the ear
        # follows the nape, avoiding duplication of the painted helix.
        v=lerp(y,[(20,140),(52,205),(84,368),(99,469),(115,564),(126,636),(133,701),(146,775),(170,843)])
        u=lerp(z,[(-60,1440),(-28,1335),(-16,1310),(-10,1264),(-3,1164),(0,1157),(10,1106),(26,1026),(42,990)])
        # The back hairline curves down behind the ears; there is no
        # constant-height transition from hair to skin around the head.
        behind=clamp((-z-5)/15,0,1)
        v+=behind*lerp(y,[(78,-44),(87,-30),(106,85),(115,94),(131,28),(152,0)])
        t=clamp((y-115)/26,0,1)
        u+=t*t*(3-2*t)*(1189-z*2.82-u)
        return u,min(v,lerp(u,[(1075,895),(1180,824),(1290,738),(1410,704)]))
    def shape(x,y,z,a):
        if cos(a)<=0:return x,y,z
        q=abs(x)
        def bell(u,v,w,h):return exp(-((q-u)/w)**2-((y-v)/h)**2)
        # Straight nasal ridge, inset eye beds, orbital shelf, philtrum and
        # lower lip. The jaw retains its width back towards the ear.
        z+=cos(a)**2*(2.57*bell(15,85,15,5)-4.4*bell(16,92,11,5)+2.1*bell(16,93,6,3)
             +3.7*bell(23,102,12,9)+5.65*bell(0,101,5.1,15)+7.15*bell(0,110,5.45,5.15)
             +4.8*bell(6,112,3,2.8)-1.65*bell(0,117,1.5,2.6)+2.6*bell(3,123,8,2.4)
             +1.8*bell(0,127,8,2)-1.7*bell(0,132,9,2.4)+2.7*bell(0,137,13,5)
             +1.7*bell(0,151,5,4))
        return x,y,z
    head,throat=cranialSections()
    swordFace=(len(points),len(spline(head,9)[:-9])+len(throat),skin)
    portraitSkin(head,throat,skin,portrait,shape,ink)
    for s in (-1,1):swordEar(s,skin)
    swordHair(head,throat,skin,ink)
    orb((0,22,-27),(20,19,22),ink,n=24,h=12)
    shell([(7,0,16,-26,17),(16,0,22,-26,25),(27,0,26,-26,27),(33,0,23,-26,26)],
          text,lambda x,y,z,a:(305+x*.82,clamp(y,11,29)),36)
    for y,w in [(14,22),(25,26),(30,25)]:ring(0,y,-26,w,w+1,1.2,pearl)
    for s in [-1,1]:
        curve([(s*17,26,-6),(s*10,20,0),(0,5,-1),(s*6,21,4),(0,26,6)],pearl,1.35)
    orb((0,22,5),(4,6,2.7),ruby)
    bone('Pony',0,22,-39,'Head')
    # A swept, fluted core with tapered outer locks. Transport the cross
    # section around the bend so the ponytail emerges through the crown.
    spine=spline([(0,23,-34,11),(0,14,-53,14),(0,23,-77,16),
                  (1,57,-95,18),(4,114,-104,19),(8,182,-117,20),
                  (10,243,-125,17),(2,310,-133,11),(-7,345,-144,.9)],6)
    def lockPoint(i,a,extra=0):
        x,y,z,r=spine[i];t=i/(len(spine)-1)
        axis=V(spine[min(i+1,len(spine)-1)][:3])-V(spine[max(i-1,0)][:3])
        axis.normalize()
        r+=extra+(.75*sin(14*a+5*t)+.43*cos(26*a+6*t)+.8*cos(7*a-3*t))*min(1,r/5)
        a+=.16*sin(t*6)
        return x+r*sin(a),y-.86*r*axis.z*cos(a),z+.86*r*axis.y*cos(a)
    prev=None
    for i in range(len(spine)):
        t=i/(len(spine)-1)
        row=[]
        for j in range(112):
            a=tau*j/112
            q=abs(j-56)/56
            row.append((vertex(lockPoint(i,a)),(1272-239*t+104*q,110+137*t+104*q)))
        if prev:
            for j in range(len(row)):
                quad=[prev[j-1],row[j-1],row[j],prev[j]]
                poly([idx for idx,uv in quad],skin,[uv for idx,uv in quad])
        else:poly([idx for idx,uv in row],skin,[uv for idx,uv in row])
        prev=row
    poly([idx for idx,uv in prev],skin,[uv for idx,uv in prev])
    for i in range(29):
        a=tau*i/29
        path=[]
        for j in range(2,49,2):
            t=(j-2)/46
            x,y,z=lockPoint(j,a+.075*sin(t*9+i),-1.7+3.9*sin(pi*t)**2)
            path.append((x+t**4*11*sin(i*3),y+t**5*(32*sin(i*6.86)),z,.06+(.48+1.35*sin(i)**2)*sin(pi*t)**.72))
        tube(path,skin,6,lambda p,j,b:(1280-9*j+25*sin(i)+4*sin(b),149+6*j+30*sin(i)+4*sin(b)),.64)
    for s in [-1,1]:
        # Fold a silk ribbon round each side of the knot.
        run=spline([(s*16,20,-29,2),(s*18,24,-55,4.3),(s*19,46,-81,5),
                    (s*21,88,-99,5.6),(s*25,126,-111,6),(s*25,180,-126,6.8),
                    (s*34,225+s*12,-138,5.1),(s*39,253+s*16,-141,4.7)],5)
        tube(run,ruby,12,flat=.31)
        path=[(x,y,z-3,.45) for x,y,z,r in run]
        tube(path,ruby,5)

def balanceCheek(mesh):
    # The front and profile plates have slightly different cheek lighting.
    # Match the two sides of the UV border using corner colors on the skin,
    # tapering back to unmodified albedo a few rings away from the join.
    start,rows,materialIndex=swordFace
    tree=mats[materialIndex].node_tree
    imageNode=next(n for n in tree.nodes if n.type=='TEX_IMAGE')
    face=imageNode.image
    w,h=face.size
    colors=np.empty(w*h*4,np.float32)
    face.pixels.foreach_get(colors)
    colors=colors.reshape(h,w,4)
    uv=mesh.uv_layers.active
    loops={}
    for loop in mesh.loops:
        idx=loop.vertex_index-start
        if not 0<=idx<124*rows:continue
        row,col=divmod(idx,124)
        side=1 if col<=62 else -1
        col=min(col,124-col)
        if not 16<=col<=25:continue
        u,v=uv.data[loop.index].uv
        k=(row,side)
        loops.setdefault(k,{}).setdefault(col,{}).setdefault(u<.5,[]).append(loop.index)
    attr=mesh.color_attributes.new(name='Cheek',type='BYTE_COLOR',domain='CORNER')
    values=np.ones((len(mesh.loops),4),np.float32)
    def sample(i):
        u,v=mesh.uv_layers.active.data[i].uv
        a,b=int(u*w),int(v*h)
        return colors[b-3:b+4,a-3:a+4,:3].mean(axis=(0,1))
    for (row,side),cols in loops.items():
        join=next((c for c,b in cols.items() if len(b)==2),None)
        if join is None:continue
        y=1000-mesh.vertices[start+124*row+side*join%124].co.z*500
        fade=clamp((y-82)/8,0,1)*clamp((158-y)/16,0,1)
        if not fade:continue
        albedo={front:sample(indices[0]) for front,indices in cols[join].items()}
        target=np.minimum(albedo[True],albedo[False])
        for col,charts in cols.items():
            weight=fade*exp(-((col-join)/2.55)**2)
            for front,indices in charts.items():
                ratio=np.maximum(.56,(target/np.maximum(albedo[front],.01))**2.2)
                values[indices,:3]=1+(ratio-1)*weight
    attr.data.foreach_set('color',values.ravel())
    tint=tree.nodes.new('ShaderNodeVertexColor');tint.layer_name=attr.name
    mix=tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
    tree.links.new(imageNode.outputs[0],mix.inputs[1])
    tree.links.new(tint.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes.get('Principled BSDF').inputs['Base Color'])

def swordCoat(edge,pearl,text,ruby):
    # Four independent silk gores with a widening front slit. Follow each
    # thigh during a lunge, but keep the top edge attached to the belt.
    for s,label in [(-1,'R'),(1,'L')]:
        for back in (False,True):
            start=len(points)
            last=None;hem=[];trim=[]
            for i in range(32):
                t=i/31
                row=[]
                for j in range(33):
                    u=j/32
                    a=lerp(t,[(0,-.085),(.27,-.036),(1,.20)]) if not back else -.036
                    a=a+(1.64-a)*u
                    hemY=(800-39*u+16*sin(5*u)) if back else (824-61*u+12*cos(5*u)+s*8)
                    y=371+(hemY-371)*t
                    wave=(3.1*sin(13*a+3*t)+2.2*sin(21*a+2*t))*min(1,3*t)
                    x=s*sin(a)*(75+84*t+19*t*t+wave)-16*t*(1-u)**2
                    z=(1 if not back else -1)*cos(a)*(64+72*t+wave)-20*t*t
                    p=x,y,z
                    if back:
                        tx=1229-s*(58+87*t)*sin(max(0,a))
                        if s>0:tx=max(tx,1184-60*t)
                        ty=392+t*(407-45*u)
                    else:
                        inside=274+(-3 if s<0 else 2)+s*44*t**2
                        outside=305+s*(55+98*t)
                        tx=inside+(outside-inside)*sin(u*pi/2)
                        ty=386+t*(434-63*u+s*6)
                        if s>0:
                            limit=lerp(t,[(0,342),(.35,351),(.61,380),(.7,384),(.86,422),(1,414)])
                            if tx>limit:tx=limit-(tx-limit)*.47
                    row.append((vertex(p),(tx,ty)))
                    if j==0 and not back:trim.append((*p,1.3))
                    if i==31:hem.append((*p,1.35))
                if last:
                    for j in range(32):
                        quad=[last[j],last[j+1],row[j+1],row[j]]
                        poly([p for p,uv in quad],silk,[uv for p,uv in quad])
                last=row
            tube(hem,edge,6)
            if trim:tube(trim,pearl,6)
            for n in range(start,len(points)):
                t=clamp((1000-500*points[n][2]-425)/279,0,1)
                if t:clothWeights.append((n,'Leg'+label,.91*t*t*(3-2*t)))
    shell([(373,0,74,0,59),(379,0,75,1,63),(388,0,80,0,63)],ruby,n=56,
          deform=lambda x,y,z,a:(x,y+.23*x,z))
    orb((62,392,49),(15,15,13),text,lambda x,y,z,a:(365+(x-62)*.71,394+(y-392)*.66),24,12)
    bone('Sash',62,392,49,'Core')
    for i in [-1,1]:
        def ribbon(x,y,z,a):
            cx=lerp(y,[(397,366),(495,385),(593,403),(665,413)])
            return cx+sin(a)*10,clamp(y,397,648)
        shell(spline([(390,63,8,50,6),(422,76+i*5,14,61,6),(478,85+i*12,18,65-i*8,6),
            (549,95+i*16,19,74-i*10,6),(620,110+i*18,16,80-i*13,5),
            (664+36*i,115+i*19,16,84-i*14,5)]),text,ribbon,20,
            lambda x,y,z,a:(x,y+sin(a)*9,z+2.8*sin(x*.23)))
    for y in (415,426,437):
        orb((65,y,79),(4,5,4),pearl)
    for j in range(12):
        a=tau*j/12
        tube([(65,441,79,1),(64+4*sin(a),458,82+4*cos(a),1.8),(63+8*sin(a),506+4*sin(j),90+7*cos(a),.7)],ruby,5)

def swordLeg(s,l,pearl,hide,metal):
    def boot(x,y,z,a):
        if abs(cos(a))<.42:return 757-.81*z,clamp(y+13,863,1008)
        u=(x-78*s)*.71
        return (299+s*77+u if cos(a)>0 else 1230-s*74-u),clamp(y+13,865,1008)
    def pants(x,y,z,a):return 219+(x-s*69)*.43,clamp(820+(y-709)*.22,814,852)
    bone('Leg'+l,s*78,540,0)
    shell(spline([(467,s*42,30,0,34),(529,s*52,34,0,41),(620,s*64,36,0,45),
          (711,s*77,39,0,48),(748,s*78,34,0,44),(783,s*78,30,0,40)]),silk,pants,28)
    bone('LegShin'+l,s*78,755,0)
    shell(spline([(735,s*78,34,0,44),(797,s*78,43,0,49),(831,s*78,38,1,46),(850,s*78,32,0,39),
           (870,s*78,28,0,35)]),silk,pants,28)
    shell(spline([(844,s*78,32,0,38),(855,s*78,34,0,42),(915,s*78,24,-2,29),
           (931,s*78,26,-2,30),(951,s*78,21,0,29),(966,s*78,25,0,32)]),metal,boot,32)
    for d in (-1,1):curve([(s*78+d*30,848,16),(s*78+d*17,863,36),(s*78,890,33),(s*78,917,27)],pearl,1.2)
    ring(s*78,845,0,32,39,1.55,pearl)
    bone('LegFoot'+l,s*78,941.5,0)
    shell(spline([(914,s*78,22,0,26),(945,s*78,24,4,32),(965,s*78,27,19,53),
          (977,s*78,30,25,65),(992,s*78,30,26,65)]),metal,boot,32)
    shell([(986,s*78,31,26,66),(994,s*78,31,26,67),(1000,s*78,30,26,66)],hide,n=32)
    ring(s*78,989,26,31,66,1.3,pearl)

def swordSleeve(s,l,pearl,metal,blue,silkEdge):
    def sleeve(x,y,z,a):
        u=lerp(y,[(177,90),(205,105),(261,113),(303,135),(339,146),(363,154),(395,167),(437,185),(455,190)])
        w=lerp(y,[(177,7),(205,17),(261,24),(330,23),(365,18),(414,13),(452,10)])
        mid=lerp(y,[(177,82),(208,96),(236,105),(277,120),(344,144),(378,157),(411,173),(459,189)])
        if y<315 and abs(cos(a))<.68:
            return 779-z*.70,clamp(y,180,311)
        v=u+w*clamp((abs(x)-mid)/lerp(y,[(177,28),(209,40),(316,33),(365,30),(408,22),(459,16)]),-1,1)
        return (305+s*v if cos(a)>0 else 1229-s*v),clamp(y,188,452)
    bone('Arm'+l,s*91,208,0,'Core')
    def pleat(x,y,z,a):
        r=sin(.225*y+1.4*cos(2*a)+2*sin(a))*2.2*exp(-((y-330)/60)**2)
        return x+r*sin(a),y,z+r*cos(a)
    shell(spline([(175,s*82,14,0,27),(189,s*91,35,0,44),(209,s*96,39,0,48),(236,s*105,34,0,41),
          (277,s*120,30,0,38),(300,s*129,31,0,39),(324,s*139,29,0,35),
          (345,s*144,27,0,34),(366,s*151,24,0,30)]),silk,sleeve,36,pleat)
    # Scalloped shoulder seam and folded cuff.
    for j in (0,1):
        curve([(s*72,175+j*4,19),(s*103,181+j*4,31),(s*124,198+j*4,28),
               (s*132,222+j*4,17),(s*136,243+j*4,9)],pearl if j else silkEdge,1.18)
    bone('Elbow'+l,s*144,344,0,'Arm'+l)
    shell(spline([(313,s*135,24,0,28),(342,s*144,32,0,37),(355,s*151,32,1,37),
           (370,s*156,28,0,32),(383,s*160,21,0,25)]),silk,sleeve,32,pleat)
    def tilt(x,y,z,a):return x,y-5*sin(a)*s,z
    shell(spline([(361,s*152,28,0,31),(378,s*157,26,0,30),(411,s*173,19,0,25),
           (442,s*185,16,0,20),(459,s*189,18,0,20)]),metal,sleeve,32,tilt)
    for y,x,w,d in [(362,152,28,32),(375,158,26,31),(437,183,17,22),(458,189,18,21)]:
        tube([(s*(x+w*sin(a)),y-5*sin(a),d*cos(a),1.32) for a in [i*tau/32 for i in range(33)]],pearl,7)
    for j in [-1,1]:
        curve([(s*151,368,32),(s*(162+j*12),389,26),(s*(169+j*6),402,26),
               (s*(180+j*4),432,20),(s*186,447,21)],pearl,1.04)
    orb((s*161,385,30),(4,6,2),blue);orb((s*161,385,32),(2,3,1.2),pearl)

def swordHand(s,l,skin,pearl,blue,hide,ruby):
    # Finger stations are local to the grip or the open palm. A parallel
    # transported frame keeps the oval pads, creases and nails aligned.
    nail=mat('Nail '+l,'efb6a4',0,.39)
    holding=s==1
    nails=[]
    first=len(points),len(faces),len(tex)
    def uv(x,y,z,a):return 260+sin(a)*26,506+clamp(y-472,-34,42)*.95
    if holding:
        bone('Grip',194,492,14,'ElbowL')
    else:
        shell([(429,s*181,11,0,14),(451,s*188,13.2,0,16),(468,s*191,13,4,16),
               (477,s*193,11,6,15)],skin,uv,24)
    def P(x,y,z):
        return (194+x,492+y,14+z) if holding else (-192-x,464+y,4+z)
    def digit(path,dorsal):
        seg=spline(path,4)
        prev=None
        for j,pt in enumerate(seg):
            p=V(pt[:3]);r=pt[3];t=j/(len(seg)-1)
            axis=(V(seg[min(j+1,len(seg)-1)][:3])-V(seg[max(0,j-1)][:3])).normalized()
            out=V(dorsal) if prev is None else normal
            normal=(out-axis*axis.dot(out)).normalized()
            across=axis.cross(normal)
            creaseAmount=exp(-((t-.37)/.022)**2)+exp(-((t-.63)/.025)**2)
            r*=1-.065*creaseAmount
            row=[]
            for k in range(14):
                a=k*tau/14
                v=p+normal*(r*.93*cos(a))+across*(r*sin(a))
                row.append((vertex(P(*v)),(259+12*sin(a),488+44*t+9*creaseAmount)))
            if prev:
                for k in range(14):
                    quad=[prev[k-1],prev[k],row[k],row[k-1]]
                    poly([a for a,b in quad],skin,[b for a,b in quad])
            if j==0 or j==len(seg)-1:poly([a for a,b in row],skin)
            prev=row
            if .636<t<.922:
                w=clamp(sin(pi*(t-.636)/.286),0,1)**.34
                arc=[]
                for k in range(-4,5):
                    u=k/4*.69*w
                    v=p+normal*(r*.93*sqrt(1-u*u)+.12)+across*(r*u)
                    arc.append(P(*v))
                if j-1<=.636*(len(seg)-1):nails.append([])
                nails[-1].append(arc)
    if holding:
        # Grip axis is Y. The wrist enters the palm behind the handle;
        # the index sits just under the guard, the pinky curls furthest in.
        def palmUV(p,j,a):return 267+21*sin(a),476+2.5*j
        palm=spline([(0,0,-56,3),(0,0,-48,14),(0,0,-38,16.7),(0,0,-31,17),(2,0,-23,17.2),(5,0,-14,19.5),
                     (9,0,-6,19),(13,0,1,15),(14,0,4,8)],3)
        tube([(*P(x,y,z),r) for x,y,z,r in palm],skin,24,palmUV,.62)
        orb(P(11,0,-5),(9,19,13),skin,uv,24,12)
        orb(P(-4,-8,-12),(9.5,12,11),skin,uv,24,12)
        for k,(y,r,tip) in enumerate([(-14.7,4.85,-10),(-4.8,5,-12),(4.9,4.6,-11),(13.8,4,-8)]):
            h=k*.64
            digit([(10,y*.8,-13,r*1.45),(15-h,y,-6,r*1.19),(16-h,y,3,r*1.07),
                   (13-h,y+.85,11-h,r),(6-h,y+.97,15-h,r*.95),(-2,y+.41,15.5-h,r*.89),
                   (tip+1,y-1,12-h,r*.8),(tip,y-2,8-h,r*.76),(tip+.51,y-2.4,6-h,r*.53),
                   (tip+1.4,y-2.6,5.1-h,.08)],(1,0,0))
        digit([(-4,-7,-18,8.1),(-11,-13,-12,6.8),(-15,-15,-4,5.8),
               (-17,-15,3,5.35),(-17,-11,10,5),(-14,-6,15,4.68),(-10,-3,17,4.28),
               (-7,-2,18,3.8),(-5,-1.6,18,2.6),(-4,-1,18,.07)],(-.7,-1,0))
    else:
        # Soft taper towards the knuckles, thumb set forward and opposed.
        rows=[(-12,4,11,0,15),(1,1,12,0,16),(13,1,12,1,19),(24,2,11,0,21),
              (32,3,9,0,20),(37,3,7,1,18),(40,3,4,1,13)]
        shell(spline([(464+y,-192-x,w,z+4,d) for y,x,w,z,d in rows]),skin,uv,32)
        for k,(z,r,length) in enumerate([(15,4.76,38),(5.1,4.94,42),(-4.64,4.5,38),(-13.5,3.95,30)]):
            y=34-.6*k*k
            curl=8+3.9*k
            def pt(u,x,v):return (x,y+length*u,z*(1+u*.16),r*v)
            digit([pt(-.28,4,1.49),pt(-.03,5,1.27),pt(.19,5.8,1.07),
                pt(.39,5.2-k,1),pt(.59,3.5-2*k,.91),pt(.76,1-curl*.4,.88),
                pt(.9,-curl*.71,.78),pt(.97,-curl,.68),pt(1,-curl-1.6,.42),
                pt(1.02,-curl-2.5,.07)],(1,0,0))

        orb(P(-5,16,11),(8,16,11),skin,uv,24,12)
        digit([(-4,10,11,8),(-8,17,16,7.8),(-12,21,20,6.4),(-16,27,22,5.6),
               (-18,32,23,5.3),(-19,38,23,5),(-19.5,42,22,4.55),(-19,45,21,4),
               (-18.7,47,20,2.7),(-18.4,48,19,.09)],(0,0,1))

    sculptPalm(first,skin,holding)
    for plate in nails:
        last=None
        for arc in plate:
            row=[vertex(p) for p in arc]
            if last:
                for k in range(8):poly([last[k],row[k],row[k+1],last[k+1]],nail)
            last=row
    if holding:jian(194,492,14,pearl,blue,hide,ruby)

def sculptPalm(first,skin,holding,finish=None):
    # Fuse the knuckles, thumb web and palm before applying the nail beds.
    # Restrict voxelization to a single hand so the face keys stay stable.
    start,f,t=first
    mesh=bpy.data.meshes.new('Palm')
    mesh.from_pydata(points[start:],[],[[i-start for i in face] for face in faces[f:]])
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh);bm.free()
    obj=bpy.data.objects.new('Palm',mesh);bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    mesh.remesh_voxel_size=.00124
    bpy.ops.object.voxel_remesh()
    smooth=obj.modifiers.new('Soften webbing','SMOOTH');smooth.factor=.78;smooth.iterations=5
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    reduce=obj.modifiers.new('Game resolution','DECIMATE')
    reduce.ratio=min(1,3700/len(obj.data.vertices))
    bpy.ops.object.modifier_apply(modifier=reduce.name)
    del groups[joint][-(len(points)-start):]
    del points[start:];del faces[f:];del material[f:];del tex[t:]
    mesh=obj.data
    if finish:
        from mathutils.bvhtree import BVHTree
        surface=BVHTree.FromPolygons([v.co for v in mesh.vertices],[p.vertices[:] for p in mesh.polygons])
        rays=[V((cos(a)*r,sin(a)*r,sqrt(1-r*r))) for j in range(20)
              for a,r in [(j*2.39996,sqrt((j+.5)/20))]]
    uv=[]
    for v in mesh.vertices:
        x,z,y=v.co
        x,y,z=x*500,1000-y*500,-z*500
        vertex((x,y,z))
        if finish:
            # Bake contact shadows into the palm ramp, particularly where
            # two fingers touch. No extra shadow pass at runtime.
            origin=v.co+v.normal*.00024
            orientation=V((0,0,1)).rotation_difference(v.normal)
            blocked=sum(surface.ray_cast(origin,orientation@ray,.018)[0] is not None for ray in rays)
            uv.append(finish(v.co,blocked/len(rays)))
            continue
        u=(x-194)*1.1+(y-492)*.54 if holding else (x+192)*.74+z
        v=(z-7)*1.1 if holding else (y-494)*.86
        uv.append((266+clamp(u,-36,36),515+clamp(v,-46,47)))
    for face in mesh.polygons:
        poly([start+i for i in face.vertices],skin,[uv[i] for i in face.vertices])
    bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.meshes.remove(mesh)

def jian(x,y,z,pearl,blue,hide,ruby):
    steel=mat('Honed steel','d9e5e9',.51,.26)
    bevel=mat('Fuller','7793a4',.46,.35)
    goldWire=mat('Inlaid wire','d9ac63',.56,.32)
    tube([(x,y+65,z,9.3),(x,y-46,z,9.3)],hide,24)
    for i in range(-7,11):
        ring(x,y+6*i,z,9.6,9.6,.87,blue,n=16)
    for h in (-44,-36,38,46,57):
        ring(x,y+h,z,10,10,1.3,pearl,n=20)
    orb((x,y+67,z),(15,10,13),pearl,n=24,h=12)
    for s in [-1,1]:
        orb((x,y+68,z+12*s),(5,5,2),ruby)
        curve([(x,y-46,z,8),(x+s*16,y-43,z,8),(x+s*36,y-40,z,5.6),
               (x+s*46,y-47,z,3.2),(x+s*49,y-55,z,.32)],pearl,n=12)
        for q in [-1,1]:
            curve([(x,y-39,z+q*9),(x+s*13,y-47,z+q*8),(x+s*29,y-40,z+q*6),
                   (x+s*41,y-46,z+q*4)],goldWire,1.14)
            curve([(x,y-79,z+q*4),(x+s*13,y-54,z+q*7),(x+s*32,y-45,z+q*4)],pearl,2.8)
        orb((x,y-53,z+s*9),(10,12,4),goldWire,n=20,h=10)
        orb((x,y-53,z+s*13),(6,7,3),ruby,n=20,h=10)
    prev=None
    for d,w,h in [(46,14,6),(81,15,5),(289,12,4),(431,10,3),(457,8,2.8),(491,.13,.08)]:
        row=[vertex((x+w*u,y-d,z+h*v)) for u,v in
             [(0,1),(.74,.52),(1,0),(.74,-.52),(0,-1),(-.74,-.52),(-1,0),(-.74,.52)]]
        if prev:
            for i in range(8):
                poly([prev[i-1],prev[i],row[i],row[i-1]],steel if i in (2,3,6,7) else bevel)
        prev=row
    for s in [-1,1]:
        curve([(x,y-69,z+5*s,.99),(x-6,y-95,z+4*s,.73),(x+4,y-123,z+4.5*s,.71),
               (x,y-160,z+4.64*s,.11)],goldWire)
