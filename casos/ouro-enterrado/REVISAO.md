# Revisão do trecho 0 a 16,3 s (nosso vídeo, assistido sozinho)

Arquivo: `saida/trecho/trecho.mp4` (1080x1920, 30 qps, 16,3 s, voz + 20 efeitos + música). Assisti sem a referência ao lado, quadro a quadro (folha de 1 em 1 s: `saida/trecho/folha_seg.jpg`) e com som.

## O que o espectador entende, segundo a segundo

| s | Na tela | Fala | O espectador entende | Problema? |
|---|---|---|---|---|
| 0 | quintal visto de lado com corte no chão; homem segura um pote dourado na beira de um buraco | "Ele enterrou todo o **ouro**" | um homem vai esconder ouro no chão | não |
| 1 | o pote desce no buraco, moedas tilintam; toupeira espia na sua toca | "...ouro" | o ouro foi parar debaixo da terra | toupeira encosta no fim da legenda (aceito, some em 2,5 s) |
| 2 | buraco tapado, homem em cima; pote brilha no corte | "no próprio quintal." | ele tapou; só nós vemos onde está | não |
| 3 | chicote para o rosto do homem, olhos para cima, coçando a cabeça com a pá | "Depois esqueceu onde." | ele não lembra | não |
| 4 | chicote para debaixo da terra: pote brilhando | "Você vê." | nós (espectador) sabemos onde está | não |
| 5 | câmera sobe do pote até os pés do homem, logo acima | "Ele não." | ele está em cima e não sabe | não |
| 6 | cava perto do poço, duas pazadas com terra voando | "Aí ele cava perto do poço." | primeira tentativa | lâmina da pá passa pela área da legenda por ~0,3 s (a pá cruza, não cobre o texto) |
| 7 | chicote: olhar vazio para o buraco | "Nada." | não achou | não |
| 8 | cava ao lado do bode, terra espirra | "Cava embaixo do bode." | segunda tentativa, agora sob o bode | não |
| 9 | o bode afundou num buraco, homem dá de ombros | "Nada." | de novo nada | não |
| 10 | close do bode, sobrancelhas bravas, boca aberta, berro | "Só um bode **bravo**." | o bode ficou furioso | não |
| 11 a 12 | plano alto: quintal cheio de buracos, sol a pino, pote ainda brilha no corte à direita | "Ao meio-dia, está no buraco **dezenove**," | passou o tempo, muitos buracos, e o ouro continua no mesmo lugar | homem pequeno no plano (de propósito: o assunto são os buracos) |
| 13 a 14 | chicote: muro do vizinho; ele sobe e apoia os braços | "e o vizinho se debruça no muro:" | entra o vizinho curioso | não |
| 15 a 16 | close do vizinho de fez e bigode, boing | "Plantando batata?" | a piada do vizinho | não |

## Checagens

- **Área segura:** folhas `saida/teste/folha_f.jpg` e `folha_g.jpg` com as caixas verdes. Legenda centrada em x 478, y 1440, até 780 px, termina antes de y 1500. Rostos e o pote ficam acima de y 1250 em todos os planos depois do ajuste.
- **Cortes em chicote:** borrão só ±0,15 s em volta de cada corte (7 amostras), com o chicote soando 0,08 s antes.
- **Causa e efeito:** os buracos ficam; o bode continua no buraco depois de 9 s; o pote nunca se mexe; a luz do meio-dia entra em 10,5 s com a fala "Ao meio-dia".
- **Som:** volume integrado −16,8 LUFS; música baixa (−18 dB) e mais baixa ainda no berro do bode (9,3 a 10,5 s). Todos os efeitos do original nesse trecho estão no mesmo instante ±0,4 s (lista em `narracao/sons.json`).
- **Sem pixel nem som do original:** `saida/logs/prova_sem_referencia.txt` (log do servidor: zero pedidos à pasta referencia; o código do filme não cita a pasta).

## Corrigido antes de enviar

1. Pote caía na área da legenda (P01, P04): pote mais raso e câmera reapontada.
2. Planos muito fechados (P01, P02, P06, P07, P08): câmera recuada.
3. Bode parecia sonolento: olho aberto, sobrancelha mais brava, boca visível.
4. Muro do vizinho era um bloco liso: textura de tijolo e arremate.
5. No plano alto aparecia céu branco por baixo do chão: base de terra escura.
6. Legenda picada demais: blocos de até 30 letras, "e/o/de/no..." passam para o bloco seguinte.

## Ainda abaixo da referência

- Braços e pernas são tubos simples; a referência tem mãos com dedos e mais expressão no rosto.
  - Depois do envio (pedido do Orquestrador, sem render novo): mãos com 3 dedos e polegar que fecham ao segurar a pá e abrem ao dar de ombros, punho de manga e manga mais cheia perto do pulso; mãos do vizinho agora apoiadas em cima do muro. Quadros de teste: `saida/teste/maos_zoom.jpg` e `viz_maos.jpg`. Entra no próximo render.
- Pouca animação secundária (roupa, barba) e o homem anda pouco entre os planos.

## Revisão 2 (20/12): voz Cassio Cruz e mãos novas
- Voz trocada pela aprovada **Cassio Cruz** (eleven_v4_turbo), gerada UMA vez pelo portão `Shared/elevenlabs/eleven.py` (`ferramentas/gerar_voz_trecho.py`, 253 caracteres, fatia testes). Só o texto das frases 1 a 8.
- Encaixe (`ferramentas/montar_voz_trecho.py`): cada frase entra no mesmo instante de antes, então cortes, efeitos e imagem não mudaram. Aceleração de 1,0x a 1,31x (antes chegava a 1,42x). Termina em 16,19 s, dentro dos 16,3 s.
- Conferência com transcrição automática: o texto volta inteiro e certo; legenda e fala com diferença de 0,2 a 0,4 s no máximo. Volume final −14,8 LUFS.
- Render novo com as mãos de 3 dedos e polegar. Folha a cada 1 s junto do original: `saida/revisao/folha_lado.jpg`. Legenda dentro da área segura em todos os quadros.
- Lado a lado (original à esquerda, só o som do nosso): `C:\Users\felip\Downloads\mashallah_lado_a_lado.mp4`. O original só entra nessa montagem, nunca no nosso render.
- A voz anterior (Cicero) ficou guardada em `saida/audio/cicero/`.
