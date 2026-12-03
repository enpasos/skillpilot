def sym():
 k='62a1c6f2';f=Fig('Eine verschobene Parabel und ihre Ableitung')
 for i in range(2):
  l=55+i*758;f.panel(l,145,730,564,[WHITE,SKY][i])
  f.txt(l+365,223,'f(x) = (x − 2)² + 1' if i==0 else 'f′(x) = 2(x − 2)',47,INK,True,True)
  if i==0:
   p=Plot(f,(l+100,337,460,234),(0,4.12,0,5.25),[0,1,2,3,4],[1,2,4],size=28);p.curve(lambda x:(x-2)**2+1,0,4,GREEN,7)
   f.line(p.X(2),p.Y(0),p.X(2),p.Y(5),INK,3,'9 8')
   for x in [1,3]:p.dot(x,2,OCH,8)
   f.txt(l+365,661,'Spiegelachse x = 2',42,INK,True,True)
  else:
   p=Plot(f,(l+106,299,453,292),(0,4.12,-4.43,4.43),[1,2,3,4],[-4,-2,2,4],size=28);p.curve(lambda x:2*(x-2),0,4,BLUE,7);p.dot(2,0,GREEN,8)
   for x in [1,3]:p.dot(x,2*(x-2),OCH,8)
   f.txt(l+365,661,'Symmetriezentrum (2|0)',42,INK,True,True)
 f.footer('Die Funktionswerte bei 2 − h und 2 + h sind gleich. Die Ableitungswerte sind Gegenzahlen.',36)
 finish(k,f,'Zeige mit äquidistanten x-Ticks die Parabel (x−2)²+1 und die Gerade 2(x−2). Markiere die beiden Stellen 1 und 3 und unterscheide Achsen- und Punktsymmetrie.','Bei x=1 und x=3 hat die Parabel jeweils den Wert 2. Die Ableitungsgerade hat an denselben Stellen die Werte −2 und 2. Ihre Punktsymmetrie bezieht sich auf (2|0).','Die Abstände zwischen 0,1,2,3,4 sind innerhalb jedes Diagramms exakt gleich. f(2−h)=f(2+h), f′(2−h)=−f′(2+h).','Symmetrisch liegende Punkte müssen im selben Koordinatensystem gleich weit von Achse bzw. Zentrum entfernt sein.','Das Paar oranger Punkte und die zweite Art von Symmetrie sind auch auf kleinem Bildschirm erkennbar.')
