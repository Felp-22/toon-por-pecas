# Mudança | caso tinta-radio

**O que entra:** um caso novo, sem alterar a Mary nem o núcleo. Trecho de 20 s em 13 planos.

**Por quê:** na Mary todos os rostos saíam do mesmo molde e de frente. Aqui os traços ficam sobre um volume e giram com ele.

Antes (posição fixa na tela):
```js
olho(x, -40, 0); olho(x, 40, 0)
```
Depois (ângulo no rosto, projetado pela rotação da cabeça):
```js
const P=(a,y,r=1)=>[100*r*Math.sin(a+yaw), y*Math.cos(pitch)+100*r*Math.cos(a+yaw)*Math.sin(pitch)*.62]
```

- `base.mjs`: traço, volume, luz e brilho.
- `cabeca.mjs`, `corpo.mjs`, `outros.mjs`: Grace, mãos por juntas, perfil, nuca, caveira e chefe.
- `cenarios.mjs`, `cena.mjs`: cenários e os 13 planos.
- `som.py`, `audio/ritmo.py`: mistura e pausas da fala.
- `render.sh`, `prova.mjs`: render sem acesso à referência.
