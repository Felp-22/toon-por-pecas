# Narração: catapulta-namorada

Voz: ElevenLabs "Will" (`eleven_multilingual_v2`), gerada **uma vez só** com o roteiro fechado (`pedido.json`). Depois a gravação é cortada nas pausas e cada frase começa no mesmo instante da frase do original (`montar_narracao.py`). Nada foi gravado de novo.

| Frase | Início no original | Início no nosso | Texto | Aceleração |
|---|---|---|---|---|
| F1 | 0,00 s | 0,00 s | Sabia que, se a sua namorada te diz: | nenhuma |
| F2 | 2,00 s | 2,05 s | "temos que conversar", | nenhuma |
| F3 | 3,46 s | 3,46 s | o mais recomendado é escutá-la com calma, | nenhuma |
| F4 | 5,94 s | 5,94 s | e não colocá-la numa catapulta pneumática de 95 toneladas, | nenhuma |
| F5 | 10,00 s | 10,00 s | trilho magnético de aço, | nenhuma |
| F6 | 11,36 s | 11,43 s | pistão hidráulico duplo, | nenhuma |
| F7 | 12,82 s | 12,82 s | mola de titânio, | nenhuma |
| F8 + F9 | 13,98 s | 13,98 s | cabine pressurizada e 7.500 cavalos, | 5% (no original não há pausa entre as duas) |
| F10 | 16,56 s | 16,90 s | que sai disparando rumo ao céu a 420 quilômetros por hora? | 5% |
| F11 | 20,46 s | 20,46 s | Porque, senão, você fica sem namorada. | nenhuma |
| F12 | 22,90 s | 22,90 s | Me segue para mais. | nenhuma |

- F10 começa 0,34 s depois do original porque "cavalos" em português termina mais tarde; a aceleração máxima do método (5%) não bastava para começar no mesmo instante sem cortar palavra. O fim de F10 (20,4 s) cai no mesmo lugar do original (19,9 s + respiro).
- Efeito sonoro E1 (estrondo do disparo, ElevenLabs sound-generation, `../som/e1_disparo.mp3`) entra em 16,00 s, 16 dB abaixo da voz.
- Conferência: transcrição automática do `final.mp4` em português devolveu o texto inteiro, palavra por palavra, sem falta nem troca.
- `gerar_dados.py` junta os números falados por extenso ("noventa e cinco" vira "95", "sete mil e quinhentos" vira "7.500") para a legenda, e grava `envelope.json` (volume da voz quadro a quadro, para a boca da Bia).
