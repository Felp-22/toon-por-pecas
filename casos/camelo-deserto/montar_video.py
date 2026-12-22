"""Junta a imagem filmada do vídeo inteiro com a voz e os dois ventos. Não recodifica a imagem.
Uso (na pasta do caso): python montar_video.py saida/previa_muda.mp4 saida/previa.mp4
Entradas: só o vídeo mudo dado, narracao/voz.wav, som/vento_tempestade.mp3 e som/vento_final.mp3 (nada da pasta de referência).
Os instantes dos ventos saem das palavras da voz (narracao/palavras.json): a tempestade entra na palavra "tempestade" (frase 8)
e some no fim da frase 12; o vento do fecho entra no fim da palavra "camelo" (frase 35) e vai até o fim."""
import json, subprocess, sys
mudo, saida = sys.argv[1], sys.argv[2]
f = json.load(open('fichas/planos.json', encoding='utf-8')); dur = f['duracao']
P = json.load(open('narracao/palavras.json', encoding='utf-8'))['palavras']
def pal(frase, w): return [x for x in P if x['frase'] == frase and x['w'].lower() == w][0]
VOZ_DB, TEMP_DB, FINAL_DB = 0, -13, -17   # voz nova já sai com média de -17,6 dB; tempestade uns 15 dB abaixo da voz; vento do fecho uns 24 dB abaixo, como no original
t0 = round(pal(8, 'tempestade')['a'] - 0.25, 3); t1 = round([x for x in P if x['frase'] == 12][-1]['b'] + 0.3, 3); n = t1 - t0
v0 = round(pal(35, 'camelo')['b'] + 0.1, 3)
filtro = (
    f"[1:a]volume={VOZ_DB}dB,apad=whole_dur={dur}[voz];"
    # o vento gravado tem 9 s e a tempestade dura mais: o mesmo som é emendado nele mesmo com fusão de 1,2 s (edição do som gravado, nada sintetizado)
    f"[2:a]atrim=1.7:9,asetpts=PTS-STARTPTS[x1];[2:a]atrim=0.8:9,asetpts=PTS-STARTPTS[x2];[x1][x2]acrossfade=d=1.2:c1=tri:c2=tri,"
    f"atrim=0:{n:.3f},afade=t=in:st=0:d=0.45,afade=t=out:st={n - 1.4:.3f}:d=1.4,volume={TEMP_DB}dB,adelay={int(t0 * 1000)}:all=1,apad=whole_dur={dur}[temp];"
    f"[3:a]afade=t=in:st=0:d=0.5,afade=t=out:st=4.0:d=1.0,volume={FINAL_DB}dB,adelay={int(v0 * 1000)}:all=1,apad=whole_dur={dur}[fim];"
    f"[voz][temp][fim]amix=inputs=3:normalize=0,afade=t=out:st={dur - 0.35}:d=0.35,atrim=0:{dur},aresample=48000,alimiter=limit=0.94:level=disabled,pan=stereo|c0=c0|c1=c0[a]")   # os dois canais iguais, sem os 3 dB que a conversão automática tira
cmd = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', 'narracao/voz.wav', '-i', 'som/vento_tempestade.mp3', '-i', 'som/vento_final.mp3', '-filter_complex', filtro,
       '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), '-movflags', '+faststart', saida]
print('tempestade', t0, 'a', t1, '| vento do fecho em', v0, '| duração', dur); sys.exit(subprocess.call(cmd))
