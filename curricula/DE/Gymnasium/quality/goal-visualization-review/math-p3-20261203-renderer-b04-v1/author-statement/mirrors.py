def mirrors():
 k='4c6369b0';f=Fig('Spiegeln verändert die Koordinaten eines Punktes')
 for i,(tag,form,fn,lo,hi,x0,y0,loc) in enumerate([('Original','f(x)',lambda x:(x-1)**2+1,-.38,2.38,1,1,'(1|1)'),('x-Achse','−f(x)',lambda x:-(x-1)**2-1,-.38,2.38,1,-1,'(1|−1)'),('y-Achse','f(−x)',lambda x:(x+1)**2+1,-2.38,.38,-1,1,'(−1|1)'),('Ursprung','−f(−x)',lambda x:-(x+1)**2-1,-2.38,.38,-1,-1,'(−1|−1)')]):
  left=55+i*376
  f.panel(left,145,359,573,[WHITE,SKY,SAND,WHITE][i]);f.txt(left+179,225,tag,42,INK,True,True);f.txt(left+179,284,form,45,GREEN,True,True)
  p=Plot(f,(left+27,353,284,249),(-2.6,2.6,-3.3,3.3),[],[],xname='x',yname='',grid=False,size=27)
  for n in [-2,-1,1,2]:f.line(p.X(n),p.Y(0)-5,p.X(n),p.Y(0)+5,INK,2);f.line(p.X(0)-5,p.Y(n),p.X(0)+5,p.Y(n),INK,2)
  p.curve(fn,lo,hi,BLUE,8);p.dot(x0,y0,OCH);f.txt(left+179,663,loc,50,INK,True,True)
 f.footer('Ausgangsfunktion f(x) = (x − 1)² + 1. Orange markiert jeweils den Scheitelpunkt.',36)
 finish(k,f,'Vier kongruente Koordinatennetze zeigen exakt den Graphen von (x−1)²+1, seine Spiegelungen an beiden Achsen und am Ursprung. Beschrifte die vier Scheitelkoordinaten.','Der Scheitel der Ausgangsparabel ist (1|1). Die Spiegelung an der x-Achse ergibt (1|−1), die an der y-Achse (−1|1) und die am Ursprung (−1|−1).','Alle Raster verwenden dieselbe Projektion. Die orange Markierung bleibt unter der jeweiligen Abbildung am Scheitel; jede gezeichnete Parabel hat den Betrag des Leitkoeffizienten 1.','Die Vorlage koppelt eine bestimmte Parabelgleichung an dargestellte Kurven. Die Spiegelungen müssen maßstabsgetreu sein.','Vier orange Scheitelpunkte, Koordinaten und Vorzeichen bilden die lesbare Hauptaussage.')
