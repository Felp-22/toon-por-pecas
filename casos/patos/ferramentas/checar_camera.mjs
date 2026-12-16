import { TECLAS_GLOBAIS as K } from '../takes/cameras.js';
import * as C from '../takes/cameras.js';
import * as THREE from 'three';
const cam = new THREE.PerspectiveCamera(50, 9/16, 0.1, 400);
let prev = null, pv = null, maxA = 0, ruins = [];
for (let i = 0; i <= 4388; i++) { const T = i / 30; const { p, a } = C.cameraEm(cam, T);
  const [x, y, z] = p; if (z < -0.02 && y < 0.15) ruins.push(['chao', T.toFixed(2), p.map(v => v.toFixed(2))]);
  if (z > 0 && y < -0.1 && Math.abs(x) < 24) ruins.push(['abaixo do corte', T.toFixed(2)]);
  if (x > 3.6 && x < 6.2 && z > -4.4 && z < -2.2 && y < 2.4) ruins.push(['casinha', T.toFixed(2)]);
  if (prev) { const v = Math.hypot(...p.map((q, k) => q - prev[k])) * 30; if (pv != null) { const ac = Math.abs(v - pv) * 30; if (ac > maxA) maxA = ac; if (ac > 25) ruins.push(['tranco', T.toFixed(2), ac.toFixed(1)]); } pv = v; }
  prev = p; }
const agr = {}; for (const r of ruins) { const k = r[0]; (agr[k] = agr[k] || []).push(r[1]); }
for (const k in agr) console.log(k, agr[k].length, agr[k].filter((_, i) => i % 10 === 0).join(' '));
console.log('aceleracao max', maxA.toFixed(1), 'teclas', K.length);

