import render as z,render3 as v

from render import arr,line,txt,rect,circ,ref,dash,title,put,bot,navy,teal,blue,red,orange,paper,gold,white,lightly,muted

from PIL import Image,ImageOps,ImageChops

from pathlib import Path

import math,json,hashlib

def setup(k):z.goals=json.loads((z.W/f'mathematik-sekii-{k}/input.json').read_text())[:12]

def save(num,alt,why,aspect):
 v.save(num,alt,'notApplicable',why,aspect)
 name=z.goals[num-1]['goalId'];p=z.O/(name+'.json');r=json.loads(p.read_text());r.pop('arrowStatus',None);r.pop('arrowReview',None);r.pop('representationKinds',None);p.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
