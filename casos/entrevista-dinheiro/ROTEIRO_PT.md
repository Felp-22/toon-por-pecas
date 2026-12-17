# Roteiro em português (1 para 1)

Cada frase do original virou uma frase em português do Brasil, na mesma ordem, dita pelo mesmo personagem, começando no mesmo instante (tempos em `ROTEIRO_ORIGINAL.md`). Nenhuma frase foi inventada, cortada, juntada ou reescrita. A fonte da verdade para a geração das vozes é `narracao/falas.json`.

- **R** = recrutador (Hachiware). **C** = candidata (Usagi).
- Todos os 8 efeitos do original continuam, no mesmo instante (lista no fim).

| Fala | Início | Quem | Original | Português |
|---|---|---|---|---|
| F01 | 0,32 | R | Why do you wanna work here? | Por que você quer trabalhar aqui? |
| F02 | 1,80 | C | More money. | Mais dinheiro. |
| F03 | 2,53 | R | Why did you leave your last job? | Por que saiu do último emprego? |
| F04 | 4,12 | C | Less money. | Menos dinheiro. |
| F05 | 5,37 | R | Anything else? | Mais alguma coisa? |
| F06 | 6,68 | C | Yeah. | Sim. |
| F07 | 7,31 | C | Please don't waste my time offering the same money. | Por favor, não perca meu tempo oferecendo o mesmo dinheiro. |
| F08 | 9,50 | R | Your five-year plan? | Seu plano pra cinco anos? |
| F09 | 10,56 | C | Same me, more money. | O mesmo eu, mais dinheiro. |
| F10 | 11,95 | R | What's your passion? | Qual é a sua paixão? |
| F11 | 12,97 | C | Money. | Dinheiro. |
| F12 | 14,04 | C | My landlord got me into it. | Meu senhorio me viciou nisso. |
| F13 | 15,76 | R | Your biggest weakness? | Seu maior defeito? |
| F14 | 17,08 | C | Not enough money. | Pouco dinheiro. |
| F15 | 18,18 | R | That's not a weakness. | Isso não é um defeito. |
| F16 | 19,45 | C | Try paying rent with no money. | Tenta pagar aluguel sem dinheiro. |
| F17 | 21,50 | R | What can you bring? | O que você pode trazer? |
| F18 | 22,94 | C | Money. | Dinheiro. |
| F19 | 23,70 | R | And what do you expect? | E o que você espera? |
| F20 | 25,17 | C | Some of that money. | Um pouco desse dinheiro. |
| F21 | 26,17 | R | We want someone hungry. | Queremos alguém com fome. |
| F22 | 27,74 | C | I'm hungry. | Eu tô com fome. |
| F23 | 28,76 | C | Food costs money. | Comida custa dinheiro. |
| F24 | 29,78 | R | Overtime. | Hora extra. |
| F25 | 30,50 | C | Overtime? Extra money. | Hora extra? Dinheiro extra. |
| F26 | 32,69 | R | Let's take money off the table. | Vamos tirar o dinheiro da mesa. |
| F27 | 34,05 | C | Put the money back. | Põe o dinheiro de volta. |
| F28 | 34,95 | R | We're like a family here. | Somos como uma família aqui. |
| F29 | 36,15 | C | Perfect. | Perfeito. |
| F30 | 36,77 | C | Family helps family with money. | Família ajuda família com dinheiro. |
| F31 | 38,64 | R | What about our mission? | E a nossa missão? |
| F32 | 39,92 | R | Our mission is growing the business. | Nossa missão é fazer a empresa crescer. |
| F33 | 41,99 | C | So making more money. | Ou seja, ganhar mais dinheiro. |
| — | 43,30 | — | (silêncio, teclas) | (silêncio, teclas) |
| F34 | 44,81 | R | That's different. | Isso é diferente. |
| F35 | 45,37 | C | Because you keep the money? | Porque o dinheiro fica com você? |
| F36 | 46,40 | R | Is money all you care about? | Você só liga pra dinheiro? |
| F37 | 47,85 | C | You started a business. | Você abriu uma empresa. |
| F38 | 48,60 | C | Was that for the money? | Foi pelo dinheiro? |
| F39 | 49,50 | R | Well, yes. | Bom, foi. |
| F40 | 50,40 | C | So you're ambitious, but I'm greedy? | Então você é ambicioso, mas eu sou ganancioso? |
| F41 | 52,45 | C | We both want money! | Nós dois queremos dinheiro! |
| F42 | 53,57 | R | We need commitment. | Precisamos de compromisso. |
| F43 | 54,92 | C | I'm committed to making money. | Meu compromisso é ganhar dinheiro. |
| F44 | 57,80 | R | Same values, same goal. | Mesmos valores, mesmo objetivo. |
| F45 | 60,22 | C | Money. | Dinheiro. |

## O que foi adaptado e por quê (só onde o literal não funciona)

- **F12** "landlord" virou "senhorio" (quem aluga o imóvel) e "got me into it" virou "me viciou nisso". A piada continua: a paixão por dinheiro nasceu de pagar aluguel, o que a F16 confirma.
- **F13 e F15** "weakness" virou "defeito", porque no Brasil a pergunta clássica de entrevista é "qual o seu maior defeito?". A resposta "pouco dinheiro" continua sendo um defeito que não é da pessoa.
- **F14** "Not enough money" virou "Pouco dinheiro", a forma natural de dizer.
- **F26** "take money off the table" não é expressão em português, mas a piada original já é a candidata entender ao pé da letra. Em português o literal fica ainda mais claro, porque a mesa está ali: na F27 ela bate na mesa.
- **F36** "Is money all you care about?" virou "Você só liga pra dinheiro?", a pergunta que um brasileiro faria.
- **F40** "ambitious / greedy": masculino genérico nos dois ("ambicioso", "ganancioso").
- **F44** "values" virou "valores", que em português também quer dizer quantias de dinheiro. O duplo sentido ajuda o fecho.
- Em todas as outras falas a tradução é direta.

## Ritmo

O português é mais longo que o inglês. O plano era: entrega rápida na geração, até 5% de aceleração e até 0,25 s de atraso. Não bastou.

**Medido depois da geração única:** as 45 falas, sem os silêncios de antes e depois, somam 74,6 s. No original, a fala soma 47,6 s. Para caber em 60,8 s seria preciso acelerar até 1,84 vez, o que deixa a voz de desenho de corrida.

**Decisão (anotada no CASO.md):**

1. silêncio de antes e depois cortado; pausas internas acima de 0,14 s viram 0,10 s;
2. cada fala começa no instante do original; se não cabe até a próxima, acelera só o que falta, **no máximo 1,35 vez** (rubberband, mantém o tom);
3. se ainda passar, a fala seguinte começa depois (no máximo 3,1 s de atraso, perto do fim) e o corte de plano anda junto com ela;
4. a pausa constrangida depois de F33 mantém a duração do original (1,51 s); F33 também pode acelerar;
5. F34 a F45 foram geradas de novo em blocos rápidos (autorizado pelo Orquestrador; meta de até 61,5 s);
6. **o vídeo fica com 60,99 s** (0,3% mais longo que os 60,8 s do original). Nenhuma frase foi cortada, juntada ou reescrita.

Teto escolhido por simulação (`ferramentas/montar_vozes.py`): 1,25 vez dá 64,5 s; 1,35 vez dá 63,6 s; 1,4 vez dá 61,8 s; 1,84 vez dá 60,8 s. O 1,35 é o maior que ainda soa como fala, não como fita acelerada. Esses números são da primeira geração.

**Segunda geração (autorizada):** F34 a F45 em quatro blocos, um por trecho de cada personagem, com `[speaking very quickly]`. Testes de fala limpa, em segundos:

| Fala | Primeira geração | Com `[fast-paced]` | Com `[speaking very quickly]` |
|---|---|---|---|
| F34 | 1,28 | 1,35 | 1,20 |
| F39 | 1,61 | 1,51 | 1,26 |
| F40 | 3,30 | 3,43 | 3,17 |

Em bloco, a fala sai mais rápida ainda. Resultado com teto de 1,35 vez: **60,99 s**. Cerca de 700 caracteres gastos entre testes e blocos. A transcrição automática conferiu todas as frases novas.

Tempos finais: `narracao/tempos.json` (falas) e `narracao/cortes.json` (cortes de plano).

## Efeitos sonoros (todos mantidos, gerados na ElevenLabs)

Os instantes abaixo são os do original. Na nossa versão cada efeito anda junto com a fala a que pertence; os instantes finais estão em `som/niveis.json` e no `PLANO.md`.

| Efeito | Instante | No original | Na nossa versão, com causa visível |
|---|---|---|---|
| E1 | 8,50 a 9,20 | zumbido fraco | celular da candidata vibra na ponta da mesa e acende com "$"; ela olha (close da candidata) |
| E2 | 9,41 a 14,22 | vinheta de metais abafados | a mesma vinheta suave, por baixo do trecho do "plano" e da "paixão" |
| E3 | 15,00 a 15,60 | papéis mexidos | a pata do recrutador puxa o currículo em primeiro plano |
| E4 | 15,77 | clique seco | o recrutador clica a caneta |
| E5 | 34,19 | batida na madeira | a candidata bate a pata na mesa no "Põe o dinheiro de volta" |
| E6 | 43,52 a 44,71 | teclas rápidas | o recrutador digita no teclado durante o silêncio |
| E7 | 59,54 | batida seca | o recrutador carimba o currículo: "APROVADA" |
| E8 | 0 a 60,8 | som de fundo da sala | o mesmo som de sala, baixinho |
