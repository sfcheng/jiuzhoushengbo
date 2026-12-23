"""Kunlun. Run tools/legion.py -- 10 11 12 13 14 15 16 in Blender.
Fist centres are in game metres after tripoBody has fitted each turnaround.
Prop dimensions use the shared 500 drawing units per metre.
"""
tripoProfiles.update({
 '10':('daotong',.198,1.793,(.183,1.647,-.015),(.346,1.339,-.064),(.479,1.097,-.033),.213,.808),
 '11':('fulu',.219,1.785,(.178,1.635,-.017),(.314,1.336,-.043),(.443,1.082,.027),.19,.65),
 '12':('huangjin',.301,1.78,(.303,1.603,-.056),(.481,1.303,-.043),(.557,1.006,.038),.318,.735),
 '13':('yujian',.217,1.776,(.173,1.638,.036),(.305,1.341,.029),(.412,1.06,.09),.171,.32),
 '14':('leifa',.251,1.69,(.24,1.565,-.036),(.357,1.267,-.057),(.451,1.007,.037),.218,.19),
 '15':('taixu',.205,1.75,(.169,1.622,-.018),(.31,1.327,-.042),(.427,1.084,-.029),.189,.286),
 '16':('tianzun',.193,1.665,(.217,1.544,.013),(.372,1.322,.018),(.479,1.071,.055),.244,.144),
})

# Pupil height, half-spacing, eye plane, nose tip and lip line.
tripoFaces.update({
 '10':(1.919,.034,.087,1.876,1.846),
 '11':(1.908,.033,.094,1.864,1.835),
 '12':(1.933,.036,.075,1.894,1.861),
 '13':(1.885,.033,.137,1.845,1.818),
 '14':(1.832,.032,.114,1.795,1.764),
 '15':(1.896,.034,.104,1.851,1.812),
 '16':(1.799,.032,.117,1.761,1.735),
})

def kunlunWeapon(x,y,z):
    global joint
    gold=mat('Gilt filigree','ce8c3f',.68,.31)
    edge=mat('Polished rim','ffe199',.54,.29)
    iron=mat('Blue iron','24344a',.63,.36)
    steel=mat('Frosted steel','a5c5d7',.68,.27)
    silk=mat('Knotted silk','912e21' if key in {'10','11','12','14'} else '265771',0,.64)
    jewel=mat('Jewel',{'11':'fd7831','14':'a288fc','16':'4fbcff'}.get(key,'40bda8'),.18,.23)
    wood=mat('Peach wood','85432a',.06,.54)
    radius=13 if key=='12' else 9
    bottom,top={'10':(76,66),'11':(399,327),'12':(119,321),'13':(82,75),
                '14':(437,357),'15':(105,214),'16':(412,311)}[key]
    def band(h,r):
        tube([(x,y-h+i,z,r+j) for i,j in [(-6,0),(-4,2),(4,2),(6,0)]],gold,16)
        ring(x,y-h,z,r+2,r+2,1.3,edge)
    tube([(x,y+bottom,z,radius),(x,y+55,z,radius+1),(x,y-top,z,radius)],wood if key in {'10','11','15'} else iron,16)
    for h in ([-bottom+6,48,top-6] if key=="12" else [-bottom+6,-48,48,top-6]):band(h,radius+1)
    for sign in (-1,1):
        tube([(x+(radius+.45)*sin(i*pi/8),y+sign*(i*.52-43),z+(radius+.45)*cos(i*pi/8),.65) for i in range(287 if key=="12" and sign<0 else 167)],silk,5)
    orb((x,y+bottom+4,z),(radius+5,13,radius+5),gold,n=16)
    cy=y-top
    if key in {'10','13'}:
        # A double bevel and narrow central ridge catch the light when swung.
        simple=key=='10'
        blade=wood if simple else steel
        length=378 if simple else 464
        for s in [-1,1]:
            tube([(x+s*d,cy+v,z,r) for d,v,r in [(0,0,18),(24,-4,12),(49,-12,7),(59,-6,5),(56,2,1)]],gold,10)
            orb((x+s*27,cy-6,z),(8,8,9),edge)
        orb((x,cy,z),(20,20,16),gold,n=18)
        orb((x,cy,z+15),(9,11,4),jewel)
        shell([(cy-h*length,x,18*w,z,7*w) for h,w in [(0,1),(.1,1),(.79,.79),(.92,.6),(1,.01)]],blade,n=8)
        for side in [-1,1]:
            tube([(x,cy-h*length,z+side*dz,r) for h,dz,r in [(.05,7,2),(.66,6,1.4),(.91,4,.3)]],gold if simple else edge,5)
            for i in range(7):
                orb((x+3*sin(1.35*i),cy-32-i*13,z+side*7),(2.9,3,1.5),edge,n=8,h=4)
        if not simple:
            for i in range(16):
                a=tau*i/16
                tube([(x,y+bottom,z,2),(x+10*cos(a),y+bottom+30,z+10*sin(a),2),
                      (x+16*cos(a)+11,y+bottom+80+6*sin(a),z+14*sin(a),.3)],silk,5)
        return
    if key=='12':
        # Bronze flanges, cap and studs of the strongman's heavy mace.
        shell([(cy+h,x,r,z,r) for h,r in [(-102,4),(-78,40),(-51,65),(0,78),(46,61),(70,31),(84,15)]],iron,n=24)
        for h,r in [(-74,44),(-48,69),(47,64),(71,36)]:ring(x,cy+h,z,r,r,5,gold)
        for i in range(12):
            a=tau*i/12
            tube([(x+cos(a)*r,cy+v,z+sin(a)*r,w) for v,r,w in [(-74,42,4),(-36,74,9),(0,88,12),(42,63,8),(73,30,4)]],gold,8)
            tube([(x+cos(a)*r,cy,z+sin(a)*r,w) for r,w in [(85,12),(98,11),(117,.3)]],edge,8)
        tube([(x,cy-77,z,24),(x,cy-110,z,14),(x,cy-141,z,.3)],gold,14)
        return
    if key=='15':
        # Layered horsehair, with darker strands tucked beneath the surface.
        white=mat('Silvery horsehair','f3eee1',.03,.57)
        shadow=mat('Ash horsehair','aa9684',.03,.72)
        band(top+4,15)
        rng=random.Random(15)
        # The ferrule stays rigid. The tassel has three sections for
        # the delay and unfurl of a sweeping fly-whisk stroke.
        for n,t in enumerate([0,.35,.67]):
            bone('Silk'+str(n),x-139*(1-(1-t)**3)-26*t**3,cy-64*sin(t*pi)+365*t*t,z-39*t*t,
                 'Silk'+str(n-1) if n else 'Grip')
        for i in range(94):
            a=i*2.39996
            radius=math.sqrt((i+1)/94)
            dx,dz=radius*cos(a),radius*sin(a)
            length=rng.uniform(.82,1.1)
            path=[]
            for j in range(21):
                t=j/20
                r=12+21*sin(pi*t)+13*t
                path.append((x-(139*(1-(1-t)**3)+dx*r+26*t**3),
                    cy-64*sin(t*pi)+length*365*t*t+dx*23*sin(t*pi),
                    z+dz*r-39*t*t,(3.5+sin(a))*(1-.94*t**4)))
            start=len(points)
            tube(path,white if i>42 and i%7 else shadow,5)
            del groups[joint][-len(path)*5:]
            for n,(a,b) in enumerate([(0,7),(7,14),(14,21)]):
                groups.setdefault('Silk'+str(n),[]).extend(range(start+a*5,start+b*5))
        return
    # Remote casters use the centre of the stone as the projectile origin.
    h=cy-72
    for r,w,m in [(71,5,gold),(62,2,edge),(40,3,iron)]:
        ring(x,h,z,r,r,w,m,True,48)
    orb((x,h,z),(24,31,19),jewel,n=22,h=12)
    if key=='11':
        # Eight trigrams on a lacquered octagonal frame.
        for i in range(8):
            a=tau*i/8
            def pt(r,u,d,w):
                return (x+r*sin(a)+u*cos(a),h-r*cos(a)+u*sin(a),z+d,w)
            tube([pt(71,-29,0,6),pt(71,29,0,6)],iron)
            orb(pt(71,29,0,1)[:3],(6,6,6),gold)
            for j in range(3):
                for left,right in ([(-14,-3),(3,14)] if i&(1<<j) else [(-14,14)]):
                    tube([pt(47+5*j,u,0,1.75) for u in (left,right)],edge,6)
    elif key=='14':
        for s in [-1,1]:
            tube([(x+s*u,h+v,z,r) for u,v,r in [(6,73,9),(55,59,11),(39,37,6),(88,12,9),(72,-21,5),(110,-75,.5)]],gold,10)
            tube([(x+s*u,h+v,z+8,r) for u,v,r in [(30,49,4),(78,10,6),(66,-26,4),(102,-66,.4)]],edge)
        tube([(x,h+43,z,9),(x,h-58,z,14),(x,h-84,z,10),(x,h-143,z,.4)],steel)
    else:
        for i in range(12):
            a=i*tau/12
            long=25 if i%3==0 else 0
            for s in [-1,1]:
                tube([(x+r*cos(a)-s*u*sin(a),h+r*sin(a)+s*u*cos(a),z,w)
                      for r,u,w in [(44,0,4),(63,10,3),(83,7,4),(99+long,0,.5)]],gold)
            orb((x+72*cos(a),h+72*sin(a),z),(6,6,6),jewel)
        ring(x,h,z,85,85,2,edge,True,64)

# Measured beard bounds. Seat tapered strands on the reconstructed surface
# and transfer the same head-to-chest weights after building the geometry.
daoBeards={
 '11':(1.808,1.731,.017),'12':(1.826,1.781,.068),
 '14':(1.743,1.615,.059),'15':(1.797,1.558,.048),'16':(1.718,1.475,.044)
}
def daoHair(mesh):
    from mathutils.bvhtree import BVHTree
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[f.vertices[:] for f in mesh.polygons])
    first,last,width=daoBeards[key]
    silver=key in {'15','16','26'}
    dark=mat('Inner locks','b3a496' if silver else '231918',0,.86)
    light=mat('Flyaways','f3e6d7' if silver else '49332e',0,.81)
    rng=random.Random(int(key))
    for j in range(144):
        q=rng.uniform(-1,1)
        st=first+rng.uniform(-.012,.003)
        end=last+(first-last)*(.25*q*q+rng.uniform(-.02,.21))
        phase=rng.uniform(0,tau)
        path=[]
        for i in range(16):
            t=i/15
            h=st+(end-st)*t
            x=width*q*(1-(.24 if silver else .61)*t*t)+.0016*sin(8*t+phase)*sin(pi*t)
            hit=tree.ray_cast(V((x,-.42,h)),V((0,1,0)))[0]
            if not hit or -hit.y<.065:break
            z=-hit.y*500
            if path and abs(z-path[-1][2])>7:break
            path.append((500*x,1000-500*h,z+.53*sin(t*pi)**.54-.25,.019+.166*sin(pi*t)**.66))
        if len(path)>5:tube(path,light if j%3 else dark,4)
