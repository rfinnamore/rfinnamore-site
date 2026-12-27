#!/bin/sh
# quick look, no browser: tools/shot.sh <shot> [u] [scale]
node /home/user/xikhar/pixelcore/skills/pixelcore/scripts/preview.mjs main.js --params "dir=world&shot=$1&u=${2:-0}" --scale ${3:-3} --out shots/$1_${2:-0}.png 2>&1 | tail -2 | cut -c1-300
