# Tipografía de POETICA: «Ruido y Verso»

`generar.py` tiene los parámetros; `glifos.py`, el dibujo de cada letra. Para cambiarla hace falta la skill
https://github.com/Pizarradas/syx--typography (entorno: `scripts/setup_env.sh`, necesita `uv`).

1. `SKILL=/ruta/a/la/skill python generar.py` — reescribe `sources/`.
2. `python $SKILL/scripts/build.py . --rapido` y `python $SKILL/scripts/verificar.py sources/RuidoyVerso.designspace --config verificar.json`.
3. `python $SKILL/scripts/web_export.py fonts/variable/RuidoyVerso-Regular.ttf -o web --slug ruido-y-verso`
4. Copia el TTF a `../src/fonts/ruido.ttf` y el WOFF2 a `../src/fonts/ruido-y-verso.woff2`.
5. En POETICA: `npm run fonts`, `python tipografia/idiomas.py` (compone los poemas), `npm run bake` (las letras caen con su silueta) y `npm run build`.

Los poemas de cada lengua y las fuentes de las escrituras no latinas: `../docs/POEMAS-E-IDIOMAS.md`.
