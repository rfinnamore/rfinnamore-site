#!/bin/sh
# the mix to web loudness, then onto the picture: film/master.sh  (needs out/silent.mp4)
node film/score.mjs out/film.wav && ffmpeg -v error -y -i out/film.wav -af "volume=5.8dB,alimiter=limit=0.84:level=false:attack=3:release=80" -ar 48000 out/film_master.wav &&
ffmpeg -v error -y -i out/silent.mp4 -i out/film_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "${1:-out/what-rain-sounds-like.mp4}"
