# 06 — Validación y límites

Validaciones realizadas durante la publicación de la versión 7:
- `npm run check`: ambas simulaciones correctas, 78 conservadas, 20 + 34 rechazadas.
- Bodoni: 565 inicios de contacto con pared, 1538 entre letras, 17 862 centros evaluados, radio máximo .575 frente a radio .62, velocidad máxima 3.38 unidades/s, giro 14.22 rad/s.
- Grotesk: 506 contactos pared, 1145 entre letras, 17 862 centros evaluados, radio máximo .578, velocidad máxima 3.45 unidades/s, giro 12.00 rad/s.
- `npm run check:syx`: 0 hallazgos respecto a SYX v5.1.0.
- `npm run build`: bundle y frontend generados correctamente.
- Previsualización local: capítulo de filtro I, filtro II y poema, conteos de descarte, 360° al término, visualización del fuelle final. El navegador de pruebas entró en modo software, no WebGL. El usuario había verificado versiones anteriores en WebGL en su propio navegador.

## Checklist manual en Windows
- Inicio: máquina centrada, marca legible, lienzo pantalla completa, sin columna editorial.
- Letras: flujo escalonado, contraste, sin textos planos dentro del tubo.
- Filtro I/II: observar desvíos y depósito, contadores finales 20 y 34.
- Versos: giro completo, aproximación al conducto final.
- Poema: 78/78, cuatro líneas legibles, 360°, fuelle y abrazaderas.
- Cambiar Grabado, Vanguardia y Minimal: no se pierde el estado de navegación.
- Scroll inverso y navegación por botones; exploración libre.
- Verificar móvil, reduced motion y teclado. Medir carga y FPS reales, no inferirlos del renderer software.

## Limitaciones conocidas
- El poema se predefine. No existe un generador de poesía dinámico.
- El motor de física se ejecuta offline; reproducción interpolada reversible a partir de clips. La selección está modelada por grupos de colisión y guiado, la deposición por coreografía.
- La comprobación de contención evalúa centros, no intersecciones exactas de cada arista de glifo con cada pared; no garantiza ausencia absoluta de pequeñas penetraciones.
- El fuelle es fijo y no tiene elastodinámica. El tránsito final es coreografiado.
- El modo software usa orden aproximado de pintado; no reproduce exactamente el shader WebGL.
- Build JS de unos 6.6 MB antes de compresión, debido principalmente a los dos clips; mejorar empaquetado para producción.
- Pruebas visuales WebGL de esta última versión y benchmarks en hardware real pendientes.
- El prototipo aún no contiene un modelo Blender ni audio.
