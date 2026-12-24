# POETICA

Una máquina que convierte ruido en poesía. Las letras caen en una tolva, se filtran, se funden como metal precioso y acaban en un cofre. Al abrirlo, sube un pliego con el poema.

Es una obra web interactiva: el scroll mueve la máquina, hacia delante y hacia atrás. Funciona con once poemas en su lengua original.

![La fundición: el metal cae por la criba en la lingotera](docs/imagenes/6.jpg)

| | | | |
|---|---|---|---|
| ![La máquina](docs/imagenes/1.jpg) | ![Entran las letras](docs/imagenes/2.jpg) | ![Primer filtro](docs/imagenes/3.jpg) | ![Segundo filtro](docs/imagenes/4.jpg) |
| ![El corazón](docs/imagenes/5.jpg) | ![La colada](docs/imagenes/6.jpg) | ![El lingote y el cofre](docs/imagenes/7.jpg) | ![El poema](docs/imagenes/8.jpg) |

## Verla

**[pizarradas.github.io/poetica](https://pizarradas.github.io/poetica/)**

También en tu equipo: `dist/` ya está compilado. Con [Node.js](https://nodejs.org) instalado:

```bash
npm start
```

y abre http://127.0.0.1:4173. En Windows basta con doble clic en `ABRIR-POETICA.cmd`. No funciona abriendo `index.html` directamente: necesita un servidor.

- **Scroll**: avanza o retrocede. Es reversible en todo momento.
- **Selector de lengua**: la máquina se apaga, se vacía y arranca con el nuevo poema, que se interpreta solo. Cualquier gesto de scroll la detiene.
- **POETICA**: rebobina hasta el principio.
- **Enlace directo**: `?poema=fr`. Sin él, se abre en el idioma del navegador si hay poema; si no, en español.

## Trabajar en ella

```bash
npm ci
npm run build     # compila dist/
npm test          # comprueba las simulaciones y el uso de SYX
```

Probado con Node 24.

## Documentación

| Guía | Para qué |
|---|---|
| [Narrativa y cámara](docs/NARRATIVA-Y-CAMARA.md) | Los ocho planos, el ritmo y las reglas de movimiento |
| [Dirección de arte](docs/DIRECCION-DE-ARTE.md) | Qué lleva color, cómo se dibuja la máquina, qué evitar |
| [Arquitectura](docs/ARQUITECTURA.md) | Cómo encajan las piezas y qué hace cada archivo |
| [Fondo](docs/FONDO.md) | El mar de palabras y cómo reacciona |
| [Luz y rendimiento](docs/LUZ-Y-RENDIMIENTO.md) | La luz del tubo y la nitidez adaptable |
| [Poemas e idiomas](docs/POEMAS-E-IDIOMAS.md) | Los once poemas y cómo añadir otro |
| [Desarrollo](docs/DESARROLLO.md) | Comandos, física, Blender, comprobaciones y publicación |
| [Licencias](docs/LICENCIAS.md) | Licencias del proyecto, dependencias y fuentes |

## Hecha con

[Three.js](https://threejs.org), [GSAP](https://gsap.com), [Lenis](https://github.com/darkroomengineering/lenis), [Rapier](https://rapier.rs), [SYX](https://github.com/Pizarradas/syx) y Blender. La letra, «Ruido y Verso», está dibujada para esta obra.

## Licencia

El código es [MIT](LICENSE). La obra (máquina, imágenes, textos) y la tipografía «Ruido y Verso» tienen [todos los derechos reservados](LICENSE-OBRA.md).

© 2026 José Luis Pizarro Feo
