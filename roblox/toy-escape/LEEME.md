# Midnight Toys: The Floor Is Lava (Roblox)

**Idea:** a medianoche los juguetes cobran vida y tienen que escapar de la casa antes del amanecer. El suelo es lava.

**Las 5 zonas, hechas a escala gigante** (el jugador mide lo que un juguete):

| Zona | Recorrido y peligros |
|---|---|
| **Dormitorio** | Sales de la caja de juguetes. Subes por legos y pilas de libros, cruzas la cama esquivando cochecitos, rebotas en la almohada hasta la estantería y pasas por una regla que hace de puente. |
| **Baño** | Repisa de cristal, toalla, lavabo con gotas que caen de una tubería, tapa del váter y cesto de ropa. Cruzas la bañera saltando sobre 5 patos de goma que se mueven, subes por botes de champú y pasas por un peine-puente. |
| **Cocina** | Silla y encimera con un rodillo que va y viene. Fogones que se encienden y se apagan (hay que pasar en el momento justo). La tostadora te lanza hasta la estantería de especias y cruzas por una cuchara de madera. |
| **Salón** | Estantería de libros y juegos de mesa. Sofá con un gato dormido (si lo tocas, se despierta) cuya cola barre el cojín. Mesa de centro, puf, consola, altavoz y mueble de la tele, con la tele parpadeando. |
| **Jardín** | Noche con luna, luciérnagas y guirnaldas de luces. Macetas, manguera, carretilla, un cubo con aspersor giratorio y un gnomo. Escala hasta la casa del árbol y has escapado. |

**Detalles del juego:**
- **Ambiente:** iluminación de noche con sombras, polvo flotando en las habitaciones, la luz de la ventana, de la nevera y de la tele, y bloom.
- **Recorrido:** 14 puntos de control. Si mueres, aparece en pantalla por qué ("You woke the cat!", "Ouch! Hot stove!"...).
- **Progreso:** se guarda solo. Hay tabla de puntos de control y de escapes, y 5 estelas gratis que se ganan jugando.
- **Compras justas, nada aleatorio:**
  - **Skip** (producto, 15 R$): salta al siguiente punto de control.
  - **VIP** (pase, 99 R$): estela dorada, etiqueta VIP y +25 % de velocidad.
  - **Rainbow Trail** (pase, 49 R$): estela arcoíris.

## Publicarlo (unos 15 min, desde el PC)
1. Descarga `build/MidnightToys.rbxl`. Abre Roblox Studio → **File → Open from File** → elige el archivo.
2. Pulsa **Play** y juega el dormitorio. Si algo falla, haz una captura de **View → Output**.
3. **File → Publish to Roblox** → nueva experiencia.
   - Nombre: `Midnight Toys 🧸 The Floor Is Lava`.
   - Género: Obby / Adventure.
4. En create.roblox.com:
   - **Monetization → Passes**: crea "VIP" (99) y "Rainbow Trail" (49).
   - **Developer Products**: crea "Skip" (15).
   - Copia los IDs en **ReplicatedStorage → Shared → Config** y vuelve a publicar.
5. **Música (opcional):** Creator Store → Audio → filtra por música gratuita de Roblox ("mysterious", "night"). Copia su ID en `MUSIC_ID`.
6. **Miniaturas:** en Studio, haz capturas de las mejores vistas (la cama con la ventana, los patos en la bañera, el jardín de noche).
7. Pon la experiencia en **Public** y rellena el cuestionario de madurez.

### Descripción para copiar
```
🧸 It's midnight... and the toys are awake!
🔥 Escape the giant house before morning — but the FLOOR IS LAVA!
🛁 Ride rubber ducks across the bathtub, 🍞 launch from the toaster, 🐱 sneak past the sleeping cat and climb to the treehouse!
✨ 14 checkpoints, 5 rooms, free trails to unlock.
👍 Like + Favorite for new rooms!
```

## Cambiar el mapa
- Todo el mapa está en `tools/gen_world.py`. Al ejecutar `python3 tools/gen_world.py`, el script regenera `src/world/` y además comprueba que cada salto se pueda hacer con la física por defecto de Roblox.
- Después, reconstruye el juego con `rojo build -o build/MidnightToys.rbxl`.
