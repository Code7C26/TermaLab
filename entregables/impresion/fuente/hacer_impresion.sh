#!/bin/sh
# Genera los tres PDF de impresion/ a partir de los HTML de esta carpeta, con Chrome sin ventana.
# Uso: ./hacer_impresion.sh    (variable opcional CHROME con la ruta al ejecutable)
set -e
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PERFIL="$(mktemp -d)"

hacer() {
  "$CHROME" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=4000 \
    --user-data-dir="$PERFIL" --print-to-pdf="../$2" "file://$PWD/$1" 2>/dev/null
  echo "Listo: $2"
}

hacer credenciales.html "Credenciales_10,4x7,7cm.pdf"
hacer stickers.html "Hoja_de_stickers_A4.pdf"
hacer resumen.html "Resumen_del_producto.pdf"
rm -rf "$PERFIL"
