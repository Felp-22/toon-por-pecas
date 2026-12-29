/* Materiais do cenário: cada peça ganha veio, grão, mancha e relevo calculados no próprio ponto do mundo (em metros), e a cena parada é juntada por material.
   S(cor, tipo, {r,m,...})  tipos: reboco, azulejo, piso, taco, madeira, laca, inox, pano, plastico, barro, papel */
import { THREE } from '../../nucleo/core.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const RUIDO = `
varying vec3 vPm; varying vec3 vNm;
float hs(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return .5*vn(p)+.25*vn(p*2.03+7.1)+.15*vn(p*4.1+3.3)+.1*vn(p*8.3+1.7); }
vec2 plano(vec3 p,vec3 n){ vec3 a=abs(n); return a.y>a.x&&a.y>a.z?p.xz:(a.x>a.z?p.zy:p.xy); }
float grade(vec2 q,vec2 c,float j){ vec2 f=abs(fract(q/c)-.5)*c; vec2 d=c*.5-f; return smoothstep(j,j+.0035,min(d.x,d.y)); }
`;
/* cada tipo mexe em c (cor), rg (aspereza) e devolve a altura do relevo, em metros */
const TIPO = {
  reboco: `float a=fb(p*2.3),b=fb(p*31.); c*=.90+.2*a; c=mix(c,c*vec3(.80,.74,.70),.55*smoothstep(.45,.0,p.y+.25*(a-.5))); c*=1.-.10*smoothstep(.62,.8,fb(p*vec3(5.,1.1,5.)+9.)); rg=.93; alt=.0022*b+.0010*vn(p*150.);`,
  azulejo: `vec2 q=plano(p,n); vec2 cel=vec2(.15); float g=grade(q,cel,.0016); vec2 id=floor(q/cel),f=fract(q/cel)-.5; float t=hs(vec3(id,3.)); vec3 base=c*(.93+.09*t);
    vec2 af=abs(f); float flor=smoothstep(.02,.0,abs(length(af-.5)-.17)-.022)+smoothstep(.02,.0,length(vec2(f.x*f.x*6.-f.y*f.y*6.,f.x*f.y*12.))*.12+length(f)-.135)*step(.045,length(f)); float mol=step(.5,fract((id.x+id.y)*.5+.25)); vec3 tinta=vec3(uCor2);
    base=mix(base,tinta,clamp(flor,0.,1.)*.85*mol*(.8+.2*vn(p*90.))); vec3 rej=vec3(.60,.56,.50)*(.75+.5*fb(p*9.)); c=mix(rej,base,g); c*=1.-.16*smoothstep(.55,.8,fb(p*3.1+4.)); rg=mix(.95,.16+.18*fb(p*14.),g); alt=.0016*g+.0005*fb(p*6.)*g;`,
  piso: `vec2 q=plano(p,n); vec2 cel=vec2(.33); float g=grade(q+.07,cel,.0026); vec2 id=floor((q+.07)/cel); float t=hs(vec3(id,1.)); float mar=fb(vec3(q*7.,t*9.)),ve=smoothstep(.06,.0,abs(fb(vec3(q*4.,t*20.))-.5)); vec3 base=c*(.88+.16*t)*(.90+.2*mar)-ve*.05;
    vec3 rej=mix(vec3(.42,.34,.28),vec3(.20,.15,.13),smoothstep(.35,.65,fb(vec3(q*1.7,2.)))); c=mix(rej,base,g); float uso=fb(vec3(q*1.3,5.)); c*=1.-.17*smoothstep(.45,.75,uso); float risco=smoothstep(.012,.0,abs(fract(q.x*2.3+q.y*1.1+.3*vn(vec3(q*3.,1.)))-.5))*smoothstep(.62,.7,vn(vec3(q*6.,8.))); c-=.05*risco; rg=mix(.95,.26+.34*uso,g); alt=.0022*g+.0004*mar*g;`,
  taco: `vec2 q=plano(p,n); vec2 bl=floor(q/.28); float ch=mod(bl.x+bl.y,2.); vec2 k=ch>.5?q.yx:q; float it=floor(k.x/.07); float d=min(fract(k.x/.07),1.-fract(k.x/.07))*.07; vec2 fb2=fract(q/.28); float e=min(min(fb2.x,1.-fb2.x),min(fb2.y,1.-fb2.y))*.28; float g=smoothstep(.0008,.0032,min(d,e)); float t=hs(vec3(bl,it)); float ve=fb(vec3(k.x*60.,k.y*5.,t*40.)); c*=(.72+.42*t)*(.78+.4*ve); c=mix(vec3(.10,.05,.03),c,g); float uso=fb(vec3(q*1.6,2.)); rg=.28+.4*uso; alt=.0012*g+.0003*ve;`,
  madeira: `vec3 k=p*uVeio; float a=fb(k*vec3(1.)); float an=sin((a*9.+fb(k*.4)*6.)*6.283); c*=.80+.22*a+.09*an; c*=1.-.35*smoothstep(.74,.80,fb(k*2.3+5.)); rg=.42+.25*a; alt=.0005*an+.0006*fb(k*3.);`,
  laca: `float a=fb(p*3.),b=vn(p*120.); c*=.94+.12*a; c=mix(c,c*vec3(.74,.68,.62),.55*smoothstep(.62,.80,fb(p*vec3(7.,7.,7.)+2.))); rg=.34+.22*a; alt=.0003*b+.0006*fb(p*22.);`,
  inox: `float a=vn(vec3(p.x*8.,p.y*420.,p.z*8.)),b=fb(p*11.); c*=.86+.18*a+.10*b; rg=.24+.18*a+.16*b; alt=.00006*a;`,
  pano: `vec2 q=plano(p,n); float w=sin(q.x*1250.)*sin(q.y*1250.); float a=fb(p*7.),l=vn(p*240.); c*=.88+.18*a+.05*w+.06*l; rg=.95; alt=.0007*l+.0022*fb(p*15.);`,
  plastico: `float a=fb(p*9.); c*=.95+.09*a; rg=.36+.16*a; alt=.00025*vn(p*210.);`,
  barro: `float a=fb(p*10.),b=vn(vec3(p.x*3.,p.y*140.,p.z*3.)); c*=.80+.30*a+.06*b; c=mix(c,vec3(.93,.86,.78)*.8,.30*smoothstep(.6,.85,fb(p*6.+3.))); rg=.88; alt=.0009*b+.0010*a;`,
  granito: `float a=vn(p*260.),b=vn(p*170.+3.); c*=.9+.2*fb(p*30.); c=mix(c,vec3(.05),smoothstep(.62,.74,a)*.8); c=mix(c,vec3(.85),smoothstep(.72,.82,b)*.55); rg=.2+.2*fb(p*8.); alt=0.;`,
  papel: `c*=.95+.08*fb(p*20.); rg=.9; alt=.0002*vn(p*160.);`,
};
const cache = new Map();
export function S(cor, tipo = 'laca', o = {}) { const { veio = [1.6, 26, 26], cor2 = '#3d8f7a', forca = 1, ...mo } = o, k = cor + tipo + JSON.stringify(o, (a, b) => b?.isTexture ? b.uuid : b); if (cache.has(k)) return cache.get(k);
  const m = new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.6, ...mo }); m.userData.S = 1; if (tipo === 'inox') { m.metalness = mo.metalness ?? 0.85; }
  const uC = { value: new THREE.Color(cor2) }, uV = { value: new THREE.Vector3(...veio) };
  m.onBeforeCompile = s => { s.uniforms.uCor2 = uC; s.uniforms.uVeio = uV;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm; varying vec3 vNm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPm=position; vNm=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCor2; uniform vec3 uVeio;\n' + RUIDO + `void materia(vec3 p,vec3 n,inout vec3 c,out float rg,out float alt){ ${TIPO[tipo]} }\nfloat altG; float rgG;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 cc=diffuseColor.rgb; materia(vPm,normalize(vNm),cc,rgG,altG); diffuseColor.rgb=max(cc,vec3(0.)); }')
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=${mo.roughness != null ? 'roughness*mix(1.,rgG/.5,.45)' : 'rgG'};`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition); sx=-sx; sy=-sy; vec3 R1=cross(sy,normal),R2=cross(normal,sx); float det=dot(sx,R1); vec2 dh=vec2(dFdx(altG),dFdy(altG))*3.4*${(1.0 * forca).toFixed(2)}; vec3 gr=sign(det)*(dh.x*R1+dh.y*R2); normal=normalize(abs(det)*normal-gr); }`); };
  m.customProgramCacheKey = () => 'S' + tipo + forca + (mo.roughness != null ? 'r' : ''); cache.set(k, m); return m; }
/* junta o que está parado: menos desenhos por quadro. Quem tem userData.vivo (ou pai com ele) fica de fora */
export function assar(g) { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), L = new Map(), tira = []; const vai = o => { if (o.userData.vivo) return; if (o.isMesh && !Array.isArray(o.material) && !o.isInstancedMesh) { const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!L.has(k)) L.set(k, { m: o.material, c: o.castShadow, r: o.receiveShadow, G: [] }); const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); if (!q.attributes.uv) q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); const M = inv.clone().multiply(o.matrixWorld); q.applyMatrix4(M); if (M.determinant() < 0) { const P = q.attributes; for (const a of ['position', 'normal', 'uv']) { const A = P[a], n = A.itemSize; for (let i = 0; i < A.count; i += 3) for (let j = 0; j < n; j++) { const x = A.array[(i + 1) * n + j]; A.array[(i + 1) * n + j] = A.array[(i + 2) * n + j]; A.array[(i + 2) * n + j] = x; } } } L.get(k).G.push(q); tira.push(o); } o.children.slice().forEach(vai); };
  g.children.slice().forEach(vai); tira.forEach(o => { if (!o.children.length) o.parent.remove(o); else { o.geometry = new THREE.BufferGeometry(); o.visible = o.visible; } }); for (const { m, c, r, G } of L.values()) { const q = mergeGeometries(G); if (!q) throw new Error('assar: peças incompatíveis'); const o = new THREE.Mesh(q, m); o.castShadow = c; o.receiveShadow = r; g.add(o); } return g; }
