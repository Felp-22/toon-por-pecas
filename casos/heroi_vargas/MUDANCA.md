# Mudança: heroi_vargas (Getúlio Vargas, Estado Novo 1937–1945, @vilaoxheroi)

## O que é
- Vídeo de 70,6 s, 26 planos, no estilo aprovado no Stálin (`ditador-luz`): cenário 3D em three.js com luz e sombra reais, personagens 2D desenhados em Canvas e colados como recortes, bloom, vinheta e grão, sem GTAO.
- Gancho (H07): o programa que toda rádio é obrigada a tocar (Hora do Brasil, hoje A Voz do Brasil). Depois: Congresso fechado (1937), bandeiras estaduais queimadas, DIP (1939) e censura, Estadão tomado (1940–1945), polícia política, deposição (1945). Fontes em `roteiros\heroi_vargas_fontes.md` (fora do repositório, copiada para a entrega como `fontes.md`).
- Datas: o programa nasceu em 22/07/1935 (Programa Nacional); a transmissão obrigatória em todo o país, como Hora do Brasil, começa em janeiro de 1938. Por isso a fala diz "em 1938, toda rádio é obrigada", e não "ele cria".
- Não repete o Salazar (H08): sem lápis azul, sem isqueiro, sem PIDE.

## Arquivos
- Do `heroi_mao` sem mudança de técnica: `luz.js`, `texturas.js`, `texturas_vila.js`, `recortes.js`, `molde_stalin.js`, `mundo.js`, `filme.html`.
- `legenda.js`: palavras em vermelho do Vargas. `cena_capsulas.js`: nome "GETÚLIO VARGAS" no S2.
- `atores.js`: poses novas (cortar com tesoura, carimbar, charuto, apontar, guarda, dormir, susto) e props (charuto, jornal recortado, tesoura, carimbo).
- `elenco.js`: família (você, esposa, filha, avô), censor, três policiais, dois militares, o jornalista e o Vargas de charuto.
- `desenhos.js`: retrato do Vargas, painel do rádio (dial, ponteiro e letreiro), notas, balão do discurso, jornal, placas, carimbo CENSURADO, bandeiras genéricas de estado, papel de parede, cartaz de propaganda, calendário.
- Cenas (cada lugar é montado uma vez; a mesma gente fica no mesmo lugar em todos os planos):
  - `cena_capsulas.js`: S1, S2.
  - `cena_sala.js`: S3, S10–S13, S21, S24–S26. Sala com sofá, poltrona do avô, retrato, luminária pendurada e o rádio de capela (0,42 × 0,57 m numa mesinha de 0,70 m); porta à esquerda; celular de 15,5 cm só no S25.
  - `cena_rua.js`: S4–S9, S14, S18–S20, S22, S23. Uma rua só: DIP, praça com pira e mastros, palácio da Câmara (porta de 3,8 m), Casa dos Rádios, O Estado de S. Paulo.
  - `cena_dip.js`: S15–S17 (sala do censor: mesa, luminária verde, máquina de escrever, arquivo, cartaz e retrato).
- `filme.js`: junta os planos e avisa se faltar algum trecho.
- Ferramentas: `ferramentas/heroi_vargas/folha.py` (folha de quadros) no repositório; fora do repositório, em `ferramentas\heroi_vargas\`: `voz.py`, `narracao_js.py`, `efeitos.py`, `mixar.py`.

## Cuidados
- Bandeiras dos estados são desenhos genéricos (sem copiar bandeira real). A polícia política aparece só como uma batida na porta: sem violência, sem sangue.
- Área segura do Felipe: conteúdo dentro de x 70–1025 (y 250–1110) e x 70–887 (y 1110–1500), pés até y≈1340, legenda no y 1440.
- Som: efeitos gerados na ElevenLabs para este vídeo; teto de 10 dB abaixo da voz em toda janela de 50 ms; loudnorm −14 LUFS.

## Rodada 1 (conferência das prévias)
- S10–S12, S25, S26: a luz do rádio estourava a imagem; luz e brilho do painel caíram e a câmera desceu para o rádio ficar acima da legenda.
- S7: bloom mais fraco só nesse plano (o fogo deixava o céu branco); câmera mais alta e perto das bandeiras.
- S8: tirado o poste que ficava no meio da vitrine.
- S15–S16: luminária da mesa mais fraca (o jornal estourava).
- S18, S23: câmera mais perto; S21: a câmera mostra a porta e o policial entra até a frente.
- S26: o braço de "você" saía na borda; ele fica fora deste plano.

## Gancho fixo (regra nova de 18/12 noite, ESTILO_V6 "Gancho")
- Fala 1 exata: "Um desses ditadores agora manda na sua vida. Vamos ver quem é." Fala 2: "É o Getúlio Vargas." (não "Caiu": tem dois sentidos, ele foi deposto). Sem "fugiu" e sem "vai mandar".
- Só as duas falas novas foram geradas (mesma voz e ajustes, `ferramentas\heroi_vargas\voz_gancho.py` fora do repositório) e coladas antes da frase 3 antiga; a abertura ficou 1,109 s mais longa.
- `luz.js`: `DESLOC`; os planos do S3 em diante andam 1,109 s e as animações recebem o tempo antigo, então nada muda dentro deles. S1 0–3,85 (roleta durante a fala 1), S2 3,85–5,409 (nome).
- Roleta só de ditadores: saíram Ivã e Calígula (não eram ditadores), entraram Mussolini e Salazar.
- Tarja "QUEM MANDA NA SUA VIDA?" (antes "LADO SOMBRIO") até o fim do S2, 860 px de largura com fundo escuro liso para a placa da cápsula não cruzar o texto. Tirado "HORA DO BRASIL" da abertura.
- Nada desfocado na frente: a galeria não tem profundidade de campo; o vidro das cápsulas é transparente e nítido.
- Som: `roleta_longa` (4 s, desacelera) no S1, impacto em 3,7 s, demais camadas +1,109 s.

## Volta ao gancho tradicional (Felipe, 18/12 noite, ESTILO_V6)
- Para ditadores vale o formato tradicional: começa direto na roleta com "Um ditador vai mandar na sua vida." e para em "Caiu o Getúlio Vargas.". A voz e os tempos voltaram aos originais (`DESLOC = 0` em `luz.js`; S1 0–2,2, S2 2,2–4,3).
- Ficam da rodada anterior: tarja "QUEM MANDA NA SUA VIDA?" (860 px, até 4,3 s), roleta só de ditadores do século 20 (Mussolini e Salazar no lugar de Ivã e Calígula), nome GETÚLIO VARGAS no S2, nada desfocado na frente.
- Bug das pernas: "você" ficava dentro do braço do sofá (x 0,82, z -1,5) e as pernas sumiam nele. Agora fica em x 0,98, z -1,38, na frente do braço; as pernas aparecem nos planos da sala.

## Gancho limpo (Orquestrador, 18/12, reprovação do Mao v6; ref. commit 384852e)
- Tirada a linha vertical amarela do ponteiro da roleta (S1 e começo do S2).
- Tirado o letreiro de neon "DITADORES" acima das cápsulas.
- CTA de seguir no fim (ESTILO_V6 item 13) com a fala já gravada `audio\cta_seguir.mp3`; entrega `final_cta.mp4`, `final_cta_ultimos3s.jpg`, `gancho_0-4s.mp4` e `gancho_folha.jpg`. Data: 23/12 às 08:08.

## Roleta trava no nome (Felipe 19/12, ESTILO_V6; Orquestrador)
- Sem "Caiu o": a voz é a mesma gravação, com "Caiu o" silenciado de 2,65 s a 3,198 s e fade de 12 ms até 3,210 s (início do "Getúlio" pela ElevenLabs: 3,214 s). Antes do nome não há ponto abaixo de -45 dB ("o Ge" é contínuo); o corte foi no mais quieto (-34 dB).
- S1 vai de 0 a 3,133 s (a roleta gira em silêncio, só com o som dela, `roleta_longa` já gravada) e trava no quadro 94; S2 começa em 3,133 s. Whisper small marca "Getúlio" em 3,04 s (diferença 0,09 s); início real 3,21 s (0,08 s).
- Voz: três pausas antigas (12,4, 39,2 e 52,6 s) tinham borda seca; ganharam fade (10 a 30 ms) sem mudar tempo. medir_picote: OK na voz e no mix.

## Nome regravado sozinho (19/12, 02h)
- Ordem do Orquestrador: gravar só "Getúlio Vargas." pelo portão (eleven_v4_turbo, mesma voz acdKA5HckGxoxxvy40dA, 15 caracteres, conta 4) e trocar se ficar limpo.
- Montagem em `trabalho/heroi_vargas/semcaiu/voz_sc.py` com a lógica de `Shared/voz/voz_sem_picote.py`: trecho velho zerado de 2,633 a 4,325 s (cortes a -240 dB), nome novo colado com fade de 8 ms (cortes a -58 e -71 dB), ganho -1,9 dB para casar o nível.
- Nome começa em 3,151 s; Whisper (small, mp4 final) põe "Getúlio" em 3,14 s; trava em 3,133 s. Sem resto de "o": o trecho antigo inteiro virou silêncio.
- Tom: altura 112,6 Hz contra 107,5 a 110 Hz das frases vizinhas; brilho e volume entre as frases 1 e 3.
- Remix completo; gancho renderizado de 0 a 4,4 s e emendado no quadro 130 (4,333 s, pausa zerada) no final_cta.mp4 e no final.mp4. medir_picote no wav e no mp4 --mix: NOTA OK.
- Versão anterior (corte a -34 dB) guardada em `entrega/heroi_vargas/reserva_corte34`.