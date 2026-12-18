# heroi_saddam — Saddam Hussein (versão nova, @vilaoxheroi)

**Tema:** os tijolos da Babilônia reconstruída com o nome do Saddam carimbado (lista H03). Nenhuma cena do Saddam #2 do @vilaoxvilao (reunião de 1979, Irã, língua, Halabja, orelha, parabólica, genros, eleição de 100%, buraco).

**Estilo:** o mesmo do Stálin rodada 4 aprovado: cenário 3D em three.js com luz de verdade, personagens 2D recortados, 30 planos curtos com câmera viva (zoom ≤ 10%), narração em 2ª pessoa, voz ElevenLabs (mesma voz, eleven_v4, 1,10x), 1080x1920, 30 fps, 63,8 s.

## Arquivos
- `filme.html` / `filme.js`: junta os planos das 4 cenas.
- `cena_capsulas.js`: P1–P2, galeria de cápsulas, roleta que para no Saddam, título.
- `cena_canteiro.js`: P3–P25 e P29–P30, um único canteiro montado uma vez (continuidade: as mesmas pessoas nos mesmos lugares em todos os planos); dia, fim de tarde e manhã só mudam céu e luz.
- `cena_antiga.js`: P26–P27, Babilônia antiga: pedreiro risca o nome no tijolo do rei.
- `cena_museu.js`: P28, o mesmo tijolo numa vitrine.
- `tijolos.js`: carimbo em árabe, tijolo antigo com selo e risco, painel do Saddam, texturas de tijolo, céu.
- `elenco.js`, `recortes.js`, `texturas.js`, `luz.js`, `narracao.js`: cópias adaptadas do caso do Stálin.
- `roteiro.md` e `fontes.md`: roteiro final e fontes de cada fato.

## Decisões (sem perguntar, anotado o motivo)
- Frase 9 do roteiro cortada: a voz passava de 60 s com folga demais.
- Mix e auditoria com scripts próprios (`trabalho/heroi_saddam/mixar.py`, `auditar.py`, `folha.py`): os de `ferramentas/` têm os cortes do Stálin fixos e não podem ser mexidos (outras tarefas usam).
- O teto do fundo usa a voz da própria janela de 50 ms (não o pico em ±150 ms), para valer a regra dos 10 dB em todo instante.
- Holofotes e faróis mais fracos no fim de tarde (a prévia estourou de branco); vidro da vitrine quase invisível e etiqueta dentro dela (na prévia a parede de veludo parecia cinza e a etiqueta caía embaixo da legenda).
