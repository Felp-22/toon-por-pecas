/* Motor de luz do Mao (copiado do ditador-luz e adaptado): renderer físico (sombras macias, ACES), pós-processo
   (bloom, vinheta, grão; oclusão GTAO desligada por causa da transparência dos recortes) e legenda por cima.
   Novidades: palco da área segura (escala 0,91, centro x 505, sobe 30 px) aplicado na projeção de todo plano,
   e câmera "molde": perfil por terço de um plano do Stálin, com zoom limitado a 1,1 e ponto do zoom na altura do chão. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import { FONTE, FONTE2, PALCO, TARJA, blocosLegenda, desenharLegenda, desenharTarja } from './legenda.js';
import { PALAVRAS } from './narracao.js';
import { MEDIDAS as MOLDE } from './molde_stalin.js';

export const lente = (mm) => 2 * Math.atan(18 / mm) * 180 / Math.PI;
export const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const VinhetaGrao = {
  uniforms: { tDiffuse: { value: null }, forca: { value: 0.55 }, grao: { value: 0.035 }, semente: { value: 0 }, aspecto: { value: 9 / 16 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float forca, grao, semente, aspecto; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + semente) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = (vUv - 0.5) * vec2(aspecto, 1.0) * 1.6;
      float v = 1.0 - forca * smoothstep(0.35, 1.05, length(d)); c.rgb *= v;
      float n = (h(vUv * 1000.0) - 0.5) * grao; c.rgb += n * (0.3 + c.rgb); gl_FragColor = c; }`,
};

/* matriz do palco (área segura), em coordenadas de tela normalizadas */
const PAL = new THREE.Matrix4().set(PALCO.s, 0, 0, (PALCO.cx - 540) / 540, 0, PALCO.s, 0, PALCO.sobe / 960, 0, 0, 1, 0, 0, 0, 0, 1);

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
    const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), m.bloom?.forca ?? 0.7, m.bloom?.raio ?? 0.55, m.bloom?.limiar ?? 1.0);
    comp.addPass(bloom);
    const vg = new ShaderPass(VinhetaGrao); vg.uniforms.forca.value = m.vinheta ?? 0.5; vg.uniforms.aspecto.value = W / H; comp.addPass(vg);
    comp.addPass(new OutputPass());
    atual = { p, ...p, ...m, camera, comp, vg, bloom, W, H };
    return atual;
  };
  const blocos = blocosLegenda(PALAVRAS);
  window.frame = async (tl) => {
    const t = inicio + tl;
    const p = await montar(planos.find(x => t >= x.ini && t < x.fim) || planos[planos.length - 1]);
    p.scene.userData.exposicao = undefined;
    p.mover(p.camera, t - p.ini, t, p); p.camera.updateProjectionMatrix();
    renderer.toneMappingExposure = p.scene.userData.exposicao ?? p.exposicao ?? 1.0;
    p.camera.projectionMatrix.premultiply(PAL); p.camera.projectionMatrixInverse.copy(p.camera.projectionMatrix).invert();
    p.vg.uniforms.semente.value = (t * 37.13) % 100;
    p.comp.render();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(renderer.domElement, 0, 0);
    ctx.save(); ctx.scale(k, k);
    if (p.depois) p.depois(ctx, t - p.ini, t);
    if (t < TARJA.ate) desenharTarja(ctx);
    if (!p.semLegenda) desenharLegenda(ctx, blocos, t);
    ctx.restore();
    return out.toDataURL('image/jpeg', 0.93);
  };
  window.READY = true;
}

/* fração acumulada do movimento em u (0..1) com a taxa de cada terço (molde medido no Stálin) */
export function acumulado(ter, u) {
  const a = ter.map(Math.abs), s = a[0] + a[1] + a[2] || 1; let c = 0;
  for (let i = 0; i < 3; i++) { const ini = i / 3, fim = (i + 1) / 3; if (u >= fim) c += a[i] / 3; else { c += a[i] * Math.max(0, u - ini); break; } }
  return c / (s / 3);
}

/* Câmera de cada plano.
   pos/alvo: câmera e ponto que ela mira. mm: lente. molde: número do plano do Stálin de onde vêm o zoom e o perfil por terço.
   zoom (%) troca o do molde; sempre limitado a ±10% (zoom máximo 1,1). O zoom é feito em volta do pivô de tela
   (padrão x 505, y 1300 = altura do chão dos personagens), então ninguém é empurrado para baixo.
   anda: [dx,dy,dz] em metros que a câmera e o alvo andam juntos no plano (paralaxe), com o mesmo perfil. */
const _a = new THREE.Vector3(), _p = new THREE.Vector3(), _t = new THREE.Vector3();
export function camMolde(cam, tl, D, { pos, alvo, mm = 35, molde = 5, zoom, pivo = [505, 1300], anda = [0, 0, 0], rolar = 0 }, W = 1080, H = 1920) {
  const M = MOLDE[String(molde)], u = clamp(tl / D);
  const Z = clamp(zoom ?? M.zoom, -10, 10), w = acumulado(M.zoom_ter, u);
  const s = Z >= 0 ? Math.pow(1 + Z / 100, w) : Math.pow(1 - Z / 100, 1 - w);
  _t.set(...anda).multiplyScalar(w);
  _p.set(...pos).add(_t); _a.set(...alvo).add(_t);
  cam.position.copy(_p); cam.up.set(0, 1, 0); cam.lookAt(_a); if (rolar) cam.rotateZ(rolar);
  cam.fov = lente(mm);
  const px = pivo[0] / 1080 * W, py = pivo[1] / 1920 * H, w2 = W / s, h2 = H / s;
  cam.setViewOffset(W, H, px - px / s, py - py / s, w2, h2);
}

/* plano: ini/fim em s do roteiro; base(ctx) -> { scene, atualizar?(cam,t), visual? } (cenário em cache, montado uma vez);
   cam = opções de camMolde ou função (c, tl, D) própria; animar(b, t, tl, cam) depois da câmera. op: semLegenda, depois, visual. */
/* gancho novo (fala 1 fixa, 18/12 noite): a abertura ficou 1,109 s mais longa; os planos a partir do S3 andam esse tanto
   e as animações recebem o tempo antigo (t - dz), então nada muda dentro deles. */
export const DESLOC = 0; /* 18/12 noite: o Felipe voltou ao gancho tradicional, os tempos voltaram aos originais */
export function plano(nome, ini, fim, base, cam, animar, op = {}) {
  const dz = ini >= 4.29 ? DESLOC : 0; ini += dz; fim += dz;
  const depois = op.depois && ((ctx, tl, t) => op.depois(ctx, tl, t - dz));
  return { nome, ini, fim, semLegenda: op.semLegenda, depois,
    montar(ctx) {
      const b = base(ctx);
      const camera = new THREE.PerspectiveCamera(lente(cam.mm || 35), 9 / 16, op.perto ?? 0.05, op.longe ?? 600);
      return { ...(b.visual || {}), ...(op.visual || {}), scene: b.scene, camera,
        mover(c, tl, t) {
          const D = fim - ini;
          if (typeof cam === 'function') cam(c, tl, D, ctx.W, ctx.H); else camMolde(c, tl, D, cam, ctx.W, ctx.H);
          c.updateMatrixWorld();
          if (animar) animar(b, t - dz, tl, c);
          if (b.atualizar) b.atualizar(c, t - dz, tl);
        } };
    } };
}
