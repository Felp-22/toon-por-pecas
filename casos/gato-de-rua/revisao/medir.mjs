/* mede caixas (bounding box) do gato, cabeça do gato e Mainha num instante */
import { abrir } from '../../../nucleo/navegador.mjs';
const { b } = await abrir('casos/gato-de-rua/takes/montagem.html', 270, 480);
const pg = (await b.pages()).at(-1);
for (const t of process.argv.slice(2).map(Number)) {
  const r = await pg.evaluate((t) => { window.frame(t); const D = window.DBG, B = (o) => { const x = new D.THREE.Box3().setFromObject(o); return [x.min.toArray().map(v => +v.toFixed(3)), x.max.toArray().map(v => +v.toFixed(3))]; };
    const hp = new D.THREE.Vector3(); D.gato.userData.cab.getWorldPosition(hp); const mp = new D.THREE.Vector3(); D.mae.userData.cab.getWorldPosition(mp);
    return { gato: B(D.gato), cabGato: hp.toArray().map(v => +v.toFixed(3)), mae: B(D.mae), cabMae: mp.toArray().map(v => +v.toFixed(3)), roda: B(D.roda), cam: D.camera.position.toArray().map(v => +v.toFixed(2)) }; }, t);
  console.log(t, JSON.stringify(r));
}
await b.close();
