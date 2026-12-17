# Toon por Peças

Um método, e o código que o acompanha, para uma IA recriar do zero, em three.js, qualquer vídeo curto animado em 3D estilizado a partir de um vídeo de referência. O vídeo é montado por peças, take a take, por uma equipe de papéis especializados, e cada correção vira um aprendizado registrado e versionado.

A referência é só a régua de cada projeto. O método não pertence a nenhum vídeo: tudo o que é de uma referência (personagens, cenários, paleta, voz, parâmetros aprovados) fica num **caso**, separado do **núcleo**, que vale para qualquer história.

## Que vídeos cabem

Qualquer vídeo curto em que a animação 3D estilizada carrega a história. Por exemplo: explicativos ("como funciona…", "por que…"), histórias com personagens, curiosidades, demonstração de produto. O formato (vertical ou horizontal), a duração, a narração e a legenda são definidos por caso.

O visual é parametrizado: tons do sombreamento toon, espessura e cor do contorno, paleta, fonte e estilo da legenda, proporções das peças. O núcleo não impõe um visual. Ele dá as ferramentas para alcançar o visual de cada referência.

Limites atuais: tudo é montado a partir de primitivas em código (sem malhas baixadas, sem texturas de banco de imagens), sem simulação física (os sistemas de mundo são regras simples) e sem roupa com tecido ou cabelo detalhado.

## Núcleo e casos

```
nucleo/                 o que vale para qualquer vídeo
  core.js               material toon, contorno, primitivas, aplicarEstilo()
  palco.js              renderizador, tela de saída e relógio controlado
  camera.js             caminho de câmera por teclas
  curva.js              curva de câmera suave (não passa do ponto) e medição de trancos [I-23]
  rotulos.js            rótulos arrumados juntos, sem sobrepor [I-23]
  cabo.js               cabos, mangueiras e jatos com regra física [I-23]
  checagem.js           window.checar(T): assunto na tela, rótulos, cabos [I-23]
  checar.mjs            checagem automática de um trecho do vídeo [I-23]
  pc/com_trava.ps1      roda um comando com a trava de render do PC
  legenda.js            legenda palavra por palavra
  sistemas.js           regras de mundo (transportador, objeto mais perto)
  quadro.mjs            quadros de teste
  render.mjs            render de um take em vídeo
  checar_generico.py    checa se algo de um caso vazou para o método
casos/<caso>/           o que vale só para um vídeo
  CASO.md               referência, alvo de fidelidade, takes, parâmetros aprovados
  estilo.js             paleta, toon, contorno, fonte, legenda, voz
  pecas.js              peças do caso
  galeria.html          galeria das peças
  takes/                um take por página
  narracao/             texto e tempos das palavras
  vocabulario.txt       termos do caso que não podem aparecer no método
```

| Documento | Para que serve |
|---|---|
| [TECNICA.md](TECNICA.md) | As etapas, as regras contra o vício, o checklist e todas as regras com o insight de origem |
| [ORGANIZACAO.md](ORGANIZACAO.md) | Papéis, fluxo em fases e contratos entre papéis |
| [papeis/](papeis/) | Um arquivo por papel: entradas, entregas, passos, checklist e erros conhecidos |
| [INSIGHTS.md](INSIGHTS.md) | Cada rodada de feedback, com a autoanálise e a regra que saiu dela |
| [RITUAL.md](RITUAL.md) | Como cada feedback vira um insight e um commit |
| [ARMADILHAS.md](ARMADILHAS.md) | Problemas técnicos que já custaram tempo, com a correção |

O histórico de commits é parte do método: cada insight é um commit, então dá para ver a técnica sendo construída rodada a rodada.

## Como usar com a sua IA

Funciona com qualquer IA que leia arquivos e rode comandos na sua máquina ou num ambiente dela: Claude (app com ambiente de trabalho ou Claude Code), Codex, Cursor, Gemini CLI e parecidos. Se a sua IA puder criar subagentes, ela faz o papel de orquestradora; se não puder, faz os papéis um depois do outro.

### 1. Preparar

```
git clone https://github.com/Felp-22/toon-por-pecas.git
cd toon-por-pecas
npm install
python -m http.server 8766
```

Precisa de Node 20 ou mais novo, Google Chrome, ffmpeg 8 e Python 3. Para narração, um serviço de texto para voz que devolva o tempo de cada palavra.

Confira que tudo roda com o caso de exemplo (em outro terminal, na raiz):

```
node nucleo/quadro.mjs pagina=casos/mina-diamante/takes/t01.html w=540 h=960 t=0,1.2,2.5 saida=teste
```

O Chrome é achado sozinho no Linux, no Windows e no Mac; se estiver em outro lugar, defina `CHROME=caminho`. No Windows o render usa a placa de vídeo.

### 2. Começar um caso novo

Crie `casos/<nome-do-caso>/referencia/` e coloque lá o vídeo de referência (essa pasta não vai para o git). Use uma referência que você tenha direito de estudar: o método modela tudo do zero e só mede tempo, movimento e composição.

Cole na sua IA, com a pasta do repositório aberta:

> Leia README.md, TECNICA.md, ORGANIZACAO.md, RITUAL.md e todos os arquivos de papeis/. Você é o orquestrador. O vídeo de referência está em casos/<nome-do-caso>/referencia/. Crie o caso (CASO.md, estilo.js, vocabulario.txt), combine comigo o alvo de fidelidade e faça a fase A, começando pelo Medidor. Comece olhando a referência nova, não os casos anteriores. Siga o checklist de cada papel e registre cada feedback meu como insight, com um commit, seguindo o RITUAL.md.

Para usar só um papel:

> Leia ORGANIZACAO.md e papeis/04-camera.md. Faça o papel de Câmera para o take 3 do caso <nome-do-caso>, com a ficha casos/<nome-do-caso>/fichas/t03.json. Entregue o que o arquivo do papel pede e pare se algo da ficha não fizer sentido.

### 3. Dar feedback

Assista o que a IA entregar e diga o que está errado nas suas palavras. A IA registra a sua frase, faz a autoanálise (o erro, a causa de verdade, por que não viu antes), escreve a regra nova no arquivo do papel dono e faz o commit. Se a regra só vale para aquele vídeo, ela vai para o caso, não para o método. Aprovações também viram registro: os parâmetros aprovados passam a ser o padrão do caso.

## O que esperar

- **O primeiro take de cada caso é o mais caro.** É nele que o estilo e as peças principais se acertam. Com a técnica e os erros conhecidos documentados, a expectativa é de uma a três rodadas por take depois disso.
- **Render rápido na placa de vídeo.** Um take de 3 segundos em 1080x1920 a 60 fps sai em cerca de 7 segundos (25 a 40 ms por quadro). Sem placa de vídeo, por volta de meio segundo por quadro.
- **A IA ainda vai errar.** A lista de erros conhecidos evita repetir os erros antigos, não os novos. O seu olho continua sendo a última revisão, e cada erro novo que você aponta deixa a técnica mais forte.
- **A qualidade depende da medição.** Se a ficha de um take estiver errada (tempo, câmera, ação), tudo o que vem depois sai errado. Vale olhar as fichas antes de liberar a construção dos takes.
- **O núcleo cresce devagar, de propósito.** Uma peça de um caso só vira parte do núcleo depois de funcionar numa segunda história. Isso evita que o método fique com a cara do primeiro vídeo.

## Casos

| Caso | Situação |
|---|---|
| [mina-diamante](casos/mina-diamante/CASO.md) | vídeo completo aprovado (52 takes, 109 s) |
| [patos](casos/patos/CASO.md) | vídeo completo, revisão r1 corrigida no método [I-23] |
| [sifao](casos/sifao/CASO.md) | vídeo completo de 91 s, roteiro próprio (sem referência), casa inteira em corte |
| [panela](casos/panela/CASO.md) | vídeo completo de 86 s, roteiro próprio, panela de pressão em corte (peso, pino, borracha, trava) |
