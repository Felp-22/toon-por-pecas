/* P3 — pátio à noite (7,40–10,03). Câmera baixa (~1 m) inclinada para cima, grande angular (~21 mm),
   avança e sobe devagar. Parede de reboco ocre em diagonal (some à direita), poste aceso, prédio frio à direita com luz da lua. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { lente, suave } from './luz.js';

export const patio = {
  ini: 7.4, fim: 10.03,
  montar() {
    const scene = new THREE.Scene();
    scene.background = T.ceuNoturno(); scene.backgroundIntensity = 2.6;
    scene.fog = new THREE.FogExp2('#0d1220', 0.014);
    /* chão de pedras irregulares */
    const chaoP = T.repetir(T.pedras(4), 13, 13);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), T.material(chaoP));
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
    /* prédio principal (ocre) em diagonal */
    const reb = T.repetir(T.rebocoPredio({ base: '#6a5034', seed: 5, lascas: 120 }), 3, 2);
    const predio = new THREE.Group(); predio.rotation.y = 0.5; predio.position.set(-2, 0, -2); scene.add(predio);
    const fachada = new THREE.Mesh(new THREE.BoxGeometry(34, 22, 8), T.material(reb)); fachada.position.set(0, 11, -4); fachada.receiveShadow = fachada.castShadow = true; predio.add(fachada);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(34.1, 0.8, 8.1), new THREE.MeshStandardMaterial({ color: '#241a12', roughness: 0.95 })); rod.position.set(0, 0.4, -4); predio.add(rod);
    /* janelas escuras só no alto */
    const vidro = new THREE.MeshStandardMaterial({ color: '#050506', roughness: 0.7, metalness: 0 });
    for (let i = 0; i < 9; i++) { if (i % 4 === 3) continue; const j = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 0.2), vidro); j.position.set(-6 + i * 2.6, 17.5, 0.02); predio.add(j); }
    /* arco escuro com carro */
    const arco = new THREE.Group(); arco.position.set(-0.8, 0, 0.01); predio.add(arco);
    const forma = new THREE.Shape(); forma.moveTo(-1.8, 0); forma.lineTo(-1.8, 3.2); forma.absarc(0, 3.2, 1.8, Math.PI, 0, true); forma.lineTo(1.8, 0); forma.closePath();
    const buraco = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.3, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#0b0907', roughness: 1 })); buraco.position.z = -0.29; arco.add(buraco);
    const moldura = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.11, 8, 32, Math.PI), new THREE.MeshStandardMaterial({ color: '#3d2918', roughness: 0.9 })); moldura.position.set(0, 3.2, 0.05); arco.add(moldura);
    const carro = new THREE.Group(); carro.position.set(-0.7, 0, 0.9); carro.rotation.y = 0.25; arco.add(carro);
    const pintura = new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: 0.3, metalness: 0.4 });
    const cx1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 2.6), pintura); cx1.position.y = 0.7; cx1.castShadow = true; carro.add(cx1);
    const cx2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 1.3), pintura); cx2.position.set(0, 1.3, -0.35); carro.add(cx2);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: 0.2, metalness: 0.6 })); f.position.set(s * 0.48, 0.82, 1.32); carro.add(f); const pn = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.2, 16), new THREE.MeshStandardMaterial({ color: '#080808' })); pn.rotation.z = Math.PI / 2; pn.position.set(s * 0.72, 0.33, 0.8); carro.add(pn); }
    const luzArco = new THREE.PointLight('#ffd9a0', 2.5, 6, 2); luzArco.position.set(-0.9, 3.0, 0.4); arco.add(luzArco);
    const lampArco = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe6b0').multiplyScalar(5) })); lampArco.position.copy(luzArco.position); arco.add(lampArco);
    /* canos verticais */
    const cano = new THREE.MeshStandardMaterial({ color: '#7a7d80', roughness: 0.45, metalness: 0.6 });
    for (const x of [-9.5, 6.2, 13.5]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 22, 10), cano); c.position.set(x, 11, 0.25); c.castShadow = true; predio.add(c); }
    const cham = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.7), new THREE.MeshStandardMaterial({ color: '#211d1a', roughness: 1 })); cham.position.set(-8, 22.6, -1.5); predio.add(cham);
    /* prédio frio no fundo à direita, de frente para a lua */
    const cinza = T.repetir(T.rebocoPredio({ base: '#56606a', seed: 8, lascas: 80, escuro: 'rgba(18,22,28,A)' }), 2, 2);
    const p2 = new THREE.Group(); p2.position.set(16, 0, -14); p2.rotation.y = -0.15; scene.add(p2);
    const p2m = new THREE.Mesh(new THREE.BoxGeometry(14, 16, 10), T.material(cinza)); p2m.position.y = 8; p2m.castShadow = p2m.receiveShadow = true; p2.add(p2m);
    for (let a = 0; a < 2; a++) for (let i = 0; i < 4; i++) { const j = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.2), vidro); j.position.set(-5 + i * 3, 11 + a * 2.6, 5.02); p2.add(j); }
    for (let i = 0; i < 2; i++) { const porta = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.15), new THREE.MeshStandardMaterial({ color: '#4c4630', roughness: 0.9 })); porta.position.set(-4.5 + i * 1.7, 1.2, 5.05); p2.add(porta); }
    /* poste */
    const poste = new THREE.Group(); poste.position.set(2.2, 0, -1.0); scene.add(poste);
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 3.3, 12), new THREE.MeshStandardMaterial({ color: '#2d2a26', roughness: 0.4, metalness: 0.7 })); haste.position.y = 1.65; haste.castShadow = true; poste.add(haste);
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a8').multiplyScalar(3.2) })); caixa.position.y = 3.45; poste.add(caixa);
    const tampa = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 4), new THREE.MeshStandardMaterial({ color: '#1d1b19' })); tampa.position.y = 3.7; tampa.rotation.y = Math.PI / 4; poste.add(tampa);
    const lampada = new THREE.PointLight('#ffc77e', 9, 18, 1.7); lampada.position.y = 3.45; lampada.castShadow = true; lampada.shadow.mapSize.set(1024, 1024); lampada.shadow.radius = 6; lampada.shadow.bias = -0.002; poste.add(lampada);
    /* lua fria vindo da direita, de trás da câmera */
    const lua = new THREE.DirectionalLight('#8fa8e0', 2.2); lua.position.set(40, 45, 30); lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048);
    Object.assign(lua.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 }); lua.shadow.radius = 4; lua.shadow.bias = -0.0008; scene.add(lua);
    /* rebote quente bem fraco na parede ocre */
    const rua = new THREE.SpotLight('#ffae66', 18, 70, 0.7, 1, 1.4); rua.position.set(-6, 5, 24); rua.target.position.set(-3, 7, -4); scene.add(rua, rua.target);
    scene.add(new THREE.HemisphereLight('#4a5a82', '#141820', 0.6));
    const camera = new THREE.PerspectiveCamera(lente(21), 9 / 16, 0.1, 300);
    return {
      scene, camera, carro, arco, luzArco, exposicao: 1.7 /* rodada 4: legível no celular */, ao: 0.6, aoRaio: 1.0, bloom: { forca: 0.8, raio: 0.5, limiar: 0.95 }, vinheta: 0.65,
      mover(cam, tl) {
        const x = tl / 2.63, u = 0.2 * x + 0.8 * suave(x); /* original: recua e inclina para cima, mais rápido no meio */
        cam.position.set(-0.6 + u * 0.1, 1.0 + u * 0.5, 18.5 + u * 2.2);
        cam.lookAt(3.6, 5.4 + u * 4.3, -4);
      },
    };
  },
};
