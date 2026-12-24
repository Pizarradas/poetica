# 05 — Desarrollo, SYX y conexión con Blender

## SYX como base
- Paquete real `syx-design-system@5.1.0`, bundle example-02 y tokens semánticos.
- Web: layout-grid, layout-cluster, layout-stack, atom-btn, atom-progress y syx-sr-only. El canvas y overlays fijos son clases propias poetica-*.
- CSS usa capas SYX y @layer syx.app; semánticos → aliases POETICA → reglas y shader. No crear clases SYX inventadas.
- `AGENTS.md` y `SYX-VOCABULARY.md` contienen los contratos y vocabulario fijados. `CLAUDE.md` y `GEMINI.md` apuntan a dicho contrato.
- Documentación de SYX: https://pizarradas.github.io/syx/docs.html
- Repositorio: https://github.com/Pizarradas/syx
- `npm run check:syx` es el control previo a cada cambio.
- Para evitar inconsistencias, editar src/front y no dist a mano.

## Dependencias
| Paquete | Versión instalada |
|---|---|
| Three.js | 0.180.0 |
| GSAP / ScrollTrigger | 3.13.0 |
| Lenis | 1.3.11 |
| Rapier 3D compat | 0.18.1 |
| SYX | 5.1.0 |
| esbuild | 0.25.9 |
| @fontsource/bodoni-moda | 5.2.6 |
| @fontsource/space-grotesk | 5.2.10 |

npm ci respeta el lock. La entrega estática no necesita conexión a un servicio externo, no usa CDN ni API. Node sirve el build localmente; para editar, instalar dependencias requiere acceso al registro correspondiente.

## Blender (siguiente etapa, aún no implementada)
El prototipo utiliza geometría procedural Three.js. Esta entrega no incluye un archivo .blend ni GLB porque todavía no se modeló la máquina en Blender. Para pasar a producción:
1. Crear un archivo Blender con escena maestra y colecciones por módulo: intake, main tube, selector A/B, collectors, transmission, bellows, press.
2. Definir escala, ejes, pivotes y puntos de conexión; usar una unidad de escena consistente. Blender Z arriba → glTF Y arriba. Revisar la orientación en Three.js.
3. Modelar conductos mediante curvas y perfiles, bridas y fuelle con geometría real; conservar siluetas limpias.
4. Nombrar piezas y pivotes que requieren animación: ejes, ruedas, rodillos, corona selectora.
5. Exportar GLB modular y verificar normales, UV, pivotes y dimensiones; importar con GLTFLoader. No exportar cámaras estáticas como reemplazo de GSAP.
6. Mantener el shader NPR en Three.js asignándolo por rol de material. Conservar lógica de colisión simplificada separada del mesh visual de Blender.
7. Actualizar los colliders y curvas de física para corresponder con el modelo, regenerar clips y verificar ambas fuentes.

## Rendimiento futuro
- Desacoplar datos físicos del JS principal y cargar por estilo; evaluar cuantización/binarios.
- Instancias para letras y piezas repetidas; consolidar pernos, reducir draws.
- Medir GPU y CPU por dispositivo, especialmente móviles.
- Revisar transparencias y sombras NPR en WebGL. Identificar piezas con sombras visuales o líneas excesivas.
- Ensayar fuelle deformable procedimental, CSS/UI responsive y control de cámara por ruta.

## Despliegue
El site publicado es privado y se mantiene aparte de esta copia. Para nuevos despliegues estáticos basta servir dist/ mediante el hosting elegido; no se incluye metadata de identidad del Site.
