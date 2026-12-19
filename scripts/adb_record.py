"""Graba una mini-demo de una app Android en el teléfono conectado por adb.

Uso: python scripts/adb_record.py <laser|luchopolis|kivva>
Salida: public/projects/<slug>/demo-app.webm + demo-app-poster.webp
La barra de estado (hora, notificaciones) se recorta en vertical.
"""
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
REMOTE = '/sdcard/demo_rec.mp4'


def adb(*a, check=False):
    return subprocess.run(['adb', *a], capture_output=True, text=True, check=check)


def tap(x, y, wait=1.2):
    adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(wait)


def swipe(x1, y1, x2, y2, wait=1.2, ms=500):
    adb('shell', 'input', 'swipe', str(x1), str(y1), str(x2), str(y2), str(ms)); time.sleep(wait)


def launch(pkg, wait=0.5):
    adb('shell', 'am', 'force-stop', pkg)
    adb('shell', 'monkey', '-p', pkg, '-c', 'android.intent.category.LAUNCHER', '1'); time.sleep(wait)


def seq_laser():
    time.sleep(3)
    swipe(360, 1200, 360, 500, 1.5); swipe(360, 1200, 360, 450, 1.5); swipe(360, 500, 360, 1300, 1.2)
    tap(266, 1520, 2); swipe(360, 1200, 360, 600, 1.5)
    tap(452, 1520, 2); swipe(360, 1200, 360, 600, 1.5)
    tap(636, 1520, 2); swipe(360, 1200, 360, 600, 1.5)
    tap(96, 1520, 2)


def seq_luchopolis():
    time.sleep(1.5)
    tap(806, 512, 3)       # Jugar
    tap(862, 656, 3)       # Elegir modo (contra la IA)
    tap(1052, 620, 6)      # Comenzar partida
    tap(736, 660, 6)       # Tirar dados
    tap(728, 572, 3)       # Comprar
    tap(612, 662, 14)      # Terminar turno: juegan las IA
    tap(1222, 44, 4)       # Ver 2D
    tap(1222, 44, 3)


def seq_kivva():
    # Solo navega y abre formularios: no guarda nada en la cuenta
    back = lambda: (adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'), time.sleep(1.4))  # noqa: E731
    time.sleep(2.5)
    tap(270, 1500, 2.6)    # Calendario
    tap(579, 1344, 2.8)    # Nueva entrada
    back()
    tap(450, 1500, 2.4)    # Notas
    tap(300, 560, 4.0)     # Abrir pizarra
    back()
    tap(630, 1500, 2.4)    # Alarmas
    tap(360, 714, 2.6)     # Nueva alarma
    swipe(360, 1300, 360, 800, 1.8)
    back()
    tap(90, 1500, 2.0)     # Inicio


APPS = {  # slug, secuencia, límite (s), paquete, horizontal
    'laser': ('laser-admin', seq_laser, 60, 'com.example.laser_administrador.demo', False),
    'luchopolis': ('luchopolis', seq_luchopolis, 90, 'com.example.luchopolis', True),
    'kivva': ('kivva', seq_kivva, 45, 'com.luis.kivva', False),
}


def main():
    slug, seq, limit, pkg, landscape = APPS[sys.argv[1]]
    adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP')
    adb('shell', 'rm', '-f', REMOTE)
    launch(pkg, 11 if landscape else 0.4)  # la app se abre antes de grabar: el video nunca muestra otras apps
    size = ['--size', '1600x720'] if landscape else []
    rec = subprocess.Popen(['adb', 'shell', 'screenrecord', '--bit-rate', '6000000', *size, '--time-limit', str(limit), REMOTE])
    time.sleep(0.8)
    seq()
    time.sleep(1.0)
    adb('shell', 'pkill', '-INT', 'screenrecord')
    rec.wait(timeout=30)
    time.sleep(1.5)
    tmp = Path(tempfile.mkdtemp()) / 'rec.mp4'
    adb('pull', REMOTE, str(tmp), check=True)
    adb('shell', 'rm', '-f', REMOTE)
    adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')

    out = ROOT / 'public' / 'projects' / slug
    out.mkdir(parents=True, exist_ok=True)
    probe = subprocess.run([FFMPEG, '-i', str(tmp)], capture_output=True, text=True).stderr
    portrait = not landscape
    crop = 'crop=iw:ih*0.955:0:ih*0.045,' if portrait else ''
    scale = 'scale=480:-2' if portrait else 'scale=1100:-2'
    webm = out / 'demo-app.webm'
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-ss', '0.7', '-i', str(tmp), '-an', '-vf', f'{crop}{scale}:flags=lanczos,fps=24',
                    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', '-cpu-used', '2', str(webm)], check=True)
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-ss', '4', '-i', str(webm), '-frames:v', '1', '-c:v', 'libwebp',
                    '-quality', '75', str(out / 'demo-app-poster.webp')], check=True)
    print('ok', webm.relative_to(ROOT), f'{webm.stat().st_size / 1024:.0f} KB', 'vertical' if portrait else 'horizontal')


if __name__ == '__main__':
    main()
