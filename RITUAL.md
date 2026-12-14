# Ritual de cada tarefa

Toda tarefa que termina com feedback do Felipe (aprovação ou pedido de correção) passa por estes passos antes da próxima tarefa.

1. **Registrar o feedback nas palavras dele**, sem resumir.
2. **Registrar o que foi entregue**, com os números que importam (duração, quadros, o que mudou).
3. **Autoanálise**, respondendo três perguntas:
   - O que exatamente estava errado (ou certo, se foi aprovado)?
   - Qual foi a causa de verdade, e não o sintoma?
   - Por que eu não vi antes de entregar, e que verificação teria pego?
4. **Regra nova**: uma frase que muda a técnica, mais a forma de verificar essa regra sozinho da próxima vez.
5. **Decidir onde a regra mora** [I-15]: se ela continua verdadeira num vídeo sobre outro assunto, vai para o método (TECNICA.md, o arquivo do papel dono, ARMADILHAS.md); se não, vai para o caso (`casos/<caso>/CASO.md`). Rodar `python nucleo/checar_generico.py`.
6. **Commit** com a mensagem `insight I-NN: <regra em poucas palavras>`.

## Erro repetido

Se um erro aparece de novo, a regra anterior estava fraca. O insight novo aponta qual regra falhou, marca **[repetido]** e reforça a verificação, em vez de criar uma regra paralela.

## Aprovação também ensina

Quando o Felipe aprova, o insight registra o que funcionou e os parâmetros aprovados, para servirem de padrão nos próximos takes.
