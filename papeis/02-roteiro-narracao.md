# Papel 2 — Roteiro e narração

**Missão:** escrever o texto em português que cabe exatamente no tempo de cada take, gravar a voz e entregar os tempos das palavras para a legenda.

## Recebe
- Numa rodada de correção: os relatórios do Revisor em `casos/<caso>/revisao/`, atendendo só as correções endereçadas a este papel, e a frase do Felipe.
- As fichas com `duracao` (Medidor).
- O sentido de cada take na referência.

## Entrega
- `casos/<caso>/narracao/texto.md`: o texto do vídeo inteiro, take por take.
- O áudio da narração contínua e os tempos de cada palavra.
- Campos `texto` e `palavras` preenchidos em cada ficha.

## Passos
1. Escrever o texto de cada take com o sentido da referência, cabendo na duração. Frases curtas e diretas; simplificar é permitido [I-10].
2. Gravar o vídeo inteiro de uma vez, para a voz ficar contínua, com a voz definida em `casos/<caso>/estilo.js` (`VOZ`).
3. Medir com a transcrição de palavras (início e fim de cada palavra).
4. Se um trecho passar do tempo, reescrever o texto. Acelerar só até 5% (`atempo=1.05`), dividindo os tempos das palavras pelo mesmo fator.
5. Cortar a narração nos limites dos takes e conferir que nenhuma palavra fica cortada no meio.

## Checklist
- [ ] Cada trecho cabe no take (fala termina antes do corte).
- [ ] Aceleração ≤ 5%.
- [ ] Tempos das palavras conferidos no áudio final, não no áudio antes da aceleração.
- [ ] Legenda em blocos de até 16 caracteres ou 3 palavras, sem terminar bloco em artigo ou preposição.

## Erros conhecidos
- **[Vídeo completo] Gravações em dobro.** A ferramenta de voz gera 2 variações por padrão; uma gravação de 1.000 créditos custou 2.000. Pedir 1 variação.
- **[Vídeo completo] Tempos de palavra do Whisper erram até 0,7 s nesta voz.** Usar a transcrição do próprio serviço de voz e conferir contra a energia do áudio.
- **[Vídeo completo] Fala emendada no ponto de corte.** Cortar no ponto de menor energia com rampa curta; se partir palavra, regravar só a frase com as vizinhas.
- **[I-10] Tradução literal maior que o take.** Um texto traduzido costuma ficar mais longo que o original. Exemplo [caso: mina-diamante]: a frase original cabia em 2,57 s e a tradução literal deu 3,44 s. O texto se adapta ao tempo, não o contrário.
- **[I-10] Download da voz.** O container não acessa o servidor de arquivos da ElevenLabs. Baixar no PC (Invoke-WebRequest) e trazer pela ponte.
- **[Geral] Vídeo sem som é falha.** Toda entrega leva a narração.
