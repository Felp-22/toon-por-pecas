import * as THREE from 'three'; import './luzdifusa.js'; import { criarPalco } from './palco.js'; import { criarKappa, uPele } from './kappa.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), palco = criarPalco(), scene = new THREE.Scene(); scene.background = new THREE.Color('#b9c7b0');
const K = criarKappa(); scene.add(K.raiz); const ch = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b48f58' })); ch.receiveShadow = true; scene.add(ch);
const sol = new THREE.DirectionalLight('#fff3e0', 3.0), hemi = new THREE.HemisphereLight('#e6eefc', '#8a7a55', 1.25); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); const c = sol.shadow.camera; c.left = c.bottom = -3; c.right = c.top = 3; sol.shadow.bias = -.0008; sol.shadow.normalBias = .01; scene.add(sol, hemi, sol.target);
const base = { pos: V(0, 0, 0), giro: 0, S: 1, ereto: 0, passo: .1, anda: 1, cab: {}, olhar: [0, 0], tampa: 0, boca: 0, tigela: 0, bico: 0, dedos: 0, agua: 0 };
const em = { ereto: 1, tigela: 1, agua: 1 };
const C = [ // pose, giro da câmera, inclinação, distância, altura do alvo
  [{ boca: .35 }, 35, 6, 5.2, .4], [{}, 0, 6, 5.2, .4], [{ cab: { yaw: 0 } }, 80, 18, 4.0, .4], [{ tigela: 1, cab: { y: .22 } , agua: 1}, 0, 6, 5.2, .5],
  [{ ...em, passo: .3 }, 0, 6, 6, 1], [{ ...em, passo: .55 }, 40, 6, 6, 1], [{ ...em, anda: 0, passo: 0 }, 88, 6, 6, 1], [{ ...em, anda: 0 , dedos: 1}, 180, 6, 6, 1],
  [{ ...em, anda: 0 }, 0, 12, 1.9, 1.6], [{ ...em, anda: 0, boca: .3 }, 55, 6, 2.2, 1.6], [{ ...em, anda: 0, bico: 1, boca: .15 }, 88, 2, 1.9, 1.6], [{ ...em, anda: 0, bico: 1 }, 10, 4, 2.4, 1.6],
  [{ tigela: .5, seco: 1 }, 75, 20, 2.4, .45], [{ ...em, ereto: .5 }, 0, 6, 6, 1], [{ ...em, dedos: 1, mao: [{ p: [.35, 1.55, .42], frente: [.1, 1, 0], costas: [-1, 0, 0] }, null], boca: .35 }, 60, 5, 3.2, 1.3], [{ ...em, dedos: 1, anda: 0 }, 50, 20, 2.0, .2]];
const Q = +(new URLSearchParams(location.search).get('q') || 0);
const cena = { scene, montar(t) { const [e, a, p, d, y] = C[Math.floor(t + .02) % C.length], g = Math.PI / 180, q = { ...base, ...e, seco: 0 }; uPele.seco.value = e.seco || 0; K.posar(q); const A = V(q.ereto ? 0 : -.05, y, 0), an = (90 - a) * g; const pos = V(A.x + d * Math.cos(p * g) * Math.cos(an), A.y + d * Math.sin(p * g), A.z + d * Math.cos(p * g) * Math.sin(an)); this.a = a; return { pos, alvo: A, up: V(0, 1, 0), fov: 32, lente: 0, dx: 0, dy: 0 }; },
  luzes(a, b) { const r = .5 * Math.sqrt(b), f = a * 6.28, g = (this.a) * Math.PI / 180; const x = -3, z = 5; sol.position.set(x * Math.cos(g) + z * Math.sin(g) + r * Math.cos(f), 8, z * Math.cos(g) - x * Math.sin(g) + r * Math.sin(f)); }, efeitos: () => ({}), sobrepor() {} };
window.frame = (t) => palco.quadro(cena, t, { obturador: 0 }).toDataURL('image/jpeg', .92); window.READY = true; window.NC = C.length;
