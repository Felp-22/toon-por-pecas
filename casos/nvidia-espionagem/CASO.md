# Caso: nvidia-espionagem

Notícia editada em estilo "After Effects": vídeo de 80 s em inglês, narrado, sobre o caso Jensen Huang (Nvidia) e Alice Huang, as acusações de espionagem, a venda de chips para Singapura e a volta dele ao cargo. A referência não está no repositório (fica em `referencia/`, fora do git, e o render nunca a lê).

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Fala | 1 para 1: mesmas 33 frases, traduzidas, nos mesmos tempos (`narracao/ROTEIRO_ORIGINAL.md` e `ROTEIRO_PT.md`) |
| Som | os mesmos 39 efeitos nos mesmos instantes (`sons/eventos.json`), recriados no ElevenLabs |
| Pessoas | as mesmas pessoas da referência, com fotos públicas (`docs/FONTES.md`) |
| Visual | mesma linguagem (recortes, etiquetas, mira, glitch, manchetes), montada do zero |

## Decisões do caso

- **Sem 3D e sem Blender:** é um caso 2,5D em canvas (`motor/`). Câmera por teclas com Catmull-Rom, como em `nucleo/camera.js`, e camadas com profundidade (paralaxe).
- **Vertical 1080x1920 a 30 qps** (a referência é 16:9 a 24 qps): a entrega é para Reels/Shorts.
- **Voz gerada uma vez só** depois do roteiro fechado (Matheus Moretti, eleven_v4, velocidade 1,1). Cada frase é encaixada no tempo da original (`ferramentas/encaixar_voz.py`), acelerando no máximo 1,40x.
- **Efeitos sempre 10 dB ou mais abaixo da voz** (alvo 16 dB), conferido em janelas de 50 ms (`ferramentas/mixar.py`, `sons/mix_margem.json`).
- **Manchetes recriadas em português**, com a nota "Recriação em português" no próprio quadro.
- **Marca da Nvidia escrita com a nossa fonte**, sem o logotipo oficial.
- **Recortes de foto** por receita (`imagens/receitas.json` + `ferramentas/preparar_imagens.py`): o recorte automático pega gente do fundo; cada receita apaga essas áreas à mão.

## Como renderizar

Servidor na raiz do repositório numa porta livre, guardando o log (prova de que `referencia/` nunca é lida):

    python -u -m http.server 18800 --bind 127.0.0.1 2> log_servidor.txt
    PORTA=18800 node nucleo/render.mjs pagina=casos/nvidia-espionagem/video.html duracao=80.17 saida=casos/nvidia-espionagem/saida/video.mp4 w=1080 h=1920 fps=30

Depois juntar com `sons/mix.wav` no ffmpeg.
