# Caso: cachorro-gira

Vídeo vertical de 47,25 s, narrado em português, sobre por que o cachorro gira antes de deitar e dorme enrolado. Tudo o que está aqui vale só para este vídeo. A referência não está no repositório (fica fora do git, fora da raiz do servidor).

## Técnica

- Vista de cima, camadas planas em three.js (sem Blender), texturas desenhadas em canvas.
- Cachorro e ancestral são uma fita que segue uma espinha (`Cao` em `pecas.js`): a espinha vem do caminho andado (`espDeCaminho`) ou de um círculo (`espDeCirculo`), e as duas se misturam ao deitar (`misturaEsp`).
- O ninho (`Ninho`) só aparece onde o bicho pisou: as pegadas do caminho viram uma máscara sobre o capim amassado em espiral.
- Troca de cena com leque (`leque`), vinheta e legenda karaokê com contorno escuro.

## Estilo

Em `estilo.js`: paleta própria, legenda (Poppins 800, 7,8% da largura, a 79% da altura, contorno `#121014`) e voz (ElevenLabs "Will", eleven_multilingual_v2).

## Takes

| Take | Tempo | Conteúdo |
|---|---|---|
| t01 | 0–15 s | quarto (gira e deita) → leque → ancestral gira no mato, ninho nasce, gafanhotos fogem |
| t02–t05 | 15–47,25 s | depois do OK do clipe |

## Render

Servidor próprio na raiz do repositório e `PORTA=<porta>` no `render.mjs`. Prévia em 540x960; final em 1080x1920 só com a trava de render.

## Nível visual (v2 do clipe de 15 s)

- **Volume sem 3D:** corpo, rabo e cabeça usam um sombreador próprio (`matLuz` em `pecas.js`). Ele calcula a normal da seção do corpo (tubo) pela coordenada da fita e acende tudo com uma luz fixa do mundo (`LUZ`, cima-esquerda). A cabeça usa dois elipsoides (crânio e focinho). As sombras caem sempre para baixo-direita.
- **Sombra de contato:** duas fitas borradas seguem a espinha, uma larga e macia e outra curta e escura.
- **Curvas fechadas:** a largura da fita fica limitada pelo raio da curva. Sem isso, o anel dobra e faz uma mancha escura.
- **Capim:** a função `folha` desenha uma folha que afina, com um lado aceso e outro na sombra. São três camadas: longe borrada, meio, perto. Há também plantas na frente da lente (`primeiroPlano`) e vaga-lumes.
- **v3:**
  - **Cabeça vista de cima** (a regra mais importante): na textura da cabeça o topo é o nariz e a base é a nuca. O crânio é alongado, o focinho é comprido e vai para a frente, os olhos ficam nas laterais e as orelhas caem para trás. Nunca desenhe cara de frente num corpo visto de cima.
  - Mechas: `folha` em tufos no pelo, com fios escuros entre elas.
  - Névoa azul-clara entre o fundo e o meio do mato.
  - O ninho ganhou uma segunda camada de fios soltos acima do bicho, mascarada pelos passos.
  - As plantas de primeiro plano ficam curtas, só nas bordas. Se forem longas, cruzam o centro e viram uma faixa escura sobre o bicho.
