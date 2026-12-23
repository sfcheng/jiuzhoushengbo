"""Tripo Wulin characters. Loaded by legion.py. Dimensions in game metres."""
# Dedicated close-up head plates, fitted by eye centres, nose and mouth.
# Preserve the original helmet, hair and beard around the transfer.
wulinPortraits={
 '23':('archer',385,490,96,622,705,814,301,1.),
 '24':('swordsman',387,421,99,562,640,769,225,1.)
}
tripoFaces.update({
 '20':(1.890,.034,.095,1.846,1.819),
 '21':(1.884,.035,.114,1.844,1.814),
 '22':(1.852,.034,.094,1.806,1.775),
 '23':(1.884,.034,.130,1.842,1.815),
 '24':(1.900,.032,.111,1.857,1.833),
 '25':(1.860,.032,.103,1.817,1.790),
 '26':(1.894,.034,.107,1.849,1.818)
})
# Long handles need two linked grips. The saber and the thrown knife pivot
# about the cuff. The archer's two gloves use separate draw and bow bones.
wulinPoles={'20','25'}
daoBeards['26']=(1.791,1.635,.053)
tripoProfiles.update({
 '20':('gunke',.259,1.782,(.219,1.618,-.02),(.324,1.324,-.036),(.396,1.012,.03),.207,.816),
 '21':('feidao',.199,1.787,(.171,1.628,.014),(.282,1.332,-.014),(.377,1.033,.035),.169,.806),
 '22':('tiedun',.245,1.74,(.235,1.596,-.015),(.376,1.298,-.047),(.48,.997,.033),.237,.591),
})
def wulinJoints(pivot):
    global portraitKeys
    if key in {'23','24'}:
        pivot('Pony','Head',0,1.862,-.105)
        pivot('Sash','Core',.145,1.23,.093)
    if key=='23':archerFitting()
    if key=='21':bone('Knife',*joints['Grip'][1:],'Grip')
    if key=='22':
        _,_,_,_,elbow,fist,_,_=tripoProfiles[key]
        pivot('Shield','ElbowL',.5*(elbow[0]+fist[0]),.5*(elbow[1]+fist[1]),0)
    if key=='24':
        # The fitted sword rotates around WristR, the palm and hilt
        # remain rigidly aligned on its Grip child.
        portraitKeys={name:{} for name in ('Ease','Blink','Glance')}

def wulinGear():
    global joint
    if key=='26':return
    joint='Grip'
    _,x,y,z=joints['Grip']
    if key=='23':return fittedBow(x,y,z)
    if key=='21':joint='Knife'
    gold=mat('Brushed gold','c18c42',.71,.32)
    edge=mat('Edge polish','e2bf79',.61,.32)
    iron=mat('Blued steel','313646',.66,.35)
    silk=mat('Woven silk','a22220',.03,.71)
    blade=mat('Tempered steel','bfcbd8',.72,.22)
    wood=mat('Rosewood','692f1b',.14,.47)
    black=mat('Grip leather','362125',.05,.62)
    jade=mat('Green jade','327265',.14,.28)
    def band(h,r=11):
        tube([(x,y-h+i,z,r+a) for i,a in [(-6,0),(-4,1.3),(4,1.3),(6,0)]],gold,18)
        ring(x,y-h,z,r+1.5,r+1.5,.84,edge)
    pole=key in wulinPoles
    bottom,top={'20':(478,432),'21':(48,41),'22':(76,62),'24':(79,65),'25':(469,475)}[key]
    tube([(x,y+bottom,z,9),(x,y+bottom*.75,z,9.5),(x,y-top,z,9)],wood if pole else black,18)
    for pos in ([-bottom+5,-bottom+23,-171,48,top-18,top-4] if pole else [-bottom+6,top-5]):band(pos)
    for i in range(-29 if pole else -6,7):
        ring(x,y-i*6,z,9.25,9.25,1.21,silk if key in {'24','25'} else black,n=18)
    orb((x,y+bottom,z),(12,8,12),gold)
    if key=='20':
        for h in [-bottom,top]:
            for j in range(8):
                a=j*tau/8
                tube([(x+10*sin(a),y-h+t*(1 if h>0 else -1),z+10*cos(a),1.1) for t in (8,20)],iron,6)
        return
    cy=y-top
    if key=='25':
        for a in np.arange(36)*tau/36:
            curve([(x+sin(a)*10,cy+9,z+cos(a)*10,2.5),
                   (x+sin(a)*24,cy+51,z+cos(a)*24,4),
                   (x+sin(a)*35,cy+103+9*sin(4*a),z+cos(a)*35,.48)],silk)
        band(top-4,15)
    else:
        size={'21':32,'22':53,'24':61}[key]
        for sign in (-1,1):
            curve([(x+sign*d*size,cy+v,z,h) for d,v,h in [(0,0,12),(.4,3,10),(.82,-5,6),(1,-12,2)]],gold)
        orb((x,cy,z),(14,14,13),gold)
        orb((x,cy,z+11),(7,8,4),jade)
    length,width={'21':(125,15),'22':(402,26),'24':(452,17),'25':(176,23)}[key]
    def offset(u):return x+(.95*u*u*52 if key=='22' else 0)
    sections=[(0,.79),(.17,1),(.77,1.09),(.91,.87),(1,.005)] if key=='22' else [(0,.84),(.23,1),(.64,.83),(.93,.35),(1,.005)]
    shell([(cy-length*u,offset(u),width*w,z,7*w) for u,w in sections],blade,n=8)
    for side in (-1,1):
        tube([(offset(u),cy-length*u,z+7*side*w,1.58*w) for u,w in sections],edge if key=='24' else iron,6)
    if key=='24':
        for i in range(18):
            a=i*tau/18
            tube([(x,y+bottom,z,2),(x+8*cos(a),y+bottom+24,z+8*sin(a),2),
                  (x+12*cos(a)+7,y+bottom+90+6*sin(a),z+12*sin(a),.3)],silk,5)
    if key=='22':
        joint='Shield'
        _,x,y,z=joints[joint]
        z+=70
        orb((x,y,z),(175,202,41),iron,n=48,h=18)
        for radius in [40,107,155,170]:
            ring(x,y,z+41*sqrt(1-(radius/175)**2),radius,radius*1.153,4,gold,True,48)
        orb((x,y,z+38),(40,46,26),gold,n=24)
        for i in range(24):
            a=tau*i/24
            orb((x+145*sin(a),y+167*cos(a),z+24),(4,5,5),edge,n=10)
            curve([(x+r*sin(a+d),y+1.15*r*cos(a+d),z+h,w)
                   for r,h,d,w in [(45,40,0,4),(76,38,.06,7),(125,30,.14,.45)]],gold)
        for u in [-32,32]:
            tube([(x+u,y-30,z-28,6),(x+u,y-30,z-70,6),(x+u,y+30,z-70,6),(x+u,y+30,z-28,6)],black,10)

tripoProfiles.update({
 '23':('shenshe',.23,1.772,(.177,1.621,.006),(.288,1.346,-.024),(.404,1.071,.019),.155,.74),
 '24':('zhuifeng',.174,1.792,(.185,1.651,.01),(.304,1.348,-.021),(.405,1.071,.026),.17,.353),
 '26':('zongshi',.245,1.768,(.205,1.612,-.015),(.328,1.319,-.027),(.423,1.048,.044),.201,.457),
 '25':('bawang',.246,1.748,(.244,1.602,.016),(.329,1.315,-.029),(.399,1.032,.042),.207,.57),
})
def archerFitting():
    global portraitKeys
    portraitKeys={name:{} for name in ('Ease','Blink','Glance','Open')}
    first=len(points)
    archerQuiver(mat('Pressed leather','47302a',.06,.59),mat('Chased gold','daaa61',.58,.32),
                 mat('Thread','c49857',.28,.51),mat('Bow silk','dfbd86',.06,.55),
                 mat('Red fletching','a52423',.05,.64))
    # The arrows sit above the left (drawing) shoulder. Keep the body
    # and the embroidered robe in their original orientations.
    for i in range(first,len(points)):
        x,d,h=points[i]
        points[i]=(-x,d,h)

def fittedBow(x,y,z):
    cord=mat('Lacquer','5a2015',.14,.39)
    string=mat('Bow silk','dfbd86',.06,.55)
    brass=mat('Chased gold','daaa61',.58,.32)
    enamel=mat('Kingfisher','145559',.19,.4)
    gem=mat('Nephrite','93c199',.17,.23)
    start=len(points)
    archerBow(cord,brass,enamel,gem,string,mat('Red fletching','a52423',.05,.64))
    for name in ('Nock','TipUpper','TipLower'):
        parent,a,b,c=joints[name]
        joints[name]=(parent,x+a-192,y+b-474,z+c-29)
    for i in range(start,len(points)):
        a,d,b=points[i]
        points[i]=(a+(x-192)*.002,d-(z-29)*.002,b-(y-474)*.002)

def wulinExpression(model,gearCount):
    count=len(model.data.vertices)-gearCount
    if key=='23':
        # Relax the original gloved fingertips as the string leaves them.
        for v in model.data.vertices:
            x,d,h=v.co
            if v.index>=count or x<.35 or not 1.01<h<1.098:continue
            u=clamp((1.095-h)/.051,0,1)*clamp((.433-x)/.037,0,1)
            portraitKeys['Open'][v.index]=(-7*u,11*u,-5*u)
    eye,spacing,_,_,mouth=tripoFaces[key]
    for v in model.data.vertices:
        x,d,h=v.co
        if v.index>=count or d>-.072 or h<1.78 or h>1.94 or abs(x)>.076:continue
        a=abs(x)
        side=1 if x>0 else -1
        lid=exp(-((a-spacing)/.021)**4-((h-eye)/.013)**2)
        ease=exp(-((a-.024)/.013)**2-((h-mouth)/.013)**2)
        if lid>.001:
            portraitKeys['Blink'][v.index]=(0,clamp((h-eye)*470,-5,5)*lid,0)
            portraitKeys['Glance'][v.index]=(.69*lid,0,0)
        if ease>.001:portraitKeys['Ease'][v.index]=(side*.69*ease,-.96*ease,.31*ease)
