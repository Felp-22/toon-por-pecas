/* A luz do céu (levemente azulada) só ilumina, sem reflexo: senão cada amostra dela vira um pontinho branco no verniz. */
import * as THREE from 'three';
const c = THREE.ShaderChunk; const alvo = 'void RE_Direct_Physical( const in IncidentLight directLight,';
if (!c.lights_physical_pars_fragment.includes(alvo)) throw new Error('three mudou');
c.lights_physical_pars_fragment = c.lights_physical_pars_fragment
  .replace('reflectedLight.directSpecular += irradiance * BRDF_GGX', 'reflectedLight.directSpecular += step( directLight.color.b, directLight.color.r + 1e-5 ) * irradiance * BRDF_GGX')
  .replace('clearcoatSpecularDirect += ccIrradiance', 'clearcoatSpecularDirect += 0.0 * ccIrradiance');
