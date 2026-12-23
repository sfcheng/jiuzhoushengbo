# Four-legged ranks, vermilion bird and the nine-headed serpent.
# Fitted in 460px reference space, side elevation facing left.
def beast():
    global joint
    if key=='36':return hydra()
    bird=key=='44';tiger=key=='42';rhino=key=='43';dragon=key=='46'
    horned=key in {'45','46'}
    pelt=silk if tiger or bird else armor
    # Front, back, head centre, cheeks, torso centre on profile, rib depth, hip height
    X,B,Y,D,S,Q,hip={
      '42':(44,419,54,31,238,33,681),
      '43':(49,412,57,26,265,38,642),
      '44':(41,418,48,10,132,21,638),
      '45':(45,414,51,14,200,11,588),
      '46':(37,423,42,12,177,9,547)
    }[key]
    w=174 if rhino else 99 if horned else 134
    L=202 if rhino else 171 if tiger else 195
    z0=363 if tiger else 323 if not bird else 139
    y0=hip-(361 if horned else 384 if bird else 93 if tiger else 38)
    def body(x,y,z,a):
        if abs(cos(a))>.94 or bird:
            return ((X if cos(a)>0 else B)+(1 if cos(a)>0 else -1)*x/w*(22 if bird else 17 if horned else 29),
              clamp((y-hip)*.12+114,91,144) if bird else (88 if dragon else 115 if horned else 76)+clamp((y-hip)*.095,-12,12))
        return S-z*(.125 if dragon else .204), (84 if dragon else 112 if horned else 69)+Q*clamp((y-hip)/190,-1,1)
    bone('Core',0,hip,0)
    if bird:
        orb((0,hip-49,0),(129,202,194),silk,body,36,20)
    else:
        # Longitudinal sections of thorax, waist, muscular haunches and scapulae.
        for z,rad,depth in [(-L,.95,132),(0,1,234),(L,1.03,141)]:
            orb((0,hip-30,z),(w*rad,w*(1 if z==0 else 1.12),depth),pelt,body,32,16)
        if rhino or key=='45':
            for z in (-L,L):
                for i in range(3):
                    y=hip-119+i*37;r=w*(.98+.11*sin(i))
                    shell([(y-47,0,.69*r,z,82),(y,0,r,z,125),(y+26,0,1.07*r,z,139)],armor,body,32)
                    ring(0,y+26,z,1.07*r,139,3,trim)
                for s in [-1,1]:
                    orb((s*w,hip-63,z),(29,49,44),gold)
                    orb((s*(w+24),hip-63,z),(15,28,25),jade)
                    for i in range(8):
                        a=i*tau/8
                        orb((s*(w+21),hip-63+31*sin(a),z+30*cos(a)),(6,6,6),trim)
                    for i in range(5):
                        lock(s*(w+19),hip-29,z+5*i,s*(w+16),hip+68+sin(i)*13,z+10*i,7,rose)
    # Raised neck with an S curve for the mythical beasts.
    def neck(p,i,a):
        if bird:return X+8*sin(a),85-3*i
        if horned:return X+9*sin(a),111-i*(7 if not dragon else 5)
        return X+sin(a)*19,70+i
    path=[]
    for i in range(10):
        t=i/9
        path.append((0,hip+(y0-hip)*t,z0*(.54+.46*t)+29*sin(pi*t),w*(.98-(.73 if bird else .37)*t)))
    tube(path,pelt,24,neck)
    if horned:
        for i in range(10):
            _,y,z,r=path[i]
            for s in [-1,1]:lock(s*r*.56,y,z-r*.6,s*r*1.1,y+54,z-r-61,21,white)
    bone('Head',0,y0+22,z0,'Core')
    hw=71 if bird else 88 if horned else 119
    def face(x,y,z,a):
        if cos(a)<-.62:
            return B-x/hw*D*.64,Y+clamp((y-y0)/hw,-.77,.91)*D*.79
        if abs(cos(a))<.62 or (rhino or horned) and z>z0+hw*1.1:
            cx,cy,scale={ '42':(126,56,20),'43':(142,60,19),'44':(116,49,7),'45':(127,53,9),'46':(109,42,7)}[key]
            return cx-clamp((z-z0)/hw,-.8,1.95 if horned or rhino else 1.23)*scale,cy+clamp((y-y0)/hw,-.81,.82)*scale
        return X+clamp(x/hw,-1,1)*D*.85,Y+clamp((y-y0)/hw,-1.05,1.05)*D*.92
    def crown(x,y,z,a):
        # Eye sockets and ridge over the muzzle.
        t=abs(x)/hw
        h=(y-y0)/hw
        brow=exp(-((h+.28)/.16)**2-((t-.55)/.27)**2)
        sink=exp(-((h+.11)/.11)**2-((t-.51)/.17)**2)
        return x,y,z+max(0,cos(a))*hw*(.11*brow-.09*sink)
    shell([(y0-hw*cos(a),0,hw*sin(a),z0,hw*1.15*sin(a)) for a in [.02+i*(pi-.04)/30 for i in range(31)]],pelt,face,48,crown)
    mane=mat('Fire crest' if bird else 'Ruff','9f2018' if bird else 'b99769' if horned else '302420')
    if horned or rhino:
        def velvet(x,y,z,a):
            return X+clamp(x/hw,-1,1)*D*.56,Y+clamp((y-y0)/hw,-.25,.63)*D*.81
        faceMuzzle=velvet
    else:faceMuzzle=face
    if bird:
        tube([(0,y0,z0+57,29),(0,y0+5,z0+118,18),(0,y0+37,z0+149,1)],gold,12)
        curve([(0,y0+21,z0+54,17),(0,y0+24,z0+101,10),(0,y0+29,z0+133,.75)],mane,n=11)
        for s in [-1,1]:
            orb((s*16,y0-5,z0+111),(2.4,3,7),iron)
            for i in range(8):
                curve([(s*47,y0-16+i*6,z0+32,6),(s*65,y0-13+i*7,z0,10),
                       (s*(83+i*2),y0-19+i*10,z0-74,.4)],rose if i%3 else mane)
            for i in range(4):
                curve([(s*(23+i*7),y0-42,z0+22,4),(s*(31+i*7),y0-89,z0-40,6),
                       (s*(68+i*9),y0-137-18*i,z0-130,.3)],trim if i==0 else mane,n=6)
        for i in range(9):
            u=i-4
            tube([(u*8,y0-27,z0,12),(u*13,y0-66,z0-49,21),(u*15,y0-88+u*7,z0-153,10),(u*16,y0-149+u*14,z0-188,1)],rose if i%2 else trim)
    else:
        dz=hw*(1.12 if tiger else 1.81)
        orb((0,y0+hw*.33,z0+dz*.6),(hw*.69,hw*.48,dz*.49),pelt,faceMuzzle,32,16)
        orb((0,y0+hw*.65,z0+dz*.67),(hw*.54,hw*.22,dz*.39),pelt,faceMuzzle,30,12)
        if tiger:
            orb((0,y0+33,z0+146),(33,19,14),black)
            for s in (-1,1):
                for i in range(7):
                    curve([(s*(28+i*2),y0+38+4*i,z0+143,1.05),(s*83,y0+22+6*i,z0+158,.77),
                           (s*(140+i*5),y0-1+11*i,z0+149-i,.17)],white,n=4)
                curve([(s*45,y0+59,z0+121,8),(s*44,y0+78,z0+126,6),(s*39,y0+101,z0+122,.25)],white)
                orb((s*13,y0+36,z0+158),(6,4,3),mane)
                for i in range(16):
                    curve([(s*87,y0-32+5*i,z0+53,7),(s*104,y0-14+6*i,z0+46,8),
                           (s*(106+8*sin(i)),y0+17+7*i+9*sin(i*7),z0+23,.22)],mane if i%4==0 else white,n=5)
        if rhino:
            curve([(0,y0+28,z0+185,43),(0,y0-25,z0+203,35),(0,y0-93,z0+231,16),(0,y0-179,z0+243,.6)],white,n=22)
            curve([(0,y0-28,z0+104,29),(0,y0-59,z0+121,21),(0,y0-110,z0+129,.45)],trim,n=16)
            for i in range(6):
                ring(0,y0+13-i*6,z0+190+i*2,43-i,45-i,1.2,trim if i%3==0 else gold)
            ring(0,y0+72,z0+230,28,32,4,gold,True)
            for j in range(4):
                ring(0,y0+111+j*18,z0+232,9,15,3,gold,True)
        for s in (-1,1):
            orb((s*hw*.74,y0-hw*.79,z0-6),(30,35 if tiger else 52,21),black if tiger or rhino else gold)
            if tiger or rhino:orb((s*hw*.74,y0-hw*.79,z0+11),(21,25,14),pelt,face)
            if horned:
                tube([(s*44,y0-52,z0,22),(s*66,y0-108,z0-62,17),(s*138,y0-160,z0-101,9),(s*119,y0-212,z0-155,1)],gold,10)
                for i in range(3):
                    lock(s*(68+i*21),y0-110-i*14,z0-71-i*11,s*(62+i*39),y0-182-i*11,z0-47-i*23,11,trim)
                for i in range(12):
                    lock(s*62,y0-53+i*10,z0+15,s*(94+17*sin(i)),y0-29+i*18+11*cos(i),z0-101-38*cos(i),17,white)
                curve([(s*36,y0+21,z0+148,4),(s*137,y0+37,z0+228,3),
                       (s*196,y0+99,z0+189,2),(s*207,y0+103,z0+152,1),(s*194,y0+81,z0+132,.2)],white)
                for j in range(11):
                    curve([(s*53,y0-58+12*j,z0+45,6),(s*(81+6*sin(j)),y0-43+14*j,z0-6,8),
                           (s*(96+17*sin(j)),y0-48+21*j,z0-79-23*cos(j),.26)],mane if j%3 else white,n=6)
                for j in range(6):
                    curve([(s*(6+j*4),y0+64,z0+133,3.2),(s*(9+j*5),y0+99,z0+148,4),
                           (s*(8+j*6),y0+155-6*j,z0+113,.19)],white if j%3 else mane,n=6)
                if dragon:
                    curve([(s*39,y0+45,z0+142,7),(s*42,y0+63,z0+146,5),
                           (s*39,y0+86,z0+141,.3)],white)
            if horned or rhino:
                orb((s*hw*.273,y0+hw*.239,z0+dz*1.04),(hw*.112,hw*.063,hw*.052),black,n=14)
                curve([(0,y0+hw*.56,z0+dz*1.066,1.7),(s*hw*.39,y0+hw*.58,z0+dz*.97,2.2),
                       (s*hw*.58,y0+hw*.48,z0+dz*.78,.24)],black)
    for s in (-1,1):
        x=s*hw*(.62 if bird or rhino else .403 if tiger else .54)
        z=z0+hw*(.86 if bird or rhino else 1.008 if tiger else .952)
        beastEye(x,y0-13,z,hw*(.144 if tiger else .126),gold if tiger or bird or rhino else jade)
        curve([(x-s*hw*.19,y0-17,z+hw*.1,2),(x,y0-26,z+hw*.047,5),
               (x+s*hw*.32,y0-43,z-hw*.25,.2)],mane if tiger or rhino else trim)
    bone('Tail',0,hip,-108 if bird else -215,'Core')
    if bird or dragon:wings(hip-48,bird)
    joint='Tail'
    for j in (range(-7,8) if bird else [0]):
        pts=[]
        for i in range(19):
            t=i/18
            r=4+31*sin(pi*t) if bird else (29 if tiger else 46)*(1-t*.75)
            pts.append((sin(4*t)*63+j*t*33,hip-38+158*sin(pi*t)+j*t*27,-131-t*(538-abs(j)*29),r))
        if rhino:pts=[(0,hip-122,-285,17),(0,hip,-374,12),(0,hip+163,-375,12),(0,hip+214,-376,29)]
        def tuft(p,i,a):
            if bird:return 162+i*6+7*cos(a),131+i*2+9*sin(a)
            if tiger:return 422+7*cos(a),81+4*i+7*sin(a)
            return S+cos(a)*18, (110 if not dragon else 85)+5*sin(a)+4*cos(i*.6)
        tube(pts,pelt,10,tuft,1.05 if bird else 1)
        if horned:
            for i in range(24):
                x,y,z,r=pts[13+i%5]
                lock(x+27*cos(i),y+24*sin(i),z,x+88*cos(i),y-103+111*sin(i),z-145,24,white)
    for s,label in [(-1,'R'),(1,'L')]:
        for z in ([0] if bird else [-L,L]):
            side=label+('F' if z>0 else 'B')
            X0=s*w*.65;knee=hip+(968.5-hip)*.53
            r=19 if bird else 34 if horned else 68 if rhino else 49
            dz=(1 if z<0 else -1)*(12 if rhino else 21 if tiger else 16 if bird else 29)
            def limbUV(x,y,d,a):
                if bird:return X+clamp((x-X0)*.34,-15,15),117+clamp((y-hip)*.19,0,24)
                u=clamp((y-hip)/(1000-hip),0,1)
                center,low,span,extent={
                    '42':([(0,193),(.5,186),(.85,180),(1,173)] if z>0 else [(0,318),(.5,332),(1,332)],189,10,100),
                    '43':([(0,201),(.85,198),(1,192)] if z>0 else [(0,324),(1,324)],147,13,73),
                    '45':([(0,154),(.57,146),(.88,145),(1,138)] if z>0 else [(0,253),(.47,282),(.82,286),(1,282)],216,4,99),
                    '46':([(0,138),(.46,133),(.89,123),(1,117)] if z>0 else [(0,205),(.48,232),(1,230)],142,4,52)
                }[key]
                axis=lerp(y,[(hip,0),(knee,dz),(897,-dz*.71),(938,0),(985,21)])
                tx=clamp((z+axis-d+.37*(x-X0))/r,-1,1)
                return lerp(u,center)+tx*span,low-(1-u)*extent
            def segment(rows,metal=False):
                rings=[]
                for a,b in zip(rows,rows[1:]):
                    for i in range(4):rings.append(tuple(v+(w-v)*i/4 for v,w in zip(a,b)))
                shell(rings+[rows[-1]],gold if metal else pelt,limbUV,20)
            bone('Leg'+side,X0,hip,z)
            segment([(hip-r*1.82,X0,r*.7,z,r),(hip-17,X0,r*1.26,z,r*1.63),(hip+48,X0,r*1.16,z+dz*.46,r*1.34),(knee-12,X0,r*.83,z+dz,r),(knee+23,X0,r*.68,z+dz,r*.76)])
            bone('Shin'+side,X0,knee,z)
            segment([(knee-24,X0,r*.72,z+dz,r*.82),(knee+21,X0,r*.8,z+dz,r*.82),(897,X0,r*.65,z-dz*.71,r*.72),(938,X0,r*.62,z,r*.69),(975,X0,r*.79,z,r*.83)],bird)
            if not tiger:ring(X0,929,z,r*.78,r*.9,3,trim)
            bone('Foot'+side,X0,968.5,z)
            orb((X0,967,z+17),(r,33,r*1.39),gold if bird else pelt,limbUV,16,9)
            for i in [-1,0,1]:
                if bird or dragon:lock(X0+i*13,968,z+23,X0+39*i,998,z+97,9,gold)
                else:orb((X0+i*r*.56,980,z+r*1.25),(r*.4,19,r*.59),pelt if tiger else iron,limbUV)


def wings(hip,bird):
    for s,l in [(-1,'R'),(1,'L')]:
        bone('Wing'+l,s*76,hip-63,38,'Core')
        for tier in range(3):
            for i in range(16):
                u=i/15
                x=s*(88+178*u)
                y=hip-66-u*83+11*tier
                length=(1-.225*tier)
                dx=s*(116+u*266)*length
                dz=(-444+271*u)*length
                dy=(94-187*u)*length
                def feather(p,j,a):
                    if bird:return 124+j*12+15*u,94+17*u+7*cos(a)+j*6
                    return 147+j*8,74+cos(a)*3+u*6
                pts=[]
                for j,r in enumerate([8,24,32,35,31,24,15,6,.5]):
                    t=j/8
                    pts.append((x+t*dx,y+t*dy-39*sin(t*pi),45+dz*t,r))
                tube(pts,silk,10,feather,1.38)
                if tier==0:tube([(*p[:3],2) for p in pts],trim,5)
        tube([(s*59,hip-64,25,43),(s*201,hip-161,83,27),(s*301,hip-170,14,18),(s*467,hip-203,-49,1)],rose if bird else iron,12)
        for i in range(11):
            t=i/11
            lock(s*(92+t*282),hip-89-110*t,59,s*(158+t*297),hip-138-111*t,104,20,trim if i%3==0 else rose if bird else iron)

def hydra():
    bone('Core',0,899,0)
    for i in range(3):
        r=324-62*i
        tube([(r*cos(a),933-78*i,r*sin(a),66) for a in [j*tau/52 for j in range(53)]],armor,18,
             lambda p,j,a:(72+sin(j*.24)*40,134+10*sin(a)))
    for i in range(9):
        q=i-4
        X=q*105
        Y=86+abs(q)*105+(i%2)*104
        Z=175 if i%2 else -32
        bone('Neck'+str(i),q*24,821,0,'Core')
        path=[]
        for j in range(18):
            t=j/17
            path.append((q*24+(X-q*24)*t+23*sin(t*tau+i),825+(Y-825)*t,Z*t-104*sin(pi*t),51-27*t+24*exp(-((t-.89)/.089)**2)))
        tube(path,armor,14,lambda p,j,a:(72+10*sin(a),117-j*4.1))
        def head(x,y,z,a):
            if abs(cos(a))<.47:return 179-(z-Z)*.16,24+(y-Y)*.25
            return (72 if cos(a)>0 else 389)+(x-X)*.32,26+(y-Y)*.31
        orb((X,Y,Z+27),(51,45,65),armor,head,20,12)
        orb((X,Y+46,Z+51),(34,35,39),rose,n=12)
        orb((X,Y+75,Z+45),(44,15,52),armor,head)
        for s in [-1,1]:
            lock(X+s*24,Y+16,Z+79,X+s*21,Y+62,Z+88,8,white)
            lock(X+s*25,Y-23,Z+14,X+s*60,Y-79,Z-32,13,gold)
            beastEye(X+s*29,Y-9,Z+76,8,jade)
            curve([(X+s*17,Y-13,Z+83,2),(X+s*28,Y-19,Z+78,4),(X+s*49,Y-26,Z+44,.2)],trim,n=5)
            orb((X+s*12,Y+3,Z+89),(3,2,3),iron,n=7,h=4)
            for j in range(4):
                curve([(X+s*38,Y-25+j*13,Z+12,6),(X+s*48,Y-33+j*16,Z-12,8),
                       (X+s*(62-j*3),Y-51+j*23,Z-42,.2)],gold if j==0 else iron,n=5)
            tube([(X,Y+71,Z+89,3),(X,Y+79,Z+122,2),(X+s*14,Y+98,Z+142,.4)],rose,6)
def beastEye(x,y,z,r,iris,gaze=0):
    s=1 if x>0 else -1
    orb((x,y,z),(r*1.32,r,r*.69),black,n=17,h=9)
    orb((x+s*gaze,y,z+r*.41),(r*.87,r*.81,r*.48),iris,n=16,h=8)
    orb((x+s*gaze,y,z+r*.79),(r*.35,r*.71,r*.19),black)
    orb((x+s*gaze-r*.23,y-r*.32,z+r*.93),(r*.14,)*3,white,n=7,h=5)
    curve([(x-s*r*1.16,y+r*.17,z,r*.12),(x,y-r*.74,z+r*.36,r*.26),
           (x+s*r*1.23,y-r*.68,z-r*.25,r*.04)],black,n=6)

def beastPortrait(hw):
    wool=mat('Undercoat',{'30':'706256','31':'887348','34':'382721','53':'413433'}[key])
    if key=='31':
        for j in range(39):
            a=j*2.4
            x=sin(a)*(45+47*sin(11*j))
            y=51+17*cos(j)
            z=cos(a)*(48+41*sin(11*j))
            r=2.8+1.7*cos(j*7)
            orb((x,y,z),(r,r,r),wool,n=8,h=5)
        for s in [-1,1]:
            orb((s*19,107,126),(6,3,3),black)
            curve([(s*40,57,120,3),(s*53,43,117,6),(s*72,44,111,7),(s*84,72,103,2)],wool)
            orb((s*55,61,130),(2.7,)*3,white)
            curve([(0,137,134,1.2),(s*44,136,129,2.5),(s*91,132,109,2),(s*106,126,88,.4)],black)
        return
    horse=key=='53'
    bear=key=='34'
    for s in [-1,1]:
        if not bear:
            tube([(s*51,59,8,12),(s*68,28,10,15),(s*81,-16,5,.4)],wool,10,flat=.41)
        else:orb((s*75,37,13),(17,18,8),wool)
        x=hw*.53;z=hw*.90
        if horse:
            x=43;z=71
            curve([(s*54,71,44,4),(s*49,76,68,3),(s*40,138,151,2)],trim)
            curve([(s*8,192,192,1.4),(s*28,191,187,2),(s*43,183,149,.4)],black)
            ring(s*26,176,189,10,14,1.8,wool,True)
            for i in range(9):
                q=i/8
                curve([(s*9,48,-39,10),(s*(9+10*q),54,-71,15),
                       (s*(14+11*q),108,-73,23),(s*(21+17*q),143,-64,18),(s*(24+20*q),194+34*cos(i),-82,.4)],black if i%3 else wool)
        else:
            tip=144 if bear else 164
            orb((s*14,119,tip+11),(6.8,5,3),iron)
            for i in range(15):
                t=i/14
                curve([(s*hw*.65,79+56*t,hw*.46,6),(s*hw*.91,97+57*t,hw*.32,10),
                      (s*hw*(1+.17*cos(i)),119+57*t,hw*.06,.3)],wool if i%4 else black,n=5)
            for j in range(6):
                curve([(s*21,133+j*2,tip-7,.95),(s*57,134+j*3,tip+6,.55),
                       (s*(82+13*cos(j)),127+5*j,tip-9+j,.1)],wool,n=4)
        beastEye(s*x,78 if horse else 88,z,10,gold if horse else jade)
        h=68 if horse else 79
        curve([(s*(x-17),h+7,z+3,3),(s*x,h,z,6),(s*(x+16),h-3,z-17,.4)],wool)

