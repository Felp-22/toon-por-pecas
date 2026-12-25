# O que mudou e por quê
Caso novo, sem tocar no núcleo.
1. **Personagem nova em material macio**, sem contorno: a referência deste caso é 3D com luz de estúdio, não desenho.
   Antes (núcleo): `MeshToonMaterial` + contorno. Agora (caso): `MeshPhysicalMaterial` + 12 amostras de sol por quadro.
2. **Cabelo em mechas** (`mecha()`): tubo achatado com sulcos, do risco até a lateral, e depois solto. Faces viradas para dentro davam sombra suja; a ordem dos triângulos foi corrigida.
3. **Pálpebra como meia esfera que gira**: um número só vai de arregalado (-0,68) a fechado (0,7).
4. **Sapato em três tempos** (chão, mão, pé): o objeto aparece antes de ser usado.
5. **Render em trechos de 6 s com retomada**: se a placa de vídeo reiniciar, só o trecho atual se perde.
