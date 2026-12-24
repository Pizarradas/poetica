# 03 — Arquitectura de la escena y movimiento

## Capas de ejecución
1. HTML semántico y SYX 5.1.0 (`src/front/index.html`, `poetica.css`).
2. Lenis suaviza el scroll y comparte el ticker de GSAP.
3. ScrollTrigger normaliza el intervalo del story entre 0 y 1.
4. Timeline GSAP interpola objetivo, distancia, altura y FOV. El azimut se calcula como .12 − 2π × progreso, una vuelta completa continua.
5. Three.js reconstruye la cámara perspectiva, aplica poses de Rapier, anima engranajes, dibuja el papel.
6. WebGL renderiza en tiempo real; si no puede crear contexto, hay un proyector software de las mismas mallas y matrices. Su orden de pintado es aproximado.

## Geometría
`src/machine-path.js` define una CatmullRomCurve3 centrípeta con 11 puntos XYZ y 1200 divisiones de arco; radio del tubo .62 (unidades de escena). El renderer usa TubeGeometry de 220 segmentos y 48 lados. Las dos ramificaciones son curvas 3D a partir de las posiciones normalizadas .30 y .65.

`src/main.js` construye:
- Tolva abocinada, collarines, tubos transparentes, costillas y tornillos.
- Eje central, soportes, base, ruedas dentadas con agujeros y extrusión real.
- Dos cámaras selectoras con jaula, corona motriz, bridas y conductos de descarte.
- Dos depósitos transparentes.
- Fuelle de goma: curva Bézier cúbica, 100 segmentos axiales, 48 radiales, radio variable de .62 a .345 más cinco pliegues reales, normals y abrazaderas.
- Prensa, rodillos y papel 3D.

Materiales shader NPR: iluminación tonal según normal de vista, hatching de pantalla en grabado, contorno por backface expandida, aristas geométricas y Fresnel en el tubo. Los colores se resuelven desde los aliases semánticos de SYX con resolveColor.

## Storyboard y cámara
| Capítulo | Progreso | Objetivo (X,Y,Z) | Distancia | FOV |
|---|---:|---|---:|---:|
| Inicio | 0 | 0, .08, 0 | 15.2 | 43° |
| Letras | .17 | -1.85, 3, -.5 | 8.2 | 43° |
| Filtro I | .36 | .45, 1.25, -1.05 | 7.7 | 41° |
| Filtro II | .64 | 1.7, -1.05, 1.8 | 7.9 | 40° |
| Versos | .83 | -.75, -3.05, .25 | 7.0 | 36° |
| Poema | 1 | -1.43, -4.18, -.12 | 4.65 | 38° |

Al final, el centro orbital se aproxima al objetivo. El movimiento de azimut es continuo y no da marcha atrás salvo por scroll inverso. Los botones navegan al progreso exacto de cada capítulo. La perspectiva cambia con el aspect ratio; no se escala una imagen 2D. En exploración libre, arrastre, rueda o teclado (flechas y +/-); Escape vuelve al recorrido.

## Puntos de intervención
- Modificar estructura: machine-path.js (también regenerar clips).
- Cambiar geometría decorativa o material: main.js (build).
- Ajustar cámara: shots, render() y nearestShot (build).
- Ajustar paleta o UI: poetica.css, HTML (build).
