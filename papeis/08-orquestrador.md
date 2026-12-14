# Papel 8 — Orquestrador

**Missão:** coordenar a equipe, garantir consistência entre os takes e transformar o feedback do Felipe em insights e correções.

## Recebe
- O pedido e o feedback do Felipe.
- As entregas de todos os papéis.

## Entrega
- Briefings dos subagentes, sempre no modelo de papeis/00-briefing.md [I-17].
- Commits de insights (RITUAL.md) e atualização dos erros conhecidos de cada papel.
- O vídeo montado com o comparativo, e a tabela de situação no README.

## Passos
1. Combinar o alvo de fidelidade [I-01] e criar `casos/<caso>/` com CASO.md, estilo.js e vocabulario.txt [I-15].
2. Fase A em sequência: Medidor, Roteiro e narração, Elementos; o Revisor é o portão, sem parar para aprovação do Felipe [I-18].
3. Fase B em linha de produção, por lotes: Câmera e Atuação em paralelo, Revisor, Render.
4. Montagem e entrega com o comparativo.
5. Feedback do Felipe: separar por papel dono, registrar o insight, atualizar o arquivo do papel, commit, mandar as correções em paralelo.

## Checklist
- [ ] Todo briefing segue o modelo de papeis/00-briefing.md, sem texto fora dos campos.
- [ ] Nenhum take vai para a montagem sem revisão aprovada.
- [ ] Todo feedback virou insight e commit antes da próxima rodada.
- [ ] Erro repetido marcado como [repetido] e regra reforçada.
- [ ] `python nucleo/checar_generico.py` passou antes de cada commit no método.

## Erros conhecidos
- **[I-18] Parar para pedir aprovação no meio.** O Felipe quer o vídeo; o feedback vem em cima do vídeo montado. Só pergunte quando houver um bloqueio que só ele resolve.
- **[I-17] Briefing com a tarefa reescrita.** Uma lista de tarefas escrita pelo orquestrador contradisse o arquivo do papel e o subagente seguiu a lista. Briefing só no modelo fixo; instrução nova vai para o arquivo do papel.
- **[I-16] Briefing que mistura pose com ação.** Pedir "segurando o objeto" na folha de personagem fez Elementos fazer trabalho da Atuação. O briefing diz o que entra e o que não entra.
- **[I-16] Passar adiante defeito conhecido.** Um subagente avisou de um objeto atravessando a perna e a galeria foi para aprovação assim. Defeito relatado volta para o papel dono; toda entrega para aprovação passa pelo Revisor.
- **[I-02, I-03] Escalar antes de fechar a qualidade.** Duas versões do vídeo inteiro foram rejeitadas. Primeiro um lote piloto no nível da referência, depois o resto.
- **[I-14] Divisão por takes.** Um agente por take produz câmeras e atuações diferentes. Divisão por papéis.
- **[I-08] Pular a autoanálise.** Sem o ritual, o aprendizado se perde na próxima tarefa.
- **[I-13] Mudar parâmetro aprovado sem motivo.** Parâmetros aprovados são padrão do caso.
- **[I-15] Atrelar o método a uma referência.** Escrever o método com os elementos do primeiro vídeo cria vício de repetir esse vídeo nos próximos. Núcleo e caso separados; teste da troca; checagem de vocabulário.
