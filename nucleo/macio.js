/* Modo macio: luz real, sombra suave, oclusão nos cantos, desfoque de lente, brilho e curva de filme.
   Uso no caso: MODO.macio = true (antes de criar peças) e criarPalcoMacio(). Nada aqui é de um caso só. */
import { THREE } from './core.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const mat = (u, fs, extra = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, ...extra });

export function criarPalcoMacio({ amostras = 4 } = {}) {
  const P = new URLSearchParams(location.search); const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = true;
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 900);
  const quad = new FullScreenQuad();
  /* alvos por tamanho (tela inteira e meia tela têm cada um o seu) */
  const jogos = new Map();
  function jogo(w, h) {
    const k = w + 'x' + h; if (jogos.has(k)) return jogos.get(k);
    const op = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    const cena = new THREE.WebGLRenderTarget(w, h, { ...op, depthBuffer: true, samples: amostras, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    const a = new THREE.WebGLRenderTarget(w, h, op), b = new THREE.WebGLRenderTarget(w, h, op);
    const ao1 = new THREE.WebGLRenderTarget(w, h, { ...op, type: THREE.UnsignedByteType }), ao2 = new THREE.WebGLRenderTarget(w, h, { ...op, type: THREE.UnsignedByteType });
    const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.25, 0.6, 1.1); bloom.setSize(w, h);
    const j = { w, h, cena, a, b, ao1, ao2, bloom }; jogos.set(k, j); return j;
  }
  const PROF = `uniform sampler2D tProf; uniform mat4 uInv; vec3 pos(vec2 uv){ float d = texture2D(tProf, uv).x; vec4 p = uInv * vec4(uv*2.0-1.0, d*2.0-1.0, 1.0); return p.xyz / p.w; }`;
  const mAO = mat({ tProf: { value: null }, uInv: { value: new THREE.Matrix4() }, uProj: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uRaio: { value: 0.2 }, uForca: { value: 1 } }, `
    varying vec2 vUv; ${PROF} uniform mat4 uProj; uniform vec2 uPx; uniform float uRaio, uForca;
    float ign(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      float d0 = texture2D(tProf, vUv).x; if (d0 >= 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec3 p = pos(vUv);
      vec3 r = pos(vUv+vec2(uPx.x,0.0))-p, l = p-pos(vUv-vec2(uPx.x,0.0)), u = pos(vUv+vec2(0.0,uPx.y))-p, b = p-pos(vUv-vec2(0.0,uPx.y));
      vec3 dx = abs(r.z)<abs(l.z)?r:l, dy = abs(u.z)<abs(b.z)?u:b; vec3 n = normalize(cross(dx,dy));
      float g = ign(gl_FragCoord.xy)*6.2831, oc = 0.0; float R = uRaio*max(1.0, -p.z*0.12);
      vec3 t = normalize(abs(n.y)<0.9?cross(n,vec3(0.0,1.0,0.0)):cross(n,vec3(1.0,0.0,0.0))), bt = cross(n,t);
      const int N = 28;
      for(int i=0;i<N;i++){ float f=(float(i)+0.5)/float(N); float a=float(i)*2.39996+g; float z=1.0-f*0.92; float s=sqrt(max(0.0,1.0-z*z));
        float k = mix(0.08,1.0,fract(float(i)*0.618+g*0.159)); vec3 q = p + (t*cos(a)*s+bt*sin(a)*s+n*z)*R*k*k + n*0.004*max(1.0,-p.z*0.3);
        vec4 c = uProj*vec4(q,1.0); vec2 uv=c.xy/c.w*0.5+0.5; if(uv.x<0.0||uv.x>1.0||uv.y<0.0||uv.y>1.0) continue;
        float zz = pos(uv).z; float dif = zz-q.z; oc += step(0.0,dif)*smoothstep(1.0,0.2,abs(p.z-zz)/(R*2.0)); }
      gl_FragColor = vec4(vec3(clamp(1.0-oc/float(N)*uForca,0.0,1.0)),1.0); }`);
  const mBlur = mat({ tAO: { value: null }, tProf: { value: null }, uDir: { value: new THREE.Vector2() }, uInv: { value: new THREE.Matrix4() } }, `
    varying vec2 vUv; ${PROF} uniform sampler2D tAO; uniform vec2 uDir;
    void main(){ float z0=pos(vUv).z; float s=0.0,w=0.0; for(int i=-8;i<=8;i++){ vec2 uv=vUv+uDir*float(i); float z=pos(uv).z; float k=exp(-float(i*i)/34.0)*step(abs(z-z0),0.05*max(1.0,-z0*0.25)); s+=texture2D(tAO,uv).r*k; w+=k; } gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.0); }`);
  const mComb = mat({ tCor: { value: null }, tAO: { value: null } }, `varying vec2 vUv; uniform sampler2D tCor,tAO; void main(){ vec3 c=texture2D(tCor,vUv).rgb; float a=texture2D(tAO,vUv).r; vec3 k=mix(vec3(a),vec3(1.0),clamp(c*0.22,0.0,0.6)); gl_FragColor=vec4(max(c,0.0)*k,1.0); }`);
  const mFoco = mat({ tCor: { value: null }, tProf: { value: null }, uInv: { value: new THREE.Matrix4() }, uFoco: { value: 2 }, uAbre: { value: 0 }, uMax: { value: 16 }, uPx: { value: new THREE.Vector2() } }, `
    varying vec2 vUv; ${PROF} uniform sampler2D tCor; uniform float uFoco,uAbre,uMax; uniform vec2 uPx;
    float coc(vec2 uv){ float z=-pos(uv).z; return clamp(uAbre*(1.0/uFoco-1.0/max(z,0.01)),-uMax,uMax); }
    void main(){ float c0=coc(vUv); vec3 s=min(texture2D(tCor,vUv).rgb,vec3(12.0)); float w=1.0;
      for(int i=1;i<72;i++){ float r=sqrt(float(i)/72.0)*uMax, a=float(i)*2.39996; vec2 uv=vUv+vec2(cos(a),sin(a))*r*uPx; float c=coc(uv);
        float raio = c>c0 ? min(abs(c),max(abs(c0),0.0)) : abs(c); float k=smoothstep(r-1.0,r+1.0,raio); s+=min(texture2D(tCor,uv).rgb,vec3(12.0))*k; w+=k; }
      gl_FragColor=vec4(s/w,1.0); }`);
  const mFim = mat({ tCor: { value: null }, uExp: { value: 1 }, uSat: { value: 1.08 }, uVin: { value: 0.22 }, uPx: { value: new THREE.Vector2() }, uNit: { value: 0.25 }, uTinta: { value: new THREE.Color(1, 1, 1) } }, `
    varying vec2 vUv; uniform sampler2D tCor; uniform float uExp,uSat,uVin,uNit; uniform vec2 uPx; uniform vec3 uTinta;
    vec3 filme(vec3 c){ mat3 a=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777); mat3 b=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602); c=a*c; c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081); return clamp(b*c,0.0,1.0); }
    void main(){ vec3 c=texture2D(tCor,vUv).rgb; vec3 v=(texture2D(tCor,vUv+vec2(uPx.x,0.0)).rgb+texture2D(tCor,vUv-vec2(uPx.x,0.0)).rgb+texture2D(tCor,vUv+vec2(0.0,uPx.y)).rgb+texture2D(tCor,vUv-vec2(0.0,uPx.y)).rgb)*0.25;
      c=max(vec3(0.0),c+clamp((c-v)*uNit,-0.15,0.15)); c*=uExp*uTinta/0.6; vec2 q=vUv-0.5; c*=1.0-uVin*smoothstep(0.25,0.85,length(q*vec2(0.9,1.0)));
      c=filme(c); float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,uSat); c=mix(c*12.92,1.055*pow(max(c,0.0),vec3(1.0/2.4))-0.055,step(0.0031308,c));
      c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/255.0; gl_FragColor=vec4(clamp(c,0.0,1.0),1.0); }`);
  const passo = (m, alvo) => { quad.material = m; renderer.setRenderTarget(alvo); quad.render(renderer); };
  /* desenha uma cena na região (x, y do canto de cima) da tela de saída */
  function quadro(scene, o = {}) {
    const w = o.w || W, h = o.h || H, j = jogo(w, h), px = new THREE.Vector2(1 / w, 1 / h), esc = h / (o.refH || 1920);
    renderer.setRenderTarget(j.cena); renderer.clear(); renderer.render(scene, camera);
    const prof = j.cena.depthTexture, inv = camera.projectionMatrixInverse; let cor = j.cena.texture;
    if ((o.ao ?? 1) > 0) {
      mAO.uniforms.tProf.value = prof; mAO.uniforms.uInv.value.copy(inv); mAO.uniforms.uProj.value.copy(camera.projectionMatrix); mAO.uniforms.uPx.value.copy(px); mAO.uniforms.uRaio.value = o.aoRaio ?? 0.16; mAO.uniforms.uForca.value = o.ao ?? 1; passo(mAO, j.ao1);
      mBlur.uniforms.tProf.value = prof; mBlur.uniforms.uInv.value.copy(inv); mBlur.uniforms.tAO.value = j.ao1.texture; mBlur.uniforms.uDir.value.set(px.x, 0); passo(mBlur, j.ao2);
      mBlur.uniforms.tAO.value = j.ao2.texture; mBlur.uniforms.uDir.value.set(0, px.y); passo(mBlur, j.ao1);
      mComb.uniforms.tCor.value = cor; mComb.uniforms.tAO.value = j.ao1.texture; passo(mComb, j.a); cor = j.a.texture;
    }
    if (o.abre) { mFoco.uniforms.tCor.value = cor; mFoco.uniforms.tProf.value = prof; mFoco.uniforms.uInv.value.copy(inv); mFoco.uniforms.uFoco.value = o.foco || 2; mFoco.uniforms.uAbre.value = o.abre * esc; mFoco.uniforms.uMax.value = (o.maxDesf || 16) * esc; mFoco.uniforms.uPx.value.copy(px); const d = cor === j.a.texture ? j.b : j.a; passo(mFoco, d); cor = d.texture; }
    if (cor === j.cena.texture) { mComb.uniforms.tCor.value = cor; mComb.uniforms.tAO.value = null; passo(mComb, j.a); cor = j.a.texture; }
    const alvo = cor === j.a.texture ? j.a : j.b; j.bloom.strength = o.brilho ?? 0.22; j.bloom.threshold = o.limiar ?? 1.3; j.bloom.radius = 0.55;
    if (j.bloom.strength > 0) j.bloom.render(renderer, null, alvo, 0, false);
    Object.assign(mFim.uniforms.uExp, { value: o.exp ?? 1 }); mFim.uniforms.uSat.value = o.sat ?? 1.08; mFim.uniforms.uVin.value = o.vinheta ?? 0.22; mFim.uniforms.uTinta.value.set(...(o.tinta || [1, 1, 1])); mFim.uniforms.tCor.value = alvo.texture; mFim.uniforms.uPx.value.copy(px);
    renderer.setRenderTarget(null); renderer.setViewport(0, H - h, w, h); renderer.setScissorTest(false); quad.material = mFim; quad.render(renderer); renderer.setViewport(0, 0, W, H);
    ctx.drawImage(renderer.domElement, 0, 0, w, h, o.x || 0, o.y || 0, w, h);
  }
  return { W, H, renderer, ctx, out, camera, quadro };
}

/* Ajuste único do palco para a área segura: encolhe a cena inteira (escala s) e leva o centro para cx, sem faixa vazia nas bordas. */
export function ajustarPalco(camera, W, H, p) {
  const k = W / 1080; camera.setViewOffset(W, H, W / 2 - p.cx * k / p.s, (p.yOrig - p.yDest / p.s) * k, W / p.s, H / p.s);
}

/* ruído 3D que se repete (R: ondas; G, B, A: bolhas em três tamanhos) */
let _ruido = null;
export function ruido3D(N = 64) {
  if (_ruido) return _ruido;
  let s = 1234567; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const grad = (f) => { const g = new Float32Array(f * f * f * 3); for (let i = 0; i < g.length; i += 3) { const a = r() * 6.2831, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); g[i] = Math.cos(a) * q; g[i + 1] = Math.sin(a) * q; g[i + 2] = z; } return g; };
  const perlin = (f, g) => (x, y, z) => { x *= f; y *= f; z *= f; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = x - X, b = y - Y, c = z - Z; const F = (t) => t * t * t * (t * (t * 6 - 15) + 10), u = F(a), v = F(b), w = F(c); let o = 0;
    for (let k = 0; k < 8; k++) { const i = k & 1, j = (k >> 1) & 1, l = k >> 2, q = (((X + i) % f) + ((Y + j) % f) * f + ((Z + l) % f) * f * f) * 3; o += (i ? u : 1 - u) * (j ? v : 1 - v) * (l ? w : 1 - w) * (g[q] * (a - i) + g[q + 1] * (b - j) + g[q + 2] * (c - l)); } return o; };
  const bolhas = (f) => { const p = new Float32Array(f * f * f * 3); for (let i = 0; i < p.length; i++) p[i] = r(); return (x, y, z) => { x *= f; y *= f; z *= f; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let m = 9; for (let l = -1; l < 2; l++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = (((X + i + f) % f) + ((Y + j + f) % f) * f + ((Z + l + f) % f) * f * f) * 3; const a = X + i + p[q] - x, b = Y + j + p[q + 1] - y, c = Z + l + p[q + 2] - z, d = a * a + b * b + c * c; if (d < m) m = d; } return 1 - Math.min(1, Math.sqrt(m)); }; };
  const p1 = perlin(4, grad(4)), p2 = perlin(8, grad(8)), p3 = perlin(16, grad(16)), b1 = bolhas(4), b2 = bolhas(8), b3 = bolhas(16);
  const d = new Uint8Array(N * N * N * 4); let q = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = x / N, b = y / N, c = z / N; d[q++] = 255 * Math.min(1, Math.max(0, 0.5 + 0.62 * (p1(a, b, c) + p2(a, b, c) * 0.5 + p3(a, b, c) * 0.25))); d[q++] = 255 * b1(a, b, c); d[q++] = 255 * b2(a, b, c); d[q++] = 255 * b3(a, b, c); }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return (_ruido = t);
}

/* Céu com nuvens de volume, calculado uma vez no começo e guardado em textura.
   janela: [azimute min, max, elevação min, max] em graus (azimute 0 = -z, 90 = +x). altura: da câmera; base/topo: da camada de nuvens (km). */
const CEU_FS = `
  precision highp float; precision highp sampler3D; varying vec2 vUv; uniform sampler3D tR; uniform vec4 uJan; uniform vec3 uSol; uniform float uAlt,uBase,uTopo,uCob,uEsc,uSem; uniform vec3 uZen,uHor,uChao,uCorSol; uniform float uPassos;
  float rm(float v,float a,float b,float c,float d){ return c+(v-a)*(d-c)/(b-a); }
  float dens(vec3 p, bool fino){ float h=(p.y-uBase)/(uTopo-uBase); if(h<0.0||h>1.0) return 0.0; vec3 q=p*uEsc+vec3(uSem,uSem*0.37,uSem*1.7);
    vec4 n=texture(tR,q*0.11); float w=n.g*0.62+n.b*0.26+n.a*0.12; float b=clamp(rm(n.r,w-1.0,1.0,0.0,1.0),0.0,1.0);
    float grande=texture(tR,q*0.023+0.31).r; float cob=clamp(uCob+(grande-0.5)*0.9,0.0,0.95);
    float perfil=smoothstep(0.0,0.10,h)*smoothstep(1.0,0.25+0.5*cob,h); float d=clamp(rm(b*perfil,1.0-cob,1.0,0.0,1.0),0.0,1.0)*cob;
    if(d>0.0&&fino){ vec4 m=texture(tR,q*0.47); float e=m.g*0.6+m.b*0.28+m.a*0.12; d=clamp(rm(d,mix(e,1.0-e,clamp(h*4.0,0.0,1.0))*0.28*0.9,1.0,0.0,1.0),0.0,1.0); vec4 mm=texture(tR,q*1.7); d=clamp(d-(1.0-mm.g)*0.035,0.0,1.0); }
    return d; }
  void main(){ float az=radians(mix(uJan.x,uJan.y,vUv.x)), el=radians(mix(uJan.z,uJan.w,vUv.y)); vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
    float mu=dot(d,uSol); float y=max(d.y,0.0); vec3 ceu=mix(uHor,uZen,pow(smoothstep(0.0,0.75,y),0.62)); ceu+=uCorSol*(0.10*pow(max(mu,0.0),6.0)+0.25*pow(max(mu,0.0),64.0)); ceu+=uCorSol*14.0*smoothstep(0.99955,0.9998,mu);
    if(d.y<0.0) ceu=mix(uHor,uChao,smoothstep(0.0,-0.10,d.y));
    float t0,t1; bool ok=true; if(uAlt<uBase){ if(d.y<0.004){ ok=false; } t0=(uBase-uAlt)/max(d.y,1e-4); t1=(uTopo-uAlt)/max(d.y,1e-4); } else if(uAlt>uTopo){ if(d.y>-0.004){ ok=false; } t0=(uTopo-uAlt)/min(d.y,-1e-4); t1=(uBase-uAlt)/min(d.y,-1e-4); } else { t0=0.0; t1= d.y>0.0?(uTopo-uAlt)/max(d.y,1e-3):(uBase-uAlt)/min(d.y,-1e-3); }
    vec3 L=vec3(0.0); float T=1.0, dist=0.0, pw=0.0;
    if(ok&&t0<60.0){ t1=min(t1,t0+14.0); float passo=(t1-t0)/uPassos; float t=t0+passo*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
      float fase=mix(0.7,1.0,0.0)+0.9*pow(max(mu,0.0),4.0);
      for(float i=0.0;i<uPassos;i++){ if(T<0.01) break; vec3 p=vec3(0.0,uAlt,0.0)+d*t; float s=dens(p,true); if(s>0.002){ float od=0.0; float lp=(uTopo-uBase)*0.055; vec3 lq=p; for(int k=0;k<6;k++){ lq+=uSol*lp; od+=dens(lq,k<3)*lp; lp*=1.55; }
            float h=(p.y-uBase)/(uTopo-uBase); float ex=s*passo*17.0; float luz=exp(-od*15.0)*0.85+exp(-od*3.2)*0.32; float po=1.0-exp(-s*9.0); vec3 am=mix(uHor*0.55,uZen*0.9+uHor*0.45,h);
            vec3 c=uCorSol*luz*fase*mix(0.75,1.0,po)*1.55+am*0.8; float a=1.0-exp(-ex); L+=T*a*c; dist+=T*a*t; pw+=T*a; T*=1.0-a; }
          t+=passo; } }
    if(pw>0.001){ dist/=pw; float nev=1.0-exp(-pow(dist/26.0,1.4)); L=mix(L,ceu*(1.0-T),nev); }
    gl_FragColor=vec4(ceu*T+L,1.0); }`;
export function criarCeu(renderer, o = {}) {
  const sol = new THREE.Vector3(...(o.sol || [0.5, 0.6, 0.6])).normalize();
  const u = { tR: { value: ruido3D() }, uJan: { value: new THREE.Vector4() }, uSol: { value: sol }, uAlt: { value: o.altura ?? 0 }, uBase: { value: o.base ?? 1.3 }, uTopo: { value: o.topo ?? 3.2 }, uCob: { value: o.cobertura ?? 0.42 }, uEsc: { value: o.escala ?? 1 }, uSem: { value: o.semente ?? 3.1 },
    uZen: { value: new THREE.Color(...(o.zenite || [0.09, 0.24, 0.62])) }, uHor: { value: new THREE.Color(...(o.horizonte || [0.62, 0.78, 0.95])) }, uChao: { value: new THREE.Color(...(o.chao || [0.22, 0.27, 0.13])) }, uCorSol: { value: new THREE.Color(...(o.corSol || [1.55, 1.42, 1.22])) }, uPassos: { value: o.passos ?? 120 } };
  const m = mat(u, CEU_FS), q = new FullScreenQuad(m);
  const assar = (w, h, jan, filtro) => { const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: filtro || THREE.LinearFilter, magFilter: THREE.LinearFilter }); u.uJan.value.set(...jan); renderer.setRenderTarget(rt); const L = 512; rt.scissorTest = true; for (let y = 0; y < h; y += L) for (let x = 0; x < w; x += L) { rt.scissor.set(x, y, L, L); renderer.setRenderTarget(rt); q.render(renderer); renderer.getContext().flush(); } rt.scissorTest = false; renderer.setRenderTarget(null); return rt; };
  const jan = o.janela || [-60, 60, -10, 60], res = o.res || [1600, 1600];
  const alta = assar(res[0], res[1], jan), baixa = assar(512, 256, [-180, 180, -90, 90]);
  /* cúpula: usa a janela nítida onde existe e a panorâmica no resto */
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { a: { value: alta.texture }, b: { value: baixa.texture }, j: { value: new THREE.Vector4(...jan) } },
    vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*10.0,1.0); gl_Position=p.xyww; }`,
    fragmentShader: `varying vec3 vD; uniform sampler2D a,b; uniform vec4 j; void main(){ vec3 d=normalize(vD); float az=degrees(atan(d.x,-d.z)), el=degrees(asin(clamp(d.y,-1.0,1.0))); vec2 q=vec2((az-j.x)/(j.y-j.x),(el-j.z)/(j.w-j.z)); vec3 lo=texture2D(b,vec2(az/360.0+0.5,el/180.0+0.5)).rgb; vec2 m=min(q,1.0-q); float k=smoothstep(0.0,0.04,min(m.x,m.y)); vec3 hi=texture2D(a,clamp(q,0.0,1.0)).rgb; gl_FragColor=vec4(mix(lo,hi,k),1.0); }` }));
  cupula.frustumCulled = false; cupula.renderOrder = -100; cupula.name = 'ceu';
  /* luz ambiente tirada do próprio céu (sem o disco do sol, que já é a luz direta) */
  const pm = new THREE.PMREMGenerator(renderer); const cenaEnv = new THREE.Scene(); const c2 = new THREE.Mesh(cupula.geometry, cupula.material.clone()); c2.material.uniforms.a.value = baixa.texture; c2.material.uniforms.b.value = baixa.texture; c2.material.uniforms.j.value = new THREE.Vector4(500, 501, 500, 501); c2.material.fragmentShader = cupula.material.fragmentShader.replace('gl_FragColor=vec4(mix(lo,hi,k),1.0)', 'gl_FragColor=vec4(min(lo,vec3(3.0)),1.0)'); c2.frustumCulled = false; cenaEnv.add(c2);
  const env = pm.fromScene(cenaEnv, 0.02, 0.1, 100).texture; pm.dispose();
  return { cupula, env, sol, alta };
}
/* ambiente de estúdio/galpão: caixas de luz sobre fundo escuro, para reflexos em metal e pintura */
export function ambienteInterno(renderer, luzes, fundo = [0.12, 0.13, 0.15], piso = [0.2, 0.2, 0.2]) {
  const s = new THREE.Scene(); const g = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(...fundo) }, b: { value: new THREE.Color(...piso) } }, vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'varying vec3 v; uniform vec3 a,b; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(-0.25,0.1,normalize(v).y)),1.0); }' })); s.add(g);
  for (const [p, t, c] of luzes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(...t), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); }
  const pm = new THREE.PMREMGenerator(renderer); const e = pm.fromScene(s, 0.01, 0.1, 100).texture; pm.dispose(); return e;
}
/* geometria varrida achatada (mecha, folha, fita): pontos, normal para fora em cada ponto, largura e espessura por fração do comprimento */
export function varredura(pts, normais, larg, esp, lados = 8) {
  const n = pts.length, pos = [], nor = [], uv = [], idx = [], T0 = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const u = i / (n - 1); T0.copy(pts[Math.min(n - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); N.copy(normais[i]).addScaledVector(T0, -normais[i].dot(T0)).normalize(); Bn.crossVectors(T0, N);
    const a = larg(u), b = esp(u); for (let j = 0; j <= lados; j++) { const an = j / lados * Math.PI * 2, c = Math.cos(an), s = Math.sin(an); pos.push(pts[i].x + Bn.x * c * a + N.x * s * b, pts[i].y + Bn.y * c * a + N.y * s * b, pts[i].z + Bn.z * c * a + N.z * s * b); const nx = c / a, ny = s / b, q = Math.hypot(nx, ny); nor.push((Bn.x * nx + N.x * ny) / q, (Bn.y * nx + N.y * ny) / q, (Bn.z * nx + N.z * ny) / q); uv.push(j / lados, u); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = a + lados + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
