from mc2 import *

def combination():
 setup(3);title('Zweimal u und einmal v')
 O=(173,621);u=(215,-48);v=(60,-244)
 def point(i,j):return (O[0]+i*u[0]+j*v[0],O[1]+i*u[1]+j*v[1])
 for j in (0,1):line([point(0,j),point(2,j)],lightly,5)
 for i in (0,1,2):line([point(i,0),point(i,1)],lightly,5)
 for i in (0,1):arr(*point(i,0),*point(i+1,0),blue,11,26)
 arr(*point(0,0),*point(0,1),teal,10,25);arr(*point(2,0),*point(2,1),teal,11,26)
 arr(*point(0,0),*point(2,1),red,8,24)
 txt(276,637,'u',42,blue,True);txt(486,594,'u',42,blue,True);txt(164,484,'v',42,teal,True);txt(652,413,'v',42,teal,True);txt(411,394,'w',46,red,True);txt(126,644,'O',34)
 rect((853,177,1527,680),white,lightly,3,18)
 txt(900,241,'Gegebene Vektoren',43,navy,True);txt(900,319,'u = (1, 0, 1)',46,blue,True);txt(900,395,'v = (0, 2, 1)',46,teal,True)
 txt(900,513,'2u = (2, 0, 2)',46,blue,True);txt(900,600,'w = (2, 2, 3)',49,red,True)
 bot('w = 2u + v','Alle Pfeile im selben Schrägbild.')
 save(7,'Zwei gleich lange blaue Pfeile u folgen aufeinander. An ihrer Spitze beginnt ein grüner Pfeil v, parallel und gleich lang wie der grüne Vergleichspfeil am Ursprung. Der rote Pfeil w verbindet Anfang und Ende: 2(1,0,1)+(0,2,1)=(2,2,3).','Ein gemeinsames affines Koordinatenbild für beide Ausgangsvektoren, ihre verschobenen Kopien und den resultierenden Pfeil. Jede Kopie behält pixelgenau Richtung und Länge.','Zwei Pfeile mit dem Bildvektor (215,−48) und einer mit (60,−244) ergeben (490,−340); der rote Pfeil endet dort. Die Raumkomponenten ergeben (2,2,3).')

def piercing():
 setup(3);title('Wo trifft die Gerade eine Koordinatenebene?')
 P=lambda x,y,z:(683-56*x+81*y,451+24*x-6*y-65*z)
 def poly(seq,col):pv=[P(*p) for p in seq];z.d.polygon(pv,fill=col);line(pv+[pv[0]],muted,2)
 poly([(0,-1.45,0),(7.7,-1.45,0),(7.7,2.85,0),(0,2.85,0)],'#dcecf4')
 poly([(0,0,0),(6,0,0),(6,0,2.85),(0,0,2.85)],'#e4edcc')
 poly([(0,0,0),(0,3.55,0),(0,3.55,4.2),(0,0,4.2)],'#f6dfbf')
 for ex,lab,off in [((8.5,0,0),'x',(-25,22)),((0,3.85,0),'y',(6,25)),((0,0,4.50),'z',(-20,-14))]:
  arr(*P(0,0,0),*P(*ex),navy,5,14);pt=P(*ex);txt(pt[0]+off[0],pt[1]+off[1],lab,35,navy,True)
 Q=lambda t:P(1+2*t,2-t,3-t)
 line([Q(3.43),Q(-.82)],navy,6)
 for t,c,k,of in [(3,red,'A',(-27,-23)),(2,teal,'B',(-25,-25)),(-.5,blue,'C',(17,-19))]:
  x,y=Q(t);circ(x,y,11,c,navy,2);txt(x+of[0],y+of[1],k,33,c,True)
 rect((1047,156,1543,703),white,lightly,3,18)
 for i,(k,eqn,point,c) in enumerate([('A','z = 0  ⇒  t = 3','(7 | −1 | 0)',red),('B','y = 0  ⇒  t = 2','(5 | 0 | 1)',teal),('C','x = 0  ⇒  t = −½','(0 | 2,5 | 3,5)',blue)]):
  y=220+i*174;txt(1082,y,k,41,c,True);txt(1143,y,eqn,34,navy,True);txt(1143,y+63,point,33,muted)
 bot('g(t) = (1, 2, 3) + t · (2, −1, −1)')
 save(10,'Eine Gerade schneidet drei farbige Koordinatenebenen. Der rote Punkt A=(7|−1|0) liegt bei t=3 in der xy-Ebene, der grüne B=(5|0|1) bei t=2 in der xz-Ebene und der blaue C=(0|2,5|3,5) bei t=−½ in der yz-Ebene.','Dasselbe affine Schrägbild wird für drei Ebenen, die Gerade und ihre analytisch berechneten Schnittpunkte verwendet. Das Längenverhältnis BC zu AB ist daher exakt 2,5:1.','z=3−t, y=2−t, x=1+2t verschwinden an den angegebenen Parametern. Jeder farbige Punkt ist das Bild der Schnittkoordinaten, die drei liegen auf derselben Geraden; gleiche Parameterabstände werden gleich lang gezeichnet.')
