# Mega Color Obby (Roblox)

Obby de 40 fases generadas por código (saltos, lava, plataformas móviles, barras giratorias, baldosas que desaparecen, torres de escalada, vigas y cintas transportadoras), con dificultad progresiva.
- Guarda el progreso.
- Tiene puntos de control, clasificación (Stage y Wins), estelas que se desbloquean jugando y notificaciones.
- Interfaz en inglés pensada para móvil.

**Monetización honesta:** nada aleatorio ni de "pagar para ganar" a lo bestia.
- **Skip Stage** (producto, 15 R$): salta una fase difícil.
- **VIP** (pase, 99 R$): estela dorada, etiqueta VIP y +25 % de velocidad.
- **Rainbow Trail** (pase, 49 R$): estela arcoíris.
- Gratis: 5 estelas que se ganan jugando.

## Publicarlo (unos 15 min, desde el PC)
1. Descarga `build/MegaColorObby.rbxlx` y ábrelo con doble clic (se abre en Roblox Studio).
2. Pulsa **Play** y prueba un par de fases. Pulsa **Stop**.
3. **File → Publish to Roblox** → nueva experiencia.
   - Nombre: `Mega Color Obby 🌈 [40 STAGES]`.
   - Descripción: la de abajo. Género: Obby.
4. En **create.roblox.com → tu experiencia**:
   - **Monetization → Passes**: crea "VIP" y "Rainbow Trail". Ponles imagen y precio (99 y 49) y actívalos en venta.
   - **Monetization → Developer Products**: crea "Skip Stage" a 15 R$.
   - Copia los 3 números de ID.
5. En Studio: **ReplicatedStorage → Shared → Config**. Pega los IDs en `SKIP_PRODUCT_ID`, `VIP` y `RAINBOW`. Luego **File → Publish to Roblox** otra vez. Los botones Skip y Shop solo aparecen cuando hay ID.
6. **Configuración de la experiencia:**
   - Rellena el cuestionario de madurez (sale "Minimal").
   - Pon la experiencia en **Public**.
   - Activa **Game Settings → Security → Enable Studio Access to API Services**, para que el guardado funcione también al probar en Studio.
7. **Miniatura y icono:** en Studio, haz capturas desde arriba de las fases coloridas (Ctrl+Shift+S o recortes de Windows). Súbelas como icono (512x512) y miniaturas (1920x1080).

### Descripción para copiar
```
🌈 40 colorful stages that get harder and harder!
🔥 Lava, spinning bars, moving platforms, vanishing tiles, conveyors and towers.
✨ Unlock free trails as you climb. Can you get to the golden WIN platform?
👍 Like and favorite for more stages!
```

## Cambiar el juego
El código está en `src/`.
- Se reconstruye con `rojo build -o build/MegaColorObby.rbxlx`.
- `Config.SEED` cambia el recorrido entero.
- `Config.STAGES` cambia el número de fases.

## Lo que hay que saber (con honestidad)
- **Lo difícil es que te encuentren.** Roblox muestra poco los juegos nuevos. Ayuda:
  - una buena miniatura;
  - que los primeros jugadores se queden (por eso las primeras fases son fáciles);
  - actualizar a menudo (más fases, eventos).
  - La publicidad dentro de Roblox cuesta dinero: es decisión tuya.
- **Lo que cobras:** te quedas el 70 % de cada venta en Robux.
- **Pasar Robux a euros (DevEx):** pide mínimo 30.000 Robux ganados, ser mayor de 13 años, correo verificado e identidad verificada. Hoy se pagan unos 0,0038 $ por Robux, es decir, 30.000 Robux ≈ 114 $.
- **Hacienda:** lo que cobres por DevEx tributa en el IRPF.
