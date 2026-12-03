"""Six school-physics diagrams with calibrated vectors. All coordinates in output pixels."""
from pathlib import Path
import math
import argparse
from PIL import Image, ImageDraw, ImageFont

BG='#fbf6e8'
INK='#1f3a43'
DEEP='#12676a'
OCEAN='#2b7493'
RED='#a53a38'
GOLD='#efb34f'
RUST='#965920'
WHITE='#fffdf8'
WASH='#dceee8'
BROWN='#6d4e36'
LIGHT='#a9bbb0'
FONT=Path('/usr/share/fonts/truetype/dejavu')

class Page:
    def __init__(self,title):
        self.image=Image.new('RGB',(1600,900),BG)
        self.d=ImageDraw.Draw(self.image)
        self.text((75,83),title,63,bold=True)
        self.line([(75,148),(1525,148)],DEEP,4)

    def text(self,pos,s,size=38,color=INK,bold=False,anchor='lm'):
        f=ImageFont.truetype(str(FONT/('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')),size)
        self.d.text(pos,s,font=f,anchor=anchor,fill=color)
    def line(self,pts,col=INK,width=5):
        self.d.line(pts,fill=col,width=width,joint='curve')
    def box(self,coords,fill,edge=INK,r=10,w=5):
        self.d.rounded_rectangle(coords,radius=r,fill=fill,outline=edge,width=w)
    def dot(self,p,r=8,fill=INK):
        x,y=p
        self.d.ellipse((x-r,y-r,x+r,y+r),fill=fill)
    def vector(self,a,b,color):
        x,y=a; X,Y=b; dx=X-x; dy=Y-y; mag=math.hypot(dx,dy); ux,uy=dx/mag,dy/mag
        h=min(28,mag*.29); w=h*.49
        self.line([(x,y),(X-.8*h*ux,Y-.8*h*uy)],color,10)
        self.d.polygon([(X,Y),(X-h*ux+w*uy,Y-h*uy-w*ux),(X-h*ux-w*uy,Y-h*uy+w*ux)],fill=color)
    def bar(self,a,b,color,w=6,tick=12):
        x,y=a;X,Y=b; length=math.hypot(X-x,Y-y); nx=-(Y-y)/length*tick; ny=(X-x)/length*tick
        self.line([a,b],color,w)
        for u,v in [a,b]:self.line([(u-nx,v-ny),(u+nx,v+ny)],color,w)
    def card(self,box):
        self.box(box,WHITE,'#d7dfd2',20,3)
    def footer(self,s):
        self.box((52,754,1548,864),WASH,None,18,0);self.text((800,808),s,40,DEEP,True,'mm')
    def crate(self,x,y,w,h):
        self.box((x,y,x+w,y+h),GOLD,BROWN,8)
        self.line([(x+12,y+h-10),(x+w-12,y+10)],BROWN,4)
        self.line([(x+14,y+11),(x+w-12,y+11)],'#ffe1a0',5)
        for xx in (x+10,x+w-10):
            for yy in (y+12,y+h-12):self.dot((xx,yy),2,BROWN)

def pressure():
    p=Page('Weniger Fläche, mehr Druck')
    # Identical 3×1×1 blocks, orthographic front view; depth is explicitly stated.
    for x,width,height,area,pressure in [(415,252,84,'3 cm²','2 N/cm²'),(1185,84,252,'1 cm²','6 N/cm²')]:
        p.card((x-347,186,x+347,650))
        p.text((x,229),'Kontaktfläche '+area,40,INK,True,'mm')
        floor=548;left=x-width/2
        p.box((x-267,floor,x+267,floor+31),WASH,DEEP,3,3)
        p.crate(left,floor-height,width,height)
        at=(x,floor-height); end=(x,at[1]+66)
        p.vector(at,end,RED);p.dot(at,7,INK)
        p.text((x+55,at[1]+32),'6 N',35,RED,True)
        p.text((x,612),'Druck: '+pressure,38,DEEP,True,'mm')
    p.bar((90,703),(156,703),RED)
    p.text((180,703),'Kraftmaßstab: 6 N',38,RED,True)
    p.text((1518,703),'Beide Quader sind 1 cm tief.',38,INK,False,'rm')
    p.footer('Gleiche senkrechte Kraft auf verschieden große Flächen.')
    return p

def work():
    p=Page('Heben oder die Rampe nehmen?')
    p.text((78,200),'Ideales Beispiel ohne Reibung',38)
    p.text((935,200),'Kraftmaßstab: 5 N',36,RED,True)
    p.bar((1350,200),(1430,200),RED)
    # A 420-pixel ramp at exactly 30°, and an equal height of 210 pixels.
    y0=615; y1=405; a=(850,y0); b=(850+420*math.cos(math.pi/6),y1)
    p.line([(80,y0),(665,y0)],BROWN,7)
    p.crate(310,y0-82,88,82)
    at=(354,y0-82);p.vector(at,(354,at[1]-160),RED);p.dot(at)
    p.text((394,455),'10 N',42,RED,True)
    p.bar((200,y0),(200,y1),INK); p.text((160,510),'1 m',38,INK,True,'rm')
    p.line([(265,y1),(325,y1)],LIGHT,3)
    p.text((330,682),'Direkt heben',41,INK,True,'mm')
    p.d.polygon([a,b,(b[0]+185,y1),(b[0]+185,y0)],fill='#d8e8d2',outline=BROWN,width=5)
    u=(math.cos(math.pi/6),-.5); n=(-.5,-math.cos(math.pi/6))
    def point(dx,dy):return (a[0]+dx*u[0]+dy*n[0],a[1]+dx*u[1]+dy*n[1])
    corners=[point(dx,dy) for dx,dy in [(0,0),(88,0),(88,82),(0,82)]]
    p.d.polygon(corners,fill=GOLD,outline=BROWN,width=5)
    p.line([point(8,10),point(79,72)],BROWN,4)
    at=point(88,41);p.vector(at,(at[0]+80*u[0],at[1]+80*u[1]),RED);p.dot(at,6)
    p.text((at[0]+93,at[1]-45),'5 N',41,RED,True)
    # Bracket follows the entire surface, on the other side of the ramp line.
    p.bar(point(0,-45),point(420,-45),INK)
    p.text((1110,575),'2 m',40,INK,True)
    p.text((1100,682),'Flache Rampe · 30°',41,INK,True,'mm')
    p.footer('10 N · 1 m = 5 N · 2 m = 10 J')
    return p

def friction():
    p=Page('Reibung am gleitenden Klotz')
    p.text((800,227),'Der Klotz gleitet nach rechts.',48,INK,True,'mm')
    floor=574
    p.box((75,floor,1525,floor+60),'#e6d5aa',BROWN,5,4)
    for x in range(90,1490,52):p.line([(x,floor+27),(x+18,floor+11)],'#ba9d75',3)
    p.crate(618,360,337,floor-360)
    a=(692,floor);b=(955,455)
    p.vector(a,(a[0]-225,a[1]),RED);p.dot(a)
    p.vector(b,(b[0]+225,b[1]),OCEAN);p.dot(b)
    p.text((520,517),'Reibung · 3 N',42,RED,True,'mm')
    p.text((1110,400),'Zug · 3 N',42,OCEAN,True,'mm')
    p.bar((200,703),(425,703),INK)
    p.text((466,703),'Gemeinsamer Kraftmaßstab: 3 N',39)
    p.footer('Beide horizontalen Kräfte wirken auf den Klotz.')
    return p

def inertia():
    p=Page('Trägheit · gleichförmig weiter')
    # Snapshots share a position axis, velocity gets a separate unit legend.
    for x,y,t in [(395,385,'0 s'),(795,649,'1 s')]:
        p.text((97,y-90),t,51,INK,True)
        p.line([(85,y+4),(1510,y+4)],BROWN,6)
        for off in (-64,64):
            p.dot((x+off,y-12),18,INK);p.dot((x+off,y-12),8,'#93b7b2')
        p.box((x-100,y-83,x+100,y-25),GOLD,BROWN,12,5)
        a=(x,y-55);p.vector(a,(x+190,y-55),DEEP);p.dot(a,7,INK)
        p.text((x+217,y-55),'2 m/s',44,DEEP,True)
    p.text((81,207),'Geschwindigkeitsmaßstab: 2 m/s',39,DEEP,True)
    p.bar((845,207),(1035,207),DEEP)
    p.footer('Resultierende Kraft: 0 N. Die Geschwindigkeit bleibt gleich.')
    return p

def torque():
    p=Page('Eine Kraft oberhalb des Schwerpunkts')
    p.text((75,212),'Blick von oben auf ein Buch',43)
    p.box((520,329,1000,646),'#8fc2ca','#29525e',20,7)
    p.box((542,349,980,624),'#abd7d9','#3a6772',12,3)
    p.line([(565,354),(565,620)],'#679aa1',5)
    for x in range(250,986,29):p.line([(x,371),(min(986,x+15),371)],'#365a65',4)
    p.text((246,315),'Wirkungslinie',38)
    p.vector((1000,371),(1190,371),RED);p.dot((1000,371),8)
    p.text((1000,322),'A',39,INK,True,'mm')
    p.text((1111,324),'2 N',41,RED,True,'mm')
    p.dot((760,487),9);p.text((780,512),'Schwerpunkt',33)
    # A clockwise rotation symbol with arrowhead aligned with the arc at its end.
    cx,cy,r=1320,553,58
    pts=[(cx+r*math.cos(math.radians(t)),cy+r*math.sin(math.radians(t))) for t in range(196,405,3)]
    p.line(pts,RUST,8)
    x,y=pts[-1]; h=19;theta=math.radians(403+90);ux,uy=math.cos(theta),math.sin(theta)
    p.d.polygon([(x,y),(x-h*ux-10*uy,y-h*uy+10*ux),(x-h*ux+10*uy,y-h*uy-10*ux)],fill=RUST)
    p.text((1320,652),'Drehsinn',34,RUST,True,'mm')
    p.bar((128,705),(318,705),RED);p.text((352,705),'Kraftmaßstab: 2 N',38,RED,True)
    p.footer('Die Wirkungslinie verläuft am Schwerpunkt vorbei.')
    return p

def weight():
    p=Page('Masse bleibt · Gewichtskraft hängt vom Ort ab')
    p.card((80,190,755,698)); p.card((800,190,1518,698))
    for cx,g,name,arrow,label in [(420,9.81,'Erde',196.2,'≈ 19,6 N'),(1158,1.62,'Mond',32.4,'≈ 3,2 N')]:
        p.text((cx,248),name,52,INK,True,'mm')
        p.line([(cx,292),(cx,348)],BROWN,5); p.box((cx-57,348,cx+57,412),GOLD,BROWN,12,4)
        p.text((cx+108,376),'2 kg',40,INK,True)
        p.vector((cx,390),(cx,390+arrow),DEEP);p.dot((cx,390),5)
        p.text((cx+48,465),label,38,DEEP,True)
        p.text((cx,648),('g ≈ 9,81 N/kg' if name=='Erde' else 'g ≈ 1,62 N/kg'),35,INK,False,'mm')
    p.bar((145,725),(245,725),DEEP);p.text((281,724),'Gewichtskraft: 10 N pro Referenzlänge',38,DEEP,True)
    p.footer('Der gleiche Körper hat an beiden Orten die Masse 2 kg.')
    return p

GOALS={'5308de76':pressure,'327302e3':work,'581c0766':friction,'5ea765ac':inertia,'67ffd0f0':torque,'9c328f68':weight}
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--goal',required=True)
    parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args()
    GOALS[args.goal[:8]]().image.save(args.output,format='PNG',optimize=False)
