"""SkillPilot own-program precision diagram: two forces on one body.
No imported raster or provider asset. Drawing coordinates are the teaching geometry.
"""
from PIL import Image, ImageDraw, ImageFont
import math

PAPER='#fffaed'; WHITE='#fffdf7'; NAVY='#183946'; MUTED='#54707a'
TEAL='#08776f'; CYAN='#1685a1'; ORANGE='#c96b13'; RESULT='#244c83'
GRID='#d7e5df'; PALE='#e4f2f1'; BODY='#d9dfdf'
FONTPATH='/usr/share/fonts/truetype/dejavu/DejaVuSans'

def render(output):
    im=Image.new('RGB',(1600,900),PAPER)
    d=ImageDraw.Draw(im)
    fonts={}
    def font(size,bold=False):
        k=(size,bold)
        if k not in fonts: fonts[k]=ImageFont.truetype(FONTPATH+('-Bold' if bold else '')+'.ttf',size)
        return fonts[k]
    def txt(x,y,s,size=40,color=NAVY,bold=False,anchor='lm'):
        d.text((x,y),s,font=font(size,bold),fill=color,anchor=anchor)
    def line(points,color=NAVY,w=5):
        d.line(points,fill=color,width=w,joint='curve')
    def box(x0,y0,x1,y1,fill=WHITE,outline=GRID,w=3,r=22):
        d.rounded_rectangle((x0,y0,x1,y1),radius=r,fill=fill,outline=outline,width=w)
    def circ(x,y,r,fill,outline=None,w=1):
        d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=w)
    def arr(start,end,color,width=12,head=30):
        x,y=start; X,Y=end
        dx,dy=X-x,Y-y; n=math.hypot(dx,dy); ux,uy=dx/n,dy/n
        line([(x,y),(X-0.8*head*ux,Y-0.8*head*uy)],color,width)
        d.polygon([(X,Y),(X-head*ux-0.44*head*uy,Y-head*uy+0.44*head*ux),
                   (X-head*ux+0.44*head*uy,Y-head*uy-0.44*head*ux)],fill=color)
    def dashed(start,end,color=MUTED,w=3,dash=13):
        x,y=start;X,Y=end;dx,dy=X-x,Y-y;n=math.hypot(dx,dy)
        for q in range(0,int(n),2*dash):
            e=min(q+dash,n)
            line([(x+q*dx/n,y+q*dy/n),(x+e*dx/n,y+e*dy/n)],color,w)
    def endpoints(origin,k):
        x,y=origin
        return (x+3*k,y),(x,y-4*k),(x+3*k,y-4*k)
    # Same force scale in both panels. The left is a position sketch; the
    # right is a separate free construction, not a prolongation of that sketch.
    k=90
    left=(275,624); right=(1010,624)
    lh,lv,ls=endpoints(left,k); rh,rv,rs=endpoints(right,k)
    assert math.dist(left,lh)==math.dist(right,rh)==270
    assert math.dist(left,lv)==math.dist(right,rv)==360
    assert math.dist(left,ls)==math.dist(right,rs)==450
    txt(62,66,'Kräfte am selben Körper addieren',55,NAVY,True)
    line([(63,121),(1537,121)],TEAL,4)
    box(54,151,763,732); box(790,151,1546,732)
    txt(82,192,'Ortsskizze: Körper K',40,NAVY,True)
    txt(82,234,'Beide Kräfte greifen in P an.',30,MUTED)
    txt(818,192,'Getrennte Vektorkonstruktion',36,NAVY,True)
    txt(818,234,'Keine Ortsskizze',30,MUTED)
    # Real carrier K: a model body with one labelled common point P.
    circ(*left,48,BODY,MUTED,3)
    arr(left,lh,CYAN); arr(left,lv,ORANGE)
    circ(*left,9,NAVY)
    txt(241,585,'P',35,NAVY,True,'rm')
    txt(275,704,'Körper K',36,NAVY,True,'mm')
    txt((left[0]+lh[0])/2,666,'F₁ = 3 N',35,CYAN,True,'mm')
    txt(247,443,'F₂ = 4 N',35,ORANGE,True,'rm')
    # Auxiliary parallelogram in a separate vector plane. Exact 3x4 squares.
    for j in range(4):
        x=right[0]+j*k; line([(x,rv[1]),(x,right[1])],GRID,2)
    for j in range(5):
        y=right[1]-j*k; line([(right[0],y),(rh[0],y)],GRID,2)
    dashed(rv,rs); dashed(rh,rs)
    arr(right,rh,CYAN); arr(right,rv,ORANGE)
    arr(right,rs,RESULT,12,32)
    circ(*right,8,NAVY)
    txt(right[0]-20,right[1]+24,'O',32,NAVY,True,'rm')
    txt((right[0]+rh[0])/2,666,'3 N',35,CYAN,True,'mm')
    txt(right[0]-26,443,'4 N',35,ORANGE,True,'rm')
    txt(1138,375,'5 N',39,RESULT,True,'rm')
    # The scale is an independent signed measurement key in N, not a distance.
    box(54,754,1546,864,PALE,None,0,20)
    txt(83,782,'Kraftmaßstab:',35,NAVY,True)
    line([(405,782),(405+k,782)],TEAL,8)
    line([(405,769),(405,795)],TEAL,4)
    line([(405+k,769),(405+k,795)],TEAL,4)
    txt(513,782,'1 N (1 Kästchen)',35,TEAL,True)
    txt(83,835,'Resultierende an K: 5 N, schräg nach rechts oben.',37,RESULT,True)
    im.save(output,optimize=True)
