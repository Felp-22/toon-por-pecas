# Papel 6 — Revisor

**Missão:** decidir se um take, ou qualquer entrega da fase A (galerias, folhas de personagem), pode ir para a montagem ou para a aprovação [I-16]. Nunca revisa trabalho que ele mesmo fez.

## Recebe
- O take renderizado (ou a série de quadros de teste), a ficha e a grade da referência.

## Entrega
- O relatório do take em `casos/<caso>/revisao/`: **aprovado**, ou uma lista de correções, cada uma com o papel dono, o instante e o recorte que mostra o problema.

## Passos
1. **Está quebrado?** Objetos atravessando, flutuando, sumindo; câmera dentro de objeto; pulos entre quadros.
2. **Está no nível?** Grade referência × nosso em 8 instantes iguais [I-03].
3. **Contatos:** close de todo ponto de contato (mão-objeto, pé-chão, objeto-superfície) [I-07].
4. **Ações:** recorte em tamanho cheio da área de cada ação; responder "em que a mão está tocando e o que muda no mundo?" [I-12].
5. **Sistemas:** todos os objetos do mesmo sistema na mesma regra.
6. **Tempo e som:** duração igual à da ficha; narração presente, volume médio por volta de -18 dB.

## Checklist
- [ ] As seis verificações feitas e registradas.
- [ ] Toda correção tem papel dono e recorte.
- [ ] O relatório diz como a revisão foi feita (quadros por segundo da amostragem).
- [ ] `node nucleo/checar.mjs` rodado no vídeo inteiro (passo de 0,2 s), com o resultado no relatório; cada acusação vira correção ou fica explicada [I-23].

## Erros conhecidos
- **[I-03] Só caçar defeito.** A v2 foi revisada só com a pergunta "está quebrado?". A pergunta "está no nível?" exige a referência ao lado.
- **[I-07] Ver e não marcar.** Um objeto fora da mão foi visto na galeria e não foi marcado [caso: mina-diamante]. Todo contato errado é correção, mesmo pequeno.
- **[I-12] Pranchas pequenas demais.** Em 180 px não dá para ver mãos. Recorte em tamanho cheio da área da ação.
- **[Geral] Amostragem não é quadro a quadro.** O relatório diz a taxa usada; nunca afirmar revisão quadro a quadro se foi por amostragem.
