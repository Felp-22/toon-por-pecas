# MUDANÇA: branch `monte-o-bicho/caso-leopardo-das-neves`

## O que mudou

1. **Caso novo, `casos/leopardo-das-neves`:** vídeo vertical "monte um bicho". Um gato cai no Everest e ganha, problema por problema, as partes de um leopardo-das-neves. O resumo e as decisões estão em `casos/leopardo-das-neves/CASO.md`.
2. **Pelo de verdade feito com three.js:** usa a técnica de *cascas*, umas 30 camadas da mesma peça, cada uma um pouco para fora, desenhando os fios. Está em `pecas.js`. Ela permite que o pelo cresça, fique cinza, ganhe manchas e congele subindo das patas, tudo com uniforms animados no tempo.
3. **Telas do formato, em `tela.js`:**
   - legenda de uma palavra por vez;
   - selos pílula com ícone (certo, gelo, alerta e erro);
   - rótulo com seta;
   - "?" sobre a cabeça;
   - chicote, um borrão de passagem entre planos.
4. **O núcleo não mudou.** `python nucleo/checar_generico.py` passa.

5. **Vídeo inteiro de 60 s (segunda etapa):**
   - rosetas abertas no lugar de bolinhas;
   - cauda de 14 gomos, grossa, que cresce para 90 cm e vira cachecol;
   - neve com textura de vento e pegadas;
   - céu com nuvens e estrelas;
   - penhascos e carneiros;
   - raio-X dos pulmões e do nariz;
   - molas nas patas;
   - mais planos de perfil e 3/4.

## Por quê

- O formato de referência é um bicho 3D peludo que muda de pelagem na frente da câmera. Com material liso, sem pelo, não dá para mostrar "o pelo cresce" nem "fica cinza".
- Tudo foi feito do zero, sem Blender e sem usar nada do original.

## Antes e depois

`casos/leopardo-das-neves/docs/antes_depois.mp4` (6 s, menos de 1 MB). À esquerda está a prévia antiga; à direita, a versão revisada. Na antiga, a régua ficava dentro do pelo, que parecia capim. Na nova, a régua aparece em pé nas costas, com o gato de perfil, e as manchas estão mais fortes.

`casos/leopardo-das-neves/docs/antes_depois_60s.mp4` (5 s, 0,5 MB). À esquerda está o trecho de 15 s aprovado; à direita, o vídeo final no mesmo tempo. Mostra as rosetas no lugar das bolinhas, a neve com textura e pegadas e a câmera em 3/4.

Os vídeos grandes ficam só no PC, fora do git:
- `C:\Trabalho\producao-richyanimals\final.mp4` (60 s, 165 MB);
- `C:\Trabalho\producao-richyanimals\lado_a_lado.mp4` (30 MB);
- `C:\Trabalho\producao-richyanimals\trecho_15s.mp4` (33 MB);
- `C:\Trabalho\producao-richyanimals\trecho_lado_a_lado.mp4`.

## Como afeta os próximos vídeos

- Qualquer bicho peludo pode reaproveitar a ideia de `materialPelo`, com comprimento, densidade, cor, manchas e gelo controlados por uniforms. Para ir ao núcleo, ela precisa virar genérica primeiro: tirar as cores e as manchas do caso.
- Para fazer um render só com o pelo: `node nucleo/render.mjs pagina=casos/leopardo-das-neves/takes/filme.html duracao=15 w=1080 h=1920 fps=30`. Em 1080x1920 leva de 50 a 90 ms por quadro (60 s em uns 3 min).
- **Atenção:** pelo de cascas com câmera muito perto vira "capim". Deixe a câmera a mais de 1 m do corpo ou use pelo curto nos closes.
