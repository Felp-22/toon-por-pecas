# MUDANCA: segredo-ninja/caso-segredo-jiraiya

Este branch cria o caso novo `casos/segredo-jiraiya/`, com o trecho de abertura de 15,75 s. Ele não muda nada em `nucleo/`, nos papéis, no método nem no main.

## O que entra

- `casos/segredo-jiraiya/`, com estes arquivos:
  - **CASO.md:** alvo de fidelidade e decisões do caso.
  - **estilo.js:** paleta por assunto, legenda, tarja e zoom máximo.
  - **pecas.js:** personagens em busto, fundos e gráficos, em canvas 2D.
  - **takes/trecho.html, trecho.js e trecho_planos.js:** os 20 planos ligados às palavras da narração.
  - **narracao/:** montagem frase a frase da voz gerada uma vez (`montar_voz.py`), portão de picote (`conferir_voz.py`), tempos por palavra e texto exibido. O áudio fica fora do git.
  - **som/mixar_trecho.py:** voz, efeitos ElevenLabs e trilha própria, normalizados em -14 LUFS.
  - **fichas/trecho.md:** cortes que andaram e correções da revisão.
  - **vocabulario.txt:** termos do caso, para o `nucleo/checar_generico.py`.

## O que não entra

- **Fora do git:** vídeo, áudio (wav e mp3), referência e chaves. Ficam em `.gitignore` e em `casos/segredo-jiraiya/.gitignore`.
- **Arquivo do npm:** o `package-lock.json` que o `npm install` criou fica de fora, porque não é parte do caso.

## Como rodar

1. Sirva a raiz do repositório: `python -m http.server 8771`.
2. Renderize: `PORTA=8771 node nucleo/render.mjs pagina=casos/segredo-jiraiya/takes/trecho.html duracao=15.75 saida=casos/segredo-jiraiya/saida/trecho_video.mp4 fps=30`.
3. Mixe e junte o som: `python casos/segredo-jiraiya/som/mixar_trecho.py`.
