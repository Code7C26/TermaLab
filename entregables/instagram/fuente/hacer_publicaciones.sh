#!/bin/sh
# Genera los PNG de ../publicaciones a partir de publicaciones.html, con Chrome sin ventana.
#
# Uso:  sh hacer_publicaciones.sh
# Variable opcional: CHROME (ruta al ejecutable de Chrome).
#
# El nombre de cada archivo empieza con el número de publicación y, en los
# carruseles, sigue con el orden de la imagen dentro del carrusel.

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$DIR/../publicaciones"
PERFIL="${TMPDIR:-/tmp}/termalab-chrome-instagram"
mkdir -p "$OUT"

while read -r id nombre; do
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=1080,1350 --virtual-time-budget=4000 --user-data-dir="$PERFIL" \
    --screenshot="$OUT/$nombre.png" "file://$DIR/publicaciones.html#$id" >/dev/null 2>&1
  echo "Listo: $nombre.png"
done <<LISTA
p1 1_presentacion
p2-2 2_carcasa_2_render
p2-3 2_carcasa_3_concepto
p3-1 3_como_funciona_1
p3-2 3_como_funciona_2
p3-3 3_como_funciona_3
p3-4 3_como_funciona_4
p3-5 3_como_funciona_5
p3-6 3_como_funciona_6
p5 5_mide_bien
p6-2 6_probalo_2
LISTA
