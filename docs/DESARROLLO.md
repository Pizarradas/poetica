# Desarrollo

## Comandos

| Comando | Qué hace |
|---|---|
| `npm start` | Sirve `dist/` en http://127.0.0.1:4173 (`PORT` lo cambia) |
| `npm run build` | Compila `src/` en `dist/` |
| `npm test` | `check` y `check:syx` |
| `npm run check` | Comprueba las caídas de los once poemas; `-- fr` comprueba uno |
| `npm run check:syx` | Comprueba clases y tokens contra SYX |
| `npm run check:dist` | Tras compilar, comprueba que `dist/` coincide con el commit |
| `npm run bake` | Repite las simulaciones; `-- fr ja` solo esas |
| `npm run fonts` | Convierte los TTF en contornos para Three.js |

Tras cambiar código, `npm run build` y recarga. Los ajustes están al principio de cada archivo, con nombre y explicación.

## Interfaz

Se construye con [SYX](https://github.com/Pizarradas/syx) 5.1.0. Las reglas son obligatorias y están en `AGENTS.md`; el vocabulario, en `SYX-VOCABULARY.md`. Las clases propias empiezan por `poetica-`.

## Física

Rapier simula las caídas fuera del navegador, siempre con el mismo resultado: el tubo, las piedras en sus cestas y los metales en el crisol. La página solo reproduce esas trayectorias. El guiado por el tubo lleva una fuerza de ayuda, así que no es gravedad pura.

Hay que repetir `npm run bake` si cambias un poema, la letra, el recorrido (`machine-path.js`), las piedras (`stone-types.js`) o los metales (`noble-types.js`).

## Blender

La geometría está en `blender/poetica.blend`, colección `MAQUINA`.

1. Edita la pieza. El código mueve las piezas **por su nombre** y asigna el material **por el nombre del rol** (`rol_metal`, `rol_accent`…): no los cambies.
2. En el editor de texto, ejecuta `EXPORTAR_POETICA.py` (Alt+P). Escribe `src/models/machine.glb`.
3. `npm run build`. Lo comprime en `dist/machine.bin`; sin este paso la web no cambia.

## Revisión antes de publicar

- `npm test` y `npm run build` sin errores.
- La obra entera, interpretada sola, y luego hacia atrás con el scroll.
- Pulsar POETICA y cambiar de lengua a mitad de la interpretación.
- Una lengua latina, una de derecha a izquierda (`?poema=ar`) y una de escritura no alfabética (`?poema=ja`).
- Móvil y movimiento reducido.

## Publicar

La obra se publica sola en https://pizarradas.github.io/poetica/ cada vez que llega a `main` un cambio en `dist/`. Lo hace `.github/workflows/pages.yml`, que sube esa carpeta tal cual: **ejecuta `npm run build` antes del commit** o la web no cambiará.

En cada push, `.github/workflows/comprobar.yml` pasa los tests, compila y avisa si `dist/` no corresponde a `src/`. No bloquea la publicación.

Requiere un ajuste una sola vez: en GitHub, Settings → Pages → Source: «GitHub Actions».

Las rutas son relativas, así que `dist/` sirve en cualquier otro alojamiento estático. Si cambia la dirección, actualízala en las etiquetas `og:` y `canonical` de `src/front/index.html`. La imagen al compartir es `src/front/compartir.jpg` (1200 × 630).
