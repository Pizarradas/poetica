# POETICA — entrega del prototipo

**Versión de referencia:** 7, 24 de diciembre de 2026.  
**Proyecto de José Luis Pizarro.**

Una instalación escultórica digital: las letras entran en una máquina tubular, pasan por dos filtros y se materializan en un poema. Three.js, Rapier, GSAP, ScrollTrigger, Lenis y SYX.

## Abrir en Windows (sin instalar las dependencias del proyecto)

1. Extrae POETICA.zip en tu Escritorio. Deja intacta la estructura de la carpeta POETICA.
2. Si tienes Node.js, haz doble clic en `ABRIR-POETICA.cmd`.
3. Abre http://127.0.0.1:4173/ en Chrome o Edge. No abras index.html mediante file://.
4. Mantén la consola abierta mientras navegas. Ctrl+C detiene el servidor.

Alternativa, desde una terminal dentro de POETICA: `node scripts/serve-dist.mjs`.
El servidor usa únicamente la interfaz local de tu ordenador. Si no tienes Node, puedes servir `dist/` con cualquier servidor estático, por ejemplo Live Server de VS Code.

## Editar en Cursor o VS Code

Abre la carpeta POETICA, no la carpeta dist. Necesitas Node.js y npm. El entorno de referencia utilizó Node 24.24.0 y npm 11.21.3; no se ha probado con versiones anteriores.

```bash
npm ci
npm run check
npm run check:syx
npm run build
node scripts/serve-dist.mjs
```

Refresca el navegador tras cada compilación. No se incluye node_modules para evitar una copia dependiente de la plataforma. El build ya preparado en dist funciona sin npm ci y no necesita CDN.

## Qué contiene

- `src/`: código editable, tipografías 3D y clips físicos.
- `dist/`: versión web compilada, fuentes web, SYX y licencias.
- `scripts/`: generación de tipografías, simulación, validación, compilación y servidor local.
- `docs/`: proceso creativo, branding, arquitectura, guía de Blender/Three.js, validación y próximos pasos.
- `licenses/`: avisos de licencia de las dependencias disponibles localmente.
- `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `SYX-VOCABULARY.md`: contrato de consumo de SYX y contexto para asistentes de código.
- `package.json`, `package-lock.json`: dependencias reproducibles.

## Orden de lectura

1. [Proceso y decisiones](01-PROCESO.md)
2. [Branding y dirección artística](02-BRANDING.md)
3. [Arquitectura de la escena y movimiento](03-ARQUITECTURA.md)
4. [Simulación, filtrado y composición](04-FISICAS.md)
5. [Desarrollo, SYX y Blender](05-DESARROLLO.md)
6. [Validación y límites](06-VALIDACION.md)
7. [Fuentes y licencias](../LICENCIAS.md)

La entrega está desacoplada del alojamiento privado: no incluye credenciales, historial .git ni el manifiesto con identificador de despliegue. El README original se conserva como registro histórico; esta guía describe el estado actual.
