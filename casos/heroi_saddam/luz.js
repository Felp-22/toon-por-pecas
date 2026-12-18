/* Motor de luz do heroi_saddam (copiado do ditador-luz, rodada 4): renderer físico (sombras macias, ACES),
   pós-processo (bloom, vinheta, grão; oclusão desligada) e legenda por cima.
   Diferença: os tempos de cada plano vêm da narração deste vídeo (narracao.js), não de medidas de outro vídeo.
   A câmera de cada plano anda devagar e sempre (avanço até +10%, pan opcional), no ritmo do Stálin aprovado. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import { FONTE, FONTE2 } from '../ditador-palmas/estilo.js';
import { blocosLegenda, desenharLegenda } from '../ditador-palmas/montagem.js';
import { PALAVRAS, FRASES } from './narracao.js';

export const lente = (mm) => 2 * Math.atan(18 / mm) * 180 / Math.PI;
export const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const frase = (i) => FRASES.find(f => f.i === i);

const VinhetaGrao = {
  uniforms: { tDiffuse: { value: null }, forca: { value: 0.55 }, grao: { value: 0.035 }, semente: { value: 0 }, aspecto: { value: 9 / 16 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float forca, grao, semente, aspecto; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + semente) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = (vUv - 0.5) * vec2(aspecto, 1.0) * 1.6;
      float v = 1.0 - forca * smoothstep(0.35, 1.05, length(d)); c.rgb *= v;
      float n = (h(vUv * 1000.0) - 0.5) * grao; c.rgb += n * (0.3 + c.rgb); gl_FragColor = c; }`,
};

/* legenda vermelha: o bloco da regra (prisão perpétua) e a pergunta final */
const pp = PALAVRAS.find(p => /^perp/i.test(p[0])), pr = PALAVRAS.find(p => /^pris/i.test(p[0]));
const vermelha = (t) => (pr && t >= pr[1] - 0.05 && t <= pp[2]) || t >= frase(25).ini - 0.05;

export async function iniciar(planos, { inicio = 0 } = {}) {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await carregarFonte(FONTE2.nome, FONTE2.url, FONTE2.peso);
  const P = new URLSearchParams(location.search); const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);
  if (P.get('inicio')) inicio = +P.get('inicio');
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
  const k = W / 1080;
  let atual = null;
  const montar = async (p) => {
    if (atual && atual.p === p) return atual;
    if (atual) { atual.comp.renderTarget1.dispose(); atual.comp.renderTarget2.dispose(); atual.comp.passes.forEach(x => x.dispose && x.dispose()); }
    const m = await p.montar({ renderer, W, H });
    const camera = m.camera; camera.aspect = W / H; camera.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(W, H);
    comp.addPass(new RenderPass(m.scene, camera));
    if (m.foco) comp.addPass(new BokehPass(m.scene, camera, { focus: m.foco.distancia, aperture: m.foco.abertura, maxblur: m.foco.max ?? 0.01 }));
    if (m.sobre) { const rp = new RenderPass(m.sobre, camera); rp.clear = false; rp.clearDepth = true; comp.addPass(rp); }
    const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), m.bloom?.forca ?? 0.7, m.bloom?.raio ?? 0.55, m.bloom?.limiar ?? 1.0);
    comp.addPass(bloom);
    const vg = new ShaderPass(VinhetaGrao); vg.uniforms.forca.value = m.vinheta ?? 0.45; vg.uniforms.aspecto.value = W / H; comp.addPass(vg);
    comp.addPass(new OutputPass());
    atual = { p, ...p, ...m, camera, comp, vg, bloom };
    return atual;
  };
  const blocos = blocosLegenda(PALAVRAS);
  window.frame = async (tl) => {
    const t = inicio + tl;
    const p = await montar(planos.find(x => t >= x.ini && t < x.fim) || planos[planos.length - 1]);
    p.mover(p.camera, t - p.ini, t, p); p.camera.updateProjectionMatrix();
    renderer.toneMappingExposure = p.exposicaoEm ? p.exposicaoEm(t) : (p.exposicao ?? 1.0);
    p.vg.uniforms.semente.value = (t * 37.13) % 100;
    p.comp.render();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(renderer.domElement, 0, 0);
    ctx.save(); ctx.scale(k, k);
    if (p.depois) p.depois(ctx, t - p.ini, t);
    if (!p.semLegenda) desenharLegenda(ctx, blocos, t, vermelha);
    ctx.restore();
    return out.toDataURL('image/jpeg', 0.93);
  };
  window.READY = true;
}

const _a = new THREE.Vector3(), _d = new THREE.Vector3();
/* câmera viva: avança até a distância encolher pelo zoom (%) com velocidade quase constante (começa já andando)
   e gira um pouco (pan em px de 1080x1920 no plano todo). zoom máximo +10% (regra da área segura). */
export function camViva(cam, u, { pos, alvo, mm, zoom = 6, pan = [0, 0], rolar = 0 }) {
  const w = 0.15 * u + 0.85 * (u - Math.sin(u * Math.PI * 2) * 0.04); /* quase linear */
  const s = Math.exp(Math.log(1 + Math.min(10, zoom) / 100) * w);
  _a.set(...alvo); _d.set(...pos).sub(_a); const d0 = _d.length();
  cam.position.copy(_a).addScaledVector(_d.normalize(), d0 / s);
  cam.fov = lente(mm); cam.up.set(0, 1, 0); cam.lookAt(_a);
  if (pan[0] || pan[1]) { const f = 960 / Math.tan(cam.fov * Math.PI / 360); cam.rotateY(-Math.atan(pan[0] * w / f)); cam.rotateX(Math.atan(pan[1] * w / f)); }
  if (rolar) cam.rotateZ(rolar);
}

/* plano: ini/fim em segundos do vídeo; base(ctx) -> { scene, visual } (cenário em cache); cam = opções de camViva.
   animar(b, t, tl, camera) roda depois da câmera. op.visual, op.sobre(b), op.plano (semLegenda, depois), op.mover. */
export function plano(ini, fim, base, cam, animar, op = {}) {
  return { ini, fim, ...(op.plano || {}),
    montar(ctx) {
      const b = base(ctx);
      const camera = new THREE.PerspectiveCamera(lente(cam.mm || 35), 9 / 16, cam.perto ?? 0.05, cam.longe ?? 500);
      return { ...(b.visual || {}), ...(op.visual || {}), scene: b.scene, sobre: op.sobre ? op.sobre(b) : undefined, camera,
        mover(c, tl, t) {
          const u = Math.min(1, Math.max(0, tl / (fim - ini)));
          if (op.mover) op.mover(c, tl, t, u, b); else camViva(c, u, cam);
          if (animar) animar(b, t, tl, c);
        } };
    } };
}

/* boca pela narração */
export function bocaNarracao(t, a = -1, b = 999) {
  if (t < a || t > b) return 0;
  for (const [, i, f] of PALAVRAS) if (t >= i && t <= f) { const u = (t - i) / Math.max(0.05, f - i); return 0.25 + 0.75 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((f - i) / 0.13)))); }
  return 0;
}
