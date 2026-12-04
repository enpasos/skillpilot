"""Measure the delivered raster. No geometry, labels or coordinates from the renderer are used."""
from pathlib import Path
import hashlib,json,sys
import numpy as np
from PIL import Image

p=Path(sys.argv[1]);out=Path(sys.argv[2]);im=Image.open(p).convert('RGB');assert im.size==(1600,900)
rgb=np.array(im,dtype=int)
left,top,right,bottom=915,194,1430,762
a=rgb[top:bottom,left:right]
def mask(color,tolerance):return np.abs(a-color).max(axis=2)<=tolerance
grid=mask([198,215,228],8)|mask([52,83,107],10)
def centers(projection,origin,threshold):
 indices=np.flatnonzero(projection>threshold)
 chunks=np.split(indices,np.flatnonzero(np.diff(indices)>1)+1)
 return np.array([origin+(c[0]+c[-1])/2 for c in chunks])
gx=centers(grid.sum(0),left,270);gy=centers(grid.sum(1),top,240)
assert len(gx)==9 and len(gy)==10,(gx,gy)
dx,x0=np.polyfit(np.arange(-4,5),gx,1);dy,y0=np.polyfit(np.arange(6,-4,-1),gy,1)
assert max(abs(gx-(x0+dx*np.arange(-4,5))))<1 and max(abs(gy-(y0+dy*np.arange(6,-4,-1))))<1
blue=mask([25,114,184],19)
pts=[]
for x in [-3.5,-3,-2.5,-2,-1,0,1,2,2.5,3,3.5]:
 xx=round(x0+x*dx)-left
 # Center of the stroke at two nearest pixel centers; this interpolates at
 # the fractional column corresponding to the recovered x coordinate.
 xf=x0+x*dx-left
 lo=int(np.floor(xf)); alpha=xf-lo
 yy=[]
 for col in (lo,lo+1):
  ys=np.flatnonzero(blue[:,col])
  assert 0<len(ys)<27,(x,col,len(ys))
  yy.append(float((ys[0]+ys[-1])/2+top))
 cy=yy[0]*(1-alpha)+yy[1]*alpha
 actual=(cy-y0)/dy;expected=.5*x*x-2; err=abs(actual-expected)
 pts.append({'x':x,'measuredY':round(actual,4),'expectedY':expected,'absoluteError':round(err,4)})
assert max(r['absoluteError'] for r in pts)<.035,pts
d={'imageSha256':hashlib.sha256(p.read_bytes()).hexdigest(),'dimensions':list(im.size),'source':'Raster pixels of imported asset; no renderer input','graphBoundsFromVisibleLabels':{'x':[-4,4],'y':[-3,6]},'verticalGridPixelCenters':gx.tolist(),'horizontalGridPixelCenters':gy.tolist(),'pixelsPerXUnit':round(dx,4),'pixelsPerYUnit':round(abs(dy),4),'measurements':pts,'maximumAbsoluteError':max(r['absoluteError'] for r in pts),'acceptanceToleranceInYUnits':.035}
out.write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
print(d['imageSha256'],d['maximumAbsoluteError'],pts[1],pts[-2])
