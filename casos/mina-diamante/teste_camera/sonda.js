/* Sonda do papel Câmera: monta a sala da Atuação (montarSala + poseCompradores) e imprime a posição da cabeça e dos
   olhos do comprador de chapéu-coco, para mirar o close do take 43. Não desenha nada que vá para o vídeo. */
import { THREE, aplicarEstilo } from '../../../nucleo/core.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, FONTE } from '../estilo.js';
aplicarEstilo(TOON); await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const S = await import('../takes/t37_t52_sala.js');
const scene = new THREE.Scene(); const s = await S.montarSala(scene); S.poseCompradores(0); scene.updateMatrixWorld(true);
const c = s.coco, h = c.userData.head; const p = (o) => o.getWorldPosition(new THREE.Vector3()).toArray().map(x => +x.toFixed(3));
const olhos = []; h.children.forEach(k => { if (k.isGroup && k.children.length && Math.abs(k.position.x) > 0.03 && k.position.z > 0.1) olhos.push(p(k)); });
const fr = new THREE.Vector3(0, 0, 1).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion())).toArray().map(x => +x.toFixed(3));
console.error('SONDA ' + JSON.stringify({ cabeca: p(h), olhos, frente: fr, idoso: p(s.idoso.userData.head) }));
window.frame = () => 'data:image/jpeg;base64,'; window.READY = true;
