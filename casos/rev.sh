# Folhas de revisão a 4 quadros/s: sh rev.sh <pasta-do-caso>  (10x5 = 12,5 s por folha)
D=/c/Trabalho/producao-ainda-vivo/toon-por-pecas/casos/$1/saida; rm -rf $D/rev; mkdir -p $D/rev
ffmpeg -v error -y -i $D/final.mp4 -vf "fps=4,scale=200:-1,drawtext=fontfile=C\\\\:/Windows/Fonts/arial.ttf:text='%{pts\:hms}':fontcolor=yellow:fontsize=14:x=3:y=3,tile=10x5" -q:v 3 $D/rev/r_%d.jpg; ls $D/rev | wc -l
