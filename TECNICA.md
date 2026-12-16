# Técnica

O método serve para qualquer vídeo curto animado em 3D estilizado, de qualquer história. O vídeo de referência de um projeto é só a régua daquele projeto: o que for dele mora no caso (`casos/<caso>/`), nunca no método.

## Núcleo e caso

| | Núcleo (`nucleo/`, este arquivo, `papeis/`) | Caso (`casos/<caso>/`) |
|---|---|---|
| O que é | o que vale para qualquer vídeo | o que vale só para um vídeo |
| Exemplos | material toon, contorno, primitivas, caminho de câmera, legenda, sistemas de mundo, palco, render, papéis, checklists | peças (cenário, personagens, objetos), paleta, rampa do toon, fonte, voz, fichas dos takes, parâmetros aprovados |
| Quem pode mudar | só com um insight que valha para qualquer história | o papel dono, dentro do projeto |

## Regras contra o vício [I-15]

1. **Teste da troca.** Toda frase do método tem que continuar verdadeira se o vídeo fosse sobre cozinha, espaço ou futebol. Se não continua, ela pertence ao caso.
2. **Nenhum nome da referência no núcleo.** Termos de um caso (os personagens, objetos e lugares dele) só aparecem no método como exemplo marcado `[caso: nome]`. O script `nucleo/checar_generico.py` procura os termos listados em `casos/*/vocabulario.txt` e falha se achar algum sem a marca.
3. **Parâmetro aprovado é padrão do caso, não do método.** Câmera, paleta, voz, velocidades e enquadramentos aprovados ficam em `casos/<caso>/CASO.md` e `estilo.js`.
4. **Todo caso novo começa olhando a referência nova.** O inventário é feito do zero a partir da referência. A biblioteca de casos anteriores só é consultada depois, para reaproveitar estrutura (como uma mão segura um objeto), nunca aparência (cor, forma, proporção).
5. **Genérico não é medíocre.** Uma peça do núcleo é parametrizada pelo teto, não pela média: ela expõe os parâmetros que permitem chegar ao nível de cada referência (proporções, paleta, espessura do traço, tons do sombreamento), em vez de uma versão "média" que serve mal para todas.
6. **Promoção para o núcleo.** Uma peça ou padrão de um caso só vira núcleo quando: (a) todo o visual dela vem de parâmetros, (b) ela funcionou numa segunda história diferente da primeira, e (c) o insight que justifica a promoção está registrado.

## Etapas

0. **Alvo de fidelidade** [I-01]. Combinar com a pessoa, em quatro eixos (tempo, câmera, composição, estilo), quão perto da referência o resultado deve ficar. Registrar em `casos/<caso>/CASO.md`.
1. **Medir a referência** [I-10]. Cortes por detecção de cena; duração de cada take; grade a 10 quadros por segundo; caminho da câmera e ações por momento. Uma ficha por take.
2. **Inventário do take** [I-04]. Tudo o que aparece, com forma, proporção, cor, peças e detalhes. Começa do zero, olhando a referência [I-15].
3. **Estilo do caso** [I-15]. Paleta, tons do sombreamento, contorno, fonte e voz em `casos/<caso>/estilo.js`, medidos na referência.
4. **Galeria de elementos** [I-05]. Cada peça isolada, fundo neutro, sombra, enquadramento por tipo, ao lado do recorte da referência [I-06]. Personagens: só frente, três quartos, costas, poses-chave e expressões [I-16]. Revisor confere, depois aprovação.
5. **Decupagem da atuação** [I-11]. Para cada intervalo do take: quem, verbo, objeto e o que muda no mundo.
6. **Montagem com regras de mundo** [I-12]. Cada sistema com uma regra única; nada escondido para facilitar o enquadramento; objetos segurados presos à mão [I-07].
7. **Texto e narração** [I-10]. Texto reescrito para caber no tempo medido; voz do caso; aceleração até 5%; tempos das palavras para a legenda.
8. **Quadros de teste** [I-09]. Resolução reduzida nos momentos de maior risco; grade referência × nosso nos mesmos instantes [I-03].
9. **Render** na resolução final, com som.
10. **Revisão** [I-03, I-07, I-12]. Está quebrado? Está no nível? Close de todo ponto de contato; recorte em tamanho cheio da área da ação; o movimento faz sentido?
11. **Entrega** com o comparativo lado a lado [I-01].
12. **Ritual** [I-08]. Feedback → autoanálise → insight → commit (RITUAL.md).
13. **Organização** [I-14]. Trabalho dividido por papéis (ORGANIZACAO.md e `papeis/`); ninguém revisa o próprio trabalho.

## Checklist antes de enviar

- [ ] Duração igual à do take da referência.
- [ ] Grade referência × nosso conferida nos mesmos instantes.
- [ ] Nada entre a câmera e a ação principal tampando a ação.
- [ ] Todo ponto de contato conferido em close.
- [ ] Toda ação tocando um objeto real, e o mundo mudando depois dela.
- [ ] Todos os objetos de um sistema na mesma regra.
- [ ] Som presente (volume médio por volta de -18 dB).
- [ ] Comparativo lado a lado gerado.
- [ ] `python nucleo/checar_generico.py` passou (nada do caso vazou para o método).
- [ ] `node nucleo/checar.mjs` sem acusação no vídeo inteiro: assunto no quadro e grande, rótulos sem sobrepor, cabos sem arco, câmera sem tranco [I-23].

## Regras (em ordem de chegada)

- [I-01] Fixar o alvo de fidelidade em quatro eixos antes de começar: tempo, câmera, composição e estilo.
- [I-01] Toda entrega vem com um comparativo lado a lado com a referência, nos mesmos instantes.
- [I-02] Fatia vertical: um take no nível da referência, aprovado, antes de escalar para o vídeo inteiro.
- [I-03] Revisar em duas perguntas: está quebrado? está no nível da referência? A segunda exige a grade referência × nosso nos mesmos instantes.
- [I-04] Antes de modelar, inventariar tudo o que aparece no take: forma, proporção, cor, peças e detalhes de cada item. Nada entra na cena sem estar no inventário.
- [I-05] Galeria de elementos isolados (fundo neutro, sombra no chão, enquadramento por tipo, rótulo) aprovada antes de montar o take.
- [I-06] Melhorar uma peça começa pelo recorte dela na referência e por uma lista de diferenças concretas; a entrega é o par referência × nosso.
- [I-07] Objeto segurado é filho da mão, com pegada construída (palma em concha, dedos atrás, polegar na frente).
- [I-07] Antes de enviar, close de todo ponto de contato: nada flutuando, nada atravessando.
- [I-08] Depois de cada feedback, autoanálise registrada (RITUAL.md) antes da próxima tarefa.
- [I-09] Antes do render completo, quadros de teste em resolução reduzida nos momentos de maior risco, olhando principalmente o que fica entre a câmera e a ação principal.
- [I-10] Medir a referência antes de construir: cortes (detecção de cena), duração de cada take, caminho da câmera e ações por momento (grade a 10 quadros por segundo).
- [I-10] O tempo do take vem da referência; o texto é reescrito para caber; aceleração da narração no máximo 5%.
- [I-11] Cada batida da atuação tem um verbo de ação visível; pose sozinha não é ação.
- [I-12] Cada sistema (tudo o que se move junto por uma regra) tem uma regra de mundo única; o objeto chega ao destino por causa do sistema, não por animação própria.
- [I-12] Nunca esconder elementos da cena para facilitar o enquadramento.
- [I-12] Toda ação escolhe um objeto real e muda o mundo; perguntar sempre: em que a mão está tocando e o que muda depois?
- [I-12] Revisão da atuação com recorte em tamanho cheio da área da ação, não com pranchas pequenas.
- [I-13] Parâmetros de take aprovado viram padrão do caso e só mudam com motivo registrado.
- [I-14] Trabalho dividido por papéis especializados; a especialização mora no arquivo do papel; ninguém revisa o próprio trabalho.
- [I-15] O método não pode se atrelar a uma referência: núcleo e caso separados, teste da troca, nenhum termo do caso no núcleo, parametrizar pelo teto, promoção para o núcleo só com uma segunda história.
- [I-16] Folha de personagem tem só personagem, poses e expressões; ação é da Atuação. Toda entrega para aprovação passa pelo Revisor; defeito conhecido volta ao papel dono.
- [I-17] O briefing de subagente é o modelo fixo; o que fazer está no arquivo do papel e nas entradas, versionado.
- [I-18] Sem parada para aprovação entre fases; o Revisor é o portão e o Felipe dá o feedback no vídeo montado.
- [I-19] Render e conferência no PC do Felipe; vídeo montado assim que os takes abrem sem erro, com a lista de defeitos conhecidos.
- [I-20] Tudo o que desenha roda no PC (placa de vídeo); na nuvem só edição e análise.
- [I-21] Vídeo completo entregue montado assim que todos os takes abrem sem erro, com a lista de defeitos conhecidos; mudanças de ambiente na fase B passam por aviso aos papéis que o usam.
