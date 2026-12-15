#!/usr/bin/env python3
import re, json, unicodedata, os
HERE = os.path.dirname(os.path.abspath(__file__))
RULES = json.load(open(os.path.join(HERE, 'rules.json'), encoding='utf-8'))

def fold(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = s.replace('ø', 'o').replace('æ', 'ae').replace('å', 'a').replace('ß', 'ss')
    return s.lower()

def classify(name, secs=None, rules=RULES):
    f = fold(name)
    tipo = 'Otros'; why = None
    for r in rules.get('eventos_conocidos', {}).get('reglas', []):
        if re.search(r['patron'], f):
            tipo = r['tipo']; why = r['id']; break
    for r in ([] if why else rules['tipo']):
        if re.search(r['patron'], f):
            tipo = r['tipo']; why = r['id']; break
    if tipo == 'Otros' and secs and 600 <= secs <= 5400:
        tipo = 'Carrera a pie'; why = 'tiempo'
    dist = None; dwhy = None
    if tipo in ('Triatlón', 'Duatlón'):
        valid = rules['distancias_tri'] if tipo == 'Triatlón' else rules['distancias_du']
        for r in rules['distancia']:
            if re.search(r['patron'], f) and r['dist'] in valid and tipo in r.get('solo', [tipo]):
                dist = r['dist']; dwhy = r['id']; break
        if dist is None and secs:
            for lim, d in rules['distancia_por_tiempo'][tipo]:
                if secs < lim:
                    dist = d; dwhy = 'tiempo'; break
        if dist is None:
            dist = rules['distancia_sin_tiempo'][tipo]; dwhy = 'defecto'
    mult = 1
    m = re.search(rules['multiplicador']['patron'], f)
    if m: mult = int(m.group(1))
    return dict(tipo=tipo, distancia=dist, regla=why, regla_dist=dwhy, mult=mult)
