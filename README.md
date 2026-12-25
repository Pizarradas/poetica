# POETICA

**A machine that turns noise into poetry.** Letters fall into a hopper, get filtered, melt like precious metal and end up in a chest. Open it, and a sheet rises with the poem.

### [View the piece →](https://pizarradas.github.io/poetica/)

[![Letters enter through the tube, the machine's heart beats, the metal melts and the sheet comes out with Bécquer's Rima XXI](docs/imagenes/poetica.gif)](https://pizarradas.github.io/poetica/)

<sub>Sped-up summary with Bécquer's Rima XXI. The full piece is a single shot, with no cuts.</sub>

*An interactive web piece driven by scroll, forwards and backwards. Eleven poems, each in its original language.*

## The idea

A poem is written by taking away. The machine tells that literally: a heap of letters goes in, two filters set aside the ones that aren't needed, and only what is chosen becomes metal, then an ingot and, finally, ink.

## Design decisions

- **Scroll is time.** The whole piece is a function of one number that runs from 0, the noise, to 1, the poem. That's why you can go backwards at any point.
- **One continuous shot.** The camera makes a full turn around the machine as it descends with the letters. No cuts, no zoom: a 32° lens from start to finish.
- **Colour is only for what changes.** The machine is a graphite drawing with a white outline. Colour is kept for the inks, the heart, the stone and the metal.
- **What's discarded has weight too.** Letters the poem doesn't use turn to stone and fall into their baskets. The chosen ones come out in gold, silver, rose gold and platinum.
- **Almost no interface.** The name, the language selector and a progress line.
- **For everyone.** With reduced motion it becomes six still plates, without WebGL it is drawn in 2D, and the poem is on the page as text for screen readers.

| | | | |
|---|---|---|---|
| ![The machine](docs/imagenes/1.jpg) | ![The letters enter](docs/imagenes/2.jpg) | ![First filter](docs/imagenes/3.jpg) | ![Second filter](docs/imagenes/4.jpg) |
| ![The heart](docs/imagenes/5.jpg) | ![The pour](docs/imagenes/6.jpg) | ![The ingot and the chest](docs/imagenes/7.jpg) | ![The poem](docs/imagenes/8.jpg) |

## How it's made

- **The falls are simulated physics**, computed with Rapier outside the browser. The page only plays back the trajectories, so they always come out the same, in reverse too.
- **The machine** is modelled in Blender and drawn with custom shaders in Three.js. GSAP and Lenis set the pace.
- **The typeface, "Ruido y Verso"** (Noise and Verse), was created for the piece with [syx--typography](https://github.com/Pizarradas/syx--typography): the brief and the direction are mine; the glyphs were drawn by an AI agent, in code.
- **The interface and colours** come from [SYX](https://github.com/Pizarradas/syx), my design system. The shaders read the same tokens as the CSS.
- **Sharpness adapts** to the device: if it can't keep up, it drops only where needed.

## Using it

- **Scroll**: moves forwards or backwards. Reversible at any time.
- **Language selector**: the machine shuts down, empties and starts again with the new poem, which plays by itself. Any scroll gesture stops it.
- **POETICA**: rewinds to the beginning.
- **Direct link**: `?poema=fr`. Without it, the piece opens in the browser's language if there is a poem for it; otherwise, in Spanish.

### On your machine

`dist/` is already built. With [Node.js](https://nodejs.org) installed:

```bash
npm start
```

then open http://127.0.0.1:4173. On Windows, just double-click `ABRIR-POETICA.cmd`. Opening `index.html` directly won't work: it needs a server.

## Working on it

```bash
npm ci
npm run build     # builds dist/
npm test          # checks the simulations and the use of SYX
```

Tested with Node 24.

## Documentation

The guides are written in Spanish.

| Guide | What it covers |
|---|---|
| [Narrative and camera](docs/NARRATIVA-Y-CAMARA.md) | The eight shots, the pacing and the rules of movement |
| [Art direction](docs/DIRECCION-DE-ARTE.md) | What gets colour, how the machine is drawn, what to avoid |
| [Architecture](docs/ARQUITECTURA.md) | How the pieces fit together and what each file does |
| [Background](docs/FONDO.md) | The sea of words and how it reacts |
| [Light and performance](docs/LUZ-Y-RENDIMIENTO.md) | The light in the tube and adaptive sharpness |
| [Poems and languages](docs/POEMAS-E-IDIOMAS.md) | The eleven poems and how to add another |
| [Development](docs/DESARROLLO.md) | Commands, physics, Blender, checks and publishing |
| [Licences](docs/LICENCIAS.md) | Licences for the project, dependencies and fonts |

## Licence

The code is [MIT](LICENSE). The artwork (machine, images, texts) and the "Ruido y Verso" typeface are [all rights reserved](LICENSE-OBRA.md).

© 2026 José Luis Pizarro Feo
