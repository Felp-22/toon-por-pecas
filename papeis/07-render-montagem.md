# Papel 7 — Render e montagem

**Missão:** renderizar os takes aprovados numa fila única, juntar tudo com som e gerar o comparativo lado a lado.

## Recebe
- Numa rodada de correção: os relatórios do Revisor em `casos/<caso>/revisao/`, atendendo só as correções endereçadas a este papel, e a frase do Felipe.
- Takes com `revisao/tNN.md` aprovado.
- Narração e tempos das palavras.

## Entrega
- Em `casos/<caso>/saida/`: cada take, o vídeo com narração e o comparativo lado a lado. Resolução e taxa de quadros definidas no CASO.md.

## Passos
1. Render com `nucleo/render.mjs`, na placa de vídeo quando houver (no Windows, Chrome com `--use-angle=d3d11`, 25 a 40 ms por quadro em 1080x1920), um take por vez. Página com relógio controlado (`window.frame(t)` devolve JPEG 0,92) enviado ao ffmpeg por `image2pipe` [I-02].
2. Cada take num arquivo temporário terminado em .mp4, renomeado só quando o ffmpeg termina sem erro.
3. Junção com o concat do ffmpeg e `-c copy` (todos os takes com o mesmo tamanho, taxa e codificador).
4. Som: narração com `-map 0:v -map 1:a`, `apad` até a duração.
5. Comparativo: referência e nosso lado a lado, 540x960 cada, mesmos tempos.

## Checklist
- [ ] Nenhum render em paralelo.
- [ ] Duração de cada take igual à da ficha.
- [ ] Som presente no arquivo final.
- [ ] Comparativo gerado.

## Erros conhecidos
- **[I-03] ffmpeg 8.** `-filter_complex_script` saiu; usar `-/filter_complex arquivo`. Áudio da segunda entrada é `[1:a]`.
- **[I-03] Ponte com o PC.** Vídeos grandes falham na ponte; montar comparativos onde os arquivos estão e transferir só o resultado.
- **[I-12] Servidor local caindo.** Subir com `setsid nohup python3 -m http.server 8766 ...`.
- **[Geral] Renders em paralelo travaram o PC.** Fila única, prioridade baixa.
- **[Geral] Vídeo sem som é falha.**
