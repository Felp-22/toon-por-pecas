# Caso: edicao-um-prompt

Segundo caso do método. Tudo o que está aqui vale só para este vídeo.

## Referência

Reel vertical de 92 s em inglês, com um criador falando para a câmera, de fone, e uma edição cheia de efeitos: legenda palavra por palavra, textos grandes, recortes, janelas, fundo trocado e efeitos sonoros. A tela tem 3 andares: faixa fixa no topo, vídeo 16:9 no meio e chamada fixa embaixo. O vídeo de referência não está no repositório: ele fica em `referencia/` (fora do git), e nenhum arquivo do render lê essa pasta.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Fala | tradução 1 para 1, frase por frase, com o mesmo tempo (`narracao/ROTEIRO_PT.md`) |
| Formato | mesmos 3 andares, nas mesmas medidas (`estilo.js`, `TELA` e `FAIXAS`) |
| Efeitos | mesmos tipos e mesmos instantes; cada som nasce de uma ação na tela (`sons/eventos.json`) |
| Imagem | tudo do zero: o apresentador vira um boneco 3D toon, e os ícones são genéricos |

## Decisões do caso

- **O apresentador vira um boneco 3D toon.** Ele é uma pessoa real: o boneco deixa claro que é uma representação, guarda só os traços que o identificam no vídeo (cabelo castanho ondulado, fone grande, camiseta cinza) e não usa nenhum pixel do original.
- **A faixa do meio é composta em camadas.** O quarto é renderizado separado do boneco, para desfocar o fundo como uma webcam e reaproveitar o boneco recortado sobre outros fundos.
- **A voz foi gerada uma vez e encaixada no tempo original.** Uma frase pode começar até 0,30 s antes, e um bloco de frases é acelerado por igual (no máximo 1,12x) (`ferramentas/colocar_voz.py`).
- **Efeitos 16 dB abaixo da voz.** Eles abaixam sozinhos quando a voz baixa, para nunca ficar a menos de 10 dB (`ferramentas/mixar.py`).
- **Servidor próprio na porta 8791.** A porta 8766 do README estava ocupada por outra cópia do repositório, servindo arquivos de outra pasta.

## Como rodar

1. `python -m http.server 8791` na raiz do repositório.
2. Quadros de teste: `PORTA=8791 node nucleo/quadro.mjs pagina=casos/edicao-um-prompt/takes/video.html w=540 h=960 t=1,5,12 saida=casos/edicao-um-prompt/revisao/q`.
3. Vídeo mudo: `PORTA=8791 node nucleo/render.mjs pagina=casos/edicao-um-prompt/takes/video.html duracao=17.6 saida=casos/edicao-um-prompt/saida/trecho_mudo.mp4 w=540 h=960 fps=25`.
4. Áudio: `python casos/edicao-um-prompt/ferramentas/mixar.py 17.6 casos/edicao-um-prompt/saida/audio_trecho.wav`.
5. Juntar os dois com ffmpeg.

## Documentos

Em `docs/`: ANALISE, CONCEITO, PLANO e REVISAO.
