# Poemas e idiomas

La lista está en `src/poemas.json`. De ella salen el selector, las letras que entran en la máquina, el domo y el pliego.
Cada lengua se guarda en un solo archivo comprimido, `src/physics/<id>.bin`, que la página carga solo cuando se elige.
Cada opción es también un enlace: `?poema=fr`.

| Lengua | Poema | Autor | Letra |
|---|---|---|---|
| Español | Rima XXI | Bécquer | Ruido y Verso |
| English | The Tyger | Blake | Ruido y Verso |
| Français | Chanson d’automne | Verlaine | Ruido y Verso |
| Deutsch | Die Loreley | Heine | Ruido y Verso |
| Italiano | Inferno, canto I | Dante | Ruido y Verso |
| Português | Autopsicografia | Pessoa | Ruido y Verso |
| Русский | К *** | Пушкин | Playfair Display |
| العربية | واحرّ قلباه (un verso) | المتنبي | Amiri |
| हिन्दी | ढाई आखर प्रेम का | कबीर | Rozha One |
| 中文 | 静夜思 | 李白 | Noto Serif SC |
| 日本語 | いろは歌 | anónimo | Shippori Mincho |

Las cinco fuentes que no son propias tienen licencia SIL OFL (copias en `src/fonts/licencias/`).

## Cambiar o añadir un poema

1. Edita `src/poemas.json`: de 2 a 6 versos y, como mucho, unas 95 letras (más no caben en el crisol).
2. `python tipografia/idiomas.py <id>` compone los versos y saca los contornos. Necesita Python con `fonttools[woff] uharfbuzz skia-pathops`
   y la variable `FUENTES` con la carpeta de las fuentes no latinas (de github.com/google/fonts). Para una lengua latina la carpeta puede estar vacía.
3. `npm run bake -- <id>` simula las caídas. Si una letra no acaba en su sitio, vuelve a barajar hasta ocho veces.
   Si no lo consigue, baja `repetidas` (letras sobrantes) o `entrada` (segundos que dura la corriente) en la ficha del poema.
4. `npm run check` y `npm run build`.

El ritmo con que la obra se interpreta sola al elegir un poema está en `interpreta`, en `src/partitura.js`.
