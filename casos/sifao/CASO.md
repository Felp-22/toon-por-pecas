# Caso: sifão

"A poça que te protege do esgoto": vídeo vertical de 91 s, o nº 1 próprio da linha @vilaoxheroi. Tema e roteiro nossos,
escritos do zero (sem vídeo de referência); fatos e fontes em `roteiro-fontes.md`.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Fatos | água que fica na curva; gás que bate e não passa; fecho de no mínimo 5 cm; vaso com sifão na louça; patente de 1775 (cano em S); sifão seco por evaporação; ralo pouco usado fede; sifonagem pelo golpe de água; ventilação que deixa o ar entrar |
| Tempo | o da narração (`narracao/tempos.json`), com cada efeito (`takes/eventos.js`) ligado a uma ação no mesmo instante |
| Câmera | uma curva contínua, sem corte seco, sempre em movimento (respiro proporcional à distância) |
| Estilo | casa em corte; canos de PVC com miolo escuro; louça branca; cortes com hachura diagonal; contorno preto; água azul forte; gás em bolinhas verdes; legenda de uma palavra |

## Decisões do caso

- **Unidade: metro.** Medidas reais: cano da pia 40 mm, ramal e tubo de queda 100 mm, fecho de 5 cm.
- **Um mundo, um relógio, uma página.** A casa inteira em corte no plano z = 0 (vitrine 1775 | pia | vaso | ralo | poço com o tubo de queda | caixa de inspeção).
- **`takes/caminhos.js` sem three.js:** cada cano é uma linha do meio + raio. Dela saem as paredes cortadas, a água (faixa recortada abaixo do nível), a soleira e o mergulho. O fecho é calculado, não desenhado à mão (pia: 0,49 − 0,44 = 5 cm).
- **Água por polígono que só refaz a geometria quando o nível muda** (`Poligono` em `pecas.js`).
- **Gás:** bolinhas andam do esgoto para dentro da casa; param no primeiro ponto depois da crista em que a linha do meio encosta na água; passam se o nível ficar abaixo do mergulho (sifão seco).
- **Camadas em z, com 1 cm ou mais entre superfícies que se cobrem:** cortes em z 0; água na frente em −0,01; miolo em −0,035; louça de trás em −0,06; laje com furos só nos 6 cm da frente (atrás inteira, para o furo não mostrar o céu).
- **Sombra:** segue o alvo da câmera, com tamanho proporcional à distância, centro preso à grade de texel.
- **Limite de tranco 25** (metro, como no caso patos). Medido: 12,0.
- **Áudio:** voz e 16 efeitos ElevenLabs gerados uma vez; mixagem por `ferramentas/gerar_mix.mjs` (mix.wav fora do git).

## Ferramentas

- `ferramentas/gerar_audio.mjs`, `gerar_narracao.mjs`, `gerar_mix.mjs`: voz, tempos e mixagem.
- `ferramentas/render.mjs`: vídeo inteiro na placa (h264_nvenc) e junção do áudio; rodar pela trava (`nucleo/pc/com_trava.ps1`).
- Checagem: `node nucleo/checar.mjs pagina=casos/sifao/takes/video.html global=1 de=0 ate=91 curva=casos/sifao/takes/cameras.js limite=25`.

## Revisão (antes da folha)

- Câmera com alvo de 2 números (sem z) deixava a tela vazia: `k()` agora sempre devolve alvo [x, y, z].
- Furo da laje mostrava o céu: furos só na frente.
- Checagem: esgoto fora do quadro em 26–29 s (câmera mais baixa), patente pequena enquanto desenrola (assunto começa depois). Resultado: curva 12,0 de 25; trechos restantes resolvidos.
