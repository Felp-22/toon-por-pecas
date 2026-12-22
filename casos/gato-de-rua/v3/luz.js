/* Palco com luz acumulada: cada quadro é a média de várias passadas, com o sol e o céu vindo de direções diferentes.
   Dá sombra macia, sombra de contato e bordas lisas sem depender de truque de tela. */
import * as THREE from 'three';
/* recorte ampliado para conferir detalhe: zoom=2&rx=.25&ry=.1 (não muda nada no render) */
const Z_ = new URLSearchParams(location.search), ZM = +(Z_.get('zoom') || 1), RX = +(Z_.get('rx') || 0), RY = +(Z_.get('ry') || 0);
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export function criarPalco3() {
  const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), AM = +(Q.get('am') || (H > 1000 ? 40 : 20));
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
  const op = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const A = new THREE.WebGLRenderTarget(W, H, { ...op, samples: 4 }), S = new THREE.WebGLRenderTarget(W, H, { ...op, type: THREE.FloatType, depthBuffer: false });
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tela.frustumCulled = false; const c2 = new THREE.Scene(); c2.add(tela);
  const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const soma = new THREE.ShaderMaterial({ uniforms: { t: { value: A.texture }, k: { value: 1 } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 u; void main(){ gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(6.))*k,1.); }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
  const fim = new THREE.ShaderMaterial({ uniforms: { t: { value: S.texture }, exp_: { value: 1 }, sat: { value: 1.12 }, tinta: { value: new THREE.Color(1, 1, 1) }, vin: { value: .16 } }, vertexShader: VS, depthTest: false,
    fragmentShader: `uniform sampler2D t; uniform float exp_, sat, vin; uniform vec3 tinta; varying vec2 u;
    vec3 curva(vec3 x){ vec3 a=min(x,vec3(.62)); vec3 b=max(x-.62,vec3(0.)); return a + .38*(1.-exp(-b/.38)); }
    void main(){ vec3 c=texture2D(t,u).rgb*exp_*tinta; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.); c=curva(c); vec2 q=u-.5; c*=1.-vin*smoothstep(.25,.85,length(q*vec2(.9,1.))); c=pow(c,vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; gl_FragColor=vec4(c,1.); }` });
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d'); const camera = new THREE.PerspectiveCamera(30, W / H, .03, 120);
  const passe = (m, alvo, limpa) => { tela.material = m; r.setRenderTarget(alvo); r.autoClear = limpa; r.render(c2, cam2); r.autoClear = true; };
  /* luzes: sol (disco), ceu (cúpula) e dentro (lâmpada da padaria) */
  const luzes = (scene) => {
    const mk = (n) => { const l = new THREE.DirectionalLight('#fff', 1); l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.bias = -.0004; l.shadow.normalBias = .006; l.shadow.radius = 1.5; scene.add(l, l.target); return l; };
    const sol = mk(2048), ceu = mk(1024), recorte = new THREE.DirectionalLight('#fff', 0), amb = new THREE.HemisphereLight('#fff', '#888', .3); scene.add(recorte, recorte.target, amb);
    const dentro = new THREE.SpotLight('#ffc36b', 0, 9, 1.15, .5, 1.2); dentro.castShadow = true; dentro.shadow.mapSize.set(1024, 1024); dentro.shadow.bias = -.002; dentro.shadow.normalBias = .01; dentro.shadow.camera.near = .1; scene.add(dentro, dentro.target);
    return { sol, ceu, recorte, amb, dentro };
  };
  /* amb = { sol:{dir,cor,int,disco}, ceu:{alto,baixo,int}, chao, recorte:{dir,cor,int}, dentro:{pos,alvo,int,cor}, foco:[x,y,z], raio, exp, sat, tinta, desfoque:{dist,abertura} } */
  function quadro(scene, L, a, depois, q = .92) {
    const F = new THREE.Vector3(...a.foco), Rr = a.raio; for (const l of [L.sol, L.ceu]) { Object.assign(l.shadow.camera, { left: -Rr, right: Rr, top: Rr, bottom: -Rr, near: .1, far: 24 }); l.shadow.camera.updateProjectionMatrix(); l.target.position.copy(F); }
    const sd = new THREE.Vector3(...a.sol.dir).normalize(), t1 = new THREE.Vector3(0, 1, 0).cross(sd).normalize(), t2 = sd.clone().cross(t1);
    L.recorte.color.set(a.recorte.cor); L.recorte.intensity = a.recorte.int; L.recorte.target.position.copy(F); L.recorte.position.copy(F).add(new THREE.Vector3(...a.recorte.dir).multiplyScalar(6));
    L.amb.color.set(a.ceu.alto); L.amb.groundColor.set(a.chao); L.amb.intensity = a.amb ?? .5; const c1 = new THREE.Color(a.ceu.alto), c0 = new THREE.Color(a.ceu.baixo);
    L.dentro.intensity = a.dentro ? a.dentro.int : 0; L.dentro.visible = !!(a.dentro && a.dentro.int > .001); const p0 = camera.position.clone(), q0 = camera.quaternion.clone(); const dx = new THREE.Vector3(1, 0, 0).applyQuaternion(q0), dy = new THREE.Vector3(0, 1, 0).applyQuaternion(q0), fr = new THREE.Vector3(0, 0, -1).applyQuaternion(q0);
    const vo = a.view || [0, 0]; r.setRenderTarget(S); r.setClearColor(0, 1); r.clear();
    for (let i = 0; i < AM; i++) {
      const h1 = (i + .5) / AM, h2 = halton(i + 1, 2), h3 = halton(i + 1, 3), h5 = halton(i + 1, 5), h7 = halton(i + 1, 7);
      const rr = Math.sqrt(h2) * (a.sol.disco ?? .06), an = h3 * 6.2832; L.sol.position.copy(F).addScaledVector(sd.clone().addScaledVector(t1, Math.cos(an) * rr).addScaledVector(t2, Math.sin(an) * rr).normalize(), 12); L.sol.color.set(a.sol.cor); L.sol.intensity = a.sol.int; L.sol.visible = a.sol.int > .001;
      const cy = .08 + .92 * Math.pow(h1, .8), sy = Math.sqrt(Math.max(0, 1 - cy * cy)), af = i * 2.39996; L.ceu.position.copy(F).add(new THREE.Vector3(Math.cos(af) * sy, cy, Math.sin(af) * sy).multiplyScalar(12)); L.ceu.color.copy(c0).lerp(c1, cy); L.ceu.intensity = a.ceu.int;
      if (a.dentro) { L.dentro.color.set(a.dentro.cor); L.dentro.position.set(...a.dentro.pos).add(new THREE.Vector3(h5 - .5, h7 - .5, h2 - .5).multiplyScalar(.35)); L.dentro.target.position.set(...a.dentro.alvo); }
      camera.setViewOffset(W * ZM, H * ZM, (vo[0] * W / 1080 + RX * W) * ZM + h5 - .5, (vo[1] * H / 1920 + RY * H) * ZM + h7 - .5, W, H); camera.position.copy(p0); camera.quaternion.copy(q0);
      if (a.desfoque) { const ab = a.desfoque.abertura * Math.sqrt(h3), g = h2 * 6.2832; camera.position.addScaledVector(dx, Math.cos(g) * ab).addScaledVector(dy, Math.sin(g) * ab); camera.lookAt(p0.clone().addScaledVector(fr, a.desfoque.dist)); }
      camera.updateMatrixWorld(true); r.setRenderTarget(A); r.render(scene, camera); soma.uniforms.k.value = 1 / AM; passe(soma, S, false);
    }
    camera.position.copy(p0); camera.quaternion.copy(q0); fim.uniforms.exp_.value = a.exp ?? 1; fim.uniforms.sat.value = a.sat ?? 1.12; fim.uniforms.tinta.value.set(a.tinta || '#ffffff'); fim.uniforms.vin.value = a.vin ?? .16; passe(fim, null, true);
    ctx.drawImage(r.domElement, 0, 0); if (depois) depois(ctx, W, H); return out.toDataURL('image/jpeg', q);
  }
  return { W, H, r, ctx, out, camera, luzes, quadro };
}
