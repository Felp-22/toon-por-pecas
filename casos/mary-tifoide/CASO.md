# Mary Tifoide | filme de 65,30 s
Fonte fornecida em referencia/ref.mp4, vídeo 7719667328815959318. Duração de imagem 65,300 s. Primeira aprovação só até cerca de 15 s, sem publicação. Tempo e cortes medidos no original. Câmera acompanha os mesmos pontos de atenção. Manter o elenco e a hierarquia da composição com desenhos, cenografia, narração e ruídos novos. Estilo 2D em camadas, 9:16. Prévia em baixa resolução. Texto integral em tradução frase por frase prevalece sobre a regra de encurtar. Não usar material de outro caso. O Orquestrador aprovou a continuidade de personagem e de cenas nos 13 planos iniciais. O relato está em revisao/ACEITE.md.

## Versão integral com a abertura corrigida

Usar os arquivos já gravados em saida/retomada (voz.mp3, voz.json e musica.mp3) e os efeitos subida.mp3 e virada.mp3 em saida. Não há chamada de geração nos passos a seguir.

1. `python fila.py amostra` produz quatro testes de cada plano.
2. `python fila.py integral` desenha a 60 quadros por segundo em saida/integral. Para refazer um plano existente, passar o número depois de integral.
3. `python fila.py fechar` monta o som, junta as cenas, confere o filme isolado e produz a folha.
4. Após a revisão, `python fila.py conferir` abre a referência para comparar e valida as três versões.

Conferir o indicador e o polegar com o garfo na posição mais alta. Ver se os dedos relaxam ao lado do corpo e se a luz da janela mantém a mesma direção nos planos seguidos. A edição anterior abaixo fica como histórico.

## Reprodução da prévia local

Na raiz do repositório, instalar as dependências de package.json e depois usar `npm.cmd install --no-save --no-package-lock @napi-rs/canvas@1.2.1`. O caso usa Node com permissões de leitura, FFmpeg, FFprobe e Python com psutil, NumPy, SciPy e OpenCV. A geração original também usou requests.

No diretório do caso, manter as seis gravações e o alinhamento da voz em `saida`. Esses arquivos ficam apenas na máquina de produção. Não repetir a geração paga. Com os arquivos locais, executar um comando por vez.

1. `python narracao/montar.py` ajusta e mistura o som.
2. `python produzir.py` desenha os 13 planos em sequência e monta a prévia. Com `teste`, gera apenas oito imagens por plano.
3. `python revisar.py` gera as pranchas isoladas e separa o som para escuta.
4. Depois da revisão isolada, `python revisar.py comparar` cria a comparação com a cópia local da referência.
5. `python conferir.py` verifica as fichas de tempo, a montagem, os roteiros, o áudio e as restrições de acesso.

## Reprodução local da versão integral

Com as gravações originais da produção em saida e a abertura já desenhada, executar a partir deste diretório. Para continuar uma execução interrompida, conferir antes a trava e os processos ativos. A execução final preserva planos já concluídos. Para redesenhar um plano alterado, informar seu número, por exemplo, `python fila.py final 29`.

1. `python continuacao.py` prepara as câmeras e as legendas da continuação.
2. `python fila.py teste` desenha quatro instantes por plano em 360 × 640. Verificar o apoio da colher, o garfo e os cinco rostos da enfermaria.
3. `python narracao/filme.py` trata o som e mede a margem do fundo.
4. `python fila.py final` desenha em 1080 × 1920 e grava os 56 arquivos.
5. `python fila.py montar` junta o vídeo e cria a cópia leve.
6. `python fila.py revisar` lê a versão final, gera as sequências de revisão, os três trechos para escuta e a folha a cada dois segundos.
7. Após a leitura isolada, `python fila.py comparar` monta a referência à esquerda. `python validar.py` testa as três versões.

Os arquivos completos ficam em saida/filme. Manter a escala do rosto de Mary conforme a câmera de cada plano. Ao envelhecer a personagem, variar cabelo, rugas e expressão e conferir as proporções dos olhos, da touca e do broche na folha de quadros.
