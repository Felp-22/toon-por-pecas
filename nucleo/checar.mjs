/* Checagem automática de um caso, antes de qualquer render [armadilhas novas da revisão de 16/12].
   node nucleo/checar.mjs pagina=casos/x/takes/t01.html [global=1] de=0 ate=146 [passo=0.2] [curva=casos/x/takes/cameras.js]
   - assunto fora do quadro: o que a narração nomeia (ASSUNTOS do caso) tem que estar com o centro na área útil;
   - assunto pequeno: altura na tela abaixo do mínimo do assunto (padrão 15 % da altura);
   - rótulos sobrepostos: caixas de rótulos visíveis no mesmo quadro não podem se cruzar nem invadir a faixa da legenda;
   - cabo em arco: cabo esticado demais, com laço para cima ou com vão maior que o permitido;
   - trancos: com curva=, a curva (export CAMERA: T -> {p, a}) é medida a 30 q/s por nucleo/curva.js.
   Sai com código 1 se achar algo. Amostragem: a cada `passo` segundos (dizer isso no relatório do Revisor). */
import path from 'node:path'; import url from 'node:url'; import { abrir, args } from './navegador.mjs'; import { medirTrancos } from './curva.js';
const a = args(); const de = +(a.de || 0), ate = +a.ate, passo = +(a.passo || 0.2), faixa = +(a.faixa || 0.62);
const util = { x0: 0.06, x1: 0.94, y0: 0.05, y1: +(a.base || 0.72) };
const falhas = {}; const marca = (tipo, T, info) => { const l = (falhas[tipo] = falhas[tipo] || []); const u = l[l.length - 1];
  if (u && T - u.ate <= passo * 1.5 && u.info === info) u.ate = T; else l.push({ de: T, ate: T, info }); };
const sobrepoe = (p, q) => { const ix = Math.min(p[0] + p[2], q[0] + q[2]) - Math.max(p[0], q[0]), iy = Math.min(p[1] + p[3], q[1] + q[3]) - Math.max(p[1], q[1]); return ix > 0 && iy > 0 ? (ix * iy) / Math.min(p[2] * p[3], q[2] * q[3]) : 0; };
let n = 0;
if (a.pagina) {
  const sufixo = a.global ? '&global=1' : ''; const { b, p } = await abrir(a.pagina + '', +(a.w || 270), +(a.h || 480), undefined, sufixo);
  for (let T = de; T <= ate + 1e-6; T += passo, n++) { const r = await p.evaluate(t => { window.frame(t); return window.checar ? window.checar(t) : null; }, T);
    if (!r) { console.log('a página não tem window.checar (ligarChecagem de nucleo/checagem.js)'); process.exit(2); }
    const Tt = +T.toFixed(2);
    for (const s of r.assuntos) { if (s.sumiu) { marca('assunto sumido', Tt, s.nome); continue; }
      if (s.dentro <= 0 || (s.dentro < 0.5 && (s.hv ?? 1) < 0.5) || s.cx < util.x0 || s.cx > util.x1 || s.cy < util.y0 || s.cy > util.y1) marca('assunto fora do quadro', Tt, s.nome);
      else if (!s.ponto && s.h < s.min) marca('assunto pequeno', Tt, `${s.nome} (<${Math.round(s.min * 100)}%)`); }
    const R = r.rotulos; for (let i = 0; i < R.length; i++) { if (R[i].caixa[1] + R[i].caixa[3] > faixa) marca('rótulo na faixa da legenda', Tt, R[i].txt);
      for (let j = i + 1; j < R.length; j++) if (sobrepoe(R[i].caixa, R[j].caixa) > 0.02) marca('rótulos sobrepostos', Tt, `${R[i].txt} x ${R[j].txt}`); }
    for (const c of r.cabos) if (c.razao > 1.4 || c.arco > 0.05 || c.vao > c.vaoMax) marca('cabo em arco ou esticado', Tt, `${c.nome} vão ${c.vao} razão ${c.razao} arco ${c.arco}`); }
  await b.close();
}
if (a.curva) { const m = await import(url.pathToFileURL(path.resolve(a.curva)).href); const r = medirTrancos(m.CAMERA, de, ate, { limite: +(a.limite || 25) });
  for (const t of r.trechos) (falhas['tranco de câmera'] = falhas['tranco de câmera'] || []).push({ de: +t.de.toFixed(2), ate: +t.ate.toFixed(2), info: `aceleração ${t.max.toFixed(0)}` });
  console.log('curva: aceleração máxima', r.maior.toFixed(1), '(limite', a.limite || 25, ')'); }
let total = 0; for (const [tipo, l] of Object.entries(falhas)) { total += l.length; console.log(`\n${tipo}: ${l.length} trecho(s)`); for (const f of l.slice(0, 25)) console.log(`  ${f.de}-${f.ate} s  ${f.info}`); }
console.log(`\n${n} quadros a cada ${passo} s;`, total ? `${total} trecho(s) com problema` : 'ok: nada encontrado'); process.exit(total ? 1 : 0);
