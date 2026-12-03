"""Replay two original own-program SkillPilot precision figures."""
from pathlib import Path
import argparse,sys,tempfile
from PIL import Image
HERE=Path(__file__).resolve().parent
FIELD='455c65ca-814a-56ad-918a-013155883c52'
FORCES='41d35667-0296-5f84-bc12-202ffc440be0'
PHASE2=('e11b2ee9-e528-4857-9ecd-59bd460fba81','24b4686a-e8a6-4583-8952-33e6f653c2a3','45bbdf6b-6372-5b6a-b7e4-be15a0eb4b83','d61ea362-f6c3-5eab-ac30-2d0e265ac0f6','9ac4973a-21d5-48a5-90b4-eb90e10391ae')
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--goal',choices=(FIELD,FORCES)+PHASE2,required=True)
    p.add_argument('--output',type=Path,required=True)
    a=p.parse_args()
    if a.output.exists(): raise FileExistsError(a.output)
    a.output.parent.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(HERE/'programs'))
    with tempfile.TemporaryDirectory() as tmp:
        raw=Path(tmp)/"native.png"
        if a.goal==FIELD:
            from field import field
            field(raw)
        elif a.goal==FORCES:
            from forces import render
            render(raw)
        else:
            from phase2 import RENDERERS
            RENDERERS[a.goal.split('-')[0]](raw)
        # The product intake is the exact normalized RGB/default-compression PNG.
        with Image.open(raw) as image:
            image.convert("RGB").save(a.output)
if __name__=='__main__':main()
