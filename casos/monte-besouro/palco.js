/* Palco com acúmulo: cada quadro é a média de N desenhos com o tempo, a lente e as luzes
   levemente deslocados. Dá desfoque de movimento, foco, sombra macia e bordas lisas de uma vez. */
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

const fr = (x) => x - Math.floor(x);
export function criarPalco() {
  const P = new URLSearchParams(location.search);
  const W = +(P.get('w') || 540), H = +(P.get('h') || 960), N = +(P.get('n') || 20);
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const opt = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const amostra = new THREE.WebGLRenderTarget(W, H, { ...opt, depthBuffer: true });
  const soma = new THREE.WebGLRenderTarget(W, H, { ...opt, type: THREE.FloatType, depthBuffer: false });
  const vert = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const mSoma = new THREE.ShaderMaterial({
    uniforms: { t: { value: amostra.texture }, k: { value: 1 / N } }, vertexShader: vert,
    fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 vUv; void main(){ gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(6.))*k,1.); }',
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
  const mFim = new THREE.ShaderMaterial({
    uniforms: { t: { value: soma.texture }, vhs: { value: 0 }, tempo: { value: 0 }, vin: { value: 1 }, exp: { value: 1 } }, vertexShader: vert,
    fragmentShader: `uniform sampler2D t; uniform float vhs,tempo,vin,exp; varying vec2 vUv;
      float h(float n){ return fract(sin(n*91.7)*43758.5); }
      vec3 neutro(vec3 c){ const float s=.76,d=.15; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o;
        float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float q=1.-s; float n=1.-q*q/(p+q-s); c*=n/p; float g=1.-1./(d*(p-n)+1.); return mix(c,vec3(n),g); }
      vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
      void main(){ vec2 u=vUv; float f=floor(tempo*30.);
        if(vhs>0.){ float l=floor(u.y*150.); float g=step(.80,h(l+f*7.)); u.x+=vhs*(g*(h(l*3.+f)-.5)*.10+sin(u.y*40.+f)*.003); }
        vec3 c=texture2D(t,u).rgb;
        if(vhs>0.){ c.r=mix(c.r,texture2D(t,u+vec2(.007,0.)).r,vhs); c.b=mix(c.b,texture2D(t,u-vec2(.007,0.)).b,vhs); }
        c=srgb(neutro(c*exp));
        float b=dot(c,vec3(.3,.59,.11)); c=mix(vec3(b),c,1.06)*vec3(.998,1.,1.018);
        if(vhs>0.){ float faixa=smoothstep(.10,.0,abs(fract(u.y*1.0+f*.137)-.5)); c+=vhs*(faixa*.20+.07); c*=1.-vhs*.12*step(.5,fract(u.y*160.)); c=mix(c,c*vec3(.93,.99,1.08),vhs); }
        vec2 q=(vUv-.5)*vec2(.85,1.); c*=1.-vin*.22*smoothstep(.18,.62,dot(q,q)*1.9);
        c+=(h(dot(gl_FragCoord.xy,vec2(.071,.113))+f)-.5)*.008;
        gl_FragColor=vec4(c,1.); }`, depthTest: false, depthWrite: false });
  const qSoma = new FullScreenQuad(mSoma), qFim = new FullScreenQuad(mFim);
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
  const ctx = out.getContext('2d');
  const camera = new THREE.PerspectiveCamera(32, W / H, 0.08, 2600);
  const dir = new THREE.Vector3(), up = new THREE.Vector3(), lado = new THREE.Vector3(), base = new THREE.Vector3();

  /* cena.montar(t) posiciona tudo e devolve a câmera {pos,alvo,up,fov,foco,lente}; cena.luzes(a,b) desloca as luzes */
  function quadro(cena, t, { fps = 30, obturador = 0.5, amostras = N } = {}) {
    const fx = cena.efeitos(t); obturador *= fx.obt ?? 1; amostras = Math.round(amostras * (fx.am ?? 1));
    mSoma.uniforms.k.value = 1 / amostras;
    renderer.setRenderTarget(soma); renderer.setClearColor(0, 0); renderer.clear();
    renderer.autoClear = true;
    for (let i = 0; i < amostras; i++) {
      const dt = (fr((i + .5) * .61803399) - 0.5) * obturador / fps;
      const c = cena.montar(Math.max(0, t + dt));
      const a = halton(i + 1, 2), b = halton(i + 1, 3), e = (i + .5) / amostras, g = fr(i * .38196601);
      camera.fov = c.fov; camera.up.copy(c.up);
      base.copy(c.pos); dir.copy(c.alvo).sub(c.pos).normalize(); lado.crossVectors(dir, c.up).normalize(); up.crossVectors(lado, dir);
      const r = c.lente * Math.sqrt(e), th = g * Math.PI * 2;
      camera.position.copy(base).addScaledVector(lado, r * Math.cos(th)).addScaledVector(up, r * Math.sin(th));
      camera.lookAt(c.alvo);
      camera.setViewOffset(W, H, a - 0.5 + W * c.dx, b - 0.5 + H * c.dy, W, H); camera.updateProjectionMatrix();
      cena.luzes(fr(i * .75487767), fr(i * .56984029), fr(i * .38196601 + .37), fr((i + .5) * .61803399 + .21), c);
      renderer.setRenderTarget(amostra); renderer.render(cena.scene, camera);
      renderer.autoClear = false; renderer.setRenderTarget(soma); qSoma.render(renderer); renderer.autoClear = true;
    }
    mFim.uniforms.vhs.value = fx.vhs || 0; mFim.uniforms.tempo.value = t; mFim.uniforms.vin.value = fx.vin ?? 1; mFim.uniforms.exp.value = fx.exp ?? 1;
    renderer.setRenderTarget(null); qFim.render(renderer);
    ctx.drawImage(renderer.domElement, 0, 0);
    cena.sobrepor(ctx, W, H, t);
    return out;
  }
  return { W, H, N, renderer, ctx, out, camera, quadro };
}
