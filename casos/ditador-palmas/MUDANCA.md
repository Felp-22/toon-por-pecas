# MUDANÇA: caso novo "ditador-palmas" (branch monstro-fugiu/ditador-palmas)

## O que mudou e por quê

- **Pasta nova `casos/ditador-palmas/`.** Não muda nada em `nucleo/`, nem em outro caso, nem no `main`.
  - `pecas.js`: um boneco parametrizado novo (roupa, colete, saia, lenço, quepe, gorro, bigode, óculos, penteados), figurinos e uma cápsula de vidro com placa e porta.
    - Opções de roupa militar: `golaAlta`, `placket` (faixa de botões), `bolsoG` com `aba`, cinto com `fivela`. Penteado `paraTras`.
    - Texturas feitas em código: tijolo, paralelepípedo, piso, xadrez, tábua e parede suja.
    - Outras funções: retrato gerado do próprio boneco (`texturaRetrato`), moldura dourada e ciclo de passo (`passo`).
  - `montagem.js`: junta vários takes numa página só (`iniciarFilme`), com tarja no topo, legenda palavra por palavra, trechos sem legenda (`semLegenda`) e a matriz de área segura.
  - `takes/comum.js`: elenco fixo, operário da plateia e poses.
  - `takes/t01_t03.js`, `t04_t08.js`, `t09_t19.js` e `t20_t35.js`: o filme inteiro, de 0 a 61,03 s.
- **Por quê:** era preciso um vídeo novo no formato da referência, feito do zero. As peças ficam no caso para não mexer no método sem aprovação.
- **Correções pedidas pelo Orquestrador:** túnica militar visível, cabelo grisalho para trás, pátio mais fundo com janelas e vultos, retrato mais sério e escuro, e legenda sem "STÁLIN" quando o título está na tela.

## Antes e depois

As imagens ficam fora do git, porque o `.gitignore` do repositório ignora `*.jpg`. Elas estão no disco, em `C:\Trabalho\producao-nullnuclear\toon-por-pecas\casos\ditador-palmas\revisao\`.

- Stálin e pátio, antes: `revisao/folha_trecho_15s.jpg`. A roupa lisa parece peito nu, o cabelo parece quepe e o pátio está vazio.
- Depois: `revisao/folha_final.jpg`, com 1 quadro a cada 2,5 s do filme inteiro. A túnica tem gola, botões e bolsos, o cabelo está penteado para trás e o pátio tem janelas acesas e vultos.
- Cozinha, antes e depois: `revisao/antes_cozinha.jpg` e `revisao/depois_cozinha.jpg`. Antes, um pano do varal tampava a mesa.
- O vídeo final com som fica fora do git (46 MB): `C:\Trabalho\producao-nullnuclear\entrega\final.mp4`.

## Efeito nos próximos vídeos

- **`montagem.js` serve como modelo para qualquer vídeo narrado de vários takes.** Os tempos das palavras ficam em `narracao.js`, e a legenda e a tarja saem sozinhas. É candidato a subir para `nucleo/` depois de aprovado.
- **A matriz de área segura na projeção** resolve a regra de 1080x1920 para todo plano 3D, sem reenquadrar plano a plano.
- **O retrato e a foto renderizados do próprio boneco** servem para qualquer cartaz, foto ou quadro de um personagem.
- **Um relógio só por cena** (como em `estadoSalao`) evita erros de continuidade quando a mesma cena aparece em vários planos.
- **O quarto à noite** (faróis no teto, fresta e sombras na porta) serve para os próximos vídeos de monstro no quarto, que são os mais vistos do perfil.
