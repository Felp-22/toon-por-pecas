# Caso: edicao-um-prompt

Segundo caso do método. Tudo o que está aqui vale só para este vídeo.

## Referência

Reel vertical de 92 s em inglês, com um criador falando para a câmera, de fone, e uma edição cheia de efeitos: legenda palavra por palavra, textos grandes, recortes, janelas, fundo trocado e efeitos sonoros. A tela tem 3 andares: faixa fixa no topo, vídeo 16:9 no meio e chamada fixa embaixo. O vídeo de referência não está no repositório: ele fica em `referencia/` (fora do git). A limpeza (`ferramentas/limpar.py`) lê essa pasta e grava os quadros sem texto em `saida/limpo/` (também fora do git).

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Fala | tradução 1 para 1, frase por frase, com o mesmo tempo (`narracao/ROTEIRO_PT.md`) |
| Formato | mesmos 3 andares, nas mesmas medidas (`estilo.js`, `TELA` e `FAIXAS`) |
| Efeitos | mesmos tipos e mesmos instantes; cada som nasce de uma ação na tela (`sons/eventos.json`) |
| Imagem | a filmagem original, sem o texto em inglês; por cima, só a edição em português (faixas, legenda, textos grandes, telas traduzidas) |

## Decisões do caso

- **Base = a filmagem original (correção do Felipe).** "Copiar o estilo de edição" quer dizer editar por cima da filmagem dele, não recriar a pessoa. O boneco 3D (`takes/video.js`) fica só como histórico.
- **Tirar o inglês sem borrar o rosto.** Só os traços das letras viram máscara, somando 3 quadros antes e depois (texto em fade). Onde a detecção erra, `ferramentas/limpar_ajustes.json` corrige por trecho: `placa` (neon), `painel`, `apagar` (resto que ficou) e `proteger` (rosto, ícones, REC, números da contagem que não são texto a traduzir).
- **Telas e interfaces em português no lugar exato.** `ferramentas/interface_pt.json` traz o texto em inglês, a tradução e o intervalo. `ferramentas/interface.py` segue a caixa do texto original quadro a quadro e grava `takes/interface.json`, que a página desenha com a cor e o tamanho medidos.
- **A voz foi gerada uma vez e encaixada no tempo original.** Uma frase pode começar até 0,30 s antes, e um bloco de frases é acelerado por igual (no máximo 1,12x) (`ferramentas/colocar_voz.py`).
- **Efeitos 16 dB abaixo da voz.** Eles abaixam sozinhos quando a voz baixa, para nunca ficar a menos de 10 dB (`ferramentas/mixar.py`).
- **Servidor próprio na porta 8791.** A porta 8766 do README estava ocupada por outra cópia do repositório, servindo arquivos de outra pasta.

## Como rodar

Comandos a partir de `casos/edicao-um-prompt/`, menos o servidor e o render (raiz do repositório). Processos pesados em prioridade baixa (`start //LOW //B //WAIT ...`).

1. Limpeza (cerca de 1 h para os 92 s, em pedaços): `python ferramentas/limpar.py referencia/ref.mp4 T0 T1 saida/limpo`. Grava `saida/limpo/NNNNN.jpg` e junta as caixas de texto achadas em `saida/limpo/caixas.json`.
2. Telas em português: `python ferramentas/interface.py referencia/ref.mp4 saida/limpo/caixas.json ferramentas/interface_pt.json takes/interface.json`.
3. `python -m http.server 8791` na raiz do repositório.
4. Quadros de teste: `PORTA=8791 node nucleo/quadro.mjs pagina=casos/edicao-um-prompt/takes/real.html w=540 h=960 t=1,5,12 saida=casos/edicao-um-prompt/revisao/q`.
5. Vídeo mudo: `PORTA=8791 node nucleo/render.mjs pagina=casos/edicao-um-prompt/takes/real.html duracao=92 saida=casos/edicao-um-prompt/saida/final/video.mp4 w=1080 h=1920 fps=25`. Cerca de 170 ms por quadro, uns 7 min para o vídeo inteiro.
6. Áudio: `python ferramentas/mixar.py 92 saida/audio.wav`.
7. Juntar os dois com ffmpeg (`-map 0:v -map 1:a -c:v libx264 -crf 20 -c:a aac -shortest -movflags +faststart`).

## Documentos

Em `docs/`: ANALISE, CONCEITO, PLANO, REVISAO, PROXIMOS e `antes_depois.mp4` (trecho aprovado contra o mesmo trecho no vídeo final). O que mudou depois do trecho está em `MUDANCA.md`.
