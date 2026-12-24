# Arquitectura

Todo es función de un número, **p**, de 0 (ruido) a 1 (poema). Por eso la obra se puede recorrer hacia atrás. El tiempo solo mueve lo que está vivo sin avanzar: latido, vapor, reflejos, oleaje.

```mermaid
flowchart LR
  S[Scroll · Lenis] --> P[partitura.js<br/>scroll → p]
  P --> T[tension.js]
  P --> C[camara.js]
  P --> F[Caídas simuladas<br/>src/physics]
  T --> M[machine.js · heart.js]
  F --> L[lettering · stones · final]
  C --> B[backdrop.js]
  T --> B
  M & L & B --> R[main.js<br/>Three.js]
```

## Archivos de `src/`

| Archivo | Qué hace |
|---|---|
| `main.js` | Monta la escena, el selector y el bucle de dibujo |
| `partitura.js` | Ritmo: scroll, desenlace, rebobinado e interpretación automática |
| `camara.js` | Los planos y la trayectoria de la cámara |
| `tension.js` | Cuánto aprieta la máquina en cada punto |
| `machine.js`, `heart.js` | Materiales por rol, piezas móviles, vapor y corazón |
| `machine-path.js` | Curva del tubo, desvíos y reparto de letras |
| `lettering.js` | Estados de la letra dentro del tubo |
| `fluid.js`, `reaction.js`, `luz.js` | Sangre, tintas y luz interior del tubo |
| `stones.js`, `stone-types.js` | Letras descartadas, en piedra |
| `final.js`, `noble-types.js`, `pliego.js` | Metales, crisol, lingote, cofre y papel |
| `backdrop.js` | Mar de palabras en el domo |
| `sketch.js`, `trazo.js` | Contorno y dibujo de la máquina |
| `poema.js`, `poemas.json`, `idiomas/` | Poema en curso y textos compuestos |
| `modelo.js`, `nitidez.js` | Modelo comprimido y nitidez adaptable |
| `front/` | HTML y CSS, sobre SYX |

## Qué no se edita a mano

`dist/` (sale de `npm run build`), `src/physics/*.bin` (de `npm run bake`), `src/idiomas/` (de `tipografia/idiomas.py`) y `src/models/machine.glb` (de Blender).

## Casos especiales

- **Movimiento reducido**: seis láminas fijas en lugar de recorrido, y solo se dibuja cuando algo cambia.
- **Sin WebGL**: un dibujo en 2D de la misma escena, más simple y lento.
- **Fallo de red al cambiar de poema**: se queda el anterior y se avisa.
- **Lectores de pantalla**: el poema en curso está como texto en la página, con su idioma y dirección.
