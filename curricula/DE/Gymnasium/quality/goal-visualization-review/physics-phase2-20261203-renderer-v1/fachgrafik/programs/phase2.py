"""Five original SkillPilot precision drawings. No source raster is consumed."""
from PIL import Image, ImageDraw, ImageFont
import math

PAPER='#fffaed'; WHITE='#fffdf7'; NAVY='#183946'; MUTED='#54707a'
TEAL='#08776f'; CYAN='#1685a1'; ORANGE='#c96b13'; RED='#b64836'
BLUE='#246b94'; PURPLE='#744887'; GRID='#d7e5df'; PALE='#e4f2f1'
GOLD='#f3d99c'; BODY='#dbe8eb'; GOLD2='#e9b870'; SKY='#d7edef'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans'

class Canvas:
    def __init__(self,title):
        self.im=Image.new('RGB',(1600,900),PAPER); self.d=ImageDraw.Draw(self.im); self.fonts={}
        self.txt(62,68,title,55,NAVY,True)
        self.line([(63,121),(1537,121)],TEAL,4)
    def font(self,size,bold=False):
        k=(size,bold)
        if k not in self.fonts: self.fonts[k]=ImageFont.truetype(FONT+('-Bold' if bold else '')+'.ttf',size)
        return self.fonts[k]
    def txt(self,x,y,s,size=38,color=NAVY,bold=False,anchor='lm'):
        self.d.text((x,y),s,font=self.font(size,bold),fill=color,anchor=anchor)
    def line(self,pts,color=NAVY,w=4):
        self.d.line(pts,fill=color,width=w,joint='curve')
    def box(self,x0,y0,x1,y1,fill=WHITE,outline=GRID,w=3,r=22):
        self.d.rounded_rectangle((x0,y0,x1,y1),radius=r,fill=fill,outline=outline,width=w)
    def circ(self,x,y,r,fill,outline=None,w=1):
        self.d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=w)
    def arr(self,o,t,color,w=10,head=24):
        x,y=o;X,Y=t; dx,dy=X-x,Y-y;n=math.hypot(dx,dy);ux,uy=dx/n,dy/n
        if n==0: raise ValueError('zero arrow')
        h=min(head,n/3)
        self.line([(x,y),(X-0.8*h*ux,Y-0.8*h*uy)],color,w)
        self.d.polygon([(X,Y),(X-h*ux-0.44*h*uy,Y-h*uy+0.44*h*ux),
                        (X-h*ux+0.44*h*uy,Y-h*uy-0.44*h*ux)],fill=color)
    def dashed(self,o,t,color=MUTED,w=3,dash=12):
        x,y=o;X,Y=t;dx,dy=X-x,Y-y;n=math.hypot(dx,dy)
        if n==0:return
        for q in range(0,int(n),2*dash):
            e=min(q+dash,n)
            self.line([(x+q*dx/n,y+q*dy/n),(x+e*dx/n,y+e*dy/n)],color,w)
    def bar(self,x,y,n,label,color=NAVY,size=32):
        self.line([(x,y),(x+n,y)],color,7)
        self.line([(x,y-11),(x,y+11)],color,4)
        self.line([(x+n,y-11),(x+n,y+11)],color,4)
        self.txt(x+n+18,y,label,size,color,True)
    def footer(self):
        self.box(54,755,1546,865,PALE,None,0,20)
    def save(self,p):
        self.im.save(p,optimize=True)

def balloons(output):
    c=Canvas('Auftrieb in gleicher Luft')
    c.box(54,151,775,730);c.box(795,151,1546,730)
    c.txt(84,192,'Ballon A',45,NAVY,True); c.txt(825,192,'Ballon B',45,NAVY,True)
    c.txt(84,239,'gleiches Volumen',32,MUTED);c.txt(825,239,'gleiches Volumen',32,MUTED)
    k=41
    for x,weight,color in [(421,4,GOLD),(1170,6,SKY)]:
        o=(x,443); up=(x,443-5*k); down=(x,443+weight*k)
        # equal spherical model balloons, with tiny knot behind the body.
        c.d.polygon([(x-11,509),(x+11,509),(x+18,535),(x-18,535)],fill=color,outline=MUTED)
        c.circ(x,443,82,color,NAVY,4); c.circ(x-31,411,12,WHITE)
        c.arr(o,up,TEAL,12,30);c.arr(o,down,ORANGE,12,30);c.circ(*o,9,NAVY)
        c.txt(x+27,303,'5 N',42,TEAL,True)
        c.txt(x+27,584 if weight==4 else 626,f'{weight} N',42,ORANGE,True)
        assert math.dist(o,up)==5*k and math.dist(o,down)==weight*k
    c.footer();c.txt(83,783,'Auftrieb',34,TEAL,True);c.txt(329,783,'Gewichtskraft',34,ORANGE,True)
    c.txt(750,783,'Kraftmaßstab:',34,NAVY,True);c.bar(1080,783,k,'1 N',NAVY)
    c.txt(83,832,'Gleiches verdrängtes Luftvolumen – gleiche Auftriebskraft.',37,NAVY,True)
    c.save(output)

def airfoil(c,x,y):
    # Blunt left leading edge and pointed right trailing edge.
    def bez(a,b,d,e,t):
        return tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*d[i]+t**3*e[i] for i in [0,1])
    curves=[((-95,0),(-95,-82),(26,-76),(95,10)),
            ((95,10),(15,27),(-95,44),(-95,0))]
    pts=[]
    for a,b,d,e in curves:
        pts.extend((x+px,y+py) for px,py in [bez(a,b,d,e,i/40) for i in range(41)])
    c.d.polygon(pts,fill=BODY);c.line(pts+[pts[0]],NAVY,5)
    c.line([(x-70,y-1),(x+74,y+11)],MUTED,2)

def wing(output):
    c=Canvas('Tragfläche in ruhender Luft')
    c.box(54,151,775,730);c.box(795,151,1546,730)
    c.txt(84,192,'Kräfte am Profil',44,NAVY,True)
    c.txt(825,192,'Bewegung des Profils',44,NAVY,True)
    o=(390,518); q=(1190,518)
    airfoil(c,*o);airfoil(c,*q)
    fk=68;vk=40
    c.arr(o,(o[0],o[1]-4*fk),RED,12,30);c.arr(o,(o[0]+2*fk,o[1]),RED,12,30)
    c.circ(*o,8,NAVY)
    c.txt(o[0]+25,314,'Auftrieb',36,RED,True); c.txt(o[0]+25,360,'4 N',42,RED,True)
    c.txt(460,610,'Widerstand 2 N',34,RED,True,'mm')
    c.arr(q,(q[0]-5*vk,q[1]),TEAL,12,30);c.circ(*q,8,NAVY)
    c.txt(1072,401,'Geschwindigkeit',35,TEAL,True,'mm');c.txt(1072,446,'5 m/s',40,TEAL,True,'mm')
    c.txt(1170,640,'stumpfe Vorderkante links',31,MUTED,False,'mm')
    c.footer()
    c.txt(83,782,'Kraftmaßstab:',33,NAVY,True);c.bar(395,782,2*fk,'2 N',RED)
    c.txt(773,782,'Geschwindigkeit:',32,NAVY,True);c.bar(1115,782,5*vk,'5 m/s',TEAL,30)
    c.txt(83,833,'Widerstand wirkt entgegen der Bewegung.',37,NAVY,True)
    c.save(output)

def springs(output):
    c=Canvas('Zugkraft und Dehnung')
    for i in range(3): c.box(54+i*498,208,540+i*498,730)
    c.line([(104,230),(1496,230)],NAVY,18)
    c.txt(86,175,'Drei gleiche Federn – gestrichelt: unbelastete Länge',32,MUTED)
    lengthK=50; forceK=57; refy=350
    for x,n in [(225,1),(723,2),(1221,3)]:
        bottom=refy+n*lengthK; top=250
        c.line([(x,230),(x,top)],MUTED,9)
        # Exactly the same number of coils, with changed pitch. Ends at hook (x,bottom).
        start=top+10; end=bottom-12;pts=[(x,start)]
        for i in range(1,321):
            t=i/320
            pts.append((x+24*math.sin(2*math.pi*8*t),start+(end-start)*t))
        c.line(pts,NAVY,8);c.line([(x,end),(x,bottom)],NAVY,8);c.circ(x,bottom,8,NAVY)
        c.dashed((x-137,refy),(x+147,refy),MUTED,3)
        # Length measurement bracket, not a directed force.
        bx=x+105;c.line([(bx,refy),(bx,bottom)],BLUE,5)
        c.line([(bx-13,refy),(bx+13,refy)],BLUE,4);c.line([(bx-13,bottom),(bx+13,bottom)],BLUE,4)
        c.txt(bx+22,(refy+bottom)/2,f'{n} cm',35,BLUE,True)
        c.arr((x,bottom),(x,bottom+n*forceK),RED,10,23)
        c.txt(x+23,bottom+n*forceK-12,f'{n} N',39,RED,True)
        assert bottom-refy==n*lengthK
    c.footer()
    c.txt(83,782,'Kraftmaßstab:',33,NAVY,True);c.bar(390,782,forceK,'1 N',RED)
    c.txt(752,782,'Längenmaßstab:',33,NAVY,True);c.bar(1110,782,lengthK,'1 cm',BLUE)
    c.txt(83,832,'In diesem Messbereich: doppelte Kraft, doppelte Dehnung.',36,NAVY,True)
    c.save(output)

def video(output):
    c=Canvas('Geschwindigkeit aus der Bildfolge')
    c.box(54,151,1000,730);c.box(1020,151,1546,730)
    c.txt(83,189,'Aufnahme',43,NAVY,True)
    c.txt(83,235,'Gerade Abschnitte, Δt = 1 s',32,MUTED)
    c.txt(1046,189,'Konstruktion',41,NAVY,True)
    c.txt(1046,233,'getrennt vom Ort',30,MUTED)
    posk=300; velk=120
    # Four measured positions, physically calibrated isotropically.
    A=(142,610); B=(442,610); D=(742,610); E=(742,310)
    c.line([A,B,D,E],GRID,7)
    for point,t,xy in [(A,'0 s','(0,0)'),(B,'1 s','(1,0)'),(D,'2 s','(2,0)')]:
        c.circ(*point,14,GOLD2,NAVY,3); c.txt(point[0],649,t,33,NAVY,True,'mm');c.txt(point[0],686,xy,28,MUTED,False,'mm')
    c.circ(*E,14,GOLD2,NAVY,3);c.txt(780,307,'3 s',33,NAVY,True);c.txt(780,344,'(2,1)',28,MUTED)
    # Inferred position at midtime for the two straight sections (explicit approximation).
    m1=((A[0]+B[0])//2,A[1]);m2=(D[0],(D[1]+E[1])//2)
    c.circ(*m1,11,WHITE,NAVY,3);c.circ(*m2,11,WHITE,NAVY,3)
    c.arr(m1,(m1[0]+velk,m1[1]),TEAL,10,24);c.arr(m2,(m2[0],m2[1]-velk),BLUE,10,24)
    c.circ(*m1,5,NAVY);c.circ(*m2,5,NAVY)
    c.txt(m1[0],555,'v₁',40,TEAL,True,'mm');c.txt(m1[0],518,'0,5 s',30,MUTED,False,'mm')
    c.txt(680,m2[1]-18,'v₂',40,BLUE,True,'rm');c.txt(680,m2[1]+21,'2,5 s',30,MUTED,False,'rm')
    c.txt(83,350,'Mittlerer Zeitpunkt',34,NAVY,True);c.txt(83,389,'bei linearer Näherung',31,MUTED)
    c.txt(83,435,'Beträge: je 1 m/s',30,NAVY,True)
    # Free vector difference (same velocity scale, no body/position).
    o=(1200,570);v1=(o[0]+velk,o[1]);v2=(o[0],o[1]-velk)
    c.arr(o,v1,TEAL,11,25);c.arr(o,v2,BLUE,11,25);c.arr(v1,v2,PURPLE,10,25)
    c.circ(*o,7,NAVY);c.txt(1260,609,'v₁',37,TEAL,True,'mm');c.txt(1160,510,'v₂',37,BLUE,True,'rm')
    c.txt(1325,477,'Δv',39,PURPLE,True)
    c.txt(1278,339,'Δv = v₂ − v₁',38,PURPLE,True,'mm')
    c.txt(1278,664,'keine Ortsverschiebung',28,MUTED,False,'mm')
    assert math.dist(A,B)==math.dist(B,D)==math.dist(D,E)==posk
    assert math.dist(o,v1)==math.dist(o,v2)==velk
    c.footer()
    c.txt(83,782,'Ortsmaßstab:',34,NAVY,True);c.bar(379,782,posk,'1 m',NAVY)
    c.txt(805,782,'Geschwindigkeit:',33,NAVY,True);c.bar(1163,782,velk,'1 m/s',TEAL)
    c.txt(83,835,'Pfeile am geschätzten Ort zum mittleren Zeitpunkt.',35,NAVY,True)
    c.save(output)

def temperature(output):
    c=Canvas('Temperatur und Teilchenbewegung')
    c.box(54,151,775,730);c.box(795,151,1546,730)
    c.txt(84,191,'20 °C = 293,15 K',42,NAVY,True);c.txt(825,191,'80 °C = 353,15 K',42,NAVY,True)
    # Specific mass for a named model gas, to permit an absolute common speed scale.
    kb=1.380649e-23; mass=28.0134*1.66053906660e-27
    temperatures=[293.15,353.15]
    rms=[math.sqrt(3*kb*t/mass) for t in temperatures]
    scale=0.22 # 500 m/s = 110 px
    # Two opposite pairs, with RMS factor exactly one and no apparent net drift.
    factors=[0.8,math.sqrt(1.36),math.sqrt(1.36),0.8]
    dirs=[(math.sqrt(.5),-math.sqrt(.5)),(-math.sqrt(.5),-math.sqrt(.5)),(math.sqrt(.5),math.sqrt(.5)),(-math.sqrt(.5),math.sqrt(.5))]
    assert abs(sum(f*f for f in factors)/4-1)<1e-12
    for i,(left,r) in enumerate(zip([84,825],rms)):
        c.box(left,258,left+650,625,SKY,MUTED,3,14)
        pts=[(left+145,390),(left+500,390),(left+145,495),(left+500,495)]
        for (x,y),f,(ux,uy) in zip(pts,factors,dirs):
            c.circ(x,y,21,BODY,BLUE,3);c.circ(x-7,y-8,5,WHITE)
            L=scale*r*f;end=(x+L*ux,y+L*uy)
            c.arr((x,y),end,TEAL,9,21);c.circ(x,y,4,NAVY)
        c.txt(left+325,648,'Quadratische Mittelgeschwindigkeit',28,NAVY,True,'mm')
        c.txt(left+325,690,f'vᵣₘₛ ≈ {round(r)} m/s',37,NAVY,True,'mm')
    c.footer()
    c.txt(83,782,'N₂-Modell: gleiche Teilchenzahl und gleiches Volumen.',34,NAVY,True)
    c.txt(83,831,'√(353,15 / 293,15) ≈ 1,098',35,NAVY,True)
    c.txt(750,831,'Geschwindigkeitsmaßstab:',29,TEAL,True); c.bar(1238,831,500*scale,'500 m/s',TEAL,26)
    c.save(output)

RENDERERS={'e11b2ee9':balloons,'24b4686a':wing,'45bbdf6b':springs,'d61ea362':video,'9ac4973a':temperature}
