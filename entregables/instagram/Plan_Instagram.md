# Instagram de TermaLab Cocina

Plan para abrir la cuenta y dejarla con dos filas completas (6 publicaciones) para la exposición final. Preparado el 30 de noviembre de 2026.

Qué hay hecho y qué no:

- **Hecho:** la cuenta es [@terma_lab](https://www.instagram.com/terma_lab/). El 30 de noviembre de 2026 se cargaron la foto de perfil y la biografía y se publicaron la 1, la 3 y la 5, con sus textos y textos alternativos. Las 11 imágenes diseñadas están en [`publicaciones/`](publicaciones/).
- **Falta:** poner el nombre y el enlace de la app desde el celular (la web de Instagram no deja editarlos), sacar 3 fotos (dos de la carcasa y una del kit), filmar el reel y publicar la 2, la 4 y la 6.

## Perfil

| Campo | Qué poner |
|---|---|
| Usuario | `terma_lab` (cuenta ya creada) |
| Nombre | `TermaLab Cocina \| Termómetro conectado`. Hoy dice "Termalab": se cambia desde el celular. |
| Foto | [`Foto_de_perfil.png`](Foto_de_perfil.png), 1080 × 1080. Instagram la recorta en círculo y el isotipo ya queda adentro con margen. |
| Enlace | `https://termalab.termalab-cocina.workers.dev/`. Todavía no está cargado: se agrega desde el celular. |

Biografía (140 de 150 caracteres):

```text
Termómetro conectado para horno 🌡️
Elegís la temperatura y el celular te avisa.
Proyecto educativo · App en español e inglés
Probala acá 👇
```

La foto usa el isotipo claro sobre el azul de los banners (`#0A2A52`), así el perfil combina con el cartel y el spot. La fuente está en [`fuente/foto-de-perfil.html`](fuente/foto-de-perfil.html).

## Las 6 publicaciones

Se alternan una imagen de fondo azul y una foto o video real. Como Instagram muestra primero lo último, el perfil queda en damero:

| | | |
|:---:|:---:|:---:|
| **6** foto del kit | **5** azul: precisión | **4** video: la papa |
| **3** azul: 4 pasos | **2** foto: carcasa | **1** azul: presentación |

Ese era el orden pensado, subiendo de la 1 a la 6. Como la 1, la 3 y la 5 ya están publicadas, al sumar la 2, la 4 y la 6 el perfil queda con la fila de fotos y video arriba y la fila azul abajo.

| Orden | Tema | Formato | Qué falta |
|---|---|---|---|
| 1 | Presentación | Imagen | Nada: publicada |
| 2 | La carcasa | Carrusel de 4 | Sacar 2 fotos |
| 3 | Cómo funciona en 4 pasos | Carrusel de 6 | Nada: publicada |
| 4 | La prueba de la papa | Reel de 20 s | Filmar en el ensayo de la demo |
| 5 | ¿Mide bien? | Imagen | Nada: publicada |
| 6 | Probalo vos | Carrusel de 2 | Sacar 1 foto |

Tamaños: imágenes y carruseles de 1080 × 1350 (vertical 4:5), reel de 1080 × 1920. La grilla del perfil recorta un poco los costados, así que el texto importante va centrado y con margen. Tipografía DM Sans ([`../fuentes/`](../fuentes/)) y los colores del cartel: azul `#0A2A52`, celeste `#03B7CB` y naranja `#FD7121`.

### 1. Presentación

- **Imagen:** [`1_presentacion.png`](publicaciones/1_presentacion.png). Es el banner de frente de mesa pasado a vertical: el logo, "Tu comida, en el punto justo" y el termómetro marcando 63 °C. No lleva el QR, porque en Instagram no se puede escanear desde el mismo celular.
- **Texto alternativo:** Logo de TermaLab y la frase "Tu comida, en el punto justo" sobre fondo azul, con un termómetro que marca 63 grados.

```text
Tu comida, en el punto justo. 🌡️

Somos TermaLab Cocina: un termómetro conectado para horno. Dejás la sonda en la comida, elegís la temperatura y el celular te avisa cuando llega, estés donde estés.

Lo hicimos nosotros de punta a punta: la electrónica, la app y la carcasa impresa en 3D.

👉 Probá la app desde el link de la bio. Sin módulo abre en modo demostración.

#termalab #termometrodecocina #proyectoescolar #esp32 #iot
```

### 2. La carcasa

- **Qué se ve:**
  1. Foto real de la carcasa v0.5 impresa, con el logo grabado en la tapa. **Falta sacarla.**
  2. [`2_carcasa_2_render.png`](publicaciones/2_carcasa_2_render.png): el modelo 3D de la v0.5, con el cartel "Render 3D".
  3. [`2_carcasa_3_concepto.png`](publicaciones/2_carcasa_3_concepto.png): el concepto de la v0.2, con el cartel "Imagen de concepto".
  4. Foto real de la caja abierta, con el ESP32 y el lector adentro. **Falta sacarla.**
- **Cuidado:** las dos fotos van verticales (4:5) para que el carrusel no se recorte. La imagen de concepto no es el producto, y ya lo dice.
- **Texto alternativo:** Carcasa impresa en 3D con el logo de TermaLab grabado en la tapa.

```text
La carcasa también se desarrolla. 🧡

Medimos las placas, diseñamos el espacio para los cables y corregimos la unión de la tapa hasta que cerró bien. La última versión suma el pulsador y el logo grabado.

En el carrusel: la pieza real, el modelo 3D y un concepto de las primeras versiones. Cada imagen dice cuál es.

¿Cuál te gusta más: el concepto o la que quedó?

#termalab #impresion3d #diseñodeproducto #esp32 #proyectoescolar
```

### 3. Cómo funciona en 4 pasos

- **Imágenes:** de [`3_como_funciona_1.png`](publicaciones/3_como_funciona_1.png) a [`3_como_funciona_6.png`](publicaciones/3_como_funciona_6.png), en ese orden.
  1. "TermaLab en 4 pasos" y "Deslizá".
  2. Paso 1: la sonda queda en la comida.
  3. Paso 2: el módulo queda afuera del horno.
  4. Paso 3: elegís la temperatura en el celular, con una captura real de la app.
  5. Paso 4: te avisa dos veces, con el texto que usan los avisos de la app.
  6. "El link está en la bio".
- **Cuidado:** la captura del paso 3 es de la app publicada en modo demostración, y la imagen lo dice. Si la app cambia, hay que capturarla de nuevo.
- **Texto alternativo:** Carrusel con los cuatro pasos de TermaLab: sonda en la comida, módulo afuera del horno, temperatura elegida en el celular y aviso al llegar.

```text
Así funciona TermaLab, en 4 pasos 👇

1. La sonda queda pinchada en la comida.
2. El módulo queda afuera del horno y manda la temperatura por Wi-Fi.
3. Elegís la temperatura desde el celular.
4. Te avisa cuando faltan 5 °C y cuando llega.

La app es una web instalable: no hay que bajarla de ninguna tienda y está en español e inglés. Probala desde el link de la bio.

#termalab #termometrodecocina #esp32 #iot #cocinaencasa
```

### 4. La prueba de la papa

Es la misma demostración del pitch, así que se filma en el ensayo. Celular vertical y apoyado en algo firme.

| Tiempo | Plano | Texto en pantalla |
|---|---|---|
| 0–3 s | Una mano abre la air fryer para mirar | ¿Cuántas veces abrís para ver si ya está? |
| 3–8 s | Se pincha la papa con la sonda; el módulo queda afuera | Sonda adentro, módulo afuera |
| 8–14 s | Celular: elegir 80 °C y "Empezar cocción"; la temperatura sube | Cámara rápida |
| 14–20 s | Llega el aviso al celular y suena el módulo | Listo: 80 °C |
| 20–23 s | Logo | Probá la app: link en la bio |

- **Cuidado:** el aviso tiene que ser el real, sin edición que simule que llegó. Se puede acelerar, pero avisándolo en pantalla.
- **Si no llegan a filmar:** publicar el spot animado ([`../video/Spot_TermaLab.mp4`](../video/Spot_TermaLab.mp4)), que ya está hecho. Es horizontal: subirlo entero, sin recortarlo a vertical.

```text
¿Otra vez abriendo para ver si ya está? 👀

Pinchamos una papa con la sonda, elegimos 80 °C y nos fuimos a hacer otra cosa. El aviso llegó solo al celular.

El módulo queda siempre afuera: adentro va solo la sonda.

Video real con nuestro prototipo. Lo aceleramos para que no dure lo que tarda una papa. 😅

#termalab #airfryer #termometrodecocina #esp32 #proyectoescolar
```

### 5. ¿Mide bien?

- **Imagen:** [`5_mide_bien.png`](publicaciones/5_mide_bien.png). Los dos resultados en grande, "1,2 °C" en agua con hielo y "98,5 °C" en agua hirviendo, y debajo "Las dos, dentro de ±2 °C". Si hay una foto de la sonda en el vaso con hielo, va como segunda imagen.
- **Cuidado:** solo están medidos el hielo y el agua hirviendo ([`PRUEBAS_DE_PRECISION.md`](../../docs/PRUEBAS_DE_PRECISION.md)). No decir que está probado en una cocción real.
- **Texto alternativo:** Resultados de la prueba de precisión: 1,2 grados en hielo y 98,5 grados en agua hirviendo, dentro de más o menos 2 grados.

```text
¿Mide bien? Lo probamos. 🧊🔥

En agua con hielo marcó 1,2 °C (tendría que dar 0). En agua hirviendo, 98,5 °C (tendría que dar 100). Las dos mediciones quedan dentro de los ±2 °C que nos pusimos como límite.

Un dato: en Córdoba, a unos 390 m de altura, el agua hierve cerca de 98,7 °C, así que la diferencia real es todavía menor.

#termalab #termometrodecocina #esp32 #ciencia #proyectoescolar
```

### 6. Probalo vos

- **Qué se ve:**
  1. Foto real del kit sobre una mesa: el módulo con su carcasa, la sonda y un celular con la app abierta. **Falta sacarla**, vertical (4:5).
  2. [`6_probalo_2.png`](publicaciones/6_probalo_2.png): "Probalo desde el link de la bio" y, chico, el QR de la app para quien lo vea en una computadora.
- **Texto alternativo:** El módulo de TermaLab con su carcasa, la sonda y un celular con la app abierta.

```text
¿Querés probar TermaLab? 📲

Abrí el link de la bio: sin módulo, la app funciona en modo demostración, con una lectura simulada.

Somos Oreste y Julián. Esto empezó este año como una idea y hoy es un prototipo que mide, avisa y se puede probar.

Gracias a quienes nos dieron una mano y nos hicieron devoluciones en el camino.

#termalab #proyectoescolar #esp32 #termometrodecocina #iot
```

## Cómo cambiar las imágenes

Todas salen de [`fuente/publicaciones.html`](fuente/publicaciones.html). Después de editar un texto o un color, se regeneran con Chrome instalado:

```bash
sh fuente/hacer_publicaciones.sh
```

## Historias

- **Destacadas:** cuatro grupos con la foto de perfil como portada: "Cómo se usa", "Demo", "Proceso" y "Expo".
- **Al subir todo:** compartir en historias la presentación y el reel, con el sticker de enlace a la app.
- **Para que respondan:** un sticker de encuesta con "¿Cuántas veces abrís el horno para ver si ya está?" (1 o 2, 3 a 5, más de 5). Sirve para mover la cuenta, no como dato de validación.
- **La encuesta de horno no va en esta cuenta.** [`ENCUESTA_HORNO.md`](../../docs/ENCUESTA_HORNO.md) pide no contar qué es TermaLab antes de responder, y quien llega desde el perfil ya lo sabe. Conviene pasarla por WhatsApp o desde las cuentas personales, sin mencionar el producto.

## Antes de publicar

- No mostrar la pestaña Cuenta, códigos ni claves de módulos.
- No decir que el módulo guarda las lecturas cuando se corta el Wi-Fi: el firmware nuevo todavía no se probó en el módulo.
- No publicar el precio como oferta. TermaLab no está a la venta y los $109.990 son un precio propuesto que falta validar.
- No prometer seguridad alimentaria: las temperaturas son una ayuda para cocinar.
- En fotos y videos, el módulo siempre afuera del horno o de la air fryer.
- Cargar el texto alternativo de cada publicación (Configuración avanzada → Accesibilidad).
