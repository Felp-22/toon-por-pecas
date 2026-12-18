/* Motor de luz do caso: renderer físico (sombras macias, ACES), pós-processo (oclusão GTAO, bloom, vinheta, grão)
   e legenda por cima. Cada plano exporta { ini, fim, montar() -> { scene, camera, mover(cam, tl, t) } } com tempo do roteiro.
   A página define window.frame(t) e window.READY. t é o tempo local do trecho; o tempo do roteiro é ini + t. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import { FONTE, FONTE2 } from '../ditador-palmas/estilo.js';
import { PALAVRAS } from '../ditador-palmas/narracao.js';
import { blocosLegenda, desenharLegenda } from '../ditador-palmas/montagem.js';

/* lente em mm (full frame, lado maior 36 mm na vertical) -> campo de visão vertical */
export const lente = (mm) => 2 * Math.atan(18 / mm) * 180 / Math.PI;
export const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

const VinhetaGrao = {
  uniforms: { tDiffuse: { value: null }, forca: { value: 0.55 }, grao: { value: 0.035 }, semente: { value: 0 }, aspecto: { value: 9 / 16 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float forca, grao, semente, aspecto; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + semente) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = (vUv - 0.5) * vec2(aspecto, 1.0) * 1.6;
      float v = 1.0 - forca * smoothstep(0.35, 1.05, length(d)); c.rgb *= v;
      float n = (h(vUv * 1000.0) - 0.5) * grao; c.rgb += n * (0.3 + c.rgb); gl_FragColor = c; }`,
};

export async function iniciar(planos, { inicio = 0 } = {}) {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await carregarFonte(FONTE2.nome, FONTE2.url, FONTE2.peso);
  const P = new URLSearchParams(location.search); const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
  const k = W / 1080;
  const montados = [];
  for (const p of planos) {
    const m = await p.montar({ renderer, W, H });
    const camera = m.camera || new THREE.PerspectiveCamera(50, W / H, 0.05, 400); camera.aspect = W / H; camera.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(W, H);
    comp.addPass(new RenderPass(m.scene, camera));
    if (m.ao !== false) {
      const ao = new GTAOPass(m.scene, camera, W, H);
      ao.updateGtaoMaterial({ radius: m.aoRaio ?? 0.5, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 });
      ao.blendIntensity = m.ao ?? 0.85;
      /* os recortes 2D não entram no cálculo de oclusão (seriam retângulos) */
      const ov = ao.overrideVisibility.bind(ao);
      ao.overrideVisibility = () => { ov(); m.scene.traverse(o => { if (o.userData.recorte) o.visible = false; }); };
      comp.addPass(ao);
    }
    const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), m.bloom?.forca ?? 0.7, m.bloom?.raio ?? 0.55, m.bloom?.limiar ?? 1.0);
    comp.addPass(bloom);
    const vg = new ShaderPass(VinhetaGrao); vg.uniforms.forca.value = m.vinheta ?? 0.55; vg.uniforms.aspecto.value = W / H; comp.addPass(vg);
    comp.addPass(new OutputPass());
    montados.push({ ...p, ...m, camera, comp, vg });
  }
  const blocos = blocosLegenda(PALAVRAS);
  window.frame = (tl) => {
    const t = inicio + tl;
    const p = montados.find(x => t >= x.ini && t < x.fim) || montados[montados.length - 1];
    p.mover(p.camera, t - p.ini, t); p.camera.updateProjectionMatrix();
    p.vg.uniforms.semente.value = (t * 37.13) % 100;
    p.comp.render();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(renderer.domElement, 0, 0);
    ctx.save(); ctx.scale(k, k);
    if (p.depois) p.depois(ctx, t - p.ini, t);
    if (!p.semLegenda) desenharLegenda(ctx, blocos, t);
    ctx.restore();
    return out.toDataURL('image/jpeg', 0.93);
  };
  window.READY = true;
}

/* boca pela narração: abre nas palavras do intervalo */
export function bocaNarracao(t, a = -1, b = 999) {
  if (t < a || t > b) return 0;
  for (const [, i, f] of PALAVRAS) if (t >= i && t <= f) { const u = (t - i) / Math.max(0.05, f - i); return 0.25 + 0.75 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((f - i) / 0.13)))); }
  return 0;
}
