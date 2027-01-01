#!/bin/sh
# Paints every picture of Ghutroo again. The pictures go to art/out (not kept in git), the packed sheets to src/me/art.
set -e
cd "$(dirname "$0")"
python3 bake.py body legs head fly lids quill
python3 bake.py mask goggles topi muffler garland letter
python3 pack.py
