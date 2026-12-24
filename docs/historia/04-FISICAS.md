# 04 — Simulación, filtrado y composición

## Inventario
El texto actual (78 letras, ignorando espacios y puntuación):

> Del ruido nace una voz.
> De la voz, un breve viento.
> Y en el hueco de una letra,
> cabe el mundo un momento.

Se mezcla su inventario más dos alfabetos españoles de 27 caracteres con una semilla determinista (3049). Total 132. Esto garantiza que existen las letras necesarias incluso cuando se repite una vocal muchas veces.

| Ruta | Criterio | Letras |
|---|---|---:|
| Filtro I | El carácter no existe en el poema | 20 descartadas |
| Filtro II | Carácter válido, pero cuota de apariciones ya cubierta | 34 descartadas |
| Principal | Cada carácter tiene un slot individual todavía disponible | 78 conservadas |

Los filtros no crean texto nuevo. Seleccionan caracteres por identidad y frecuencia conforme al poema, no palabras completas. El orden de los slots reproduce las cuatro líneas; los signos de puntuación se modelan aparte.

## Rapier
`scripts/bake-physics.mjs` prepara dos clips deterministas (Bodoni y Grotesk). Parámetros actuales:
- Mundo gravedad Y = -9.81, timestep 1/120 s; cuatro pasos por frame almacenado a 30 Hz.
- Duración 15.5 s, 466 frames por clip. Cada registro por letra: XYZ, cuaternión XYZW, visibilidad.
- Mallas TextGeometry .255 de tamaño, .055 extrusión, .005 bisel; casco convexo como aproximación de collider.
- Pared de tubo y ramas como trimeshes estáticos. CCD en cuerpos dinámicos.
- Fricción pared .14, restitución .10; letra .23 y .12; amortiguamiento lineal .28, angular .95.
- Liberación escalonada: -.55 + índice × .050 s. Pre-roll para que ya haya letras al comenzar.
- Fuerza de guiado PD hacia la curva: posición × 22, velocidad × 8, compensación Y .7, aceleración máxima 48. Evita bloqueo en tramos horizontales. No es gravedad pura.
- Velocidad angular limitada a 10 rad/s tras cada paso; contactos pueden producir picos entre muestras.
- Grupos de colisión se cambian al ingresar en la rama asignada, de manera que cada cuerpo continúa por su conducto con contactos dinámicos. No hay una compuerta rígida totalmente simulada como actuador físico.

## Composición
`samplePhysics()` interpola posición y cuaternión según progreso. El clip conserva frames de salida por cuerpo. Tras salir de la física del tubo, los descartados se desplazan a sus depósitos mediante animación determinista; los retenidos atraviesan el fuelle y se colocan en su slot de papel. Este último tramo es coreografiado, no una simulación física de goma, depósito o prensa. Las mismas mallas de letras se reutilizan y reducen de escala; no existe un texto HTML superpuesto.

## Regeneración
1. Cambiar poema, puntos, radios, fuente, parámetros o inventario en source.
2. `npm run fonts` si se cambian los TTF; deben contener Ñ y caracteres requeridos.
3. `npm run bake` genera ambos JSON.
4. `npm run check` comprueba inventario, rutas, contactos, centros dentro del tubo, quaternion y saltos.
5. `npm run build` actualiza dist.
6. Verificar los tres estilos y navegación en navegador.

Para nuevos poemas con acentos, otras escrituras o minúsculas se debe ampliar normalización, cobertura de glifos y layout; la implementación actual trabaja en A-Z y Ñ.
