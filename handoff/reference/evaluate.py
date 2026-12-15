#!/usr/bin/env python3
import sys, json
from parse import parse
from classify import classify, RULES
def evaluate(path, verbose=True):
    years, totals = parse(open(path, encoding='utf-8').read())
    ok_year = 0; rows = []; mism = []
    tri_names = RULES['distancias_tri']; du_names = RULES['distancias_du']
    gt = [0]*6; gd = [0]*4
    for y in years:
        res = y['resumen']; tri = [0]*6; du = [0]*4; nT = nD = 0
        for r in y['carreras']:
            c = classify(r['nombre'], r['segundos'])
            r['_c'] = c
            if c['tipo'] == 'Triatlón':
                nT += c['mult']
                if c['distancia']: tri[tri_names.index(c['distancia'])] += c['mult']
            elif c['tipo'] == 'Duatlón':
                nD += c['mult']
                if c['distancia']: du[du_names.index(c['distancia'])] += c['mult']
        for i in range(6): gt[i] += tri[i]
        for i in range(4): gd[i] += du[i]
        ok = (nT == res['T'] and nD == res['D'] and tri == res['tri'] and du == res['du'])
        rows.append((y['anio'], res['T'], nT, res['D'], nD, res['tri'], tri, res['du'], du, ok))
        y['_rows'] = rows[-1]
    if verbose:
        print('anio  T(el/reglas)  D(el/reglas)  tri el vs reglas   du el vs reglas  ok')
        for a, T, nT, D, nD, t1, t2, d1, d2, ok in rows:
            print(a, '%2d/%2d' % (T, nT), '%2d/%2d' % (D, nD), '-'.join(map(str, t1)), '|', '-'.join(map(str, t2)), ' ', '-'.join(map(str, d1)), '|', '-'.join(map(str, d2)), 'OK' if ok else 'x')
        print('anios exactos: %d/%d' % (sum(r[-1] for r in rows), len(rows)))
        # coincidencia a nivel de contador (23 contadores... T, D + 6 + 4 = 12 por anio)
        tot = 0; hit = 0
        for a, T, nT, D, nD, t1, t2, d1, d2, ok in rows:
            tot += 12
            hit += (T == nT) + (D == nD) + sum(x == y for x, y in zip(t1, t2)) + sum(x == y for x, y in zip(d1, d2))
        print('contadores iguales: %d/%d = %.1f%%' % (hit, tot, 100*hit/tot))
        sT = sum(r[1] for r in rows); sD = sum(r[3] for r in rows)
        print('totales: T el=%d reglas=%d ; D el=%d reglas=%d' % (sT, sum(r[2] for r in rows), sD, sum(r[4] for r in rows)))
        print('tri tot reglas', gt, 'du', gd)
    return years, rows
if __name__ == '__main__':
    evaluate(sys.argv[1])
