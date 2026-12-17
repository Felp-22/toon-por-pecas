# Revisão como espectador

Assisti ao NOSSO vídeo sozinho, sem a referência do lado, quadro a quadro (4 quadros por segundo) e com o som. A pergunta em cada ponto: alguém que nunca viu o original entende o que está acontecendo?

## Rodada 1: trecho piloto (0 a 15 s)

Arquivo: `saida/piloto_540_som.mp4` (540x960, 30 qps, prévia em resolução baixa).

### O que estava errado e foi corrigido

| Onde | Problema visto | Correção |
|---|---|---|
| 0 a 2,4 s | Tela preta só com "VOCÊ DEVE": faltava o retrato do Jensen | Retrato frontal recortado da audiência no Senado, em P&B, com borda que some no escuro (operação nova `esfuma`) |
| 0 a 2,4 s | Recorte com degraus e o braço de outra pessoa | Áreas apagadas (`apaga`) e borda esfumada em vez de contorno branco |
| 1,0 s | "Jensen ■ Huang" saía pela direita da tela | Tamanho 150 → 124 |
| 7,9 s | "MAIOR." cortado na borda | Etiqueta mais à esquerda e menor (200 → 170) |
| 9,0 s | Nome gótico escondido atrás da cabeça | Nome sobe (y 330 → 250) e o recorte desce e diminui |
| 9,0 s | Recorte do juramento com o braço e a cabeça de quem estava atrás | Corte mais justo e duas áreas apagadas |
| 12,6 s | Retrato da Alice com o rosto de outra pessoa no cabelo | Área apagada à direita |
| mira | Mira fora do centro do rosto | Posição do rosto ajustada no recorte |

### O que conferi e está certo

- **Voz:** transcrevi a voz em português com o Whisper. Bate palavra por palavra com o `ROTEIRO_PT.md` (nenhuma frase cortada, trocada ou inventada).
- **Sincronia:** cada palavra na tela entra no tempo real em que é falada (tempos de `narracao/palavras_pt.json`).
- **Som:** os efeitos dos 15 s (s01 a s10) caem nos cortes e nos impactos. A margem voz/efeitos nunca fica abaixo de 13,1 dB (mediana 17,2 dB), acima do mínimo de 10 dB.
- **História:** em 15 s dá para entender quem é o Jensen (nome, cargo, ficha), que há uma mulher na história (brinde e abraço), que o caso foi parar no Senado e que ela é acusada de espionagem.

### Pontos de atenção (não deu para resolver no piloto)

- **"EUA" na voz:** o Whisper escreveu "Zedua" / "Eduard", o que mostra que a sigla sai rápida e colada. A voz é gerada uma vez só (regra), então não regenerei. Nas cenas com "EUA" o texto na tela mostra "EUA" para o espectador não ter dúvida.
- **Logo da Nvidia:** uso o nome "NVIDIA" escrito com a nossa fonte e brilho verde, não o logotipo oficial (marca registrada). Fica claro e evita copiar a arte da marca.
- **Foto do abraço (5,3 a 6,9 s):** a foto original tem luz azul forte do palco; deixei menos saturada, mas o tom frio continua.
- **Prévia em 540x960:** os textos pequenos da ficha (fonte mono) ficam miúdos nesta prévia; no render final 1080x1920 ficam legíveis.

## Rodada 2: vídeo inteiro (0 a 80,17 s)

Arquivos: prévia `saida/previa_540.mp4` (540x960) e depois o final `saida/final.mp4` (1080x1920, 30 qps, com som). Revisei pela folha de 1 quadro por segundo (`saida/folha_1qps.jpg`) e por quadros soltos nos pontos de dúvida.

### O que estava errado e foi corrigido

| Onde | Problema visto | Correção |
|---|---|---|
| 17 a 18 s | "DE DÓLARES" encostava em "BILHÕES" | Linhas separadas (430 / 660) |
| 34 a 36 s | Rótulo da mira batia na etiqueta "ALICE HUANG" | Mira sem rótulo |
| 45 a 47 s | "homem laranja" saía da tela; tarja de censura na testa | Texto menor; tarja nos olhos |
| 52 a 56 s | Frase da "cúpula dos EUA" estourava a largura | Texto 86 → 74 |
| 18,6 a 20,5 s | Só a Alice aparecia no jantar | Faixa larga mostrando os dois |
| 38,7 a 41 s | Jensen saía cedo e sobrava um círculo vazio | Saída entre 40,0 e 41,0 s, junto com "deixou o cargo" |
| 32 a 34 s | Verso da placa de vídeo parecia papelão | Verso escuro com saídas de ar e faixa verde |
| 23 a 25 s | Faixa branca piscando na borda direita | Era a manchete esperando fora da tela; agora só existe a partir do seu tempo |
| 63 a 68 s | Frase do Congresso cortada no alto da tela | Texto mais baixo e câmera com menos movimento |
| 74 a 79 s | Parágrafo final pequeno demais | Fonte 76 → 88 |

### Decisões de conteúdo (fidelidade e acusações)

- **Manchetes:** as três são recriações em português de títulos reais, listados no `FONTES.md`. A manchete de 25 s dizia "Trump proíbe os chips…", mas a pesquisa mostrou que não foi isso (Trump chegou a liberar o H200; a restrição veio do Departamento de Comércio). Troquei pelo título real da Al Jazeera ("EUA agem para bloquear acesso remoto da China a chips de IA…"), que bate com a fala ("as regras de exportação dos EUA travaram").
- **Alice como suspeita:** a manchete de 15 s agora diz "Suposta espiã chinesa", igual ao título real da CBC. Na tela ela aparece sempre como "acusações de espionagem", nunca como espiã confirmada.
- **"Quase 30%":** a voz diz "quase trinta por cento"; a etiqueta mostra "QUASE +30%". A manchete traz o título real ("dispara 30%").
- **Queda das ações:** a voz não diz quanto caiu, então o gráfico mostra "DESPENCOU" sem número.
- **"EUA" na tela** em 23 s, 52 s e 74 s, porque a sigla sai rápida na voz.
- **Fotos de pessoas reais:** só de fontes públicas listadas no `FONTES.md`. Troquei a foto do juramento da AP (uso restrito) pelos quadros do vídeo oficial do Senado (domínio público) e o Jensen acenando por uma foto da Casa Branca (domínio público). Musk, Altman, Amodei e Vance têm licença livre. Alice só tem fotos de imprensa (ver nota no `FONTES.md`).

### O que conferi e está certo

- Voz gerada uma vez só, sem mudança desde a rodada 1. Som: margem mínima voz/fundo de 13,1 dB (mediana 17,2 dB).
- Nenhum segundo vazio: todos os 81 quadros da folha têm imagem ou texto ligados à fala.
- O render só pediu arquivos do próprio caso ao servidor local (registro em `estudo/servidor_log.txt` fora do repositório): zero pedidos à pasta `referencia`.

### Ainda abaixo da referência

- Fotos de imprensa da Alice têm resolução baixa; no recorte em vermelho isso fica disfarçado, mas não é nítido.
- A referência tem mais textura (grão, papel, fita adesiva) e transições mais variadas; aqui os cortes são mais secos.
- 57 a 58 s e 41 s têm meio segundo de tela quase vazia antes da foto/gráfico entrar.
