"""Custom sculpt for the fourth Wulin rank. Run through legion.py -- 23.
The source elevations use pixels as stations. Camera faces character +Z.
"""
def archer():
    global joint,portraitKeys,neckWeights
    neckWeights={}
    portraitKeys={name:{} for name in ('Ease','Blink','Glance','Open')}
    cord=mat('Lacquer','5a2015',.14,.39)
    seam=mat('Thread','c49857',.28,.51)
    brass=mat('Chased gold','daaa61',.58,.32)
    enamel=mat('Kingfisher','145559',.19,.4)
    gem=mat('Nephrite','93c199',.17,.23)
    leather=mat('Pressed leather','47302a',.06,.59)
    string=mat('Bow silk','dfbd86',.06,.55)
    ink=mat('Hair','1d191d',.02,.54)
    skin=mat('Skin','b37860',0,.7)
    nail=mat('Nail','bf8574',0,.49)
    crease=mat('Glove piping','261b18',.03,.62)
    hide=mat('Hide','ffffff',.04,.69,True)
    def body(x,y,z,a):
        if y<186 and cos(a)>.42:
            # Keep the robe's painted throat inside the actual V opening.
            edge=max(0,(182-y)*.77)
            return 308+math.copysign(max(edge,abs(x)*.96),sin(a)),y
        if abs(cos(a))<.42:return 745-z*.76,y
        return (308+x*.96 if cos(a)>0 else 1226-x*.94),y
    def fuv(x,y,z,a):return 308+x,y
    def cup(x,y,z,a):
        if y<186:
            # Fold the first ring back inside the neck. The visible edge
            # follows the crossed lapels down to the hollow of the throat.
            turn=max(0,148-y)
            v=(1-abs(sin(a)))**1.28 if cos(a)>0 else 0
            t=min(1,(186-y)/38)
            return x,max(148,y)+t*(33*v-3*max(0,-cos(a)))+turn*2,z+19*v*t
        # Convex leather panels with a stitched centre crease.
        return x,y,z+max(0,cos(a))**2*9*exp(-((abs(x)-31)/22)**2-((y-256)/28)**2)
    bone('Core',0,540,0)
    shell([(144,0,15,0,14),(147,0,24,0,25)]+spline([(148,0,27,0,28),(169,0,40,0,41),(186,0,78,1,48),(211,0,76,0,52),(238,0,70,4,64),
                  (254,0,69,6,69),(274,0,65,3,64),(297,0,60,0,52),(332,0,57,0,50),(357,0,62,0,55),
                  (395,0,78,-6,66),(449,0,87,-7,75),(508,0,82,-3,69),(552,0,72,0,57)]),hide,body,48,cup)
    # Layered collar, shoulder harness, beaten metal fittings.
    for p in [[(-28,149,9),(-28,165,38),(-11,189,49),(6,211,53)],[(25,151,13),(25,171,39),(1,201,54),(-42,245,66),(-55,277,46)]]:
        curve(p,seam,1.4)
    for dx in [-1,1]:
        curve([(47+dx*7,178,42),(33+dx*7,222,63),(16+dx*7,261,82),(-14+dx*7,291,59),(-50+dx*6,319,29)],leather,1.55)
    for x,y,z in [(38,199,54),(26,241,78),(-5,283,67),(-27,302,50),(-40,312,40)]:
        orb((x,y,z),(2,2,2),brass)
    for y,w,d in [(335,62,55),(360,65,59),(379,74,67)]:
        ring(0,y,-1,w,d,2,leather,n=40)
    shell([(333,0,61,-1,55),(343,0,64,-1,58),(355,0,65,-1,59),(367,0,67,-1,59),(381,0,73,0,64)],hide,body,44)
    orb((0,348,60),(29,20,8),armor,fuv,28,12)
    ring(0,348,62,29,19,1.4,brass,True,36)
    for j in range(8):
        a=j*pi/4
        orb((20*cos(a),348+12*sin(a),66),(2,2,1.6),seam,n=8,h=4)
    orb((0,348,68),(5,6,3),gem)
    # Individual split skirts with lined edges over close-fitting trousers.
    def flap(start,end,remote,s):
        edges=[[],[]];last=None
        for i in range(19):
            t=i/18
            row=[]
            for j in range(19):
                u=j/18;a=start+(end-start)*u
                a+=.13*t*(1-u)**3
                hem=(610 if s<0 else 548)-63*u if not remote else 593-36*u
                y=377+(hem-377)*t
                wave=sin(15*a+1.1*t)*3*t*t
                x=s*sin(a)*(72+58*t+wave)
                z=(1 if not remote else -1)*cos(a)*(65+36*t+wave)-5*t
                xyz=(x,y,z)
                tx=(309+s*(3+sin(a)*(58+44*t))) if not remote else 1226-s*(4+sin(a)*(60+43*t))
                ty=377+(min(hem,592)-377)*t
                if not remote:ty=min(ty,604-abs(tx-279)*.71 if s<0 else 545-abs(tx-318)*.76)
                row.append((vertex(xyz),(tx,ty)))
                if j in (0,18):edges[j//18].append((*xyz,1.3))
            if last:
                for j in range(18):
                    quad=[last[j],last[j+1],row[j+1],row[j]]
                    poly([p[0] for p in quad],silk,[p[1] for p in quad])
            last=row
        for edge in edges:tube(edge,seam,6)
    for s in [-1,1]:
        flap(0,1.62,False,s);flap(-.03,1.59,True,s)
    orb((55,381,51),(24,19,21),silk,fuv,20,10)
    # A pair of knotted streamers, with an articulated lower half.
    bone('Sash',59,386,51,'Core')
    for i in range(2):
        rows=[(390,59,14,51,8),(437,72,20,64,7),(505,79,20,73,8),(603,89+4*i,21,81-17*i,6),(641+46*i,83+15*i,21,85-18*i,5)]
        def ribbon(x,y,z,a):return clamp(308+x,380,415),clamp(y,389,627)
        shell(spline(rows),silk,ribbon,24,lambda x,y,z,a:(x,y+.45*(x-85) if y>=639 else y,z+3*sin(x*.29)))
    for j in range(7):ring(65,397+6*j,79,3,5,1,brass,j%2==0,n=10)
    orb((66,448,82),(8,12,8),gem)
    for j in range(12):
        a=j*tau/12
        tube([(66,457,82,1),(67+4*cos(a),487,87+4*sin(a),2),(64+10*cos(a),551+3*sin(j),95+9*sin(a),1.8)],rose,5)
    archerHead(spline,curve,ink,brass,gem)
    archerQuiver(leather,brass,seam,string,rose)
    for s,l in [(-1,'R'),(1,'L')]:
        # Leg panels retain their own embroidery and their proper profile.
        def leg(x,y,z,a):
            u=(abs(x)-78)
            if 512<y<712 and s>0 and cos(a)>.1:
                # Sash is a separate mesh. Sample the unobscured trouser leg.
                return 240+u*.48,clamp(y,620,708)
            mid=lerp(y,[(526,64),(656,68),(745,86),(805,91),(885,98),(940,101),(1000,106)])
            if abs(cos(a))<.4 and y>731:
                return 777-z*lerp(y,[(740,.6),(920,.63),(960,.52),(980,.88)]),clamp(y,741,998)
            dx=mid+u*(.44 if y<731 else .59)
            return (302+s*dx if cos(a)>0 else 1227-s*dx),clamp(y,526,997)
        bone('Leg'+l,s*78,540,0)
        shell(spline([(459,s*56,39,0,49),(521,s*61,47,-2,55),(603,s*68,42,0,53),
             (646,s*69,38,1,46),(673,s*72,40,0,48),(687,s*74,34,0,43),(703,s*76,37,2,40),
             (720,s*77,31,1,38),(740,s*78,32,1,36),(771,s*78,25,0,30)]),silk,leg,28)
        bone('LegShin'+l,s*78,755,0)
        shell(spline([(728,s*78,28,0,32),(742,s*78,36,1,38),(784,s*78,34,0,42),
             (835,s*78,28,-3,34),(901,s*78,21,-3,26),(925,s*78,23,0,28),(957,s*78,21,0,27)]),hide,leg,28)
        for y,r in [(742,36),(754,36),(862,27),(922,23)]:
            ring(s*78,y,0,r,r*1.15,1.6,leather)
        # Raised ridge of the leaf-shaped greaves.
        def greave(x,y,z,a):
            return x,y+abs(x-s*78)*.57*(1 if y<780 else -.64),z
        shell([(728,s*78,15,33,9),(739,s*78,32,31,16),(776,s*78,31,30,16),
              (839,s*78,22,25,14),(879,s*78,16,24,12)],armor,leg,28,greave)
        for j in [-1,1]:
            curve([(s*78,729,45),(s*78+j*30,750,38),(s*78+j*21,844,36),(s*78,881,37)],seam,1.2)
        bone('LegFoot'+l,s*78,941.5,0)
        shell(spline([(909,s*78,20,1,25),(940,s*78,23,5,34),(959,s*78,28,18,52),(970,s*78,30,25,61),
              (985,s*78,31,26,65),(995,s*78,31,26,66)]),hide,leg,28)
        shell([(986,s*78,32,26,66),(994,s*78,32,26,66),(1000,s*78,31,26,65)],leather,n=28)
        ring(s*78,988,26,32,66,1.3,seam)
        # Set shoulder to elbow and glove exactly on the painted sleeve centre.
        def sleeve(x,y,z,a):
            u=lerp(y,[(177,69),(202,85),(242,95),(270,95),(307,113),(321,121),(340,136),(360,143),(380,153),(400,165),(443,186),(480,191)])
            w=lerp(y,[(178,14),(210,20),(270,17),(307,19),(340,22),(380,18),(400,14),(443,11)])
            d=u+w*clamp((abs(x)-u)/(w+11),-1,1)
            return (308+s*d if cos(a)>0 else 1226-s*d),clamp(y,182,492)
        bone('Arm'+l,s*89,205,0,'Core')
        shell(spline([(180,s*75,23,0,29),(201,s*89,35,0,42),(251,s*102,29,0,34),
            (283,s*111,24,0,30),(308,s*121,25,0,29),(320,s*126,23,0,30),(343,s*134,21,0,25),(357,s*144,17,0,20)]),silk,sleeve,28)
        # Three courses of moulded feather scales, each with a central rib.
        for tier in range(3):
            for i in range(8):
                a=-1.35+i*.4
                x=80+tier*8;start=170+tier*11
                ux=cos(a);uz=sin(a)
                p=[(s*(x+6*ux),start+3,uz*23,5),
                   (s*(x+23*ux),start+8,uz*35,11),
                   (s*(x+30*ux+8),start+16,uz*40,8),
                   (s*(x+42*ux+10),start+23+tier*9,uz*44,.4)]
                tube(p,armor,9,lambda b,j,k:(308+s*(70+8*j+2*tier+5*cos(k)),181+10*tier+6*j+3*sin(k)),.54)
                tube([(x0+s*ux*2,y-3.5,z0+uz*3,1.15) for x0,y,z0,w in p],seam,5)
        orb((s*69,178,16),(12,6,13),brass)
        bone('Elbow'+l,s*136,339,0,'Arm'+l)
        shell(spline([(318,s*126,19,0,26),(334,s*136,24,0,28),(351,s*145,27,0,29),
              (365,s*150,25,0,28),(410,s*171,18,6,23),(443,s*187,17,12,20),(449,s*188,15,14,16)]),silk,sleeve,30)
        def tilt(x,y,z,a):return x,y-(abs(x)-(145+.5*(y-350)))*.47,z
        shell([(350,s*145,28,0,32),(364,s*151,29,0,32),(391,s*162,24,3,28),(423,s*179,19,8,24),(444,s*187,19,12,23)],armor,sleeve,32,tilt)
        for y,c,z,r in [(350,145,0,29),(357,148,0,29),(434,183,10,20),(444,187,12,20)]:
            tube([(s*(c+r*sin(a)),y-.45*r*sin(a),z+(r+4)*cos(a),1.55) for a in [tau*j/24 for j in range(25)]],seam,6)
        curve([(s*133,357,31),(s*156,387,34),(s*176,440,31)],brass,1)
        # The flexible glove cuff overlaps both sides of the wrist joint.
        shell(spline([(437,s*185,16,11,19),(446,s*187,17,12,19),(452,s*189,15,15,17),
                      (457,s*191,15,18,16),(463,s*192,13,21,13),(470,s*192,8,23,9)]),
              hide,lambda x,y,z,a:(115+(abs(x)-190)*.5,462+z*.48),24)
        ring(s*189,451,15,16,17.5,.85,leather)
        # Flexible wrist, saddle leather finger stalls wrapped around the grip.
        bone('Grip' if s==1 else 'Draw',s*192,474,26,'Elbow'+l)
        archerHand(s,spline,hide,leather,skin,nail,crease,seam)
    archerBow(cord,brass,enamel,gem,string,rose)

def archerQuiver(leather,brass,seam,string,rose):
    global joint
    # Quiver sits diagonally above the draw shoulder, behind the harness.
    joint='Core'
    def Q(y):return -127+(y-145)*.52
    tube([(Q(y),y,-91,r) for y,r in [(423,26),(400,34),(314,39),(212,43),(137,41),(133,43)]],leather,24)
    for y in [410,395,231,204,152,140]:
        r=38 if y>300 else 45
        tube([(Q(y),y,-91,r),(Q(y-5),y-5,-91,r)],brass,24)
    for i in range(12):
        a=i*tau/12
        def point(y,angle):
            r=43-(y-240)*.033
            return Q(y)+r*cos(angle),y+.5*r*cos(angle),-91+r*sin(angle)
        curve([point(y,a) for y in [163,202,271,334,389]],seam,.87)
        for y in [175,250,341]:
            orb(point(y,a),(2.4,2.4,2.4),brass,n=7,h=4)
        for j in [-1,1]:
            curve([point(256,a),point(290,a+.25*j),point(324,a)],seam,1)
    for i in range(9):
        a=i*tau/9;x=cos(a)*27;z=-91+sin(a)*27;tip=55+14*sin(4*a)
        tube([(Q(168)+x,168,z,2.5),(Q(tip)+x,tip,z,2.5)],string,7)
        for s in [-1,1]:
            tube([(Q(tip+u)+x+s*d,tip+u,z,r) for u,d,r in [(5,3,1),(8,6,5),(32,5,4),(43,1,.5)]],rose if i%3 else string,6,flat=.42)

def archerBow(cord,brass,enamel,gem,string,rose):
    global joint
    # Recurved limbs, inlaid horn tips, silk binding and gold leaf detailing.
    joint='Grip'
    for s in [-1,1]:
        bone('TipUpper' if s<0 else 'TipLower',192,474+s*30,29,'Grip')
        limb=spline([(192,474+s*d,29+z,r) for d,z,r in [(0,0,9),(43,1,10),(72,11,12),(120,13,13),(187,-5,12),
                  (250,-52,10),(286,-85,9),(313,-93,8),(350,-82,6),(376,-65,3)]],5)
        tube(limb,cord,14)
        for side in [-1,1]:
            tube([(x+side*r*.92,y,z,r*.16) for x,y,z,r in limb],brass,6)
            tube([(x+side*r*.82,y,z+r*.35,2.1) for x,y,z,r in limb[7:30]],enamel,6)
        for j in [5,8,12,27,29,34,39,42]:
            tube([(x,y,z,r*1.11) for x,y,z,r in limb[j:j+2]],brass,12)
        for i in range(5):
            x,y,z,r=limb[10+i*3]
            for side in [-1,1]:
                orb((x+r*side,y,z),(2.2,4,3),gem,n=8,h=4)
        # Centre serving has a separate bone. Both string ends stay on the tips.
        start=len(points)
        tube([(192,474+366*s,-42,1.03),(192,455,-42,1.03)],string,8)
        groups[joint]=groups[joint][:-8]
        groups.setdefault('Nock',[]).extend(range(start+8,start+16))
    joint='Grip'
    for j in range(-7,8):ring(192,474+j*5,29,9,9,1.4,rose)
    bone('Nock',192,455,-42,'Grip')
    tube([(192,447,-42,1.7),(192,463,-42,1.7)],rose,8)

def archerHead(spline,curve,ink,brass,gem):
    global joint
    atlasFace=bpy.data.images.load(str(root/'archer/face.png'))
    atlasFace.pack()
    complexion=mat('Complexion','ffffff',0,.68,True,atlasFace)
    bone('Head',0,145,0,'Core')
    # Cranial vault & the facial envelope. The flattened front arcs carry
    # cheek pads, the orbital ridge, bridge, alae, cupid's bow and chin.
    def portrait(x,y,z,a):
        if y>92 and cos(a)<=.46:
            # Fit the profile between loose strands and the jaw shadow.
            # Keep the rear hairline tucked behind the ear.
            t=clamp((y-115)/19,0,1)
            u=1152-z*6.2
            nape=max(0,-z)*clamp((151-y)/20,0,1)
            u+=t*(1125-z*.55+nape*7.25-u)
            v=lerp(y,[(92,477),(115,621),(132,735),(143,809),(161,864)])
            edge=lerp(y,[(92,1410),(113,1400),(123,1330),(133,1309),(145,1250)])
            return clamp(u,832,edge),v+clamp((y-130)/12,0,1)*max(0,z)*2.5
        if cos(a)>.46:
            u=lerp(y,[(30,3.65),(53,5.1),(64,6.26),(135,6.26),(145,5.7),(180,3.6)])
            v=lerp(y,[(92,490),(144,814),(153,853),(181,987)])
            if y<=92:v=490+(y-92)*6.24
            return 385+u*x,clamp(v,151,990-abs(x)*u*1.14)
        if cos(a)>-.64:
            edge=lerp(y,[(37,1020),(54,944),(73,832)])
            return clamp(1152-z*6.2,edge,1420),clamp(477+(y-92)*6.24,161,810)
        return 1200-x*3.6,clamp(260+(y-77)*2.55,144,390)
    def shape(x,y,z,a):
        if cos(a)<0:return x,y,z
        q=abs(x)
        def bell(u,v,w,h):return exp(-((q-u)/w)**2-((y-v)/h)**2)
        z+=cos(a)**2*(2.3*bell(16,84,16,4)-3.8*bell(16,92,11,5)+1.5*bell(16,93,6,3)
             +3.6*bell(21,102,11,9)+5.5*bell(0,101,4.5,14)+6.1*bell(0,110,5.2,4.1)
             +3.8*bell(5,113,3,2.7)-1.4*bell(0,118,1,3)+1.9*bell(3,124,7,2.2)
             +1.4*bell(0,128,7,2)-1.6*bell(0,132,8,2.4)+1.7*bell(0,137,11,4))
        return x,y,z
    head=[(18,0,5,-17,6),(23,0,21,-14,29),(33,0,35,-9,44),(49,0,43,-5,52),
          (63,0,44,-3,54),(79,0,42,-2,54),(87,0,40,-1,51),(93,0,39,0,49),(100,0,38,1,49),
          (108,0,36,3,47),(116,0,33,6,44),(123,0,30,10,40)]
    throat=spline([
        (108,36,3,108,50,108,-44),
        (116,33,6,116,50,116,-38),
        (122,30,8,123,50,120,-33),
        (127,27,9,129,49,123,-30),
        (130,25,8,135,46,126,-28),
        (132,23.8,6,140,44,129,-27),
        (134,23,4,144,40,132,-26),
        (136,22.6,2,145,35,135,-25.5),
        (139,22.4,1,144,29,138,-25),
        (143,22.3,0,144,25,142,-24.5),
        (148,22.5,0,148,23.6,148,-24.4),
        (156,24,0,156,25,156,-26),
        (167,28,1,167,32,167,-30),
        (180,36,2,180,42,180,-36),
        (192,44,2,192,45,192,-39)],4)[5:]
    portraitSkin(head,throat,complexion,portrait,shape,ink)
    for s in [-1,1]:
        orb((s*37,102,-5),(6,14,9),complexion,lambda x,y,z,a:(1213-z*5,531+(y-102)*6),20,10)
        curve([(s*39,112,1),(s*40,121,1),(s*40,132,1)],brass,.65)
        orb((s*40,132,1),(2.3,6,2.3),gem)
        for i in range(6):
            curve([(s*(12+i),39,36,.72),(s*(25+i*.84),58,39,.91),(s*(30+i*.91),84,34,.62),(s*(27+i),114,32,.34),(s*(29+i),156+7*sin(i),26,.08)],ink,n=5)
    # Hand-combed locks around the temple to the high knot.
    for i in range(30):
        a=tau*i/30
        line=[]
        for j in range(10):
            t=j/9;b=(.51+1.22*t) if cos(a)<0 else (.62+.62*t)
            line.append((sin(a)*45*sin(b),67-48*cos(b),-6+54*sin(b)*cos(a),.34+.83*sin(t*pi)))
        tube(line,complexion,5,lambda p,j,a:(1070+16*j+7*sin(a),192+70*sin(i*.72)+10*cos(a)))
    orb((0,23,-26),(28,21,29),ink,n=24,h=12)
    for y,r in [(16,25),(23,29),(28,30)]:ring(0,y,-26,r,28,2,brass)
    orb((0,21,4),(14,9,6),gem)
    bone('Pony',0,22,-39,'Head')
    for i in range(45):
        a=tau*i/45;dx=sin(a);dz=cos(a)
        h=random.uniform(287,403)
        strand=[(dx*18,27,-34+dz*12,5),(dx*21,13,-64+dz*10,7),
                (dx*22,40,-93+dz*20,7),(dx*27+4,114,-107+dz*21,7),
                (dx*27+16,189,-128+dz*19,6.5),(dx*24+21,246,-137+dz*18,5),
                (dx*17+3,h*.92,-145+dz*12,3),(dx*16-12,h,-146+dz*12,.2)]
        tube(spline(strand,3),silk,6,lambda p,j,b:(838+dx*15+3*sin(b),50+j*10),.67)

def archerHand(s,spline,hide,leather,skin,nail,crease,seam):
    # Local axes of the grip and the nocking point. Both gloves have a
    # cupped palm and four separate rays, but only the string hand uncurls.
    holding=s>0
    def P(x,y,z):return s*(192+x),474+y,26+z
    def glove(x,y,z,a):
        return (498 if holding else 115)+.47*(x-s*192),clamp(466+(y-474)*.52,452,482)
    def patch(c,r,mat=hide):
        orb(P(*c),r,mat,glove if mat==hide else None,18,10)
    def seamline(line,mat=seam,r=.46):
        tube(spline([(*P(*p),r) for p in line],3),mat,6)
    # Swept, slightly oval phalanges. The radius narrows at creases and
    # bulges at each interphalangeal joint. Both poses share topology.
    def finger(path,opened=None,bare=False,thumb=False):
        def build(spine):
            seg=spline([(*P(x,y,z),w) for x,y,z,w in spine],4)
            # Constrict the last joint and round the pads. The cuff of
            # each finger stall extends just beyond the first knuckle.
            for j in range(len(seg)):
                t=j/(len(seg)-1)
                r=seg[j][3]*(1-.13*exp(-((t-.67)/.062)**2)-.105*exp(-((t-.41)/.04)**2))
                seg[j]=(*seg[j][:3],r)
            if bare:
                cut=12 if thumb else 14
                tube(seg[:cut+1],hide,12,lambda p,j,a:(488+12*(.5+.5*sin(a)),457+1.6*j),.92)
                tube(seg[cut:],skin,12,flat=.94)
                tube([(*v[:3],v[3]+.24) for v in seg[cut-1:cut+1]],crease,12)
                # Nail follows the dorsal surface of the last phalanx.
                last=len(seg)-1
                arc=[]
                for j,width in [(last-9,.4),(last-8,.54),(last-5,.55),(last-3,.29),(last-2,.05)]:
                    p=V(seg[j][:3])
                    tangent=(V(seg[j+1][:3])-V(seg[j-1][:3])).normalized()
                    normal=tangent.cross(V((0,1,0)))*(-s if not thumb else s)
                    p+=normal.normalized()*seg[j][3]*.935
                    arc.append((*p,seg[j][3]*width))
                tube(arc,nail,8,flat=.18)
            else:
                tube(seg,hide,12,lambda p,j,a:(484+15*(.5+.5*cos(a)),456+min(j,26)),.96)
                for j in (10,16):
                    tube([(*v[:3],v[3]+.18) for v in seg[j:j+2]],crease,10)
        start=len(points)
        build(path)
        if opened is None:return
        # Generate the relaxed pose with the same sweep frames. Only the
        # displacements are exported, never the duplicate hand.
        count=len(points)-start
        f0,t0=len(faces),len(tex)
        build(opened)
        assert len(points)-start==2*count
        for i in range(start,start+count):
            dx,dz,dy=V(points[i+count])-V(points[i])
            portraitKeys['Open'][i]=(dx*500,-dy*500,-dz*500)
        del groups[joint][-count:]
        del points[-count:];del faces[f0:];del tex[t0:];del material[f0:]
    if holding:
        # Thenar pad behind the bow. The fingertips overlap the far edge of
        # the wrap, leaving the bow visible in the web of the thumb.
        patch((3,-2,-11),(14,19,10))
        patch((11,-2,-4),(8,18,12))
        patch((-6,-9,-9),(9,11,10))
        for i,(y,r,tip) in enumerate([(-13.6,4.38,-10),(-4.4,4.6,-13),(4.8,4.21,-10.5),(13.2,3.54,-5)]):
            l=i*.82
            finger([(11,y-1,-7,r*1.13),(15-l*.35,y,2-l*.3,r*1.06),
                    (15-l*.33,y+.67,10-l*.2,r),(11-l*.34,y+.95,16.6-l*.43,r*.93),
                    (3-l*.44,y+.48,18.1-l*.64,r*.95),(tip+3,y-.7-i*.3,16.1-l*.54,r*.8),
                    (tip,y-2.1-i*.52,12.1-l*.28,r*.76),(tip-.6,y-2.35-i*.53,10.4-l*.32,r*.57),
                    (tip-.7,y-2.5-i*.54,9.53-l*.32,.18)],bare=True)
        finger([(-4,-10,-14,8),(-12,-13,-9,6),(-16,-14,-1,5.2),
                (-17,-11,9,4.8),(-14,-7,16,4.4),(-10,-4,19.5,3.9),(-7,-3,20,2.5),(-6.1,-3,20,.3)],bare=True,thumb=True)
        seamline([(13,-13,-13),(16,-3,-11),(15,8,-9),(11,13,-7)])
        return
    # The forearm enters from -Z at full draw. At rest the wrist rotates
    # so the fingers hang in front of the thigh.
    patch((7,3,-19),(8.8,17.6,19))
    patch((2,0,-29),(12.7,14,12))
    patch((2,3,-13),(9,16,12))
    patch((-1,-5,-17),(8,10,14))
    for k in range(3):
        patch((13.7,8*k-6,-18),(2.5,3.6,9),leather)
    seamline([(11,-11,-23),(15,-4,-25),(15,8,-25),(11,15,-23)],seam,.46)
    for i,(y,r,d) in enumerate([(-5.5,4.3,1.),(4.7,4.6,1.06),(13.3,4.15,.91),(20.5,3.45,.68)]):
        off=i*1.45;v=i*.92
        curved=[(8,y*.71,-21,r*1.44),(9,y*.91,-11-off,r*1.26),
                (8,y,-3-off,r),(5,y,4-off,r*.95),(-1,y,6-off,r*.91),
                (-6,y,3-off,r*.87),(-7,y,-1-off,r*.77),(-7,y,-3-off,r*.51),(-7,y,-4-off,.2)]
        opened=[(8,y*.71,-21,r*1.44),(9,y*.91,-11-off,r*1.26),
                (8,y,-3-off,r),(7-v,y*1.07,5*d-off,r*.95),(5-v*1.5,y*1.1,11*d-off,r*.91),
                (2-v*2,y*1.14,16*d-off,r*.87),(-1-v*2,y*1.17,20*d-off,r*.77),
                (-2.4-v*2,y*1.17,21*d-off,r*.61),(-3.5-v*2,y*1.17,21.9*d-off,.2)]
        finger(curved,opened,bare=i>=2)
    finger([(-1,-5,-22,7.4),(-7,-8,-17,6.4),(-10,-10,-11,5.7),(-10,-10,-5,5),
            (-8,-9,-1,4.7),(-5,-8,1,3.6),(-3,-8,2,2),(-2.5,-8,2,.1)],
           [(-1,-5,-22,7.4),(-7,-8,-17,6.4),(-11,-11,-11,5.7),(-13,-13,-4,5),
            (-13,-15,1,4.7),(-12,-16,5,3.6),(-11,-16,7,2),(-10,-16,7.5,.1)],True,True)


