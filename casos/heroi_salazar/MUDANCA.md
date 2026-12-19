# Mudança: heroi_salazar (Salazar, Estado Novo, @vilaoxheroi)

## O que é
- Vídeo de 67,1 s, 32 planos, no estilo aprovado do Stálin: cenário 3D em three.js com luz e sombra reais e personagens 2D colados como recortes. Molde de código: `heroi_hitler` (nosso).
- Gancho (H08): licença do governo para usar isqueiro e multa para quem acende sem ela; depois o lápis azul da censura e a PIDE. Roteiro em `roteiros/heroi_salazar.md`, fontes em `roteiros/heroi_salazar_fontes.md` (fora do worktree).

## Gancho tradicional (CORREÇÃO do Felipe, 18/12 noite; ESTILO_V6 "Gancho")
- Começa direto na roleta. Fala 1: "Um ditador vai mandar na sua vida." (0,18–2,29 s). Fala 2: "Caiu o Salazar." (4,14–5,30 s), no corte para o título. Entre as duas, a roleta desacelera com o som dela.
- O gancho fixo "Um desses ditadores agora manda… Vamos ver quem é." / "Deu Salazar." saiu. Só as falas 1 e 2 foram geradas de novo (`trabalho\heroi_salazar\voz_gancho.py`); da fala 3 em diante a voz e todos os tempos ficaram iguais.
- Continuam: tarja dos primeiros 4 s "QUEM MANDA NA SUA VIDA?" (máximo 860 px), roleta só de ditadores do século 20 (Mussolini e Trujillo no lugar de Ivã e Calígula), nada desfocado na frente.

## Bug das pernas que somem
- Quem estava sentado era só o tronco (`corte: 0.66`), e embaixo da mesa do café, da mesa da cela e da cadeira de lona aparecia o vazio. Agora `recorte()` dá ao sentado coxas (plano deitado até o joelho) e canelas com sapatos (plano em pé, 0,27 m à frente) até o chão. Para o Salazar (desenho próprio) a cor da calça vai em `pernas: { calca, assento }`.

## Arquivos
- Copiados do Hitler e ajustados: `luz.js`, `recortes.js`, `texturas.js`, `legenda.js`, `estilo.js`, `cena_capsulas.js`, `cena_retrato.js`.
- Novos:
  - `elenco.js`: você, sua esposa, o fiscal, o vizinho, o censor, o bufo, agentes da PIDE (sobretudo e chapéu comuns, sem emblema), o Salazar.
  - `objetos.js`: licença de isqueiro, talão de multa, caixas "Fósforos Nacionais", prova de jornal, passaporte, autorização, calendário de ano, placa do Tarrafal, retrato, isqueiro/fósforo/caderno 2D, lâmpada pendente.
  - `cena_rua.js` (P3–P10, P30, P31), `cena_censura.js` (P11–P14), `cena_casa.js` (P15–P21, P27), `cena_cela.js` (P22, P23), `cena_tarrafal.js` (P24–P26), `cena_gabinete.js` (P28, P29).
  - `ritmo.js` (ESTILO_V6): tarja curta que muda a cada plano, transições chicote/zoom/flash de 0,25 s, tremor nos impactos, quadro inclinado nos momentos tensos, e `PALCO_PLANO` (enquadramento por plano dentro da área segura).
  - `medidas.js`: cortes dos 32 planos tirados da linha da voz (cada corte entre palavras, na palavra-chave).

## Regras seguidas
- Área segura: palco `{ s: .91, cx: 505 }` com ajuste por plano para pés e rostos ficarem entre y 250 e 1340; legenda em y 1440.
- Tarrafal e mortes com respeito: só portão, a "frigideira" vazia e a placa com flores; sem vítima na tela e sem piada. Voz de narrador.
- GTAO desligado (recortes nunca ficam transparentes).
- Som fora do repositório (`trabalho\heroi_salazar\gerar_efeitos.py`, `mixar.py`): efeitos ElevenLabs ~16 dB abaixo da voz (nunca menos de 10,5 em 50 ms), ambientes 32 dB abaixo, -14 LUFS.

## Revisões pela folha de quadros
- Pés no fim do quadro em planos de corpo inteiro: corrigidos com `PALCO_PLANO`.
- P21: agentes pequenos na porta viraram plano médio, a folha da porta passa na frente.
- P23: você estava fora do quadro; agora fica sob os riscos dos dias.
- P26: flores da frente movidas para não cobrir a legenda.
- `teste_elenco.html` é só de teste local e não entra no commit.

## Voz sem picote (18/12, 23h40)

- medir_picote.py deu RUIM: a frase 21 ("Você sobreviveria?") começava seca em 64,75 s depois de 400 ms de silêncio digital (o voz.py cortava 30 ms antes da 1a letra).
- Refeita só essa emenda com a voz já gravada (voz.wav, atempo 1.10), usando achar_corte/pedaco/montar de Shared\voz\voz_sem_picote.py: corte a -77 dB, fade de 8 ms. Tempo da fala igual em 10 ms, legendas sem mudança. Script: trabalho\heroi_salazar\voz_frase21.py.
- Depois: voz_final.wav NOTA OK; final_cta.mp4 --mix NOTA OK; -14,2 LUFS, pico -1,0.
- Próximos vídeos: começar o quadro 0 já com as cápsulas na tela (dica do Orquestrador).
