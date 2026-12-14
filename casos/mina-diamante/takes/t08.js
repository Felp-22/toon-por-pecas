/* Take 8 do caso mina-diamante: "que vê por dentro de todos. Achou diamante," (4,0 s). Papel Atuação.
   Tela cheia do raio-X (gráfico plano, sem cena 3D): desenharTelaRaioX (Elementos).
   Sistema "fila de pessoas no raio-X" [I-12]: todos andam em perfil da direita para a esquerda, na MESMA velocidade e
   com o mesmo passo, um atrás do outro, a cada 0,8 s: x_i(t) = 1,175 - 0,875 (t - 0,8 i) (fração da largura, no
   enquadramento sem aproximação). Com isso: o esqueleto 1 entra pela borda direita em 0 s, está no centro-esquerda
   em 1,0 s e sai pela esquerda em 1,3 s; o esqueleto 2 (o ladrão, com o diamante engolido no take 5 na barriga)
   entra em 0,8 s e chega ao centro em 1,6 s. Fase do passo = distância andada / 0,74 (um ciclo de passo cobre 0,74 da
   largura com as pernas do desenharEsqueleto: o pé de apoio não escorrega).
   Aproximação: vem do papel Câmera (t08_camera.js). A tela é plana e tem 1 unidade de altura no plano z = 0, centrada
   na origem; a câmera de lá (distância d, campo de visão fov) vira aproximação s = 1 / (2 d tan(fov/2)) e o centro
   vertical da vista vira o ponto fixo vertical da aproximação. O ponto fixo horizontal é da Atuação: a ficha pede
   que o esqueleto 2 fique no centro enquanto anda, então a cada quadro ele é recalculado para a posição dele ir
   para 0,5 (sem salto: o alvo vai até o centro à medida que s cresce). Moldura, cantoneiras e textos do topo não
   acompanham a aproximação (são fixos na peça, como na ficha).
   Sistema "alarme": depois da detecção (marcação de 2,3 a 2,4 s) o fundo alterna azul-marinho e vinho, com pulsos
   de 0,15 s ligado e 0,1 a 0,2 s desligado (sequência fixa abaixo). Moldura, cantoneiras e textos do topo não
   acompanham a aproximação (são da peça). */
import { THREE, iniciarTake, clamp, lerp } from './t06_t13_atuacao.js';
const PROVISORIA = { DURACAO: 4.0, FOV: [50, 50], TECLAS: [[0, [0, 0, 5], [0, 0, 0]], [4.0, [0, 0, 5], [0, 0, 0]]] };
const K = await iniciarTake('08', PROVISORIA);
const { quadro, W, H, camera, CAM } = K;
const N = await import('../pecas_t06_t20.js');
const scene = new THREE.Scene();

export const FILA = { v: 0.875, x0: 1.175, intervalo: 0.8, passo: 0.74 };
const pessoaX = (i, t) => FILA.x0 - FILA.v * (t - FILA.intervalo * i);
/* posição de desenho: a grade da peça só existe de -1 a 2 larguras e tem período de 1/12 da largura. Quando a vista
   que acompanha o esqueleto 2 passaria da borda da grade, o desenho dele é deslocado 2 larguras (múltiplo do
   período: a grade fica idêntica) num instante em que nenhuma das três linhas claras está à vista (antes e depois). */
const desenhoX = (i, t) => { const x = pessoaX(i, t); return i === 1 && x < -0.45 ? x + 2 : x; };
/* aproximação a partir da câmera do papel Câmera */
const TAN = (f) => Math.tan(f * Math.PI / 360);
function vista(t) { CAM(camera, t); const d = Math.max(1e-3, camera.position.z); const s = 1 / (2 * d * TAN(camera.fov)); const fc = 0.5 - camera.position.y; return { s, fc }; }
/* alarme: pulsos ligados de 0,15 s separados por 0,1 / 0,2 / 0,1 / 0,15 s, a partir da detecção */
const T_DET = 2.3, LIGA = [0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15], DESL = [0.1, 0.2, 0.1, 0.15, 0.2, 0.1, 0.15];
function alarme(t) { if (t < T_DET + 0.05) return 0; let a = T_DET + 0.05; for (let i = 0; a < 9; i++) { const l = LIGA[i % 7], d = DESL[i % 7]; if (t < a + l) return 1; a += l; if (t < a + d) return 0; a += d; } return 0; }

function estado(t) {
  const pessoas = [0, 1].map(i => ({ x: desenhoX(i, t), fase: FILA.v * (t - FILA.intervalo * i) / FILA.passo, capacete: true, diamante: i === 1 }))
    .filter((p, i) => i === 1 || (p.x > -0.3 && p.x < 1.3)); /* o esqueleto 2 é acompanhado pela aproximação */
  const { s, fc } = vista(t); const p2 = desenhoX(1, t);
  /* ponto fixo vertical: centro da vista da câmera (fc) cai no meio do quadro */
  const cy = s - 1 > 1e-5 ? (0.5 - s * fc) / (1 - s) : 0.5;
  /* ponto fixo horizontal: o esqueleto 2 vai para o centro (alvo) sem salto */
  const alvo = p2 + (0.5 - p2) * clamp((s - 1) / 0.15);
  const cx = s - 1 > 1e-5 ? (alvo - s * p2) / (1 - s) : 0.5;
  const det = clamp((t - 2.3) / 0.1);
  return { pessoas, zoom: { s, cx, cy }, alarme: alarme(t), detectado: det };
}
window.frame = (t) => { const e = estado(t); return quadro(scene, (c) => { N.desenharTelaRaioX(c, W, H, e); K.legenda(c, t); }); };
window.medir = (ts) => ts.split(';').map(Number).map(t => { const e = estado(t); return { t, x1: +pessoaX(0, t).toFixed(3), x2: +pessoaX(1, t).toFixed(3), zoom: e.zoom.s.toFixed(3), alarme: e.alarme, detectado: e.detectado }; });
window.READY = true;
