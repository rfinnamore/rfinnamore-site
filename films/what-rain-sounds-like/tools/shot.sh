#!/bin/sh
# quick look, no browser: tools/shot.sh a [extra params]
node /home/user/xikhar/pixelcore/skills/pixelcore/scripts/preview.mjs main.js --params "dir=$1${2:+&$2}" --scale ${3:-3} --out shots/$1.png 2>&1 | tail -12
