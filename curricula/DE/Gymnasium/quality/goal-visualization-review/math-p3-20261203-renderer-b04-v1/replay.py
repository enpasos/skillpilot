"""Reproduce the original reviewed M04 outputs; no provider invocation."""
from pathlib import Path
import argparse, importlib, os, shutil, sys, tempfile
HERE=Path(__file__).resolve().parent
SVG={'4c6369b0','62a1c6f2'}
PILLOW={'70a21623': ('procedures', 2, 5)}
def reproduce(goal,output):
    prefix=goal[:8]
    if prefix not in SVG|set(PILLOW)|{'c66cb27b'} or not (HERE/'production-records'/(goal+'.json')).is_file() or output.exists():
        raise ValueError('Unknown owner or existing output')
    output=output.resolve();output.parent.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(HERE/'programs'))
    with tempfile.TemporaryDirectory(prefix='m04-render-',dir=output.parent) as tmp:
        w=Path(tmp); (w/'new').mkdir(); generated=w/'new'/(goal+'.png')
        if prefix in SVG:
            from rasterize_svg import rasterize
            rasterize((HERE/'svg'/(prefix+'.svg')).read_text(),generated)
        elif prefix in PILLOW:
            fn,batch,index=PILLOW[prefix]
            target=importlib.import_module('pillow_'+fn)
            # Original setup selected the historical goal for metadata; only the pixel
            # statements and exact original PNG save are needed for art reproduction.
            def setup(b):
                assert b==batch
            def save(n, *_reviews):
                assert n==index
                target.z.im.save(generated,optimize=True)
            target.setup=setup;target.save=save
            getattr(target,fn)()
        else:
            os.environ['SKILLPILOT_RENDER_WORK']=str(w)
            os.environ['MPLCONFIGDIR']=str(w/'matplotlib')
            b=w/'composite-1';(b/'art').mkdir(parents=True);(w/'mathematik-sekii-1').mkdir()
            shutil.copyfile(HERE/'composite/math-sekii-1.json',w/'mathematik-sekii-1/input.json')
            shutil.copyfile(HERE/'composite/c66cb27b.raw.png',b/'art/10.png')
            shutil.copyfile(HERE/'composite/prompt.json',b/'prompts.json')
            import composite_c66cb27b
        with output.open('xb') as target,generated.open('rb') as source:
            shutil.copyfileobj(source,target)
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--goal',required=True);parser.add_argument('--output',type=Path,required=True);args=parser.parse_args();reproduce(args.goal,args.output)
