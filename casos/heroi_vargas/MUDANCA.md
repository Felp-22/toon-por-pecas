# Mudança: heroi_vargas (Getúlio Vargas, Estado Novo 1937–1945, @vilaoxheroi)

## O que é
- Vídeo de 70,6 s, 26 planos, no estilo aprovado no Stálin (`ditador-luz`): cenário 3D em three.js com luz e sombra reais, personagens 2D desenhados em Canvas e colados como recortes, bloom, vinheta e grão, sem GTAO.
- Gancho (H07): o programa que toda rádio é obrigada a tocar (Hora do Brasil, hoje A Voz do Brasil). Depois: Congresso fechado (1937), bandeiras estaduais queimadas, DIP (1939) e censura, Estadão tomado (1940–1945), polícia política, deposição (1945). Fontes em `roteiros\heroi_vargas_fontes.md` (fora do repositório, copiada para a entrega como `fontes.md`).
- Datas: o programa nasceu em 22/07/1935 (Programa Nacional); a transmissão obrigatória em todo o país, como Hora do Brasil, começa em janeiro de 1938. Por isso a fala diz "em 1938, toda rádio é obrigada", e não "ele cria".
- Não repete o Salazar (H08): sem lápis azul, sem isqueiro, sem PIDE.

## Arquivos
- Do `heroi_mao` sem mudança de técnica: `luz.js`, `texturas.js`, `texturas_vila.js`, `recortes.js`, `molde_stalin.js`, `mundo.js`, `filme.html`.
- `legenda.js`: palavras em vermelho do Vargas. `cena_capsulas.js`: título "VARGAS" e "HORA DO BRASIL".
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
