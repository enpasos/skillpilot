"""Original precision mathematics drawings, no raster input."""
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

def rotation():
    c=Canvas('Positive Drehung um die z-Achse')
    c.box(54,151,900,730);c.box(920,151,1546,730)
    c.txt(477,196,'Blick von +z zum Ursprung',39,NAVY,True,'mm')
    O=(476,528);L=220
    c.line([(160,O[1]),(790,O[1])],GRID,4)
    c.line([(O[0],250),(O[0],650)],GRID,4)
    c.txt(795,O[1]+22,'+x',32,MUTED,True,'rm')
    c.txt(O[0]+20,248,'+y',32,MUTED,True)
    # The same unit-vector scale in the axial xy projection.
    ex=(O[0]+L,O[1]);ey=(O[0],O[1]-L);negex=(O[0]-L,O[1])
    assert all(math.dist(O,p)==L for p in (ex,ey,negex))
    for p,col in [(ex,ORANGE),(ey,TEAL),(negex,BLUE)]:c.arr(O,p,col,12,29)
    c.circ(*O,14,WHITE,NAVY,3);c.circ(*O,5,NAVY)
    c.txt(O[0]+L-10,O[1]+48,'eₓ',45,ORANGE,True,'mm')
    c.txt(O[0]-30,O[1]-L-15,'eᵧ',45,TEAL,True,'rm')
    c.txt(O[0]-L-15,O[1]+43,'−eₓ',45,BLUE,True,'mm')
    # Counterclockwise arcs e_x -> e_y -> -e_x. Arrowheads tangent.
    for start,end,col in [(0,90,ORANGE),(90,180,TEAL)]:
        r=125
        pts=[(O[0]+r*math.cos(math.radians(a)),O[1]-r*math.sin(math.radians(a))) for a in range(start+12,end-10)]
        c.line(pts,col,5)
        a=math.radians(end-11);X,Y=pts[-1];ux,uy=-math.sin(a),-math.cos(a);h=20
        c.d.polygon([(X,Y),(X-h*ux-h*.45*uy,Y-h*uy+h*.45*ux),(X-h*ux+h*.45*uy,Y-h*uy-h*.45*ux)],fill=col)
    c.txt(626,408,'+90°',33,ORANGE,True,'mm');c.txt(324,408,'+90°',33,TEAL,True,'mm')
    c.txt(476,666,'⊙  e_z zeigt zum Betrachter',36,NAVY,True,'mm')
    c.txt(1233,195,'Abbildung der Basis',38,NAVY,True,'mm')
    for i,(s,col) in enumerate([('eₓ  →  eᵧ',ORANGE),('eᵧ  →  −eₓ',TEAL),('e_z  →  e_z',NAVY)]):
        c.txt(1233,255+i*55,s,41,col,True,'mm')
    c.txt(1000,470,'R_z(90°) =',37,NAVY,True)
    for i,row in enumerate([['0','−1','0'],['1','0','0'],['0','0','1']]):
        for j,v in enumerate(row):c.txt(1270+j*84,425+i*56,v,40,NAVY,True,'mm')
    c.line([(1236,397),(1218,397),(1218,564),(1236,564)],NAVY,5)
    c.line([(1474,397),(1492,397),(1492,564),(1474,564)],NAVY,5)
    c.txt(1233,645,'(2|1|3)  →  (−1|2|3)',38,NAVY,True,'mm')
    c.footer();c.txt(800,810,'Die Drehung erhält Längen; die z-Koordinate bleibt unverändert.',36,NAVY,True,'mm')
    return c

def oddpowers():
    c=Canvas('Ungerade Potenzen: linear oder gekrümmt?')
    for i,(n,title) in enumerate([(1,'Linear: f(x) = x'),(5,'Nichtlinear: g(x) = x⁵')]):
        ox=54+750*i;c.box(ox,151,ox+730,730)
        c.txt(ox+365,195,title,41,NAVY,True,'mm')
        X,Y=ox+365,440;sx=210;sy=74
        p=lambda x,y:(X+sx*x,Y-sy*y)
        for z in [-1,0,1]:
            c.line([p(z,-2.5),p(z,2.5)],GRID,3)
            c.txt(*p(z,-2.85),str(z).replace('-','−'),30,NAVY,False,'mm')
        for z in [-2,-1,0,1,2]:
            c.line([p(-1.4,z),p(1.4,z)],GRID,3)
            c.txt(*p(-1.46,z),str(z).replace('-','−'),30,NAVY,False,'rm')
        c.arr(p(-1.4,0),p(1.4,0),NAVY,4,18);c.arr(p(0,-2.5),p(0,2.5),NAVY,4,18)
        c.txt(*p(1.36,.21),'x',30,NAVY,True,'rm');c.txt(*p(.1,2.5),'y',30,NAVY,True)
        pts=[p(t,t**n) for j in range(1001) for t in [-1.4+2.8*j/1000] if abs(t**n)<=2.5]
        c.line(pts,TEAL,8)
        if n==5:c.circ(*p(0,0),10,ORANGE)
        c.txt(ox+365,688,'Kein Krümmungswechsel' if n==1 else 'Krümmungswechsel im Ursprung',33,NAVY,True,'mm')
    c.footer();c.txt(800,810,'Bei positiven ungeraden Exponenten n ≥ 3 entsteht ein Wendepunkt.',34,NAVY,True,'mm')
    return c

def normaldensity():
    c=Canvas('Standardnormalverteilung: Höhe der Dichte')
    c.box(54,151,1546,730)
    O=(800,635);sx=170;sy=1030
    p=lambda z,y:(O[0]+sx*z,O[1]-sy*y)
    f=lambda z:math.exp(-z*z/2)/math.sqrt(2*math.pi)
    for z in range(-3,4):
        c.line([p(z,0),p(z,.43)],GRID,3)
        c.txt(*p(z,-.033),str(z).replace('-','−'),31,NAVY,False,'mm')
    for y in [0,.1,.2,.3,.4]:
        c.line([p(-3.8,y),p(3.8,y)],GRID,3)
        c.txt(*p(-3.85,y),str(y).replace('.',','),31,NAVY,False,'rm')
    c.arr(p(-3.8,0),p(3.8,0),NAVY,4,24);c.arr(p(-3.8,0),p(-3.8,.43),NAVY,4,20)
    c.txt(*p(-3.8,.45),'Dichte φ(z)',36,NAVY,True)
    c.txt(*p(3.8,-.04),'z',33,NAVY,True,'rm')
    pts=[p(z,f(z)) for i in range(1201) for z in [-3.8+7.6*i/1200]]
    c.line(pts,TEAL,8)
    for z in [-1,0,1]:
        c.dashed(p(z,0),p(z,f(z)),MUTED,4,10);c.circ(*p(z,f(z)),10,ORANGE)
    for y in (f(0),f(1)):c.dashed(p(-3.8,y),p(0,y),MUTED,3,9)
    c.txt(*p(0,.438),'φ(0)',37,TEAL,True,'mm')
    c.txt(*p(-1.65,f(1)+.032),'φ(−1)',36,ORANGE,True,'mm')
    c.txt(*p(1.65,f(1)+.032),'φ(1)',36,ORANGE,True,'mm')
    c.txt(1380,242,'φ(z) = exp(−z²/2) / √(2π)',31,NAVY,True,'rm')
    c.footer();c.txt(800,810,'φ(±1) / φ(0) = exp(−½) ≈ 60,7 % der Gipfelhöhe',39,NAVY,True,'mm')
    return c

FUNCS={'7bd8f022':rotation,'30c013ac':oddpowers,'5dbf149c':normaldensity}
if __name__=='__main__':
    import sys
    if len(sys.argv)==2:rotation().im.save(sys.argv[1])
    else:FUNCS[sys.argv[1][:8]]().im.save(sys.argv[2])
