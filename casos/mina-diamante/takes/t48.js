/* Take 48 do caso mina-diamante: "e ganha número a laser." (2,317 s). Papel Atuação. Câmera: t48_camera.js (close).
   Canto do scanner (ambienteScanner); comprador idoso de pé ao fundo, olhando (pose marcada); monitor em CONFERE.
   Ação com objeto real [I-12]: de 0,2 a 2,0 s o gravador a laser grava o número na mesa (face de cima) do diamante:
   o feixe verde vem do canto de cima à direita (fonte fixa fora do quadro, a 1,6 m); de 0,2 a 0,35 s a ponta do feixe
   desce até a mesa do diamante e fica tocando nela, andando sobre a mesa como quem escreve (dentro de 40% do raio da
   mesa); o número aparece de 0,6 s (apagado) a 0,8 s (nítido) e fica; em 2,0 s o feixe desliga.
   Rótulo de tela SÉRIE A LASER de 0,5 a 1,8 s (ROTULOS.t48). O feixe vermelho do scanner fica desligado. */
import { THREE } from '../../../nucleo/core.js';
import { pagina, V, entraSai, seg, closeEm } from './t37_t52_atuacao.js';
import { montarScanner, idosoOlhando } from './t37_t52_scanner.js';

const DUR = 2.317, COMP = 1.6, DIR = new THREE.Vector3(0.55, 1, 0.3).normalize();
let S, C, D, laser, mesa, rMesa;
await pagina({ take: 48, duracao: DUR,
  provisoria: { FOV: [40, 36], TECLAS: [[0, [0.02, 1.08, 1.1], [0, 0.98, 0.72]], [0.5, [0.01, 1.02, 0.86], [0, 0.98, 0.72]], [DUR, [0.0, 1.06, 0.74], [0, 0.985, 0.71]]] },
  async montar(scene) {
    const M = await montarScanner(scene); D = M; S = M.amb.pecas; C = await import('../pecas_cenarios.js');
    S.scanner.userData.feixe.visible = false; S.monitor.userData.tela({ modo: 'confere', giro: 0 });
    const d = S.diamante; mesa = d.position.clone().add(V(0, d.userData.mesaY * d.scale.y + 0.0005, 0)); rMesa = d.userData.raioMesa;
    laser = M.E.laserVerde(0.006); scene.add(laser);
  },
  closes: { laser: () => closeEm(mesa, V(0.35, 1, 1), 0.22, 30) },
  contatos: () => ({ pontaDoLaserAcimaDaMesa: laser.visible ? +(laser.position.y - mesa.y).toFixed(5) : null, nitidez: S.diamante.userData.gravacao.material.opacity }),
  quadro(t) {
    S.monitor.userData.tela({ modo: 'confere', giro: t * 1.8 });
    S.diamante.userData.gravar(seg(t, 0.6, 0.8));
    const liga = t >= 0.2 && t < 2.0; laser.visible = liga;
    if (liga) { const desce = seg(t, 0.2, 0.35), esc = 0.4 * rMesa * seg(t, 0.35, 0.5);
      const ponta = mesa.clone().add(V(esc * Math.sin(t * 23), 0, esc * Math.sin(t * 31 + 1)));
      const fonte = mesa.clone().addScaledVector(DIR, COMP); /* a ponta desce da fonte até a mesa */
      const tip = fonte.clone().lerp(ponta, desce); const dir = fonte.clone().sub(tip); const len = Math.max(0.001, dir.length());
      laser.position.copy(tip); laser.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); laser.scale.set(1, len, 1); }
    idosoOlhando(D.idoso, S.diamante.position, t);
  },
  depois(ctx, W, H, t) { const r = D.E.ROTULOS.t48; const u = entraSai(t, r.entra, r.sai, 0.12); if (u > 0) C.desenharRotulo(ctx, W, H, r.texto, u, { x: r.x, y: r.y }); },
});
