# MUDANÇA: caso novo "ce-ta-chapado"
**O que mudou:** um caso novo em `casos/ce-ta-chapado/`. Nada foi alterado no núcleo.
**Por quê:** primeiro vídeo do teste de comédia em blocos (ref. @goofdilemma).

**O que este caso traz de novo**
- `loftGeo`: uma função de anéis que faz cabeça, tronco, braços, roupa e objetos facetados, sem malha baixada.
- Vídeo inteiro numa página: os planos leem os tempos da narração. Trocar a voz não exige refazer a animação.
- Boca movida pelo volume real da voz.
- Fundo desfocado em dois passos (fundo, depois personagem), mantendo a sombra do personagem no chão.
- Espelho de verdade com `Reflector`.

**Armadilha encontrada:** com a lente deslocada (`setViewOffset`), o `Reflector` estica a borda da imagem. Em plano com espelho, usar a lente centrada e corrigir pela mira.

**Antes e depois:** não há versão anterior. O comparativo com a referência fica só no PC: `C:\Trabalho\producao-chapado\lado_a_lado.mp4` (não sobe porque contém o vídeo original). Trecho leve do resultado: `C:\Trabalho\producao-chapado\trabalho\trecho.mp4`.

**Próximos vídeos:** os dois personagens, os quartos, a cozinha, a legenda e o selo já servem; falta só cenário novo e roteiro.
