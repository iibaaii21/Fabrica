#!/bin/bash
# Uso: bash go.sh 2d|3d id1 [id2 ...]   (los id son los de guiones.py en minúsculas)
set -e
MODE=$1; shift
for gid in "$@"; do
  N=$(python3 render.py n $gid); H=$((N/2))
  python3 render.py part $gid 0 $H p1_$gid.mp4 $MODE 2>/dev/null & python3 render.py part $gid $H $N p2_$gid.mp4 $MODE 2>/dev/null & wait
  printf "file p1_$gid.mp4\nfile p2_$gid.mp4\n" > l_$gid.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i l_$gid.txt -i ${gid}_mix.wav -c:v libx264 -preset veryfast -crf 25 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart $gid.mp4
  echo "hecho $gid.mp4"
done
