/* Área segura do vídeo vertical 1080x1920 (regra fixa, 18/12/2026).
   Um ajuste único do "palco", nunca posição cena por cena:
     x' = cx + s*(x-540)   y' = yDest + s*(y-yOrig)   (em unidades de 1080x1920)
   - Câmera 3D: o mesmo mapa entra pelo setViewOffset. A câmera passa a ver um pouco mais do mundo,
     então o fundo continua até a borda do quadro, sem faixa preta e sem mudar a perspectiva.
   - Camadas 2D em coordenadas de tela: o mesmo mapa entra pelo contexto (entrarNoPalco).
   - A imagem do renderizador é pintada sem transformação (pintarCamada), porque já vem mapeada.
   - Legenda, vinheta e tarja ficam fora do palco, nas posições fixas da regra. */
export const PALCO = { s: .91, cx: 505, yOrig: 362, yDest: 330 };
export const LEG_SEGURA = { x: 478.5 / 1080, altura: 1440 / 1920, largura: 745 / 1080, tamanhoMax: 88 / 1080 };
export function cameraNoPalco(camera, W, H, P = PALCO) {
  const k = W / 1080;
  camera.setViewOffset(W * P.s, H * P.s, k * (P.s * 540 - P.cx), k * (P.s * P.yOrig - P.yDest), W, H);
}
export function entrarNoPalco(ctx, W, P = PALCO) {
  const k = W / 1080; ctx.translate(k * P.cx, k * P.yDest); ctx.scale(P.s, P.s); ctx.translate(-k * 540, -k * P.yOrig);
}
export function pintarCamada(ctx, img) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, 0, 0); ctx.restore(); }
/* ponto de tela (antes do palco) -> ponto final, para conferir limites */
export const noPalco = (x, y, W = 1080, P = PALCO) => { const k = W / 1080; return [k * P.cx + P.s * (x - k * 540), k * P.yDest + P.s * (y - k * P.yOrig)]; };
