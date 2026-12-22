# 22/12: caso entrevista-sincera (narração nova, personagens e texto originais)

## O que mudou

- Novo caso `casos/entrevista-sincera`. O caso `entrevista-dinheiro` e a entrega aprovada de 18/12 não foram tocados.
- **Antes:** personagens de outra obra e roteiro traduzido 1 para 1 de um vídeo de outra pessoa. **Depois:** capivara e sapinho desenhados para este projeto, sala nova e texto original.
- **Antes:** falas cortadas em silêncio e aceleradas até 1,35x (60,99 s). **Depois:** uma tomada por voz, velocidade natural, intercalada nas divisas das frases (83,17 s).
- Área segura aplicada: palco 0,91, legenda em y=1440.

## Por quê

Personagens e texto de terceiros não entram numa versão nova. A narração apressada também pedia troca: agora o tempo das cenas segue a fala.

---

# Mudança do branch `entrevista-fofa/caso-entrevista-dinheiro`

## O que mudou

Este branch não mexe no núcleo. Ele só adiciona um caso novo, `casos/entrevista-dinheiro/`:

- uma esquete de entrevista de emprego com dois personagens (coelha candidata e gato recrutador);
- tudo modelado do zero em three.js com o método toon-por-pecas;
- vídeo vertical 1080x1920 de 60,99 s, roteiro traduzido 1 para 1 do original de 60,8 s;
- vozes e efeitos sonoros da ElevenLabs.

O que entrou no caso:

| Parte | Arquivos |
|---|---|
| Análise, roteiro e plano | `ANALISE.md`, `ROTEIRO_ORIGINAL.md`, `ROTEIRO_PT.md`, `CONCEITO.md`, `PLANO.md`, `CASO.md` |
| Peças e cena | `pecas.js`, `estilo.js`, `takes/entrevista.html`, `takes/entrevista.js` |
| Ferramentas do caso | `ferramentas/` (vozes, corte de blocos, ritmo, mixagem, boca, tabela de planos, quadros de teste) |
| Dados de tempo | `narracao/*.json`, `som/niveis.json`, `takes/legendas.json`, `takes/boca.json` |
| Conferência | `REVISAO.md`, `PROXIMOS.md`, `revisao/antes_depois.mp4` |

Áudios e vídeos grandes ficam fora do git (`.gitignore`). Ganhou também `*.wav`.

## Por quê

1. **Plano aberto no vertical.** No piloto, as orelhas da coelha saíam do quadro e o gato ficava pequeno na borda. A câmera foi para (2,3; 1,6; 0,95) com lente de 41°. Não dá para recuar mais porque a parede está em x = 2,4.
2. **Duração.** O português é bem mais longo que o inglês, e a primeira versão deu 63,6 s. O Orquestrador autorizou gerar de novo as falas do fim:
   - F34 a F45 foram geradas em blocos (várias frases por chamada) com a etiqueta `[speaking very quickly]`. Em bloco, a fala sai cerca de 12% mais rápida;
   - a fala F33 também passou a poder acelerar.

   Resultado: 60,99 s, com aceleração máxima de 1,35 vez e nenhuma frase cortada ou reescrita.
3. **Objetos presos às falas.** A caneta e o carimbo apareciam em instantes fixos. Agora eles dependem dos cortes de plano. Se o ritmo mudar, nada aparece do nada.
4. **Carimbo pequeno no aberto.** O P35 ganhou uma aproximação lenta, igual à do silêncio no P27, para o "APROVADA" aparecer.

## Antes e depois

`casos/entrevista-dinheiro/revisao/antes_depois.mp4` (0,36 MB, 6 s) mostra o mesmo começo lado a lado:

- **à esquerda, o piloto:** orelhas cortadas, gato pequeno;
- **à direita, o final:** orelhas inteiras, gato maior.

## Como isso afeta os próximos vídeos

- **Tradução para o português sempre fica mais longa.** Já no roteiro, vale planejar as vozes em bloco por personagem e usar `[speaking very quickly]` desde a primeira geração. Isso economiza uma segunda rodada de caracteres.
- **`ferramentas/cortar_blocos.py`** separa um bloco em uma fala por arquivo, pelo alinhamento de letras. Serve para qualquer caso com várias falas seguidas do mesmo personagem.
- **No vertical, o plano aberto de dois personagens** precisa de uma sala com espaço atrás da câmera. Ao montar o cenário, deixe pelo menos 1 m livre atrás da câmera do aberto.
- **Objetos que entram em cena devem ser ligados aos cortes, não a segundos fixos.** Assim a cena sobrevive a mudanças de ritmo.
- **Candidatos a ir para o núcleo** (regra I-15), se aparecerem em outro caso:
  - o rosto desenhado em textura;
  - a boca guiada pelo volume;
  - a montagem de vozes com teto de aceleração;
  - a mixagem que garante a margem dos efeitos.
