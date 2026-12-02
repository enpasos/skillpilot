from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
import math, json,hashlib
import os
W=Path(os.environ['SKILLPILOT_RENDER_WORK']); P=W/'previews'; O=W/'new'; goals=[]
navy='#183946'; equiv='#355967'; muted='#54707a'; teal='#08776f'; blue='#246b94'; red='#b64836'; paper='#fffaed'; orange='#d7832a'; sky='#e4f2f1'; white='#fffdf7'; gold='#f5dfac'; lightly='#d7e5df'
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans'
fonts={}
def ff(s,b=False):
 k=s,b
 if k not in fonts:fonts[k]=ImageFont.truetype(fontpath+('-Bold' if b else '')+'.ttf',s)
 return fonts[k]
def txt(x,y,s,fs=42,color=navy,b=False,a='lm'):
 d.text((x,y),s,font=ff(fs,b),fill=color,anchor=a,stroke_width=0)
def line(points,fill=navy,w=5):d.line(points,fill=fill,width=w,joint='curve')
def rect(box,fill=white,outline=navy,w=3,r=0):
 if r:d.rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=w)
 else:d.rectangle(box,fill=fill,outline=outline,width=w)
def circ(x,y,r,fill=white,outline=navy,w=3):d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=w)
def arr(x,y,X,Y,c=navy,width=9,h=25):
 dx,dy=X-x,Y-y;n=math.hypot(dx,dy); ux,uy=dx/n,dy/n
 line([(x,y),(X-.8*h*ux,Y-.8*h*uy)],c,width);d.polygon([(X,Y),(X-h*ux-.44*h*uy,Y-h*uy+.44*h*ux),(X-h*ux+.44*h*uy,Y-h*uy-.44*h*ux)],fill=c)
def dash(x,y,X,Y,c=muted,width=3,ds=13):
 dx,dy=X-x,Y-y;n=math.hypot(dx,dy)
 if not n:return
 for q in range(0,int(n),2*ds):
  e=min(q+ds,n);line([(x+q*dx/n,y+q*dy/n),(x+e*dx/n,y+e*dy/n)],c,width)
def ref(x,y,n,label,c):
 line([(x,y),(x+n,y)],c,9);line([(x,y-13),(x,y+13)],c,5);line([(x+n,y-13),(x+n,y+13)],c,5);txt(x+n+25,y,label,38,c,True)
def title(t):
 global im,d
 im=Image.new('RGB',(1600,900),paper);d=ImageDraw.Draw(im);txt(63,68,t,58,navy,True);line([(64,120),(1536,120)],teal,4)
def bot(a,b=None):
 rect((54,751,1545,864),sky,None,0,20); txt(88,807,a,41,navy,True)
 if b:txt(1512,807,b,40,teal,True,'rm')
def put(name,box,sourcebox=None):
 z=Image.open(P/(name+'.png')).convert('RGB');z=z.crop(sourcebox) if sourcebox else z
 x,y,X,Y=box;z=ImageOps.fit(z,(X-x,Y-y),method=Image.Resampling.LANCZOS);im.paste(z,(x,y))
def store(num,alt,arrow,why,aspect,prompt=None):
 r=goals[num-1];gid=r['goalId'];im.save(O/(gid+'.png'),optimize=True);path=O/(gid+'.png');im.resize((360,203),Image.Resampling.LANCZOS).save(P/(str(num)+'-new.png'))
 pr=(P/(prompt+'.prompt')).read_text().strip() if prompt else 'Programmgrafik ohne Bildprovider-Prompt. Konstruktionsauftrag: '+why
 met={'goalId':gid,'previousAssetSha256':r['assetSha256'],'assetSha256':'sha256:'+hashlib.sha256(path.read_bytes()).hexdigest(),'dimensions':[1600,900],'provider':'OpenAI Codex ImageGen mit gesetzter deutscher Beschriftung'+(' und Präzisionsdiagramm' if num!=13 else '') if prompt else 'SkillPilot · programmatic precision diagram (Pillow)','prompt':pr,'actualPrompt':(pr if prompt else None),'exception':None if num==13 else why,'altText':alt,'firstReview':aspect,'arrowStatus':arrow,'arrowReview':aspect,'sourceIllustrationSha256':('sha256:'+hashlib.sha256((P/(prompt+'.png')).read_bytes()).hexdigest()) if prompt else None}
 (O/(gid+'.json')).write_text(json.dumps(met,ensure_ascii=False,indent=2)+'\n')
