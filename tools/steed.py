"""Build Lu Jinghong's bay in Blender. One mesh per animation pivot and finish.
blender -b --factory-startup --python-exit-code 1 -P tools/steed.py
Use -b tools/steed.blend ... -P tools/steed.py -- export to bake manual edits.
"""
import base64
import json
import random
import struct
import sys
from pathlib import Path
from math import cos, sin, pi, tau, exp, sqrt
import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parents[1]
rng = random.Random(9348)
rand = rng.uniform
BAY = (115, 61, 41)
DARK = (48, 31, 26)
HIDE = (61, 29, 24)
GILT = (225, 166, 76)
WHITE = (239, 223, 194)
BLACK = (21, 14, 16)
parts = {}


def mix(a,b,t):
    return tuple(x+(y-x)*t for x,y in zip(a,b))


def tint(c,k):
    return tuple(v*k for v in c)


def saturate(t):
    return max(0,min(1,t))


def smooth(x):
    t=saturate(x)
    return t*t*(3-2*t)


def curve(P,t):
    u=saturate(t)*(len(P)-1)
    j=min(len(P)-2,int(u))
    f=u-j
    a,b,c,d=P[max(0,j-1)],P[j],P[j+1],P[min(j+2,len(P)-1)]
    return tuple(y+.5*f*(z-x+f*(2*x-5*y+4*z-w+f*(3*(y-z)+w-x))) for x,y,z,w in zip(a,b,c,d))


def surface(part,kind,fn,n,m,wrap=True):
    """fn(a,t) gives a point, sRGB dye and hair-flow UVs, in game metres."""
    pts,quads=parts.setdefault((part,kind),([],[]))
    start=len(pts)
    width=n+int(not wrap)
    for j in range(m+1):
        for i in range(width):
            pts.append(fn(tau*i/n,j/m))
            if j and i<n:
                a=start+(j-1)*width+i
                b=start+(j-1)*width+(i+1)%width
                quads.append((a,b,b+width,a+width))


def orb(part,p,size,c,kind='Trim',n=14,m=8,tilt=0,yaw=0):
    def fn(a,t):
        r=sin(pi*t)
        x,y,z=sin(a)*size[0]*r,-cos(pi*t)*size[1],cos(a)*size[2]*r
        y,z=y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt)
        x,z=x*cos(yaw)+z*sin(yaw),z*cos(yaw)-x*sin(yaw)
        return (p[0]+x,p[1]+y,p[2]+z),c,(a*.04,t*.12)
    surface(part,kind,fn,n,m)


def cord(part,path,radius,c,kind='Trim',end=None,n=7,m=12):
    """Sweep a tapered lock, cord or strip with a parallel transported frame."""
    frames=[]
    prior=None
    for j in range(m+1):
        t=j/m
        p=V(curve(path,t))
        direction=(V(curve(path,t+.001))-V(curve(path,t-.001))).normalized()
        if prior is None:
            prior=V((0,1,0)) if abs(direction.y)<.93 else V((1,0,0))
        side=direction.cross(prior).normalized()
        prior=side.cross(direction).normalized()
        frames.append((p,prior,side))
    def fn(a,t):
        p,x,y=frames[round(t*m)]
        r=radius if end is None else end+(radius-end)*(1-t**1.55)
        col=tint(c,.84+.16*sin(pi*t)) if kind=='Mane' else c
        return p+(x*cos(a)+y*sin(a))*r,col,(a*radius,t)
    surface(part,kind,fn,n,m)


def body():
    # Axial stations, breadth, half depth, spine offset. Integrate the gluteal,
    # scapular and pectoral masses into the barrel instead of separate spheres.
    P=[(-.93,.008,.03,.16),(-.907,.112,.186,.153),(-.818,.242,.319,.134),
       (-.669,.32,.38,.118),(-.514,.317,.367,.119),(-.326,.291,.324,.104),
       (-.078,.303,.353,.064),(.114,.316,.369,.064),(.33,.312,.404,.086),
       (.51,.301,.396,.122),(.677,.259,.331,.12),(.783,.175,.218,.097),
       (.833,.084,.099,.059),(.846,.007,.01,.061)]
    def fn(a,t):
        z,w,h,b=curve(P,t)
        y=b+h*sin(a)
        def bump(k,l,s,v):
            return exp(-((z-k)/s)**2-((y-l)/v)**2)
        bulge=(.027*bump(-.705,.079,.14,.264)-.016*bump(-.47,.052,.082,.17)
               +.027*bump(.546-y*.41,.094,.126,.323)-.016*bump(.357-y*.3,.018,.046,.206))
        x=cos(a)*(w+bulge)
        col=tint(BAY,.79+.19*sin(a)+.19*bump(-.637,.247,.268,.16)+.23*bump(.565,.03,.2,.24)
                 -.13*bump(-.456,.095,.07,.22))
        return (x,y,z),col,(a*.33+.085*sin(z*4)*cos(a),z)
    surface('Barrel','Coat',fn,64,57,False)


def head():
    # Raise the poll and hollow the throatlatch under the cheek.
    P=[(.08,.183,.191,.548),(.28,.242,.275,.547),(.438,.221,.296,.592),
       (.587,.193,.265,.646),(.721,.163,.208,.7),(.853,.14,.169,.774),
       (.965,.125,.155,.861),(1.05,.109,.125,.927),(1.106,.064,.08,.943)]
    def neck(a,t):
        y,w,d,z=curve(P,t)
        z+=cos(a)*d
        def ridge(k,s):
            return exp(-((z-.61*y-k)/s)**2)*sin(t*pi)
        w+=.024*ridge(.24,.088)-.013*ridge(.343,.034)+.018*ridge(.41,.054)
        dye=tint(BAY,.82+.22*ridge(.26,.091)-.16*ridge(.353,.04)+.13*sin(3*a+.2)
                 -.24*smooth((t-.71)*4)-.14*smooth((cos(a)-.46)*2))
        # Shadow at the roots of the dark mane, warmer before the shoulder.
        dye=mix(dye,DARK,.73*smooth((-cos(a)-.42)*1.9))
        dye=mix(dye,(122,67,44),.72*smooth((.5-y)*4.6))
        swirl=.036*exp(-((y-.58)/.088)**2-((z-.656)/.126)**2)
        return (w*sin(a),y,z),dye,(a*.198+(.091*sin(t*4.4)+swirl)*sin(a),y)
    surface('Poll','Coat',neck,64,54,False)

    # Profile measured along the sloping nasal bridge, from lips to poll.
    P=[(.538,.012,.014,1.321),(.552,.061,.059,1.316),(.581,.104,.091,1.309),
       (.65,.111,.114,1.297),(.717,.101,.112,1.261),(.778,.095,.137,1.192),
       (.836,.125,.189,1.106),(.902,.15,.197,1.062),(.955,.149,.169,1.04),
       (1.034,.137,.152,.987),(1.104,.108,.112,.955),(1.132,.079,.077,.944),(1.142,.009,.012,.938)]
    def face(a,t):
        y,w,d,z=curve(P,t)
        x=w*sin(a)
        nose=cos(a)
        z+=d*nose
        hollow=exp(-((y-.944)/.045)**2-((z-1.102)/.062)**2)
        arch=exp(-((y-.988)/.027)**2-((z-1.108)/.078)**2)
        x+=sin(a)*(.015*arch-.004*hollow)
        # The nostrils cut into the skin, with a raised alar rim.
        r=sqrt(((abs(x)-.082+(y-.653)*.14)/.016)**2+((y-.653)/.033)**2)
        rim=exp(-((r-1.21)/.36)**2)
        pit=1-smooth((r-.42)/.68)
        front=smooth((nose-.22)*4)
        lift=(.01*rim-.017*pit)*front
        x+=sin(a)*lift
        z+=nose*lift
        c=mix((44,38,39),BAY,smooth((y-.647)/.163))
        c=tint(c,.81+.21*nose-.45*hollow+.17*arch+.095*sin(a*5+y*8))
        # A thin, uneven blaze tapers down the bridge.
        c=mix(c,(10,7,7),pit*front)
        c=tint(c,1-.22*hollow-.12*smooth((y-.984)*8))
        mark=.009+.031*exp(-((y-1.034)/.057)**2)+.004*sin(y*49)+.002*sin(y*204)
        pale=smooth((mark-abs(x+.004*sin(33*y))+.006)/.012)*smooth((y-.674)*29)*smooth((nose-.76)*5)
        return (x,y,z),mix(c,WHITE,pale),(.123*a+.022*sin(y*14)*sin(a),y)
    surface('Poll','Coat',face,164,114,False)
    for s in (-1,1):
        # Wet cornea, amber iris, elongated pupil and lids following the socket.
        orb('Poll',(s*.131,.947,1.099),(.019,.024,.04),(49,22,17),'Coat',20,14,.22)
        orb('Poll',(s*.139,.947,1.103),(.015,.015,.029),(23,12,10),'Eye',24,14,.24)
        orb('Poll',(s*.151,.948,1.106),(.004,.011,.016),(68,32,13),'Eye',20,10)
        orb('Poll',(s*.154,.949,1.106),(.002,.007,.012),(8,5,4),'Eye')
        orb('Poll',(s*.155,.954,1.112),(.0018,.0025,.0042),(240,220,187),'Eye')
        for sign in (-1,1):
            cord('Poll',[(s*(.132+.018*sin(pi*t)-.01*(t-.5)),.947+sign*.015*sin(t*pi)+.012*(.5-t),1.068+t*.068)
                         for t in (0,.25,.5,.75,1)],.005,BLACK,'Trim',.002)
        for k in range(8):
            cord('Poll',[(s*.149,.959,1.082+.005*k),(s*.161,.963,1.083+.005*k),
                          (s*.163,.965,1.084+.005*k)],.0009,BLACK,'Trim',.00005,4,3)
        cord('Poll',[(0,.586,1.405),(s*.068,.587,1.382),(s*.104,.598,1.33),(s*.1,.628,1.239),
                    (s*.081,.656,1.211)],.004,(20,12,14),'Trim',.0025)
        for k in range(18):
            y=rand(.575,.637)
            a=rand(.51,1.39)
            x=s*(.098+(.012 if y>.59 else 0))*sin(a)
            z=1.31+.096*cos(a)
            cord('Poll',[(x,y,z),(x*1.17,y-.013,z+.015),(x*1.34,y-rand(.015,.032),z+.022)],
                 .00046,(101,75,59),'Trim',.0001,3,3)
        def ear(a,t):
            w=.045*(.67+.55*sin(pi*t)-.66*t*t)
            front=cos(a)
            z=.912+.051*t+w*(front-.86*max(front,0)**3*sin(pi*t))
            c=mix(BAY,BLACK,.35+.6*t)
            if front>.2:
                c=mix(c,(140,89,69),smooth(2*front-.43)*sin(pi*t))
            return (s*(.068+.048*t)+w*sin(a),1.071+.201*t,z),c,(a*.034,t*.2)
        surface('Poll','Coat',ear,26,17,False)
    tack()


def tack():
    for s in (-1,1):
        cheek=[(s*.09,1.106,.862),(s*.145,1.018,.966),(s*.168,.882,1.014),
               (s*.114,.791,1.121),(s*.093,.683,1.224)]
        nose=[cheek[2],(s*.128,.815,1.159),(s*.099,.787,1.248),(s*.065,.794,1.299),(0,.806,1.322)]
        brow=[cheek[1],(s*.138,1.033,1.026),(s*.105,1.046,1.087),(s*.056,1.041,1.127),(0,1.022,1.154)]
        for strip in (cheek,nose,brow):
            cord('Poll',strip,.015,HIDE,m=22)
            for edge in [-1,1]:
                cord('Poll',[(x+s*.009,y+edge*.01,z+.006) for x,y,z in strip],.0023,GILT,'Gold',m=21)
            for j in range(1,7):
                x,y,z=curve(strip,j/7)
                orb('Poll',(x+s*.014,y,z+.009),(.0038,.0038,.0038),GILT,'Gold',7,5)
        for x,y,z in [cheek[2],cheek[4]]:
            cord('Poll',[(x+s*.013,y+.034*sin(tau*j/16),z+.034*cos(tau*j/16))
                         for j in range(17)],.005,GILT,'Gold',m=24)
        orb('Poll',(s*.185,.882,1.014),(.009,.022,.022),GILT,'Gold')
        orb('Poll',(s*.194,.882,1.014),(.006,.012,.012),(164,25,15),'Eye')
    orb('Poll',(0,.806,1.332),(.014,.018,.01),GILT,'Gold')
    orb('Poll',(0,1.022,1.164),(.031,.047,.013),GILT,'Gold')
    orb('Poll',(0,1.022,1.175),(.02,.03,.009),(159,21,10),'Eye')


def hair():
    crest=[(.355,.268),(.438,.296),(.587,.381),(.721,.492),
           (.853,.605),(.965,.706),(1.05,.802),(1.106,.863)]
    for i in range(380):
        t=rand(0,1)
        y,z=curve(crest,t)
        s=rng.choice([-1,-1,1])
        w=(.218-.106*t)*rand(.91,1.17)
        sweep=rand(.033,.158)+.022*sin(t*16)
        fall=(.27-.043*t)*rand(.58,1.22)*(1 if s<0 else .74)
        path=[(0,y-.02,z+.045),(s*w*.26,y+.024+.009*sin(t*27),z-.009),(s*w*.59,y+.018,z-.018),
              (s*w*.89,y-.059,z-.019-.019*sin(t*16)),(s*w*1.04,y-fall*.73,z-sweep*.57-.019*sin(t*16)),
              (s*w*1.13,y-fall,z-sweep)]
        thick=i<143
        cord('Poll',path,rand(.009,.021) if thick else rand(.0009,.0038),
             tint((34,22,21),rand(.5,1.48 if thick else 2.3)),'Mane',.0002,5 if thick else 3,11)
    for i in range(47):
        x=rand(-.049,.042)
        path=[(x,1.108,.94),(x,1.139,1.005),(x+.021,1.109,1.073),
              (x+.044,1.075,1.113),(x+.073,rand(.984,1.07),1.127-x*.45)]
        cord('Poll',path,rand(.003,.015),tint(DARK,rand(.41,1.3)),'Mane',.0003,5,12)
    for i in range(227):
        a=rand(0,tau)
        w=rand(.22,1)
        x,z=cos(a)*w,sin(a)*w
        path=[(.034*x,.031,.013),(.053*x,-.007,-.13+.035*z),
              (.069*x,-.155,-.237+.049*z),(.085*x+.014,-.45,-.274+.075*z),
              (.119*x-.027,-.76,-.376+.119*z),(.152*x-.06,-1,-.367+.131*z),
              (.174*x-.084,rand(-1.294,-1.067),-.489+.148*z)]
        thick=i<79
        cord('Plume',path,rand(.02,.04) if thick else rand(.001,.005),
             tint((35,22,20),rand(.46,1.5 if thick else 2.23)),'Mane',.00025,5 if thick else 3,16)


def legs():
    for part,profile in {
        'Fore':[(-.60,.002,.004,0),(-.571,.052,.058,0),(-.532,.064,.071,0),(-.46,.055,.068,-.008),
                (-.344,.074,.092,-.034),(-.232,.109,.132,-.022),(-.13,.127,.149,.012),
                (.008,.128,.159,0),(.166,.105,.124,0),(.233,.015,.02,0)],
        'Hind':[(-.606,.003,.003,0),(-.562,.061,.064,-.006),(-.513,.061,.074,-.01),
                (-.445,.064,.086,.009),(-.32,.089,.121,.03),(-.2,.127,.156,.023),
                (-.084,.145,.185,0),(.044,.151,.209,-.034),(.18,.132,.163,-.037),(.26,.02,.03,0)],
        'Shin':[(-.499,.036,.038,.007),(-.446,.049,.047,-.012),(-.405,.057,.067,-.018),
                (-.352,.044,.052,-.016),(-.261,.038,.045,-.005),(-.12,.04,.048,0),
                (-.052,.053,.06,0),(0,.055,.061,0),(.032,.02,.027,0)],
        'Hoof':[(-.063,.068,.097,.025),(-.052,.07,.099,.024),(-.036,.068,.087,.019),
                (.016,.059,.069,.003),(.026,.052,.059,0),(.064,.047,.048,-.009)]
    }.items():
        def tube(a,t):
            y,w,d,z=curve(profile,t)
            if part=='Hoof':
                c=BLACK if y<-.049 else (68,52,46) if y<.018 else DARK
            elif part=='Shin':
                c=mix(BLACK,(56,33,25),smooth(t*2-1))
            else:
                c=mix(DARK,BAY,smooth((y+.497)/.31))
                w+=.01*sin(3*a+.4)*sin(t*pi)**2
            return (w*sin(a),y,z+d*cos(a)),tint(c,.92+.08*cos(a*4+t)),(a*.089,y)
        surface(part,'Trim' if part=='Hoof' else 'Coat',tube,28,34,False)


def blanket():
    # Crimson saddlecloth with a narrow woven border and repeating cloud scrolls.
    for s in (-1,1):
        def drape(t,z,offset=0):
            r=.343+.019*cos(z*6)+.023*smooth((-z-.33)*6)
            return (s*(r+offset)*sin(t),.102+(.385+offset)*cos(t)-.046*z,z)
        def textile(a,t):
            z=-.488+.794*a/tau
            edge=min((1-t)*.71,z+.488,.306-z)
            color=mix((88,17,23),(144,33,30),.53+.28*cos(z*16)+.18*sin(t*14))
            if edge<.019:
                color=HIDE
            elif edge<.038 or .052<edge<.062:
                color=(192,127,57)
            return drape(t*1.92,z),color,(z,t)
        surface('Barrel','Cloth',textile,85,64,False)
        for j in range(5):
            z=-.339+j*.122
            spiral=[]
            for i in range(24):
                a=i*.37
                r=.049-i*.0017
                spiral.append(drape(1.596+r*2.4*sin(a),z+r*cos(a),.003))
            cord('Barrel',spiral,.0047,(198,130,57),'Gold',.0015,5,30)
            orb('Barrel',drape(1.802,z,.003),(.008,.011,.011),GILT,'Gold',9,6)
        for z in (-.397,.211):
            for j in range(4):
                t=1.31-j*.199
                cord('Barrel',[drape(t+.076*sin(a*pi/2),z+.023*cos(a*pi/2),.003)
                               for a in range(5)],.004,(198,130,57),'Gold',n=5,m=10)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    body()
    blanket()
    head()
    hair()
    legs()
    mats={}
    for kind,rough in dict(Cloth=.78,Coat=.76,Mane=.54,Gold=.29,Eye=.2,Trim=.62).items():
        mat=bpy.data.materials.new(kind)
        if not mat.use_nodes:
            mat.use_nodes=True
        shader=mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs['Roughness'].default_value=rough
        shader.inputs['Metallic'].default_value=.65 if kind=='Gold' else 0
        dye=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        dye.layer_name='dye'
        mat.node_tree.links.new(dye.outputs[0],shader.inputs['Base Color'])
        mats[kind]=mat
    for (part,kind),(pts,quads) in parts.items():
        name=part+'_'+kind
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([(x,-z,y) for (x,y,z),_,_ in pts],[],quads,shade_flat=False)
        mesh.update()
        mesh.attributes.new('flow','FLOAT_VECTOR','POINT')
        dye=mesh.color_attributes.new('dye','FLOAT_COLOR','POINT')
        flow=mesh.attributes['flow']
        for i,(_,c,uv) in enumerate(pts):
            dye.data[i].color_srgb=(*[saturate(v/255) for v in c],1)
            flow.data[i].vector=(*uv,0)
        mesh.materials.append(mats[kind])
        locations=[(0,0,1.08)]
        if part=='Plume':
            locations=[(0,.789,1.401)]
        if part in ['Fore','Hind','Shin','Hoof']:
            locations=[(x,y,dict(Shin=.541,Hoof=.063).get(part,1.08))
                       for y in (-.548,.548) for x in (-.184,.184)
                       if not (part=='Fore' and y>0 or part=='Hind' and y<0)]
        for loc in locations:
            ob=bpy.data.objects.new(name,mesh)
            bpy.context.collection.objects.link(ob)
            ob.location=loc
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'tools/steed.blend'),compress=True)


def export():
    result={}
    for mesh in bpy.data.meshes:
        part,kind=mesh.name.split('_')
        mesh.calc_loop_triangles()
        data=bytearray()
        dye=mesh.color_attributes['dye'].data
        flow=mesh.attributes['flow'].data
        assert len(mesh.vertices)<65536
        for v in mesh.vertices:
            x,y,z=v.co
            normal=v.normal
            # Match the shading on either side of the animated withers.
            if kind=='Coat' and part in ('Poll','Barrel'):
                w=smooth((z-.18)*6)*smooth((.54-z)*8)*smooth((-y-.29)*5)
                join=V((x*1.35,y+.56,.045)).normalized()
                normal=normal.lerp(join,w*.87).normalized()
            a,b,c=normal
            u,w,_=flow[v.index].vector
            rgb=dye[v.index].color_srgb
            data.extend(struct.pack('<3h3b3B2h',round(x*16000),round(z*16000),round(-y*16000),
                         round(a*127),round(c*127),round(-b*127),
                         *(round(v*255) for v in rgb[:3]),round(u*8000),round(w*8000)))
        for tri in mesh.loop_triangles:
            data.extend(struct.pack('<3H',*tri.vertices))
        print(mesh.name,len(mesh.vertices),len(mesh.loop_triangles))
        result.setdefault(part,[]).append([kind,len(mesh.vertices),base64.b64encode(data).decode()])
    (ROOT/'assets/lu/steed.js').write_text('const steedParts='+json.dumps(result,separators=(',',':'))+';\n',encoding='utf8')


if __name__=='__main__':
    if sys.argv[-2:]!=['--','export']:
        build()
    export()
