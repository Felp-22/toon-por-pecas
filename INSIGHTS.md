# Registro de insights

Formato de cada entrada: feedback do Felipe nas palavras dele, o que foi entregue, autoanálise (erro, causa raiz, por que não vi antes), regra nova e verificação.

## I-01 — O alvo de fidelidade não estava combinado

**Pedido do Felipe:** "estude esse video e faça uma versão dele usando o mesmo estilo de animação, mude angulos e movimentação de camera pra garantir a originalidade. é pra recriar com three.js. o objetivo é ao final do estudo vc revelar uma tecnica para criação de videos como esse mas originais"

**Depois:** "você sabe o que significa 1:1?" e "esqueça originalidade, faça o uma versão exatamente igual modelada do zero com three.js, ao final me mostre um video comparativo com os 2 videos lado a lado."

**O que foi entregue:** a primeira versão (v1), com ângulos e câmera próprios, como o primeiro pedido dizia.

**Autoanálise**
- Erro: o alvo mudou de "versão original" para "1:1" e eu só descobri depois de entregar. Eu também recusei copiar quadro a quadro a obra de outro criador; o acordo que ficou foi recriar do zero a mesma história, com elementos modelados por nós, medindo tempo e movimento da referência, e sem ficar abaixo dela em qualidade.
- Causa raiz: eu não perguntei, no começo, quão perto da referência o resultado devia ficar, e em quê.
- Por que não vi antes: tratei "versão" como algo óbvio.

**Regra nova:** antes de começar, fixar o alvo de fidelidade em quatro eixos (tempo, câmera, composição, estilo) e entregar sempre um comparativo lado a lado com a referência.

**Verificação:** o comparativo lado a lado é parte obrigatória de toda entrega.

## I-02 — v1 "puro lixo": vídeo inteiro de uma vez, sem padrão de qualidade por elemento

**Feedback do Felipe:** "que seja, só não faça uma versão inferior a dele." e "não quero que reaproveita a versão q vc fez pq é puro lixo". Problemas marcados por ele: personagens feios/duros, cenários pobres, câmera e cortes.

**O que foi entregue:** v1, o vídeo inteiro (109 s) em three.js com primitivas simples, legenda palavra por palavra e narração.

**Autoanálise**
- Erro: personagens montados com primitivas sem estudo de silhueta, cenários com poucos objetos, câmera inventada.
- Causa raiz: tentei cobrir os 109 s de uma vez. Nenhum elemento foi comparado com a referência antes de ser usado em dezenas de planos.
- Por que não vi antes: minha revisão procurava defeitos (algo quebrado), não comparava nível de acabamento.

**Regra nova:** fazer uma fatia vertical primeiro. Um take precisa chegar ao nível da referência, aprovado pelo Felipe, antes de construir o próximo.

**Verificação:** comparativo lado a lado do take isolado antes de começar outro.

## I-03 — v2 "muito inferior": o mesmo erro estrutural, com código melhor [repetido I-02]

**Feedback do Felipe:** "o video está muito inferior"

**O que foi entregue:** v2, 47 planos refeitos do zero: membros em tubo suave, IK de dois ossos, olhos com pálpebra, boca dinâmica, cenários mais cheios, 1080x1920 a 60 fps renderizado na GPU do PC, mais o comparativo lado a lado.

**Autoanálise**
- Erro: melhorei a ferramenta, mas continuei espalhando qualidade média por 47 planos.
- Causa raiz: a regra da I-02 não existia ainda como regra escrita, só como sensação; voltei a escalar antes de fechar um take. Minha revisão foi caçar câmera dentro de cerca, dentro de pilar ou atravessando a esteira, por amostragem de 4 quadros por segundo.
- Por que não vi antes: em nenhum momento pus um quadro nosso ao lado do quadro da referência no mesmo instante.

**Regra nova:** a revisão tem duas perguntas separadas: (1) está quebrado? (2) está no nível da referência? A segunda só se responde com o quadro da referência ao lado, no mesmo instante.

**Verificação:** grade com a referência em cima e o nosso embaixo, nos mesmos tempos, antes de cada entrega.

## I-04 — O método do Felipe: elementos genéricos e invariantes

**Pedido do Felipe:** "vamos fazer o seguinte: vamos por elementos genericos e ivariantes. mapeie tudo, literalmente tudo q aparece no primeiro take e me fale."

**O que foi entregue:** inventário completo do take 1: céu chapado, morro arredondado, pilha cônica, chão liso, cava em degraus, caminhão basculante, picape, carrinho-gerador, prédio de escritório, guarita, galpão aberto, caixa-d'água, torre de iluminação, placa em dois postes, placa de aviso, pórtico de aço, cerca de três fios, cerca de tela, esteira, pedra low-poly, caixote, diamante, brilho em estrela, personagem base, close do rosto e legenda.

**Autoanálise**
- O que mudou: até aqui eu pensava em planos; o Felipe passou a pensar em peças. Uma peça invariante é construída uma vez e reaparece em vários takes.
- Por que funciona: com a cena dividida em peças, o defeito ganha nome ("o caminhão está alto demais", "o diamante fora da mão") e a correção atinge só aquela peça.
- Por que eu não fiz isso antes: comecei pelo resultado (o vídeo) em vez de começar pelas partes.

**Regra nova:** antes de modelar, fazer o inventário exaustivo do take: cada item com forma, proporção, cor, peças e detalhes visíveis na referência.

**Verificação:** nada entra na cena sem estar no inventário.

## I-05 — Elementos separados numa galeria

**Pedido do Felipe:** "faça todos separadamente e me mostre."

**O que foi entregue:** galeria em grade (4 colunas de 420x420 com rótulo), fundo neutro, sombra no chão, cada peça sozinha.

**Autoanálise**
- O que funcionou: cada peça isolada é julgada sem o resto da cena mascarando o defeito.
- Problemas que eu achei: o chão das bancadas da cava tinha frestas (anel interno calculado errado) e o caixote e a guarita ficavam perto demais da câmera.
- Causa: enquadramento único para tudo.

**Regra nova:** galeria de elementos com fundo neutro, sombra e enquadramento por tipo (personagem, cava, objeto pequeno, céu, brilho), antes de qualquer montagem.

**Verificação:** a galeria é aprovada antes de o take ser montado.

## I-06 — "melhore": melhoria guiada pelo recorte da referência

**Pedido do Felipe:** "melhore"

**O que foi entregue:** versão 2 de todas as peças. Caminhão refeito (caçamba retangular com nervuras, pala sobre a cabine, carga com pedras, rodas grandes com cubo amarelo), personagem com tronco largo, colete cobrindo quase tudo, braços grossos, luvas com polegar, cabeça maior com barba por fazer; cava com rachaduras grossas e espaçadas; cercas, esteira, prédios e brilho melhorados.

**Autoanálise**
- O que funcionou: recortei a referência de cada peça principal (caminhão, personagem, cava, escritório) e listei diferenças concretas antes de editar.
- O que faltou: eu tinha planejado entregar cada peça lado a lado com o recorte da referência e não entreguei; comparar só com a minha memória deixa erros de proporção passarem.
- Defeitos que eu achei no teste: a pilha cônica ficou preta (pontos do lathe em ordem invertida, normais para dentro) e o brilho aparecia de lado (plano sem virar para a câmera).

**Regra nova:** melhorar uma peça = recortar a peça na referência, listar diferenças concretas (proporção, peças, cor, espessura de traço) e entregar o par referência × nosso.

**Verificação:** a galeria de melhoria vem com a coluna da referência.

## I-07 — "o diamante não está bem encaixado na mão"

**Feedback do Felipe:** "o diamante não está bem encaixado na mão."

**O que foi entregue antes:** o diamante posicionado em coordenadas soltas perto da luva; ele flutuava inclinado e atravessava a luva.

**Autoanálise**
- Erro: objeto posto "perto da mão", não preso a ela.
- Causa raiz: qualquer mudança no braço desencaixava tudo, porque o diamante não era filho da mão.
- Por que não vi antes: eu olhei a galeria antes de enviar e vi o diamante fora da luva, mas não marquei como erro. Eu revisava cada peça como objeto isolado, não os pontos onde uma coisa encosta na outra.

**Regra nova:** objeto segurado é construído junto com a mão: palma em concha por baixo, dedos por trás, polegar pela frente, e o objeto dentro desse grupo. Assim ele acompanha o braço em qualquer pose.

**Verificação:** antes de enviar, recortar em close todo ponto de contato (mão com objeto, pé com chão, carga com caçamba, personagem com esteira). Só passa se não houver espaço vazio nem uma coisa atravessando a outra.

## I-08 — "o que vc aprendeu com as 3 ultimas tarefas?"

**Pedido do Felipe:** "o que vc aprendeu com as 3 ultimas tarefas?"

**O que foi entregue:** três aprendizados (montar por peças, revisar pontos de contato, construir objeto junto com a mão) e uma pendência admitida (não tinha feito o comparativo peça a peça com a referência).

**Autoanálise**
- O que funcionou: parar para responder a pergunta expôs um erro de processo (eu vi o diamante fora da mão e não marquei) que não teria aparecido corrigindo só o defeito.
- Causa: sem uma pausa formal, o aprendizado fica implícito e se perde na próxima tarefa.

**Regra nova:** depois de cada feedback, autoanálise com as três perguntas do RITUAL.md, registrada antes de começar a próxima tarefa.

**Verificação:** nenhuma tarefa nova começa sem a entrada correspondente em INSIGHTS.md.

## I-09 — "faça o primeiro take": quadros de teste pegaram quatro problemas

**Pedido do Felipe:** "faça o primeiro take."

**O que foi entregue:** take 1 com 3,66 s, um plano contínuo do alto da cava até o close do ladrão, com narração e legenda.

**Autoanálise**
- O que funcionou: renderizei 7 quadros de teste em 540x960 nos momentos críticos antes do render completo, e eles pegaram quatro problemas: o guarda-corpo da esteira e uma cerca de fios tampando o personagem no close; os morros cobrindo o céu inteiro na abertura; os caminhões fora do quadro.
- Custo: cada rodada de teste levou menos de um minuto; um render completo leva minutos.

**Regra nova:** antes do render completo, quadros de teste em resolução reduzida nos momentos de maior risco (início, cruzamentos de objetos, pega, close final), conferindo o que está na frente da câmera.

**Verificação:** a série de testes vira uma tira horizontal e é olhada inteira antes do render.

## I-10 — O take de 2 s virou 4 s

**Feedback do Felipe:** "o clipe de referencia tem 2 takes, o primeiro tem 1 take. o take de 2 segundos na referencia virou 4 segundos no original, o movimento de camera da referencia está diferente do nosso e eu entendo q a tradução foi o que causou tudo isso, mas para o nosso experimento vamos manter o tempo da referencia correto, pra isso podemos simplificar o texto para encaixar."

**O que foi entregue antes:** take 1 com 3,66 s (duração da frase traduzida) e câmera própria.

**Autoanálise**
- Erro: duração e câmera diferentes da referência.
- Causa raiz: tirei o tempo da narração em português, não da referência. E inventei o caminho da câmera, contrariando o alvo combinado na I-01 (tempo e câmera iguais aos da referência).
- Por que não vi antes: não medi a referência; uma detecção de corte resolve isso em segundos.

**O que foi feito:** detecção de corte (corte em 2,567 s); grade da referência a 10 quadros por segundo para ler o caminho da câmera e as ações; texto novo "Sua mina achou um diamante enorme." gravado com a mesma voz (2,64 s de fala) e acelerado 4% para caber; teclas de câmera refeitas a partir da grade; grade referência × nosso nos mesmos instantes.

**Regra nova:** o tempo de cada take vem da referência medida. O texto é reescrito para caber nesse tempo; aceleração da fala só até 5%.

**Verificação:** `select='gt(scene,0.25)'` para achar os cortes; grade referência × nosso em 8 instantes iguais antes do render.

## I-11 — "olhando pra baixo ao invés de estar trabalhando"

**Feedback do Felipe:** "no começo ele está olhando pra baixo ao invés de estar trabalhando."

**O que foi entregue antes:** o ladrão com a cabeça baixa e o diamante já na mão até a hora de erguer.

**Autoanálise**
- Erro: animei uma pose (cabeça baixa), não uma ação.
- Causa raiz: não defini o que ele fazia em cada momento; "procurando" virou só "olhando para baixo".
- Defeito extra que apareceu ao corrigir: as mãos afundaram dentro da esteira porque o corpo inteiro inclinava para a frente a partir dos pés, levando as mãos (em coordenadas locais) para baixo.

**Regra nova:** cada batida da atuação tem um verbo de ação visível (separar, pegar, erguer). Pose sozinha não conta como ação.

**Verificação:** a decupagem do take lista, para cada intervalo, o verbo e o objeto da ação.

## I-12 — A esteira com velocidades diferentes e as mãos no nada

**Feedback do Felipe:** "eu não sei como funcionam as camadas da esteira, parece que cada elemento tem uma velocidade propria, a sugeira vem em uma velocidade diferente do diamante, o diamante parece estar se movendo sozinho em direção ao trabalhador. as mãos do trabalhador estão dentro da esteira, e ele não está separando nada, está passando a mão no nada pois falta material na parte em que ele está diretamente a frente."

**O que foi entregue antes:** pedras a 0,55 m/s; diamante animado à parte, a quase 3 m/s, em direção ao ladrão; pedras escondidas na frente dele para limpar o close; mãos balançando sem tocar em nada.

**Autoanálise**
- Erro: cada objeto tinha a própria animação; a esteira não era um sistema.
- Causa raiz: animei para o resultado (o diamante chegar na mão), não para o mundo (a esteira leva tudo). E escondi material para facilitar o enquadramento, o que abriu um buraco na lógica da cena.
- Por que não vi antes: minhas pranchas de revisão tinham 180 px de largura; não dava para ver as mãos. E eu procurava erro visual, não se o movimento fazia sentido.

**O que foi feito:** velocidade única VB = 1 m/s para pedras, cascalho e diamante; o diamante está entre as pedras desde o começo e chega à mão porque a esteira o leva; 70 pedras grandes e 190 de cascalho em toda a esteira; a mão direita escolhe a pedra grande mais perto dela no instante da pega (0,3 s e 0,95 s), tira da esteira e joga num caixote; a mão esquerda espalha o cascalho; pega do diamante em 1,7 s.

**Regra nova:** cada sistema tem uma regra de mundo única, e os objetos chegam aos lugares por causa do sistema, não por animação própria. Nunca esconder material para facilitar o enquadramento. Toda ação escolhe um objeto real e muda o mundo (a pedra pega some da esteira).

**Verificação:** revisão com recorte em tamanho cheio da área da ação; para cada movimento, responder "em que a mão está tocando e o que muda no mundo depois disso?".

## I-13 — Take 1 aprovado

**Feedback do Felipe:** "gostei, está aprovado."

**O que foi entregue:** take 1 com 2,567 s, 1080x1920 a 60 fps, narração "Sua mina achou um diamante enorme." e comparativo lado a lado.

**O que funcionou**
- O processo: inventário → galeria → melhoria com referência → take medido na referência → quadros de teste → correções com causa raiz → aprovação.
- Um take por vez, com o comparativo.

**Parâmetros aprovados (padrão para os próximos takes)**
- Câmera do take 1 (tempo, posição, alvo): 0 s (-4,5; 7,5; 18) → (1; -1,2; -8); 0,95 s (-1,4; 4,6; 4) → (0,8; 1; -11); 1,7 s (0,5; 2,7; -4,6) → (0,75; 1,35; -10,2); 2,567 s (0,85; 2,05; -7,35) → (0,75; 1,62; -10,15). Campo de visão de 48 para 36. Curva Catmull-Rom centrípeta.
- Esteira: VB = 1 m/s, topo em y = 1,08.
- Legenda: Poppins 800, 8,2% da largura, branca com sombra suave, a 71,5% da altura, blocos de até 16 caracteres ou 3 palavras.
- Voz: "Felipe Leão - Deep, Energetic, Powerful", modelo eleven_v4.

**Autoanálise**
- Por que deu certo: cada correção atacou a causa (tempo medido, regra de mundo, ação com objeto), não o sintoma.

**Regra nova:** parâmetros aprovados viram padrão e só mudam com motivo registrado.

## I-14 — Organização por papéis, não por takes

**Proposta do Felipe:** "vc vai ser o orquestrador dos subagentes, vc pode esperar que eles não cometam erros se vc alertar eles de quais erros cometer. dito isso, não acha interessante documentar também a organização de trabalho tipo roles? eu sugeri cada subagente fazer um take, mas e se fizermos diferente? cada subagente pode ficar responsal por uma parte repetitiva do video e fazer só essa parte e te devolver o resultado. enquanto vc coorderna tudo."

**O que eu tinha proposto antes:** um subagente por take, em paralelo, com uma fase comum antes (medição, narração e elementos novos).

**Autoanálise**
- O que estava fraco na minha proposta: com um subagente por take, cada take teria a própria câmera, o próprio jeito de animar e a própria revisão. A consistência entre takes ficaria por sorte.
- Por que a divisão por papéis é melhor: quem faz só a câmera de todos os takes repete o mesmo padrão, e um erro corrigido num take deixa de acontecer nos outros. A correção do Felipe tem um destino claro: o papel que é dono daquela parte.
- Ressalva 1: subagente nasce do zero a cada chamada. A especialização não fica no agente, fica no arquivo do papel (entradas, saídas, checklist, erros conhecidos). Documentar os papéis é o que faz a especialização existir.
- Ressalva 2: alertar sobre erros conhecidos evita os erros conhecidos, não os novos. Por isso existe um revisor que não fez o trabalho que revisa, e todo erro novo vira insight no arquivo do papel dono.

**Regra nova:** o trabalho é dividido por papéis especializados, cada um com seu arquivo em `papeis/`. O orquestrador manda a cada subagente o arquivo do papel, a ficha do take e os erros conhecidos. Ninguém revisa o próprio trabalho.

**Verificação:** todo briefing de subagente cita o arquivo do papel; todo take passa pelo revisor antes de ir para a montagem.

## I-15 — O método não pode se atrelar ao vídeo de referência

**Feedback do Felipe:** "sobre o tipo de video aqui há algo importante: esse é só o tipo de video que estamos usando de referencia e podeeria ser qualquer outro, é por isso que pedi invariantes pra começar, pois não podemos nos atrelar a esse video, isso vai criar um vicio em repetir elementos desse video nos proximos. temos que tornar generico, não mediocre, parar que possa ser usado em qualquer historia."

**O que foi entregue antes:** um README que descrevia "o tipo de vídeo" como o tipo da referência (história em escada, visual low-poly, cortes a cada 2,5 a 3 s); uma técnica e arquivos de papéis cheios de exemplos da mina (ladrão, esteira, diamante, a voz do caso); parâmetros aprovados do take 1 escritos como padrão do método; uma pasta `codigo/` única misturando o que é geral com as peças da mina.

**Autoanálise**
- Erro: transformei o primeiro caso em definição do método.
- Causa raiz: entendi "elementos genéricos e invariantes" (I-04) como peças reaproveitáveis dentro deste vídeo, quando o pedido era invariante entre vídeos. Generalizei a partir de um único exemplo, que é exatamente como se cria um vício.
- Por que não vi antes: eu não tinha nenhum teste para separar o que é do método do que é do caso. Bastaria perguntar, frase por frase, se ela continuaria verdadeira num vídeo de outro assunto.
- Cuidado com o outro lado: "genérico, não medíocre". Tirar tudo o que é específico e ficar com o mínimo comum faria peças que servem mal para todos. O genérico tem que expor parâmetros que permitam chegar ao nível de cada referência.

**O que foi feito**
- O repositório foi dividido em `nucleo/` (o que vale para qualquer vídeo) e `casos/mina-diamante/` (tudo deste vídeo: peças, estilo, take, narração, parâmetros aprovados).
- Saíram do take 1 para o núcleo, sem mudar o resultado (os quadros renderizados ficaram idênticos pixel a pixel): o palco e o relógio controlado, o caminho de câmera, a legenda, os sistemas de mundo (`transportador`, `maisPerto`), os scripts de quadro e de render, e o estilo do toon como parâmetro (`aplicarEstilo`).
- A aparência do caso (paleta, tons do toon, contorno, fonte, legenda, voz) foi para `casos/mina-diamante/estilo.js`.
- A técnica, a organização e os papéis foram reescritos em termos gerais; os exemplos da mina ficaram marcados `[caso: mina-diamante]`.
- Criado `nucleo/checar_generico.py`, que procura no método os termos de `casos/*/vocabulario.txt`.

**Regra nova:** núcleo e caso separados. Teste da troca (a frase continua verdadeira num vídeo sobre outro assunto?). Nenhum termo do caso no método sem marca. Parâmetro aprovado é padrão do caso. Todo caso novo começa olhando a referência nova. Peça do núcleo é parametrizada pelo teto, não pela média, e só é promovida depois de funcionar numa segunda história.

**Verificação:** `python nucleo/checar_generico.py` antes de cada commit no método.

## I-16 — Folha de personagem não é lugar de ação; defeito conhecido não vai para aprovação

**Feedback do Felipe:** "a parte do pé no caixote está meio bugada. o diamante está atravessando a perna. o personagem segurando a meia não faz muito sentido estar na folha. a folha de personagens deveria ter apenas personagens, poses, expressões e não ações. nesse sentido parece até q teve trabalho duplicado ou desnecessario sendo feito."

**O que foi entregue:** a galeria de personagens da fase A com 16 pares referência × nosso, incluindo ações inteiras (diamante entrando na bota, guarda cheirando a meia, mão no ombro, mão segurando a meia). O pé no caixote tinha coxa curta, joelho entrando no colete, bota grande demais e luva atravessando a perna. O próprio subagente tinha avisado que o diamante cruzava a perna dentro do cano.

**Autoanálise**
- Erro 1 (de organização): o papel Elementos fez trabalho do papel Atuação. Montar a ação (quem pega o quê, quando, encostando onde) é Atuação; Elementos entrega o personagem, as poses-chave paradas, as expressões e a interface que permite a ação. Na galeria, a ação ainda gastou tempo duas vezes, porque a Atuação vai ter que refazer cada uma dentro do take.
- Causa raiz: o arquivo do papel Elementos não dizia o que fica de fora da folha, e o meu briefing pediu "cada pose pedida (andando, pé no caixote, ... segurando a meia ...)", misturando pose com ação. O erro começou no briefing do orquestrador.
- Erro 2 (de revisão): o subagente relatou o diamante atravessando a perna e eu mandei a galeria mesmo assim, em vez de devolver para correção. Também não passei a fase A pelo Revisor; olhei a galeria só como um todo, sem o close de cada contato que a regra I-07 exige.
- Por que não vi antes: tratei a fase A como "aprovação de aparência" e deixei a revisão de contatos para a fase B.

**Regra nova**
- A folha de personagem tem só: o personagem de frente, de três quartos e de costas; as poses-chave paradas que os takes pedem; as expressões. Nenhuma ação, nenhum objeto sendo usado. Elementos garante que a geometria permite a ação (por exemplo, cabe um objeto entre a perna e o cano da bota), mas quem monta e confere a ação é a Atuação.
- Toda entrega para o Felipe, da fase A também, passa antes pelo Revisor, com close de cada contato.
- Defeito conhecido, relatado por um subagente, volta para o papel dono antes de ir para aprovação.

**Verificação:** o briefing do orquestrador cita a lista do que entra e do que não entra na folha; nenhuma galeria vai para aprovação sem o relatório do Revisor.

## I-17 — O briefing do orquestrador não pode reescrever o papel

**Pergunta do Felipe:** "porque você pediu pra ele fazer segurando a meia? vc deu um briefing? eu pensei que a tarefa do subagente seria ele proprio que se daria dado a role dele e o material de referencia e vc não teria que rodar uma analise previa pra dar contexto a ele. achei q o subagente seria ''independente''"

**O que aconteceu:** o briefing do subagente de personagens tinha uma lista escrita por mim do que fazer ("cada pose pedida (andando, pé no caixote, braços em T, descalço, segurando a meia, boca aberta, sorriso de canto)"), montada a partir das ações das fichas. O arquivo do papel dizia uma coisa e o briefing dizia outra; o subagente seguiu o briefing.

**Autoanálise**
- Erro: eu fiz uma análise prévia e passei a minha interpretação como instrução. Isso tira a independência do subagente e põe os meus erros dentro do trabalho dele (aqui, misturar pose com ação).
- Causa raiz: ORGANIZACAO.md mandava o orquestrador enviar "o formato exato da entrega", o que abriu espaço para eu redigir a tarefa inteira. Não havia um modelo fixo de briefing.
- O que o subagente precisa de fato: qual papel, qual caso, quais takes, onde estão as entradas e quem mais está trabalhando ao mesmo tempo. O resto já está no arquivo do papel e nas fichas.
- Efeito colateral: se o conhecimento entra pelo briefing, ele não fica versionado no repositório e se perde na próxima chamada.

**Regra nova:** o briefing é o modelo fixo de `papeis/00-briefing.md`, preenchido só com papel, caso, takes, caminhos, papéis em paralelo e, numa correção, a frase literal do Felipe. Instrução nova sobre como fazer o trabalho vai para o arquivo do papel ou para a ficha, num commit, nunca só no briefing.

**Verificação:** o briefing enviado é comparado com o modelo; qualquer texto fora dos campos é motivo para mover esse texto para o arquivo do papel.

## I-18 — Sem esperar aprovação no meio: o portão é o Revisor, o Felipe vê o vídeo

**Feedback do Felipe:** "aprovado, mas pq demorou tanto? nas proximas não espere minha aprovacão e parta direto para o video."

**O que aconteceu:** a fase A dos takes 2 a 5 levou cerca de duas horas até a aprovação: medição, roteiro e duas partes de Elementos em paralelo, depois uma devolução do Felipe e três rodadas de revisão.

**Autoanálise (por que demorou)**
- Uma rodada inteira de retrabalho veio de um erro meu de briefing (I-16, I-17): ações pedidas na folha de personagem.
- Mandei para aprovação uma galeria com defeito já relatado, o que gerou mais uma volta com o Felipe.
- Cada subagente começa do zero e lê toda a documentação antes de trabalhar (cerca de 5 a 15 minutos por chamada), e cada rodada de revisão é uma chamada nova.
- A bota exigiu três rodadas porque cada correção expunha o problema seguinte (perna fina, depois vão na boca, depois ponta em V). Um teste de capacidade com a vista certa desde o começo teria encurtado isso.
- Os renders de teste rodam no ambiente de nuvem, sem placa de vídeo (cerca de meio segundo por quadro em tamanho cheio, minutos por galeria).

**Regra nova:** o orquestrador não para para pedir aprovação entre as fases. O Revisor é o portão de cada entrega; o Felipe recebe o vídeo montado com o comparativo e dá o feedback em cima do vídeo. Testes de capacidade nascem com as vistas que os takes vão usar.

**Verificação:** nenhuma pergunta de aprovação ao Felipe antes do vídeo montado, salvo bloqueio que só ele resolve.

## I-19 — Piloto dos takes 1 a 5 aprovado

**Feedback do Felipe:** "Gera o vídeo logo, tá usando meu pc ou sua nuvem? Usa meu pc" e, depois do vídeo: "Gostei, tá aprovado."

**O que foi entregue:** piloto de 12,333 s (takes 1 a 5), 1080x1920 a 60 fps, com narração contínua e o comparativo lado a lado. Montagem dos takes 2 a 5 por papéis (Medidor, Roteiro, Elementos em duas partes, Câmera, Atuação em duas partes); render final na placa de vídeo do PC do Felipe.

**O que funcionou**
- A divisão por papéis com o briefing fixo: a Câmera fez os quatro takes com o mesmo critério, e cada Atuação respeitou a fronteira com Elementos.
- O render no PC: cerca de 35 ms por quadro em 1080x1920, menos de meio minuto para os cinco takes. Na nuvem, o mesmo levaria uns 7 minutos.
- O Revisor como portão na fase A pegou defeitos de contato que eu tinha deixado passar.

**Autoanálise**
- O que atrasou: subagentes sem permissão para subir o servidor local (e, sem ela, sem como conferir o próprio trabalho), e defeitos de integração que só aparecem quando a câmera real encontra a atuação real (o raio que não achava a mesa, o ladrão atravessando o caixote).
- Por que o Felipe pediu o vídeo antes do Revisor: o valor está no vídeo montado; conferências intermediárias que demoram mais que o próprio render não compensam para ele.

**Regra nova:** o render e os quadros de conferência rodam no PC do Felipe (placa de vídeo), não na nuvem. O orquestrador gera o vídeo montado assim que os takes abrem sem erro, entrega com a lista de defeitos conhecidos, e as correções vêm na rodada seguinte em cima do vídeo.

**Verificação:** todo render final passa pelo `nucleo/render.mjs` no PC; a entrega lista os defeitos conhecidos e diz como foi revisada.

## I-20 — Tudo o que roda, roda no PC

**Feedback do Felipe:** "na real tudo deveria rodar no meu pc se for mais rapido"

**Situação:** os subagentes editavam e conferiam na nuvem, sem placa de vídeo (uma galeria levava 3 a 4 minutos para renderizar, e às vezes o servidor local era bloqueado). Só o render final ia para o PC.

**Autoanálise**
- O raciocínio dos subagentes sempre roda do lado da Anthropic; o que pode mudar de lugar é a execução: renders, quadros de teste, galerias, tiras de comparação.
- Medido: a mesma galeria de cenários levou 15 s no PC, contando o envio do pacote, contra 3 a 4 minutos na nuvem.
- Eu só tinha movido o render final porque tratei o PC como "lugar da entrega", não como "lugar mais rápido".

**Regra nova:** todo comando que desenha (quadros de teste, galerias, tiras, renders) roda no PC: o subagente empacota o repositório com `nucleo/pc/empacotar.sh`, manda o pacote ao PC e roda `rodar.ps1` com o comando; o resultado volta para conferência. Na nuvem ficam só a edição dos arquivos e a análise da referência.

**Verificação:** nenhum `node nucleo/quadro.mjs` ou `render.mjs` rodando na nuvem.

## I-21 — Vídeo completo aprovado

**Feedback do Felipe:** "video aprovado."

**O que foi entregue:** o vídeo completo do caso, com 52 takes e 109,017 s, 1080x1920 a 60 fps, com a narração inteira, e o comparativo lado a lado. Entregue com a lista de defeitos conhecidos (take 16 espelhado, estilingue do lado oposto, cava rasa, mesa sem vão para as pernas, pequenos contatos).

**O que funcionou**
- Fase A em lotes paralelos (3 Medidores, Roteiro único, 4 partes de Elementos) com o Revisor como portão, e a fase B (2 Câmeras, 4 Atuações) começando enquanto as correções de Elementos ainda rodavam, com avisos do orquestrador a cada mudança de ambiente.
- Tudo o que desenha no PC: o render dos 52 takes levou cerca de 2 minutos.
- O briefing fixo: nenhum subagente recebeu tarefa reescrita; cada um tirou o trabalho do arquivo do papel e das fichas.

**Autoanálise**
- O que atrasou: correções de ambiente chegando enquanto Câmera e Atuação já trabalhavam (cada mudança precisou de aviso e de reconferência), a ponte com o PC recusando pacotes grandes, e o PowerShell do PC caindo por tempo em chamadas longas.
- Os defeitos conhecidos não impediram a aprovação: para o Felipe, o vídeo montado e coerente vale mais que acertar todos os detalhes antes de ver o todo.

**Regra nova:** num vídeo completo, entregar o montado assim que todos os takes abrem sem erro, com a lista de defeitos conhecidos; as correções finas só entram se o Felipe pedir. Mudanças de ambiente durante a fase B passam por aviso do orquestrador aos papéis que usam aquele ambiente.

**Verificação:** a entrega do vídeo completo sempre traz a lista de defeitos conhecidos e diz como foi revisada.

## I-22 — Por que o vídeo completo levou quase 2 horas

**Pergunta do Felipe:** "porque demorou tanto pra produzir?"

**Medido:** dos takes 6 a 52 (97 s de vídeo), do início da medição (00:44) à entrega montada (02:35): cerca de 1h50. O render dos 52 takes no PC levou cerca de 2 minutos; quase todo o resto foi tempo de subagente.

| Etapa (caminho crítico) | Duração |
|---|---|
| Medidores (3 em paralelo) | 8 a 23 min |
| Elementos (4 em paralelo) | 15 a 21 min |
| Revisores da fase A (2) | cerca de 7 min |
| Correções de Elementos | 5 a 27 min |
| Câmeras (2) | 36 e 49 min |
| Atuações (4) | 33 a 45 min |
| Render, montagem, envio | cerca de 10 min |

**Autoanálise**
- O gargalo foi a fase B: lotes grandes (até 24 takes por Câmera, 16 por Atuação) e várias rodadas de quadros de teste por subagente (uma Câmera fez 5 rodadas).
- Todo subagente começa do zero e lê toda a documentação, o que custa vários minutos por chamada.
- A fila única do PC ficou disputada por até 8 subagentes ao mesmo tempo; houve esperas e chamadas caindo por tempo.
- Correções de ambiente chegando no meio da fase B obrigaram Câmera e Atuação a reconferir.
- O Roteiro (26 min) não estava no caminho crítico, mas a narração foi gravada e conferida com transcrição duas vezes.

**Regra nova:** para encurtar o caminho crítico: lotes menores na fase B (no máximo 6 a 8 takes por subagente, mais subagentes em paralelo); Câmera começa direto das fichas e dos ambientes, sem esperar a Atuação; no máximo 2 rodadas de quadros de teste por subagente antes de entregar; fase B só começa depois que as correções de ambiente da fase A fecharem.

**Verificação:** o orquestrador registra o horário de início e fim de cada subagente e compara com esta tabela no próximo caso.

## I-23 — Trecho de fala para a câmera aprovado, com três correções

**Feedback (do Orquestrador, repassando o teste):** "Trecho aprovado: conferi a folha, e o formato de 3 andares e o ritmo estão bons. Pode fazer o vídeo inteiro. Correções: 1. Em 00:03 ainda aparecem 'medo' em letra grande e a legenda 'tem medo.'. Troque pelos dois 'temido'. 2. Dê mais gestos ao boneco (mãos e inclinação do corpo) nas frases de ênfase. 3. Faça a coreografia de 'telas voando' quando o roteiro falar delas."

**Entregue:** vídeo de 92 s, 43 planos, 1080x1920 a 25 fps, 135 efeitos sonoros; render de 2.300 quadros em cerca de 1 min (25 a 31 ms por quadro). A correção 1 não foi feita: em 00:03 a voz diz "tem medo" (tradução 1 para 1), e "temido" já aparece onde a voz diz "temido". O Orquestrador foi avisado.

**Autoanálise**
- Certo: os 3 andares fixos, a legenda palavra por palavra e um efeito por palavra forte. É isso que dá o ritmo.
- Errado 1: o boneco tinha só três poses de mão (aceno, mão aberta, contar). Causa: os gestos foram escritos por plano, não por frase. Como a fala muda de ênfase várias vezes dentro do mesmo plano, a pose não acompanhava.
- Errado 2: quando a fala listava coisas, as janelas só subiam. Causa: tratei a lista como fundo, não como ação. Na referência, cada item da lista é um objeto que entra em movimento.
- Errado 3 (pego só na revisão): a mesma palavra aparecia duas vezes ao mesmo tempo, grande e na legenda. Não vi antes porque conferia o texto grande e a legenda em separado.

**Regras novas**
1. Gesto por frase, não por plano: cada frase de ênfase tem uma pose de mão própria e uma inclinação de corpo ou de cabeça; "não" balança a cabeça; números contam nos dedos.
2. Fala que lista coisas vira coreografia: cada item é um objeto que voa em arco e pousa no instante da palavra, com o seu som.
3. Uma palavra só aparece uma vez na tela: quando ela entra em letra grande, a legenda do mesmo trecho sai.

**Verificação:** folha de contato a 1 quadro por segundo do vídeo inteiro antes de mandar, procurando (a) a mesma pose de mão em três segundos seguidos com ênfase na fala, (b) lista na fala sem objetos em movimento, (c) palavra repetida entre o texto grande e a legenda.

## I-24 — "Copiar o estilo de edição" é editar sobre a filmagem real

**Feedback (do Felipe, repassado pelo Orquestrador):** "Não era pra fazer 3d, era pra copiar somente o estilo de edição. Não refazer 3d."

**Entregue:** o mesmo vídeo de 92 s sobre a filmagem original. 2.301 quadros limpos do texto em inglês, 42 planos de edição em português por cima (faixas, legenda palavra a palavra, textos grandes) e 83 telas e interfaces traduzidas, seguindo a caixa original quadro a quadro. Voz pt (a mesma) e 118 efeitos, todos a 10,8 dB ou mais abaixo da voz. Render de 1080x1920 em cerca de 7 min (170 ms por quadro).

**Autoanálise**
- Errado: recriei a pessoa e o cenário em 3D quando o pedido era só a camada de edição. Causa: li "do zero" no método como regra para tudo e não perguntei qual era a base. Não vi antes porque o trecho de teste foi aprovado pelo ritmo e pelo formato, e ninguém olhou para a base.
- Errado na limpeza: o detector de texto também marca coisas que fazem parte da imagem (rosto ao lado do número, ícones, REC, a contagem na mão) e às vezes deixa restos. Só a comparação lado a lado com o original, quadro a quadro, mostrou isso.
- Errado na tradução das telas: um texto curto da tela casou com a legenda parecida, e o português foi desenhado no lugar errado (fantasma em cima da legenda). Pego na prévia de 1080.
- Errado no texto escuro: letra escura sobre fundo que muda (branco e a parte escura da webcam) some em parte.

**Regras novas**
1. Pedido de "copiar o estilo de edição": a base é a filmagem real. O trabalho é só a camada de edição. Na dúvida sobre a base, perguntar antes de produzir.
2. Limpar texto de vídeo: máscara só dos traços das letras, somando alguns quadros antes e depois; uma lista de ajustes por trecho (proteger, apagar, placa) corrige o detector.
3. Telas traduzidas seguem a caixa do texto original quadro a quadro, com um limite de semelhança alto para textos curtos ou parecidos com a legenda.
4. Texto escuro sobre fundo misto ganha um brilho claro atrás.

**Verificação:** folha lado a lado (original e nosso) a cada 0,5 s nos trechos com texto, procurando rosto ou ícone apagado, resto de inglês e texto em português fora do lugar; folha a 1 quadro por segundo do final; transcrição do áudio final conferida frase a frase com o roteiro.
