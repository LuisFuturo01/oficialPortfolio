"""Reúne certificados de una carpeta (PDF e imágenes), elimina duplicados y genera WebP.

Uso: python scripts/collect_certificates.py "D:/LusZeballos/certificates" [salida]
- Cada página de PDF y cada imagen es un candidato.
- Duplicados: mismo certificado escaneado/exportado en otro formato -> hash perceptual (dHash)
  y se conserva la versión de mayor resolución.
- Salida: <salida>/cand-XXX.webp + candidates.json (origen, tamaño) + hoja de contacto.
"""
import io
import json
import sys
from pathlib import Path

import pymupdf
from PIL import Image, ImageDraw, ImageFont

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('cert_candidates')
SKIP_DIRS = {'cv-models'}          # CVs antiguos y recopilaciones viejas
SKIP_NAMES = ('cv',)
OUT.mkdir(parents=True, exist_ok=True)


def dhash(im, size=16):
    g = im.convert('L').resize((size + 1, size), Image.LANCZOS)
    px = list(g.getdata())
    bits = 0
    for r in range(size):
        for c in range(size):
            bits = (bits << 1) | (px[r * (size + 1) + c] > px[r * (size + 1) + c + 1])
    return bits


def ham(a, b):
    return bin(a ^ b).count('1')


def blank(im):
    g = im.convert('L').resize((64, 64))
    return max(g.getdata()) - min(g.getdata()) < 25


items = []
for p in sorted(SRC.rglob('*')):
    if not p.is_file() or any(d in p.parts for d in SKIP_DIRS):
        continue
    low = p.name.lower()
    if low.startswith('~$') or low.startswith(SKIP_NAMES) and p.suffix.lower() == '.pdf' and 'cert' not in low:
        continue
    try:
        if p.suffix.lower() == '.pdf':
            doc = pymupdf.open(p)
            for i, page in enumerate(doc):
                pix = page.get_pixmap(dpi=130)
                items.append((f'{p.relative_to(SRC)}#p{i + 1}', Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')))
        elif p.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp'):
            items.append((str(p.relative_to(SRC)), Image.open(p).convert('RGB')))
    except Exception as exc:  # noqa: BLE001
        print('error', p, exc)

print('candidatos', len(items))
unique = []  # (hash, origin, img)
for origin, im in items:
    if blank(im):
        continue
    h = dhash(im)
    dup = next((u for u in unique if ham(u[0], h) <= 40), None)
    if dup:
        if im.width * im.height > dup[2].width * dup[2].height:
            unique[unique.index(dup)] = (h, origin, im)
        continue
    unique.append((h, origin, im))

meta = []
thumbs = []
for i, (_, origin, im) in enumerate(unique, 1):
    big = im.copy()
    big.thumbnail((1400, 1400))
    big.save(OUT / f'cand-{i:03d}.webp', 'WEBP', quality=80)
    meta.append({'id': i, 'origin': origin, 'w': im.width, 'h': im.height})
    t = im.copy()
    t.thumbnail((300, 300))
    thumbs.append(t)
(OUT / 'candidates.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8')

cols = 8
sheet = Image.new('RGB', (cols * 310, ((len(thumbs) + cols - 1) // cols) * 330), 'white')
d = ImageDraw.Draw(sheet)
font = ImageFont.truetype('arialbd.ttf', 22)
for i, t in enumerate(thumbs):
    x, y = (i % cols) * 310, (i // cols) * 330
    sheet.paste(t, (x + 5, y + 25))
    d.text((x + 8, y + 2), str(i + 1), fill='red', font=font)
sheet.save(OUT / 'sheet.jpg', quality=70)
print('únicos', len(unique), '->', OUT)
