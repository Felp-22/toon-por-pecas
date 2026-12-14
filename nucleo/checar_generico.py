"""Teste do vício [I-15]: procura termos dos casos no método.
Uso: python nucleo/checar_generico.py   (sai com erro se achar termo sem a marca [caso: ...])"""
import pathlib, re, sys
raiz = pathlib.Path(__file__).resolve().parent.parent
termos = {}
for v in raiz.glob('casos/*/vocabulario.txt'):
    for l in v.read_text(encoding='utf-8').splitlines():
        l = l.strip()
        if l and not l.startswith('#'): termos[l.lower()] = v.parent.name
metodo = [raiz / f for f in ['README.md', 'TECNICA.md', 'ORGANIZACAO.md', 'RITUAL.md', 'ARMADILHAS.md']] + sorted((raiz / 'papeis').glob('*.md')) + sorted((raiz / 'nucleo').glob('*.*'))
falhas = 0
for f in metodo:
    if f.name == 'checar_generico.py': continue
    for n, linha in enumerate(f.read_text(encoding='utf-8').splitlines(), 1):
        if '[caso:' in linha: continue
        baixa = re.sub(r'\[[^\]]*\]\(casos/[^)]*\)', '', linha)  # link para um caso
        baixa = re.sub(r'casos/[\w-]+', '', baixa).lower()  # caminho de um caso
        for t, caso in termos.items():
            if re.search(r'(?<![\w])' + re.escape(t) + r'(?![\w])', baixa):
                print(f'{f.relative_to(raiz)}:{n}: "{t}" (caso {caso}) -> {linha.strip()[:110]}'); falhas += 1
print('ok: nada do caso no método' if not falhas else f'{falhas} ocorrência(s)'); sys.exit(1 if falhas else 0)
