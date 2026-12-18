# Início/fim de cada frase e de cada palavra na voz gerada (tempos da ElevenLabs).
import json, sys
A = r"C:\Trabalho\producao-nullnuclear\trabalho\heroi_saddam\audio"
d = json.load(open(A + r"\voz_tempos.json", encoding="utf-8"))
a = d["alinhamento"]; ch = a["characters"]; ini = a["character_start_times_seconds"]; fim = a["character_end_times_seconds"]
pos = 0; res = []
for i, f in enumerate(d["frases"]):
    p, q = pos, pos + len(f) - 1
    assert "".join(ch[p:q+1]) == f, (i, "".join(ch[p:q+1]), f)
    s = min(ini[j] for j in range(p, q+1) if not ch[j].isspace()); e = max(fim[j] for j in range(p, q+1))
    pal = []; j = p
    while j <= q:
        if ch[j].isspace(): j += 1; continue
        k = j
        while k <= q and not ch[k].isspace(): k += 1
        pal.append([f[j-p:k-p], round(ini[j], 3), round(fim[k-1], 3)]); j = k
    res.append({"i": i+1, "ini": round(s, 3), "fim": round(e, 3), "dur": round(e-s, 3), "palavras": pal})
    pos = q + 2
json.dump(res, open(A + r"\frases.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tot = 0
for r in res: tot += r["dur"]; print(r["i"], r["ini"], r["fim"], r["dur"])
print("soma das frases", round(tot, 2))
