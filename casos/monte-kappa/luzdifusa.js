/* Só a primeira luz direcional (sol ou lua) faz brilho; a do céu apenas ilumina, senão cada amostra dela vira um pontinho branco. */
import * as THREE from 'three';
const c = THREE.ShaderChunk, troca = (n, a, b) => { if (!c[n].includes(a)) throw new Error('three mudou: ' + n); c[n] = c[n].replace(a, b); };
troca('lights_physical_pars_fragment', 'void RE_Direct_Physical(', 'float kEspec = 1.;\nvoid RE_Direct_Physical(');
troca('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX', 'reflectedLight.directSpecular += kEspec * irradiance * BRDF_GGX');
troca('lights_physical_pars_fragment', 'clearcoatSpecularDirect += ccIrradiance', 'clearcoatSpecularDirect += kEspec * .35 * ccIrradiance');
troca('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#if defined( STANDARD )\n kEspec = UNROLLED_LOOP_INDEX == 0 ? 1. : 0.;\n#endif\n');
