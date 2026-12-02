import render as z

from render import arr,line,txt,rect,circ,ref,dash,title,put,bot,store,navy,teal,blue,red,orange,paper,gold,white,lightly,muted

from PIL import Image,ImageOps

from pathlib import Path

import math,json

def save(num,alt,ar,why,aspect,prompt=None):
 store(num,alt,ar,why,aspect,prompt)
 name=z.goals[num-1]['goalId'];p=z.O/(name+'.json');r=json.loads(p.read_text());r['firstReviewer']='Codex · Bildautor und Erstprüfung C';r['reviewer']='Codex · Bildautor und Erstprüfung C';r['representationKinds']=['otherRepresentation'];p.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
