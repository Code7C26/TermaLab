"""Música de fondo original para el video tutorial (sintetizada acá, sin derechos de terceros).

Acordes suaves (Fa maj7 – La m7 – Re m9 – Si♭ maj7) a 80 pulsos por minuto, con un
colchón de acordes, notas sueltas tipo piano eléctrico, un bajo y reverberación.
Dura lo mismo que el video y termina en Fa.

Uso:  FFMPEG=/ruta/a/ffmpeg python3 musica.py     (necesita numpy)
Deja musica_fondo.m4a al lado de este archivo.
"""
import os
import subprocess
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE / "musica_fondo.m4a"
FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
SR = 48_000
DURATION = float(os.environ.get("DURACION", "90.212"))
BPM = 80
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# Acordes en MIDI (colchón en la octava 3-4) y la fundamental para el bajo.
CHORDS = [
    ("Fmaj7", [53, 57, 60, 64], 41),       # Fa La Do Mi, bajo Fa
    ("Am7", [55, 57, 60, 64], 45),         # Sol La Do Mi, bajo La
    ("Dm9", [50, 53, 57, 60, 64], 38),     # Re Fa La Do Mi, bajo Re
    ("Bbmaj7", [53, 57, 62, 65], 46),      # Fa La Re Fa, bajo Si♭
]
# Notas del arpegio (octava 5) para cada acorde.
ARP = {
    "Fmaj7": [72, 76, 79, 76],
    "Am7": [72, 76, 79, 81],
    "Dm9": [74, 77, 81, 76],
    "Bbmaj7": [74, 77, 81, 77],
}

n = int(DURATION * SR)
t = np.arange(n) / SR
left = np.zeros(n)
right = np.zeros(n)


def envelope(length, attack, release):
    env = np.ones(length)
    a = min(length, int(attack * SR))
    r = min(length - a, int(release * SR))
    if a:
        env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if r:
        env[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return env


def add(start, signal_l, signal_r):
    i = max(0, int(start * SR))
    if i >= n:
        return
    j = min(n, i + len(signal_l))
    left[i:j] += signal_l[: j - i]
    right[i:j] += signal_r[: j - i]


bars = int(np.ceil(DURATION / BAR))
for b in range(bars):
    start = b * BAR
    last = b == bars - 1
    name, notes, root = CHORDS[0] if last else CHORDS[b % 4]
    length = (BAR + 1.6) if not last else (DURATION - start)
    k = np.arange(int(length * SR)) / SR

    # Colchón: tres osciladores apenas desafinados por nota, distinto en cada canal.
    env = envelope(len(k), 1.1, 1.6 if not last else min(3.0, length * 0.6))
    for note in notes:
        f = hz(note)
        pad_l = sum(np.sin(2 * np.pi * f * (1 + d) * k + p) * w
                    for d, p, w in ((-0.0025, 0.0, 1.0), (0.0018, 1.3, 0.7), (0.0, 2.1, 0.25)))
        pad_r = sum(np.sin(2 * np.pi * f * (1 + d) * k + p) * w
                    for d, p, w in ((0.0025, 0.4, 1.0), (-0.0016, 2.2, 0.7), (0.0, 0.9, 0.25)))
        # un poco de segundo armónico para que no suene a tono puro
        pad_l += 0.12 * np.sin(2 * np.pi * 2 * f * k + 0.5)
        pad_r += 0.12 * np.sin(2 * np.pi * 2 * f * k + 1.7)
        add(start, 0.05 * pad_l * env, 0.05 * pad_r * env)

    # Bajo: la fundamental, redonda y suave.
    benv = envelope(len(k), 0.25, 1.2 if not last else min(3.0, length * 0.6))
    bass = np.sin(2 * np.pi * hz(root) * k) + 0.18 * np.sin(2 * np.pi * 2 * hz(root) * k)
    add(start, 0.07 * bass * benv, 0.07 * bass * benv)

    # Notas sueltas tipo piano eléctrico: una por pulso, con alguna que se saltea.
    if not last:
        for beat, note in enumerate(ARP[name]):
            if rng.random() < 0.18 and beat != 0:
                continue
            f = hz(note)
            m = np.arange(int(2.4 * SR)) / SR
            decay = np.exp(-m / 0.55)
            tone = (np.sin(2 * np.pi * f * m) + 0.35 * np.sin(2 * np.pi * 2 * f * m) * np.exp(-m / 0.25)
                    + 0.08 * np.sin(2 * np.pi * 3 * f * m) * np.exp(-m / 0.12))
            tone *= decay * envelope(len(m), 0.006, 0.3)
            vel = 0.028 * (0.8 + 0.4 * rng.random())
            pan = 0.35 * np.sin(beat * 1.7 + b)
            add(start + beat * BEAT + rng.normal(0, 0.006), vel * tone * (1 - pan), vel * tone * (1 + pan))

# Reverberación: ruido que se apaga (distinto en cada canal), mezcla al 30 %.
ir_len = int(2.2 * SR)
ir_t = np.arange(ir_len) / SR
ir_l = rng.normal(0, 1, ir_len) * np.exp(-ir_t / 0.55)
ir_r = rng.normal(0, 1, ir_len) * np.exp(-ir_t / 0.55)
ir_l /= np.sqrt(np.sum(ir_l ** 2))
ir_r /= np.sqrt(np.sum(ir_r ** 2))


def convolve(x, h):
    size = 1 << int(np.ceil(np.log2(len(x) + len(h))))
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(h, size), size)
    return y[: len(x)]


wet_l, wet_r = convolve(left, ir_l), convolve(right, ir_r)
left = 0.72 * left + 0.3 * wet_l
right = 0.72 * right + 0.3 * wet_r

# Un poco más opaco (pasabajos suave de un polo) para que no compita con la voz.
def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(0, len(x), 4096):
        block = x[i:i + 4096]
        out = np.empty_like(block)
        for j, v in enumerate(block):
            acc = (1 - a) * v + a * acc
            out[j] = acc
        y[i:i + 4096] = out
    return y


left, right = lowpass(left, 5200), lowpass(right, 5200)

# Entrada y salida suaves.
fade_in = int(1.5 * SR)
fade_out = int(3.0 * SR)
for ch in (left, right):
    ch[:fade_in] *= np.linspace(0, 1, fade_in) ** 2
    ch[-fade_out:] *= np.linspace(1, 0, fade_out) ** 2

stereo = np.stack([left, right], axis=1)
stereo *= 0.5 / np.max(np.abs(stereo))  # pico en −6 dBFS; el volumen final se fija en la mezcla
pcm = (stereo * 32767).astype("<i2").tobytes()
subprocess.run(
    [FFMPEG, "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
     "-c:a", "aac", "-b:a", "160k", str(OUT)],
    input=pcm, check=True,
)
print(f"Listo: {OUT.name} ({DURATION:.1f} s)")
