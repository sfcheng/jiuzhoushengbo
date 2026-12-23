"""Shared parametric loft, continuous jaw / neck skin and facial morphs for portrait units."""
def spline(path,n=4):
    # Piecewise cubic, clamped ends. Include the section radii.
    out=[]
    for j in range(len(path)-1):
        seg=[path[clamp(j+i,0,len(path)-1)] for i in (-1,0,1,2)]
        for k in range(n):
            t=k/n
            out.append(tuple(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))) for a,b,c,d in zip(*seg)))
    return out+[path[-1]]
def curve(path,m,r=1.3,n=7):
    tube(spline([(*p,r) if len(p)==3 else p for p in path]),m,n)

def cranialSections():
    head=[(19,0,6,-13,6),(24,0,22,-11,32),(34,0,36,-8,48),(49,0,45,-5,56),
          (62,0,46,-4,57),(78,0,43,-3,55),(86,0,41,-2,53),(93,0,40,-1,51),
          (100,0,39,0,51),(108,0,38,2,49),(116,0,36,4,47),(123,0,34,7,44)]
    throat=spline([(108,38,2,108,51,108,-47),(116,36,4,116,51,116,-43),
        (121,34,6,123,51,120,-38),(125,32,8,129,49,123,-34),(128,30,8,135,47,126,-32),
        (130,28.8,6,140,46,129,-30),(132,28,4,144,41,132,-29),(135,27.2,2,145,34,135,-28.5),
        (139,26.7,1,144,30,138,-28),(143,26.6,0,144,27,142,-28),(148,27,0,148,26,148,-28),
        (156,28,0,156,28,156,-30),(167,33,1,167,36,167,-34),(180,38,2,180,48,180,-38),
        (190,44,2,190,51,190,-41)],4)[5:]
    return head,throat

def portraitSkin(head,throat,complexion,portrait,shape,ink,columns=124,steps=9):
    start=len(points)
    # Extra loops around the eyes and lips keep the vermilion edge and
    # eyelid folds distinct at portrait distance.
    sections=spline(head,steps)[:-steps]
    # Continue the same rings around the jaw and under the chin into the
    # neck. Each row measures side height / radius / depth, then the front
    # and rear profiles (height, depth). Height increases towards the feet.
    def surface(x,y,z,a):
        if y<=116:return shape(x,y,z,a)
        side,w,d,fy,fz,by,bz=throat[int(y)-117]
        c=cos(a)
        if c<0:return x,side+(by-side)*c*c,d+(d-bz)*c
        y=side+(fy-side)*c*c
        z=d+(fz-d)*c
        if y>142:
            # Paired tendons run from behind the jaw towards the sternum.
            z+=.92*exp(-((abs(x)-16+.34*(y-142))/4)**2-((y-158)/13)**2)*c
        return shape(x,y,z,a)
    neckStart=start+len(sections)*columns
    shell(sections+[(117+i,0,p[1],0,1) for i,p in enumerate(throat)],complexion,portrait,columns,surface)
    for i in range(neckStart,len(points)):
        y=1000-points[i][2]*500
        t=clamp((y-129)/36,0,1)
        if t:neckWeights[i]=t*t*(3-2*t)
    def depth(x,y):
        w=lerp(y,[(p[0],p[2]) for p in sections])
        a=math.asin(x/w)
        z=lerp(y,[(p[0],p[3]+cos(a)*p[4]) for p in sections])
        return shape(x,y,z,a)[2]
    if key in portraitUnits:faceMotion(start,depth,ink)

def faceMotion(start,depth,ink):
    # Markers measured on the head elevation, in the same stations as the
    # face sculpt. Close the lids along an arc, not around the eye centre.
    def lids(q):
        u=clamp((q-7.5)/18,0,1)
        arch=sin(pi*u)**.68
        axis=94.8-3.4*u
        return axis-4.62*arch,axis+2.47*arch,axis+1.69*arch
    for i in range(start,len(points)):
        x,z,y=points[i]
        x,y,z=x*500,1000-y*500,-z*500
        q=abs(x)
        if z<21 or y<64 or q>33:continue
        def pad(u,v,w,h):return exp(-((q-u)/w)**2-((y-v)/h)**2)
        corner=pad(10,126,6.3,5.3)
        cheek=pad(20,108,11,10)
        inner=pad(8,85,7,4.6)
        side=1 if x>0 else -1
        portraitKeys['Ease'][i]=(side*(.81*corner+.33*cheek),
            -(1.85+.18*side)*corner-.93*cheek-1.18*inner-.45*pad(20,83,8,5)
            +.47*pad(14,96,7,2.9)+.36*pad(2,127,5,3),
            .77*cheek-.53*corner+.45*inner)
        if not 5<q<28 or not 79<y<104:continue
        # Nudge the iris within the opening. Keep the inner and outer
        # corners stationary, with a little of the whites following.
        portraitKeys['Glance'][i]=(.94*exp(-((q-15.4)/6.6)**4-((y-92)/3.3)**4),0,0)
        upper,lower,close=lids(q)
        if y<upper:
            dy=(close-upper)*clamp((y-86)/(upper-86),0,1)**1.55
        elif y>lower:
            dy=(close-lower)*clamp((104-y)/(104-lower),0,1)**1.35
        else:dy=close-y
        if abs(dy)>.0001:
            # Preserve the contour of the eye as the skin slides across it.
            portraitKeys['Blink'][i]=(0,dy*.987,depth(x,y+dy)-z)
    # A tapered lash rim follows the upper lid and covers the contact line.
    for s in [-1,1]:
        path=[]
        for j in range(25):
            u=j/24;x=s*(8.75+15.72*u)
            upper,_,close=lids(abs(x))
            y=upper+.9
            path.append((x,y,depth(x,y)+.26,(sin(pi*u)**.4)*(.24+.25*u)+.04))
        start=len(points)
        tube(path,ink,7)
        for j,(x,y,z,r) in enumerate(path):
            close=lids(abs(x))[2]
            for k in range(7):
                portraitKeys['Blink'][start+7*j+k]=(0,close-y,depth(x,close)+.35-z)
