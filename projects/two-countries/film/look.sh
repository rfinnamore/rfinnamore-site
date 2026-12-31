#!/bin/bash
# look.sh out.png id@second ... : those moments side by side, four drawn at a time
cd "$(dirname "$0")/world"; K=${PIXELCORE:-~/.claude/skills/pixelcore}; o=$1; shift; T=$(mktemp -d); m=$#; n=0
for a in "$@"; do printf '%s %s %s\n' "${a%@*}" "${a#*@}" "$T/$(printf %03d $n).png"; n=$((n+1)); done | xargs -P4 -L1 sh -c 'node '$K'/scripts/preview.mjs main.js --params shot=$0 --t $1 --out $2 2>&1 | grep -E "ERROR|Error|not a|undefined|gave|WARN" | sed "s/^/$0: /"'
c=${SHEET:-4}; ffmpeg -y -loglevel error -pattern_type glob -i "$T/*.png" -vf "pad=iw+8:ih+8:4:4,tile=${c}x$(( (m+c-1)/c ))" "$o"
