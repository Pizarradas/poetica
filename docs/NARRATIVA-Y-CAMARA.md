# Narrativa y cámara

La obra es **un solo plano secuencia**. No hay cortes: la cámara da una vuelta completa a la máquina mientras baja con la materia, del ruido al poema.

## Los ocho planos

| | Plano | Qué cuenta | Protagonista |
|---|---|---|---|
| 1 | El ruido | La máquina entera, lejana y quieta | La silueta |
| 2 | La entrada | Las letras caen en la tolva, etéreas | Las letras |
| 3 | Primer filtro | Aparta las que el poema no usa; se vuelven piedra | El desvío |
| 4 | Segundo filtro | Aparta las repetidas; lo que queda se solidifica | El desvío |
| 5 | El crisol | Lo elegido cae, ya en metal precioso | El crisol |
| · | El corazón | La pausa: primer plano, tensión máxima | El corazón |
| 6 | La fundición | El metal se funde y se cuela | El chorro |
| 7 | El cofre | El lingote se enfría, cae y queda guardado | El cofre |
| 8 | El poema | Se abre y sube el pliego | El texto |

La tensión sube con cada filtro, llega al máximo en el corazón y se suelta hasta el poema (`src/tension.js`).

## Volver atrás no es empezar de nuevo

| Gesto | Qué pasa | Por qué |
|---|---|---|
| Subir con el scroll | La obra retrocede con la mano | Es la misma materia |
| Pulsar POETICA | Rebobina hasta el inicio y espera | Se vuelve a un poema ya visto |
| Elegir la lengua ya puesta | Rebobina y se interpreta otra vez | Repetir el mismo poema |
| Elegir **otra** lengua | **Reseteo**: el mar se retira, la máquina se apaga y a oscuras se vacía; se enciende limpia y empieza sola | Es otra obra |
| Recargar la página | Empieza desde el principio | Es una visita nueva |

Con el reseteo no pasa nada de un poema a otro: ni el punto, ni la inercia de la cámara, ni el pulso. La máquina no se apaga hasta tener el poema nuevo; si la descarga falla, la obra sigue donde estaba. Los tiempos están en `reseteo`, en `src/partitura.js`.

## Reglas de movimiento

1. **Una lente.** 32° de principio a fin. La cámara se desplaza; no hace zoom. Una focal larga y constante da escala de objeto real, no de videojuego.
2. **Sostener y viajar.** Cada plano se aguanta casi quieto antes de pasar al siguiente.
3. **Un solo sentido.** El giro nunca retrocede: 360° justos.
4. **Con peso.** La cámara sigue a la acción con 0,42 s de retraso y llega sin rebote.
5. **Un protagonista por plano.** Lo demás baja de luz o sale de cuadro. Nada del fondo cruza por delante de la máquina.
6. **La línea es tinta.** El contorno mide casi lo mismo de cerca que de lejos.
7. **Sin marcadores.** No hay porcentaje ni telemetría: solo una línea fina de avance.

## Dónde se ajusta

- **Encuadres**: `planos`, en `src/camara.js`. Cada uno tiene punto de mira, distancia, altura y giro en grados. Dos claves seguidas casi iguales son un plano sostenido.
- **Lente, peso y primer plano del corazón**: `camara`, en el mismo archivo.
- **Ritmo**: `compases`, en `src/partitura.js`, en pantallas de scroll. El total debe coincidir con la altura de la página (`--poetica-chapter-height` en `poetica.css`): si alargas uno, ajústala en proporción para conservar el tacto del scroll.
- **Desenlace**: `final`, en segundos. Desde que empieza la colada ya no depende del scroll.
- **Interpretación automática, rebobinado y reseteo**: `interpreta`, `rebobinado` y `reseteo`.

La trayectoria pasa por las claves con velocidad continua y nunca se pasa de ellas (interpolación cúbica monótona). En este montaje, el giro más rápido bajó de 64 a 39 °/s y la aceleración máxima, de 121 a 74 °/s².
