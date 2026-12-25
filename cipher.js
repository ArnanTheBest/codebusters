/* Codebusters Arcade — cipher engine (2026–27 Division C cipher list) */
(function (G) {
'use strict';
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ES = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const P25 = 'ABCDEFGHIKLMNOPQRSTUVWXYZ', BAC = 'ABCDEFGHIKLMNOPQRSTUWXYZ';
const WORDS = () => G.CB_WORDS;

function rng(seed) { let a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
function shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const uniq = (s) => [...new Set(s)].join('');
const keyed = (kw, alpha) => uniq([...kw].filter(c => alpha.includes(c)).join('') + alpha);
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

function norm(t, es) {
  t = String(t).normalize('NFC').replace(/[‘’ʼ`´]/g, "'").replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-').replace(/…/g, '...').toUpperCase();
  if (es) t = t.replace(/Ñ/g, '\u0001');
  t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (es) t = t.replace(/\u0001/g, 'Ñ');
  return t.replace(/\s+/g, ' ').trim();
}
const lettersOf = (t, alpha) => [...t].filter(c => alpha.includes(c)).join('');
const ij = (s) => s.replace(/J/g, 'I');
const EQ = {
  same: (u, a) => u === a,
  ij: (u, a) => u === a || (a === 'I' && u === 'J') || (a === 'J' && u === 'I'),
  bacon: (u, a) => { const f = x => x === 'J' ? 'I' : x === 'V' ? 'U' : x; return !!u && f(u) === f(a); },
};

const EFREQ = { E: 12.7, T: 9.1, A: 8.2, O: 7.5, I: 7.0, N: 6.7, S: 6.3, H: 6.1, R: 6.0, D: 4.3, L: 4.0, C: 2.8, U: 2.8, M: 2.4, W: 2.4, F: 2.2, G: 2.0, Y: 2.0, P: 1.9, B: 1.5, V: 1.0, K: 0.8, J: 0.15, X: 0.15, Q: 0.1, Z: 0.07 };
const COMMON_EN = new Set('THE AND A I OF TO IS IN IT THAT BE YOU WAS FOR ARE ON AS WITH HIS HE AT BY THIS HAVE FROM OR NOT BUT ALL'.split(' '));
const COMMON_ES = new Set('DE LA QUE EL EN Y A LOS SE DEL LAS UN POR CON NO UNA SU PARA ES AL LO'.split(' '));
/* Higher = harder to crack: few giveaway short/common words, unusual letter mix, rare letters, long words. */
function hardness(t, es) {
  const alpha = es ? ES : AZ, words = norm(t, es).split(' ').map(w => lettersOf(w, alpha)).filter(Boolean);
  if (!words.length) return 0;
  const L = words.join(''), n = L.length;
  const shortF = words.filter(w => w.length <= 3).length / words.length;
  const common = words.filter(w => (es ? COMMON_ES : COMMON_EN).has(w)).length / words.length;
  const ones = words.filter(w => w.length === 1).length;
  let dev = 0;
  if (!es) { const cnt = {}; for (const c of L) cnt[c] = (cnt[c] || 0) + 1; for (const k in EFREQ) dev += Math.abs((cnt[k] || 0) / n * 100 - EFREQ[k]); }
  const rare = [...L].filter(c => 'JKQXZV'.includes(c)).length / n;
  return 3 * (1 - shortF) + 3 * (1 - common) + (es ? 0 : dev / 40) + 12 * rare + 0.4 * (n / words.length) - 0.5 * Math.min(ones, 3);
}
function prep(list, es) {
  return list.map(q => ({ t: q.t, a: q.a || 'Unknown', n: lettersOf(norm(q.t, es), es ? ES : AZ).length, h: hardness(q.t, es), th: themeOf(q.a) }));
}
let DIFF = 'hard';
function thresholds() {
  if (G.CB_HT) return G.CB_HT;
  const pct = (arr, p) => { const a = arr.map(q => q.h).sort((x, y) => x - y); return a[Math.floor(a.length * p)] || 0; };
  return (G.CB_HT = { en: [pct(G.CB_CORE, 0.5), pct(G.CB_CORE, 0.78)], es: [pct(G.CB_BANK_ES, 0.5), pct(G.CB_BANK_ES, 0.78)] });
}
function trimTo(q, hi, es) {
  const words = q.t.split(/\s+/); let out = [], n = 0;
  for (const w of words) { const k = lettersOf(norm(w, es), es ? ES : AZ).length; if (n + k > hi && out.length) break; out.push(w); n += k; }
  return { t: out.join(' '), a: q.a, n };
}
let KWOVR = null, KEY2 = null, CUSTOMQ = null, THEME = 'any';
const TH = {
  silly: 'ambrose bierce|groucho|yogi berra|will rogers|mark twain|oscar wilde|douglas adams|pratchett|seuss|roald dahl|lewis carroll|pangram|practice line|stengel|satchel|milne|silverstein|jim henson|bob ross|chesterton|rochefoucauld|lichtenberg|kenneth grahame|rogers',
  proverbs: 'proverb|refr|aesop',
  sports: 'lombardi|wooden|babe ruth|jordan|gretzky|ashe|owens|muhammad ali|hogan|rockne|thorpe|didrikson|jackie robinson|gehrig|pele|wilma rudolph|clemente|bruce lee|shackleton|amundsen|hillary|cousteau|earhart|lindbergh',
  science: 'einstein|newton|curie|sagan|galileo|tesla|edison|feynman|hawking|turing|lovelace|hopper|darwin|faraday|kelvin|rutherford|pasteur|maxwell|kepler|copernicus|bohr|planck|schrodinger|fermi|meitner|mcclintock|chien-shiung|hodgkin|noether|germain|ramanujan|euler|laplace|poincare|polya|erdos|neumann|alan kay|dijkstra|knuth|kernighan|torvalds|fred brooks|abelson|shannon|friedman|yardley|babbage|pascal|descartes|fermat|euclid|archimedes|pythagoras|hypatia|gauss|huxley|heisenberg|dirac|tyson|bill nye|goodall|rachel carson|rosalind|katherine johnson|jemison|sally ride|armstrong|aldrin|gagarin|tsiolkovsky|von braun|goddard|wright|graham bell|morse|hubble|salk|pauling|mendel|lavoisier|hooke|tycho|lamarr|maria mitchell|kettering|berners|papert|kamen|woodie flowers|buckminster|alhazen|khwarizmi|avicenna|lise|leonardo|hamilton',
  literature: 'shakespeare|austen|dickens|bronte|poe|conan doyle|verne|wells|kipling|stevenson|alcott|thoreau|emerson|whitman|dickinson|frost|sandburg|langston|hurston|melville|hawthorne|irving|mary shelley|bysshe|swift|alexander pope|samuel johnson|milton|keats|wordsworth|coleridge|byron|tolkien|c.s. lewis|asimov|clarke|bradbury|l\'engle|e.b. white|barrie|baum|burnett|beatrix|hugo|tolstoy|goethe|proust|camus|saint-exupery|gide|montaigne|voltaire|tagore|rumi|gibran|khayyam|angelou|cervantes|carlyle|ruskin|longfellow|bradstreet|stowe|andersen|homer|ovid|virgil|horace|juvenal|sophocles|aeschylus|euripides|machado|bécquer|becquer|calderón|quevedo|lope|gracián|sor juana|rosalía|mistral|rojas',
};
const THRE = Object.fromEntries(Object.entries(TH).map(([k, v]) => [k, new RegExp(v, 'i')]));
function themeOf(a) { a = a || ''; for (const k of ['silly', 'proverbs', 'sports', 'science', 'literature']) if (THRE[k].test(a)) return k; return 'inspire'; }
function pickQuote(r, lang, lo, hi, core) {
  if (CUSTOMQ) return CUSTOMQ;
  let src = lang === 'es' ? G.CB_BANK_ES : (core ? G.CB_CORE : G.CB_BANK_EN);
  if (THEME !== 'any' && lang !== 'es') { const th = src.filter(q => (q.th || themeOf(q.a)) === THEME); if (th.length >= 12) src = th; }
  let pool = src.filter(q => q.n >= lo && q.n <= hi);
  if (DIFF !== 'standard') {
    const th = thresholds()[lang === 'es' ? 'es' : 'en'][DIFF === 'expert' ? 1 : 0];
    let hard = pool.filter(q => q.h >= th);
    if (hard.length < 8) hard = src.filter(q => q.h >= th && q.n >= lo * 0.7 && q.n <= hi * 1.3);
    if (hard.length >= 4) pool = hard;
  }
  if (pool.length) return pick(r, pool);
  const longer = src.filter(q => q.n > hi);
  if (longer.length && lo <= hi) return trimTo(pick(r, longer), hi, lang === 'es');
  let q = pick(r, src), t = q.t, a = q.a, n = q.n, g = 0;
  while (n < lo && g++ < 6) { const q2 = pick(r, src); t += ' ' + q2.t; if (q2.a !== a) a += ' / ' + q2.a; n += q2.n; }
  return { t, a, n };
}
function comboES(r, lo) {
  if (CUSTOMQ) return CUSTOMQ;
  const shorts = G.CB_BANK_ES.filter(q => q.n < lo && q.a === 'Refrán');
  let parts = [], n = 0, g = 0;
  while (n < lo && g++ < 6) { const q = pick(r, shorts); if (parts.includes(q)) continue; parts.push(q); n += q.n; }
  return { t: parts.map(p => p.t).join(' '), a: 'Refranes', n };
}
const LEN = { short: [50, 85], medium: [85, 125], long: [125, 185] };
const lenR = (len, d) => LEN[len] || d;

function cellsFromText(text, alpha, enc) {
  const words = []; let w = [];
  for (const ch of text) {
    if (ch === ' ') { if (w.length) { words.push(w); w = []; } continue; }
    if (alpha.includes(ch)) w.push({ c: enc(ch), a: ch }); else w.push({ p: ch });
  }
  if (w.length) words.push(w);
  return words;
}
function cribWord(r, text, alpha, min) {
  const ws = [...new Set(text.split(' ').filter(w => !/'/.test(w)).map(w => lettersOf(w, alpha)).filter(w => w.length >= min))];
  return ws.length ? pick(r, ws) : null;
}
/* Rule: apart from Complete Columnar, a crib's place on the ciphertext must be identified.
   crib = { w: plaintext, at: first cell, n: number of cells }. */
const CRIB_UNIT = { bacon: 'groups', frac: 'letters', porta: 'letters', nihilist: 'numbers', checker: 'pairs', homo: 'numbers' };
function cribText(P) {
  const { w, at, n } = P.crib, u = CRIB_UNIT[P.type], ct = P.cells.slice(at, at + n).map(c => c.c).join(u === 'letters' ? '' : ' ');
  return w + (P.type === 'frac' ? ' is in the plaintext. Its Morse code falls under cipher ' : ' is the plaintext for cipher ') + u + ' ' + (at + 1) + '–' + (at + n) + ': ' + ct + '.';
}
function finish(P) {
  P.cells = []; for (const w of P.words) for (const c of w) if (c.a !== undefined && !c.p) P.cells.push(c);
  P.cells.forEach((c, i) => c.i = i);
  if (P.answer == null) P.answer = P.cells.map(c => c.a).join('');
  if (P.tol == null) P.tol = 2;
  if (!P.eq) P.eq = 'same';
  P.info = P.info || []; if (P.crib) P.info.push(['Crib', cribText(P)]);
  P.tags = P.tags || [];
  return P;
}

/* ---------- Monoalphabetic: Aristocrat / Patristocrat / Xenocrypt ---------- */
function makeSub(r, alpha, kind) {
  const n = alpha.length;
  if (kind === 'random') {
    for (;;) { const s = shuffle(r, [...alpha]); if (s.every((c, i) => c !== alpha[i])) { const map = {}; [...alpha].forEach((c, i) => map[c] = s[i]); return { map, kind }; } }
  }
  for (let t = 0; t < 300; t++) {
    const kw = KWOVR || pick(r, WORDS().KW), K = keyed(kw, alpha);
    const shifts = shuffle(r, [...Array(n).keys()].filter(s => kind !== 'K3' || s > 0));
    for (const s of shifts) {
      const map = {};
      for (let i = 0; i < n; i++) {
        if (kind === 'K1') map[K[i]] = alpha[(i + s) % n];
        else if (kind === 'K2') map[alpha[i]] = K[(i + s) % n];
        else map[K[i]] = K[(i + s) % n];
      }
      if (Object.keys(map).every(c => map[c] !== c)) return { map, kw, kind, shift: s };
    }
  }
  return makeSub(r, alpha, 'random');
}
function genSubst(r, o, kind, depth = 0) {
  const es = kind === 'xeno', alpha = es ? ES : AZ;
  let q;
  if (es) q = r() < (DIFF === 'standard' ? 0.55 : 0.2) ? comboES(r, 45) : pickQuote(r, 'es', 35, 130, false);
  else if (kind === 'patri') q = pickQuote(r, 'en', ...lenR(o.len, [65, 115]), o.core);
  else if (kind === 'timed') q = pickQuote(r, 'en', 70, 125, o.core);
  else q = pickQuote(r, 'en', ...lenR(o.len, [60, 145]), o.core);
  const text = norm(q.t, es);
  const divB = o.div === 'B';
  const choices = divB ? ['random', 'K1'] : kind === 'aristo' ? ['random', 'K1', 'K2', 'K3'] : ['random', 'K1', 'K2'];
  let ak = o.alpha;
  if (kind === 'timed') ak = 'random';
  else if (!choices.includes(ak)) ak = pick(r, choices);
  const PL = new Set(lettersOf(text, alpha));
  let S = null;
  for (let t = 0; t < 400; t++) {
    S = makeSub(r, alpha, ak);
    if (ak === 'random') break;
    const CL = new Set([...PL].map(c => S.map[c]));
    const ks = [...new Set(S.kw)];
    const ok = ak === 'K1' ? ks.every(c => PL.has(c)) : ak === 'K2' ? ks.every(c => CL.has(c)) : ks.every(c => PL.has(c) && CL.has(c));
    if (ok || KWOVR) break;
    if (divB) break;
    if (t === 399) { if (depth < 6) return genSubst(r, o, kind, depth + 1); ak = 'random'; S = makeSub(r, alpha, 'random'); }
  }
  const words = kind === 'patri'
    ? chunk([...lettersOf(text, alpha)].map(ch => ({ c: S.map[ch], a: ch })), 5)
    : cellsFromText(text, alpha, ch => S.map[ch]);
  for (const w of words) for (const c of w) if (c.a) c.k = c.c;
  const sol = {}; for (const p in S.map) sol[S.map[p]] = p;
  const info = [];
  return finish({
    type: kind, mode: 'sub', alpha, words, sol, quote: q, kw: ak === 'random' ? null : S.kw, kwAnswer: ak !== 'random' && !divB, alphaKind: ak, shift: S.shift,
    name: { aristo: 'Aristocrat', patri: 'Patristocrat', xeno: 'Xenocrypt', timed: 'Timed Aristocrat' }[kind],
    tags: [ak === 'random' ? 'Random alphabet' : ak + ' alphabet'].concat(es ? ['Spanish'] : []),
    base: { aristo: 250, timed: 200, patri: 450, xeno: 400 }[kind], par: { aristo: 420, timed: 600, patri: 780, xeno: 600 }[kind],
    intro: kind === 'patri' ? 'Substitution cipher with spaces and punctuation removed; letters are in groups of five. No letter stands for itself.'
      : kind === 'xeno' ? 'Spanish substitution cipher. The alphabet has 27 letters, including Ñ. Accents are dropped. No letter stands for itself.'
        : 'Substitution cipher with spaces and punctuation kept. No letter stands for itself.',
    info,
  });
}

/* ---------- Baconian ---------- */
function baconCode(ch) { const i = BAC.indexOf(ch === 'J' ? 'I' : ch === 'V' ? 'U' : ch); let s = ''; for (let b = 4; b >= 0; b--) s += (i >> b & 1) ? 'B' : 'A'; return s; }
function genBacon(r, o) {
  const q = pickQuote(r, 'en', 16, 34, o.core);
  const text = norm(q.t), L = lettersOf(text, AZ);
  const variant = pick(r, ['letters', 'letters', 'suits', 'shapes', 'arrows']);
  const FAM = { suits: [['♠︎', '♣︎'], ['♥︎', '♦︎']], shapes: [['●', '■', '▲'], ['○', '□', '△']], arrows: [['↑', '↗', '↖'], ['↓', '↘', '↙']] };
  let A, B;
  if (variant === 'letters') { const s = shuffle(r, [...AZ]); A = s.slice(0, 13); B = s.slice(13); }
  else { [A, B] = FAM[variant]; if (r() < 0.5) [A, B] = [B, A]; }
  const cells = [...L].map(ch => { const ab = baconCode(ch); const g = [...ab].map(x => pick(r, x === 'A' ? A : B)); return { c: g.join(''), g, a: ch, ab }; });
  const used = []; for (const c of cells) for (const s of c.g) if (!used.includes(s)) used.push(s);
  const info = []; let crib = null;
  if (variant === 'letters' || o.level === 'state') {
    const first = text.split(' ').map(w => lettersOf(w, AZ)).filter(Boolean)[0] || '';
    const w = first.length >= 4 ? first : L.slice(0, 5);
    crib = { w, at: 0, n: w.length };
  }
  return finish({
    type: 'bacon', name: 'Baconian', mode: 'cell', words: cells.map(c => [c]), quote: q, eq: 'same',
    tags: [variant === 'letters' ? 'Letter groups' : 'Symbol groups', '24-letter table'],
    base: variant === 'letters' ? 400 : 300, par: 480, info, crib,
    syms: used.sort((x, y) => x.localeCompare(y)), symA: A, variant,
    intro: 'Each plaintext letter is five symbols. Split the symbols into an A set and a B set, then read each group in the Baconian table (I/J and U/V share a code).',
  });
}

/* ---------- Fractionated Morse ---------- */
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
const UNMORSE = {}; for (const k in MORSE) UNMORSE[MORSE[k]] = k;
const TRIP = []; for (const a of '.-x') for (const b of '.-x') for (const c of '.-x') { const t = a + b + c; if (t !== 'xxx') TRIP.push(t); }
function fmDecode(m) {
  let out = '', cur = '', lastX = false;
  for (const s of m) {
    if (s === 'x') { if (cur) { out += cur.includes('?') ? '?' : (UNMORSE[cur] || '#'); cur = ''; } else if (lastX && out && out[out.length - 1] !== ' ') out += ' '; lastX = true; }
    else { cur += s; lastX = false; }
  }
  if (cur) out += cur.includes('?') ? '?' : (UNMORSE[cur] || '#');
  return out.trim();
}
function genFrac(r, o) {
  const q = pickQuote(r, 'en', ...lenR(o.len, [55, 105]).map((v, i) => i ? Math.min(v, 130) : v), o.core);
  const text = norm(q.t), ws = text.split(' ').map(w => lettersOf(w, AZ)).filter(Boolean);
  let m = ws.map(w => [...w].map(c => MORSE[c]).join('x')).join('xx'); while (m.length % 3) m += 'x';
  const kw = KWOVR || pick(r, WORDS().KW), K = keyed(kw, AZ);
  const cells = []; for (let i = 0; i < m.length; i += 3) { const t = m.slice(i, i + 3); const c = K[TRIP.indexOf(t)]; cells.push({ c, k: c, a: '', trip: t }); }
  const sol = {}; TRIP.forEach((t, i) => sol[K[i]] = t);
  const idxs = ws.map((w, i) => i).filter(i => ws[i].length >= 4 && (DIFF === 'standard' || ws[i].length <= 5));
  const wi = idxs.length ? pick(r, idxs) : 0;
  let crib = ws[wi].length >= 4 ? ws[wi] : ws.join('').slice(0, 4);
  if (DIFF === 'expert' && crib.length > 4) crib = crib.slice(0, 4);
  let mpos = 0; for (let i = 0; i < wi; i++) mpos += [...ws[i]].map(c => MORSE[c]).join('x').length + 2;
  const mlen = [...crib].map(c => MORSE[c]).join('x').length;
  const cFrom = Math.floor(mpos / 3) + 1, cTo = Math.floor((mpos + mlen - 1) / 3) + 1;
  return finish({
    type: 'frac', name: 'Fractionated Morse', mode: 'fm', words: chunk(cells, 5), sol, quote: q, kw, answer: ws.join(''),
    tags: ['Keyed alphabet', 'Crib ' + crib.length + ' letters'], base: 400, par: 900,
    crib: { w: crib, at: cFrom - 1, n: cTo - cFrom + 1 },
    intro: 'The message was turned into Morse (x between letters, xx between words), cut into triplets, and each triplet was swapped for a letter of a keyed alphabet. Type a triplet like .-x under each letter.',
  });
}

/* ---------- Cryptarithm ---------- */
function solveCrypta(W, given, limit) {
  const [A, B, C] = W, L = C.length; if (A.length > L || B.length > L) return [];
  const asg = {}, used = new Set(), out = [];
  for (const k in given) { asg[k] = given[k]; used.add(given[k]); }
  const lead = new Set([A[0], B[0], C[0]]);
  const at = (s, i) => i < s.length ? s[s.length - 1 - i] : null;
  const setL = (l, d) => { if (d === 0 && lead.has(l)) return false; asg[l] = d; used.add(d); return true; };
  const unset = (l) => { used.delete(asg[l]); delete asg[l]; };
  function col(i, carry) {
    if (out.length >= limit) return;
    if (i === L) { if (carry === 0) out.push(Object.assign({}, asg)); return; }
    const a = at(A, i), b = at(B, i), c = at(C, i);
    const free = [...new Set([a, b].filter(x => x && asg[x] === undefined))];
    (function rec(j) {
      if (out.length >= limit) return;
      if (j < free.length) { const l = free[j]; for (let d = 0; d < 10; d++) { if (used.has(d)) continue; if (!setL(l, d)) continue; rec(j + 1); unset(l); } return; }
      const s = (a ? asg[a] : 0) + (b ? asg[b] : 0) + carry, dc = s % 10, nc = (s / 10) | 0;
      if (asg[c] !== undefined) { if (asg[c] === dc) col(i + 1, nc); }
      else if (!used.has(dc) && setL(c, dc)) { col(i + 1, nc); unset(c); }
    })(0);
  }
  col(0, 0); return out;
}
function genCrypta(r, o) {
  const list = G.CB_CRYPTA.filter(x => !Object.keys(x[3]).length);
  const [A, B, C, given, opts] = pick(r, list.length ? list : G.CB_CRYPTA);
  const sol = solveCrypta([A, B, C], given, 2)[0];
  const words = shuffle(r, opts);
  const phrase = [words[0]]; for (const w of words.slice(1)) { if (phrase.join('').length + w.length <= 13 && !phrase.includes(w)) { phrase.push(w); break; } }
  const sub = r() < 0.35;
  const cells = phrase.map(w => [...w].map(ch => ({ c: String(sol[ch]), k: String(sol[ch]), a: ch })));
  const dsol = {}; for (const l in sol) dsol[String(sol[l])] = l;
  const letters = [...new Set(A + B + C)].sort();
  return finish({
    type: 'crypta', name: 'Cryptarithm', mode: 'sub', sol: dsol, words: cells, tol: 0, eq: 'same',
    lines: sub ? [C, B, A] : [A, B, C], op: sub ? '−' : '+', given, letters, csol: sol,
    quote: { t: phrase.join(' '), a: 'Cryptarithm' }, tags: ['Base 10', sub ? 'Subtraction' : 'Addition'], base: 350, par: 600,
    info: [],
    intro: 'Each letter is a different digit and no number starts with 0. Solve the equation, then use your digits to decode the numbers below into words.',
  });
}

/* ---------- Porta ---------- */
function portaEnc(p, k) { const pi = AZ.indexOf(p), ki = AZ.indexOf(k) >> 1; return pi < 13 ? AZ[13 + (pi + ki) % 13] : AZ[((pi - 13 - ki) % 13 + 13) % 13]; }
function genPorta(r, o) {
  const state = o.level === 'state';
  const q = pickQuote(r, 'en', ...lenR(o.len, [55, 110]), o.core);
  const L = lettersOf(norm(q.t), AZ);
  const kw = KWOVR || pick(r, WORDS().KW.filter(w => w.length >= 4 && w.length <= 7));
  const cells = [...L].map((ch, i) => ({ c: portaEnc(ch, kw[i % kw.length]), a: ch }));
  const info = []; let crib = null;
  if (state) { const w = L.slice(0, DIFF === 'standard' ? Math.max(4, kw.length + 1) : Math.max(3, kw.length)); crib = { w, at: 0, n: w.length }; }
  else info.push(['Keyword', kw]);
  return finish({
    type: 'porta', name: 'Porta', mode: 'cell', words: chunk(cells, 5), quote: q, kw: null, keyword: kw,
    tags: [state ? 'Cryptanalysis' : 'Key given', 'Period ' + (state ? '?' : kw.length)], base: state ? 450 : 250, par: state ? 900 : 600, info, crib,
    intro: 'Each letter of the repeating keyword picks one row of the Porta table. The table is its own inverse, so decoding uses the same row as encoding.',
  });
}

/* ---------- Complete Columnar ---------- */
function genColumnar(r, o) {
  const state = o.level === 'state';
  const n = DIFF === 'standard' ? (state ? ri(r, 5, 11) : ri(r, 4, 9)) : (state ? ri(r, 8, 11) : ri(r, 6, 9));
  const q = pickQuote(r, 'en', ...lenR(o.len, [50, 105]).map((v, i) => i ? Math.min(v, 130) : v), o.core);
  const text = norm(q.t), plain = lettersOf(text, AZ);
  let L = plain; while (L.length % n) L += 'X';
  const rows = L.length / n, order = shuffle(r, [...Array(n).keys()]);
  let cipher = ''; for (const col of order) for (let row = 0; row < rows; row++) cipher += L[row * n + col];
  const cl = Math.min(plain.length, state ? Math.max(3, n - 3) : n - 1);
  const starts = []; let pos = 0; for (const w of text.split(' ')) { const k = lettersOf(w, AZ).length; if (k && pos + cl <= plain.length) starts.push(pos); pos += k; }
  const st = starts.length ? pick(r, starts) : 0, crib = plain.slice(st, st + cl);
  const cells = [...plain].map(ch => ({ c: '', a: ch }));
  return finish({
    type: 'columnar', name: 'Complete Columnar', mode: 'cell', words: chunk(cells, 5), quote: q, cipher, n, rows, order,
    tags: ['Transposition', (state ? 'Up to 11' : 'Up to 9') + ' columns'], base: state ? 450 : 400, par: 900,
    info: [['Crib', 'The plaintext contains ' + crib + '.']],
    intro: 'The plaintext was written in rows under a keyword, then read off column by column in keyword order. Rebuild the grid and find the column order that shows the crib.',
  });
}

/* ---------- Polybius helpers, Nihilist, Checkerboard ---------- */
const sq25 = (kw) => keyed(ij(kw), P25);
const coord = (S, ch) => { const i = S.indexOf(ch === 'J' ? 'I' : ch); return (((i / 5) | 0) + 1) * 10 + (i % 5) + 1; };
function genNihilist(r, o) {
  const state = o.level === 'state';
  const q = pickQuote(r, 'en', ...lenR(o.len, [45, 100]).map((v, i) => i ? Math.min(v, 120) : v), o.core);
  const L = lettersOf(norm(q.t), AZ);
  const polyKW = KWOVR || pick(r, WORDS().KW), key = (KEY2 && KEY2.length >= 2 ? KEY2 : null) || pick(r, WORDS().KW.filter(w => w.length >= 3 && w.length <= 6 && w !== polyKW));
  const S = sq25(polyKW);
  const cells = [...L].map((ch, i) => ({ c: String(coord(S, ch) + coord(S, key[i % key.length])), a: ch }));
  const info = []; let crib = null;
  if (state) {
    const kl = key.length, lo = Math.max(3, kl - ri(r, 0, 2)), hi = Math.max(lo + 2, kl + ri(r, 0, 2));
    info.push(['Key length', 'The key is between ' + lo + ' and ' + hi + ' letters long.']);
    const w = L.slice(0, 2 * key.length); crib = { w, at: 0, n: w.length };
  }
  else { info.push(['Polybius keyword', polyKW]); info.push(['Key', key]); }
  return finish({
    type: 'nihilist', name: 'Nihilist', mode: 'cell', words: chunk(cells, 5), quote: q, eq: 'same', polyKW, key,
    tags: [state ? 'Cryptanalysis' : 'Keys given', '5×5 Polybius'], base: state ? 450 : 300, par: state ? 1000 : 720, info, crib,
    intro: 'Each number is a plaintext letter\'s Polybius coordinates (row then column) plus the coordinates of a key letter. Subtract the key, then look up the square. I and J share a cell.',
  });
}
function genChecker(r, o) {
  const state = o.level === 'state';
  const q = pickQuote(r, 'en', ...lenR(o.len, [45, 100]).map((v, i) => i ? Math.min(v, 120) : v), o.core);
  const text = norm(q.t), L = lettersOf(text, AZ);
  const polyKW = KWOVR || pick(r, WORDS().KW), rowW = pick(r, WORDS().ISO5);
  const colW = pick(r, WORDS().ISO5.filter(w => ![...w].some(c => rowW.includes(c))));
  const S = sq25(polyKW), enc = ch => { const i = S.indexOf(ch === 'J' ? 'I' : ch); return rowW[(i / 5) | 0] + colW[i % 5]; };
  const cells = [...L].map(ch => { const p = enc(ch); return { c: p, k: p, a: ch }; });
  const sol = {}; for (const ch of P25) sol[enc(ch)] = ch;
  const info = []; let crib = null;
  if (state) { let w = cribWord(r, ij(text), AZ, 5) || ij(L).slice(0, 5); if (DIFF !== 'standard') w = w.slice(0, 5); crib = { w, at: ij(L).indexOf(w), n: w.length }; }
  else info.push(['Polybius keyword', polyKW]);
  return finish({
    type: 'checker', name: 'Checkerboard', mode: 'sub', words: chunk(cells, 5), sol, quote: q, eq: 'same', ijTok: true, polyKW, rowW, colW,
    tags: [state ? 'Cryptanalysis' : 'Polybius key given', 'Two 5-letter keywords'], base: state ? 500 : 350, par: state ? 1000 : 720, info, crib,
    intro: 'A keyed 5×5 square labels its rows with one 5-letter word and its columns with another. Each plaintext letter becomes row letter + column letter. I and J share a cell.',
  });
}

/* ---------- Homophonic ---------- */
function genHomo(r, o) {
  const state = o.level === 'state';
  const q = pickQuote(r, 'en', ...lenR(o.len, [60, 120]), o.core);
  const text = norm(q.t), L = lettersOf(text, AZ);
  const kw = (KWOVR && new Set(KWOVR.replace(/J/g, 'I')).size === 4 && KWOVR.length === 4 ? KWOVR.replace(/J/g, 'I') : null) || pick(r, WORDS().ISO4), idx = ch => P25.indexOf(ch === 'J' ? 'I' : ch);
  const num = (b, ch) => 25 * b + 1 + ((idx(ch) - idx(kw[b])) % 25 + 25) % 25;
  const fmt = n => n === 100 ? '00' : String(n).padStart(2, '0');
  const cells = [...L].map(ch => { const b = ri(r, 0, 3), k = fmt(num(b, ch)); return { c: k, k, a: ch, band: b }; });
  const sol = {}; for (let b = 0; b < 4; b++) for (const ch of P25) sol[fmt(num(b, ch))] = ch;
  const info = []; let crib = null;
  if (state && r() < 0.5) {
    const bs = shuffle(r, [0, 1, 2, 3]).slice(0, 2).sort();
    info.push(['Given', bs.map(b => fmt(25 * b + 1) + '–' + fmt(25 * b + 25) + ' starts at ' + kw[b]).join('; ') + '.']);
  } else {
    let w = null, cAt = 0;
    const wl = shuffle(r, text.split(' ').filter(w => !/'/.test(w))); if (DIFF !== 'standard') wl.sort((a, b) => a.length - b.length);
    for (const x of wl) { const lw = lettersOf(x, AZ); if (lw.length < 4) continue; const at = L.indexOf(lw); if (at < 0) continue; const bands = new Set(cells.slice(at, at + lw.length).map(c => c.band)); if (bands.size >= 2) { w = lw; cAt = at; break; } }
    if (!w) { w = L.slice(0, 6); cAt = 0; }
    crib = { w, at: cAt, n: w.length };
  }
  return finish({
    type: 'homo', name: 'Homophonic', mode: 'sub', words: chunk(cells, 5), sol, quote: q, eq: 'same', ijTok: true, kw, hkw: kw,
    tags: ['4-letter keyword', 'Numbers 01–00'], base: 450, par: 900, info, crib,
    intro: 'Numbers 01–100 (100 is written 00) are four bands of 25. Each band runs through the 25-letter alphabet (I/J together) starting at one keyword letter. Every letter has four possible numbers.',
  });
}

/* ---------- Atbash & Caesar (Division B) ---------- */
function genShiftLike(r, o, kind) {
  const q = pickQuote(r, 'en', ...lenR(o.len, [55, 130]), o.core);
  const text = norm(q.t), map = {};
  const shift = kind === 'caesar' ? ri(r, 1, 25) : 0;
  for (let i = 0; i < 26; i++) map[AZ[i]] = kind === 'atbash' ? AZ[25 - i] : AZ[(i + shift) % 26];
  const words = cellsFromText(text, AZ, ch => map[ch]);
  for (const w of words) for (const c of w) if (c.a) c.k = c.c;
  const sol = {}; for (const p in map) sol[map[p]] = p;
  return finish({
    type: kind, name: kind === 'atbash' ? 'Atbash' : 'Caesar', mode: 'sub', alpha: AZ, words, sol, quote: q, shift,
    tags: [kind === 'atbash' ? 'A↔Z, B↔Y…' : 'Shift unknown'], base: 150, par: 300, info: [],
  });
}

const TYPES = [
  { id: 'aristo', name: 'Aristocrat', glyph: 'QZX' },
  { id: 'timed', name: 'Timed Aristocrat', glyph: '10:00' },
  { id: 'patri', name: 'Patristocrat', glyph: 'QZXVB' },
  { id: 'xeno', name: 'Xenocrypt', glyph: 'ÑAQ' },
  { id: 'bacon', name: 'Baconian', glyph: 'ABBAB' },
  { id: 'frac', name: 'Fractionated Morse', glyph: '.-x' },
  { id: 'crypta', name: 'Cryptarithm', glyph: 'AB+C' },
  { id: 'porta', name: 'Porta', glyph: 'AB·CD' },
  { id: 'columnar', name: 'Complete Columnar', glyph: '|||' },
  { id: 'nihilist', name: 'Nihilist', glyph: '45 67' },
  { id: 'checker', name: 'Checkerboard', glyph: 'BK·RT' },
  { id: 'homo', name: 'Homophonic', glyph: '07 58' },
  { id: 'atbash', name: 'Atbash', glyph: 'ZYX', div: 'B' },
  { id: 'caesar', name: 'Caesar', glyph: 'DEF', div: 'B' },
];
const GEN = {
  aristo: (r, o) => genSubst(r, o, 'aristo'), timed: (r, o) => genSubst(r, o, 'timed'), patri: (r, o) => genSubst(r, o, 'patri'),
  xeno: (r, o) => genSubst(r, o, 'xeno'), bacon: genBacon, frac: genFrac, crypta: genCrypta, porta: genPorta,
  columnar: genColumnar, nihilist: genNihilist, checker: genChecker, homo: genHomo,
  atbash: (r, o) => genShiftLike(r, o, 'atbash'), caesar: (r, o) => genShiftLike(r, o, 'caesar'),
};
function generate(type, seed, o) {
  const r = rng(seed);
  DIFF = o.diff || 'hard'; THEME = o.theme || 'any';
  const cu = o.custom || {};
  KWOVR = cu.kw ? lettersOf(norm(cu.kw), AZ) || null : null;
  KEY2 = cu.key2 ? lettersOf(norm(cu.key2), AZ) || null : null;
  CUSTOMQ = null;
  if (cu.text && cu.text.trim()) { const es = type === 'xeno'; const t = cu.text.trim(); CUSTOMQ = { t, a: (cu.author || '').trim() || 'Unknown', n: lettersOf(norm(t, es), es ? ES : AZ).length }; }
  if (type === 'mix') type = pick(r, TYPES.map(t => t.id));
  const P = GEN[type](r, o); P.seed = seed; P.level = o.level; P.type = P.type || type;
  if (P.quote) P.quote = { t: P.quote.t, a: P.quote.a };
  return P;
}

G.CB = { cribText, themeOf, hardness, AZ, ES, P25, BAC, rng, hash, norm, lettersOf, keyed, sq25, coord, portaEnc, baconCode, MORSE, TRIP, fmDecode, solveCrypta, EQ, prep, TYPES, generate, shuffle, pick };
})(typeof window !== 'undefined' ? window : globalThis);
