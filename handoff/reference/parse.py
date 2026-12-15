#!/usr/bin/env python3
"""Parser del listado de Notas (formato de Xabier). Uso: python3 parse.py fichero.txt [--json salida.json]"""
import re, sys, json, unicodedata

def norm(s):
    s = s.replace('\u00a0', ' ').replace('\u2009', ' ').replace('\u200e', '').replace('\u200f', '').replace('\u2013', '-').replace('\u2014', '-')
    return s

RE_YEAR = re.compile(r'^(20\d\d)$')
RE_SUMMARY = re.compile(r'^(\d+)\s*/\s*(\d+)\s*\(\s*([\d\- ]+?)\s*\)\s*-\s*\(\s*([\d\- ]+?)\s*\)\s*(\d+)$')
RE_COUNTER = re.compile(r'^([TDR])([A-Z])\s*=\s*(\d+)$')
RE_SEP = re.compile(r'^-{5,}$')
RE_DATE = re.compile(r'^(\d{1,2})/(\d{1,2})(?=\D|$)\s*(.*)$')
RE_TOT_ROW = re.compile(r'^(Supersprint|Sprint|Ol[ií]mpico|Half|Ironman|LD|Total)\s+(\d+)(?:\s*-\s*(\d+))?$', re.I)
RE_TOT_FORMULA = re.compile(r'^([TDR])\s*=\s*[A-Z+= ]+?=\s*(\d+)$')

TIME_PATTERNS = [
    re.compile(r'^(\d{1,2})h(\d{2})(?:min|m)?(?:\+\d+)?\.?$'),   # 1h09min 2h24m 1h02 4h15+5 2h49.
    re.compile(r'^(\d{1,3}):(\d{2})$'),                          # 31:07 72:36
    re.compile(r"^(\d{1,2})[’'](\d{2})[”\"]?$"),                  # 2’01”
]
RE_POS = re.compile(r'^\(?\d*[º°]?(?:[:]?)(?:/\d*[º°]?)*\)?!?~?$')
RE_POS_STRICT = re.compile(r'^\(?(\d+[º°ª:]?|/)(?:/?\d*[º°]?)*\)?!?$')
STATUS = {'DNF', 'DQ', 'DSQ', 'DNS'}

def parse_time(tok):
    m = TIME_PATTERNS[0].match(tok)
    if m: return int(m.group(1))*3600 + int(m.group(2))*60
    m = TIME_PATTERNS[1].match(tok)
    if m: return int(m.group(1))*60 + int(m.group(2))
    m = TIME_PATTERNS[2].match(tok)
    if m: return int(m.group(1))*60 + int(m.group(2))
    return None

def is_time(tok):
    return parse_time(tok) is not None

def is_pos(tok):
    t = tok
    if t.upper() in STATUS: return True
    if not re.search(r'\d|/', t): return False
    return bool(RE_POS_STRICT.match(t))

def parse_race_rest(rest):
    """Devuelve nombre, tiempo, posición, notas y los índices de token (para anonimizar/regenerar)."""
    toks = rest.split()
    notes = []
    time_i = None
    for i, t in enumerate(toks):
        if i >= 1 and (is_time(t) or t.upper() in STATUS):
            time_i = i; break
    time = None; pos = None
    after_i = len(toks)
    if time_i is not None:
        time = toks[time_i]
        end_name = time_i
        after_i = time_i + 1
    else:
        end_name = len(toks)
        while end_name > 1 and is_pos(toks[end_name-1]):
            end_name -= 1
        after_i = end_name
        if end_name < len(toks) and end_name > 1 and len(toks) - end_name >= 2 and re.fullmatch(r'\d{2,3}', toks[end_name]):
            time_i = end_name; time = toks[end_name]; after_i = end_name + 1
    name_end = end_name
    while name_end > 1 and re.fullmatch(r'\([^)]*\)', toks[name_end-1]):
        notes.insert(0, toks[name_end-1]); name_end -= 1
    after = toks[after_i:]
    pos_i = None
    k = after_i
    while k < len(toks) and re.fullmatch(r'\(\s*\d{1,3}[:h]\d{2}\s*\)', toks[k]):
        notes.append(toks[k]); k += 1
    if k < len(toks):
        pos = toks[k]; pos_i = k
        notes += toks[k+1:]
    secs = None
    if time:
        secs = parse_time(time)
        if secs is None and re.fullmatch(r'\d{2,3}', time): secs = int(time)*60
    status = time.upper() if time and time.upper() in STATUS else (pos.upper() if pos and pos.upper() in STATUS else None)
    return dict(nombre=' '.join(toks[:name_end]), tiempo=time, segundos=secs, posicion=pos, notas=' '.join(notes) or None, estado=status,
                n_name=name_end, time_i=time_i, pos_i=pos_i)

def parse(text):
    years = []   # lista de dicts
    cur = None
    totals = {}
    for ln, raw in enumerate(text.splitlines(), 1):
        line = norm(raw).strip()
        if not line: continue
        if RE_SEP.match(line): cur = None if cur is None else cur; continue
        m = RE_YEAR.match(line)
        if m:
            cur = dict(anio=int(m.group(1)), carreras=[], resumen=None, contadores={})
            years.append(cur); continue
        m = RE_SUMMARY.match(line)
        if m and cur is not None:
            cur['resumen'] = dict(R=int(m.group(1)), T=int(m.group(2)),
                                  tri=[int(x) for x in m.group(3).split('-')],
                                  du=[int(x) for x in m.group(4).split('-')], D=int(m.group(5)))
            continue
        m = RE_COUNTER.match(line)
        if m and cur is not None:
            cur['contadores'][m.group(1)] = (m.group(2), int(m.group(3))); continue
        m = RE_TOT_ROW.match(line)
        if m:
            k = m.group(1).lower().replace('í','i')
            totals[k] = (int(m.group(2)), int(m.group(3)) if m.group(3) else None); continue
        m = RE_TOT_FORMULA.match(line)
        if m:
            totals['formula_'+m.group(1)] = int(m.group(2)); continue
        if re.fullmatch(r'\d{3,}', line) and cur is not None:
            totals['R'] = int(line); continue
        m = RE_DATE.match(line)
        if m and cur is not None:
            d, mo = int(m.group(1)), int(m.group(2))
            race = parse_race_rest(m.group(3))
            race.update(anio=cur['anio'], dia=d, mes=mo, linea=ln, fecha='%04d-%02d-%02d' % (cur['anio'], mo, d), bruto=line)
            cur['carreras'].append(race); continue
        if ln > 1:
            print('LINEA NO RECONOCIDA', ln, repr(line), file=sys.stderr)
    return years, totals

if __name__ == '__main__':
    path = sys.argv[1]
    years, totals = parse(open(path, encoding='utf-8').read())
    for y in years:
        r = y['resumen']
        print(y['anio'], len(y['carreras']), 'resumen R=%s' % (r and r['R']), 'RX=%s' % (y['contadores'].get('R'),))
    print(totals)
    if '--json' in sys.argv:
        out = sys.argv[sys.argv.index('--json')+1]
        json.dump(dict(years=years, totals=totals), open(out, 'w'), ensure_ascii=False, indent=1)
