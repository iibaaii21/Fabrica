# Vídeos de redes: Ocurrió De Verdad y Motor Para Torpes

Motor para producir los vídeos verticales (1080x1920, 30 fps, 60-75 s) de los dos canales, en estilo 2D o 3D.

- Ocurrió De Verdad (historia absurda) → Instagram @ocurriodeverdad (Buffer, canal 6afc6d86ece6dfde5ff8becc, reel)
- Motor Para Torpes (motor) → TikTok @motorparatorpes (Buffer, canal 6afc6e33ece6dfde5ff8cbde)
- Organización de Buffer: 6afc6c9c06e7fdd317ece273 (plan gratis: máx. 10 publicaciones programadas)

## Preparar (una vez por sesión)
```
pip install --break-system-packages -q kokoro-onnx soundfile playwright
curl -sSLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -sSLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd motor3d && npm i && cp /usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf . && cd ..
```
El 3D usa three.js en Chrome sin pantalla (/usr/bin/google-chrome, WebGL por SwiftShader).

## Hacer un vídeo
1. Añadir el guion a `guiones.py` (mismo formato que MELAZA / INSIGHT): lista de (voz, subtítulo, escena).
   - voz: cifras y años con letra; onomatopeyas como se pronuncian.
   - escena `k`: `big` (txt o num+unit, icon arriba), `icon` (icon + cap/stamp/num), `sloth` (primer plano del perezoso, mood smug|shock, cap), `bars` (a, b, la, lb).
   - opciones: `shake`, `flash`, `save` (rótulo «Guárdalo para luego» a mitad), `end` (última escena: SÍGUEME).
   - iconos disponibles en 2D (arte.py) y 3D (motor3d/escena.js, objeto ICONS): tank, leak, paint, wave, pancakes, clipboard, calendar, boom, runner, rails, harbor, gavel, carA, carB, drop, alu, scale, engine, wind, trophy, seats, tag. Para un tema nuevo, añade iconos nuevos en los dos motores (en 3D: primitivas + M(color, geometría)). En 3D, un icono que no existe sale como cartel con el texto de cap.
2. `python3 voz.py <id>` → voz y tiempos.  `python3 audio.py <id>` → música + efectos + voz.
3. Revisar fotogramas: `python3 render.py frames <id> 0.5 10 30 50` (en 3D: `<id>@3d`) y mirar chk_*.png.
4. `bash go.sh 2d <id>` o `bash go.sh 3d <id>` → `<id>.mp4` (unos 3-5 min por vídeo).

## Publicar con Buffer
Buffer no acepta la subida directa desde la sesión (uploads.buffer.com bloqueado): sube el .mp4 a esta rama (`v/<id>.mp4`), haz push y usa upload_asset con url
`https://raw.githubusercontent.com/iibaaii21/Fabrica/videos-redes/v/<id>.mp4`. Luego create_post con el asset, isAiGenerated true.
