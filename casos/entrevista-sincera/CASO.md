# Caso: entrevista-sincera

Esquete original em 9:16: entrevista de emprego em que os dois só podem falar a verdade.

- **Personagens (originais):** Seu Tobias, capivara recrutadora (voz Cassio Cruz), e Pipo, sapinho candidato (voz Nassif). Ponta: um pintinho, o último candidato.
- **Texto:** original, em `narracao/roteiro.py` (1.225 letras nas duas vozes).
- **Voz:** ElevenLabs `eleven_v4_turbo`, velocidade 1x, uma geração por voz, pelo portão do Orçamento. Sem aceleração, sem pausa acrescentada e sem corte de fala.
- **Tempo:** manda a narração (83,17 s). Cortes, bocas, legendas e efeitos saem dos tempos por letra.
- **Área segura:** palco 0,91 centrado em x=505 (por `setViewOffset`, o cenário vai até as bordas), legenda em y=1440, aproximação máxima de 1,08x.
- **Efeitos:** os já gravados do caso anterior (E1, E3 a E8), 16 dB abaixo da voz. Nenhum efeito novo.

## Rodar (na raiz do repositório)

```
python -I casos/entrevista-sincera/ferramentas/gravar.py --simular   # só grava o que faltar
python -I casos/entrevista-sincera/ferramentas/montar.py casos/entrevista-sincera
python -I casos/entrevista-sincera/ferramentas/boca.py casos/entrevista-sincera
python -I casos/entrevista-sincera/ferramentas/montar_som.py casos/entrevista-sincera
python -m http.server 18937
PORTA=18937 node casos/entrevista-sincera/ferramentas/render.mjs saida=casos/entrevista-sincera/saida/previa.mp4 w=540 h=960 cq=26
PORTA=18937 node casos/entrevista-sincera/ferramentas/render.mjs saida=casos/entrevista-sincera/saida/final.mp4 w=1080 h=1920 cq=19   # só com OK e trava
```
