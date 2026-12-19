"""Capturas (y video armado con ellas) de una app real en el teléfono conectado por adb.

Uso: python scripts/phone_capture.py scripts/phone/<app>.json [--video] [--preview]
JSON: {"slug": "locky", "package": "com.example.app", "launch": true,
       "pixelate": true, "safe": ["Bóveda", ...], "safe_re": ["^Pestaña"], "always": [[x1,y1,x2,y2], ...],
       "steps": [{"tap": [x, y]}, {"wait": ms}, {"back": 1}, {"swipe": [x1,y1,x2,y2]},
                 {"shot": "c01-inicio", "hold": 2.2, "mask": [[x1,y1,x2,y2]]}]}

Privacidad
- La barra de estado (hora, notificaciones) se recorta siempre.
- Con "pixelate": cada texto que expone la app (árbol de accesibilidad de uiautomator) se pixela,
  salvo las etiquetas de interfaz listadas en "safe"/"safe_re". Los campos de texto se pixelan siempre.
  "mask" y "always" agregan zonas fijas a pixelar.
- Nada se guarda en el proyecto sin pixelar: el PNG original vive solo en memoria.
Salida: public/projects/<slug>/<shot>-mobile.webp (+ --video: demo-app.webm y póster)
"""
import html
import io
import json
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import imageio_ffmpeg
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
STATUS = 0.045  # fracción superior recortada (barra de estado)


def adb(*a):
    return subprocess.run(['adb', *a], capture_output=True)


def nodes():
    adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')
    xml = adb('exec-out', 'cat', '/sdcard/ui.xml').stdout.decode('utf-8', 'replace')
    adb('shell', 'rm', '-f', '/sdcard/ui.xml')
    out = []
    for m in re.finditer(r'<node [^>]*>', xml):
        n = m.group(0)
        get = lambda k: html.unescape(re.search(fr' {k}="([^"]*)"', n).group(1))  # noqa: E731
        x1, y1, x2, y2 = map(int, re.findall(r'\d+', get('bounds')))
        out.append({'text': get('text'), 'desc': get('content-desc'), 'cls': get('class'),
                    'box': (x1, y1, x2, y2), 'password': get('password') == 'true'})
    return out


def is_safe(label, cfg):
    label = label.strip()
    if not label or any(re.search(r, label) for r in cfg.get('safe_whole_re', [])):
        return True
    parts = [p.strip() for p in label.split('\n') if p.strip()]
    ok = lambda p: p in cfg.get('safe', []) or any(re.search(r, p) for r in cfg.get('safe_re', []))  # noqa: E731
    return all(ok(p) for p in parts)


def pixelate(im, box, block=14):
    x1, y1, x2, y2 = [int(v) for v in box]
    x1, y1 = max(0, x1), max(0, y1)
    x2, y2 = min(im.width, x2), min(im.height, y2)
    if x2 - x1 < 4 or y2 - y1 < 4:
        return
    reg = im.crop((x1, y1, x2, y2))
    small = reg.resize((max(1, (x2 - x1) // block), max(1, (y2 - y1) // block)), Image.BILINEAR)
    im.paste(small.resize(reg.size, Image.NEAREST), (x1, y1))


def private_boxes(cfg, extra):
    boxes = [tuple(b) for b in cfg.get('always', []) + (extra or [])]
    if not cfg.get('pixelate'):
        return boxes, []
    found = []
    for n in nodes():
        x1, y1, x2, y2 = n['box']
        full = (x2 - x1) >= 700 and (y2 - y1) >= 1400  # nodos de pantalla completa (capas, sombreado)
        label = n['text'] or n['desc']
        if n['password'] or 'EditText' in n['cls'] and n['text']:
            boxes.append(n['box']); found.append(('campo', label[:30]))
        elif label and not full and not is_safe(label, cfg):
            boxes.append(n['box']); found.append(('texto', label[:30]))
    return boxes, found


def grab(cfg, extra=None):
    boxes, found = private_boxes(cfg, extra)      # árbol primero: describe la pantalla que se captura
    im = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p').stdout)).convert('RGB')
    if boxes != private_boxes(cfg, extra)[0]:      # la pantalla cambió mientras tanto: se repite
        return grab(cfg, extra)
    for b in boxes:
        pixelate(im, b)
    top = round(im.height * STATUS)
    return im.crop((0, top, im.width, im.height)), found


def main():
    cfg = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    out = ROOT / 'public' / 'projects' / cfg['slug']
    out.mkdir(parents=True, exist_ok=True)
    preview = '--preview' in sys.argv
    adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP')
    if cfg.get('launch', True):
        adb('shell', 'am', 'force-stop', cfg['package'])
        adb('shell', 'monkey', '-p', cfg['package'], '-c', 'android.intent.category.LAUNCHER', '1')
        time.sleep(cfg.get('launch_wait', 4))
    frames = []  # (imagen, segundos en pantalla)
    for st in cfg['steps']:
        focus = adb('shell', 'dumpsys', 'window').stdout.decode('utf-8', 'replace')
        cur = re.search(r'mCurrentFocus=.*', focus)
        if cur and cfg['package'] not in cur.group(0):  # la app se cerró o se bloqueó: no tocar otras apps
            sys.exit(f'La app {cfg["package"]} no está al frente ({cur.group(0).strip()}); se detiene.')
        if 'tap' in st:
            adb('shell', 'input', 'tap', *map(str, st['tap'])); time.sleep(st.get('after', 1.6))
        elif 'swipe' in st:
            adb('shell', 'input', 'swipe', *map(str, st['swipe']), '450'); time.sleep(st.get('after', 1.4))
        elif 'back' in st:
            adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(st.get('after', 1.4))
        elif 'wait' in st:
            time.sleep(st['wait'] / 1000)
        elif 'shot' in st:
            im, found = grab(cfg, st.get('mask'))
            name = st['shot']
            if not st.get('video_only'):
                small = im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS)
                dst = (Path(tempfile.gettempdir()) / 'phone_preview' / f'{name}.webp') if preview else out / f'{name}-mobile.webp'
                dst.parent.mkdir(parents=True, exist_ok=True)
                small.save(dst, 'WEBP', quality=80, method=6)
                print('ok', dst, f'pixelados: {len(found)}', found[:6])
            frames.append((im, st.get('hold', 2.2)))
    if cfg.get('launch', True):
        adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')

    if '--video' in sys.argv and frames:
        make_video(frames, out)


def make_video(frames, out):
    """Video a partir de las capturas ya pixeladas: cada pantalla con un leve acercamiento y fundido."""
    tmp = Path(tempfile.mkdtemp())
    W = 480
    for i, (im, _) in enumerate(frames):
        im.resize((W, round(im.height * W / im.width) // 2 * 2), Image.LANCZOS).save(tmp / f'{i:03d}.png')
    fps, fade = 24, 0.35
    inputs, chains = [], []
    for i, (_, hold) in enumerate(frames):
        inputs += ['-loop', '1', '-t', f'{hold + fade:.2f}', '-i', str(tmp / f'{i:03d}.png')]
        chains.append(f'[{i}:v]fps={fps},format=yuv420p,setsar=1[v{i}]')
    acc, t = 'v0', frames[0][1]
    for i in range(1, len(frames)):
        chains.append(f'[{acc}][v{i}]xfade=transition=slideleft:duration={fade}:offset={t:.2f}[x{i}]')
        acc, t = f'x{i}', t + frames[i][1]
    webm = out / 'demo-app.webm'
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(chains), '-map', f'[{acc}]',
                    '-an', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', '-cpu-used', '2', str(webm)], check=True)
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-ss', '1', '-i', str(webm), '-frames:v', '1', '-c:v', 'libwebp',
                    '-quality', '75', str(out / 'demo-app-poster.webp')], check=True)
    print('video', webm.relative_to(ROOT), f'{webm.stat().st_size / 1024:.0f} KB', f'{t:.1f} s')


if __name__ == '__main__':
    main()
