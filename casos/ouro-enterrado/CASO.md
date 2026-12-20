# Caso: ouro-enterrado

Refação em português de um vídeo vertical narrado de 76,75 s: um homem enterra o ouro no quintal, esquece onde, cava o dia todo, e um sábio resolve o problema com um truque. O vídeo de referência não está no repositório (`referencia/` fora do git).

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Texto | 1 para 1 com o original (ROTEIRO_PT.md), nenhuma frase cortada ou inventada |
| Tempo | cada frase começa no mesmo instante do original (±0,4 s), duração total igual |
| Som | todos os efeitos do original, no mesmo instante, gerados do zero |
| Imagem | um mundo só, filmado plano a plano (PLANO.md); nada copiado da referência |

## Decisões do caso

- **Um mundo, uma linha do tempo:** `takes/filme.js` monta o quintal uma vez e escolhe a câmera de cada plano por tempo; o estado (buracos, aterro, hora do dia) é função do tempo, por isso nada some entre planos.
- **Corte do chão à vista:** o quintal termina numa face cortada (camadas de terra), para o espectador ver o pote enterrado o tempo todo.
- **Voz gerada uma vez** e encaixada frase a frase (`ferramentas/montar_voz.py`, rubberband 1,2 a 1,42x).
- **Efeitos:** um arquivo por efeito (`ferramentas/gerar_sons.py`), instantes em `narracao/sons.json`, mixagem em `ferramentas/mixar.py`.
- **Personagens sensíveis:** o Imã aparece só em silhueta; o diabo só como sombra.

## Estilo

Em `estilo.js`: paleta de deserto, toon de 6 tons suaves, contorno fino marrom (0,0007), legenda Poppins 800 de 62 px com palavra-chave amarela, centro (478, 1440).

## Situação

| Parte | Planos | Situação |
|---|---|---|
| Trecho 0 a 16,3 s | P01 a P11 | renderizado, aguardando ok |
| Resto 16,3 a 76,75 s | P12 a P47 | planejado em PLANO.md |
