#!/bin/sh
# every storyboard frame at once, start and end of each camera move
OUT=$1; for x in "open 0" "open 1" "wide 0" "wide 1" "hum 0" "made 0" "dims 0" "rain 0"; do set -- $x; tools/shot.sh $1 $2 2 >/dev/null & done; wait
python3 -I tools/grid.py "$OUT" 4 0.9 shots/open_0.png shots/open_1.png shots/wide_0.png shots/wide_1.png shots/hum_0.png shots/made_0.png shots/dims_0.png shots/rain_0.png
