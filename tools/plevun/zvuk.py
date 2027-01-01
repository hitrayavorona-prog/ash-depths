"""Звуки Плевуна: заготовки PixelLab (src/sound) -> crypt/js/spit-sound.js. Запуск: python zvuk.py   (нужны numpy, scipy, ffmpeg)
Обрезает тишину в начале, чтобы звук совпадал с движением, подгоняет длину под бой, меняет высоту по ходу, ровняет громкость.
Описания, по которым сделаны заготовки, — в README.md."""
import base64, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 32000
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{HERE}/src/sound/{n}.flac', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def cut(x, a, b, rate=(1, 1), fade=(.003, .06)):             # кусок от a до b, с; rate — скорость (и высота) в начале и в конце
    x = x[int(a * SR):int(b * SR)]; r = np.linspace(*rate, int(len(x) / np.mean(rate))); x = np.interp(np.cumsum(r) - r[0], np.arange(len(x)), x); i, o = int(fade[0] * SR), int(fade[1] * SR); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o) ** 1.5; return x
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def level(x, v):                                             # громкость по самым громким 50 мс выше 250 Гц: телефон ниже почти не играет
    h = sosfilt(butter(2, 250, 'highpass', fs=SR, output='sos'), x); n = int(.05 * SR); e = np.sqrt(np.convolve(h ** 2, np.ones(n) / n, 'same').max()); x = x * v / e; return np.tanh(x * .9) / .9
def mix(*q): n = max(map(len, q)); return sum(np.pad(x, (0, n - len(x))) for x in q)
up = lambda x, a: x * np.linspace(a, 1, len(x))
S = dict(
    notice=level(cut(load('notice2'), .07, .78, (.9, 1.12), (.02, .16)), .055),                         # заметил: хрип снизу вверх, .6 с
    brew=level(up(cut(load('brew3'), .05, .88, (.84, 1.24), (.03, .03)), .3), .085),                    # замах: бульканье громче, чаще и выше, .8 с
    brim=level(cut(load('brim3'), .038, .29, (1.1, 1.3), (.004, .03)), .09),                           # предел: давится, .2 с
    spit=level(mix(cut(load('spit1'), .2, .52, (1.05, .9), (.001, .12)), cut(load('splat1'), .035, .2, (.9, .8)) * .8), .15),  # плевок: рывок сразу, с первого кадра
    splat=level(cut(load('splat1'), .02, .5, (1, .92), (.001, .15)), .085),                             # сгусток шлёпнулся
    tread=level(mix(band(cut(load('tread2'), .09, .3, fade=(.001, .1)), 90, 900) * 3, band(cut(load('hurt2'), .092, .2, (.8, .7), (.001, .06)), 160, 1500)), .022),      # босая тяжёлая ступня
    wet=level(cut(load('hurt3'), .082, .42, (.95, .85), (.001, .15)), .05),                            # стрела вошла в мешок — слой поверх общего удара
    choke=level(cut(load('death3'), .08, 1.15, (1.1, .72), (.01, .5)), .08),                           # гибель: выдох уходит вниз
    snap=level(cut(load('behead3'), .09, .6, (.95, .9), (.001, .2)), .12))                              # хруст позвонка и всплеск
if __name__ == '__main__':
    out = {}
    for k, x in S.items():
        m = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '64k', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout; out[k] = base64.b64encode(m).decode(); print(f'{k}: {len(x) / SR:.2f} с, пик {abs(x).max():.2f}, {len(m) // 1024} КБ')
    open(HERE + '/../../crypt/js/spit-sound.js', 'w').write("// Собрано tools/plevun/zvuk.py — руками не править. Звуки Плевуна, mp3 внутри файла.\nSound.load({\n" + ',\n'.join(f"  {k}: '{v}'" for k, v in out.items()) + " });\n")
