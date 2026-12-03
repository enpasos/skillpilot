def pairs():
 k='122ab909';f=Fig('Geordnete Paare systematisch zählen')
 f.panel(55,144,714,572,SKY);f.panel(800,144,745,572,WHITE)
 for j,(left,n,label,alphabet) in enumerate([(55,3,'Mit Wiederholung','123'),(800,4,'Ohne Wiederholung','ABCD')]):
  f.txt(left+355,220,label,45,INK,True,True);f.txt(left+355,274,'1. Wahl = Zeile, 2. Wahl = Spalte',33,MUTE,False,True)
  ox=left+(260 if n==3 else 222);oy=381;w=88;h=53
  for a in range(n):
   f.txt(ox+75*a+28,oy-18,alphabet[a],36,INK,True,True);f.txt(ox-28,oy+27+57*a,alphabet[a],36,INK,True,True)
   for b in range(n):
    x=ox+75*b;y=oy+57*a;v=a==b and j==1
    f.box(x,y,63,45,'#e1e4dc' if v else WHITE if j==0 else '#e6f4ea',5,INK,2)
    if v:f.line(x+10,y+34,x+53,y+11,MUTE,3)
    else:f.txt(x+31,y+33,alphabet[a]+alphabet[b],29,INK,True,True)
  f.txt(left+359,664,'3 · 3 = 9 Paare' if j==0 else '4 · 3 = 12 Paare',46,GREEN,True,True)
 f.footer('AB und BA sind verschiedene Paare. Ohne Wiederholung scheiden AA, BB, CC und DD aus.',35)
 finish(k,f,'Zwei ausgezählte Paarmatrizen. Drei Zeichen mit Wiederholung ergeben neun Codes. Vier Zeichen ohne Wiederholung ergeben zwölf Zweierfolgen. Zeile als erste und Spalte als zweite Wahl ausdrücklich benennen.','In einem Drei-mal-drei-Raster stehen alle neun Codes von 11 bis 33. Bei vier Buchstaben sind die vier gleichen Paare auf der Diagonale gestrichen. Die übrigen zwölf sind erlaubt, darunter AB und BA an verschiedenen Stellen.','9 belegte Felder ohne Einschränkung versus 16−4=12 Felder. AB und BA einzeln enthalten, keine Verdopplung eines Eintrags.','Die Zuordnung von erster und zweiter Wahl sowie alle ausführbaren und ausgeschlossenen Möglichkeiten müssen exakt an der richtigen Tabellenzelle stehen.','Die ausgeschlossene Diagonale sowie die beiden Anzahlen bleiben klar. Alle einzelnen Paare sind beschriftet.')
