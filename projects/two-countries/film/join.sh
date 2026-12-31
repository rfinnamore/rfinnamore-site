#!/bin/bash
# join.sh <clips folder> <shot id prefixes, comma between; "film" for all of it; "v" for the Short> <audio.wav> <out.mp4>
# the shots in the film's order, four times the size with no smoothing, with the sound at -15 LUFS
set -e; cd "$(dirname "$0")"; C=$1; L=$(mktemp)
node --input-type=module -e "
import fs from 'node:fs'; const { FILM } = await import('$PWD/world/film.js'), { SHORT } = await import('$PWD/world/short.js'), { SHORTB } = await import('$PWD/world/short-b.js'), { SHORTC } = await import('$PWD/world/short-c.js'), w = '$2';
const S = w === 'film' ? FILM : [...FILM, ...SHORT, ...SHORTB, ...SHORTC].filter((s) => w.split(',').some((p) => s.id.startsWith(p) && (p !== 'v' || !/^v[bc]/.test(s.id))));
for (const s of S) for (let i = 0; i < Math.ceil((Math.round(s.to * 24) - Math.round(s.from * 24)) / 72); i++) { const f = '$C/' + s.id + '.' + i + '.mkv'; if (!fs.existsSync(f)) { console.error('missing', f); process.exit(1); } console.log(\"file '\" + f + \"'\"); }" > "$L"
G=$(ffmpeg -hide_banner -nostats -i "$3" -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print -15-$2}')
ffmpeg -y -loglevel error -r 24 -f concat -safe 0 -i "$L" -i "$3" -vf "scale=iw*4:ih*4:flags=neighbor,format=yuv420p" -af "volume=${G}dB,alimiter=limit=0.79:level=false" -c:v libx264 -preset ${PRESET:-medium} -crf ${CRF:-17} -tune animation -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -shortest "$4"
