D=/c/Trabalho/producao-ainda-vivo/toon-por-pecas/casos/$1/saida
ffmpeg -v error -y -i $D/final.mp4 -vf "fps=1,scale=216:-1,drawtext=fontfile=C\\\\:/Windows/Fonts/arial.ttf:text='%{pts\:hms}':fontcolor=yellow:fontsize=15:x=4:y=4,tile=10x9" -frames:v 1 -q:v 3 $D/um_por_segundo.jpg
