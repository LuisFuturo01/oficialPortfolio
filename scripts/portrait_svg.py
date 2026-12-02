"""Convierte la foto de perfil en trazos vectoriales para el retrato "tech" del hero.

Uso: python scripts/portrait_svg.py
Salida: src/data/portraitPaths.json  ({ size, lines: [d...], rays: [{d, node: [x, y]}] })
"""
import json
import math
import random
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'assets' / 'images' / 'profile.jpeg'
OUT = ROOT / 'src' / 'data' / 'portraitPaths.json'
SIZE = 600


def to_path(pts):
    return 'M' + ' L'.join(f'{x},{y}' for x, y in pts)


def main():
    im = cv2.resize(cv2.imread(str(SRC)), (SIZE, SIZE))
    gray = cv2.bilateralFilter(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 7, 40, 40)
    edges = cv2.Canny(gray, 18, 55)
    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)

    lines = []
    for c in contours:
        if cv2.arcLength(c, False) < 40:
            continue
        x, y, w, h = cv2.boundingRect(c)
        if x + w < 70 and y > 350:  # descarta marcas sueltas del fondo
            continue
        approx = cv2.approxPolyDP(c, 1.1, False).reshape(-1, 2)
        if len(approx) < 2:
            continue
        cy = float(approx[:, 1].mean())
        lines.append((cy, to_path(approx.tolist())))
    lines.sort(key=lambda t: t[0])  # se dibuja de arriba (cabello) hacia abajo (traje)

    # Rayos de circuito: salen del borde del círculo con quiebres a 45°/90° y terminan en un nodo
    rnd = random.Random(7)
    cx = cy = SIZE / 2
    rays = []
    for i in range(18):
        ang = (i / 18) * math.tau + rnd.uniform(-0.08, 0.08)
        r0 = SIZE * 0.47
        x, y = cx + math.cos(ang) * r0, cy + math.sin(ang) * r0
        pts = [(x, y)]
        length = rnd.uniform(40, 110)
        x2, y2 = x + math.cos(ang) * length, y + math.sin(ang) * length
        pts.append((x2, y2))
        # quiebre hacia horizontal o vertical
        if abs(math.cos(ang)) > abs(math.sin(ang)):
            x3, y3 = x2 + math.copysign(rnd.uniform(25, 70), math.cos(ang)), y2
        else:
            x3, y3 = x2, y2 + math.copysign(rnd.uniform(25, 70), math.sin(ang))
        pts.append((x3, y3))
        rays.append({'d': to_path([(round(a, 1), round(b, 1)) for a, b in pts]), 'node': [round(x3, 1), round(y3, 1)]})

    OUT.write_text(json.dumps({'size': SIZE, 'lines': [d for _, d in lines], 'rays': rays}), encoding='utf-8')
    print(f'{len(lines)} trazos, {len(rays)} rayos -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.0f} KB)')


if __name__ == '__main__':
    main()
