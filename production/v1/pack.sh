set -eu
out=../../ward6/art
magick montage clean/sheet-{1..16}.png -tile 4x4 -geometry 192x192+0+0 -background none -quality 91 "$out/strike.webp"
magick montage masters/sheet-{1..16}.png -tile 4x4 -geometry 192x192+0+0 -background none -quality 92 "$out/cast.webp"
magick ../../Lantern*/minions.png -resize 800x800! -quality 90 "$out/mobs.webp"
i=0
for file in terrain/{north,south}-*.png; do magick "$file" -quality 88 "$out/$i.webp"; i=$((i+1)); done
magick montage stride/sheet-{1..24}.png -tile 4x6 -geometry 128x128+0+0 -background none -quality 92 "$out/stride.webp"
magick montage giant/sheet-{1..24}.png -tile 4x6 -geometry 128x128+0+0 -background none -quality 92 "$out/giants.webp"
magick montage props/sheet-{1..16}.png -tile 4x4 -geometry 160x160+0+0 -background none -quality 91 "$out/shrines.webp"
magick montage bite/sheet-{1..25}.png -tile 5x5 -geometry 80x80+0+0 -background none -quality 92 "$out/bite.webp"
