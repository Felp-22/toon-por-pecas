# Mudança: heroi_salazar (Salazar, Estado Novo, @vilaoxheroi)

## O que é
- Vídeo de 67,1 s, 32 planos, no estilo aprovado do Stálin: cenário 3D em three.js com luz e sombra reais e personagens 2D colados como recortes. Molde de código: `heroi_hitler` (nosso).
- Gancho (H08): licença do governo para usar isqueiro e multa para quem acende sem ela; depois o lápis azul da censura e a PIDE. Roteiro em `roteiros/heroi_salazar.md`, fontes em `roteiros/heroi_salazar_fontes.md` (fora do worktree).

## Gancho fixo (BRIEF de 18/12 20:22)
- Fala 1 exata: "Um desses ditadores agora manda na sua vida. Vamos ver quem é." Fala 2: "Deu Salazar." ("Caiu o Salazar" foi trocado para não ter duplo sentido com a queda da cadeira no fim). A voz inteira foi gerada de novo (67,1 s).
- Roleta só com ditadores reais: Ivã e Calígula saíram e entraram Mussolini (quepe, farda escura, sem símbolo) e Trujillo (farda branca). Para no Salazar em "quem é". Nada desfocado na frente durante o gancho.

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
