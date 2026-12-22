/* Olho com pálpebras: globo pintado (pupila grande e simples) e duas pálpebras de verdade, com borda grossa, na mesma pintura da pele. */
import { THREE } from './escultor.js';
const G = Math.PI / 180;
export class Olho extends THREE.Group {
  /* c: centro no rosto; r: raios; giro: para fora; peleMat: material da cabeça; cor: cor do globo */
  constructor(c, r, giro, peleMat, { cor = '#ffd23a', cor2 = '#ff9d1e', limInf = -40, esp = 1.07, lado = 1 } = {}) {
    super(); this.c = c; this.r = r; this.lado = lado; this.limInf = limInf; this.giro = giro; this.esp = esp; this.position.set(...c); this.rotation.y = giro;
    this.u = { uG: { value: new THREE.Vector2() }, uP: { value: new THREE.Vector2(.3, .45) }, uC: { value: new THREE.Color(cor) }, uD: { value: new THREE.Color(cor2) }, uL: { value: 0 } };
    const m = new THREE.MeshPhysicalMaterial({ roughness: .55 });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN0=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN0; uniform vec2 uG,uP; uniform vec3 uC,uD;\nfloat bq(float d){ float w=max(fwidth(d),1e-6); return smoothstep(w,-w,d); }')
        .replace('#include <color_fragment>', `#include <color_fragment>\nfloat bri=0.; { vec2 q=vN0.xy-uG; vec3 c=mix(uC,uD,smoothstep(.1,.95,length(vN0.xy*vec2(.8,1.)))*.75); float d=length(q/uP)-1.; float pu=bq(d*min(uP.x,uP.y)); if(vN0.z<0.) pu=0.; c=mix(c,vec3(.012,.01,.016),pu);
          vec2 b=vN0.xy-uG*.75-vec2(-.2,.26); bri=bq(length(b)-.15)*step(0.,vN0.z); vec2 b2=vN0.xy-uG*.75-vec2(.2,-.24); bri=max(bri,.65*bq(length(b2)-.06)*step(0.,vN0.z)); diffuseColor.rgb=mix(c,vec3(1.),bri); }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.55)*bri + diffuseColor.rgb*.10;'); };
    this.globo = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), m); this.globo.scale.set(...r); this.globo.receiveShadow = true; this.globo.castShadow = false; this.add(this.globo);
    this.NA = 40; this.NE = 16; this.sup = this._tampa(peleMat); this.inf = this._tampa(peleMat); this.add(this.sup, this.inf);
  }
  _tampa(mat) {
    const nv = (this.NA + 1) * (this.NE + 6), g = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3], ['aRep', 3], ['aTag', 4], ['aSub', 1]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(nv * k), k)); this.mat_ = mat; const mm = mat; const id = []; const w = this.NE + 6;
    for (let i = 0; i < this.NA; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + w; id.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(id); const m = new THREE.Mesh(g, mm); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; return m;
  }
  _faz(mesh, cima, borda) {
    const P = mesh.geometry.attributes, w = this.NE + 6, R = this.esp, [rx, ry, rz] = this.r; const cg = Math.cos(this.giro), sg = Math.sin(this.giro); const tl = this.globo.rotation.z;
    for (let i = 0; i <= this.NA; i++) { const al = (i / this.NA * 2 - 1) * 112 * G * (cima ? 1 : -1), e = borda(al) - (cima ? 26 : -26) * Math.cos(al); const topo = cima ? 89 : -89;
      for (let j = 0; j < w; j++) { let el, rr = R, ink = 0; if (j < this.NE) el = topo + (e - topo) * (j / (this.NE - 1)); else { const s = cima ? -1 : 1; const T = [[-2.5, R + .02, 0], [0, R + .032, .2], [2.6, R + .03, 1], [4.8, R + .008, 1], [5.6, R - .03, 1], [5.6, .97, 1]][j - this.NE]; el = e + s * T[0]; rr = T[1] + (cima && j < w - 2 ? .02 * this.fch_ : 0); ink = Math.max(T[2], j >= this.NE + 1 ? this.fch_ : 0); }
        const ce = Math.cos(el * G), Y0 = Math.sin(el * G), Z0 = Math.cos(al) * ce, tp = (cima ? 1 : -1) * 26 * G, cT = Math.cos(tp), sT = Math.sin(tp); const x = Math.sin(al) * ce * rr * rx, y = (Y0 * cT + Z0 * sT) * rr * ry, z = (Z0 * cT - Y0 * sT) * rr * rz; const k = i * w + j; P.position.setXYZ(k, x, y, z);
        P.aRep.setXYZ(k, this.c[0] + x * cg + z * sg, this.c[1] + y, this.c[2] - x * sg + z * cg); P.aTag.setXYZW(k, ink, 0, 0, 0); P.aSub.setX(k, -.01); } }
    for (const k of ['position', 'aRep', 'aTag', 'aSub']) P[k].needsUpdate = true; mesh.geometry.computeVertexNormals();
  }
  /* o: { sup, inf (graus da borda), inc (+ = bravo), cur (arco da borda), olhar:[x,y], pup:[l,a] } */
  pose(o) {
    const L = this.lado, inf = o.inf ?? -58, sup = Math.max(o.sup ?? 45, inf + 1), inc = o.inc || 0, cur = o.cur || 0; const lim = (x) => Math.max(-86, Math.min(86, x)); const fch = Math.min(1, (sup - inf) / 14); this.fch_ = Math.max(0, 1 - fch * 1.6);
    const bi = (al) => lim(inf + (o.curI || 0) * Math.cos(al) + cur * (1 - fch) * Math.cos(al)); const bs = (al) => Math.max(bi(al) + 1, lim(sup - inc * L * Math.sin(al) + cur * Math.cos(al)));
    this.sup.visible = sup < 72; this.inf.visible = inf > this.limInf; this._faz(this.sup, true, bs); this._faz(this.inf, false, bi); const s = Math.sin(this.giro); this.u.uG.value.set(o.olhar[0] - s * .62, o.olhar[1]); this.u.uP.value.set(...(o.pup || [.3, .45]));
  }
}
