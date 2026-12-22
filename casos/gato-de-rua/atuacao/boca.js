/* Boca por som. Recebe qualquer voz com tempo por letra e devolve, para cada instante, a forma da boca.
   voz = { letras: [[letra, inicio, fim], ...], fps, v: [volume 0..1] }   (feita por preparar_voz.py)
   const fala = trilhaBoca(voz); fala(t) -> { ab, larg, bico, aperta, lingF, dent, forma, voz }
   Não depende do three.js: serve para qualquer personagem. */
export const FORMAS = {
  A:  { ab: .80, larg: .040, bico: 0,   aperta: 0,  lingF: 0,  dent: 0 },
  E:  { ab: .42, larg: .049, bico: 0,   aperta: 0,  lingF: .1, dent: .3 },
  I:  { ab: .22, larg: .053, bico: 0,   aperta: 0,  lingF: .1, dent: .7 },
  O:  { ab: .56, larg: .025, bico: .6,  aperta: 0,  lingF: 0,  dent: 0 },
  U:  { ab: .27, larg: .016, bico: 1,   aperta: 0,  lingF: 0,  dent: 0 },
  M:  { ab: 0,   larg: .030, bico: .1,  aperta: 1,  lingF: 0,  dent: 0 },   /* M, B, P: fecha de verdade */
  F:  { ab: .11, larg: .040, bico: 0,   aperta: .55, lingF: 0, dent: 1 },   /* F, V: dente no lábio */
  L:  { ab: .32, larg: .038, bico: 0,   aperta: 0,  lingF: .8, dent: .2 },  /* L, T, D, N: língua em cima */
  S:  { ab: .14, larg: .046, bico: 0,   aperta: 0,  lingF: 0,  dent: 1 },   /* S, Z, Ç */
  X:  { ab: .20, larg: .026, bico: .7,  aperta: 0,  lingF: 0,  dent: .8 },  /* X, CH, J */
  K:  { ab: .30, larg: .036, bico: 0,   aperta: 0,  lingF: 0,  dent: 0 },   /* C, G, R: atrás da boca */
  _:  { ab: 0,   larg: .034, bico: 0,   aperta: 0,  lingF: 0,  dent: 0 },   /* repouso */
};
const CAMPOS = ['ab', 'larg', 'bico', 'aperta', 'lingF', 'dent']; const VOG = 'aeiouáàâãéêíóôõú', som = (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const ehV = (c) => !!c && VOG.includes(c);
/* letras -> sons, com as regras do português do Brasil que mudam a boca */
export function sons(letras) {
  const pal = []; let p = []; for (const [c, a, b] of letras) { const l = c.toLowerCase(); if (/[a-zà-ú]/.test(l)) p.push({ c: l, a, b }); else if (p.length) { pal.push(p); p = []; } } if (p.length) pal.push(p);
  const out = []; for (const w of pal) { const n = w.length, S = (i) => w[i]?.c; const tonico = w.findIndex(x => /[áâãéêíóôõú]/.test(x.c)); const nVog = w.filter(x => ehV(x.c)).length;
    for (let i = 0; i < n; i++) { const { c, a, b } = w[i], pr = S(i + 1), an = S(i - 1); let f = null, fim = b; const add = (F, extra = {}) => out.push({ f: F, a, b: fim, l: c, ...extra });
      if (ehV(c)) { const k = som(c); const ultima = i === n - 1 || (i === n - 2 && pr === 's'); if (c === 'u' && (an === 'q' || an === 'g') && /[eiéêí]/.test(pr || '')) continue; f = k.toUpperCase(); if (ultima && nVog > 1 && i !== tonico && !ehV(an)) { if (k === 'e') f = 'I'; if (k === 'o') f = 'U'; } if (n === 1 && c === 'e') f = 'I'; if (n === 1 && c === 'o') f = 'U'; if (ehV(an) && k === 'o' && ultima) f = 'U'; if (ehV(an) && k === 'e' && ultima) f = 'I'; add(f, { vogal: 1 }); continue; }
      if (c === 'h') continue;
      if ((c === 'm' || c === 'n') && ehV(an) && !ehV(pr) && pr !== 'h') { if (pr === 'p' || pr === 'b') continue; out.length && (out[out.length - 1].b = b); continue; } /* nasal: "sem", "um", "sento" */
      if ('mbp'.includes(c)) { add('M', { fecha: 1 }); continue; } if (c === 'f' || c === 'v') { add('F'); continue; }
      if (c === 'l' && !ehV(pr) && pr !== 'h') { add('U'); continue; } if (c === 'n' && pr === 'h') { fim = w[i + 1].b; add('I'); i++; continue; } if (c === 'l' && pr === 'h') { fim = w[i + 1].b; add('L'); i++; continue; } if ('ltdn'.includes(c)) { add('L'); continue; }
      if (c === 'c' && pr === 'h') { fim = w[i + 1].b; add('X'); i++; continue; } if (c === 'x' || c === 'j' || (c === 'g' && /[eiéêí]/.test(pr || ''))) { add('X'); continue; }
      if (c === 's' && pr === 's') { fim = w[i + 1].b; add('S'); i++; continue; } if ('szç'.includes(c) || (c === 'c' && /[eiéêí]/.test(pr || ''))) { add('S'); continue; } add('K'); } }
  return out;
}
const HZ = 120, ANTES = .035; /* a boca chega um pouco antes do som, como na vida real */
export function trilhaBoca(voz, { forca = 1 } = {}) {
  const ss = sons(voz.letras), fim = Math.max(ss.length ? ss[ss.length - 1].b : 0, voz.v ? voz.v.length / voz.fps : 0) + .5, N = Math.ceil(fim * HZ); const ord = voz.v ? [...voz.v].filter(x => x > .02).sort((a, b) => a - b) : []; const ref = ord.length ? ord[Math.floor(ord.length * .8)] : 1; const vol = (t) => { if (!voz.v) return 1; const x = t * voz.fps, i = Math.floor(x), g = (k) => voz.v[Math.max(0, Math.min(voz.v.length - 1, k))] || 0; return (g(i) + (g(i + 1) - g(i)) * (x - i)) / ref; };
  const alvo = Array.from({ length: N }, (_, i) => { const t = i / HZ + ANTES; const s = ss.find(s => t >= s.a && t < s.b); if (s) return s; /* buraco curto entre letras: segura a última forma; silêncio de verdade: repouso */ let u = null; for (const q of ss) { if (q.b <= t) u = q; else break; } return u && t - u.b < .07 ? u : null; });
  const cru = alvo.map((s, i) => { const F = FORMAS[s ? s.f : '_'], o = { ...F }; if (s && s.f !== 'M') { const k = Math.max(.55, Math.min(1.18, .5 + .6 * vol(i / HZ))); o.ab = F.ab * k * forca; if (voz.v) { const t = i / HZ, q = Math.max(vol(t), vol(t + .05), vol(t - .03)), e = Math.max(0, Math.min(1, (q - .03) / .1)); o.ab *= e; o.dent *= e; o.lingF *= e; } } return o; });
  const R = 5, W = Array.from({ length: 2 * R + 1 }, (_, k) => Math.exp(-((k - R) ** 2) / 9)); const sw = W.reduce((a, b) => a + b); const li = cru.map((_, i) => { const o = {}; for (const c of CAMPOS) { let s = 0; for (let k = -R; k <= R; k++) s += cru[Math.max(0, Math.min(N - 1, i + k))][c] * W[k + R]; o[c] = s / sw; } return o; });
  /* M, B e P mandam em tudo: platô fechado de pelo menos 75 ms, para aparecer em qualquer taxa de quadros */
  for (const s of ss) if (s.fecha) { const m = (s.a + s.b) / 2 - ANTES * .6, h = Math.max(.0375, (s.b - s.a) / 2 * .8), rampa = .05; for (let i = Math.max(0, Math.floor((m - h - rampa) * HZ)); i <= Math.min(N - 1, Math.ceil((m + h + rampa) * HZ)); i++) { const d = Math.abs(i / HZ - m); const k = d <= h + 1 / HZ ? 0 : Math.min(1, (d - h) / rampa); li[i].ab *= k; li[i].dent *= k; li[i].lingF *= k; li[i].aperta = Math.max(li[i].aperta, 1 - k); li[i].larg = li[i].larg * k + FORMAS.M.larg * (1 - k); } }
  const f = (t) => { const x = Math.max(0, Math.min(N - 1.001, t * HZ)), i = Math.floor(x), u = x - i, A = li[i], B = li[i + 1] || A, o = {}; for (const c of CAMPOS) o[c] = A[c] + (B[c] - A[c]) * u; o.forma = alvo[i] ? alvo[i].f : '_'; o.voz = voz.v ? Math.min(1.2, vol(t)) : +!!alvo[i]; return o; }; f.sons = ss; return f;
}
