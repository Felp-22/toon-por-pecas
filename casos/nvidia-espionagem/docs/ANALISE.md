# Análise da referência

Reel de @prasoonnnnnnnn ("Bro was just chasing the bag"), 80,17 s, 1920x1080 (deitado, 16:9), 24 quadros/s, som 48 kHz estéreo.
Na publicação: 69.523 curtidas e 296 comentários. A legenda avisa que é uma vitrine de edição e que a IA foi usada só na voz.

Como estudei: assisti ao vídeo inteiro, montei folhas de contato com 2 quadros por segundo (8 folhas), detectei os 40 cortes de cena, transcrevi a fala palavra por palavra (Whisper large-v3), separei a voz do resto (Demucs), medi o tom e o volume da voz e classifiquei os sons do resto (modelo AST AudioSet) com espectrogramas. Todo esse material ficou FORA do repositório, na minha pasta de estudo. O render nunca lê a pasta `referencia`.

## 1. Formato

- Notícia contada como "investigação" em 80 s: uma narração contínua e rápida (cerca de 3 palavras por segundo) sobre um fundo de motion design no estilo After Effects.
- Nenhuma cena fica parada: são 32 planos, com corte médio a cada 2,5 s e, nos trechos de virada, a cada 0,5 a 1 s.
- Não tem apresentador. O "personagem" é a própria edição: fotos recortadas, manchetes, mapas, gráficos e palavras que surgem no ritmo da fala.

## 2. Roteiro

| Parte | Tempo | O que faz |
|---|---|---|
| Gancho | 0 a 8,3 s | Nega a leitura óbvia ("você deve achar que foi um golpe de sedução comum") e promete algo maior ("ele jogava um jogo maior"). |
| Respiro de marca | 8,3 a 11 s | Silêncio de fala com o logo da Nvidia e um impacto grave. Fixa o assunto. |
| Versão popular | 11 a 16,6 s | Resume o que todo mundo já ouviu (caso amoroso, espionagem) e desqualifica: "manchete fácil, vilã perfeita". |
| Virada 1 | 16,9 a 22,4 s | "Siga o dinheiro": troca o drama romântico por "cadeia de suprimentos oculta". |
| Prova | 23 a 36 s | Regra de exportação, empresinha de Singapura com 6 milhões que compra bilhões em chips, comandada pela Alice. |
| Consequência | 36,5 a 44,5 s | "Terremoto": Jensen sai, ação despenca, mercado de IA em pânico. |
| Virada 2 | 44,6 a 56 s | Entra o "homem laranja" (Trump) com JD Vance; autoridades dizem que ele não é ameaça. |
| Desfecho | 56,8 a 68 s | 11 dias depois ele volta e a ação sobe quase 30%, mesmo com interrogatório e audiência no Senado. |
| Fecho | 68 a 78,6 s | Lista de 4 frases curtas ("quebrou as regras, derrubou o mercado, saiu pela porta e ainda recebeu as chaves") e a moral cínica: "o governo não te prende, te resgata". |

Por que prende: cada bloco termina numa frase que abre o próximo ("mas é muito mais profundo", "só que, quando você segue o dinheiro", "até que..."). Não existe momento em que a história "acabou". O fecho é uma frase de efeito que dá vontade de comentar.

## 3. Visual

- **Tipografia**: grotesca condensada e apertada (títulos), máquina de escrever monoespaçada (dados e fecho), gótica vermelha ("Jensen Huang"), serifa itálica para palavras de destaque ("honeypot", "money"). Palavras entram uma a uma, no instante em que são faladas.
- **Caixas**: etiquetas brancas com texto preto, espalhadas sobre a foto; tarjas pretas de censura.
- **Cores**: preto de base, verde Nvidia (#76B900) como destaque, vermelho para perigo/China, creme (#EFEDE8) nas manchetes, laranja (Trump), azul-petróleo num fundo.
- **Fotos recortadas**: pessoas sem fundo, com contorno branco grosso, em preto e branco, meio-tom ou duotone; rosto com mira vermelha de rastreamento.
- **Recursos de documento**: manchetes de jornal recriadas, mapa escuro com a China em vermelho e ponto em Singapura, diagrama em papel quadriculado com setas, gráfico de ação caindo, card de logo, placa de vídeo girando em 3D.
- **Movimento**: câmera sempre andando (zoom lento, deslize lateral), tremor no "terremoto", glitch/pixelização nas trocas, flash branco, inversão de cores.
- **Ritmo de cortes**: segue a fala. Corte na primeira sílaba de cada ideia nova; nas listas (frases 27 a 30) um corte por frase.

## 4. Texto na tela

Quase tudo o que é dito aparece escrito, mas não como legenda corrida: só as palavras-chave, grandes, compostas como cartaz ("honeypot", "EARTHQUAKE", "NO", "11 days after quitting", "CLOSED DOOR QUESTIONING"). No fecho, as 4 frases são datilografadas inteiras.

## 5. Voz

- Narrador masculino de IA, tom médio (mediana 153 Hz, faixa 120 a 226 Hz), energia alta, ritmo de "explicador" do YouTube, levemente sarcástico.
- Volume da voz: -17,4 dB; resto: -26,7 dB. A voz fica em média 11,4 dB acima do fundo.

## 6. Som

- **Trilha**: batida tipo trap (chimbal em colcheias, cerca de 123 bpm) de 0 a 56,5 s; na virada final muda para uma trilha harmônica (acordeão, cordas, violino, cerca de 108 bpm), com tom irônico; some em 79,5 s.
- **Efeitos**: glitches nos cortes, estática, impacto grave com zumbido no logo, whooshes, papel, dinheiro, bipe de radar, terremoto com vidro quebrando, dings nos rostos, ping agudo no "NO", cliques de câmera e máquina de escrever no fecho. Lista completa com tempos em `sons/eventos.json`.

## 7. Duração

80 s. Fala de 0 a 78,6 s, final de 1,5 s com cartão.

## 8. Por que viraliza

1. **Contraintuição logo na primeira frase**: diz que o espectador está errado sobre uma história que ele já conhece.
2. **Densidade**: cada segundo tem uma imagem nova ligada à palavra dita; não dá tempo de pensar em sair.
3. **Vilão e ironia**: termina com uma moral cínica sobre poder e dinheiro, que gera comentário e compartilhamento.
4. **Assunto quente**: Nvidia, IA, China, Trump e espionagem na mesma história.
5. **Acabamento de "edição"**: o próprio estilo é parte do motivo de compartilhar (a legenda chama de "showcase").

## 9. O que muda no nosso vídeo (e por quê)

- **Formato vertical 1080x1920**, como pede a instrução. A referência é deitada; toda composição foi repensada em pilha vertical (foto em cima, texto embaixo, ou foto ocupando a tela com texto sobreposto).
- Fala em português do Brasil, frase por frase, nos mesmos tempos.
- Nenhum pixel e nenhum som da referência: fotos de fontes públicas (ver `docs/FONTES.md`), manchetes recriadas em português, mapa desenhado a partir de dados abertos, efeitos gerados na ElevenLabs e trilha composta para o caso.
