"""Reproduce the two retained P07 drawings, without reading the reviewed output."""
from pathlib import Path
import argparse, sys
HERE=Path(__file__).resolve().parent
FIELD='455c65ca-814a-56ad-918a-013155883c52'
MILLIKAN='0f803c37-8191-5a07-9b31-9603ded98fe2'
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--goal',choices=(FIELD,MILLIKAN),required=True)
    p.add_argument('--output',type=Path,required=True)
    args=p.parse_args()
    if args.output.exists(): raise FileExistsError(args.output)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(HERE/'programs'))
    if args.goal==FIELD:
        from field import field
        field(args.output)
    else:
        from millikan import render
        render(HERE/'composite/0f803c37.raw.png',args.output)
if __name__=='__main__':main()
