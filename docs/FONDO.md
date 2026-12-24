# El fondo: la mirada ordena el caos

**Es acompañamiento.** La protagonista es la máquina: las palabras enmarcan la escena desde los márgenes y se apagan detrás de ella. Si dudas, quita. La luz general es `mirada.presencia`; el hueco del centro, `mirada.hueco` y `mirada.silueta`; la cantidad, `mar.palabras` y `mar.sueltas`.

Todo está en `src/backdrop.js`, con los ajustes al principio, agrupados por lo que hacen:

| Grupo | Qué controla |
|---|---|
| `mirada` | Las palabras se forman donde mira la cámara y se deshilachan al salir; qué versos se encienden; penumbra tras la máquina y durante el primer plano del corazón |
| `giro` | Lo que las letras sienten al girar, bajar y acercarse la cámara: arrastre, inclinación, estela y peso |
| `onda` | La onda que cada latido del corazón envía por el domo; crece con la tensión de la máquina |
| `cursor` | El claro que abre el ratón (en pantallas táctiles no actúa) |
| `mar`, `domo` | Cantidad de letras, oleaje, tamaño y las tres profundidades |

La mirada depende de la posición de la cámara, así que es reversible con el scroll. Ante el poema, todo vuelve a su verso.
Con movimiento reducido el fondo queda quieto: sin viento, ondas ni cursor.
