#!/bin/zsh
# GV1M: fit every generated bed to the gift Reel (comic SFX: rattles on the presents, the music out from the envelope
# shake to the drop; MSP signature S1 at the outro), then vocal check, rank and the listening gallery.
#   zsh lab/gift/fit-all.sh
set -e
cd "$(dirname "$0")/../.."
LAB=content/labs/GV1M
mkdir -p $LAB/out
for bed in $LAB/GV1M-*.flac; do
  id=$(basename $bed .flac)
  [[ -f $LAB/out/$id-reel-sound.mp4 ]] && continue
  cp content/labs/GV1/video/reel-gift.mp4 $LAB/out/$id-reel.mp4
  cp content/labs/GV1/video/reel-gift.cues.json $LAB/out/$id-reel.cues.json
  node tools/sound.ts $LAB/out/$id-reel.mp4 --bed $bed --sfx comic --signature S1-fall-5321 2>&1 | grep -v -i "warning\|return super" | tail -2 || true
  rm -f $LAB/out/$id-reel.mp4
done
uvx -q --from demucs --with soundfile --with librosa python lab/music/vocal_check.py GV1M 2>&1 | tail -8 || true
uvx -q --with librosa --with soundfile python lab/music/rank.py GV1M 2>&1 | grep -v -i "warning\|return super" | tail -12
node lab/sfx/gallery.ts GV1M
