# Caso: telefone-2d

Vídeo 8 da série "Você escolhe". Homem, cadeira, relógio, medidor, legenda, mesa e página vêm de `enterrado-vivo-2d`; o cachorro sentado, a correia que voa e os braços livres vêm de `espelho-2d` (`pecas_espelho.js` é cópia); o elevador e o globo de neve vêm de `sino-2d` (`objetos_mesa.js` é cópia); o sino da mesa vem de `roda-2d`.

- **Tempo:** manda a narração. `idiomas/pt.json` (o sino ou o elevador), `b.json` (o sino ou o globo de neve) e `reserva.json` (o elevador ou o globo de neve) são gerados por `telefone\tabela.py`. Até 60,5 s os três são idênticos: só o fim é renderizado três vezes.
- **Um mundo só:** (0,0) é o assento dele; a mesinha fica em `x = MX` e o fio corre pelo chão até `PONTA`. A tomada arrancada está em `TOMADA`.
- **A virada:** `errado(t)` é a pose da frase 9. A metade esquerda da tela dividida chama a MESMA função, com o tempo da frase 9. As frases 8 e 24 usam a mesma câmera (`OUVE`) e as mesmas ondas (`ondasFone`).
- **Os ecos:** são cópias da própria voz, feitas em `telefone\motor_som.py` com os tempos de `telefone\voz\ecos.json`. A súplica da 8 passa por um filtro de 170 a 520 Hz (nota-se a urgência, não as palavras); a risada da 24, por um de telefone.
- **Pistas honestas:** um punho preso e uma mão livre; ele atende, desliga e disca na tela; a ponta solta aparece na 12 e na 21; o telefone que recomeça a tocar na 28 é a cena da frase 6.
- **Cuidados:** VENDE-SE fica menos de 2 segundos, sem preço nem contato; o cachorro some da cena sem susto e volta com VENDA CANCELADA; a nota na mão dele é inventada; o inventor é desenho nosso, sem nome, com a etiqueta QUASE CERTO.

| Arquivo | O que tem |
|---|---|
| `pecas_telefone.js` | telefone com e sem fone, fio, ponta solta, luva, homem com a mão livre, ondas, etiquetas, rua e janela, menina, senhor, disco de velocidade, inventor e máquina |
| `palco_telefone.js` | luz da hora, sala, enquadramentos, pose da frase 9, tela dividida |
| `planos_a.js` / `planos_b.js` / `planos_fim.js` | frases 1 a 13 / 14 a 28 / 29 a 31 |
| `prova.html` | folha de peças |

## Finais novos (28/12)
- `c.json` (o globo de neve ou o foguete) e `d.json` (o foguete ou o eco) são gerados por `telefone\final_novo.py`, sem gravar voz: a frase inteira vem da narração do elevador e do globo. `base` aponta para o próprio arquivo, então os instantes não são convertidos.
- `objetos_novos.js`: o foguete e o eco, cópia sem mudança de `globo-2d`.
- Só o trecho de 60,5 s em diante foi renderizado; o corpo é copiado de `_b` sem recomprimir, porque há um quadro-chave em 60,5 s.
