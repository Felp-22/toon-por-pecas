# Mudança | tinta com rádio, vídeo inteiro

- **O que mudou:** da prévia de 20 s para o vídeo inteiro de 67 s, montado na segunda gravação da voz. 30 planos, 30 quadros por segundo.
- **Movimento:** o tronco, o pescoço e a gola curvam como uma peça só; o ombro acompanha a mão; coque, fios e roupa chegam atrasados. Antes, cada peça girava inteira.
- **Andar:** o pé pousa pelo calcanhar, fica parado no chão e sai pela ponta. O cenário anda na velocidade do passo.
- **Pincel:** a ponta aberta borra o número, entra na boca, sai fina e o número seguinte fica limpo.
- **1917:** pintado no mostrador, no lugar do letreiro.
- **Tempo:** nada depende da taxa de quadros (`teste_fps.mjs`).

Antes, em `cena.mjs`:

    B.pescoco(x,e);B.tronco(x,{yaw:20});x.rotate(r);K.grace(x,e)

Depois, com `vivo.mjs`:

    V.corpo(x,x=>{B.pescoco(x,e);B.tronco(x,{yaw:20})});V.cabeca(x,x=>K.grace(x,e))
