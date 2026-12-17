# MUDANCA: branch `noticia-editada/caso-nvidia-espionagem`

## O que mudou

- **Caso novo** em `casos/nvidia-espionagem/`: um reel de notícia de 80 s (Jensen Huang, Nvidia, Alice Huang e Megaspeed), refeito do zero em português e na vertical (1080x1920).
- **Ritual seguido:**
  - análise e roteiro 1 para 1 (original e PT, mesmas frases e tempos);
  - voz ElevenLabs gerada uma vez e 39 efeitos da ElevenLabs nos mesmos instantes;
  - música própria e mixagem com a voz sempre ≥ 10 dB acima do fundo;
  - conceito, plano de 32 tomadas, motor e revisão como espectador.
- **Motor do caso** (`motor/base.js` + `motor/planos.js` + `video.html`):
  - canvas 2,5D com câmera em teclas e camadas com paralaxe;
  - palavras que entram no tempo real da fala;
  - manchetes recriadas, mapa desenhado com dados abertos, gráficos, placa de vídeo em falso 3D, máquina de escrever e silhueta quando não há foto livre.
- **Ferramenta de recorte** (`ferramentas/preparar_imagens.py` + `imagens/receitas.json`): cada recorte de foto é uma receita repetível. Operações:
  - `corte`, `escala`, `recorte` (rembg), `apaga`, `pessoa`;
  - `so_pele`: nova, apaga o que não é pele numa área, útil para tirar restos de outra pessoa perto de uma mão;
  - `duotone`, `meio_tom`, `pb`, `contorno`, `esfuma`, `apara`.
- **Nada mudou em `nucleo/`.** `python nucleo/checar_generico.py` dá "ok". O main não foi tocado.

## Por quê

- O método pede que o caso fique isolado do núcleo.
- As receitas deixam qualquer recorte refazível e auditável: a foto de origem está no `FONTES.md` e a receita diz exatamente o que foi feito.
- A regra de silhueta deixa o vídeo pronto mesmo quando falta uma foto livre, sem inventar rosto.

## Antes e depois (menos de 10 MB)

- `casos/nvidia-espionagem/docs/antes_depois.mp4` (0,9 MB): 6 s lado a lado, prévia antes da rodada 2 × versão final.
- `casos/nvidia-espionagem/docs/antes_depois.jpg`: quadros de 25,9 s e 67 s.
- **Mudanças que aparecem:**
  - a manchete inventada "Trump proíbe…" virou o título real da Al Jazeera;
  - o texto do Congresso, que saía da tela, foi corrigido.

## Como afeta os próximos vídeos

1. **Receitas de recorte:** copiar `ferramentas/preparar_imagens.py` e o formato de `receitas.json` para o próximo caso economiza a parte mais lenta (recortar pessoas). `so_pele` resolve mãos e braços colados em outra pessoa.
2. **Manchetes:** só recriar título que existe de verdade, com o link no `FONTES.md`. Conferir o fato antes de desenhar: a primeira versão da manchete deste caso afirmava algo que não aconteceu.
3. **Acusações:** escrever "suposta", "acusada" e "acusações", igual ao original, nunca afirmar mais do que ele.
4. **Fotos:**
   - buscar primeiro domínio público (governo dos EUA, Casa Branca, vídeo oficial do Senado) e depois CC;
   - foto de agência (AP, Reuters, Getty) só quando não existe alternativa, e registrada como tal;
   - arquivos baixados do Wikimedia podem ser página de erro com extensão .jpg: conferir com `file` antes de usar.
5. **Render:** a 1080x1920 e 30 qps leva cerca de 35 ms por quadro (90 s para 80 s de vídeo) em prioridade baixa. Cabe fora da janela da madrugada sem atrapalhar.
6. **Para chegar mais perto da referência:** mais textura (grão, papel, fita), transições variadas entre tomadas e fotos de maior resolução.

## O que NÃO vai no repositório

- Vídeos grandes (`saida/`), fotos originais e recortes (`imagens/originais`, `imagens/prontas`), áudio (`*.wav`, `*.mp3`), chaves e dados pessoais.
- A pasta `referencia` nunca é lida pelo render: o registro do servidor local mostra zero pedidos a ela.
