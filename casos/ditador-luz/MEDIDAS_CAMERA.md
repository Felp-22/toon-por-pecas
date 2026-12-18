# Câmera: original x nosso (medido, não chutado)

Método: `ferramentas\medir_camera.py`. Pontos rastreados quadro a quadro (Lucas-Kanade, OpenCV) e movimento dominante do cenário com RANSAC, ignorando a faixa da legenda e quem se mexe. Valores em 1080x1920. Zoom positivo = câmera chega perto. "Pan" = quanto a imagem anda (y positivo = imagem desce, câmera inclina para cima). Cortes do original detectados em 7,37 · 10,00 · 15,00 · 16,27 · 18,30 · 20,83 s.

| Plano | Duração orig / nosso | Pan orig / nosso | Zoom orig / nosso | Perfil orig (terços) | Perfil nosso (terços) | Teste anterior (lento) |
|---|---|---|---|---|---|---|
| Pátio P3 | 2,59 s / 2,63 s | 196 px (76 px/s) / 187 px (72 px/s) | −7,7% (−3,0%/s) / −8,6% (−3,3%/s) | 63 / 109 / 57 px/s: já começa andando, mais rápido no meio | 61 / 97 / 58 px/s | 8 px e +3,9% |
| Cozinha P8 (ombro) | 1,23 s / 1,27 s | 7 px / 8 px | +12,0% (+9,8%/s) / +12,0% (+9,6%/s) | +9,2 / +9,3 / +9,9 %/s: constante, sem frear | +8,9 / +9,0 / +8,9 %/s | +5,3% |
| Cozinha P9 (close) | 1,99 s / 2,03 s | 2 px / 9 px | +18,5% (+9,3%/s) / +18,2% (+9,2%/s) | +7,9 / +9,4 / +8,6 %/s: constante | +8,6 / +8,7 / +8,7 %/s | +9,3% |
| Salão P10 | 2,49 s / 2,54 s | 12 px / 1 px | +49,6% (+19,9%/s) / +48,4% (+19,2%/s) | +14,9 / +16,5 / +17,6 %/s: avanço constante (o zoom cresce ao chegar perto) | +15,6 / +15,8 / +16,0 %/s | +10,1% |

Conclusões:
- O original não freia nem começa parado: a câmera já entra andando, em velocidade quase constante. O nosso teste anterior usava aceleração suave (começa e termina parada) e andava de 2 a 5 vezes menos.
- O pátio do original recua e inclina para cima (a imagem desce cerca de 196 px). No teste anterior, o nosso avançava.

# Som: nível do ambiente (média no trecho, em relação à voz)

| Plano | Original (stems do demucs) | Nosso agora | Nosso antes |
|---|---|---|---|
| Pátio P3 | −15,0 dB, com o golpe do corte dentro (ambiente e golpe não foram separados) | ambiente −32,5 dB; golpe grave −16,0 dB | ~−16 dB |
| Cozinha P8+P9 | −31,2 / −34,6 dB | −33,3 dB | ~−16 dB |
| Salão P10 | −33,6 dB | −32,9 dB | ~−16 dB |

Nesses três trechos, o original só tem efeito pontual no corte do pátio. Na cozinha e no salão não tem, então lá não pus nenhum.
