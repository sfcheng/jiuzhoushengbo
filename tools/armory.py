# Grip-space weapons in the same units as legion.py
def shield(x,y,z):
    orb((x,y,z),(179,202,42),iron,n=36,h=14)
    for r in [41,91,142,166]:
        ring(x,y,z+43*sqrt(1-(r/179)**2),r,r*1.12,5,gold,True,36)
    orb((x,y,z+39),(40,48,25),gold,n=16)
    for i in range(16):
        a=tau*i/16
        orb((x+151*sin(a),y+170*cos(a),z+22),(6,7,6),trim)
        lock(x+71*sin(a),y+79*cos(a),z+42,x+130*sin(a+.25),y+145*cos(a+.25),z+30,13,gold)
def weapon(x,y,z):
    if key in {'03','06','26','30','31','33','35'}:return
    blade=key in {'10','13','21','22','24','32','50'}
    pole=key in {'00','01','02','11','12','14','20','25','34','51','53','54','57','56'}
    length=414 if pole else 74
    top=y-length
    tube([(x,y+length,z,11),(x,top,z,11)],wood if key in {'00','20','10'} else iron,12)
    for v in [top+12,top+25,y-50,y+52,y+length-14]:
        tube([(x,v,z,13),(x,v-8,z,13)],gold,10)
    for i in range(9):ring(x,y+i*11-44,z,12,12,2,rose,n=12)
    if key in {'00','20'}:return
    if blade or key in {'25','51','53','55'}:
        length=151 if key in {'21','25','51','53','55'} else 458
        curved=key in {'22','50','32','53'}
        if blade:
            tube([(x+i*35,top-4*i*i,z,14-abs(i)*3) for i in range(-2,3)],trim)
            orb((x,top,z),(19,21,18),gold)
        for i in ([-1,0,1] if key=='51' else [0]):
            w=30 if curved else 16
            shell([(top-length*u,x+u*u*curved*56+i*39*min(1,u*3),w*r,z,8*r) for u,r in [(0,.72),(.2,1),(.77,1.06),(.94,.58),(1,.01)]],black if key=='55' else steel,n=6)
        if key=='25':
            for i in range(24):
                a=i*tau/24
                lock(x,top,z,x+48*cos(a),top+109+14*sin(i),z+46*sin(a),7,rose)
        return
    if key in {'02','12','34'}:
        orb((x,top,z),(80,93,80),iron,n=20,h=14)
        for i in range(12):
            a=i*tau/12
            lock(x+59*sin(a),top,z+59*cos(a),x+122*sin(a),top,z+122*cos(a),21,trim)
        for v in [-43,43]:ring(x,top+v,z,75,75,5,gold)
        return
    if key in {'15','16'}:
        for i in range(26):
            a=i*tau/26
            tube([(x,top,z,5),(x+20*cos(a),top-63,z+26*sin(a),7),(x+61+29*cos(a),top-72,z+34*sin(a),7),(x+98+30*cos(a),top-22,z+39*sin(a),8),(x+104+37*cos(a),y+76,z+44*sin(a),6),(x+138+57*cos(a),y+181+46*cos(a),z+55*sin(a),.6)],white,6)
        return
    if key in {'04','05'}:
        for i in range(10):
            a=tau*i/10
            lock(x,top,z,x+58*sin(a),top-74,z+58*cos(a),24,rose)
        orb((x,top-56,z),(18,20,18),gold)
        return
    if key in {'54','57'}:
        for i in range(13):lock(x,top,z,x+random.uniform(-34,34),top+251,z+random.uniform(-31,31),12,white if key=='57' else black)
        return
    ring(x,top-63,z,66,72,7,gold,True)
    orb((x,top-63,z),(28,38,22),jade,n=16)
    for s in (-1,1):
        for i in range(3):
            ring(x+s*(64-i*8),top-35+i*19,z+i*4,15,20,3,trim,True,n=14)

