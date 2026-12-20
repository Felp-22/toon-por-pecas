"""Junta a imagem filmada do trecho com a voz e o vento. Não recodifica a imagem.
Uso (na pasta do caso): python montar_trecho.py saida/trecho_mudo.mp4 saida/trecho.mp4
Entradas: só o vídeo mudo dado, narracao/voz.wav e som/vento_tempestade.mp3 (nada da pasta de referência)."""
import json, subprocess, sys
mudo, saida = sys.argv[1], sys.argv[2]
f = json.load(open('fichas/cortes.json', encoding='utf-8')); dur, fala = f['duracaoTrecho'], f['fimDaFala']
som = f['som']; v = som['vento']
filtro = (
    f"[1:a]atrim=0:{fala},afade=t=out:st={fala - 0.04}:d=0.04,volume={som['vozDb']}dB,apad=whole_dur={dur}[voz];"
    f"[2:a]atrim={v['doArquivo']}:{v['doArquivo'] + dur - v['entra']:.3f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d={v['sobe']},volume={v['db']}dB,adelay={int(v['entra'] * 1000)}:all=1,apad=whole_dur={dur}[vento];"
    f"[voz][vento]amix=inputs=2:normalize=0,afade=t=out:st={dur - 0.3}:d=0.3,atrim=0:{dur},aresample=48000[a]")
cmd = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', 'narracao/voz.wav', '-i', 'som/vento_tempestade.mp3', '-filter_complex', filtro,
       '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-t', str(dur), '-movflags', '+faststart', saida]
print(' '.join(cmd)); sys.exit(subprocess.call(cmd))
