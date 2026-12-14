# Toon por Peças

Um método, e o código que o acompanha, para uma IA recriar do zero, em three.js, um vídeo curto animado em estilo toon a partir de um vídeo de referência. O trabalho é dividido em peças invariantes, take a take, por uma equipe de papéis especializados. Cada correção vira um aprendizado registrado e versionado.

![Galeria de elementos do take 1](docs/galeria_take1.jpg)

## O tipo de vídeo

- **Formato:** vertical 9:16 (1080x1920, 60 fps), de 1 a 2 minutos, narrado em português.
- **História:** explicativa, em escada. Um problema, uma solução, alguém que burla a solução, uma solução maior, e assim por diante até o fecho. O caso de estudo: "como uma mina de diamante impede roubos".
- **Visual:** 3D low-poly com sombreamento em 3 tons (toon) e contorno preto de espessura constante, céu chapado, cores quentes, personagens cartunescos com olhos grandes.
- **Câmera:** movimentos contínuos e rápidos dentro de cada take, com cortes a cada 2,5 a 3 segundos.
- **Legenda:** palavra por palavra, branca, em Poppins 800 com sombra suave, no terço inferior.
- **Tudo é código:** nenhuma malha baixada, nenhuma textura de banco de imagens. Cada peça é montada a partir de primitivas.

## O que tem aqui

| Arquivo | Para que serve |
|---|---|
| [TECNICA.md](TECNICA.md) | As etapas do método, o checklist de entrega e todas as regras, com o insight de origem |
| [ORGANIZACAO.md](ORGANIZACAO.md) | Como a equipe se organiza: papéis, fluxo em fases, contratos entre papéis |
| [papeis/](papeis/) | Um arquivo por papel: o que recebe, o que entrega, passos, checklist e erros conhecidos |
| [INSIGHTS.md](INSIGHTS.md) | O registro de cada rodada de feedback, com a autoanálise e a regra que saiu dela |
| [RITUAL.md](RITUAL.md) | Como cada feedback vira um insight e um commit |
| [ARMADILHAS.md](ARMADILHAS.md) | Problemas técnicos que já custaram tempo, com a correção |
| [codigo/](codigo/) | Biblioteca de peças, galeria, o take 1 aprovado e os scripts de teste e render |

O histórico de commits é parte do método: cada insight é um commit, então dá para ver a técnica sendo construída rodada a rodada.

## Como usar com a sua IA

Funciona com qualquer IA que consiga ler arquivos e rodar comandos na sua máquina ou num ambiente dela: Claude (app com ambiente de trabalho ou Claude Code), Codex, Cursor, Gemini CLI e parecidos. Se a sua IA puder criar subagentes, ela faz o papel de orquestrador; se não puder, faz os papéis um depois do outro.

### 1. Preparar

```
git clone https://github.com/Felp-22/toon-por-pecas.git
cd toon-por-pecas/codigo
npm install
```

Precisa de Node 20 ou mais novo, Google Chrome, ffmpeg 8 e Python 3 (para o servidor local). Para a narração, uma conta de texto para voz que devolva o tempo de cada palavra (o método usa ElevenLabs).

Confira que tudo roda:

```
python -m http.server 8766
node still.mjs page=gallery.html w=1 h=1 t=0 out=galeria
node still.mjs page=take1.html w=540 h=960 t=0,1.2,2.5 out=teste
```

Os scripts usam o Chrome do Linux (`/usr/bin/google-chrome`). No Windows, troque para `C:/Program Files/Google/Chrome/Application/chrome.exe` e use `--use-angle=d3d11` para renderizar na placa de vídeo.

### 2. Dar o vídeo de referência

Coloque o vídeo em `referencia/` (essa pasta não vai para o git). Use uma referência que você tenha direito de estudar, e recrie: o método modela tudo do zero e mede apenas tempo e movimento.

### 3. Mandar a IA começar

Cole na sua IA, com a pasta do repositório aberta:

> Leia README.md, TECNICA.md, ORGANIZACAO.md, RITUAL.md e todos os arquivos de papeis/. Você é o orquestrador. O vídeo de referência está em referencia/. Comece pela fase A: combine comigo o alvo de fidelidade, depois faça o papel do Medidor e me mostre as fichas dos takes. Siga o checklist de cada papel e registre cada feedback meu como insight, com um commit, seguindo o RITUAL.md.

Para usar só um papel:

> Leia ORGANIZACAO.md e papeis/04-camera.md. Faça o papel de Câmera para o take 3, com a ficha fichas/t03.json. Entregue o que o arquivo do papel pede e pare se algo da ficha não fizer sentido.

### 4. Dar feedback

Assista o que a IA entregar e diga o que está errado nas suas palavras. A IA registra a sua frase, faz a autoanálise (o erro, a causa de verdade, por que não viu antes), escreve a regra nova no arquivo do papel dono e faz o commit. Aprovações também viram registro: os parâmetros aprovados passam a ser o padrão.

## O que esperar

- **O primeiro take é o mais caro.** O take 1 do caso de estudo precisou de várias rodadas de correção, porque o método estava sendo descoberto. Com a técnica e os erros conhecidos documentados, a expectativa é de uma a três rodadas por take.
- **Render rápido na placa de vídeo.** Com uma placa de vídeo comum, um take de 3 segundos sai em cerca de 7 segundos (25 a 40 ms por quadro em 1080x1920). Sem placa de vídeo, por volta de meio segundo por quadro.
- **A IA ainda vai errar.** A lista de erros conhecidos evita repetir os erros antigos, não os novos. O seu olho continua sendo a última revisão, e cada erro novo que você aponta deixa a técnica mais forte.
- **A qualidade depende da medição.** Se a ficha de um take estiver errada (tempo, câmera, ação), tudo o que vem depois sai errado. Vale olhar as fichas antes de liberar a fase B.
- **Limites atuais.** Peças feitas só de primitivas: personagens com corpo de tubos e esferas, sem roupa com tecido nem cabelo detalhado. Sem simulação física: os sistemas (esteira, estrada) são regras simples.

## Situação

| Take | Duração | Situação |
|---|---|---|
| 1 — a mina acha o diamante | 2,57 s | aprovado |
| 2 em diante | — | próximo: piloto dos takes 2 a 5 com a equipe de papéis |
