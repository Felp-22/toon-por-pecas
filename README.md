# Técnica de elementos invariantes (three.js)

Método para recriar, do zero e em three.js, um vídeo vertical curto em estilo low-poly com contorno preto (toon), take a take, a partir de um vídeo de referência. O caso de estudo é um vídeo sobre como minas de diamante evitam roubos.

O repositório guarda três coisas:

- **[TECNICA.md](TECNICA.md)**: o método, etapa por etapa, com as regras que passaram a valer.
- **[INSIGHTS.md](INSIGHTS.md)**: o registro de cada rodada de correção ou aprovação, com o pedido do Felipe, o que foi entregue, a autoanálise e a regra nova que saiu dali.
- **[ARMADILHAS.md](ARMADILHAS.md)**: problemas técnicos que já custaram tempo, com a correção.

O processo de atualização está em **[RITUAL.md](RITUAL.md)**: toda tarefa com feedback (aprovação ou correção) gera um insight, e cada insight é um commit.

## Situação

| Take | Duração | Situação |
|---|---|---|
| 1 — mina acha o diamante | 2,57 s | aprovado |

## Código

`codigo/` tem o que gera o take aprovado: `core.js` (materiais toon, contorno, primitivas), `assets.js` (todos os elementos invariantes), `gallery.html` (galeria de elementos), `take1.html` (o take), `still.mjs` (quadros de teste) e `render_t1.mjs` (render do take).

```
cd codigo
npm install
python -m http.server 8766
node still.mjs page=take1.html w=540 h=960 t=0,1.2,2.5 out=teste
node render_t1.mjs
```

O caminho do Chrome em `still.mjs` e `render_t1.mjs` é o do Linux; no Windows use `C:/Program Files/Google/Chrome/Application/chrome.exe` com `--use-angle=d3d11`.
