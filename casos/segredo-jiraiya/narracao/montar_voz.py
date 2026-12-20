"""Monta a narração na linha do tempo do vídeo (decisão do Orquestrador, 19/12: opção 1).
- Recorta cada frase da voz única (voz_inteira.mp3) pelos tempos por caractere, com folga até o meio da pausa vizinha.
- Acelera cada frase só o necessário para caber na janela do ROTEIRO_PT (até 1,30, sem mudar o tom: atempo).
- Se não couber nem a 1,30, a frase empurra as seguintes (o vídeo estica).
Saídas: voz_linha.wav (44,1 kHz mono), palavras.json (palavra exibida, início, fim na linha do vídeo), frases.json.
Uso: python montar_voz.py   (só lê arquivos desta pasta; ffmpeg em prioridade baixa)"""
import json, subprocess, pathlib, re, os
AQUI = pathlib.Path(__file__).resolve().parent
FF = os.environ.get("FFMPEG", "ffmpeg")
J = [(0.0,4.9),(4.9,9.2),(9.2,11.9),(11.9,15.8),(15.8,18.0),(18.0,21.1),(21.1,25.4),(25.4,28.0),(28.0,30.7),(30.7,32.6),(32.6,35.6),(35.6,36.6),(36.6,38.8),(38.8,43.7),(43.7,46.3),(46.3,49.2),(49.2,50.6),(50.6,52.3),(52.3,54.8),(54.8,56.2),(56.2,59.3),(59.3,62.7)]
MAXF, PAUSA = 1.30, 0.14
D = json.load(open(AQUI / "voz_inteira_tempos.json", encoding="utf-8"))
al = D["alinhamento"]; ch = al["characters"]; A = al["character_start_times_seconds"]; B = al["character_end_times_seconds"]
falada = (AQUI / "texto_falado.txt").read_text(encoding="utf-8").split("\n")
exibida = (AQUI / "texto_exibido.txt").read_text(encoding="utf-8").split("\n")
texto = "".join(ch)
# limites de cada frase na voz única
lim = []; pos = 0
for f in falada:
    k = texto.index(f, pos); e = k + len(f) - 1; pos = e + 1; lim.append((k, e))
frases = []; palavras = []; cursor = 0.0; partes = []
for i, (k, e) in enumerate(lim):
    v0, v1 = A[k], B[e]
    ant = B[lim[i - 1][1]] if i else 0.0
    prox = A[lim[i + 1][0]] if i + 1 < len(lim) else v1 + 0.4
    c0 = max(ant + (v0 - ant) * 0.5, v0 - 0.06) if i else 0.0   # corte no meio da pausa, nunca dentro da palavra
    c1 = min(v1 + (prox - v1) * 0.5, v1 + 0.10)
    fala = v1 - v0
    j0, j1 = J[i]
    ini = max(j0, cursor)                          # começa na janela, ou logo depois da anterior
    disponivel = (J[i + 1][0] if i + 1 < len(J) else j1) - ini - PAUSA
    f = min(MAXF, max(1.0, fala / disponivel))
    frases.append({"n": i + 1, "janela": [j0, j1], "inicio": round(ini, 3), "fala": round(fala, 3), "fator": round(f, 3), "fim": round(ini + fala / f, 3)})
    cursor = ini + fala / f + PAUSA
    partes.append((c0, c1, f, ini - (v0 - c0) / f))
    # palavras: mesma contagem nas duas grafias (troca 1 por 1)
    pf = [(m.start() + k, m.end() - 1 + k) for m in re.finditer(r"\S+", falada[i])]
    pe = exibida[i].split()
    assert len(pf) == len(pe), (i, len(pf), len(pe))
    for (a, b), w in zip(pf, pe):
        palavras.append({"w": w, "a": round(ini + (A[a] - v0) / f, 3), "b": round(ini + (B[b] - v0) / f, 3), "frase": i + 1})
# áudio: cada pedaço acelerado e colocado no seu instante
fil = []; ins = []
for n, (c0, c1, f, t) in enumerate(partes):
    ins += ["-ss", f"{c0:.3f}", "-to", f"{c1:.3f}", "-i", str(AQUI / "voz_inteira.mp3")]
    fil.append(f"[{n}:a]atempo={f:.4f},afade=t=in:d=0.012,afade=t=out:st={(c1-c0)/f-0.02:.3f}:d=0.02,adelay={int(round(max(0,t)*1000))}:all=1[p{n}]")
fil.append("".join(f"[p{n}]" for n in range(len(partes))) + f"amix=inputs={len(partes)}:normalize=0,aresample=44100[s]")
subprocess.run([FF, "-y", "-v", "error", *ins, "-filter_complex", ";".join(fil), "-map", "[s]", "-ac", "1", str(AQUI / "voz_linha.wav")], check=True)
json.dump(palavras, open(AQUI / "palavras.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
json.dump(frases, open(AQUI / "frases.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for x in frases: print(x)
print("fim da fala", frases[-1]["fim"], "esticou", round(max(0, frases[-1]["fim"] - 62.54), 2), "s")
