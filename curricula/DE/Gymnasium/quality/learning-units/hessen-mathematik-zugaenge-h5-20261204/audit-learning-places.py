#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Recompute the actual H3→H5 learning-place changes from current views and sealed H3 files."""
import argparse
import collections
import hashlib
import json
from pathlib import Path
import sys
import subprocess

BASELINE = '45bfe0eb8ab044a4bf22da03219ad6729bba3db8'
ROOT = Path(__file__).resolve().parents[6]
sys.path.insert(0, str(ROOT / 'scripts'))
from normalize_mathematics_stage_views import Normalizer, read, encode
from generate_mathematics_foreign_acquisition_policy import authored_places

def flat(n,view):
    result=collections.defaultdict(list)
    roles=n.atomic_roles(view['rootNodes'])
    def walk(nodes,path=(),orderpath=()):
        for idx,node in enumerate(nodes):
            if node['kind']=='structure':
                # exclude generated sequence serial, which is not a changed teaching place
                raw=node['id']
                if raw.startswith('math-seki-membership-'): raw=raw.rsplit('-',1)[0]
                walk(node['children'],path+(raw,),orderpath+(idx,))
            else:
                g=node.get('goalId')
                leaves=n.atoms(g) if node['kind']=='canonicalSubtree' else {g} if g in n.goals and not n.goals[g].get('contains') else set()
                for atom in leaves:
                    if roles.get(atom)==node.get('projectionRole','target'):
                        result[atom].append((path,orderpath,node.get('acquisitionPlacement',False),roles[atom]))
    walk(view['rootNodes'])
    return result

def summarize(n,old,new):
    a,b=flat(n,old),flat(n,new)
    rolechange=[];lost=[];added=[];moved=[];reordered=[]
    for g in a.keys()|b.keys():
        va,vb=a.get(g,[]),b.get(g,[])
        ra={x[3] for x in va};rb={x[3] for x in vb}
        if ra!=rb:
            rolechange.append([g,sorted(ra),sorted(rb)])
        # prep placements mean actual acquisition not every authored support
        pa={x[0] for x in va if x[2] and x[3]=='prerequisiteOnly'}
        pb={x[0] for x in vb if x[2] and x[3]=='prerequisiteOnly'}
        for p in pa-pb:lost.append((g,p))
        for p in pb-pa:added.append((g,p))
        if 'target' in ra&rb:
            ta={x[0] for x in va};tb={x[0] for x in vb}
            if ta!=tb:moved.append([g,sorted(ta),sorted(tb)])
    # Relative order only among common regular targets at unchanged places; no index shift from deleted prep.
    def order(m):
        return [g for g in sorted((g for g in a.keys()&b.keys() if a[g][0][3]==b[g][0][3]=='target'),key=lambda g:(m[g][0][1],g))]
    x,y=order(a),order(b)
    px={g:i for i,g in enumerate(x)};py={g:i for i,g in enumerate(y)}
    affected=set()
    for i,g in enumerate(x):
        for h in x[i+1:]:
            if py[g]>py[h]:affected|={g,h}
    return dict(rolechanges=rolechange,prepLost=lost,prepAdded=added,regularMoved=moved,relativeOrderChanged=sorted(affected))
def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def old_bytes(path):
    return subprocess.check_output(['git', 'show', f'{BASELINE}:{path.relative_to(ROOT)}'], cwd=ROOT)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    n = Normalizer(ROOT)
    policy = read(Path(__file__).with_name('retained-event-places.json'))
    views = ROOT / 'curricula/DE/Gymnasium/composition-views/mathematik'
    all_deltas = {}
    retained = {}
    moved = []
    removed = []
    current_catalog = ROOT / 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
    old_catalog = json.loads(old_bytes(current_catalog))
    old_goals = {g['id']: g for g in old_catalog['goals']}
    assert old_goals.keys() == n.goals.keys() & old_goals.keys()
    def closure(goals, seeds):
        pending = list(seeds)
        closed = set(seeds)
        while pending:
            for dep in goals[pending.pop()]['requires']:
                if dep not in closed:
                    pending.append(dep)
                    closed.add(dep)
        return closed
    def ordinary(g):
        tags = set(g['tags'])
        return g['type'] == 'atomic' and not (g.get('nodeKind') in ('exam','memory') or g.get('examData') is not None
            or g.get('semanticKind') in ('assessment','practiceAssessment','memory','memorization','orientation')
            or g.get('extendedData',{}).get('vocabularySource') is not None
            or any(t.startswith('srs-deck') or t == 'memorization' for t in tags)
            or bool(tags & {'Motivation','Orientation'}))
    he_upper = {'before': set(), 'after': set()}
    for path in sorted(views.glob('de-he-sekii-*.view.json')):
        for key, doc in [('before', json.loads(old_bytes(path))), ('after', read(path))]:
            he_upper[key].update(authored_places(doc,n))
    hesse = {}
    for path in sorted(views.glob('*.view.json')):
        before_raw, after_raw = old_bytes(path), path.read_bytes()
        before, after = json.loads(before_raw), json.loads(after_raw)
        delta = summarize(n, before, after)
        if any(delta.values()):
            all_deltas[path.name] = delta
        if row := policy['views'].get(after['viewId']):
            g = row['goalId']
            a, b = flat(n,before)[g], flat(n,after)[g]
            assert {x[0] for x in a if x[3]=='target'} == {x[0] for x in b if x[3]=='target'}
            assert any('sekii-' + row['unit'].lower() in component for x in b if x[3]=='target' for component in x[0]), (path,g,b)
            retained[after['viewId']] = {'goalId':g,'beforePaths':[x[0] for x in a if x[3]=='target'],
                'afterPaths':[x[0] for x in b if x[3]=='target'], 'sourceRefs':row['sources']}
        for g, path_parts in sorted(delta['prepLost']):
            removed.append({'view':path.name,'goalId':g,'title':old_goals[g]['title'],'acquisitionPath':path_parts,
                         'beforeViewSha256':sha(before_raw),'afterViewSha256':sha(after_raw)})
        for g, old, new in sorted(delta['regularMoved']):
            moved.append({'view':path.name,'goalId':g,'title':old_goals[g]['title'],'beforePaths':old,'afterPaths':new})
        if path.name in ('de-he-seki-g8.view.json','de-he-seki-g9.view.json'):
            hesse[path.name]={}
            for key,doc,goals in [('before',before,old_goals),('after',after,n.goals)]:
                seeds=set(authored_places(doc,n))
                basis=closure(goals,seeds)
                preps={g for g in he_upper[key] & (basis-seeds) if ordinary(goals[g])}
                hesse[path.name][key]={'seedCount':len(seeds),'closedCount':len(basis),'upperPreparations':len(preps),
                                      'upperPreparationIds':sorted(preps)}
    summary={k:{'views':sum(bool(v[k]) for v in all_deltas.values()),'memberships':sum(len(v[k]) for v in all_deltas.values()),
                'byView':{name:len(v[k]) for name,v in all_deltas.items() if v[k]}}
             for k in ('prepLost','prepAdded','regularMoved','relativeOrderChanged')}
    assert not any('target' in a+b for v in all_deltas.values() for _,a,b in v['rolechanges'])
    assert len(retained)==len(policy['views'])
    for row in policy['regularMoves']:
        match=[r for r in moved if read(views/r['view'])['viewId']==row['viewId'] and r['goalId']==row['goalId']]
        assert len(match)==1
        assert all('math-layout-sekii-'+row['from'].lower() in x for x in match[0]['beforePaths'])
        assert all('math-layout-sekii-'+row['to'].lower() in x for x in match[0]['afterPaths'])
        match[0]['officialSourceRefs']=row['sources']
    assert len(moved)==len(policy['regularMoves'])
    # Bind all goal and view changes to actual files, not the predicted totals.
    receipt={'contract':'h5-actual-learning-place-deltas-v1','baselineCommit':BASELINE,
             'beforeCatalogSha256':sha(old_bytes(current_catalog)),'afterCatalogSha256':sha(current_catalog.read_bytes()),
             'comparedViews':len(list(views.glob('*.view.json'))),'summary':summary,'hesse':hesse,
             'retainedRegularPlaces':retained,'regularMoves':moved,'removedAcquisitionPlaces':removed,
             'relativeOrderChanged':{name:v['relativeOrderChanged'] for name,v in all_deltas.items() if v['relativeOrderChanged']}}
    args.output.write_text(encode(receipt))
    print(summary)
    print({view:{k:{f:row[f] for f in ('seedCount','closedCount','upperPreparations')} for k,row in data.items()} for view,data in hesse.items()})

if __name__ == '__main__':
    main()
