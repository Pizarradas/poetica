# Luz interior y rendimiento

## Luz del tubo (`src/luz.js`)
Se pinta en la pared del fondo del tubo, detrás de todo lo que fluye: no puede tapar las letras, las tintas ni la sangre.
Sigue la posición real de cada letra, se aviva en los filtros y usa las mismas tintas que las reacciones.
Los ajustes están arriba del archivo: `fuerza` (0 = apagada), `letras`, `corriente`, `filtro`, `canto`, `estela` y `pulso`.

## Rendimiento
- `src/nitidez.js`: si el equipo no llega a tiempo, baja la densidad de píxeles solo en la zona que lo necesita (tubo o papel)
  y la recupera si después va sobrado. Nunca baja de un píxel por punto de pantalla.
- `src/modelo.js`: el modelo viaja empaquetado en `dist/machine.bin`. La fuente sigue siendo `src/models/machine.glb`;
  `npm run build` lo empaqueta. Al exportar de Blender no cambia nada.
- Los materiales se compilan antes del primer fotograma, sin bloquear la página.
- Con movimiento reducido solo se dibuja cuando algo cambia.
- Al publicar, activa la compresión (gzip o brotli) en el servidor: `app.js` pasa de unos 940 KB a unos 280 KB.
