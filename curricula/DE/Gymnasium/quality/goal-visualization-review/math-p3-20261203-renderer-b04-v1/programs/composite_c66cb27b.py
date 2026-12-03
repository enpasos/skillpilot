from mbbase import *
init(1)
start(10,'Wann hat die geometrische Reihe eine Summe?','Dargestellt sind die Partialsummen Sₙ der ersten n Glieder. Hier ist das Anfangsglied a = 1.',['Quotient q','Jedes Glied entsteht','aus dem vorigen','durch Multiplikation','mit q.']);n=np.arange(1,7)
for j,(q,tag,yl,yt,c) in enumerate([(.5,'q = ½',(0,2.25),[0,1,2],teal),(1,'q = 1',(0,6.8),[0,2,4,6],blue),(-1,'q = −1',(-.3,1.4),[0,1],red)]):
 x=421+j*375;txt(x+175,249,tag,38,c,True,'middle');ax=plot(x,286,369,306,(.4,6.5),yl,[1,3,5],yt);vals=np.cumsum(q**(n-1));series(ax,n,vals,c,True)
 if j==0:ax.axhline(2,color=ink,ls='--',lw=2)
 txt(x+180,650,['Grenzwert 2','wächst unbegrenzt','pendelt 1, 0, …'][j],29,c,True,'middle')
footer('Für a ≠ 0 gilt: Genau für |q| < 1 konvergiert die Reihe gegen a / (1 − q).','Sonderfall: Für a = 0 ist jede Partialsumme null, auch wenn |q| ≥ 1.');final(10,'Drei Punktdiagramme zeigen Partialsummen bei Startglied 1. Für q=½ nähern sie sich dem Wert 2, für q=1 steigen sie wie die natürlichen Zahlen, für q=−1 wechseln sie zwischen 1 und 0. Der Sonderfall mit Anfangsglied null steht eigens darunter.','Für n=1…6 sind echte Partialsummen gezeichnet: 1, 1,5, …; 1, 2, …; 1, 0, …. Das Null-Anfangsglied ist formal unabhängig vom Quotienten.','Die gezeichneten Punkte und die Grenzlinie benötigen feste, kontrollierbare Koordinaten.')
