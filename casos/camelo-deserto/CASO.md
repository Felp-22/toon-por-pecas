# Caso: camelo-deserto

Primeiro caso em 2D do método. Tudo o que está aqui vale só para este vídeo.

## Referência

Vídeo vertical de 74,43 s em inglês, narrado, do perfil "How God Built It": "você" monta um animal para cruzar o deserto, numa corrente de problema e solução, e no fim descobre que montou um camelo. Desenho 2D com sombreado suave, animal em corte (músculo, osso, costela), legenda de uma palavra por vez. O vídeo de referência não está no repositório e nenhum arquivo deste caso o lê.

A análise, o roteiro (original e tradução) e o plano do vídeo inteiro ficam fora do repositório, na pasta do trabalho: `ANALISE.md`, `ROTEIRO_ORIGINAL.md`, `ROTEIRO_PT.md`, `PLANO.md`. A cópia de trabalho do roteiro, com os tempos, está em `narracao/roteiro.json`.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Texto | tradução 1 para 1, frase por frase; proibido inventar, cortar, juntar ou reescrever (regra do dono do canal) |
| Tempo | mesma duração total (74,43 s) e mesmos instantes de fala, com folga de até 1,5 s por frase |
| Imagem | mesmos planos e mesmos indicadores, desenhados do zero |
| Som | só o que o original tem: voz e dois ventos (tempestade e fecho); sem música |
| Estilo | mesmo tipo de visual; qualidade nunca abaixo da referência |

## Decisões do caso

- **Técnica:** 2D vetorial em Canvas 2D, no navegador, animado por partes. Cada plano é uma função pura do tempo. Sem three.js e sem Blender.
- **Quadros por segundo:** 30, como a referência (o método usa 60 no 3D).
- **Área segura (1080x1920):** tudo que importa em x 70 a 1025 de y 250 a 1110, e em x 70 a 887 de y 1110 a 1500; pés até y 1340; legenda com centro em x 478 e y 1440; zoom máximo 1,1 com o ponto no chão. Os números estão em `estilo.js` (`SEGURA`, `LEGENDA`, `TITULO`). O desenho já nasce dentro da área; não há ajuste de palco depois.
- **Moldura de conferência:** abrir a página com `?guia` desenha a área segura por cima.
- **Texto do topo numa linha só** ("VOCÊ CONSEGUE FAZER ISSO?"): linha de base em y 298, letras de y 254 a 318 (centro em y 286), some em 2,1 s. No original são duas linhas.
- **Cabeça escondida no plano 1:** o pescoço sai pela direita do quadro de propósito, como no original. É o segredo do vídeo.
- **Onde o original aproxima a câmera da cabeça (tempestade),** aqui haverá um corte para um plano de perto, por causa do limite de zoom.
- **Animação no relógio da nossa voz:** cada gesto é amarrado ao instante da palavra em `narracao/palavras.json` (função `D(frase, palavra)` em `trecho.js`).
- **Nada de fusão para mudar de forma:** quando uma peça vira outra, a mudança acontece à vista e com peças opacas. No pé, o casco encolhe e corre para a ponta, onde vira a unha; a almofada cresce de baixo dele; os dedos se esticam a partir da junta (`pecas/pe.js`).
- **Areia quente:** a areia muda de cor no próprio lugar e fica laranja da linha dos pés para baixo, igual no plano de perto e no plano aberto. No original, de longe, é uma faixa estreita.
- **Termômetro:** no plano de perto ele sobe com a areia; no plano aberto um fio o liga ao lombo do bicho, para ficar claro que ele volta ao verde porque o corpo saiu de perto do chão.
- **Setas do "abrem":** ficam junto do pé, uma em cada ponta da almofada, e não na legenda.
- **"build" virou "fazer"** no vídeo todo, para casar com o fecho obrigatório "Não, Deus fez."

## Voz e som

- Voz: ElevenLabs, voz "Cassio Cruz", modelo multilíngue v2, velocidade 1,15. Gerada UMA vez para o roteiro inteiro (76,72 s) e acelerada por um fator único de 1,0754, para fechar em 74,43 s. Scripts: `narracao/gerar_voz.py` e `narracao/montar_voz.py`.
- Efeitos: API de efeitos sonoros da ElevenLabs (`som/gerar_efeitos.py`, pedidos em `som/efeitos.json`). `vento_tempestade` já gerado; `vento_final` fica para o vídeo inteiro.
- A chave nunca fica em arquivo: os scripts leem a variável de ambiente na hora.
- Os arquivos de áudio não vão para o repositório (ficam só na máquina, em `narracao/` e `som/`).
- No trecho, a voz é cortada em 16,9 s (antes da frase 9) e o vento da tempestade é o único efeito.
- Mix do trecho: voz +0,5 dB, vento -11 dB entrando em 15,6 s. Resultado: média -17,3 dB e -14,2 LUFS (original: -17,3 dB e -14,0 LUFS).

## Planos

| Plano | Tempo nosso | Tempo no original | Frases | Situação |
|---|---|---|---|---|
| t01 | 0 a 5,76 s | 0 a 6,43 s | 1 a 3 | filmado (trecho) |
| t02 | 5,76 a 12,60 s | 6,43 a 12,67 s | 4 a 6 | filmado (trecho) |
| t03 | 12,60 a 17,30 s | 12,67 a 16,5 s | 7 e 8 | filmado (trecho) |
| t04 a t17 | 16,90 a 74,43 s | 16,5 a 74,43 s | 9 a 36 | só planejados (`PLANO.md`) |

Os cortes estão em `fichas/cortes.json`.

## Peças

- `motor2d.js`: funções de tempo (suavizar, misturar), ossos de duas partes, formas com contorno, canvas auxiliar para desfoque.
- `pecas/cenario.js`: céu, sol com raios, nuvens, dunas, chão com ondinhas, tufos, pedrinhas, tempestade.
- `pecas/animal.js`: corpo em corte, pernas por partes (osso, músculo, junta, casco), pescoço e cabeça.
- `pecas/pe.js`: o pé de perto (casco, pé largo de dois dedos, sola que engrossa).
- `pecas/hud.js`: termômetro, setas e título.
- `legenda_palavra.js`: legenda de uma palavra por vez, com palavra em destaque.

## Rodar

Trecho antigo (17,3 s, voz antiga): página `trecho.html`, como antes.

Vídeo inteiro (na raiz do repositório, com o servidor do caso ligado):

```sh
PORTA=8793 node casos/camelo-deserto/servidor.mjs &                      # serve a pasta, anota cada arquivo pedido e recusa "referencia"
(cd casos/camelo-deserto/narracao && python montar_voz.py)                # voz.wav e palavras.json a partir da voz gravada
(cd casos/camelo-deserto && python fazer_planos.py)                       # cortes em cima da voz -> fichas/planos.json
PORTA=8793 node nucleo/quadro.mjs "pagina=casos/camelo-deserto/video.html?guia" w=540 h=960 t=21.5,43 saida=casos/camelo-deserto/saida/q   # quadros soltos com a moldura da área segura
PORTA=8793 sh <vagas de render>/trava.sh como-deus-fez-camelo node nucleo/render.mjs pagina=casos/camelo-deserto/video.html duracao=91.46 saida=casos/camelo-deserto/saida/previa_muda.mp4 w=540 h=960 fps=30
(cd casos/camelo-deserto && python montar_video.py saida/previa_muda.mp4 saida/previa.mp4)
```

A voz (`narracao/gerar_voz.py`) e os efeitos (`som/gerar_efeitos.py`) só rodam pelo portão de gastos do PC do Felipe; os dois scripts ficam fora dos commits.

## Candidatos a promoção para o núcleo

Quando forem testados numa segunda história: o motor 2D, a legenda de uma palavra, a moldura da área segura (`?guia`) e o servidor com registro.
