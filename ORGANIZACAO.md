# Organização do trabalho

O vídeo é feito por uma equipe de subagentes de IA, cada um num papel especializado, coordenados por um orquestrador. O humano (Felipe) dá o alvo, aprova e dá o feedback; o orquestrador transforma o feedback em insights e correções.

## Princípios

1. **Divisão por papéis, não por takes** [I-14]. Cada papel faz a mesma parte em todos os takes. Isso garante consistência e faz um erro corrigido sumir de todos os takes de uma vez.
2. **A especialização mora no arquivo do papel.** Subagente não guarda memória entre chamadas. Tudo o que ele precisa saber está em `papeis/<papel>.md`: o que recebe, o que entrega, os passos, o checklist e os erros conhecidos.
3. **Ninguém revisa o próprio trabalho.** O revisor é um papel separado, e revisa também as entregas da fase A antes da aprovação [I-16].
4. **Alertar evita erros conhecidos, não os novos.** Erro novo vira insight (RITUAL.md) e entra na lista de erros conhecidos do papel dono, num commit.
5. **Uma fonte de verdade por coisa.** A biblioteca de peças tem um dono (Elementos); a ficha de cada take tem um dono (Medidor); a narração tem um dono (Roteiro e narração). Os outros papéis leem, não editam.
7. **Nada do caso no núcleo** [I-15]. Tudo o que é de uma referência mora em `casos/<caso>/`. O núcleo só muda com um insight que valha para qualquer história.
8. **Nada de `git stash`, `checkout` ou `reset` no repositório compartilhado.** Vários papéis trabalham na mesma pasta ao mesmo tempo; para comparar antes e depois, copie o arquivo para uma pasta temporária. O orquestrador faz commit antes de abrir papéis em paralelo.
9. **Permissão negada não se contorna.** Se o sistema de permissões negar um comando (servidor local, navegador, rede), o subagente para essa parte e relata ao orquestrador, que leva a decisão ao Felipe. Nada de caminhos alternativos para fazer a mesma coisa.
6. **Um render por vez.** Renders em paralelo já travaram o PC; a GPU tem uma fila única.

## Onde cada coisa roda [I-20]

- **Nuvem:** edição dos arquivos do repositório, leitura e análise da referência (ffmpeg nos quadros da referência).
- **PC do Felipe (placa de vídeo):** tudo o que desenha: quadros de teste, galerias, tiras de comparação, testes de capacidade e renders.
- **Como mandar ao PC:**
  1. `bash nucleo/pc/empacotar.sh <papel> [prefixo-dos-recortes]` (gera `/mnt/user-data/outputs/pc_<papel>.tar.gz`; leva só os recortes da referência com o prefixo pedido, porque a ponte aceita cerca de 25 MB por arquivo);
  2. enviar o pacote para `C:\Users\felip\Duet\mina_diamante_threejs\pc_<papel>.tar.gz` pela ponte com o PC;
  3. no PowerShell do PC: `powershell -ExecutionPolicy Bypass -File C:\Users\felip\Duet\mina_diamante_threejs\rodar.ps1 -Pacote <pacote> -Raiz C:\Users\felip\Duet\mina_diamante_threejs\tecnica-elementos-invariantes-threejs -Comando "node nucleo/quadro.mjs pagina=... saida=casos/<caso>/saida/..."`;
  4. trazer a imagem de volta pela ponte para conferir.
- `rodar.ps1` tem fila única: espera a trava `render.trava` sair antes de desempacotar e rodar. Cada papel usa um nome de pacote próprio.
- Na nuvem, cada papel usa uma pasta temporária própria (`/tmp/<papel>_<takes>/`).

## Papéis

| # | Papel | Faz | Entrega |
|---|---|---|---|
| 1 | [Medidor da referência](papeis/01-medidor.md) | cortes, durações, câmera e ações da referência | fichas dos takes e grades da referência |
| 2 | [Roteiro e narração](papeis/02-roteiro-narracao.md) | texto que cabe em cada take, voz, tempos das palavras | narração e campos `texto` e `palavras` das fichas |
| 3 | [Elementos](papeis/03-elementos.md) | inventário, galeria, melhoria com a referência | peças do caso, estilo e galerias aprovadas |
| 4 | [Câmera](papeis/04-camera.md) | teclas de câmera a partir da ficha | teclas de câmera de cada take |
| 5 | [Atuação](papeis/05-atuacao.md) | ações com objeto real e regras de mundo | atuação e sistemas de cada take |
| 6 | [Revisor](papeis/06-revisor.md) | checklist, grade referência × nosso, contatos, ações | relatório por take (aprovado ou correções por papel) |
| 7 | [Render e montagem](papeis/07-render-montagem.md) | fila de render, junção, som, lado a lado | takes, vídeo e comparativo |
| 8 | [Orquestrador](papeis/08-orquestrador.md) | distribui, junta, resolve conflitos, transforma feedback em insight | briefings, commits, situação no README |

## Fluxo

```
Fase A (uma vez, para o vídeo todo, em sequência)
  Medidor ──> fichas de todos os takes
  Roteiro e narração ──> texto que cabe, voz contínua, tempos das palavras
  Elementos ──> inventário e galeria das peças novas ──> Revisor (portão; sem parar para aprovação [I-18])

Fase B (em linha de produção, por lotes de takes)
  Câmera ─┐
          ├──> cena do take ──> Revisor ──> Render ──> montagem
  Atuação ┘        ^                 │
                   └── correções ────┘ (voltam para o papel dono)

Fase C (feedback)
  Felipe assiste o vídeo montado ──> Orquestrador
  ──> insight (RITUAL.md) ──> commit no arquivo do papel dono ──> correções em paralelo
```

Na fase B, Câmera e Atuação trabalham ao mesmo tempo no mesmo lote; o Revisor confere os takes que ficam prontos enquanto os outros papéis seguem para o lote seguinte.

## Contratos entre papéis

### Ficha do take (`casos/<caso>/fichas/tNN.json`)

Criada pelo Medidor, completada pelo Roteiro e narração. Os tempos são em segundos, contados do início do take.

```json
{
  "take": 4,
  "referencia": { "inicio": 8.433, "fim": 11.2 },
  "duracao": 2.767,
  "camera": [
    { "t": 0.0, "descricao": "<onde está, para onde olha, altura do horizonte no quadro, o que entra e sai>" },
    { "t": 1.0, "descricao": "<...>" }
  ],
  "acoes": [
    { "de": 0.0, "ate": 1.2, "quem": "<personagem>", "verbo": "<verbo>", "objeto": "<objeto real>", "muda_no_mundo": "<o que muda depois da ação>" }
  ],
  "sistemas": [ { "nome": "<sistema>", "regra": "<ex.: tudo em cima anda a 1 m/s no eixo x>" } ],
  "elementos": ["<peça da biblioteca do caso>", "<peça nova>"],
  "texto": "<frase que cabe na duração>",
  "palavras": [ { "w": "<palavra>", "a": 0.0, "b": 0.231 } ],
  "grade_referencia": "referencia/grades/t04.jpg"
}
```

As fichas reais de cada caso ficam em `casos/<caso>/fichas/`.

### Pastas

| Pasta | Dono | Conteúdo |
|---|---|---|
| `casos/<caso>/fichas/` | Medidor (+ Roteiro) | uma ficha por take |
| `casos/<caso>/referencia/` | Medidor | vídeo e grades da referência (fora do git) |
| `casos/<caso>/narracao/` | Roteiro e narração | texto do vídeo, tempos das palavras |
| `casos/<caso>/estilo.js` | Elementos (+ Roteiro para a voz) | paleta, tons do toon, contorno, fonte, legenda, voz |
| `casos/<caso>/pecas.js` | Elementos | peças do caso |
| `nucleo/` | Orquestrador | o que vale para qualquer vídeo; muda só com insight e promoção [I-15] |
| `casos/<caso>/takes/tNN_camera.js` | Câmera | teclas de câmera do take: exporta `TECLAS`, `FOV` e `DURACAO` |
| `casos/<caso>/takes/tNN.html` e `tNN.js` | Atuação | página do take: monta o ambiente, importa `tNN_camera.js`, faz a atuação, a legenda e expõe `window.frame(t)` |
| `casos/<caso>/revisao/` | Revisor | um relatório por take |
| `casos/<caso>/saida/` | Render e montagem | takes renderizados, vídeo montado, comparativos (fora do git) |

## Briefing de um subagente [I-17]

O briefing é o modelo fixo de [papeis/00-briefing.md](papeis/00-briefing.md), preenchido só com papel, caso, takes, caminhos, papéis trabalhando em paralelo e, numa rodada de correção, a frase literal do Felipe. O orquestrador não descreve a tarefa com as próprias palavras: o que fazer está no arquivo do papel e nas entradas. Se falta alguma instrução, ela entra no arquivo do papel ou na ficha, num commit.

## Correções

Toda correção, venha do Revisor ou do Felipe, é endereçada a um papel. Se o defeito envolve dois papéis (por exemplo, câmera que tampa uma ação), o orquestrador decide o dono e registra a decisão no relatório de revisão.
