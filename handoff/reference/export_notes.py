#!/usr/bin/env python3
"""Referencia: regenera el texto en formato Notas a partir de las carreras (para portar a JS)."""
import re
from parse import parse
from classify import classify, RULES

SEP = '-' * 42

def year_letters(years):
    first = min(years)
    def letter(y):
        i = y - first
        return chr(65 + i) if i < 26 else chr(65 + i // 26 - 1) + chr(65 + i % 26)
    return letter

def build(years_races):
    """years_races: {anio: [ {dia, mes, nombre, tiempo, posicion, notas, tipo, distancia, repeticiones} ]} -> texto"""
    tri_n = RULES['distancias_tri']; du_n = RULES['distancias_du']
    ys = sorted(years_races)
    letter = year_letters(ys)
    out = ['Competiciones', '']
    tot_tri = [0]*6; tot_du = [0]*4; TT = DD = RR = 0
    for y in ys:
        out.append(str(y))
        tri = [0]*6; du = [0]*4; T = D = 0
        for r in years_races[y]:
            parts = ['%02d/%02d' % (r['dia'], r['mes']), r['nombre']]
            if r.get('tiempo'): parts.append(r['tiempo'])
            if r.get('posicion'): parts.append(r['posicion'])
            if r.get('notas'): parts.append(r['notas'])
            out.append('  '.join(parts))
            n = r.get('repeticiones', 1)
            if r['tipo'] == 'Triatlón':
                T += n; tri[tri_n.index(r['distancia'])] += n
            elif r['tipo'] == 'Duatlón':
                D += n; du[du_n.index(r['distancia'])] += n
        R = len(years_races[y])
        out += ['', '%d/%d  (%s) - (%s)  %d' % (R, T, '-'.join(map(str, tri)), '-'.join(map(str, du)), D),
                'T%s=%d' % (letter(y), T), 'D%s=%d' % (letter(y), D), 'R%s=%d' % (letter(y), R)]
        if y != ys[-1]: out.append(SEP)
        for i in range(6): tot_tri[i] += tri[i]
        for i in range(4): tot_du[i] += du[i]
        TT += T; DD += D; RR += R
    out += ['', 'Supersprint  %d - %d' % (tot_tri[0], tot_du[0]), 'Sprint  %d - %d' % (tot_tri[1], tot_du[1]),
            'Olímpico  %d - %d' % (tot_tri[2], tot_du[2]), 'Half  %d - %d' % (tot_tri[3], tot_du[3]),
            'Ironman  %d' % tot_tri[4], 'LD  %d' % tot_tri[5], '', 'Total  %d - %d' % (TT, DD), str(RR), '']
    for k, v in (('T', TT), ('D', DD), ('R', RR)):
        out += ['%s=%s = %d' % (k, '+'.join(k + letter(y) for y in ys), v), '']
    return '\n'.join(out)

def from_parsed(years):
    d = {}
    for y in years:
        lst = []
        for r in y['carreras']:
            c = classify(r['nombre'], r['segundos'])
            lst.append(dict(dia=r['dia'], mes=r['mes'], nombre=r['nombre'], tiempo=r['tiempo'], posicion=r['posicion'], notas=r['notas'],
                            tipo=c['tipo'], distancia=c['distancia'], repeticiones=c['mult']))
        d[y['anio']] = lst
    return d

if __name__ == '__main__':
    import sys
    years, totals = parse(open(sys.argv[1], encoding='utf-8').read())
    txt = build(from_parsed(years))
    y2, t2 = parse(txt)
    key = lambda ys: [(r['anio'], r['dia'], r['mes'], r['nombre'], r['tiempo'], r['posicion'], r['notas']) for y in ys for r in y['carreras']]
    a, b = key(years), key(y2)
    print('carreras', len(a), len(b), 'ida y vuelta igual:', a == b)
    if a != b:
        for x, y in zip(a, b):
            if x != y: print(x, y); break
    print('resumenes iguales:', all(x['resumen'] == y['resumen'] for x, y in zip(years, y2)) if years[0]['resumen'] else None)
    print('totales:', t2)
    if len(sys.argv) > 2: open(sys.argv[2], 'w', encoding='utf-8').write(txt)
