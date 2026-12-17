"""Unir os cortes da abertura aprovada à continuação, sem tocar na primeira montagem."""
from pathlib import Path
import json,sys,re
integral='--integral' in sys.argv
pasta=Path('saida/integral' if integral else 'saida/filme')
cortes=json.loads(Path('dados.json').read_text(encoding='utf8'))['cuts']
if integral:
    src=Path('takes/abertura.js').read_text(encoding='utf8')
    novos=json.loads(re.search(r'export const cortes=(.+)',src)[1])
    assert len(novos)==14 and novos[-1]==cortes[13]==927
    cortes[:14]=novos
    assert len(cortes)==57 and cortes[-1]==3918
    assert all(a<b for a,b in zip(cortes,cortes[1:]))
    telas=json.loads(Path('takes/legendas.js').read_text(encoding='utf8').split('=',1)[1])
    linhas=[l.split('|')[-2] for l in Path('ROTEIRO_PT.md').read_text(encoding='utf8').splitlines() if '|Tela|' in l]
    assert ' '.join(' '.join(telas[str(i)]).strip() for i in [14,*range(15,56,2)])==' '.join(linhas[3:])
