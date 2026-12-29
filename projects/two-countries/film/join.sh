#!/bin/bash
# join.sh <clips folder> <shot prefix> <audio.wav> <out.mp4>: the shots in order, four times the size with no smoothing, with the sound at -15 LUFS
set -e; C=$1; P=$2; L=$(mktemp)
ls "$C"/$P*.mkv | grep -v part | sort -V | sed "s/^/file '/;s/$/'/" > "$L"
G=$(ffmpeg -hide_banner -nostats -i "$3" -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print -15-$2}')
ffmpeg -y -loglevel error -r 24 -f concat -safe 0 -i "$L" -i "$3" -vf "scale=1920:1080:flags=neighbor,format=yuv420p" -af "volume=${G}dB,alimiter=limit=0.89:level=false" -c:v libx264 -preset ${PRESET:-medium} -crf ${CRF:-17} -tune animation -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -shortest "$4"
