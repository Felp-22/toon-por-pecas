# Caso: patos

"Fazenda de patos que se sustenta sozinha": vídeo vertical de 146,26 s, 44 takes, refeito com o método a partir do patos v3.
Referência de estilo e ritmo: @codebruh_ (original fora do git, em `E:\Trabalho\video-01-patos-v2\referencia\orig.mp4`).

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Tempo | o do v3, take a take (mesmo roteiro, mesma voz, mesma mixagem `mix_v3.wav`) |
| Câmera | uma curva contínua, sem cortes secos, como a referência |
| Composição | maquete em corte de verdade: lago em meia-tigela, lona, água com volume, biofiltro de pedras soltas |
| Estilo | toon de 3 tons com contorno; rótulos de letra gorda colorida com traço escuro |

## Decisões do caso

- **Um mundo só e um relógio só.** `takes/pecas.js` monta o mundo, `takes/atuacao.js` põe tudo no tempo do vídeo T, `takes/cameras.js` tem a curva global. Cada `tNN.js` só chama `paginaDoTake(N)` (`takes/comum.js`), então nada pula entre takes.
- **30 quadros/s** como a referência; o take N vai do quadro round(t0·30) a round(t1·30)−1.
- **Contra os defeitos do v3:** nada coplanar (1 cm ou polygonOffset), água refeita por nível com cache (sem poça piscando), personagens de peças rígidas (braço não some, roupa não deforma), biofiltro feito de pedras soltas com pedrinhas dentro e plantas que nascem entre elas.
- **Áudio:** cópia congelada de `mix_v3.wav` em `E:\Trabalho\video-01-patos-toon\audio`. Nenhuma voz nova.
- **Render:** `ferramentas/render_nvenc.mjs` (h264_nvenc cq 19) pela trava (`ferramentas/com_trava.ps1`), um de cada vez.

## Ferramentas

- `ferramentas/gerar_narracao.mjs`: tempos, palavras por take e fichas a partir dos arquivos do v3.
- `ferramentas/gerar_paginas.mjs`: as 44 páginas finas.
- `ferramentas/quadros.mjs`: quadros de teste no tempo do vídeo e folha única.
- `ferramentas/checar_camera.mjs`: câmera dentro do chão e dentro da casinha (os trancos agora são medidos por `nucleo/checar.mjs`).
- `takes/assuntos.js`: o assunto de cada frase, lido por `node nucleo/checar.mjs pagina=casos/patos/takes/t01.html global=1 curva=casos/patos/takes/cameras.js`.

## Revisão r1 (corrigida no núcleo) [I-23]

- Câmera no telhado na fala da bomba (40 s): teclas novas apontando para a bomba e o painel; curva do núcleo (`curvaSuave`, sigma 0,3).
- Rótulos amontoados no ciclo (134–141 s): todos por `desenharRotulos`; ciclo em roda com `rodaNaTela`.
- Raposa pequena e no canto (93–96 s): câmera mais perto e curva que não passa do ponto.
- Mangueira em arco (2–4 s): mangueira por `pontosDeCabo` deitada no chão; jato por `pontosDeJato` com alcance de 0,9 m.
- Trancos (19 trechos medidos, aceleração máxima 67): 0 trechos, máxima 24,6.
