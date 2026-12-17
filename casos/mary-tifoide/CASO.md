# Mary Tifoide | estudo de abertura
Fonte fornecida em referencia/ref.mp4, vídeo 7719667328815959318. Duração de imagem 65,300 s. Primeira aprovação só até cerca de 15 s, sem publicação. Tempo e cortes medidos no original. Câmera acompanha os mesmos pontos de atenção. Manter o elenco e a hierarquia da composição com desenhos, cenografia, narração e ruídos novos. Estilo 2D em camadas, 9:16. Prévia em baixa resolução. Texto integral em tradução frase por frase prevalece sobre a regra de encurtar. Não usar material de outro caso. Nenhum parâmetro aprovado ainda.

## Reprodução da prévia local

Na raiz do repositório, instalar as dependências de package.json e depois usar `npm.cmd install --no-save --no-package-lock @napi-rs/canvas@1.2.1`. O caso usa Node com permissões de leitura, FFmpeg, FFprobe e Python com psutil, NumPy, SciPy e OpenCV. A geração original também usou requests.

No diretório do caso, manter as seis gravações e o alinhamento da voz em `saida`. Esses arquivos ficam apenas na máquina de produção. Não repetir a geração paga. Com os arquivos locais, executar um comando por vez.

1. `python narracao/montar.py` ajusta e mistura o som.
2. `python produzir.py` desenha os 13 planos em sequência e monta a prévia. Com `teste`, gera apenas oito imagens por plano.
3. `python revisar.py` gera as pranchas isoladas e separa o som para escuta.
4. Depois da revisão isolada, `python revisar.py comparar` cria a comparação com a cópia local da referência.
5. `python conferir.py` verifica as fichas de tempo, a montagem, os roteiros, o áudio e as restrições de acesso.

O vídeo integral ainda não está implementado.
