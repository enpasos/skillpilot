from pillow_primitives import *
import pillow_primitives as z

def procedures():
 setup(2);title('Drei Wege zur Nullstelle von x² − 2')
 txt(68,184,'Bisektion',47,teal,True);txt(69,242,'Gleicher Maßstab für alle Intervalle',31)
 X=lambda a:110+(a-1)*654
 for i,(l,r,s) in enumerate([(1,2,'[1; 2]'),(1,1.5,'[1; 1,5]'),(1.25,1.5,'[1,25; 1,5]')]):
  y=330+109*i;line([(X(1),y),(X(2),y)],lightly,5);mid=(l+r)/2
  for a in(l,r):line([(X(a),y-13),(X(a),y+13)],teal,4)
  line([(X(l),y),(X(r),y)],teal,11);circ(X(mid),y,10,orange,navy,2);txt((X(r)+X(l))/2,y+36,s,31,navy,True,'mm')
 txt(70,664,'Markiert ist jeweils die Mitte.',32,muted)
 rect((826,149,1527,417),white,lightly,3,17);txt(864,211,'Regula falsi',43,blue,True);txt(864,278,'Sekante aus den Randwerten',35);txt(864,347,'4/3 ≈ 1,3333  →  1,4000',41,blue,True)
 rect((826,438,1527,720),white,lightly,3,17);txt(864,501,'Newton',43,red,True);txt(864,564,'Tangente ab x₀ = 1,5',35);txt(864,635,'1,416667  →  1,414216',41,red,True)
 bot('Ziel: √2 ≈ 1,414214','Newton nutzt die Ableitung f′.')
 save(5,'Für die Nullstelle von x²−2 liegen drei Bisektionsintervalle auf derselben Zahlenskala: [1;2], [1;1,5] und [1,25;1,5]. Ein Punkt markiert stets die Mitte. Daneben stehen zwei aufeinanderfolgende Näherungen über Sekanten (4/3 und 1,4) und Tangenten (1,416667 und 1,414216).','Exakte Skalierung der ineinanderliegenden Halbierungsintervalle und überprüfte unabhängige Näherungswerte der beiden anderen Verfahren.','Die Bisektionsintervalle sind 654, 327 und 163,5 Pixel breit. Die beiden angegebenen Regula-falsi- und Newton-Iterate stammen aus f=x²−2 mit Startintervall [1,2] bzw. Startwert 1,5. Die Beispielgeschwindigkeit wird nur für diese Funktion gezeigt.')
