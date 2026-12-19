# Caso: menino-errado-po

Vídeo vertical de 67,6 s em português: uma mulher alta bate na porta e imita a voz da mãe, mas o menino não cai em nenhum truque. Tudo o que está aqui vale só para este vídeo.

## Referência

Short de terror em inglês ("She Said 'Po Po Po'... To The Wrong Kid", 67 s), narrado, em 3D de desenho. O vídeo de referência NÃO está no repositório e o render não o lê: a página só enxerga a raiz deste repositório pelo servidor local, e a mixagem só lê `audio/falas` e `audio/sfx` da pasta de produção.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Tempo | mesma duração e mesmo ritmo, fala por fala (ROTEIRO_PT.md, tradução 1 para 1, sem cortar nem juntar frases) |
| Som | todos os efeitos no mesmo instante, cada um num arquivo próprio da ElevenLabs |
| Personagens | todos: narrador, mulher alta (com voz de mãe falsa), mãe verdadeira no celular, menino |
| Visual | NOSSO: cenário, personagens, câmera e cores feitos do zero com o toon-por-pecas |

## Decisões do caso

- **Voz do menino:** o desenho de voz de criança foi recusado pela proteção da ElevenLabs; usamos uma voz jovem de desenho da biblioteca.
- **"PO!" do tiroteio:** as três falas próprias saíram com palavras erradas; usamos o primeiro "Po" da fala 1 em cada tiro.
- **Gancho:** título "ELA FEZ PO PO PO... PRO MENINO ERRADO" nos primeiros 2,6 s, com o menino de braços cruzados olhando a porta a cada "Po".
- **Composição direta na área segura** (conteúdo em x 70 a 1025, pés até y 1340, legenda centrada em y 1440, largura até 780) em vez de encolher o quadro.
- **Palavrões com asterisco** na legenda; a voz fala a palavra inteira.
- **Plano 4 vai até 15,9 s** porque "Abre a porta." termina em 15,7 s; o close do sal começa por baixo da última palavra.

## Estilo

Em `estilo.js`: paleta, tons do toon (`[110, 175, 255]`), contorno (0,0024, `#101014`), legenda (Poppins 800, 80 px, destaque vermelho) e tarja no topo (y 280).

## Planos

Lista completa em `PLANO.md` da produção (22 planos). Piloto: planos 1 a 4 (0 a 15,9 s).
