/* Take 34 do caso mina-diamante: "A caixa vira uma lata," (2,783 s). Papel Atuação. Câmera: t34_camera.js.
   Sala da máquina (ambienteSalaMaquina), canto da caixa azul. Sistema [I-12]: calha inclinada, a mesma regra do take
   29 (escorregar: tudo desce com 8 m/s²); o diamante sai do alto da calha parado em -0,26 s e chega na ponta em 0,6 s.
   Ações (contramedidas da construção):
   - 0,2 a 0,65 s: o diamante escorrega pela calha e cai na fenda da caixa azul (some dentro dela);
   - 1,3 a 1,45 s: a caixa azul afunda no piso e some (afundar da peça);
   - 1,45 a 1,6 s: a lata de aço sobe do piso no lugar da caixa, levantando poeira (1,5 a 1,9 s);
   - 2,25 a 2,5 s: a tampa da lata desce de cima (fora do quadro) e se encaixa no topo, com a fenda debaixo da ponta da
     calha: daí em diante a calha entrega dentro da lata;
   - 2,0 s ao fim: rótulo de tela LATA DE AÇO SOLDADA.
   Lugar da lata: a lata (1,0 m) é mais alta que a ponta da calha (0,77 m); para a calha entrar pela fenda da tampa,
   como manda a ficha, a lata para com 0,30 m abaixo do piso (topo da tampa 2 cm abaixo da ponta da calha; fica com
   ~0,75 m à vista, "um pouco mais alta que a caixa") e girada -45 graus com o centro deslocado para a fenda (raio
   0,2 m na tampa) ficar sob a ponta da calha. O take 35 usa o mesmo lugar (lugarDaLata em t21_t36_atuacao.js). */
import { THREE, lerp, easeIn } from '../../../nucleo/core.js';
import { abrirTake, V, seg, lin, escorregar, ESCORREGA, lugarDaLata } from './t21_t36_atuacao.js';

const ZL = 1.3;
const PROV = { FOV: [50, 48], TECLAS: [[0, [3.9, 1.5, ZL + 2.6], [3.6, 0.6, ZL]], [2.783, [3.9, 1.45, ZL + 2.25], [3.7, 0.55, ZL]]] };
const K = await abrirTake('34', 2.783, PROV);
const { A, S, SC, scene, camera, CAM, quadro, legenda, W, H } = K;
const amb = S.ambienteSalaMaquina(scene); const pc = amb.pecas;
const TX = (await import('../estilo.js')).t21_TEXTOS;
const ci = pc.calhaInclinada, caixa = pc.caixa, lata = pc.lata, lu = lata.userData;
ci.updateMatrixWorld(true); caixa.updateMatrixWorld(true);
const pontoCalha = (u) => ci.localToWorld(ci.userData.ponto(u).clone().add(V(0, 0.035, 0)));
const C0 = pontoCalha(0), C1 = pontoCalha(1), LC = C0.distanceTo(C1);
const FENDA_CAIXA = caixa.localToWorld(caixa.userData.fenda.clone());
/* lugar da lata (ver cabeçalho) */
const LUGAR = lugarDaLata(pc), PONTA = LUGAR.ponta, LATA_P = LUGAR.pos, LATA_Y = LATA_P.y;
lata.rotation.y = LUGAR.giro; lata.visible = false; lu.soldar(0);
const dia = A.diamond(0.06); scene.add(dia);
const T_PONTA = 0.6, T_INI = T_PONTA - Math.sqrt(2 * LC / ESCORREGA);

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); lata.updateMatrixWorld(true); const f = lata.localToWorld(lu.fenda.clone());
  return { fenda_lata_x_ponta_calha: +Math.hypot(f.x - PONTA.x, f.z - PONTA.z).toFixed(3), folga_tampa_calha: +(PONTA.y - 0.02 - (lata.position.y + lu.tampa.position.y + 0.05)).toFixed(3), lata_y: +lata.position.y.toFixed(3) }; };

window.frame = (t, semDesenho) => {
  CAM(camera, t);
  /* diamante: calha -> fenda da caixa */
  if (t < T_PONTA) { dia.position.copy(C0).lerp(C1, Math.min(1, escorregar(0, Math.max(0, t - T_INI)) / LC)); dia.rotation.set(0, 0.4, -0.2); dia.visible = true; }
  else { const k = lin(t, T_PONTA, T_PONTA + 0.05); dia.position.copy(C1).lerp(FENDA_CAIXA, k); dia.visible = k < 1; }
  /* caixa afunda; lata sobe; poeira; tampa */
  caixa.userData.afundar(lin(t, 1.3, 1.45));
  const sobe = seg(t, 1.45, 1.6); lata.visible = t >= 1.45; lata.position.set(LATA_P.x, lerp(-lu.altura - 0.12, LATA_Y, sobe), LATA_P.z);
  pc.poeira.position.set(LATA_P.x, 0, LATA_P.z); pc.poeira.userData.t(t - 1.5);
  const k = easeIn(lin(t, 2.25, 2.45)), q = lin(t, 2.45, 2.55);
  lu.tampa.visible = t >= 2.25; lu.tampa.position.y = lu.altura + lerp(2.4, 0, k) + 0.02 * Math.sin(Math.PI * q);
  if (semDesenho) return null;
  return quadro(scene, (c) => { if (t >= 2.0) SC.desenharRotulo(c, W, H, TX.rotulo34, lin(t, 2.0, 2.25), { x: 0.5, y: 0.18 }); legenda(c, t); });
};
window.READY = true;
