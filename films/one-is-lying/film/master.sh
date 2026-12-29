#!/bin/sh
# the whole film: sh film/master.sh [out.mp4]. Checks, picture and sound side by side, then together at about -14 LUFS (quieter while there are no voices)
set -e; cd "$(dirname "$0")/.."; mkdir -p out; O="${1:-out/one-is-lying.mp4}"
node film/check.mjs & C=$!; node film/score.mjs out/film.wav & A=$!; node film/render.mjs --jobs 3 --out out/silent.mp4; wait $A; wait $C
[ -f film/voices/index.json ] && L=-14 || L=-21
I=$(ffmpeg -hide_banner -i out/film.wav -af ebur128 -f null - 2>&1 | awk '/I:/{v=$2} END{print v}'); G=$(awk "BEGIN{print $L-($I)}")
ffmpeg -v error -y -i out/film.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.8:level=false:attack=1:release=60" -ar 48000 out/master.wav
ffmpeg -v error -y -i out/silent.mp4 -i out/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "$O"
ffmpeg -hide_banner -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):|Duration'
