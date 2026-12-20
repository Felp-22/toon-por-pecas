# Mudança deste branch: `rua-mashallah/ouro-enterrado`

## O que mudou

1. **Caso novo `casos/ouro-enterrado/`**: refação em português de um vídeo narrado de 76,75 s (homem enterra ouro, esquece onde, cava o dia inteiro). Tudo feito do zero em three.js: mundo, personagens (homem, vizinho, bode, toupeira), roteiro 1 para 1, voz e 31 efeitos gerados no ElevenLabs.
2. **Jeito novo de montar um filme: um mundo só numa linha do tempo** (`takes/filme.js`). Em vez de um arquivo por take, o quintal é montado uma vez; cada plano é uma linha na tabela `PLANOS` (início, fim, câmera, ação) e o estado do mundo (buracos, aterro, hora do dia) é calculado pelo tempo. Cortes em chicote com borrão de movimento só perto do corte.
3. **Núcleo: `render.mjs` aceita `inicio=`** [I-23]. Renderiza um trecho de uma página longa sem começar do zero. Sem o parâmetro, funciona como antes.
4. **Ferramentas do caso:** voz gerada uma vez e encaixada frase a frase no tempo do original (`montar_voz.py`), folha de quadros com a área segura desenhada (`folha.py`), lista de efeitos por instante (`narracao/sons.json`) e mixagem (`mixar.py`).

## Por quê

- O vídeo tem 47 planos curtos no mesmo quintal, e um buraco cavado aos 6 s precisa continuar lá aos 60 s. Um mundo só com estado por tempo garante isso sem copiar estado entre takes.
- Para aprovar um trecho de 15 s antes do resto, e para dividir o render na fila do PC, o render precisava começar em qualquer segundo.

## Antes / depois

`casos/ouro-enterrado/docs/antes_depois.mp4` (6 s, 0,8 MB). À esquerda, antes: as peças soltas na galeria de teste. À direita, depois: o mesmo mundo filmado (trecho de 5,5 a 11,5 s, com voz e efeitos).

## Efeito nos próximos vídeos

- Histórias contadas num lugar só (quintal, rua, casa) podem reaproveitar o padrão de `filme.js`: um mundo, uma tabela de planos, o estado por tempo.
- `render.mjs inicio=` permite mandar um trecho para aprovação e renderizar o filme em partes paralelas, cada uma na sua vaga.
- `folha.py` com as caixas da área segura vale para qualquer vídeo vertical 1080x1920.
- Nada muda para o caso `mina-diamante`.

## O que não está no branch

Vídeos grandes, áudios, a referência e chaves ficam fora do git (`saida/` e `referencia/` no `.gitignore`).
