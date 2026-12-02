"""Convierte la foto de perfil en capas vectoriales para el retrato "tech" del hero.

Uso: python scripts/portrait_svg.py [--preview salida.png]
Salida: src/data/portraitPaths.json
  lines  contornos principales (Canny suave)            -> trazo con degradado
  detail trazos finos (Canny fino a mayor resolución)   -> trazo delgado
  topo   curvas de nivel de la luminancia del rostro    -> estilo topográfico
  mesh   malla triangular sobre puntos clave del rostro -> un solo path + puntos
  face   caja del rostro (detector Haar)                -> mira de "escaneo"
  rays   rayos de circuito que salen del anillo
"""
import json
import math
import random
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'assets' / 'images' / 'profile.jpeg'
OUT = ROOT / 'src' / 'data' / 'portraitPaths.json'
SIZE = 600
C = SIZE / 2
R = SIZE * 0.47


def fmt(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def to_path(pts, close=False):
    return 'M' + ' L'.join(f'{fmt(x)},{fmt(y)}' for x, y in pts) + (' Z' if close else '')


def inside(x, y, pad=0):
    return (x - C) ** 2 + (y - C) ** 2 < (R - pad) ** 2


def contour_paths(edges, scale, min_len, eps, skip=None):
    out = []
    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    for c in contours:
        if cv2.arcLength(c, False) < min_len:
            continue
        approx = cv2.approxPolyDP(c, eps, False).reshape(-1, 2) * scale
        if len(approx) < 2:
            continue
        mx, my = approx.mean(axis=0)
        if not inside(mx, my, 4) or (skip and skip(mx, my)):
            continue
        out.append((float(my), to_path(approx.tolist())))
    out.sort(key=lambda t: t[0])  # de arriba (cabello) hacia abajo (traje)
    return [d for _, d in out]


def main():
    big = cv2.imread(str(SRC))
    im = cv2.resize(big, (SIZE, SIZE), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)

    # Rostro: el más grande que encuentre el detector Haar
    casc = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    faces = casc.detectMultiScale(gray, 1.1, 5, minSize=(120, 120))
    fx, fy, fw, fh = max(faces, key=lambda f: f[2] * f[3]) if len(faces) else (200, 130, 200, 230)
    fx, fy, fw, fh = int(fx), int(fy), int(fw), int(fh)

    # 1) Contornos principales
    soft = cv2.bilateralFilter(gray, 7, 40, 40)
    lines = contour_paths(cv2.Canny(soft, 18, 55), 1, 40, 1.1, skip=lambda x, y: x < 70 and y > 350)

    # 2) Detalle fino a 1,6x de resolución (cejas, ojos, labios, pliegues del traje)
    k = 1.6
    g2 = cv2.resize(cv2.cvtColor(big, cv2.COLOR_BGR2GRAY), (int(SIZE * k), int(SIZE * k)), interpolation=cv2.INTER_AREA)
    g2 = cv2.bilateralFilter(g2, 5, 30, 30)
    fine = cv2.Canny(g2, 22, 62)
    fine &= ~cv2.dilate(cv2.resize(cv2.Canny(soft, 18, 55), fine.shape[::-1]), np.ones((5, 5), np.uint8))  # sin repetir
    detail = contour_paths(fine, 1 / k, 16, 0.9)
    detail = detail[:320]

    # 3) Curvas de nivel de la luminancia dentro del rostro (sombra -> topografía)
    pad = int(fw * 0.08)
    mask = np.zeros_like(gray)
    cv2.ellipse(mask, (fx + fw // 2, fy + fh // 2 + int(fh * 0.06)), (fw // 2 - pad, int(fh * 0.56)), 0, 0, 360, 255, -1)
    blur = cv2.GaussianBlur(gray, (0, 0), 6)
    vals = blur[mask > 0]
    topo = []
    for q in (18, 32, 46, 60, 74, 88):
        lvl = np.percentile(vals, q)
        band = ((blur >= lvl) & (mask > 0)).astype(np.uint8) * 255
        cs, _ = cv2.findContours(band, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
        for c in cs:
            if cv2.arcLength(c, True) < 50:
                continue
            a = cv2.approxPolyDP(c, 1.2, True).reshape(-1, 2)
            # quita los tramos pegados al borde de la máscara (solo queda la curva interior)
            keep = [p for p in a.tolist() if cv2.pointPolygonTest(cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0][0], (float(p[0]), float(p[1])), True) > 3]
            if len(keep) > 3:
                topo.append(to_path(keep))

    # 4) Malla triangular sobre puntos clave del rostro y el cuello
    roi = np.zeros_like(gray)
    cv2.rectangle(roi, (fx - 10, fy - 30), (fx + fw + 10, fy + fh + 70), 255, -1)
    pts = cv2.goodFeaturesToTrack(soft, 150, 0.008, 13, mask=roi)
    pts = [] if pts is None else [tuple(map(float, p)) for p in pts.reshape(-1, 2)]
    # contorno elíptico del rostro: la malla queda envuelta
    ex, ey, ea, eb = fx + fw / 2, fy + fh / 2 + fh * 0.05, fw * 0.5, fh * 0.62
    pts += [(ex + ea * math.cos(t), ey + eb * math.sin(t)) for t in np.linspace(0, math.tau, 22, endpoint=False)]
    sub = cv2.Subdiv2D((0, 0, SIZE, SIZE))
    for p in pts:
        sub.insert((min(max(p[0], 1), SIZE - 2), min(max(p[1], 1), SIZE - 2)))
    edges = set()
    for t in sub.getTriangleList():
        tri = [(round(t[0], 1), round(t[1], 1)), (round(t[2], 1), round(t[3], 1)), (round(t[4], 1), round(t[5], 1))]
        for a, b in ((0, 1), (1, 2), (2, 0)):
            p, q = sorted((tri[a], tri[b]))
            if math.dist(p, q) < 62 and inside(*p) and inside(*q):
                edges.add((p, q))
    mesh = ' '.join(f'M{fmt(p[0])},{fmt(p[1])} L{fmt(q[0])},{fmt(q[1])}' for p, q in sorted(edges, key=lambda e: e[0][1]))
    nodes = [[round(x, 1), round(y, 1)] for x, y in pts[:150] if inside(x, y)]

    # 5) Rayos de circuito
    rnd = random.Random(7)
    rays = []
    for i in range(18):
        ang = (i / 18) * math.tau + rnd.uniform(-0.08, 0.08)
        x, y = C + math.cos(ang) * R, C + math.sin(ang) * R
        length = rnd.uniform(40, 110)
        x2, y2 = x + math.cos(ang) * length, y + math.sin(ang) * length
        if abs(math.cos(ang)) > abs(math.sin(ang)):
            x3, y3 = x2 + math.copysign(rnd.uniform(25, 70), math.cos(ang)), y2
        else:
            x3, y3 = x2, y2 + math.copysign(rnd.uniform(25, 70), math.sin(ang))
        rays.append({'d': to_path([(x, y), (x2, y2), (x3, y3)]), 'node': [round(x3, 1), round(y3, 1)]})

    data = {'size': SIZE, 'face': [fx, fy, fw, fh], 'lines': lines, 'detail': detail, 'topo': topo,
            'mesh': mesh, 'nodes': nodes, 'rays': rays}
    OUT.write_text(json.dumps(data, separators=(',', ':')), encoding='utf-8')
    print(f'{len(lines)} contornos, {len(detail)} detalles, {len(topo)} curvas, {len(edges)} aristas, '
          f'{len(nodes)} nodos -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.0f} KB)')

    if '--preview' in sys.argv:
        svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" style="background:#070a12">']
        svg += [f'<path d="{d}" fill="none" stroke="#a78bfa" stroke-width="0.8" opacity="0.7"/>' for d in topo]
        svg.append(f'<path d="{mesh}" stroke="#22d3ee" stroke-width="0.5" opacity="0.45"/>')
        svg += [f'<path d="{d}" fill="none" stroke="#fbbf24" stroke-width="0.8" opacity="0.8"/>' for d in detail]
        svg += [f'<path d="{d}" fill="none" stroke="#34d399" stroke-width="1.6"/>' for d in lines]
        svg.append(f'<rect x="{fx}" y="{fy}" width="{fw}" height="{fh}" fill="none" stroke="#f472b6"/></svg>')
        Path(sys.argv[sys.argv.index('--preview') + 1]).write_text('\n'.join(svg), encoding='utf-8')


if __name__ == '__main__':
    main()
