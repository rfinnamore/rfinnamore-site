#!/bin/sh
# the mix to web loudness (about -14 LUFS, peaks under -1 dB), then onto the picture: film/master.sh [out.mp4]   needs out/silent.mp4
set -e
node film/score.mjs out/film.wav
ffmpeg -v error -y -i out/film.wav -af "volume=2.9dB,aresample=192000,alimiter=limit=0.82:level=false:attack=2:release=60,aresample=48000,afade=t=in:d=0.012" -c:a pcm_s16le out/film_master.wav
ffmpeg -v error -y -i out/silent.mp4 -i out/film_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "${1:-out/get-a-cat.mp4}"
ffmpeg -hide_banner -i "${1:-out/get-a-cat.mp4}" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):"
