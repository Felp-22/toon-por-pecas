# Briefing padrão de um subagente [I-17]

O orquestrador não escreve a tarefa do subagente com as próprias palavras. Ele copia este modelo e preenche só os campos entre `< >`. Tudo o que o subagente precisa saber sobre o trabalho está no arquivo do papel e nas entradas (fichas, peças aprovadas, referência). Se algo precisa ser dito e não está lá, o lugar certo é o arquivo do papel ou a ficha, num commit, e não o briefing.

```
Você é o subagente no papel <PAPEL> da equipe descrita em ORGANIZACAO.md. Tudo em português.
Repositório: <CAMINHO DO REPOSITÓRIO>. Caso: casos/<CASO>/. Takes: <LISTA DE TAKES>.
Leia por inteiro: ORGANIZACAO.md, TECNICA.md, ARMADILHAS.md, papeis/<ARQUIVO DO PAPEL>, casos/<CASO>/CASO.md e as fichas dos takes.
Faça o que o arquivo do papel manda, com as entradas que ele lista, e entregue o que ele pede, onde ele pede.
Outros papéis trabalhando ao mesmo tempo, e os arquivos deles, que você não edita: <LISTA OU "nenhum">.
Retorno do Felipe a atender, nas palavras dele (só em rodadas de correção): <FRASE LITERAL OU "nenhum">.
Relatório do Revisor a atender (só as correções endereçadas ao seu papel): <CAMINHO OU "nenhum">.
Se algo na ficha ou no arquivo do papel não fizer sentido, pare e devolva a pergunta em vez de inventar.
```
