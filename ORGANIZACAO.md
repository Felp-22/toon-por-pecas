# Organização do trabalho

O vídeo é feito por uma equipe de subagentes de IA, cada um num papel especializado, coordenados por um orquestrador. O humano (Felipe) dá o alvo, aprova e dá o feedback; o orquestrador transforma o feedback em insights e correções.

## Princípios

1. **Divisão por papéis, não por takes** [I-14]. Cada papel faz a mesma parte em todos os takes. Isso garante consistência e faz um erro corrigido sumir de todos os takes de uma vez.
2. **A especialização mora no arquivo do papel.** Subagente não guarda memória entre chamadas. Tudo o que ele precisa saber está em `papeis/<papel>.md`: o que recebe, o que entrega, os passos, o checklist e os erros conhecidos.
3. **Ninguém revisa o próprio trabalho.** O revisor é um papel separado.
4. **Alertar evita erros conhecidos, não os novos.** Erro novo vira insight (RITUAL.md) e entra na lista de erros conhecidos do papel dono, num commit.
5. **Uma fonte de verdade por coisa.** A biblioteca de peças tem um dono (Elementos); a ficha de cada take tem um dono (Medidor); a narração tem um dono (Roteiro e narração). Os outros papéis leem, não editam.
6. **Um render por vez.** Renders em paralelo já travaram o PC; a GPU tem uma fila única.

## Papéis

| # | Papel | Faz | Entrega |
|---|---|---|---|
| 1 | [Medidor da referência](papeis/01-medidor.md) | cortes, durações, câmera e ações da referência | `fichas/tNN.json` e grades da referência |
| 2 | [Roteiro e narração](papeis/02-roteiro-narracao.md) | texto que cabe em cada take, voz, tempos das palavras | `narracao/` e `fichas/tNN.json` (campo `texto` e `palavras`) |
| 3 | [Elementos](papeis/03-elementos.md) | inventário, galeria, melhoria com a referência | `codigo/assets.js` e galerias aprovadas |
| 4 | [Câmera](papeis/04-camera.md) | teclas de câmera a partir da ficha | `takes/tNN/camera.js` |
| 5 | [Atuação](papeis/05-atuacao.md) | ações com objeto real e regras de mundo | `takes/tNN/atuacao.js` |
| 6 | [Revisor](papeis/06-revisor.md) | checklist, grade referência × nosso, contatos, ações | `revisao/tNN.md` (aprovado ou lista de correções por papel) |
| 7 | [Render e montagem](papeis/07-render-montagem.md) | fila de render, junção, som, lado a lado | `saida/` (take, vídeo, comparativo) |
| 8 | [Orquestrador](papeis/08-orquestrador.md) | distribui, junta, resolve conflitos, transforma feedback em insight | briefings, commits, situação no README |

## Fluxo

```
Fase A (uma vez, para o vídeo todo, em sequência)
  Medidor ──> fichas de todos os takes
  Roteiro e narração ──> texto que cabe, voz contínua, tempos das palavras
  Elementos ──> inventário e galeria das peças novas ──> aprovação do Felipe

Fase B (em esteira, por lotes de takes)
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

### Ficha do take (`fichas/tNN.json`)

Criada pelo Medidor, completada pelo Roteiro e narração. Os tempos são em segundos, contados do início do take.

```json
{
  "take": 1,
  "referencia": { "inicio": 0.0, "fim": 2.567 },
  "duracao": 2.567,
  "camera": [
    { "t": 0.0, "descricao": "baixa sobre a cava, horizonte a 30% do topo, caminhões nas bancadas" },
    { "t": 1.0, "descricao": "passa pela borda da cava, pátio cresce" }
  ],
  "acoes": [
    { "de": 0.0, "ate": 1.7, "quem": "ladrão", "verbo": "separar pedras", "objeto": "pedras da esteira", "muda_no_mundo": "pedra sai da esteira e vai para o caixote" },
    { "de": 1.7, "ate": 2.2, "quem": "ladrão", "verbo": "pegar e erguer", "objeto": "diamante na esteira", "muda_no_mundo": "diamante sai da esteira e vai para a mão" }
  ],
  "sistemas": [ { "nome": "esteira", "regra": "tudo em cima anda a 1 m/s no eixo x" } ],
  "elementos": ["cava", "caminhão", "esteira", "ladrão", "diamante", "brilho"],
  "texto": "Sua mina achou um diamante enorme.",
  "palavras": [ { "w": "Sua", "a": 0.0, "b": 0.231 } ],
  "grade_referencia": "referencia/grades/t01.jpg"
}
```

### Pastas

| Pasta | Dono | Conteúdo |
|---|---|---|
| `fichas/` | Medidor (+ Roteiro) | uma ficha por take |
| `referencia/grades/` | Medidor | grades da referência (não vão para o git público se forem de terceiros) |
| `narracao/` | Roteiro e narração | texto do vídeo, tempos das palavras |
| `codigo/assets.js` | Elementos | biblioteca de peças |
| `takes/tNN/` | Câmera e Atuação | `camera.js`, `atuacao.js`, `cena.js` |
| `revisao/` | Revisor | um relatório por take |
| `saida/` | Render e montagem | takes renderizados, vídeo montado, comparativos (fora do git) |

## Briefing de um subagente

O orquestrador sempre manda:

1. O arquivo do papel (`papeis/<papel>.md`) inteiro, com os erros conhecidos.
2. A ficha do take ou do lote.
3. O que já está aprovado e não pode mudar (por exemplo, a biblioteca de peças).
4. O formato exato da entrega e onde salvar.
5. A instrução de parar e devolver uma pergunta se algo da ficha não fizer sentido, em vez de inventar.

## Correções

Toda correção, venha do Revisor ou do Felipe, é endereçada a um papel. Se o defeito envolve dois papéis (por exemplo, câmera que tampa uma ação), o orquestrador decide o dono e registra a decisão no relatório de revisão.
