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

def poly(c,p,fill,edge=NAVY,w=5):
    c.d.polygon(p,fill=fill);c.line(p+[p[0]],edge,w)
def dot(c,p,label,dx=0,dy=-35):
    c.circ(*p,8,NAVY);c.txt(p[0]+dx,p[1]+dy,label,34,NAVY,True,'mm')
def foot(c,t):
    c.footer();c.txt(800,810,t,38,NAVY,True,'mm')
def root3():
    c=Canvas('Kubikwurzeln: Welche Zahl hoch drei?')
    c.box(54,151,1546,715)
    c.txt(800,210,'3³ = 27     <     50     <     64 = 4³',48,NAVY,True,'mm')
    y=480;x0=220;k=1160
    c.line([(x0-55,y),(x0+k+55,y)],NAVY,5)
    for i in range(11):
        x=x0+k*i/10;c.line([(x,y-15),(x,y+15)],NAVY,4)
        if i in (0,2,4,6,8,10):c.txt(x,y+53,str(round(3+i/10,1)).replace('.',','),34,NAVY,False,'mm')
    x=x0+k*(50**(1/3)-3)
    c.line([(x,350),(x,y)],TEAL,7);c.circ(x,y,12,TEAL)
    c.txt(x,315,'∛50 ≈ 3,68',55,TEAL,True,'mm')
    c.txt(800,640,'Die Markierung liegt zwischen 3,6 und 3,8.',39,MUTED,False,'mm')
    foot(c,'∛a ist die Zahl, deren dritte Potenz a ergibt.')
    return c
def bisector():
    c=Canvas('Die Mittelsenkrechte')
    c.box(54,151,1546,730)
    A=(300,537);B=(1120,537);M=(710,537);P=(710,300)
    c.line([A,B],NAVY,6)
    c.dashed(A,P,BLUE,5,16);c.dashed(B,P,BLUE,5,16)
    c.line([(710,170),(710,710)],TEAL,7)
    c.arr((710,200),(710,170),TEAL,7,24);c.arr((710,680),(710,710),TEAL,7,24)
    c.line([(710,502),(745,502),(745,537)],NAVY,4)
    for p,l,dx,dy in [(A,'A',0,48),(B,'B',0,48),(M,'M',0,49),(P,'P',36,0)]:dot(c,p,l,dx,dy)
    c.txt(750,194,'Gerade g',38,TEAL,True)
    c.txt(1420,317,'PA = PB',38,BLUE,True,'rm')
    for x in (505,915):c.line([(x-8,522),(x+8,552)],NAVY,5)
    c.txt(1420,614,'AM = MB',36,NAVY,True,'rm')
    foot(c,'Jeder Punkt auf g hat zu A und B denselben Abstand.')
    return c
def radians():
    c=Canvas('Bogenmaß und Zeit')
    c.box(54,151,630,730);c.box(650,151,1546,730)
    c.txt(82,194,'Einheitskreis',40,NAVY,True)
    x,y,r=342,430,161
    c.circ(x,y,r,WHITE,NAVY,4)
    c.line([(x-r-20,y),(x+r+20,y)],GRID,3)
    c.line([(x,y-r-20),(x,y+r+20)],GRID,3)
    a=1.0; p=(x+r*math.cos(a),y-r*math.sin(a))
    c.line([(x,y),(x+r,y)],NAVY,4);c.line([(x,y),p],TEAL,5)
    c.d.arc((x-r,y-r,x+r,y+r),start=-math.degrees(a),end=0,fill=TEAL,width=9)
    c.d.arc((x-50,y-50,x+50,y+50),start=-math.degrees(a),end=0,fill=TEAL,width=4)
    c.txt(x+65,y-45,'φ',39,TEAL,True);c.txt(x+80,y+32,'r = 1',34,NAVY)
    c.txt(340,664,'Bogenlänge = 1 bei φ = 1 rad',32,TEAL,True,'mm')
    c.txt(680,194,'Sinus einer Phase',40,NAVY,True)
    x0,x1,yy,h=770,1465,452,154
    c.arr((x0-35,yy),(x1+30,yy),NAVY,4,18);c.arr((x0,yy+h+18),(x0,yy-h-20),NAVY,4,18)
    pts=[(x0+(x1-x0)*i/500,yy-h*math.sin(2*math.pi*i/500)) for i in range(501)]
    c.line(pts,TEAL,7)
    for i,l in enumerate(['0','π/2','π','3π/2','2π']):
        xp=x0+(x1-x0)*i/4;c.line([(xp,yy-8),(xp,yy+8)],NAVY,3);c.txt(xp,yy+38,l,29,NAVY,False,'mm')
    c.txt(x0-25,yy-h,'1',30,NAVY,False,'rm');c.txt(x0-25,yy+h,'−1',30,NAVY,False,'rm')
    c.txt(1435,665,'Phase φ in rad',35,TEAL,True,'rm')
    foot(c,'Bei gleichförmiger Drehung und Nullphase: φ(t) = ω · t.')
    return c
def counterexample():
    c=Canvas('Der zweite Strahlensatz ist nicht umkehrbar')
    c.box(54,151,1000,730);c.box(1020,151,1546,730)
    # S=(0,0); A=(2,0), A′=(4,0); B=(1.5,sqrt(7)/2), B′=(3,sqrt(7)).
    # choose B length 1, B′ length 4 and A=(2,0), A′=(4,0): AB′=2AB? solve
    # Actual relation: SB′=4, BB′=3 => SB=1. Set SA=2, SA′=4.
    # With cos α=3/4, AB=sqrt(4+1-3)=sqrt(2); A′B′=sqrt(16+16-24)=sqrt(8).
    S=(150,635);scale=177;co=.75;si=math.sqrt(1-co*co)
    f=lambda u,v:(S[0]+scale*u,S[1]-scale*v)
    A=f(2,0);Ap=f(4,0);B=f(co,si);Bp=f(4*co,4*si)
    c.line([S,f(4.45,0)],NAVY,4);c.line([S,f(4.12*co,4.12*si)],NAVY,4)
    c.line([A,B],TEAL,7);c.line([Ap,Bp],ORANGE,7)
    c.d.arc((S[0]-88,S[1]-88,S[0]+88,S[1]+88),start=-math.degrees(math.acos(co)),end=0,fill=BLUE,width=4)
    c.txt(240,598,'41,4°',30,BLUE,True)
    for p,l,dx,dy in [(S,'S',-23,35),(A,'A',0,34),(Ap,'A′',0,34),(B,'B',-32,-13),(Bp,'B′',-34,-17)]:dot(c,p,l,dx,dy)
    c.txt(1120,214,'SA = 2',38,NAVY,True);c.txt(1120,274,'SA′ = 4',38,NAVY,True)
    c.txt(1120,343,'SB = 1',38,NAVY,True);c.txt(1120,403,'SB′ = 4',38,NAVY,True)
    c.txt(1120,489,'AB = √2',40,TEAL,True);c.txt(1120,549,'A′B′ = √8',40,ORANGE,True)
    c.txt(1120,650,'BB′ = 3',34,NAVY)
    foot(c,'A′B′ / AB = SA′ / SA = 2 — aber AB ∦ A′B′.')
    return c
def heron():
    c=Canvas('Heron-Verfahren: Rechteck wird Quadrat')
    c.box(54,151,1546,730)
    xs=[2,1.5,17/12]
    for i,x in enumerate(xs):
        u=300+500*i;k=167;v=540
        w=x*k;h=2/x*k
        c.d.rectangle((u-w/2,v-h,u+w/2,v),fill=[GOLD,SKY,PALE][i],outline=NAVY,width=5)
        c.txt(u,v-h/2,'A = 2',42,NAVY,True,'mm')
        c.txt(u,575,['2','3/2','17/12'][i],37,TEAL,True,'mm')
        c.txt(u+w/2+14,v-h/2,['1','4/3','24/17'][i],29,NAVY,True)
        c.txt(u,195,['Start x₀','Schritt x₁','Schritt x₂'][i],38,NAVY,True,'mm')
        c.txt(u,670,['2','1,5','≈ 1,4167'][i],44,TEAL,True,'mm')
    c.footer();c.txt(800,785,'xₙ₊₁ = (xₙ + 2/xₙ) / 2',43,NAVY,True,'mm')
    c.txt(800,832,'Die Fläche bleibt 2; die Seiten nähern sich √2.',35,NAVY,False,'mm')
    return c
def volume():
    c=Canvas('Ein Kubikmeter enthält 1000 Kubikdezimeter')
    c.box(54,151,950,730);c.box(970,151,1546,730)
    # Exact affine projection: all three independent axes contain 10 equal parts.
    f=lambda i,j,k:(205+38*i+22*j,648-38*k-12*j)
    surfaces=[(f(0,0,0),f(10,0,0),f(10,0,10),f(0,0,10)),(f(10,0,0),f(10,10,0),f(10,10,10),f(10,0,10)),(f(0,0,10),f(10,0,10),f(10,10,10),f(0,10,10))]
    for p,fill in zip(surfaces,[SKY,GOLD,PALE]):poly(c,list(p),fill)
    for i in range(1,10):
        for a,b in [(f(i,0,0),f(i,0,10)),(f(0,0,i),f(10,0,i)),(f(10,i,0),f(10,i,10)),(f(10,0,i),f(10,10,i)),(f(i,0,10),f(i,10,10)),(f(0,i,10),f(10,i,10))]:c.line([a,b],MUTED,2)
    c.txt(390,687,'10 dm = 1 m',34,NAVY,True,'mm')
    c.txt(188,430,'10 dm',31,NAVY,True,'rm')
    c.txt(802,597,'10 dm',31,NAVY,True)
    c.txt(1258,211,'Ein kleiner Würfel:',39,NAVY,True,'mm')
    g=lambda i,j,k:(1128+155*i+78*j,513-155*k-49*j)
    for q,col in [([(0,0,0),(1,0,0),(1,0,1),(0,0,1)],SKY), ([(1,0,0),(1,1,0),(1,1,1),(1,0,1)],GOLD), ([(0,0,1),(1,0,1),(1,1,1),(0,1,1)],PALE)]:poly(c,[g(*v) for v in q],col)
    c.txt(1212,552,'1 dm',35,NAVY,True,'mm')
    c.txt(1100,436,'1 dm',30,NAVY,True,'rm')
    c.txt(1407,514,'1 dm',30,NAVY,True)
    c.txt(1258,665,'1 dm³',52,TEAL,True,'mm')
    foot(c,'1 m³ = 10 · 10 · 10 dm³ = 1000 dm³')
    return c
def pyramid():
    c=Canvas('Pyramide und Kegel: die Netze')
    c.box(54,151,800,730);c.box(820,151,1546,730)
    c.txt(427,195,'Quadratische Pyramide',39,NAVY,True,'mm')
    x,y,d,h=427,458,150,128
    p=[(x-d/2,y-d/2),(x+d/2,y-d/2),(x+d/2,y+d/2),(x-d/2,y+d/2)]
    for i,t in enumerate([(x,y-d/2-h),(x+d/2+h,y),(x,y+d/2+h),(x-d/2-h,y)]):
        poly(c,[p[i],p[(i+1)%4],t],SKY)
    poly(c,p,GOLD)
    for i in range(4):c.dashed(p[i],p[(i+1)%4],TEAL,5,10)
    c.txt(x,y,'Quadrat',29,NAVY,True,'mm')
    c.txt(427,703,'Vier kongruente Dreiecke',32,NAVY,True,'mm')
    c.txt(1183,195,'Kegel',41,NAVY,True,'mm')
    # r=100, slant l=200, angle exactly π so arc length 200π equals circumference 2πr
    o=(1183,251);l=190;r=95
    c.d.pieslice((o[0]-l,o[1]-l,o[0]+l,o[1]+l),0,180,fill=SKY,outline=NAVY,width=5)
    c.circ(o[0],o[1]+l+r,r,GOLD,NAVY,5)
    c.line([(o[0]-l,o[1]),o],TEAL,7);c.line([o,(o[0]+l,o[1])],TEAL,7)
    c.txt(o[0],o[1]+85,'Mantel',38,NAVY,True,'mm');c.txt(o[0],o[1]+l+r,'Grundkreis',29,NAVY,True,'mm')
    c.txt(o[0]-110,o[1]-23,'l',34,TEAL,True,'mm');c.txt(o[0]+110,o[1]-23,'l',34,TEAL,True,'mm')
    c.txt(1183,692,'Bogen = Kreisumfang',32,NAVY,True,'mm')
    foot(c,'Beim Kegel schließen die beiden Radien zur selben Mantellinie.')
    return c
def trapezoid():
    c=Canvas('Trapez: ergänzen zum Parallelogramm')
    c.box(54,151,800,730);c.box(820,151,1546,730)
    c.txt(427,195,'Ein Trapez',42,NAVY,True,'mm')
    A=(150,578);B=(690,578);C=(540,320);D=(300,320)
    poly(c,[A,B,C,D],SKY)
    c.dashed((300,320),(300,578),TEAL,4,11)
    c.txt(420,615,'a',42,NAVY,True,'mm');c.txt(420,280,'c',42,NAVY,True,'mm');c.txt(328,449,'h',42,TEAL,True)
    c.txt(1183,195,'Zwei gleiche Trapeze',42,NAVY,True,'mm')
    # scaled exact correspondence: top left D, upper join C; lower left A, lower join B.
    # Rotate first trapezoid 180° about midpoint of BC, adjoining on shared BC.
    A=(900,578);B=(1278,578);C=(1173,397);D=(1005,397)
    E=(1446,578);F=(1551,397)
    # shift two trapezia for card right boundary
    def shift(p):return (p[0]-30,p[1])
    A,B,C,D,E,F=map(shift,(A,B,C,D,E,F))
    poly(c,[A,B,C,D],SKY);poly(c,[B,E,F,C],GOLD)
    c.line([B,C],TEAL,6)
    c.txt((A[0]+B[0])/2,615,'a',34,NAVY,True,'mm');c.txt((B[0]+E[0])/2,615,'c',34,NAVY,True,'mm')
    c.txt((D[0]+C[0])/2,360,'c',34,NAVY,True,'mm');c.txt((C[0]+F[0])/2,360,'a',34,NAVY,True,'mm')
    c.txt(1183,677,'Grundseite a + c, Höhe h',32,NAVY,True,'mm')
    foot(c,'Fläche eines Trapezes: A = (a + c) · h / 2')
    return c
def faces():
    c=Canvas('Würfel: parallele Flächen und Flächenwinkel')
    c.box(54,151,800,730);c.box(820,151,1546,730)
    c.txt(427,195,'Gegenüberliegende Flächen',38,NAVY,True,'mm')
    f=lambda i,j,k:(205+285*i+135*j,604-285*k-80*j)
    # show bottom and top (parallel) as colored faces; sides wireframe
    for k,col in [(0,GOLD),(1,SKY)]:
        p=[f(i,j,k) for i,j in [(0,0),(1,0),(1,1),(0,1)]]
        poly(c,p,col)
    for i in (0,1):
        for j in (0,1):c.line([f(i,j,0),f(i,j,1)],MUTED,4)
    c.txt(415,282,'oben',34,BLUE,True,'mm');c.txt(415,634,'unten',34,ORANGE,True,'mm')
    c.txt(427,690,'Gegenflächen sind parallel',30,NAVY,True,'mm')
    c.txt(1183,195,'Schnitt senkrecht zur Kante',38,NAVY,True,'mm')
    # cross section of cube normal to common edge, two adjacent faces become segments
    x,y,s=1038,570,285
    c.d.rectangle((x,y-s,x+s,y),fill=WHITE,outline=MUTED,width=4)
    c.line([(x,y),(x+s,y)],ORANGE,10);c.line([(x,y),(x,y-s)],TEAL,10)
    c.line([(x,y-54),(x+54,y-54),(x+54,y)],NAVY,5)
    c.circ(x,y,8,NAVY)
    c.txt(x+88,y-91,'90°',43,NAVY,True)
    c.txt(x-30,y-s/2,'Fläche',30,TEAL,True,'rm')
    c.txt(x+s/2,y+42,'Fläche',30,ORANGE,True,'mm')
    c.txt(1183,690,'Kante trifft Schnittebene im Punkt',29,NAVY,True,'mm')
    foot(c,'Benachbarte Würfelflächen stehen senkrecht aufeinander.')
    return c
FUNCS={'47d8d47c':root3,'34200b88':bisector,'cdf49335':radians,'a4246bef':counterexample,'c9eb293a':heron,'57fbbf31':volume,'74d29d0c':pyramid,'491e0858':trapezoid,'636b3e2d':faces}
if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser();p.add_argument('goal');p.add_argument('output');a=p.parse_args()
    FUNCS[a.goal[:8]]().im.save(a.output)
