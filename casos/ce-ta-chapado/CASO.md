# Caso: ce-ta-chapado
- **Referência:** @goofdilemma, reel DhL-UHSTsfy (44,9 s). O vídeo não está no repositório.
- **Alvo:** ritmo, câmera, composição e estilo iguais ao formato; personagens, objetos e mundo próprios.
- **Formato:** 1080x1920, 30 fps, 50,1 s, 22 planos numa página só (`video.html`).
- **Tempo:** tudo sai de `narracao/tempos.json` (falas, palavras e volume por quadro). Mudou a voz, os planos se ajustam sozinhos.
- **Parâmetros:** lente 34°, luz quente de frente e azul por trás, fundo com desfoque de 2,6 px, legenda Poppins 900 de até 88 px em y 1430, selo em y 282, centro da cena em x 505.
- **Peças:** `pecas.js` (`loftGeo` faz quase tudo: cabeça, tronco, membros, garrafas). Braço por IK com a mão presa ao celular.
- **Espelho:** `Reflector` do three.js; o reflexo é o próprio personagem, não uma cópia.
- **Rodar:** `python -m http.server 8931` e `PORTA=8931 node nucleo/render.mjs pagina=casos/ce-ta-chapado/video.html duracao=50.1333 fps=30 saida=...`
