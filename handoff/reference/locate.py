#!/usr/bin/env python3
import json, re, os
from classify import fold
HERE = os.path.dirname(os.path.abspath(__file__))
def load(path=None):
    g = json.load(open(path or os.path.join(HERE, 'gazetteer.json'), encoding='utf-8'))
    alias = {fold(k): v for k, v in g['alias'].items()}
    entries = []
    for kind, lst in (('pueblo', g['pueblos']), ('region', g['regiones'])):
        for p in lst:
            f = fold(p).replace('’', "'")
            vis = alias.get(f, p)
            entries.append((f, vis, kind))
    entries.sort(key=lambda e: -len(e[0]))
    return entries

def locate(name, entries):
    f = fold(name).replace('’', "'")
    hits = []
    taken = [False] * len(f)
    for key, vis, kind in entries:
        for m in re.finditer(r'(?<![a-z0-9])' + re.escape(key) + r'(?:lobet|lob)?(?![a-z0-9])', f):
            if any(taken[m.start():m.end()]): continue
            for i in range(m.start(), m.end()): taken[i] = True
            hits.append((m.start(), vis, kind))
    if not hits: return None
    towns = [h for h in hits if h[2] == 'pueblo']
    pool = towns or hits
    return sorted(pool)[-1][1]   # el último topónimo del nombre
