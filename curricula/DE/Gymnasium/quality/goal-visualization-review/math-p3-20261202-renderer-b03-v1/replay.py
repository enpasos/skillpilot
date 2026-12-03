"""Reproduce the exact three accepted M03 candidate assets from retained source."""
from pathlib import Path
import argparse,base64,io,os,re,shutil,sys,tempfile
HERE=Path(__file__).resolve().parent
IDS={'122ab909-04ed-572b-a499-754f3bcc8ef0','a8d4eb81-b77a-53e3-813a-dbfeed09f1bf','c406d5a0-e81d-5ce9-b535-6512a38798de'}
def reproduce(goal_id,output):
    if goal_id not in IDS or output.exists():raise ValueError('Unknown goal or output exists')
    output=output.resolve();output.parent.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(HERE/'programs'))
    prefix=goal_id[:8]
    with tempfile.TemporaryDirectory(prefix='math-p3-renderer-',dir=output.parent) as name:
        work=Path(name);(work/'new').mkdir();generated=work/'new'/(goal_id+'.png')
        if prefix in ('122ab909','a8d4eb81'):
            from rasterize_svg import rasterize
            svg=(HERE/'svg'/(prefix+'.svg')).read_text()
            if prefix=='a8d4eb81':
                # Original Fig.art converted the untouched provider raster to RGB
                # before embedding it losslessly. Verify the retained composite
                # against that actual raw raster, rather than accepting a label.
                from PIL import Image
                encoded,=re.findall(r'xlink:href="data:image/png;base64,([^"]+)"',svg)
                embedded=base64.b64decode(encoded)
                raw=Image.open(HERE/'composite/a8d4eb81.raw.png').convert('RGB')
                actual=Image.open(io.BytesIO(embedded)).convert('RGB')
                assert actual.size==raw.size and actual.tobytes()==raw.tobytes()
                buf=io.BytesIO();raw.save(buf,format='PNG')
                assert buf.getvalue()==embedded
            rasterize(svg,generated)
        else:
            os.environ['SKILLPILOT_RENDER_WORK']=str(work)
            os.environ['MPLCONFIGDIR']=str(work/'matplotlib')
            batch=work/'composite-4';(batch/'art').mkdir(parents=True)
            (work/'mathematik-sekii-4').mkdir()
            shutil.copyfile(HERE/'math-sekii-4.json',work/'mathematik-sekii-4/input.json')
            shutil.copyfile(HERE/'composite/c406d5a0.raw.png',batch/'art/1.png')
            shutil.copyfile(HERE/'composite/prompt.json',batch/'prompts.json')
            import composite_c406d5a0
        with output.open('xb') as target,generated.open('rb') as source:shutil.copyfileobj(source,target)
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--goal',required=True);ap.add_argument('--output',type=Path,required=True);a=ap.parse_args();reproduce(a.goal,a.output)
