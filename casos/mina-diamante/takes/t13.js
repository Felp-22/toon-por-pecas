/* Take 13 do caso mina-diamante: "Você ergue outra cerca mais longe, com areia no meio." (4,8 s). Papel Atuação.
   Deserto com as duas cercas (ambienteCercas, faixa 'nenhuma': a faixa deste take é a que o veículo faz).
   Amigo (marca amigo): em pé, esperando, com a luva (o diamante está dentro dela desde o take 12); respira e olha
   em volta quando os postes começam a cair.
   Sistema "montagem da segunda cerca" [I-12]: os postes da segunda cerca (cercaTela.userData.postes) caem do alto um
   de cada vez, em intervalo regular, do mais longe para o mais perto da câmera do papel Câmera em 0,6 s; o primeiro
   pousa em 0,4 s e o último em 1,5 s. Cada poste cai 12 m em 0,25 s, acelerando (y = 12 (1 - u²)), e fica parado.
   Tela e fios de um vão aparecem quando os dois postes do vão já pousaram. Antes da queda o poste ainda não existe.
   Sistema "faixa de areia rastelada": o veículo de rastelar anda pela faixa entre as cercas
   (z = -vão/2), no sentido para onde a câmera olha em 3,5 s; entra pela borda de baixo do quadro em 3,0 s (ver
   montagem abaixo); vira para a direita a partir de
   4,4 s (0,8 rad/s, entrando aos poucos). A faixa clara (faixaRastelada) é o rastro do centro do rastelo desde 2,2 s,
   na largura do rastelo (userData.rastelo.largura), e cresce na mesma velocidade do veículo. As rodas giram com a
   distância andada (raio 0,42).
   Rótulos (mesma caixa do REVISTA): "SEGUNDA CERCA" preso ao mundo entre as cercas, 14 m à frente da câmera de
   2,6 s, a 3 m de altura (0,9 a 3,05 s; só aparece quando o ponto está no quadro); "FAIXA DE AREIA" em cima do veículo (de 3,85 s).
   Câmera: t13_camera.js (papel Câmera). */
import { THREE, V, iniciarTake, seg, clamp, olharPara, respira, eixosCamera, naTela, entrada } from './t06_t13_atuacao.js';
const PROVISORIA = { DURACAO: 4.8, FOV: [45, 50], TECLAS: [
  [0, [8.0, 0.6, -12.0], [-10.0, 0.9, -28.0]], [1.0, [8.0, 0.8, -11.0], [-10.0, 1.2, -24.0]], [2.0, [10.0, 6.0, -4.0], [-10.0, 0.0, -5.0]],
  [3.0, [9.0, 4.0, -4.25], [-6.0, 0.0, -4.25]], [4.8, [3.0, 3.6, -4.0], [-12.0, 0.0, -5.5]]] };
const K = await iniciarTake('13', PROVISORIA);
const { camera, quadro, CAM, W, H } = K;
const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const M = N.ambienteCercas(scene, { faixa: 'nenhuma' }); const mk = M.marcas, pc = M.pecas;
const VAO = pc.segunda.position.z; /* -vão */
/* amigo */
const am = P.amigo(); am.position.copy(mk.amigo.pos); am.rotation.y = 0.35; scene.add(am); const ua = am.userData;
const luva = N.luvaBeisebol(); ua.mao('D', 0.55); ua.segurar('D', luva, [0, -0.028, -0.052], [0, 0, 0]);
/* ---------- montagem da segunda cerca ---------- */
const postes = pc.segunda.userData.postes, vaos = pc.segunda.userData.vaos;
scene.updateMatrixWorld(true);
const c06 = K.camEm(0.6).position;
const ordem = postes.map((p, i) => ({ i, d: p.getWorldPosition(V()).setY(0).distanceTo(c06.clone().setY(0)) })).sort((a, b) => b.d - a.d);
const T_PRIMEIRO = 0.4, T_ULTIMO = 1.5, QUEDA = 0.25, ALTURA = 12;
const pouso = new Array(postes.length); ordem.forEach((o, k) => { pouso[o.i] = T_PRIMEIRO + (T_ULTIMO - T_PRIMEIRO) * k / (postes.length - 1); });
const PERTO = postes[ordem[ordem.length - 1].i].getWorldPosition(V());
function montarCerca(t) {
  postes.forEach((p, i) => { const u = clamp((t - (pouso[i] - QUEDA)) / QUEDA); p.visible = t >= pouso[i] - QUEDA; p.position.y = ALTURA * (1 - u * u); });
  vaos.forEach((v, i) => { v.visible = t >= pouso[i] && t >= pouso[i + 1]; });
}
/* ---------- veículo e faixa ---------- */
const vei = N.veiculoRastelo(); scene.add(vei);
const RAS = vei.userData.rastelo;
const faixa = N.faixaRastelada(RAS.largura, null); scene.add(faixa);
const c35 = eixosCamera(K.camEm(3.5)); const SX = c35.fh.x >= 0 ? 1 : -1;
/* o veículo entra pela borda de baixo do quadro em 3,0 s e vai na frente da câmera, que o acompanha: em 3,0 s ele
   está no chão onde o raio da parte de baixo do quadro (y = -0,85) toca a faixa; a velocidade é a da câmera em x de
   3,1 a 4,8 s. Antes disso ele vem mais rápido (14 m/s até 2,95 s, freando até essa velocidade em 3,2 s): passa por
   baixo da câmera, fora do quadro, e entra pela borda de baixo em 3,0 s. */
const c30 = K.camEm(3.0); const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(0, -0.85), c30);
const P3 = V(mk.rasteloT13.de.x, 0, VAO / 2); if (ray.ray.direction.y < -1e-3) { const k = -ray.ray.origin.y / ray.ray.direction.y; P3.x = ray.ray.origin.x + ray.ray.direction.x * k; }
const VEL = Math.max(1.5, Math.abs(K.camEm(4.8).position.x - K.camEm(3.1).position.x) / 1.7), T_VIRA = 4.4, OMEGA = 0.8, T_FAIXA = 2.2, DT = 1 / 120;
const TH0 = SX > 0 ? Math.PI / 2 : -Math.PI / 2; /* frente do veículo (+z local) para o sentido SX em x */
/* posição e rumo no tempo t (rumo = rotation.y; virar à direita = rumo diminui) */
const omega = (t) => OMEGA * clamp((t - T_VIRA) / 0.15);
function rumo(t) { if (t <= T_VIRA) return TH0; let a = 0; for (let s = T_VIRA; s < t; s += DT) a += omega(Math.min(t, s + DT / 2)) * Math.min(DT, t - s); return TH0 - a; }
/* velocidade: VA até 2,95 s (vem de baixo da câmera, mais rápido que ela), cai em linha até VEL em 3,2 s */
const VA = 14.0; const vel = (t) => VEL + (VA - VEL) * clamp((3.2 - t) / 0.25);
const andou = (t) => { let d = 0; const a = Math.min(t, 3.0), b = Math.max(t, 3.0), sg = t < 3.0 ? -1 : 1; for (let s = a; s < b; s += DT) { const h = Math.min(DT, b - s); d += vel(s + h / 2) * h; } return sg * d; };
function posVeiculo(t) {
  if (t <= T_VIRA) return P3.clone().add(V(SX * andou(t), 0, 0));
  const p = posVeiculo(T_VIRA); for (let s = T_VIRA; s < t; s += DT) { const h = Math.min(DT, t - s), r = rumo(s + h / 2); p.x += Math.sin(r) * vel(s) * h; p.z += Math.cos(r) * vel(s) * h; } return p;
}
const rastelo = (t) => { const p = posVeiculo(t), r = rumo(t); return [p.x + Math.sin(r) * RAS.centro.z, p.z + Math.cos(r) * RAS.centro.z]; };
function atuarVeiculo(t) {
  const p = posVeiculo(t); vei.position.copy(p); vei.rotation.y = rumo(t); vei.userData.rodar(andou(t) / 0.42);
  if (t <= T_FAIXA) { faixa.userData.caminho(null); return; }
  const pts = []; for (let s = T_FAIXA; s < t; s += 0.05) pts.push(rastelo(s)); pts.push(rastelo(t)); faixa.userData.caminho(pts);
}
/* ---------- amigo ---------- */
function atuarAmigo(t) {
  const r = respira(t, 0.9); const olha = seg(t, 0.5, 0.9);
  ua.legs([0.17, 0.122, 0.02], [-0.17, 0.122, -0.02]); ua.tronco(r.x, r.y + 0.15 * olha, r.z);
  ua.arms([0.34, 0.9 + 0.005 * Math.sin(t * 3), 0.07], [-0.2, 1.12, 0.3], null, [0.3, 0.2, 1]);
  const ol = olharPara(am, PERTO.clone().setY(2.0), 1, [0.9, 0.4]); ua.cabeca(ol[0] * olha, ol[1] * olha, 0); ua.boca(0, 0.3, 0);
}
const R1 = N.ROTULOS_T06_T20.t13_cerca, R2 = N.ROTULOS_T06_T20.t13_faixa;
const c26 = eixosCamera(K.camEm(2.6)); const PONTO_R1 = V(c26.pos.x + c26.fh.x * 14, 3.0, VAO / 2); /* entre as cercas, à frente da câmera de 2,6 s */
window.frame = (t) => {
  CAM(camera, t); montarCerca(t); atuarVeiculo(t); atuarAmigo(t);
  return quadro(scene, (c) => {
    camera.updateMatrixWorld(true);
    if (t >= R1.de && t < R1.ate) { const s = naTela(PONTO_R1, camera); if (s.frente) N.desenharRotulo(c, W, H, R1.texto, entrada(t, R1.de), { x: s.x, y: s.y }); }
    if (t >= R2.de) { const s = naTela(vei.position.clone().add(V(0, 2.6, 0)), camera); if (s.frente) N.desenharRotulo(c, W, H, R2.texto, entrada(t, R2.de), { x: s.x, y: s.y }); }
    K.legenda(c, t);
  });
};
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); const vis = postes.filter(p => p.visible && p.position.y < 1e-6).length; const r = rastelo(t);
  return { t, postesNoChao: vis, postesCaindo: postes.filter(p => p.visible && p.position.y > 1e-6).length, veiculo: vei.position.toArray().map(v => +v.toFixed(2)), rumo: +vei.rotation.y.toFixed(3), fimFaixa: r.map(v => +v.toFixed(2)) }; });
window.READY = true;
