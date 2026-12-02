from pathlib import Path
from PIL import Image,ImageChops,ImageDraw,ImageFilter
import json,shutil,hashlib,sys,math,io,html,cairosvg
from math import sin,cos,pi,sqrt
scratch=None  # set by the trusted composite driver
ink='#23394c';teal='#007c79';red='#b94732';blue='#285a91';orange='#e68a30';pale='#cad8d5';paper='#fffaf1';muted='#526371';purple='#65428c'
def esc(v):return html.escape(str(v),quote=True)
def rect(x,y,W,H,fill,edge='none',sw=0,r=0):
 el.append(f'<rect x="{x}" y="{y}" width="{W}" height="{H}" rx="{r}" fill="{fill}" stroke="{edge}" stroke-width="{sw}"/>')
def circ(x,y,r,fill,edge='none',sw=0):
 el.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{edge}" stroke-width="{sw}"/>')
def line(x,y,x2,y2,c=ink,sw=4,dash=''):
 el.append(f'<line x1="{x:.2f}" y1="{y:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
def path(d,c,sw=4,fill='none',dash=''):
 el.append(f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
def txt(x,y,s,sz=37,c=ink,b=False,align='start'):
 el.append(f'<text x="{x}" y="{y}" text-anchor="{align}" font-family="DejaVu Sans" font-size="{sz}" font-weight="{700 if b else 400}" fill="{c}">{esc(s)}</text>')
def arr(x,y,X,Y,c=teal,sw=9,head=23):
 dx=X-x;dy=Y-y;ll=math.hypot(dx,dy);u=dx/ll;v=dy/ll
 ax=X-head*u;ay=Y-head*v
 line(x,y,X-.73*head*u,Y-.73*head*v,c,sw)
 path(f'M{X:.3f},{Y:.3f} L{ax-head*.41*v:.3f},{ay+head*.41*u:.3f} L{ax+head*.41*v:.3f},{ay-head*.41*u:.3f} Z',c,1,c)
def ball(x,y,sign,r=35):
 fill={'＋':'#f9b59f','−':'#b8d7e9','+':'#f9b59f'}.get(sign,'#f3d683');circ(x,y,r,fill,ink,5);txt(x,y+r*.37,sign,r*1.4,ink,True,'middle')
def sb(x,y,n,label,col):
 line(x,y,x+n,y,col,7);line(x,y-11,x,y+11,col,5);line(x+n,y-11,x+n,y+11,col,5);txt(x+n+18,y+12,label,33,col,True)
def feld(x,y,X,Y,step=86):
 for xx in range(round(x),round(X),step):
  for yy in range(round(y),round(Y),step):
   line(xx-7,yy-7,xx+7,yy+7,'#96b2c3',3);line(xx+7,yy-7,xx-7,yy+7,'#96b2c3',3)
def gear(i,xy):
 src=Image.open(scratch/'art'/f'{i}.png').convert('RGB'); small=src.copy(); small.thumbnail((1000,1000));m=small.convert('L').point(lambda p:255 if p<210 else 0);box=m.getbbox()
 if box:
  x0,y0,x1,y1=box; sx=src.width/small.width;sy=src.height/small.height
  src=src.crop((max(0,int((x0-18)*sx)),max(0,int((y0-12)*sy)),min(src.width,int((x1+18)*sx)),min(src.height,int((y1+12)*sy))))
 x,y,W,H=xy;src.thumbnail((W,H),Image.Resampling.LANCZOS)
 back.paste(src,(x+(W-src.width)//2,y+(H-src.height)//2))
def base(i,title,sub,notes,wide=False):
 global el,box,back
 el=[];box=(1295,1,285,156) if wide else (53,209,309,246)
 rect(0,0,1600,900,paper);rect(0,0,1600,14,teal)
 txt(50,84,title,59,ink,True);txt(52,142,sub,33,muted)
 if not wide:
  rect(29,176,355,544,'#ffffff','#d8ccad',3,20)
  line(63,467,350,467,'#e1ccac',3)
  for j,st in enumerate(notes):txt(56,515+j*48,st,31,ink,j==0)
  rect(401,176,1169,544,'#fffefd','#cbdad6',3,20)
 else: rect(29,176,1542,544,'#fffefd','#cbdad6',3,20)
 rect(30,746,1540,121,'#e8f4ef','#9fbcb4',2,19)
def scales(a,b=None):
 txt(62,796,'Pfeilmaßstab',30,muted,True)
 if b:
  sb(405,819,*a);sb(995,819,*b)
 else:sb(446,811,*a)
def noline(s,t=''):
 txt(63,802,s,38,ink,True)
 if t:txt(65,847,t,31,muted)
def curve(points,col,sw=5,dash=''):
 path('M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in points),col,sw,dash=dash)
