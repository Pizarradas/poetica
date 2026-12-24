# Dirección de arte

**La máquina es un dibujo; lo que transforma es materia.**

- **Máquina**: grafito y contorno blanco. Siempre. Sin cobre, latón ni otros metales cálidos en las piezas.
- **Color**: solo en lo que se transforma. Tintas dentro del tubo, plasma en el corazón, piedra en lo descartado, metal precioso en lo elegido.
- **Volumen**: claroscuro en dos tonos planos y luz del corazón sobre lo que tiene cerca. Sin rayado.
- **Línea**: con presión, más gruesa en el lado de la sombra (`src/sketch.js`). La silueta manda sobre el detalle.
- **Época**: steampunk, no cyberpunk. Ojo de buey, remaches, manómetro; sin neón.
- **Fondo**: negro carbón y palabras del propio poema. Acompaña, no compite.
- **Interfaz**: el nombre, el selector de lengua y una línea de avance. Nada más.
- **Menos es más**: si una pieza o un efecto no ayuda a entender el proceso, sobra.

## La letra cambia de estado

Humo grabado al entrar → se condensa en cada filtro → maciza y tallada al salir. Las descartadas se petrifican, cada piedra con su peso. Las elegidas salen en oro, plata, oro rosa y platino, se funden en un lingote y vuelven como tinta.

## Color y tipografía

Los colores se definen una vez, como tokens `--poetica-*` sobre los roles semánticos de SYX, en `src/front/poetica.css`. Los shaders leen esos mismos tokens.

«Ruido y Verso» es la letra de la marca, el fondo, las letras 3D y el poema en alfabeto latino. Su lógica está en [`tipografia/BRIEF.md`](../tipografia/BRIEF.md). Las demás escrituras usan fuentes libres: ver [Poemas e idiomas](POEMAS-E-IDIOMAS.md).
