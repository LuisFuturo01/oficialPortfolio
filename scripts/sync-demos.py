"""Copia las demos de sistemas por rubro a public/demos para servirlas desde el portafolio.

Origen: ../ventas-redes/demos (donde se editan). Uso: python scripts/sync-demos.py
Borra public/demos y la vuelve a crear, sin archivos de git ni el README del repositorio.
"""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT.parent / "ventas-redes" / "demos"
DST = ROOT / "public" / "demos"
SKIP = shutil.ignore_patterns(".git", ".gitignore", ".vercel", "README.md", "Thumbs.db", "desktop.ini")


def main() -> None:
    if not (SRC / "index.html").exists():
        raise SystemExit(f"No encuentro las demos en {SRC}")
    if DST.exists():
        shutil.rmtree(DST)
    shutil.copytree(SRC, DST, ignore=SKIP)
    files = [p for p in DST.rglob("*") if p.is_file()]
    size = sum(p.stat().st_size for p in files) / 1024 / 1024
    print(f"ok: {len(files)} archivos ({size:.1f} MB) en {DST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
