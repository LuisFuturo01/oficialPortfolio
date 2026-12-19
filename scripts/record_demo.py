"""Graba una mini-demo en video de un proyecto web y la comprime a WebM (VP9).

Uso: python scripts/record_demo.py scripts/demos/<proyecto>.json
JSON: {"slug": "...", "width": 1280, "height": 800, "storage_origin"?, "storage"?, "steps": [...]}
Pasos: {"goto": url} {"wait": ms} {"click": sel} {"tap": [x, y]} {"fill": [sel, texto]}
       {"type": [sel, texto]} {"upload": [sel, ruta|lista]} {"scroll": px} {"scrollto": sel}
       {"mouse": [[x, y], ...]} {"eval": js} {"key": "Enter"}
       {"clickseq": [sel, [i, ...], ms]} clics en orden (patrones)
Salida: public/projects/<slug>/demo.webm + demo-poster.webp
"""
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import imageio_ffmpeg
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def encode(src: Path, out_dir: Path, trim: float = 0.0, width: int = 960):
    """VP9 sin audio, 24 fps; tamaño típico 300 KB – 1 MB para 15 s."""
    out_dir.mkdir(parents=True, exist_ok=True)
    webm = out_dir / 'demo.webm'
    vf = f'scale={width}:-2:flags=lanczos,fps=24'
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-ss', str(trim), '-i', str(src), '-an', '-vf', vf,
                    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-row-mt', '1', '-deadline', 'good',
                    '-cpu-used', '2', str(webm)], check=True)
    poster = out_dir / 'demo-poster.webp'
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-ss', '2', '-i', str(webm), '-frames:v', '1',
                    '-vf', f'scale={width}:-2', '-c:v', 'libwebp', '-quality', '75', str(poster)], check=True)
    return webm


def run(cfg_path: str):
    cfg = json.loads(Path(cfg_path).read_text(encoding='utf-8'))
    w, h = cfg.get('width', 1280), cfg.get('height', 800)
    tmp = Path(tempfile.mkdtemp())
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=['--use-gl=angle', '--ignore-gpu-blocklist'])
        if cfg.get('storage'):
            prep = b.new_context(viewport={'width': w, 'height': h})
            pg = prep.new_page()
            pg.goto(cfg['storage_origin'])
            pg.evaluate('s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }', cfg['storage'])
            state = prep.storage_state()
            prep.close()
        else:
            state = None
        ctx = b.new_context(viewport={'width': w, 'height': h}, record_video_dir=str(tmp),
                            record_video_size={'width': w, 'height': h}, storage_state=state,
                            locale='es-ES', color_scheme=cfg.get('scheme', 'dark'))
        page = ctx.new_page()
        t0 = time.time()
        start_trim = None
        for i, st in enumerate(cfg['steps']):
            k, v = next(iter(st.items()))
            try:
                step(page, k, v)
            except Exception as exc:  # un paso fallido no arruina toda la demo
                print(f'  paso {i} ({k}) falló: {str(exc).splitlines()[0]}')
            if k == 'mark':
                start_trim = time.time() - t0
        video = page.video.path()
        ctx.close()
        b.close()
    out = encode(Path(video), ROOT / 'public' / 'projects' / cfg['slug'], trim=max(0.0, (start_trim or 0) - 0.2))
    shutil.rmtree(tmp, ignore_errors=True)
    print('ok', out.relative_to(ROOT), f'{out.stat().st_size / 1024:.0f} KB')


def step(page, k, v):
    if True:
            if k == 'goto':
                page.goto(v, wait_until='load', timeout=60000)
            elif k == 'wait':
                page.wait_for_timeout(v)
            elif k == 'click':
                page.locator(v).first.click(timeout=10000)
            elif k == 'tap':
                page.mouse.click(*v)
            elif k == 'fill':
                page.locator(v[0]).first.fill(v[1])
            elif k == 'type':
                page.locator(v[0]).first.click()
                page.keyboard.type(v[1], delay=70)
            elif k == 'upload':
                page.locator(v[0]).first.set_input_files(v[1])
            elif k == 'scroll':
                page.evaluate(f"window.scrollBy({{top: {v}, behavior: 'smooth'}})")
                page.wait_for_timeout(900)
            elif k == 'scrollto':
                page.locator(v).first.scroll_into_view_if_needed()
            elif k == 'mouse':
                for x, y in v:
                    page.mouse.move(x, y, steps=12)
            elif k == 'dragsel':  # [selector, dx, dy]: arrastra un elemento
                bb = page.locator(v[0]).first.bounding_box()
                x, y = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
                page.mouse.move(x, y); page.mouse.down()
                page.mouse.move(x + v[1], y + v[2], steps=25); page.mouse.up()
            elif k == 'clickseq':  # [selector, [índices], ms]: hace clic en esos elementos en orden (p. ej. un patrón)
                items = page.locator(v[0])
                for i in v[1]:
                    bb = items.nth(i).bounding_box()
                    page.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2, steps=12)
                    page.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
                    page.wait_for_timeout(v[2] if len(v) > 2 else 260)
            elif k == 'hold':  # [tecla, ms]: mantiene presionada una tecla
                page.keyboard.down(v[0]); page.wait_for_timeout(v[1]); page.keyboard.up(v[0])
            elif k == 'eval':
                page.evaluate(v)
            elif k == 'key':
                page.keyboard.press(v)


if __name__ == '__main__':
    run(sys.argv[1])
