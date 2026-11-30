"""Arma la línea de tiempo, los subtítulos y el audio del video tutorial en inglés.

Lee los audios de ../audios y tiempos.json (dónde empieza y termina la voz de cada
audio y en qué segundo dice cada palabra). Deja:
  - linea_de_tiempo.js: lo que lee tutorial.html para saber qué mostrar en cada momento
  - ../Video_tutorial_ingles.srt: los subtítulos en español
  - la mezcla de audio en la carpeta temporal (la usa grabar_video.cjs)

Uso:  FFMPEG=/ruta/a/ffmpeg python3 armar_video.py
"""
import json
import os
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
AUDIOS = HERE.parent / "audios"
SRT = HERE.parent / "Video_tutorial_ingles.srt"
MIX = Path(tempfile.gettempdir()) / "termalab_tutorial_audio.wav"
MUSIC = HERE / "musica_fondo.m4a"
MUSIC_DB = -15  # volumen de la música respecto de como la deja musica.py
FFMPEG = os.environ.get("FFMPEG", "ffmpeg")

INTRO = 1.2   # segundos de logo antes de la primera frase
PRE = 0.2     # aire antes de cada frase
POST = 0.3    # aire después de cada frase
GAP = 0.35    # silencio entre frases
OUTRO = 3.0   # cierre en pantalla después de la última frase

# Cada frase: su audio, los carteles de subtítulo (texto, índice de la palabra en
# inglés donde empieza) y los momentos que usa la animación (nombre, índice de palabra).
LINES = [
    ("01 Oreste.m4a", [("¡Hola! Somos Oreste y Julián, y esto es TermaLab Cocina,", 0),
                       ("un termómetro conectado para tu horno.", 11)],
     {"title": 7, "tagline": 11}),
    ("02 Julián.m4a", [("La sonda va en la comida y el módulo queda afuera del horno,", 0),
                       ("y el celular te avisa cuando está lista.", 12)],
     {"probe": 0, "module": 6, "phone": 12}),
    ("03 Oreste.m4a", [("Primero, escaneá el código QR para abrir la app.", 0),
                       ("No hace falta ninguna tienda.", 9),
                       ("En iPhone, tocá Compartir y después Agregar a inicio.", 13)],
     {"qr": 0, "store": 9, "iphone": 13}),
    ("04 Julián.m4a", [("Después, andá a “Account”, escribí el código de tu módulo", 0),
                       ("y tocá “Pair”.", 8),
                       ("Cuando dice “Module online”, ya está conectado.", 11)],
     {"account": 0, "code": 4, "pair": 8, "online": 11}),
    ("05 Oreste.m4a", [("Luego, en “Alerts on this phone”, tocá “Turn on”", 0),
                       ("y permití las notificaciones.", 9),
                       ("Te llegan los avisos aunque la app esté cerrada.", 12)],
     {"row": 0, "button": 6, "allow": 9, "closed": 12}),
    ("06 Julián.m4a", [("Ahora andá a “Measure”. Elegí un tipo de comida, como pollo,", 0),
                       ("o poné tu propio objetivo. Después tocá “Start cooking”.", 11)],
     {"measure": 0, "food": 4, "target": 11, "start": 16}),
    ("07 Oreste.m4a", [("Ves la temperatura, cuántos grados faltan", 0),
                       ("y cuántos minutos, más o menos.", 10),
                       ("Cinco grados antes del objetivo, te llega un primer aviso.", 15)],
     {"temp": 0, "left": 5, "minutes": 10, "near": 15, "banner": 19}),
    ("08 Julián.m4a", [("Cuando la comida está lista, el módulo suena", 0),
                       ("y te llega una notificación al celular.", 8),
                       ("Apretá el botón del módulo para apagar el sonido.", 14)],
     {"ready": 0, "beep": 6, "banner": 8, "press": 14, "quiet": 21}),
    ("09 Oreste.m4a", [("Tocá “Finish cooking” cuando termines.", 0),
                       ("Y si se corta el Wi-Fi, el módulo suena igual a tiempo.", 6)],
     {"finish": 0, "wifi": 6, "beep": 15}),
    ("10 Julián.m4a", [("¿Todavía no tenés el módulo?", 0),
                       ("Probá ahora el modo demostración.", 3)],
     {"nomodule": 0, "demo": 3}),
    ("11 Los dos.m4a", [("No abras el horno.", 0),
                        ("¡Abrí TermaLab!", 4)],
     {"dont": 0, "open": 4}),
]


def srt_time(seconds):
    ms = int(round(seconds * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    timing = json.loads((HERE / "tiempos.json").read_text(encoding="utf-8"))
    t = INTRO
    lines, clips = [], []
    for number, (name, cards, cues) in enumerate(LINES, start=1):
        info = timing[name]
        voice_in, voice_out = info["voz"]
        seg_in = max(0.0, voice_in - PRE)
        seg_out = min(info["dur"], voice_out + POST)
        offset = t
        to_global = lambda local: round(offset + (local - seg_in), 3)
        words = info["palabras"]
        line = {
            "n": number,
            "start": round(offset, 3),
            "end": round(offset + seg_out - seg_in, 3),
            "voiceStart": to_global(voice_in),
            "voiceEnd": to_global(voice_out),
            "cues": {key: to_global(words[index][1]) for key, index in cues.items()},
            "cards": [],
        }
        for k, (text, index) in enumerate(cards):
            start = line["voiceStart"] if k == 0 else to_global(words[index][1]) - 0.1
            line["cards"].append({"text": text, "start": round(start, 3)})
        for k, card in enumerate(line["cards"]):
            following = line["cards"][k + 1]["start"] if k + 1 < len(line["cards"]) else line["voiceEnd"] + 0.45
            card["end"] = round(following, 3)
        lines.append(line)
        clips.append((AUDIOS / name, seg_in, seg_out, offset))
        t = line["end"] + GAP
    duration = round(lines[-1]["end"] + OUTRO, 3)

    shots = json.loads((HERE / "capturas" / "cajas.json").read_text(encoding="utf-8"))["shots"]
    timeline = {"duration": duration, "intro": INTRO, "lines": lines, "boxes": shots}
    (HERE / "linea_de_tiempo.js").write_text(
        "// Generado por armar_video.py: no editar a mano.\nwindow.TL = "
        + json.dumps(timeline, ensure_ascii=False, indent=1)
        + ";\n",
        encoding="utf-8",
    )

    cards = [c for line in lines for c in line["cards"]]
    SRT.write_text(
        "\n".join(
            f"{i}\n{srt_time(c['start'])} --> {srt_time(c['end'])}\n{c['text']}\n"
            for i, c in enumerate(cards, start=1)
        ),
        encoding="utf-8",
    )

    # Mezcla: cada frase recortada, nivelada y ubicada en su segundo.
    args = [FFMPEG, "-y", "-v", "error"]
    for path, _, _, _ in clips:
        args += ["-i", str(path)]
    chains = []
    for i, (_, seg_in, seg_out, offset) in enumerate(clips):
        length = seg_out - seg_in
        delay = int(round(offset * 1000))
        chains.append(
            f"[{i}:a]atrim={seg_in:.3f}:{seg_out:.3f},asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,"
            f"highpass=f=75,loudnorm=I=-18:TP=-2:LRA=7,aresample=48000,"
            f"afade=t=in:d=0.04,afade=t=out:st={max(0, length - 0.12):.3f}:d=0.12,"
            f"adelay={delay}[a{i}]"
        )
    mix = "".join(f"[a{i}]" for i in range(len(clips)))
    if MUSIC.exists():
        # Música de fondo (musica.py): baja, y baja todavía más mientras alguien habla.
        args += ["-i", str(MUSIC)]
        # La voz se alarga con silencio hasta el final: si no, la música se cortaría con la última frase.
        chains.append(
            f"{mix}amix=inputs={len(clips)}:normalize=0,apad=whole_dur={duration:.3f},"
            f"pan=stereo|c0=c0|c1=c0,asplit=2[voz][sc]"
        )
        chains.append(f"[{len(clips)}:a]aresample=48000,volume={MUSIC_DB}dB[mus]")
        chains.append("[mus][sc]sidechaincompress=threshold=0.03:ratio=3:attack=40:release=500[fondo]")
        chains.append(f"[voz][fondo]amix=inputs=2:normalize=0,alimiter=limit=0.89,apad=whole_dur={duration:.3f}[out]")
    else:
        chains.append(
            f"{mix}amix=inputs={len(clips)}:normalize=0,"
            f"alimiter=limit=0.89,apad=whole_dur={duration:.3f},pan=stereo|c0=c0|c1=c0[out]"
        )
    args += ["-filter_complex", ";".join(chains), "-map", "[out]", "-t", f"{duration:.3f}",
             "-ar", "48000", "-c:a", "pcm_s16le", str(MIX)]
    subprocess.run(args, check=True)

    print(f"Duración: {duration:.1f} s ({int(duration // 60)}:{int(duration % 60):02d})")
    print(f"Subtítulos: {len(cards)} carteles en {SRT.name}")
    print(f"Audio: {MIX}")


if __name__ == "__main__":
    main()
