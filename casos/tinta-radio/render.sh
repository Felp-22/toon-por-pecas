#!/bin/sh
# Uma vaga, 4 blocos em paralelo, prioridade baixa. uso: sh render.sh [quadro inicial] [final]
cd "$(dirname "$0")";A=${1:-0};B=${2:-1200};N=4;D="C:/Trabalho/producao-historia-bizarra/toon-por-pecas"
mkdir -p saida/blocos;rm -f saida/blocos/*.mp4 saida/blocos/lista.txt;P=$(((B-A+N-1)/N));i=0
while [ $i -lt $N ];do a=$((A+i*P));b=$((a+P));[ $b -gt $B ]&&b=$B
 (node --permission --allow-addons --allow-fs-read="$D/casos/tinta-radio/" --allow-fs-read="$D/node_modules/" --allow-fs-read="$D/package.json" render.mjs $a $b 2>saida/blocos/$i.log | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 1080x1920 -r 60 -i - -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v h264_nvenc -preset p6 -rc vbr -cq 17 -b:v 0 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 saida/blocos/$i.mp4) &
 echo "file '$i.mp4'" >> saida/blocos/lista.txt;i=$((i+1));done;wait
ffmpeg -v error -y -f concat -safe 0 -i saida/blocos/lista.txt -c copy saida/mudo.mp4&&ffprobe -v error -count_packets -show_entries stream=nb_read_packets,width,height,r_frame_rate,duration -of csv=p=0 saida/mudo.mp4
