/* Foto de perfil da Duda, 1080x1080: mesmo palco do steph-01, com fundo liso. Aqui ficam palco, luz macia (várias amostras de sol por quadro), legenda e relógio. */
import { THREE, rnd } from '../../nucleo/core.js'; 
import { FOV, LEGENDA } from '../steph-01/estilo.js'; import { montarDuda } from './duda.js'; import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), N = +(Q.get('n') || 16);
const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.autoClear = false;
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
const cena = new THREE.Scene(); cena.background = new THREE.Color('#ff9cc6'); const cam = new THREE.PerspectiveCamera(FOV, W / H, 1, 120);
const hemi = new THREE.HemisphereLight('#eef4ff', '#dcc8c0', 1.85); cena.add(hemi); const sol = new THREE.DirectionalLight('#fff1dd', 2.0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 1; sol.shadow.camera.far = 60; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; cena.add(sol, sol.target);
const contra = new THREE.DirectionalLight('#ffffff', 0); contra.position.set(7, 6, -7); cena.add(contra); const luzCel = new THREE.PointLight('#e6e4ff', 0, 9, 1.6); luzCel.position.set(0, 2.75, 2.1); cena.add(luzCel); const lamp = new THREE.PointLight('#ffb35a', 0, 12, 1.5); lamp.position.set(1.3, 2.6, -0.9); cena.add(lamp);
cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; cena.environmentIntensity = 0.28;
const op = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace }; const RT = new THREE.WebGLRenderTarget(W, H, { ...op, samples: 4 }), AC = new THREE.WebGLRenderTarget(W, H, { ...op, type: THREE.FloatType, depthBuffer: false });
const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const mSoma = new THREE.ShaderMaterial({ uniforms: { a: { value: RT.texture }, k: { value: 1 / N } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a; uniform float k; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(a,v).rgb*k,1.); }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
const mFim = new THREE.ShaderMaterial({ uniforms: { a: { value: AC.texture } }, vertexShader: vs, fragmentShader: `uniform sampler2D a; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
 vec3 joelho(vec3 c){ vec3 s=max(c-0.74,0.); return min(c,0.74)+0.26*(1.-exp(-s/0.26)); }
 void main(){ vec3 c=joelho(texture2D(a,v).rgb); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-0.055,step(0.0031308,c)); float d=distance(v,vec2(.5)); gl_FragColor=vec4(c,1.); }`, depthTest: false });
const tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mSoma), qs = new THREE.Scene(); qs.add(tri);
const HT = (i, b) => { let f = 1, x = 0; while (i > 0) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; };
function desenhar(P, C) { const S = P.luz || {}; const alvo = new THREE.Vector3(...(S.alvo || [0, 3, 0])), dirS = new THREE.Vector3(...(S.dir || [-0.55, 0.75, 0.9])).normalize(), lado = new THREE.Vector3().crossVectors(dirS, new THREE.Vector3(0, 1, 0)).normalize(), cima = new THREE.Vector3().crossVectors(lado, dirS); const ex = S.area || 7; const sc = sol.shadow.camera; sc.left = sc.bottom = -ex; sc.right = sc.top = ex; sc.updateProjectionMatrix(); sol.intensity = S.i ?? 2.0; sol.color.set(S.cor || '#fff1dd'); hemi.intensity = S.h ?? 1.85; hemi.color.set(S.ceu || '#fff'); hemi.groundColor.set(S.chao || '#ccc'); contra.color.set(S.contra?.[0] || '#fff'); contra.intensity = S.contra?.[1] || 0; luzCel.intensity = S.cel || 0; lamp.intensity = S.lamp ? 14 : 0; sol.target.position.copy(alvo);
  r.setRenderTarget(AC); r.setClearColor(0, 1); r.clear();
  for (let i = 0; i < N; i++) { const a = HT(i + 1, 2) * 6.2832, q = Math.sqrt(HT(i + 1, 3)) * (S.raio ?? 1.2); sol.position.copy(alvo).addScaledVector(dirS, 26).addScaledVector(lado, Math.cos(a) * q).addScaledVector(cima, Math.sin(a) * q);
    const e = H / 1920; cam.setViewOffset(W, H, -C.ox * e + HT(i + 1, 2) - 0.5, -C.oy * e + HT(i + 1, 3) - 0.5, W, H); r.setRenderTarget(RT); r.clear(); r.render(cena, cam); r.setRenderTarget(AC); tri.material = mSoma; r.render(qs, oc); }
  r.setRenderTarget(null); tri.material = mFim; r.render(qs, oc); ctx.drawImage(r.domElement, 0, 0); }
/* câmera: at = ponto do mundo que cai em (sx,sy) da tela; px = pixels por unidade nesse ponto */
function mirar(c) { const { at, px, sx = 520, sy = 760, yaw = 0, pitch = 0.05, rolo = 0 } = c; const d = 1920 / px / (2 * Math.tan(FOV * Math.PI / 360)); cam.position.set(at[0] + Math.sin(yaw) * Math.cos(pitch) * d, at[1] + Math.sin(pitch) * d, at[2] + Math.cos(yaw) * Math.cos(pitch) * d); cam.up.set(0, 1, 0); cam.lookAt(...at); cam.rotateZ(rolo); return { ox: sx - 540, oy: sy - 960 }; }
const P = montarDuda(cena);
window.frame = () => { if (r.getContext().isContextLost()) throw new Error('imagem perdida'); desenhar(P, mirar(P.cam)); return out.toDataURL('image/png'); };
window.READY = true;
