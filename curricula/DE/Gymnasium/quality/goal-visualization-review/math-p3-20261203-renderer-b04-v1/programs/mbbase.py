import sys,math,json,io,hashlib,importlib.util
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
from math import sin,cos,pi,sqrt,exp,log
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import MaxNLocator,FuncFormatter
import bnative as m
ink=m.ink; teal=m.teal;red=m.red;blue=m.blue;orange=m.orange;purple=m.purple;muted=m.muted;pale=m.pale
for k in 'rect circ line path arr sb'.split():globals()[k]=getattr(m,k)
batch=None;sc=None;rows=None;parts=[];cur=None
import os
w=Path(os.environ['SKILLPILOT_RENDER_WORK']);native_txt=m.txt
fontdir='/usr/share/fonts/truetype/dejavu/'
def txt(x,y,s,sz=37,c=ink,b=False,align='start',maxwidth=None):
 lim=maxwidth
 if x in (50,52,63,65):lim=1480 if lim is None else lim
 if x==56 and y>=510:lim=307 if lim is None else lim
 if lim:
  ff=fontdir+'DejaVuSans'+('-Bold' if b else '')+'.ttf'
  while sz>16 and ImageFont.truetype(ff,int(sz)).getlength(s)>lim:sz-=1
 return native_txt(x,y,s,sz,c,b,align)
m.txt=txt
def pick(b):
 if str(b)=='L2':
  return json.loads((w/'mathematik-seki-1/input.json').read_text())[28:37]
 return json.loads((w/f'mathematik-sekii-{b}/input.json').read_text())[12:24]
def tag(b):return 'lbM2' if str(b)=='L2' else 'mb'+str(b)
def init(b):
 global batch,sc,rows,pp
 batch=b;sc=w/f'composite-{b}';rows=pick(b);m.scratch=sc;pp=json.loads((sc/'prompts.json').read_text())
def start(i,title,sub,notes):
 global parts,cur
 parts=[];cur=i;m.base(i,title,sub,notes)
def footer(s,t=''):m.noline(s,t)
def plot(x,y,W,H,xlim,ylim,xt=None,yt=None,equal=False):
 fig=plt.figure(figsize=(W/100,H/100),dpi=100,facecolor='#fffefd');fig.subplots_adjust(left=.16 if W<450 else .13,right=.95,top=.92,bottom=.19);a=fig.add_subplot(111);a.set_facecolor('#fffefd');a.spines['top'].set_visible(False);a.spines['right'].set_visible(False)
 for sp in ['left','bottom']:a.spines[sp].set_color(ink);a.spines[sp].set_linewidth(1.6)
 a.set(xlim=xlim,ylim=ylim);a.grid(color='#e0e8e4',linewidth=1,zorder=0);a.tick_params(labelsize=16 if W<455 else 18,length=4,pad=3,labelcolor=ink)
 if equal:a.set_aspect('equal',adjustable='box')
 if xt is not None:a.set_xticks(xt)
 else:a.xaxis.set_major_locator(MaxNLocator(5))
 if yt is not None:a.set_yticks(yt)
 else:a.yaxis.set_major_locator(MaxNLocator(5))
 fmt=FuncFormatter(lambda v,p: (str(int(v)) if abs(float(v)-round(float(v)))<1e-8 else f'{v:.2f}'.rstrip('0').rstrip('.')).replace('.',',').replace('-','−'))
 a.xaxis.set_major_formatter(fmt);a.yaxis.set_major_formatter(fmt);parts.append((x,y,fig));return a
def series(a,X,Y,col=teal,points=False):a.plot(X,Y,'o' if points else '-',color=col,ms=8,lw=3.5,zorder=4)
def ax0(a):a.axhline(0,color=ink,lw=1.6);a.axvline(0,color=ink,lw=1.6)
def final(i,alt,chk,exc):
 svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">'+''.join(m.el)+'</svg>'; m.back=Image.open(io.BytesIO(m.cairosvg.svg2png(bytestring=svg.encode()))).convert('RGB');m.gear(i,m.box)
 for x,y,fig in parts:
  buf=io.BytesIO();fig.savefig(buf,format='png',dpi=100);buf.seek(0);im=Image.open(buf).convert('RGB');m.back.paste(im,(x,y));plt.close(fig)
 gid=rows[i]['goalId'];im=w/'new'/(gid+'.png');m.back.save(im,optimize=True); newsha='sha256:'+hashlib.sha256(im.read_bytes()).hexdigest()
 r=dict(goalId=gid,reviewer='Codex · Bildautor und Erstprüfung B',assetSha256=newsha,provider='Codex ImageGen mit mathematisch konstruierter Präzisionsebene',prompt=pp[str(i)],providerRasterSha256='sha256:'+hashlib.sha256((sc/'art'/f'{i}.png').read_bytes()).hexdigest(),exception=exc,altText=alt,firstReview=chk,oldAssetSha256=rows[i]['assetSha256'],dimensions=[1600,900]);(w/'new'/(gid+'.json')).write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n');print(gid[:8],newsha[7:17])
