# 02 — Branding y dirección artística

## Identidad
**Nombre:** POETICA. Sin descriptor (retirado el 2026-12-24).
Unión de ingeniería, literatura y grabado. Tono: experimental, preciso, sobrio, escultórico. La palabra marca se compone en «Ruido y Verso», la tipografía propia del proyecto (`tipografia/`), en mayúsculas y espaciado amplio. No hay isotipo independiente aprobado; no inventar uno como parte de esta entrega.

## Color
La fuente de verdad es `src/front/poetica.css`: roles SYX con override semántico y aliases POETICA para el shader. Todos los colores son acromáticos (C=0 en OKLCH). HEX aproximados, solamente como referencia de diseño; no sustituir tokens por HEX en CSS.

| Rol | OKLCH (clásico) | HEX aprox. | Función |
|---|---|---|---|
| Fondo primario | .13 0 0 | #070707 | Negro carbón |
| Superficie secundaria | .28 0 0 | #292929 | Metal oscuro |
| Superficie terciaria | .40 0 0 | #484848 | Acento y zonas iluminadas |
| Texto primario / fondo inverso | .96 0 0 | #F2F2F2 | Contornos, letras, marca |
| Texto secundario | .78 0 0 | #B7B7B7 | Información secundaria |
| Texto terciario | .68 0 0 | #989898 | Metadatos |
| Borde default | .48 0 0 | #5D5D5D | Separaciones |
| Borde control | .72 0 0 | #A4A4A4 | Controles |

El fondo utiliza una ligera gradación radial, no blanco ni gris plano. Los perfiles claros deben distinguirse de los sólidos oscuros; los blancos más intensos se reservan para letras y aristas. La chapa y la goma se diferencian por luces de hombro, sombras y hatching, no por color.

## Tipografía
- **Ruido y Verso**, regular (propia, nombre provisional): marca, mar de palabras, letras 3D y poema. Un solo trazo lleno por letra, hilo, gota y barra vertida; ver `tipografia/BRIEF.md`.
- **Space Grotesk**, regular: UI, telemetría, botones, y letra extruida en vanguardia.
- Fuentes web WOFF2 servidas localmente; TTF y JSON de Three.js incluidos.
- En el interior de la máquina solo hay mallas extruidas, nunca HTML tipográfico flotante.
- La lectura final del poema se realiza con letras físicas reducidas de escala, dispuestas en cuatro líneas. Signos y espacios pertenecen a la composición final.

## Tratamientos
| Modo | Paleta | Shader / tipografía |
|---|---|---|
| Grabado | Fondo .13, metal .28, luz .40 | hatching .46, borde 1.04, Bodoni |
| Vanguardia | Fondo .11, metal .28, luz .44 | hatching 0, borde 1.25, Space Grotesk |
| Minimal | Fondo .10, metal .24, luz .34 | hatching 0, borde .78, Bodoni |

Los valores de borde/hatching son parámetros internos, no medidas CSS. Los modos comparten el mismo layout y controles; la familia cambia los cuerpos de letra y selecciona su clip correspondiente.

## Composición
- Lienzo fijo a pantalla completa y capítulos invisibles que proporcionan longitud de scroll.
- Identidad arriba a la izquierda; tratamientos arriba a la derecha.
- Navegación inferior: Inicio, Letras, Filtro I, Filtro II, Versos y Poema.
- Telemetría discreta de cámara, tránsito, descartes y composición; no compite con el objeto.
- En móvil la lente se amplía al estrecharse el aspect ratio. Con reduced motion se salta entre estados narrativos.
- Evitar añadir bloques editoriales laterales, imágenes prerenderizadas, ornamentos sin función o colores ajenos al sistema.
