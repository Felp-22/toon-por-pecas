#!/bin/sh
# Dentro de uma vaga: blocos de 60 quadros, 4 de cada vez, prioridade baixa. Para entre blocos se o cs2.exe abrir.
# uso: sh render.sh [quadro inicial] [final] [pasta]   (só refaz os blocos pedidos)
cd "$(dirname "$0")";A=${1:-0};B=${2:-1200};S=${3:-saida/blocos};D="C:/Trabalho/producao-historia-bizarra/toon-por-pecas";mkdir -p $S
bloco(){ n=$(printf %04d $1);node --permission --allow-addons --allow-fs-read="$D/casos/tinta-radio/" --allow-fs-read="$D/node_modules/" --allow-fs-read="$D/package.json" render.mjs $1 $(($1+60)) 2>$S/$n.log | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 1080x1920 -r 60 -i - -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v h264_nvenc -preset p6 -rc vbr -cq 17 -b:v 0 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 $S/$n.mp4; }
i=$A;k=0;while [ $i -lt $B ];do while tasklist //NH //FI "IMAGENAME eq cs2.exe" 2>/dev/null|grep -qi cs2.exe;do sleep 20;done
 bloco $i & k=$((k+1));[ $((k%4)) = 0 ]&&wait;i=$((i+60));done;wait
rm -f $S/lista.txt;for f in $S/[0-9]*.mp4;do echo "file '$(basename $f)'">>$S/lista.txt;done
ffmpeg -v error -y -f concat -safe 0 -i $S/lista.txt -c copy saida/mudo.mp4;ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height,r_frame_rate,duration -of csv=p=0 saida/mudo.mp4
