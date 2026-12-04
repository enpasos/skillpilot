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

from math import comb, exp, sqrt, pi
def foot(c,t,size=38):c.footer();c.txt(800,810,t,size,NAVY,True,'mm')
def fmt(v):return str(v).replace('.',',').replace('-','−')
class Plot:
    def __init__(self,c,rect,xr,yr):
        self.c=c;self.rect=rect;self.xr=xr;self.yr=yr
    def p(self,x,y):
        l,t,r,b=self.rect;a,z=self.xr;d,e=self.yr;return (l+(x-a)*(r-l)/(z-a),b-(y-d)*(b-t)/(e-d))
    def axes(self,xt,yt,xlab='x',ylab='y',size=30):
        c=self.c;l,t,r,b=self.rect;a,z=self.xr;d,e=self.yr
        for x in xt:
            X,Y=self.p(x,d);c.line([(X,t),(X,b)],GRID,2);c.txt(X,b+28,fmt(x),size,NAVY,False,'mm')
        for y in yt:
            X,Y=self.p(a,y);c.line([(l,Y),(r,Y)],GRID,2);c.txt(l-12,Y,fmt(y),size,NAVY,False,'rm')
        c.line([self.p(a,max(d,min(0,e))),self.p(z,max(d,min(0,e)))],NAVY,4)
        c.line([self.p(max(a,min(0,z)),d),self.p(max(a,min(0,z)),e)],NAVY,4)
        c.txt(r,b+62,xlab,size,NAVY,True,'rm');c.txt(l,t-25,ylab,size,NAVY,True)
    def curve(self,f,col,lo=None,hi=None,w=7):
        a,b=self.xr;lo=a if lo is None else lo;hi=b if hi is None else hi
        last=None
        for i in range(801):
            x=lo+(hi-lo)*i/800
            try:y=f(x)
            except (ValueError,ZeroDivisionError,OverflowError):last=None;continue
            if self.yr[0]<=y<=self.yr[1]:
                p=self.p(x,y)
                if last:self.c.line([last,p],col,w)
                last=p
            else:last=None
    def point(self,x,y,col=RED):
        self.c.circ(*self.p(x,y),9,col)
    def guide(self,x,y,col=MUTED):
        self.c.dashed(self.p(x,self.yr[0]),self.p(x,y),col,3,8)
    def label(self,x,y,s,col=NAVY,size=34,dx=0,dy=0,anchor='lm'):
        a,b=self.p(x,y);self.c.txt(a+dx,b+dy,s,size,col,True,anchor)
def rational():
    c=Canvas('Achsenschnittpunkte einer gebrochen-rationalen Funktion')
    # title slightly smaller because long
    c.im.paste(PAPER,(0,0,1600,121));c.txt(62,68,'Achsenschnittpunkte gebrochen-rationaler Funktionen',47,NAVY,True);c.line([(63,121),(1537,121)],TEAL,4)
    c.box(54,151,630,730);c.box(650,151,1546,730)
    c.txt(85,195,'f(x) = (x + 1) / (x − 2)',39,NAVY,True)
    c.txt(85,300,'y-Achse: x = 0',39,TEAL,True)
    c.txt(85,355,'f(0) = −1/2 = −0,5',35,NAVY)
    c.txt(85,450,'x-Achse: f(x) = 0',39,ORANGE,True)
    c.txt(85,505,'x + 1 = 0  ⇒  x = −1',34,NAVY)
    c.txt(85,650,'x = 2 ist nicht erlaubt.',33,MUTED,True)
    p=Plot(c,(770,220,1480,650),(-4,6),(-3,3));p.axes([-4,-2,-1,0,2,4,6],[-3,-2,-1,0,1,2,3],size=26)
    f=lambda x:(x+1)/(x-2)
    p.curve(f,BLUE,-4,1.999);p.curve(f,BLUE,2.001,6)
    c.dashed(p.p(2,-3),p.p(2,3),MUTED,3,10);c.dashed(p.p(-4,1),p.p(6,1),MUTED,3,10)
    p.point(-1,0,ORANGE);p.point(0,-.5,TEAL)
    p.label(-1,0,'(−1 | 0)',ORANGE,32,-12,-48,'rm')
    p.label(0,-.5,'(0 | −0,5)',TEAL,32,40,18)
    foot(c,'Am Schnitt mit der y-Achse gilt x = 0, an der x-Achse gilt y = 0.',34)
    return c
def taylor():
    c=Canvas('Taylorpolynome: eˣ um x = 0 annähern')
    c.box(54,151,960,730);c.box(980,151,1546,730)
    p=Plot(c,(145,220,900,648),(-2,1.5),(-.5,5));p.axes([-2,-1,0,1],[-.5,0,1,2,3,4,5],size=26)
    ts=[lambda x:1,lambda x:1+x,lambda x:1+x+x*x/2,lambda x:1+x+x*x/2+x*x*x/6]
    for f,col in zip(ts,[MUTED,ORANGE,BLUE,PURPLE]):p.curve(f,col,w=5)
    p.curve(exp,TEAL,w=7)
    p.point(0,1,NAVY);p.label(0,1,'(0 | 1)',NAVY,29,12,28)
    for i,(s,col) in enumerate([('eˣ',TEAL),('T₀ = 1',MUTED),('T₁ = 1 + x',ORANGE),('T₂ = T₁ + x²/2',BLUE),('T₃ = T₂ + x³/6',PURPLE)]):c.txt(1010,213+i*67,s,36,col,True)
    c.txt(1010,563,'Nahe 0: gute Näherung',32,TEAL,True);c.txt(1010,618,'Bei x = 1:',33,NAVY,True);c.txt(1010,667,'T₃ ≈ 2,667; e ≈ 2,718',34,NAVY)
    foot(c,'T₃ ist überall steigend: T₃′(x) = ((x + 1)² + 1) / 2 > 0.',34)
    return c
def ramp():
    c=Canvas('Eine Rampe mit Wendestelle modellieren')
    c.box(54,151,1030,730);c.box(1050,151,1546,730)
    p=Plot(c,(160,225,965,650),(0.5,5.5),(0,4));None
    f=lambda x:.1*(x-3)**3+2
    pts=[p.p(1+i/200,f(1+i/200)) for i in range(801)]
    c.d.polygon([p.p(1,0)]+pts+[p.p(5,0)],fill=GOLD);p.axes([1,2,3,4,5],[0,1,2,3,4],xlab='Strecke x in m',ylab='Höhe r(x) in m',size=28)
    p.curve(f,TEAL,1,5,10)
    for x,y,s,dx,dy in [(1,1.2,'(1 | 1,2)',15,-66),(3,2,'W (3 | 2)',0,-35),(5,2.8,'(5 | 2,8)',-15,-37)]:
        p.point(x,y);p.label(x,y,s,NAVY,31,dx,dy,'mm')
    c.txt(1080,213,'r(x) = 0,1(x−3)³ + 2',33,NAVY,True)
    c.txt(1080,320,'r″(x) = 0,6(x−3)',33,NAVY,True)
    c.txt(1080,408,'links von 3: r″ < 0',32,ORANGE,True)
    c.txt(1080,479,'rechts von 3: r″ > 0',32,TEAL,True)
    c.txt(1080,610,'Krümmungswechsel',33,NAVY,True)
    c.txt(1080,664,'bei x = 3 m',32,NAVY)
    foot(c,'Die gezeichnete Rampenkante ist der Graph des Modells.',35)
    return c
def scaling():
    c=Canvas('Graphen strecken und stauchen')
    for i in range(3):c.box(54+i*498,151,540+i*498,730)
    data=[('y-Streckung','2f(x)',lambda x:2*x*x,(1,1),(1,2),'y-Wert verdoppelt'),('y-Stauchung','½f(x)',lambda x:.5*x*x,(2,4),(2,2),'y-Wert halbiert'),('x-Stauchung','f(2x)',lambda x:4*x*x,(2,4),(1,4),'x-Wert halbiert')]
    for i,(ttl,term,f,a,b,cap) in enumerate(data):
        offset=498*i
        c.txt(297+offset,195,ttl,38,NAVY,True,'mm')
        c.txt(297+offset,245,term,36,ORANGE,True,'mm')
        p=Plot(c,(130+offset,295,504+offset,595),(-2.2,2.2),(0,5));p.axes([-2,0,2],[0,1,2,3,4,5],xlab='',size=25)
        p.curve(lambda x:x*x,BLUE,w=5);p.curve(f,ORANGE,w=6)
        p.point(*a,BLUE);p.point(*b,ORANGE);c.line([p.p(*a),p.p(*b)],TEAL,3)
        # value pairs deliberately listed below with their corresponding colors
        c.txt(297+offset,688,cap,30,NAVY,True,'mm')
        c.txt(297+offset,644, '('+fmt(a[0])+' | '+fmt(a[1])+') → ('+fmt(b[0])+' | '+fmt(b[1])+')',29,NAVY,True,'mm')
    foot(c,'Blau: f(x) = x².   Orange: veränderter Graph.   Gleiche Skalen.',34)
    return c
def binomtail(n,k,p):
    return sum(comb(n,j)*p**j*(1-p)**(n-j) for j in range(k,n+1))
def powercurve():
    c=Canvas('Gütefunktionen: passende Stichprobe wählen')
    c.box(54,151,995,730);c.box(1015,151,1546,730)
    p=Plot(c,(160,225,920,650),(0,1),(0,1.05));p.axes([0,.2,.4,.6,.8,1],[0,.25,.5,.75,1],xlab='Anteil p',ylab='G(p): Verwerfungswahrscheinlichkeit',size=26)
    A=(40,13);B=(80,23)
    for n,k,col in [(*A,BLUE),(*B,RED)]:
        p.curve(lambda q:binomtail(n,k,q),col,w=6)
        for q in [.2,.4]:c.circ(*p.p(q,binomtail(n,k,q)),4 if (n==80 and q==.4) else 7,col)
    for q in [.2,.4]:c.dashed(p.p(q,0),p.p(q,1),MUTED,3,9)
    c.txt(1045,210,'A: n = 40, X ≥ 13',35,BLUE,True)
    c.txt(1045,270,'B: n = 80, X ≥ 23',35,RED,True)
    for i,q in enumerate([.2,.4]):
        y=365+i*117;c.txt(1045,y,'p = '+fmt(q),36,NAVY,True)
        for n,k,col,x in [(*A,BLUE,1045),(*B,RED,1305)]:
            c.txt(x,y+49,fmt(round(binomtail(n,k,q),3)),34,col,True)
    c.txt(1045,655,'Ziel: ≤ 0,05 / ≥ 0,90',34,NAVY,True)
    foot(c,'Nur B erfüllt beide Anforderungen bei p = 0,2 und p = 0,4.',35)
    return c
def powers():
    c=Canvas('Potenzfunktionen: gerade, ungerade und linear')
    data=[('n = 2',lambda x:x*x,'gerade: achsensymmetrisch'),('n = 3',lambda x:x**3,'ungerade ≥ 3: Wendepunkt'),('n = 1',lambda x:x,'linear: kein Wendepunkt'),('n = −2',lambda x:x**-2,'gerade: zwei positive Äste'),('n = −3',lambda x:x**-3,'ungerade: punktsymmetrisch'),('n = 0',lambda x:1,'hier x ≠ 0')]
    for i,(ttl,f,cap) in enumerate(data):
        row,col=divmod(i,3);x=54+col*498;y=151+row*290
        c.box(x,y,x+480,y+278);c.txt(x+240,y+32,ttl,35,NAVY,True,'mm')
        p=Plot(c,(x+105,y+52,x+420,y+216),(-2,2),(-2,2))
        # compact axes with 1 marked
        c.line([p.p(-2,0),p.p(2,0)],NAVY,3);c.line([p.p(0,-2),p.p(0,2)],NAVY,3)
        for z in [-1,1]:
            a,b=p.p(z,0);c.line([(a,b-5),(a,b+5)],NAVY,3)
            a,b=p.p(0,z);c.line([(a-5,b),(a+5,b)],NAVY,3)
        c.txt(x+420,y+138,'x',23,NAVY);c.txt(x+270,y+54,'y',23,NAVY)
        if i in (3,4,5):
            p.curve(f,TEAL,-2,-.001,6);p.curve(f,TEAL,.001,2,6)
            if i==5:c.circ(*p.p(0,1),7,WHITE,TEAL,3)
        else:p.curve(f,TEAL,w=6)
        c.txt(x+240,y+251,cap,26,NAVY,True,'mm')
    foot(c,'Positive ungerade Potenzen ab n = 3 wechseln am Ursprung die Krümmung.',32)
    return c
def hypothesis():
    c=Canvas('Null- und Alternativhypothese')
    c.box(54,151,1045,730);c.box(1065,151,1546,730)
    n=20;p0=.1;k0=5
    p=Plot(c,(170,225,1000,650),(-.5,20.5),(0,.31))
    p.axes(list(range(0,21,2)),[0,.1,.2,.3],xlab='Defektzahl X',ylab='P(X = k) bei p = 0,10',size=27)
    for k in range(21):
        prob=comb(n,k)*p0**k*(1-p0)**(n-k)
        l,t=p.p(k-.39,prob);r,b=p.p(k+.39,0);
        if b-t>=.5:c.d.rectangle((l,t,r,b),fill=RED if k>=k0 else BLUE)
    c.line([p.p(4.5,0),p.p(20.5,0)],RED,5)
    c.txt(1095,219,'Rechtsseitiger Test',35,NAVY,True)
    c.txt(1095,299,'H₀: p ≤ 0,10',38,BLUE,True)
    c.txt(1095,359,'H₁: p > 0,10',38,RED,True)
    c.txt(1095,454,'20 geprüfte Teile',35,NAVY)
    c.txt(1095,540,'Verwerfen bei X ≥ 5',33,RED,True)
    c.txt(1095,609,'P(X ≥ 5) ≈ '+fmt(round(binomtail(n,k0,p0),3)),32,NAVY,True)
    foot(c,'p ist der Defektanteil.  Andere Fragestellung ⇒ andere Testseite.',35)
    return c
def normal():
    c=Canvas('Normalverteilung: Messwerte modellieren')
    c.box(54,151,1546,730)
    p=Plot(c,(175,220,1460,640),(146,194),(0,.075))
    mu,sig=170,6;f=lambda x:exp(-.5*((x-mu)/sig)**2)/(sig*sqrt(2*pi))
    pts=[p.p(164+i*12/600,f(164+i*12/600)) for i in range(601)]
    c.d.polygon([p.p(164,0)]+pts+[p.p(176,0)],fill=PALE)
    p.axes([152,158,164,170,176,182,188],[0,.02,.04,.06],xlab='Körpergröße in cm',ylab='Dichte (1/cm)',size=29)
    p.curve(f,TEAL,w=8)
    for x in [164,170,176]:
        c.dashed(p.p(x,0),p.p(x,f(x)),MUTED,3,10);p.point(x,f(x),ORANGE)
    c.txt(*p.p(170,.034),'≈ 68,3 %',48,TEAL,True,'mm')
    p.label(170,f(170),'μ = 170',NAVY,34,0,-27,'mm')
    p.label(164,f(164),'μ − σ',ORANGE,34,-25,-22,'rm')
    p.label(176,f(176),'μ + σ',ORANGE,34,25,-22)
    c.txt(1365,258,'σ = 6 cm',39,NAVY,True,'rm')
    foot(c,'Bei μ ± σ beträgt die Dichte e⁻¹⁄² ≈ 60,7 % der Gipfelhöhe.',34)
    return c
FUNCS={'0c8b59cb':rational,'1b664036':taylor,'b88cbf71':ramp,'772b11c9':scaling,'ae3483e3':powercurve,'30c013ac':powers,'f14e1643':hypothesis,'5dbf149c':normal}
if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser();p.add_argument('goal');p.add_argument('output');a=p.parse_args();FUNCS[a.goal[:8]]().im.save(a.output)
