"""Portrait plates, hair and hands for the remaining human ranks.
Loaded by legion.py. Plate space in pixels, sculpt in the same units as the swordsman.
"""
# plate, centre, eyes, half pupil spacing, nose, lips, chin, hairline, width
likeness={
 '00':(0,259,166,78,264,348,451,0,1.09),'01':(0,769,149,76,232,317,420,0,1.12),
 '02':(0,1285,160,75,252,323,431,32,1.24),'03':(0,258,677,79,770,857,977,0,1.24),
 '04':(0,771,676,78,774,852,957,0,1.10),'06':(0,1285,694,76,774,852,957,552,1.17),
 '10':(1,264,208,66,298,361,452,80,1.04),'11':(1,770,187,68,280,352,438,30,1.08),
 '12':(1,1283,190,71,278,343,439,95,1.23),'13':(1,267,710,68,806,873,967,581,1.07),
 '14':(1,771,692,71,788,853,947,550,1.18),'15':(1,1285,698,71,792,868,968,553,1.11),
 '20':(2,263,180,77,276,357,469,102,1.15),'22':(2,770,176,76,263,342,451,30,1.22),
 '25':(2,1287,179,75,275,348,451,43,1.18),'26':(2,268,682,75,775,859,959,531,1.14),
 '16':(2,772,681,69,771,840,941,536,1.12),'55':(2,1291,678,74,772,852,946,534,1.15),
 '05':(3,264,196,70,292,353,444,32,1.03),'21':(3,775,203,70,302,364,445,56,1.01),
 '32':(3,1283,200,71,299,366,451,36,1.02),'33':(3,270,709,75,812,883,972,542,1.04),
 '35':(3,777,717,74,822,885,975,563,1.01),'57':(3,1289,701,71,806,880,966,541,1.04),
 '50':(4,322,232,90,332,425,547,36,1.10),'51':(4,951,239,90,333,422,556,75,1.26),
 '54':(4,327,851,92,963,1061,1180,680,1.12),'56':(4,954,841,91,944,1035,1150,671,1.26)
}
# Drop, half arc at the root (radians), spread at chest, curl of moustache
whiskers={'01':(121,1.37,35,0),'02':(53,1.45,42,1),'11':(44,.33,10,0),
 '12':(34,1.4,37,0),'14':(91,1.38,38,0),'15':(135,.74,28,0),
 '16':(148,1.38,43,.56),'22':(10,1.28,32,0),'25':(41,1.34,32,1),
 '26':(98,.66,23,0),'55':(82,.42,15,.67),'56':(125,1.44,47,1.2)}
silverRanks={'01','15','16','26','35'}

def rankPortrait(cap,plate,bulky,lady):
    global neckWeights,faceVertices
    neckWeights={}
    page,cx,eye,e,nose,lip,chin,hairline,w=likeness[key]
    img=bpy.data.images.load(str(root/'faces'/f'{page}.png'));img.pack()
    skin=mat('Complexion','ffffff',.12 if key in {'06','50'} else 0,.68,True,img)
    def uv(x,y):return (cx+x)*W/img.size[0],y*H/img.size[1]
    def sample(x,y):return uv(e*(1.51+.24*x),eye+e*(.85+.36*y))
    def portrait(x,y,z,a):
        c=cos(a)
        # Project through the front elevation, turning into the temple before
        # the painted ears. The nape uses a small area of unmarked cheek.
        q=abs(x)/w
        bare=hairline==0
        top=eye-1.83*e if bare else hairline-.25*e
        v=lerp(y,[(19,top),(54,eye-1.62*e if bare else hairline),(92,eye),(110,nose),(125,lip),(144,chin)])
        # Fold at the extremity of the painted cheek rather than stretching
        # the ear, hair and background out across the mandible.
        edge=1.99 if lady or key in {'10','51','54','56','11','13'} else 2.14
        u=min(edge,(q-.31*max(0,q-24))/16.2)
        behind=clamp((.54-c)/.37,0,1)
        vertical=clamp((y-99)/25,0,1)
        jaw=clamp((y-111)/25,0,1)
        full=key in whiskers and whiskers[key][1]>1
        u=min(u,edge-jaw*(.25 if full else .63))
        u+=(edge-.04-.49*vertical-u)*behind
        if bare and y<95:v-=behind*(1-clamp((y-80)/15,0,1))*e*.28
        if y>96:
            v+=(eye+e*(.65+.37*vertical)-v)*behind
        if full:
            field=clamp((y-103)/23,0,1)*clamp((q-16)/11,0,1)
            u+=(2.11-u)*field
            v+=(lerp(y,[(103,eye+.66*e),(125,lip+.08*e),(143,chin)])-v)*field
        return uv(math.copysign(u*e,sin(a)),v)
    def shape(x,y,z,a):
        if cos(a)<=0:return x,y,z
        q=abs(x)/w
        def bell(u,v,b,h):return exp(-((q-u)/b)**2-((y-v)/h)**2)
        r=1.28 if bulky or key in {'14','56','55'} else .67 if lady or key=='10' else 1
        z+=cos(a)**2*((2.68*bell(15,85,15,5)-4.2*bell(16,92,11,5))*r
          +2.1*bell(16,93,6,3)+3.4*bell(23,102,12,9)+5.7*bell(0,101,5.1,15)
          +(5.7+1.6*r)*bell(0,110,5.45,5.15)+4.6*bell(6,112,3,2.8)
          -1.5*bell(0,117,1.5,2.6)+2.7*bell(3,123,8,2.4)+2.15*bell(0,127,8,2)
          -1.55*bell(0,132,9,2.4)+2.6*r*bell(0,137,13,5)+1.4*bell(0,151,5,4))
        if key in {'50','57'}:z-=4.5*bell(26,115,8,11)
        return x,y,z
    head,throat=cranialSections()
    head=[(y,0,b*w*(1-.086*exp(-((y-53)/24)**2)),d,r) for y,_,b,d,r in head]
    throat=[(y,b*w*(1+(.095 if bulky else -.067 if lady else 0)*exp(-((y-128)/8)**2)),*row) for y,b,*row in throat]
    start=len(points)
    cols=88
    portraitSkin(head,throat,skin,portrait,shape,None,cols,5)
    # Give the unphotographed half of the head its own diffuse material.
    # Keep a shared, smooth mesh across the join, including the neck.
    scalp=mat('Scalp','ffffff',.12 if key in {'06','50'} else 0,.68)
    faceVertices=(start,len(points),scalp,img,sample,cols)
    for i in range(len(faces)-1,-1,-1):
        ids=faces[i]
        if ids[0]<start:break
        x,z,y=map(lambda s:sum(s)/len(ids),zip(*(points[j] for j in ids)))
        h=1000-y*500
        if -z*500<13 or h<52 or h>142 or (h>129 and -z*500<33):
            material[i]=scalp
    rows=(len(points)-start)//cols
    def at(i,j):
        x,z,y=points[start+i*cols+j%cols]
        return V((x*500,1000-y*500,-z*500))
    # Interpolate the actual cheek mesh. Roots follow the jaw even on
    # broader faces, and inherit the exact texture coordinates of the skin.
    def surface(a,y):
        t=a*cols/tau;j=math.floor(t)
        def row(i):return at(i,j).lerp(at(i,j+1),t-j)
        p=row(0)
        for i in range(1,rows):
            q=row(i)
            if q.y>=y or q.y<p.y:return p.lerp(q,clamp((y-p.y)/max(.01,q.y-p.y),0,1))
            p=q
        return p
    silver=key in silverRanks
    hair=mat('Silk hair','cdbfb1' if silver else '692622' if key=='51' else '211c20',.02,.57)
    gloss=mat('Guard hairs','f2e4d4' if silver else 'a9462b' if key=='51' else '453337',.03,.46)
    for s in (-1,1):
        p0,t0=len(points),len(tex)
        swordEar(s,skin)
        for i in range(p0,len(points)):
            x,z,y=points[i]
            h=1000-y*500
            tip=clamp((99-h)/15,0,1)**2 if key=='51' else 0
            if key in {'06','01'} and h>99:h+=(h-99)*(1.14 if key=='06' else .51)
            points[i]=(x*w+s*.034*tip,z+.014*tip,(1000-h-1+14*tip)*.002)
        for i in range(t0,len(tex)):
            u,v=tex[i]
            a,b=sample((u*W-1224)/75,((1-v)*H-461)/117)
            tex[i]=(a/W,1-b/H)
        if lady or key in {'02','51'}:
            x=s*42*w
            ring(x,119,-5,4,6,.92,trim,True,16)
            if lady:
                tube([(x,125,-5,.64),(x,137,-4,.45)],gold)
                orb((x,138,-4),(2.3,4,2.3),jade if key in {'05','35'} else rose)
    if key in whiskers:beard(surface,portrait,skin,uv,e,chin,hair,gloss)
    if hairline:coiffure(w,head,throat,hair,gloss,plate,cap)
    return skin,sample

def beard(surface,portrait,skin,uv,e,chin,hair,gloss):
    length,arc,width,curl=whiskers[key]
    short=length<20
    long=length>70
    rng=random.Random(int(key)+203)
    if short:
        # Close-cropped whiskers follow the chin rather than hanging
        # down from it. Individual tips break up the jaw silhouette.
        for j in range(280):
            a=rng.uniform(-1.29,1.29)
            y=137-17*(abs(a)/1.3)**3+rng.uniform(-2,3)
            p=surface(a,y)
            n=V((sin(a),0,cos(a)))
            q=surface(a*.96,y+2)
            r=surface(a*.89,y+4)
            tube([(*(p-n*.6),.09),(*(q+n*.86),.39),(*(r+n*1.15+V((0,2,0))),.04)],hair if j%4 else gloss,4)
        return
    # The near face of the beard continues the cheek texture. Turn it
    # under the chin and close the back against the throat, not the collar.
    def rootPoint(q):
        a=arc*q
        y=135+2*sin(abs(q)*pi)-19*abs(q)**4*max(0,arc-.52)
        return surface(a,y)
    def lockPoint(q,t,p,back=False):
        fade=1-exp(-t*6)
        swell=sin(pi*t)
        end=144+length*(1-.39*q*q)+(2+length*.046)*sin(q*19+1)
        x=p.x+(width*q*(1-.48*t**3)-p.x)*fade+1.8*sin(6*t+q*8)*swell
        y=p.y+(end-p.y)*t
        z=lerp(y,[(113,48),(139,51),(149,54),(166,64),(187,78),(220,94),(265,115),(300,123)])
        z-=q*q*(21 if arc>1 else 8)*(1-.51*t)
        z+=(1.35*sin(q*41+4*t)+.8*sin(q*84-5*t))*swell
        z=p.z-2.4+(z-p.z+2.4)*fade+3*swell
        if arc>1:
            # Round the cheek edge back towards the ear and fill beneath
            # the jaw before the beard separates from the throat.
            z-=9*q**4*sin(pi*t**.66)
            x+=q**3*3*sin(pi*t**.6)
            inset=abs(q)**12*(1-t)**6
            x*=1-.15*inset
            y+=inset*(1.8+1.3*sin(71*q))
        if back:z-=min(27,width*.84)*(.55+.45*swell**.6)*(1-.94*abs(q)**4)
        return V((x,y,z))
    prev=None
    n=56
    margin=min(1.25,width/28)
    tipV=(math.floor(chin/(627 if key=='56' else 512))+1)*(627 if key=='56' else 512)-10
    tipV=min(tipV,chin+e*(.33 if key in {'12','25','02'} else .74))
    for k in range(18):
        t=k/17;row=[]
        for j in range(2*n+2):
            back=j>n
            q=2*(2*n+1-j if back else j)/n-1
            p=rootPoint(q)
            u,v=portrait(*p,q*arc)
            a,b=uv(q*margin*e,tipV)
            f=1-(1-t)**(5+abs(q)**3*7)
            if abs(q)>.77:f=max(f,clamp((abs(q)-.77)*6,0,1)*(.56+.24*t))
            row.append((vertex(lockPoint(q,t,p,back)),(u+(a-u)*f,v+(b-v)*f)))
        if prev:
            for j in range(len(row)):
                patch=[prev[j-1],row[j-1],row[j],prev[j]]
                poly([i for i,_ in patch],skin,[coord for _,coord in patch])
        else:poly([i for i,_ in row],skin,[coord for _,coord in row])
        prev=row
    poly([i for i,_ in row],skin,[coord for _,coord in row])
    # Soft-edged tips in several lengths, with finer flyaways.
    for j in range(60):
        q=rng.uniform(-1,1);p=rootPoint(q)
        path=[]
        radius=rng.uniform(.17,.64)
        for i in range(10):
            t=i/9
            x,y,z=lockPoint(q,t,p)
            path.append((x+t*t*sin(j)*2,y+t**3*(1+length*.093)*(1+sin(j*13)),z+.5-.7*cos(t*8+j),.045+radius*sin(pi*t)**.5))
        tube(path,hair if j%4 else gloss,4)
    # Break the chin line with fine undergrowth. Each follicle starts
    # just below the textured skin and follows its normal before curling
    # forward into the long locks. The central tuft rises to the lower lip.
    shadow=mat('Beard roots','97816d' if key in silverRanks else '352621')
    for j in range(228 if arc>.5 else 108):
        q=rng.uniform(-1,1)
        a=q*min(arc,.76)
        n=V((sin(a),0,cos(a)))
        h=130+5*(1-exp(-(a/.21)**2))+rng.uniform(-.5,4.9)
        p=surface(a,h)
        mid=surface(a+.006*sin(j),h+2)
        r=surface(a*1.04,141)
        base=rootPoint(a/arc)
        tail=lockPoint(a/arc,.16,base)
        radius=rng.uniform(.105,.34)
        tube([(*(p-n*.26),.02),(*(mid+n*.66),radius),
              (*(r+n*1.52),radius*.93),(*(tail+n*.3),.03)],
             shadow if j%3==0 else hair if j%5 else gloss,4)
    if arc>1:
        for s in [-1,1]:
            for i in range(102):
                q=rng.uniform(.42,1)
                a=s*q*arc
                y=132-15*q**3+rng.uniform(-5,5)
                p=surface(a,y)
                n=V((sin(a),0,cos(a)))
                end=s*q*.91
                base=rootPoint(end)
                path=[(*(p-n*.54),.035)]
                size=rng.uniform(.13,.44)
                for k in range(1,7):
                    t=k/6
                    h=y+(base.y-y)*t
                    b=surface(a*(1-.09*t),h)+n*(.66+t)
                    target=lockPoint(end,.045+.27*t,base)+n*1.42
                    path.append((*b.lerp(target,t*t),size*sin(pi*t)**.5+.035))
                tube(path,shadow if i%3==0 else hair if i%7 else gloss,4)
    # Moustache, from the philtrum across the lip corners. Recess the
    # first control points, leaving the vermilion edge unobstructed.
    for s in [-1,1]:
        for j in range(14):
            q=j/13
            a0=.045+.23*q
            path=[]
            for i in range(8):
                t=i/7
                a=a0+(.56-a0)*t
                y=118.4+3*q+(6+2*q)*t**1.7
                x,y,z=surface(s*a,y)
                path.append((x,y,z-1.1+2.65*sin(t*1.79)+.54*sin(j),.16+.52*sin(t*2.1)))
            l=7 if key=='11' else 18 if not long else 37
            path.extend([(x+s*(2+6*curl),y+l*.33,z+1.8,.47),
                        (x+s*(2+16*curl+2*q),y+l*(1-.84*curl)+4*q,z+5-6*curl,.25),
                        (x+s*(3+24*curl+1.6*sin(j)),y+l*(1.04-1.23*curl)+4*q,z+6-11*curl,.035)])
            tube(spline(path,3),hair if j%5 else gloss,4)

def coiffure(w,head,throat,hair,gloss,plate,cap):
    sections=spline(head,4)[:-4]+[(p[0],0,p[1],p[2],p[2]-p[6]) for p in throat]
    table=[[(p[0],p[i]) for p in sections] for i in (2,3,4)]
    def capPoint(a,t):
        arc=abs((a+pi)%tau-pi)
        h=lerp(arc,[(0,57),(.46,54),(.78,59),(1.04,73),(1.26,79),(1.39,97),(1.56,83),(1.88,90),(2.37,120),(pi,131)])
        y=19+(h+1.14*sin(17*a)-19)*t**1.48
        b,c,d=[lerp(y,q) for q in table]
        r=4.5+1.1*sin(17*a+1.6*t)+.57*sin(43*a+2*t)-5.8*t**14
        return (sin(a)*(b+r),y-4*(1-t),c+cos(a)*(d+r))
    rings=[]
    for i in range(20):
        row=[vertex(capPoint(tau*j/96,i/19)) for j in range(96)]
        if rings:
            for j in range(96):poly([row[j-1],row[j],rings[-1][j],rings[-1][j-1]],hair)
        else:poly(row,hair)
        rings.append(row)
    if key=='06':
        orb((0,21,-13),(24,21,23),hair)
        for k,n in enumerate([8,14,20,23,25,26,27]):
            for j in range(n):
                a=tau*(j+.5*(k%2))/n
                x,y,z=capPoint(a,.17+.13*k)
                orb((x*.965,y-1,z*.975),(8,8,8),hair,n=10,h=6)
        orb((0,1,-13),(5,5,5),gold)
        return
    for j in range(52):
        a=tau*j/52
        tube([(*capPoint(a+.045*sin(t*pi),t),.12+.47*sin(t*pi)) for t in [i/15 for i in range(16)]],gloss,4)
    if key in {'05','13','15','16','21','26','32','33','35','51','54','57','56'}:
        for j in range(-8,9):
            q=j/8
            y=326+63*cos(13*q)+81*(1-q*q)
            if key=='21':y-=58
            path=[(q*38,68,-35,8),(q*46,94,-59+q*q*26,12),(q*48,144,-72+q*q*24,11),
                  (q*69,208,-88+q*q*13,14),(q*75+8*sin(j),y-49,-108+7*sin(3*j),9),(q*81+7*cos(j),y,-122,.18)]
            if key in {"16","33","54","57","56"}:path[1]=(q*42,94,-56+q*q*24,11)
            tube(spline(path,3),hair,8)
            curve([(x,b,z-r,.18+r*.046) for x,b,z,r in path],gloss,n=4)
        for s in [-1,1]:
            for j in range(4):
                curve([(s*(32*w+j),61,30,1.1),(s*(37*w+j),92,17,1.85),(s*(38*w+j),123,13,.83),(s*(40*w+j),147+7*sin(j),12,.1)],hair,n=5)
    if key in {'35','51'}:
        for s in [-1,1]:
            if key=='35':
                tube([(s*31,53,-15,16),(s*48,23,-20,18),(s*61,-17,-21,.4)],hair,16,flat=.63)
                tube([(s*34,44,-2,7),(s*47,24,-8,11),(s*59,-9,-18,.3)],rose,10,flat=.48)
            else:
                curve([(s*29,54,-7,14),(s*51,31,-6,10),(s*57,4,-11,.35)],gold,n=14)
                curve([(s*15,129,47,3.5),(s*18,126,51,2.9),(s*19,119,53,.2)],white,n=9)
        return
    if key in {'12','20'}:
        cloth=mat('Headband','c59233' if key=='12' else '73222a')
        shell([(51,0,49*w,-5,65),(57,0,50*w,-4,67),(69,0,49*w,-4,65)],cloth,n=48,
              deform=lambda x,y,z,a:(x,y+5*sin(a)-2*cos(a*2),z))
        for y in (52,67):
            tube([(49.7*w*sin(a),y+5*sin(a)-2*cos(a*2),-4+66*cos(a),.79) for a in [i*tau/48 for i in range(49)]],gold,5)
        for s in [-1,1]:curve([(0,60,-69,8),(s*27,98,-69,9),(s*47,148,-77,5),(s*54,180,-88,.3)],cloth)
    if key in {'10','12','13','15','20','21','26','32'}:
        for x in ([-33,33] if key=='10' else [0]):
            orb((x,18,-22),(23,23,26),hair,n=20,h=12)
            for y in (23,28):ring(x,y,-22,23,26,2,rose if key in {'10','21'} else gold)
            tube([(x-35,15,-23,1.1),(x+35,14,-23,2)],trim)
            orb((x+35,14,-23),(4,4,4),jade)
        return
    # Court caps and martial crowns. Preserve the original costume motifs.
    fx,sx,bx,top,eye,_,_,_,radius,_,_=guides[key]
    def fabric(x,y,z,a):
        return (fx if cos(a)>0 else bx)+x*.128,lerp(y,[(13-cap,top+1),(60,eye-radius*.83)])
    r=51*w
    high=key in {'54','57','11','50'}
    shell([(14-cap,0,r*.62,-10,39),(23-cap,0,r*.68,-10,45),(39,0,r,-5,66),(60,0,r,-4,65)],plate,fabric,48)
    for y,b,c,d in [(59,r,-4,65),(50,r,-5,66),(19-cap,r*.67,-10,44)]:
        ring(0,y,c,b,d,1.65,trim,n=44)
    if key in {'55','56'}:
        shell([(10-cap,0,98,0,88),(19-cap,0,101,0,90)],iron,n=8)
        for x in range(-80,81,20):
            tube([(x,16-cap,77,.6),(x,49,77,.6)],gold)
            for y in range(19-cap,49,13):orb((x,y,77),(2.1,3,2.1),jade,n=7,h=4)
    elif not high:
        for s in [-1,1]:
            for i in range(4):
                curve([(s*r*.78,52-i*5,7,6),(s*(r+9),40-i*6,2,6.8),
                       (s*(r+20+6*i),12-cap*.55+i*14,-30,.22)],trim,n=7)
        ring(0,37,62,8,12,1.5,gold,True)
        orb((0,37,62),(7,11,5),jade if key!='33' else rose)

def rankHand(s,F,skin,sample):
    # The weapon shaft passes through the palm at (F,530,43).
    def project(p,j,a):return sample((p.x-s*F)/38,(p.y-522)/54)
    def palm(x,y,z,a):return sample((x-s*F)/37,(y-522)/47)
    orb((s*F,520,29),(24,32,19),skin,palm,18,11)
    for j in range(4):
        x=s*(F-16+10.8*j)
        d=[0,3,1,-5][j]
        path=[(x,528,27,6),(x,543+d,33,6.2),(x,547+d,48,5.7),(x,539+d,59,5.3),(x-s,528+d,59,4.4),(x-s,526+d,57,2)]
        if s<0 and key!='22':
            path=[(x,528,29,6),(x,546+d,31,5.9),(x,560+d,38,5.2),(x+s,568+d,48,4.3),(x+s,569+d,50,2)]
        tube(spline(path,3),skin,8,project)
    tube(spline([(s*(F-12),504,34,9),(s*(F-22),513,47,8),(s*(F-20),525,61,7),
                 (s*(F-8),531,65,6),(s*(F-5),531,65,3)],3),skin,10,project)

def toneSkin(mesh):
    # Equalize diffuse lighting baked into the portrait at the temples,
    # crown and under the chin. Corner colours preserve the UV islands.
    start,end,slot,img,sample,cols=faceVertices
    width,height=img.size
    pixels=np.empty(width*height*4,np.float32)
    img.pixels.foreach_get(pixels)
    pixels=pixels.reshape(height,width,4)
    def mean(u,v):
        x,y=int(u*width),int(v*height)
        return pixels[y-4:y+5,x-4:x+5,:3].mean(axis=(0,1))
    a,b=sample(-.45,.27)
    tone=mean(a/W,1-b/H)*.93
    attr=mesh.color_attributes.new(name='Cheek',type='BYTE_COLOR',domain='CORNER')
    values=np.ones((len(mesh.loops),4),np.float32)
    layer=mesh.uv_layers.active
    # Use the front UV exactly at the perimeter. Carry each boundary
    # colour a few rings into the unpainted side and then fade to midtone.
    border={}
    sides=[]
    for p in mesh.polygons:
        if not start<=p.vertices[0]<end:continue
        if p.material_index==slot:
            sides.append(p)
        else:
            for i in p.loop_indices:
                j=mesh.loops[i].vertex_index
                if j not in border:border[j]=mean(*layer.data[i].uv)
    boundary=set(i for p in sides for i in p.vertices if i in border)
    color={j:border[j] for j in boundary}
    for step in range(6):
        new={}
        for j,c in color.items():
            for k in (j-1,j+1,j-cols,j+cols):
                if start<=k<end and k not in color:new.setdefault(k,[]).append(c)
        for j,cc in new.items():
            color[j]=np.mean(cc,axis=0)*.63+tone*.37
    for p in sides:
        for i in p.loop_indices:
            j=mesh.loops[i].vertex_index
            values[i,:3]=color.get(j,tone)**2.2
    attr.data.foreach_set('color',values.ravel())
