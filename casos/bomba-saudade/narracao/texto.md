# Narração: bomba-saudade

Roteiro 1 para 1 da referência (espanhol), traduzido frase a frase. Voz gerada uma vez só (ElevenLabs, Will, `eleven_multilingual_v2`, velocidade 1,1) a partir de `pedido.json`; depois cada frase é recortada pelo alinhamento e posta no mesmo instante da frase original (`montar_narracao.py`).

| # | Original (início) | Português | Início no vídeo | Ajuste |
|---|---|---|---|---|
| F1 | 0,00 | Sabia que, se a sua namorada te diz "estou com saudade" na ligação, | 0,00 | — |
| F2 | 4,12 | o mais recomendado é dizer "eu também" | 4,12 | — |
| F3 | 6,66 | e não mandar uma bomba nuclear de vinte e sete toneladas, | 6,85 | +0,19 s (frase anterior termina em 6,42 + respiro) |
| F4 | 10,60 | oito metros de comprimento, | 10,45 | 5% mais rápida |
| F5 | 11,94 | cinquenta megatons de potência, | 11,94 | 5% mais rápida |
| F6 | 13,40 | ogiva de três estágios, | 13,55 | +0,15 s, 5% mais rápida |
| F7 | 15,04 | núcleo de plutônio enriquecido, | 15,04 | 5% mais rápida |
| F8 | 16,34 | que é lançada de um bombardeiro a doze mil metros de altura | 16,61 | +0,27 s, 5% mais rápida |
| F9 | 19,32 | a três mil quilômetros por hora? | 19,32 | 5% mais rápida |
| — | 20,96–21,50 | silêncio | 20,63–21,64 | silêncio mantido |
| F10 | 21,64 | Porque, senão, você fica sem namorada. | 21,64 | — |
| F11 | 24,00 | Manda pro seu amigo pra ele não fazer isso. | 24,00 | — |

Por que os atrasos: em português F3, F6 e F8 são mais longas que em espanhol. Em vez de cortar palavras (proibido), a frase começa logo depois da anterior (30 ms) e as frases da lista técnica ficam 5% mais rápidas. O maior atraso é 0,27 s, e F9 e F10 voltam ao instante original.

## Efeitos (ElevenLabs sound-generation, um arquivo por efeito)

| Efeito | Arquivo | Instante | Nível | Por que faz sentido na cena |
|---|---|---|---|---|
| E1 estalo fofo | `som/e1_coracoes.mp3` | 2,60 s | 16 dB abaixo da voz | corações saem da Bia em "saudade" (na referência há um estalo em 2,2 s, quando aparecem os corações dela) |
| E2 explosão distante | `som/e2_explosao.mp3` | 21,58 s | 16 dB abaixo da voz | clarão e cogumelo no horizonte (na referência, 21,5 s) |

Nenhum outro efeito: os outros picos da referência são sibilantes da voz, não sons.
