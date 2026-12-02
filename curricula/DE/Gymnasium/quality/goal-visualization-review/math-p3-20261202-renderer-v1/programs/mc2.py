from mathimages import *


def sinus():
 setup(2);title('Charakteristische Punkte der Sinuskurve')
 x0,y0,dx,dy=125,522,141,96;X=lambda t:x0+dx*t;Y=lambda v:y0-dy*v
 for value in [-1,0,1,2,3]:line([(X(0),Y(value)),(X(3*math.pi),Y(value))],lightly,3);txt(X(0)-23,Y(value),str(value).replace('-','−'),36,muted,False,'rm')
 arr(X(0),Y(-1.35),X(0),Y(3.55),navy,5,17);arr(X(0),Y(0),X(3*math.pi)+31,Y(0),navy,5,17);txt(1530,Y(0)-27,'x',36);txt(102,Y(3.52),'y',35)
 dash(X(0),Y(1),X(3*math.pi),Y(1),blue,4,10)
 for j,label in enumerate(['0','π/2','π','3π/2','2π','5π/2','3π']):
  x=X(j*math.pi/2);line([(x,Y(-1.35)),(x,Y(3.1))],lightly,2);txt(x,678,label,33,navy,True,'mm')
 pts=[(X(t),Y(2*math.sin(t)+1)) for t in (3*math.pi*j/1200 for j in range(1201))];line(pts,teal,8)
 for j in [1,3,5]:x=j*math.pi/2;circ(X(x),Y(2*math.sin(x)+1),12,red,navy,2)
 for j in (7,11):circ(X(math.pi*j/6),Y(0),11,white,teal,5)
 txt(151,168,'f(x) = 2 sin(x) + 1',38,teal,True);txt(1463,170,'Mittellinie y = 1',35,blue,True,'rm')
 bot('Nullstellen im Bild: 7π/6 und 11π/6')
 save(3,'Die Sinuskurve f(x)=2 sin(x)+1 schwingt um die gestrichelte Mittellinie y=1. Rote Punkte zeigen die Maxima (π/2|3), (5π/2|3) und das Minimum (3π/2|−1). Zwei offene Kreise auf der x-Achse markieren 7π/6 und 11π/6.','Mathematisch berechneter Graph mit linearen Achsenskalierungen, exakt positionierten Extremwerten, Nulldurchgängen und Mittellinien-Durchgängen.','3π liegt wieder auf der Mittellinie y=1. Beide Extremwerte haben Abstand 2 von der Mittellinie. Mit sin(x)=−1/2 liegen genau die zwei gezeichneten Nullstellen im Intervall 0≤x≤3π.')

def logarithm():
 setup(2);title('Die Fläche unter dem Graphen von 1/x')
 X=lambda t:110+241*t;Y=lambda v:635-257*v
 pts=[(X(t),Y(1/t)) for t in (1+(math.e-1)*j/400 for j in range(401))]
 z.d.polygon([(X(1),Y(0)),*pts,(X(math.e),Y(0))],fill='#afe0d3')
 for n in (1,2,3):
  x=X(n);line([(x,Y(0)-7),(x,Y(0)+8)],navy,3);txt(x,Y(0)+39,str(n),36,navy,False,'mm')
 arr(X(0),Y(0),X(3.58),Y(0),navy,5,20);arr(X(0),Y(0),X(0),Y(1.84),navy,5,20)
 txt(X(0)-7,Y(0)+39,'0',36,navy,False,'mm');txt(X(0)-13,Y(1),'1',36,navy,False,'rm');dash(X(0),Y(1),X(1),Y(1),muted,3,8)
 line([(X(t),Y(1/t)) for t in (.57+(3.50-.57)*j/550 for j in range(551))],teal,8)
 for x in (1,math.e):line([(X(x),Y(1/x)),(X(x),Y(0))],blue,4);circ(X(x),Y(1/x),8,teal,navy,1)
 txt(X(math.e),Y(0)+39,'e',34,blue,True,'mm');txt(X(3.59),Y(0)+34,'x',34);txt(X(0)-33,Y(1.83),'y',34);txt(X(2.20),Y(.99),'y = 1/x',39,teal,True)
 rect((1027,180,1531,655),white,lightly,3,20)
 txt(1075,262,'Für x > 0 gilt',37);txt(1075,353,'(ln x)′ = 1/x',51,navy,True);txt(1075,475,'Von 1 bis e',37);txt(1075,557,'ln e − ln 1 = 1',43,teal,True)
 bot('Der Inhalt der grünen Fläche ist genau 1.')
 save(12,'Unter dem Graphen y=1/x füllt eine grüne Fläche das Intervall von 1 bis e. Die Zahl e liegt zwischen 2 und 3. Daneben stehen (ln x)′=1/x für x>0 sowie ln(e)−ln(1)=1.','Analytische Kurve mit genau bemessenen Integrationsgrenzen, gleichmäßig geteilten Koordinatenachsen und bis zur Kurve gefüllter Fläche.','(1,1) und (e,1/e) sind exakt transformiert. Die Breite der markierten Fläche beträgt e−1 Einheiten. Der Flächeninhalt ergibt sich aus der Stammfunktion als 1.')
