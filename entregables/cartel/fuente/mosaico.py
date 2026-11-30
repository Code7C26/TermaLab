"""Parte Cartel_TermaLab_A1.pdf en 8 hojas A4 apaisadas (2 columnas x 4 filas)
y genera la vista previa PNG. Uso: python3 mosaico.py   (necesita pymupdf)

Cada hoja lleva margen blanco, marcas de corte y la etiqueta "Fila x · Columna y".
Se recorta por las marcas y se pegan las 8 partes: el cartel armado mide
aproximadamente 54 x 76 cm (un 10 % menos que el A1, por los márgenes de la impresora).
"""
from pathlib import Path
import pymupdf

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / "Cartel_TermaLab_A1.pdf"
OUT = HERE.parent / "Cartel_TermaLab_A1_en_8_hojas_A4.pdf"
PREVIEW = HERE.parent / "Cartel_TermaLab_vista.png"
FONT = HERE.parent.parent / "fuentes" / "DMSans-Medium.ttf"

MM = 72 / 25.4
A4_W, A4_H = 297 * MM, 210 * MM          # apaisada
MARGIN = 10 * MM                          # margen blanco mínimo
COLS, ROWS = 2, 4
MARK = 5 * MM                             # largo de la marca de corte
GAP = 1.5 * MM                            # separación entre la imagen y la marca

src = pymupdf.open(SRC)
page = src[0]
W, H = page.rect.width, page.rect.height
tile_w, tile_h = W / COLS, H / ROWS
scale = min((A4_W - 2 * MARGIN) / tile_w, (A4_H - 2 * MARGIN) / tile_h)
img_w, img_h = tile_w * scale, tile_h * scale
x0, y0 = (A4_W - img_w) / 2, (A4_H - img_h) / 2

out = pymupdf.open()
for r in range(ROWS):
    for c in range(COLS):
        p = out.new_page(width=A4_W, height=A4_H)
        clip = pymupdf.Rect(c * tile_w, r * tile_h, (c + 1) * tile_w, (r + 1) * tile_h)
        target = pymupdf.Rect(x0, y0, x0 + img_w, y0 + img_h)
        p.show_pdf_page(target, src, 0, clip=clip)
        # marcas de corte en las cuatro esquinas
        for cx in (target.x0, target.x1):
            for cy in (target.y0, target.y1):
                dx = -1 if cx == target.x0 else 1
                dy = -1 if cy == target.y0 else 1
                p.draw_line((cx + dx * GAP, cy), (cx + dx * (GAP + MARK), cy), color=(0, 0, 0), width=0.5)
                p.draw_line((cx, cy + dy * GAP), (cx, cy + dy * (GAP + MARK)), color=(0, 0, 0), width=0.5)
        label = f"TermaLab · Fila {r + 1} de {ROWS} · Columna {c + 1} de {COLS} · recortar por las marcas y pegar"
        p.insert_text((target.x0 + MARK + 3 * MM, y0 - 3.2 * MM), label, fontsize=7,
                      fontname="dmsans", fontfile=str(FONT), color=(0.35, 0.35, 0.35))

out.save(OUT, garbage=4, deflate=True)
print(f"{OUT.name}: {len(out)} hojas, escala {scale:.4f}, cartel armado "
      f"{W * scale / MM / 10:.1f} x {H * scale / MM / 10:.1f} cm")

pix = page.get_pixmap(matrix=pymupdf.Matrix(1200 / H, 1200 / H), alpha=False)
pix.save(PREVIEW)
print(f"{PREVIEW.name}: {pix.width} x {pix.height} px")
