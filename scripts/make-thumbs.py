"""Genera miniaturas livianas para tarjetas, tiras de miniaturas y el carrusel de certificados.

public/projects/<slug>/<img>.webp  ->  public/thumbs/projects/<slug>/<img>.webp  (ancho 720 o 300 si es vertical)
public/certificates/<id>.webp      ->  public/thumbs/certificates/<id>.webp      (lado mayor 760)
Solo regenera si el original es más nuevo. Uso: python scripts/make-thumbs.py
"""
from pathlib import Path

from PIL import Image

PUB = Path(__file__).resolve().parent.parent / 'public'


def make(src: Path, dst: Path, box):
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
        return 0
    im = Image.open(src).convert('RGB')
    im.thumbnail(box, Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, 'WEBP', quality=72, method=6)
    return 1


n = 0
for src in (PUB / 'projects').rglob('*.webp'):
    if 'poster' in src.stem:
        continue
    w, h = Image.open(src).size
    box = (300, 10_000) if h > w else (720, 10_000)
    n += make(src, PUB / 'thumbs' / src.relative_to(PUB), box)
for src in (PUB / 'certificates').glob('*.webp'):
    n += make(src, PUB / 'thumbs' / src.relative_to(PUB), (760, 760))
for d in ('projects', 'certificates'):
    a = sum(f.stat().st_size for f in (PUB / d).rglob('*.webp') if 'poster' not in f.stem)
    b = sum(f.stat().st_size for f in (PUB / 'thumbs' / d).rglob('*.webp'))
    print(f'{d}: {a / 1e6:.1f} MB originales -> {b / 1e6:.1f} MB miniaturas')
print('generadas', n)
