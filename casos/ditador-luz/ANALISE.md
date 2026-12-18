# Análise técnica do original (Stálin, @nullnuclearbr) — quadro a quadro

Fonte: vídeo de referência, HEVC 1080x1920, 30 fps, 441 kbps; áudio AAC 64 kbps.
Material de apoio (local, fora do repositório): `analise_tecnica\` com quadros em tamanho cheio, 5 folhas de planos (37 planos x 3 quadros), stems do demucs e `som_camadas.txt`.

## 1. Técnica: cenário 3D com personagens 2D recortados

| O que se vê | Evidência no quadro | Conclusão |
|---|---|---|
| Cenário é 3D de verdade | perspectiva coerente em movimento (paralaxe entre cadeiras, plateia e parede em 18,33–20,87; parede do pátio em fuga em 7,4) | malha 3D com câmera real |
| Luz física | sombras de contato macias sob mesa e cadeiras; quedas de luz com a distância (salão escurece para o fundo); manchas de luz do poste no chão do pátio | luzes pontuais/spot com sombra suave, renderer PBR |
| Oclusão nos cantos | cantos parede/teto e pés das cadeiras escurecidos (23,8) | AO (ambient occlusion) |
| Brilho estourado | lâmpadas e pendentes com halo (bloom) em 10,5, 23,8, 26,3 | bloom pós-processado |
| Texturas sujas | reboco manchado e lascado, tinta verde descascando, piso octogonal, tacos em espinha, toalha xadrez com trama | texturas com cor + relevo |
| Personagens são PLANOS 2D | listras da camisa retas, sem curvar no corpo (17,2); braço segmentado da jaqueta é desenho chapado (23,8, 26,3); contorno vetorial; rosto com olhos grandes, sardas, barba pontilhada, bochecha rosada | recortes desenhados (estilo vetor) colados em planos na cena |
| Recortes recebem luz da cena | o rosto do vizinho escurece no lado longe do pendente; plateia ao fundo mais escura e amarelada | os planos usam material iluminado, não "unlit" |
| Desfoque de lente | pão em primeiro plano borrado em 17,2; "você" de costas borrado em 15,5 | profundidade de campo (DOF) |
| Vinheta e névoa | bordas escuras em todos os planos; ar enevoado no salão | pós-processo + névoa |
| Ruído/grão de render | **não dá para saber**: a compressão (441 kbps) apaga grão fino | – |
| Motor (Blender, Unity, Unreal) | **não dá para saber** pelo quadro | – |
| Se os recortes têm leve curvatura | **não dá para saber** com certeza; parecem planos | – |

**Conclusão:** three.js chega nesse nível. MeshStandardMaterial com texturas de cor+relevo+aspereza, sombras PCFSoft, GTAO (oclusão), bloom, profundidade de campo, névoa, vinheta e tom ACES. Personagens desenhados em Canvas 2D e colados em planos iluminados que projetam sombra. **Blender não é necessário.**

## 2. Câmera de cada plano (37 planos)

Lente em mm equivalente full-frame, estimada pela fuga das linhas. Altura em metros, estimada pela linha do horizonte e pela altura das pessoas.

| # | Tempo | Plano | Altura | Lente | Movimento |
|---|---|---|---|---|---|
| 1 | 0–4,57 | galeria de cápsulas, geral | ~1,6 m | ~24 mm | travelling lateral |
| 2 | 4,57–7,4 | cápsula, plano americano, título | ~1,5 m | ~35 mm | push curto + flash |
| 3 | 7,4–10,03 | pátio externo, geral | ~1 m, inclinada p/ cima | ~20 mm | avança e sobe devagar |
| 4 | 10,03–11,3 | corredor, "você" de costas em 1º plano | ~1,5 m | ~24 mm | avança |
| 5 | 11,3–12,8 | cozinha geral de canto | ~2,6 m (alta) | ~20 mm | quase parada, leve push |
| 6 | 12,8–13,43 | retrato próximo | ~1,6 m | ~50 mm | push-in |
| 7 | 13,43–15,03 | retrato na parede | ~1,6 m | ~35 mm | push-in |
| 8 | 15,03–16,3 | cozinha, por cima do ombro do "você" (borrado à direita) | ~1,4 m | ~28 mm | push lento |
| 9 | 16,3–18,33 | vizinho em plano próximo, pão borrado em 1º plano | altura da mesa | ~50 mm, DOF raso | push lento |
| 10 | 18,33–20,87 | salão geral frontal simétrico, corredor central | ~3,5–4 m, atrás da plateia | ~35 mm | dolly-in lento |
| 11 | 20,87–22,23 | orador, plano médio | ~1,5 m | ~50 mm | push |
| 12 | 22,23–23,07 | mesa + retrato, plano médio | ~1,6 m | ~35 mm | push |
| 13 | 23,07–24,5 | plateia levantando, janelas ao fundo | ~1,6 m | ~28 mm | parada |
| 14 | 24,5–25,2 | salão geral | ~3,5 m | ~35 mm | dolly |
| 15 | 25,2–26,1 | mesa | ~1,6 m | ~35 mm | push |
| 16 | 26,1–26,63 | "você" aplaudindo, plano médio | ~1,6 m | ~40 mm | parada |
| 17 | 26,63–28 | mãos em 1º plano, cortina borrada | ~1,3 m | ~50 mm, DOF | parada, flashes |
| 18–19 | 28–31,23 | mesa/retrato | ~1,6 m | ~35 mm | push |
| 20 | 31,23–32,83 | salão geral, todos sentam | ~3,5 m | ~35 mm | dolly |
| 21 | 32,83–35,4 | pátio com carro, faróis, fumaça | ~1,2 m | ~24 mm | lenta |
| 22 | 35,4–38,23 | foto P&B na mesa, tesoura | de cima | ~50 mm | descida lenta |
| 23 | 38,23–39,73 | cozinha geral de canto | ~2,6 m | ~20 mm | quase parada |
| 24–26 | 39,73–43,93 | jantar, retrato, "só uma vez" | ~1,4 m | 28–50 mm | push |
| 27 | 43,93–45,37 | cozinha geral em silêncio | ~2,6 m | ~20 mm | parada |
| 28, 30, 36 | – | cama vista de cima | ~2,5 m, para baixo | ~28 mm | quase parada |
| 29 | 46,77–49 | porta e mala | ~1 m | ~35 mm | push |
| 31 | 50,37–51,77 | faróis varrendo o teto | chão, p/ cima | ~24 mm | parada, luz se move |
| 32 | 51,77–52,9 | botas na escada | ~0,4 m | ~35 mm | parada |
| 33 | 52,9–54,23 | fresta da porta, pés passando | ~0,2 m | ~35 mm | parada |
| 34 | 54,23–55,53 | corredor, agentes na porta verde | ~1,5 m | ~28 mm | parada |
| 35 | 55,53–57,37 | quarto vazio, cadeira caída | ~1,5 m | ~24 mm | push lento |
| 37 | 59,17–61,03 | retrato em vermelho | ~1,6 m | ~50 mm | push |

Padrão: todo plano se mexe pouco e devagar (push ou dolly de 3–8% do quadro), lentes curtas nos gerais e ~50 mm nos próximos, primeiro plano desfocado para dar profundidade.

## 3. Som do original, por camadas

Separei a voz do resto com demucs (stems `vocals` e `drums+bass+other`) e medi nível e faixa de frequência por plano (`analise_tecnica\som_camadas.txt`).

| Trecho | Nível do ambiente abaixo da voz | O que é (pela faixa de frequência e picos) |
|---|---|---|
| 0–4,57 | ~1 dB | música/tensão de abertura |
| 4,57–7,4 | voz mais baixa que o efeito | impacto grave (título), 100% abaixo de 150 Hz |
| 7,4–10,03 (pátio) | 15 dB; um golpe grave no corte e depois quase nada (-53 dB) | whoosh/impacto de transição + vento muito baixo |
| 10–23 (corredor, cozinha, salão) | **30–35 dB** | quase silêncio: só um ar de sala muito baixo |
| 23,07–24,5 | 30 dB, pico em 1–5 kHz | plateia se levantando (cadeiras, roupa) |
| 24,5–31,2 (palmas) | 17–22 dB, grave e com picos | batida/pulso grave sob as palmas |
| 32,8–38,2 | 9–19 dB, grave contínuo | motor do carro, rumble |
| 51,8–55,5 | 16–18 dB, vários picos graves | passos de botas na escada |
| 57,4–61 | 1–16 dB | impacto final |

**Achado honesto:** o original **não** tem ambiente rico em camadas. Nos planos falados ele fica quase em silêncio (30–35 dB abaixo da voz), com efeitos pontuais (impactos, motor, passos). Seguindo o pedido, nosso teste usa ambiente em camadas a **16 dB abaixo da voz**: fica mais cheio que o original. Se o objetivo for imitar o original, o certo é baixar o ambiente para ~30 dB e manter só os efeitos pontuais.

## 4. Como vamos fazer (three.js, sem Blender)

- **Cenário:** malhas simples (caixas, cilindros, planos) com texturas procedurais de cor, relevo e aspereza (`casos/ditador-luz/texturas.js`).
- **Luz:** pendentes e poste como PointLight/SpotLight com sombra PCFSoft; lua fria direcional; luz ambiente baixa; tom ACES.
- **Pós:** GTAO (oclusão), bloom nas lâmpadas, profundidade de campo nos planos com 1º plano, névoa, vinheta e grão leve.
- **Personagens:** desenho nosso em Canvas 2D (rosto grande, olhos, boca, roupa, braços em peças), colado em planos com material iluminado que projeta sombra. Boca e braço animados por quadro.
- **Câmera:** copiada da tabela acima, plano por plano.
- **Som:** camadas da ElevenLabs (vento/cidade, zumbido de lâmpada, ar de sala, eco) mixadas 16 dB abaixo da voz.
