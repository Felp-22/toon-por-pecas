# Caso: entrevista-dinheiro

Esquete com dois personagens. Numa entrevista de emprego, a candidata (Usagi) responde "dinheiro" a tudo o que o recrutador (Hachiware) pergunta. Tudo o que está aqui vale só para este vídeo.

## Referência

"When You're Too Honest in a Job Interview", de @peter.merino95. Tem 60,8 s, é horizontal (1920x1080) e está em inglês. Usa 3D com cara de desenho, contorno fino e legenda branca. O vídeo não está no repositório: fica em `referencia/`, fora do git, e o render nunca lê essa pasta. Análise em `ANALISE.md`.

## Alvo de fidelidade [I-01]

| Eixo | Alvo |
|---|---|
| Tempo | Mesma ordem de falas e de planos. Cada fala começa no instante do original e só atrasa quando a fala anterior em português não cabe. Duração de 63,6 s em vez de 60,8 s (ver Decisões). |
| Câmera | As mesmas três câmeras (aberto, close dele, close dela), na mesma ordem nos 36 planos, reenquadradas para o vertical. |
| Composição | A mesma sala de RH, com os mesmos móveis e objetos, todos modelados do zero. |
| Estilo | Toon de três tons com contorno escuro fino, rosto desenhado em textura e legenda branca com contorno. A qualidade não pode ficar abaixo da referência. |

## Decisões do caso

- **Vertical 1080x1920.** A referência é horizontal, mas a entrega pede vertical. Os closes ficam mais apertados e o plano aberto mostra a candidata de costas em primeiro plano, à direita.
- **Duração de 63,6 s, com aceleração de até 1,35 vez.** O português gerado soma 74,6 s de fala limpa, contra 47,6 s no inglês. O limite de 5% da regra I-10 não dá conta. Opções medidas:
  - reescrever as falas: é proibido pela produção (roteiro 1 para 1);
  - acelerar até 1,84 vez: a voz soa como fita acelerada;
  - escolhido: cortar os silêncios, acelerar no máximo 1,35 vez (rubberband, mantém o tom) e deixar o vídeo 4,6% mais longo.

  A alternativa, que precisa de permissão, é gerar as vozes de novo, desenhadas para falar rápido. Detalhes em `ROTEIRO_PT.md`, na seção "Ritmo".
- **Cortes andam com as falas.** Cada corte de plano mantém a mesma distância do início da fala que ele abre. O resultado está em `narracao/cortes.json`.
- **Efeitos com causa visível.** O original só tem o som; aqui cada som tem um gesto: o celular dela vibra, ele puxa o currículo, clica a caneta, ela dá um tapa na mesa, ele digita e carimba. A vinheta E2 é a única que não vem da cena, porque também é trilha no original.
- **Efeitos 16 dB abaixo da voz.** Isso vale no pico de cada janela de 100 ms. O som da sala fica 26 dB abaixo. A medida está em `som/niveis.json`, com margem mínima de 15,2 dB.
- **Personagens sem sombra recebida.** A sombra no rosto desenhado deixava listras. O cenário recebe sombra e os personagens não.
- **Porta do servidor local.** A porta 8766 estava ocupada por outro processo, por isso este caso usa `PORTA=18937`.

## Estilo

Tudo está em `estilo.js`:

- **Paleta:** própria.
- **Toon:** tons `[176, 218, 255]`, contorno 0,0016 `#1d1719`, contorno dos personagens 0,0042.
- **Legenda:** Poppins 700, 5% da largura, a 80% da altura, branca com contorno `#1b1b1f`.
- **Vozes:** ElevenLabs, eleven_v4, duas vozes desenhadas, geradas uma vez.

## Peças (`pecas.js`)

- **Personagens:** gato de touca e coelha. O rosto é uma textura desenhada a cada mudança de expressão: olhos abertos, fechados, felizes, semicerrados ou piscando; sobrancelha preocupada de 0 a 1; boca de 0 a 1, feliz ou triste.
- **Móveis:** mesa, cadeira giratória e poltrona de madeira.
- **Objetos:** monitor com planilha, teclado de teclas soltas, caneca, papel, pasta, caneta com botão, celular que acende, carimbo e a marca "APROVADA".
- **Sala:** janela, cortinas, aquecedor, estantes, murais, mapa, calendário, porta e cadeiras de espera.

Candidatos a promoção para o núcleo [I-15]:
- o rosto desenhado em textura com expressões;
- a boca guiada pelo volume da voz (`ferramentas/boca.py`);
- a montagem de vozes com teto de aceleração (`ferramentas/montar_vozes.py`);
- a mixagem que garante a margem dos efeitos (`ferramentas/montar_som.py`).

## Ferramentas do caso

| Arquivo | O que faz |
|---|---|
| `ferramentas/eleven.py` | voz desenhada, fala e efeito sonoro na ElevenLabs (a chave é lida de um arquivo, nunca escrita) |
| `ferramentas/montar_vozes.py` | limpa silêncios, acelera até o teto, encaixa as falas e move os cortes |
| `ferramentas/montar_som.py` | mixa voz, efeitos e sala, confere a margem de 10 dB e gera as legendas |
| `ferramentas/boca.py` | abertura da boca por quadro |
| `ferramentas/tabela_planos.py` | tabela de planos do `PLANO.md` |
| `ferramentas/quadros.mjs` | quadros de teste com câmera ou plano fixos |

## Rodar

```
# na raiz do repositório
python -m http.server 18937
python -I casos/entrevista-dinheiro/ferramentas/montar_vozes.py casos/entrevista-dinheiro 1.35
python -I casos/entrevista-dinheiro/ferramentas/montar_som.py casos/entrevista-dinheiro
python -I casos/entrevista-dinheiro/ferramentas/boca.py casos/entrevista-dinheiro
PORTA=18937 node nucleo/render.mjs pagina=casos/entrevista-dinheiro/takes/entrevista.html duracao=63.61 saida=casos/entrevista-dinheiro/saida/final_mudo.mp4 w=1080 h=1920 fps=30
ffmpeg -i casos/entrevista-dinheiro/saida/final_mudo.mp4 -i casos/entrevista-dinheiro/som/mix.wav -c:v copy -c:a aac -b:a 192k -shortest casos/entrevista-dinheiro/saida/final.mp4
```
