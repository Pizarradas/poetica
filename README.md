# POETICA

**Una máquina que convierte ruido en poesía.** Las letras caen en una tolva, se filtran, se funden como metal precioso y acaban en un cofre. Al abrirlo, sube un pliego con el poema.

### [Ver la obra →](https://pizarradas.github.io/poetica/)

[![Las letras entran por el tubo, late el corazón de la máquina, el metal se funde y sale el pliego con la Rima XXI de Bécquer](docs/imagenes/poetica.gif)](https://pizarradas.github.io/poetica/)

<sub>Resumen acelerado con la Rima XXI de Bécquer. La obra completa es un solo plano, sin cortes.</sub>

*An interactive web piece: a machine that melts loose letters down into a poem. Scroll drives it forwards and backwards. Eleven poems, each in its original language.*

## La idea

Un poema se escribe quitando. La máquina lo cuenta de forma literal: entra un montón de letras, dos filtros apartan las que sobran y solo lo elegido se convierte en metal, en lingote y, al final, en tinta.

## Decisiones de diseño

- **El scroll es el tiempo.** Toda la obra es función de un número que va de 0, el ruido, a 1, el poema. Por eso se puede recorrer hacia atrás en cualquier momento.
- **Un solo plano secuencia.** La cámara da una vuelta completa a la máquina mientras baja con las letras. No hay cortes ni zoom: una lente de 32° de principio a fin.
- **El color es solo para lo que cambia.** La máquina es un dibujo de grafito con contorno blanco. El color queda para las tintas, el corazón, la piedra y el metal.
- **Lo descartado también pesa.** Las letras que el poema no usa se vuelven piedra y caen en sus cestas. Las elegidas salen en oro, plata, oro rosa y platino.
- **Casi sin interfaz.** El nombre, el selector de lengua y una línea de avance.
- **Para todo el mundo.** Con movimiento reducido son seis láminas fijas, sin WebGL se dibuja en 2D y el poema está en la página como texto para lectores de pantalla.

| | | | |
|---|---|---|---|
| ![La máquina](docs/imagenes/1.jpg) | ![Entran las letras](docs/imagenes/2.jpg) | ![Primer filtro](docs/imagenes/3.jpg) | ![Segundo filtro](docs/imagenes/4.jpg) |
| ![El corazón](docs/imagenes/5.jpg) | ![La colada](docs/imagenes/6.jpg) | ![El lingote y el cofre](docs/imagenes/7.jpg) | ![El poema](docs/imagenes/8.jpg) |

## Cómo está hecha

- **Las caídas son física simulada** con Rapier fuera del navegador. La página solo reproduce las trayectorias, así que siempre salen igual, también al revés.
- **La máquina** está modelada en Blender y dibujada con shaders propios en Three.js. GSAP y Lenis llevan el ritmo.
- **La letra, «Ruido y Verso»**, se creó para la obra con [syx--typography](https://github.com/Pizarradas/syx--typography): el encargo y la dirección son míos; los glifos los dibujó un agente de IA, por código.
- **La interfaz y los colores** salen de [SYX](https://github.com/Pizarradas/syx), mi sistema de diseño. Los shaders leen los mismos tokens que el CSS.
- **La nitidez se adapta** al equipo: si no llega a tiempo, baja solo donde hace falta.

## Usarla

- **Scroll**: avanza o retrocede. Es reversible en todo momento.
- **Selector de lengua**: la máquina se apaga, se vacía y arranca con el nuevo poema, que se interpreta solo. Cualquier gesto de scroll la detiene.
- **POETICA**: rebobina hasta el principio.
- **Enlace directo**: `?poema=fr`. Sin él, se abre en el idioma del navegador si hay poema; si no, en español.

### En tu equipo

`dist/` ya está compilado. Con [Node.js](https://nodejs.org) instalado:

```bash
npm start
```

y abre http://127.0.0.1:4173. En Windows basta con doble clic en `ABRIR-POETICA.cmd`. No funciona abriendo `index.html` directamente: necesita un servidor.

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

## Licencia

El código es [MIT](LICENSE). La obra (máquina, imágenes, textos) y la tipografía «Ruido y Verso» tienen [todos los derechos reservados](LICENSE-OBRA.md).

© 2026 José Luis Pizarro Feo
