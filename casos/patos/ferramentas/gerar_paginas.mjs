/* Gera as páginas finas dos 44 takes: tNN.html, tNN.js (chama paginaDoTake) e tNN_camera.js (fatia da curva global). */
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const aqui = path.dirname(url.fileURLToPath(import.meta.url)); const caso = path.resolve(aqui, '..');
const tempos = JSON.parse(fs.readFileSync(path.join(caso, 'narracao/tempos.json'), 'utf8'));
for (const k of tempos.takes) { const nn = String(k.n).padStart(2, '0'); const d = path.join(caso, 'takes');
  fs.writeFileSync(path.join(d, `t${nn}.html`), `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#000}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script></head>
<body><script type="module" src="./t${nn}.js"></script></body></html>
`);
  fs.writeFileSync(path.join(d, `t${nn}.js`), `/* Take ${k.n} do caso patos: ${k.nome} (${k.t0.toFixed(3)} a ${k.t1.toFixed(3)} s do vídeo). */
import { paginaDoTake } from './comum.js';
await paginaDoTake(${k.n});
`);
  fs.writeFileSync(path.join(d, `t${nn}_camera.js`), `/* Câmera do take ${k.n}: fatia da curva global (cameras.js). */
import { fatia } from './cameras.js';
export const { TECLAS, FOV, DURACAO } = fatia(${k.t0}, ${k.t1});
`); }
console.log('páginas', tempos.takes.length);
