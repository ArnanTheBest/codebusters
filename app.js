/* Codebusters Practice — UI */
{
const CB = window.CB, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const fmt = n => n === 100 ? '00' : String(n).padStart(2, '0');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const ALLTYPES = CB.TYPES.concat([{ id: 'mix', name: 'Surprise me' }]);
const typesFor = () => ALLTYPES;

/* ---------------- Quote bank (built in + public npm quote packages) ---------------- */
window.CB_CORE = CB.prep(window.CB_CORE_EN, false);
window.CB_BANK_EN = window.CB_CORE.slice();
window.CB_BANK_ES = CB.prep(window.CB_CORE_ES, true);
const qkey = t => CB.lettersOf(CB.norm(t), CB.AZ);
const seenQ = new Set(window.CB_CORE.map(q => qkey(q.t)));
const BAD = /\b(kill\w*|murder\w*|suicid\w*|sex\w*|drunk\w*|naked|lust\w*|whore\w*|bitch\w*|shit\w*|fuck\w*|damn\w*|hell|bastard\w*|beer|whiske?y|alcohol|drugs?|porn\w*|rape\w*|guns?|bullets?|slave\w*|hate|hates|hatred|stupid|idiots?|bloody)\b/i;
const loadedSrc = []; let bankState = 'loading';
function addQuote(t, a) {
  if (typeof t !== 'string') return false;
  t = t.replace(/\s+/g, ' ').trim().replace(/^["“]+|["”]+$/g, '').trim();
  if (t.length < 40 || t.length > 210 || /\d|http|www\.|@|#|\*/.test(t) || BAD.test(t) || /[^\x20-\x7E‘’“”–—…À-ÿ]/.test(t)) return false;
  const k = qkey(t); if (k.length < 30 || seenQ.has(k)) return false;
  seenQ.add(k);
  a = typeof a === 'string' && a.trim() ? a.trim().replace(/,\s*type\.fit$/i, '').slice(0, 60) : 'Unknown';
  window.CB_BANK_EN.push({ t, a, n: k.length, h: CB.hardness(t, false) }); return true;
}
function textOf(it) {
  if (typeof it === 'string') return [it, ''];
  if (!it || typeof it !== 'object') return null;
  const t = it.text || it.quote || it.body || it.content || it.quoteText || it.q || it.en || it.sentence;
  const a = it.author || it.by || it.quoteAuthor || it.a || it.person || '';
  return typeof t === 'string' ? [t, typeof a === 'string' ? a : ''] : null;
}
async function harvest(m) {
  let n = 0; const seenObj = new Set();
  const tryArr = arr => { for (const it of arr) { const x = textOf(it); if (x && addQuote(x[0], x[1])) n++; } };
  const scan = (v, d) => {
    if (!v || d > 4 || (typeof v !== 'object' && typeof v !== 'function') || seenObj.has(v)) return; seenObj.add(v);
    if (Array.isArray(v)) { if (v.length >= 20 && v.slice(0, 30).some(x => textOf(x))) tryArr(v); else v.slice(0, 60).forEach(x => scan(x, d + 1)); return; }
    if (typeof v === 'object') for (const k of Object.keys(v)) { let x; try { x = v[k]; } catch (e) { continue; } scan(x, d + 1); }
  };
  scan(m, 0);
  const roots = [m, m && m.default].filter(r => r && (typeof r === 'object' || typeof r === 'function'));
  for (const r of roots) for (const k of Object.keys(r)) {
    let f; try { f = r[k]; } catch (e) { continue; }
    if (typeof f === 'function' && /^(get)?all|list|parse_?json|quotes$/i.test(k)) { try { let v = f.call(r); if (v && v.then) v = await v; scan(v, 0); } catch (e) { } }
  }
  if (n < 20) for (const r of roots) {
    const fk = ['getRandomQuote', 'random', 'getQuote', 'randomQuote'].find(k => typeof r[k] === 'function'); if (!fk) continue;
    let miss = 0;
    for (let i = 0; i < 40000 && miss < 4000; i++) { let v; try { v = r[fk](); } catch (e) { break; } if (v && v.then) break; const x = textOf(v); if (x && addQuote(x[0], x[1])) { n++; miss = 0; } else miss++; }
  }
  if (n < 20 && typeof m.default === 'function') { try { const v = m.default(6000); if (Array.isArray(v)) tryArr(v); } catch (e) { } }
  return n;
}
const SRC = [
  ['quotesy', 'https://cdn.jsdelivr.net/npm/quotesy/+esm'],
  ['quotesy', 'https://cdn.jsdelivr.net/npm/quotesy/quotes.json/+esm'],
  ['quoteair', 'https://cdn.jsdelivr.net/npm/quoteair/+esm'],
  ['success-motivational-quotes', 'https://cdn.jsdelivr.net/npm/success-motivational-quotes/+esm'],
  ['inspirational-quotes', 'https://cdn.jsdelivr.net/npm/inspirational-quotes/+esm'],
  ['random-quotes', 'https://cdn.jsdelivr.net/npm/random-quotes/+esm'],
];
async function loadOnline() {
  await Promise.allSettled(SRC.map(([name, url]) => Promise.race([
    import(url).then(harvest), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 20000)),
  ]).then(n => { if (n > 0) { const ex = loadedSrc.find(s => s[0] === name); if (ex) ex[1] += n; else loadedSrc.push([name, n]); } bankNote(); })));
  bankState = 'done'; bankNote();
}
function bankNote() {
  const en = window.CB_BANK_EN.length, es = window.CB_BANK_ES.length;
  let s = 'Quote bank: ' + (en + es).toLocaleString() + ' quotes (' + en.toLocaleString() + ' English, ' + es + ' Spanish), ' + window.CB_CORE.length + ' English built in. ';
  if (loadedSrc.length) s += 'Added from public quote packages: ' + loadedSrc.map(x => x[0] + ' +' + x[1].toLocaleString()).join(', ') + '.';
  else if (bankState === 'loading') s += 'Loading more from public quote packages…';
  else s += 'The online quote packages could not be reached, so only the built-in bank is in use.';
  const el = $('#bankNote'); if (el) el.textContent = s;
}

/* ---------------- Saved state ---------------- */
const ST = Object.assign({ combo: 0, best: 0, cur: 'aristo', div: 'C', opts: { level: 'regional', len: 'any', alpha: 'any', diff: 'hard' }, pz: {} }, store.get('cbp.v3') || (() => {
  const old = store.get('cbp.v2'); if (!old) return {}; const pz = {}; for (const k in old.pz || {}) pz['C:' + k] = old.pz[k]; return Object.assign(old, { pz, div: 'C' });
})());
ST.div = 'C';
ST.set = Object.assign({ theme: 'dark', scale: 1, timer: true, advance: true, hl: true, combo: true, confirm: false, opts: true, freqAbove: false, hue: 45 }, ST.set || {});
const pzKey = (t = ST.cur) => 'C:' + t;
let P = null, U = null, R = null, CT = null, lastFocus = null, saveT = 0;
const emptyU = () => ({ map: {}, vals: [], ab: {}, s: {}, ij: {} });
const elapsed = () => R ? Math.floor((R.done ? R.el : R.el + (Date.now() - R.tS)) / 1000) : 0;
function persist() {
  if (P) ST.pz[pzKey()] = { P, U, R: Object.assign({}, R, { el: R.done ? R.el : R.el + (Date.now() - R.tS), tS: 0 }), CT };
  store.set('cbp.v3', ST);
}
function persistSoon() { clearTimeout(saveT); saveT = setTimeout(persist, 400); }
addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
function fresh(type) {
  const seed = (Math.random() * 4294967296) >>> 0;
  const o = Object.assign({}, ST.opts, { div: ST.div });
  o.diff = ST.opts.diff || 'hard';
  P = CB.generate(type, seed, o); P.diff = o.diff;
  U = emptyU(); R = { el: 0, tS: Date.now(), done: false, hints: 0, solved: false, revealed: false, rc: false }; CT = null;
  if (P.type === 'porta' && P.level !== 'state') U.s.pk = P.keyword;
}
// Puzzles saved before v20 only described the crib in words; work out where it goes.
function placeCrib() {
  const row = !P.crib && P.type !== 'columnar' && P.info.find(([k]) => k === 'Crib'); if (!row) return;
  const w = (row[1].match(/(?:begins with|contains) ([A-Z]+)/) || row[1].match(/^([A-Z]+) is /) || [])[1], span = row[1].match(/(\d+)–(\d+)/); if (!w) return;
  const ij = s => s.replace(/J/g, 'I'), at = span ? span[1] - 1 : row[1].includes('begins') ? 0 : ij(P.answer).indexOf(ij(w)); if (at < 0) return;
  P.crib = { w, at, n: span ? span[2] - at : w.length }; row[1] = CB.cribText(P);
}
function openType(type) {
  if (P) persist();
  ST.cur = type; const e = ST.pz[pzKey(type)];
  if (e && e.P) { P = e.P; U = Object.assign(emptyU(), e.U); R = e.R; R.tS = Date.now(); CT = e.CT || null; placeCrib(); }
  else fresh(type);
  render(); persist();
}

/* ---------------- Rendering ---------------- */
function fillSel() { $('#cipherSel').innerHTML = typesFor(ST.div).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join(''); }
const isSubAlpha = t => ['aristo', 'patri', 'xeno', 'timed', 'atbash', 'caesar'].includes(t);
const HIDE_INFO = ['Answer', 'Clock', 'Note'];
const autoType = () => true;
const useAuto = () => !P || ST.opts.autofill !== false;
const subCells = () => (P.mode === 'sub' || P.mode === 'fm') && !useAuto();
function cellHTML(c) {
  const cls = ['cell']; const keyed = (P.mode === 'sub' || P.mode === 'fm') && useAuto();
  if (P.type === 'bacon') cls.push('bac'); else if (P.mode === 'fm') cls.push('fm'); else if (c.c === '') cls.push('blank'); else if (c.c.length === 3) cls.push('n3'); else if (c.c.length === 2) cls.push('n2');
  const cb = P.crib && c.i >= P.crib.at && c.i < P.crib.at + P.crib.n; if (cb) cls.push('crib');
  const cl = cb && P.mode !== 'fm' ? `<span class="cb">${P.crib.w[c.i - P.crib.at]}</span>` : '';
  const fq = ST.set.freqAbove && c.c && P.type !== 'columnar' ? `<span class="fq">${P._cnt[c.k || c.c] || ''}</span>` : '';
  return `<div class="${cls.join(' ')}">${cl}${fq}${P.type === 'porta' ? `<span class="kk" data-kk="${c.i}"></span>` : ''}<span class="ct">${esc(c.c) || '&nbsp;'}</span>${P.type === 'bacon' ? `<span class="ab" data-ab="${c.i}"></span>` : ''}<input data-i="${c.i}"${keyed ? ` data-k="${esc(c.k)}"` : ''}${c.k ? ` data-h="${esc(c.k)}"` : ''} maxlength="${P.mode === 'fm' ? 3 : 1}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${c.c ? 'Under ' + esc(c.c) : 'Letter ' + (c.i + 1)}"></div>`;
}
function givHTML() {
  let h = P.info.filter(([k]) => !HIDE_INFO.includes(k)).map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join('');
  if (P.type === 'checker' && P.level !== 'state') h += `<div><b>Row / column words</b>${R.rc ? esc(P.rowW) + ' / ' + esc(P.colW) : '<button data-act="rc">Reveal (ends combo)</button>'}</div>`;
  return h;
}
function render() {
  fillSel(); $('#cipherSel').value = ST.cur;
  $$('#lvlSeg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.l === ST.opts.level));
  $('#optDiff').value = ST.opts.diff || 'hard'; $('#optLen').value = ST.opts.len; $('#optAlpha').value = ST.opts.alpha;
  $('#autoWrap').style.display = autoType(ST.cur) || ST.cur === 'mix' ? '' : 'none'; $('#optAuto').checked = ST.opts.autofill !== false;
  $('#alphaWrap').style.display = ['aristo', 'patri', 'xeno', 'mix'].includes(ST.cur) ? '' : 'none';
  $('#pName').textContent = P.name;
  $('#pMeta').textContent = [P.level === 'state' ? 'State / Nationals' : 'Regional', { standard: 'Standard', hard: 'Hard', expert: 'Expert' }[P.diff || 'standard']].concat(P.tags).join(' · ');
  $('#pGiv').innerHTML = givHTML();
  $('#pEq').innerHTML = P.type === 'crypta' ? eqHTML() : '';
  P._cnt = {}; for (const c of P.cells) { const t = c.k || c.c; if (t) P._cnt[t] = (P._cnt[t] || 0) + 1; }
  $('#grid').innerHTML = P.words.map(w => `<div class="w">${w.map(c => c.p ? `<div class="cell p">${ST.set.freqAbove ? '<span class="fq"></span>' : ''}<span class="ct">&nbsp;</span><span class="pp ${/['"‘’“”`]/.test(c.p) ? 'hi' : /[,.;_]/.test(c.p) ? 'lo' : 'mid'}">${esc(c.p)}</span></div>` : cellHTML(c)).join('')}</div>`).join('');
  let x = '';
  if (P.mode === 'fm') x = `<div class="live"><small>Your decode so far</small><span id="fmOut">?</span></div>`;
  if (P.type === 'columnar') x = `<div class="live"><small>Ciphertext</small>${esc(P.cipher.match(/.{1,5}/g).join(' '))}</div>`;
  if (P.type === 'porta') x += `<div class="kwrow"><label><input type="checkbox" id="pkShow" style="width:20px;height:20px;accent-color:#e8b931"${ST.opts.portaKey !== false ? ' checked' : ''}> Show key above the text</label><input class="txt" id="pkIn" data-s="pk" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${P.level === 'state' ? 'Type the key you find' : 'Key'}" aria-label="Key to show above the text" style="width:min(200px,100%)"></div>`;
  if (P.kwAnswer) x += `<div class="kwrow"><label for="kwIn">Keyword</label><input class="txt" id="kwIn" data-s="kw" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Your answer"><span class="note" style="color:var(--mute);font-size:14px">This is what gets checked.</span></div>`;
  $('#xtra').innerHTML = x; $('#xtra').style.display = x ? '' : 'none';
  $('#bHint').textContent = 'Hint';
  renderTool();
  if (P.type === 'columnar') renderCol();
  restore(); afterChange(); renderDone(); tick(); setMsg('');
}
function eqHTML() {
  const w = Math.max(...P.lines.map(l => l.length));
  const auto = useAuto(); let ri = 0;
  const row = (word, op, cls) => { const r = ri++; return `<div class="eqrow ${cls || ''}"><span class="eqop">${op || ''}</span>${'<span class="eqsp"></span>'.repeat(w - word.length)}${[...word].map((l, ci) => `<div class="cell"><span class="ct">${l}</span><input data-s="${auto ? 'd' + l : 'e' + r + '_' + ci}" data-dg="1" data-el="${l}" maxlength="1" inputmode="numeric" autocomplete="off" aria-label="Digit for ${l}"></div>`).join('')}</div>`; };
  return `<div class="eqg">${row(P.lines[0])}${row(P.lines[1], P.op)}${row(P.lines[2], '', 'sum')}</div><p class="note" style="margin:6px 16px 0;color:var(--mute);font-size:14px">${auto ? 'Type a digit under any letter; every copy of that letter fills in.' : 'Auto-fill is off: each box is separate.'} Then decode the numbers below.</p>`;
}
function restore() {
  U.ij = U.ij || {};
  for (const el of $$('input[data-k]')) { el.value = P.ijTok ? dispVal(el, U.map[el.dataset.k] || '') : (U.map[el.dataset.k] || ''); el.classList.toggle('ijv', el.value.length > 1); }
  for (const el of $$('#grid input[data-i]:not([data-k])')) el.value = U.vals[+el.dataset.i] || '';
  for (const el of $$('[data-s]')) el.value = U.s[el.dataset.s] || '';
  for (const b of $$('[data-si]')) { const s = P.syms[+b.dataset.si], t = b.querySelector('b'); t.textContent = U.ab[s] || '?'; t.className = U.ab[s] || ''; }
}
function renderDone() {
  const dis = R.done; ['bCheck', 'bHint', 'bSolve'].forEach(id => $('#' + id).disabled = dis);
  if (!R.done) { $('#solved').innerHTML = ''; return; }
  const q = P.quote ? `<p>“${esc(P.quote.t)}”</p><p class="by">— ${esc(P.quote.a)}</p>` : '';
  const kw = P.kw ? `<p>Keyword: <b class="mono">${esc(P.kw)}</b></p>` : P.keyword ? `<p>Keyword: <b class="mono">${esc(P.keyword)}</b></p>` : P.type === 'caesar' ? `<p>Shift: <b class="mono">${P.shift}</b> (A → ${CB.AZ[P.shift]})</p>` : P.type === 'homo' ? `<p>Keyword: <b class="mono">${esc(P.hkw)}</b></p>` : P.type === 'nihilist' ? `<p>Keys: <b class="mono">${esc(P.polyKW)} / ${esc(P.key)}</b></p>` : P.type === 'checker' ? `<p>Keys: <b class="mono">${esc(P.polyKW)} · ${esc(P.rowW)} / ${esc(P.colW)}</b></p>` : '';
  const t = Math.floor(R.el / 1000);
  $('#solved').innerHTML = `<div class="solved"><h3>${R.solved ? 'Solved in ' + mmss(t) + (P.type === 'timed' ? ' · timing bonus ' + Math.max(0, 2 * (600 - t)) : '') : 'Solution shown'}</h3>${R.solved ? `<p class="by">Combo ${ST.combo}${ST.best > 1 ? ' · best ' + ST.best : ''}</p>` : ''}${q}${kw}</div>`;
}
function tick() {
  if (!P) return; const t = elapsed(); $('#clock').textContent = mmss(t);
  $('#clockNote').textContent = P.type === 'timed' && !R.done ? 'Bonus +' + Math.max(0, 2 * (600 - t)) : '';
}
setInterval(tick, 1000);
function hudCombo() { $('#combo').textContent = ST.combo; $('#comboBest').textContent = ST.best ? '· best ' + ST.best : ''; }

/* ---------------- Workspace panel ---------------- */
const inp = (attrs, cls = '') => `<input ${attrs} class="${cls}" autocomplete="off" autocapitalize="characters" spellcheck="false">`;
function freqHTML(alpha, w3) {
  const cnt = {}; for (const c of P.cells) cnt[c.k] = (cnt[c.k] || 0) + 1;
  const L = [...alpha], ak = P.alphaKind && P.alphaKind !== 'random' ? P.alphaKind : '';
  const cntRow = `<tr><td class="lab">Frequency</td>${L.map(l => `<td class="c">${cnt[l] || ''}</td>`).join('')}</tr>`;
  const hdr = `<tr><td class="lab">${ak || (w3 ? 'Cipher' : '')}</td>${L.map(l => `<th>${l}</th>`).join('')}</tr>`;
  const note = subCells() ? ' Auto-fill is off, so this table is just for notes.' : ' Typing here fills the puzzle too.';
  if (ak === 'K2' && !w3) {
    const top = `<tr><td class="lab">Replacement</td>${L.map(l => `<td>${inp(`data-kp="${l}" maxlength="1" aria-label="Cipher letter for plain ${l}"`)}</td>`).join('')}</tr>`;
    return `<div class="tsec"><h3>Frequency table (K2)</h3><p>Like a real K2 test: write the cipher letter <i>above</i> the plaintext letter it stands for. The keyword shows up in the top row.${note}</p><div class="scroll"><table class="ft">${top}${hdr}${cntRow}</table></div></div>`;
  }
  const rep = `<tr><td class="lab">${w3 ? 'Morse' : 'Replacement'}</td>${L.map(l => `<td>${inp(`data-k="${l}" maxlength="${w3 ? 3 : 1}" aria-label="Replacement for ${l}"`, w3 ? 'w3' : '')}</td>`).join('')}</tr>`;
  const kn = ak === 'K1' ? ' On a K1, the keyword shows up in the Replacement row.' : ak === 'K3' ? ' On a K3, follow the chain to find the keyword (see the Manual).' : '';
  return `<div class="tsec"><h3>Frequency table${ak ? ' (' + ak + ')' : ''}</h3><p>${w3 ? 'Use . - x.' : 'Red = letter used twice.'}${note}${kn}</p><div class="scroll"><table class="ft">${hdr}${cntRow}${rep}</table></div></div>`;
}
function squareHTML(kind) {
  const hdr = i => kind === 'checker' ? inp(`data-s="ch${i}" maxlength="1" aria-label="Column ${i + 1} letter"`) : i + 1;
  const rh = r => kind === 'checker' ? inp(`data-s="rh${r}" maxlength="1" aria-label="Row ${r + 1} letter"`) : r + 1;
  let h = `<table class="ft sq"><tr><th></th>${[0, 1, 2, 3, 4].map(i => `<th>${hdr(i)}</th>`).join('')}</tr>`;
  for (let r = 0; r < 5; r++) h += `<tr><th>${rh(r)}</th>${[0, 1, 2, 3, 4].map(c => `<td>${inp(`data-s="q${r}${c}" maxlength="1" aria-label="Row ${r + 1} column ${c + 1}"`)}</td>`).join('')}</tr>`;
  return `<div class="tsec"><h3>Polybius square</h3><p>${kind === 'checker' ? 'Fill in the row keyword down the side, the column keyword across the top, and the keyed alphabet in the cells. I and J share a cell.' : 'Build the keyed square yourself: keyword first (no repeats), then the rest of the alphabet. I and J share a cell. Rows and columns are numbered 1–5.'}</p>${h}</table></div>`;
}
function renderTool() {
  const t = P.type; let h = '', title = 'Workspace';
  if (P.info.some(([k]) => !HIDE_INFO.includes(k)) || (t === 'checker' && P.level !== 'state')) h += `<div class="tsec"><h3>Givens</h3><div class="giv" style="margin:0">${givHTML()}</div></div>`;
  if (t === 'atbash') h += `<div class="tsec"><h3>Atbash alphabet</h3><div class="scroll"><table class="ft"><tr><td class="lab">Plain</td>${[...CB.AZ].map(l => `<th>${l}</th>`).join('')}</tr><tr><td class="lab">Cipher</td>${[...CB.AZ].reverse().map(l => `<td>${l}</td>`).join('')}</tr></table></div></div>`;
  if (isSubAlpha(t)) { h += freqHTML(t === 'xeno' ? CB.ES : CB.AZ); title = 'Frequency table'; }
  else if (t === 'frac') {
    title = 'Keypad & tables';
    h += `<div class="tsec"><h3>Morse keypad</h3><p>Tap a box in the puzzle, then tap symbols.</p><div class="keypad"><button data-kp=".">•</button><button data-kp="-">–</button><button data-kp="x">x</button><button data-kp="back" aria-label="Delete">⌫</button></div></div>` + freqHTML(CB.AZ, true) +
      `<div class="tsec"><h3>Triplet table</h3><p>The keyed alphabet is written against these triplets in this order. Your letters show underneath.</p><div class="scroll"><table class="ft"><tr><td class="lab">Triplet</td>${CB.TRIP.map(x => `<th style="font-size:12px;min-width:34px">${x.replace(/\./g, '•').replace(/-/g, '–')}</th>`).join('')}</tr><tr><td class="lab">Letter</td>${CB.TRIP.map(x => `<td class="dv" data-tr="${x}"></td>`).join('')}</tr></table></div></div>` +
      `<div class="tsec"><h3>Morse code</h3><div class="mini">${Object.entries(CB.MORSE).map(([k, v]) => `<span><b>${k}</b> ${v.replace(/\./g, '•').replace(/-/g, '–')}</span>`).join('')}</div></div>`;
  } else if (t === 'checker') { h += squareHTML('checker'); title = 'Polybius square'; }
  else if (t === 'nihilist') { h += squareHTML('nihilist'); title = 'Polybius square'; }
  else if (t === 'homo') {
    title = 'Homophonic table';
    const cnt = {}; for (const c of P.cells) cnt[c.k] = (cnt[c.k] || 0) + 1;
    const nums = Object.keys(cnt).sort((a, b) => (a === '00' ? 100 : +a) - (b === '00' ? 100 : +b));
    const L = [...CB.P25];
    h += `<div class="tsec"><h3>Homophonic table</h3><p>Like the real test: the alphabet is across the top (I/J share a column). Write each number under the letter it stands for, in its row: 01–25 in row 1, 26–50 in row 2, 51–75 in row 3, 76–00 in row 4. To fill a whole row at once, type its starting letter in the Start box.${subCells() ? ' Auto-fill is off, so this table is just for notes.' : ' Typing here fills the puzzle too.'}</p><div class="scroll"><table class="ft hp"><tr><td class="lab">Plain</td><td class="lab">Start</td>${L.map(l => `<th>${l === 'I' ? 'I/J' : l}</th>`).join('')}</tr>${[0, 1, 2, 3].map(b => `<tr><td class="lab">${fmt(25 * b + 1)}–${fmt(25 * b + 25)}</td><td>${inp(`data-band="${b}" data-s="band${b}" maxlength="1" aria-label="Row ${b + 1} start letter"`)}</td>${L.map(l => `<td>${inp(`data-hp="${b}:${l}" maxlength="2" inputmode="numeric" aria-label="Row ${b + 1} number for ${l === 'I' ? 'I/J' : l}"`, 'w2')}</td>`).join('')}</tr>`).join('')}</table></div></div>` +
      `<div class="tsec"><h3>Number counts</h3><div class="mini">${nums.map(n => `<span><b>${n}</b> ×${cnt[n]}</span>`).join('')}</div></div>`;
  } else if (t === 'bacon') {
    title = 'A/B sorter & table';
    h += `<div class="tsec"><h3>A / B sorter</h3><p>Tap a symbol to mark it A or B. The pattern shows above each box.</p><div class="symrow">${P.syms.map((s, i) => `<button class="sym" data-si="${i}"><span>${esc(s)}</span><b>?</b></button>`).join('')}</div></div>` +
      `<div class="tsec"><h3>Baconian table</h3><div class="mini">${[...CB.BAC].map(l => `<span><b>${l === 'I' ? 'I/J' : l === 'U' ? 'U/V' : l}</b> ${CB.baconCode(l)}</span>`).join('')}</div></div>`;
  } else if (t === 'porta') {
    title = 'Porta table';
    const A = 'ABCDEFGHIJKLM';
    h += `<div class="tsec"><h3>Porta table</h3><p>Use the row for each key letter. Each letter in A–M swaps with the letter under it in that row, and back.</p><div class="scroll"><table class="ft"><tr><td class="lab">Key</td>${[...A].map(l => `<th>${l}</th>`).join('')}</tr>${[...Array(13).keys()].map(k => `<tr><td class="lab">${CB.AZ[2 * k]}${CB.AZ[2 * k + 1]}</td>${[...A].map((l, i) => `<td>${CB.AZ[13 + (i + k) % 13]}</td>`).join('')}</tr>`).join('')}</table></div></div>`;
  } else if (t === 'crypta') {
    title = 'Digit table';
    h += `<div class="tsec"><h3>Letter → digit</h3><p>Work out each letter's digit here. Then decode the numbers under the equation.</p><div class="scroll"><table class="ft"><tr>${P.letters.map(l => `<th>${l}</th>`).join('')}</tr><tr>${P.letters.map(l => `<td>${P.given[l] !== undefined ? `<span class="dv">${P.given[l]}</span>` : inp(`data-s="d${l}" data-dg="1" maxlength="1" inputmode="numeric" aria-label="Digit for ${l}"`)}</td>`).join('')}</tr></table></div></div>` +
      `<div class="tsec"><h3>Digit → letter</h3><div class="scroll"><table class="ft"><tr>${[...Array(10).keys()].map(d => `<th>${d}</th>`).join('')}</tr><tr>${[...Array(10).keys()].map(d => `<td class="dv" data-dl="${d}"></td>`).join('')}</tr></table></div></div>`;
  } else if (t === 'columnar') { title = 'Column workbench'; h += `<div class="tsec"><h3>Column workbench</h3><div id="colWork"></div></div>`; }
  h += `<div class="tsec grow"><h3>Scratch notes</h3><textarea class="notes" data-s="notes" aria-label="Scratch notes" spellcheck="false"></textarea></div>`;
  $('#tbody').innerHTML = h; $('#dTitle').textContent = title;
}

/* ----- Columnar workbench (in the worksheet) ----- */
function renderCol() {
  const Lc = P.cipher.length, divs = []; for (let n = 2; n <= 12; n++) if (Lc % n === 0 && Lc / n >= 2) divs.push(n);
  if (!CT) CT = { n: divs.find(n => n >= 4) || divs[0], arr: null, sel: -1 };
  if (!CT.arr || CT.arr.length !== CT.n) CT.arr = [...Array(CT.n).keys()];
  const rows = Lc / CT.n, chunks = [...Array(CT.n).keys()].map(k => P.cipher.slice(k * rows, (k + 1) * rows));
  let rowsStr = ''; for (let r = 0; r < rows; r++) for (const j of CT.arr) rowsStr += chunks[j][r];
  let shown = ''; for (let r = 0; r < rows; r++) shown += esc(rowsStr.slice(r * CT.n, (r + 1) * CT.n)) + ' ';
  $('#colWork').innerHTML = `<p style="margin:0 0 8px">Pick a column count (it must divide ${Lc}). Tap two columns to swap them, or tap one and move it. Read the rows below and look for the crib.</p>
  <div class="seg wrapit" style="margin-bottom:10px">${divs.map(n => `<button data-cn="${n}" aria-pressed="${n === CT.n}">${n} cols</button>`).join('')}</div>
  <div class="scroll"><div class="cols">${CT.arr.map((j, pos) => `<div class="colx ${CT.sel === pos ? 'sel' : ''}" data-pos="${pos}" role="button" tabindex="0" aria-label="Column ${j + 1}"><small>${j + 1}</small>${[...chunks[j]].map(ch => `<span>${ch}</span>`).join('')}</div>`).join('')}</div></div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button class="btn" data-cm="-1">◀ Move</button><button class="btn" data-cm="1">Move ▶</button><button class="btn" data-cm="copy">Copy rows to answer</button></div>
  <div class="rowsout"><small style="display:block;font:400 13px 'Atkinson Hyperlegible',sans-serif;color:var(--mute)">Rows, read across</small>${shown}</div>`;
  CT.rowsStr = rowsStr;
}

/* ---------------- Input handling ---------------- */
function clean(v, fm) {
  if (fm) return v.replace(/[•·∙]/g, '.').replace(/[–—_−]/g, '-').replace(/[Xx×*\/ ]/g, 'x').replace(/[^.\-x]/g, '').slice(0, 3);
  const es = P.type === 'xeno', al = es ? CB.ES : CB.AZ;
  const L = [...CB.norm(v, es)].filter(ch => al.includes(ch)); return L.length ? L[L.length - 1] : '';
}
function dispVal(x, v) {
  if (!P.ijTok) return v;
  if (x.closest('#grid')) return (U.ij && U.ij[x.dataset.i] && (v === 'I' || v === 'J')) ? U.ij[x.dataset.i] : v;
  return v === 'I' ? 'I/J' : v;
}
function setKey(k, v, src) {
  if (P.ijTok && v === 'J') v = 'I';
  U.map[k] = v; U.ij = U.ij || {};
  if (P.ijTok && v !== 'I') for (const c of P.cells) if (c.k === k) delete U.ij[c.i];
  for (const x of $$(`input[data-k="${CSS.escape(k)}"]`)) { if (x !== src) x.value = dispVal(x, v); x.classList.remove('rv'); x.classList.toggle('ijv', x.value.length > 1); }
}
function fmUser() { const m = P.cells.map(c => { const t = subCells() ? U.vals[c.i] : U.map[c.k]; return t && t.length === 3 ? t : '???'; }).join(''); return CB.fmDecode(m); }
function afterChange() {
  if (!P) return;
  if (P.mode === 'sub' && P.type !== 'homo' && useAuto()) {
    const used = {}; for (const k in U.map) { const v = U.map[k]; if (v) (used[v] = used[v] || new Set()).add(k); }
    for (const x of $$('input[data-k]')) x.classList.toggle('dup', !!x.value && !!used[x.value] && used[x.value].size > 1);
  }
  if ($('[data-hp]')) {
    const bandOf = k => Math.floor(((k === '00' ? 100 : +k) - 1) / 25), at = {};
    for (const k in U.map) if (U.map[k]) { const key = bandOf(k) + ':' + U.map[k]; if (!at[key]) at[key] = k; }
    for (const el of $$('[data-hp]')) if (document.activeElement !== el) el.value = at[el.dataset.hp] || '';
  }
  if ($('[data-kp]')) {
    const inv = {}; for (const k in U.map) if (U.map[k]) inv[U.map[k]] = inv[U.map[k]] ? inv[U.map[k]] : k;
    for (const el of $$('[data-kp]')) if (document.activeElement !== el) el.value = inv[el.dataset.kp] || '';
  }
  if (P.mode === 'fm') {
    const o = $('#fmOut'); if (o) o.textContent = fmUser() || '?';
    const inv = {}; for (const k in U.map) if (U.map[k] && U.map[k].length === 3) inv[U.map[k]] = k;
    for (const el of $$('[data-tr]')) el.textContent = inv[el.dataset.tr] || '';
  }
  if (P.type === 'porta') {
    const k = ST.opts.portaKey !== false ? (U.s.pk || '') : '';
    for (const sp of $$('[data-kk]')) sp.textContent = k ? k[+sp.dataset.kk % k.length] : '';
  }
  if (P.type === 'bacon') for (const sp of $$('[data-ab]')) { const c = P.cells[+sp.dataset.ab]; sp.textContent = c.g.map(s => U.ab[s] || '·').join(''); }
  if (P.type === 'crypta') {
    const inv = {}; for (const l of P.letters) { const v = P.given[l] !== undefined ? String(P.given[l]) : U.s['d' + l]; if (v) inv[v] = inv[v] ? '#' : l; }
    for (const el of $$('[data-dl]')) el.textContent = inv[el.dataset.dl] || '';
    const cnt = {}; for (const l of P.letters) { const v = P.given[l] !== undefined ? String(P.given[l]) : U.s['d' + l]; if (v) cnt[v] = (cnt[v] || 0) + 1; }
    for (const el of $$('[data-dg]')) el.classList.toggle('dup', !!el.value && cnt[el.value] > 1);
    for (const el of $$('.eqg [data-dg]')) el.parentElement.classList.toggle('hl', ST.set.hl && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.el === el.dataset.el && document.activeElement !== el);
  }
}
function gridInputs() { return $$('#grid input'); }
function focusNext(el) { const list = gridInputs(), i = list.indexOf(el); if (i < 0) return; const nxt = list.slice(i + 1).find(x => !x.value) || list.slice(0, i).find(x => !x.value) || list[i + 1]; if (nxt) nxt.focus({ preventScroll: false }); }
document.addEventListener('input', e => {
  const el = e.target; if (!P || !(el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
  if (el.dataset.band !== undefined) {
    let v = clean(el.value); if (v === 'J') v = 'I'; el.value = v; U.s[el.dataset.s] = v; const b = +el.dataset.band;
    for (let j = 0; j < 25; j++) setKey(fmt(25 * b + 1 + j), v ? CB.P25[(CB.P25.indexOf(v) + j) % 25] : '', null);
    afterChange(); persistSoon(); return;
  }
  if (el.dataset.hp !== undefined) {
    const v = el.value.replace(/\D/g, '').slice(0, 2); el.value = v;
    const [b, L] = el.dataset.hp.split(':');
    if (v.length === 1) return;
    const bandOf = k => Math.floor(((k === '00' ? 100 : +k) - 1) / 25);
    for (const k in U.map) if (U.map[k] === L && bandOf(k) === +b && k !== v) setKey(k, '', null);
    if (v) setKey(v, L, null);
    afterChange(); persistSoon(); return;
  }
  if (el.dataset.kp !== undefined) {
    const v = clean(el.value); el.value = v; const plain = el.dataset.kp;
    for (const k in U.map) if (U.map[k] === plain && k !== v) setKey(k, '', null);
    if (v) setKey(v, plain, null);
    afterChange(); persistSoon(); return;
  }
  if (el.dataset.s !== undefined) {
    let v = el.value;
    if (el.dataset.dg) v = v.replace(/\D/g, '').slice(-1);
    else if (el.dataset.s === 'kw' || el.dataset.s === 'pk') v = CB.lettersOf(CB.norm(v), CB.AZ);
    else if (el.dataset.s !== 'notes') v = clean(v);
    if (el.value !== v) el.value = v; U.s[el.dataset.s] = v;
    if (el.dataset.dg) for (const x of $$(`[data-s="${CSS.escape(el.dataset.s)}"]`)) if (x !== el) x.value = v;
    if (v && el.closest('.sq')) { const l = $$('.sq input'), i = l.indexOf(el); if (l[i + 1]) l[i + 1].focus(); }
    if (v && ST.set.advance && el.closest('.eqg')) { const l = $$('.eqg input'), i = l.indexOf(el); const nx = l.slice(i + 1).find(x => !x.value); if (nx) nx.focus(); }
    afterChange(); persistSoon(); return;
  }
  if (el.dataset.k === undefined && el.dataset.i === undefined) return;
  const fm = P.mode === 'fm';
  const v = clean(el.value, fm); el.value = v; el.classList.remove('rv');
  if (el.dataset.k !== undefined && (P.mode === 'sub' || fm)) {
    if (P.ijTok && (v === 'I' || v === 'J') && el.dataset.k !== undefined) { setKey(el.dataset.k, 'I', el); if (el.closest('#grid')) { U.ij[el.dataset.i] = v; el.value = v; } else { el.value = 'I/J'; el.classList.add('ijv'); } }
    else setKey(el.dataset.k, v, el);
  } else U.vals[+el.dataset.i] = v;
  if (ST.set.advance && v && (!fm || v.length === 3) && el.closest('#grid')) focusNext(el);
  afterChange(); persistSoon();
});
// Arrow keys: left/right go to the previous/next box, up/down to the box above or below, in the quote and in the workspace tables.
function arrowMove(el, key) {
  const tbl = el.closest('.ft'), list = tbl ? [...tbl.querySelectorAll('input')] : gridInputs(); let to = null;
  if (key === 'ArrowRight' || key === 'ArrowLeft') to = list[list.indexOf(el) + (key === 'ArrowRight' ? 1 : -1)];
  else if (key === 'ArrowUp' || key === 'ArrowDown') {
    const d = key === 'ArrowDown' ? 1 : -1, a = el.getBoundingClientRect(), mid = r => r.left + r.width / 2;
    const c = list.map(x => { const r = x.getBoundingClientRect(); return { x, dy: (r.top - a.top) * d, dx: Math.abs(mid(r) - mid(a)) }; }).filter(o => o.dy > a.height / 2);
    const near = Math.min(...c.map(o => o.dy));
    const row = c.filter(o => o.dy < near + a.height / 2).sort((p, q) => p.dx - q.dx)[0]; to = row && row.x;
  } else return false;
  if (to) {
    to.focus();
    if (!tbl) { const over = to.getBoundingClientRect().bottom + 12 - $('#tool').getBoundingClientRect().top; if (over > 0) scrollBy(0, over); }
  }
  return true;
}
// The cipher letter a box stands for: its own in the quote and most tables, the typed one in the K2 and Homophonic tables.
function highlight(el) {
  for (const c of $$('.cell.hl')) c.classList.remove('hl');
  if (!ST.set.hl) return;
  if (el.dataset.dg && el.closest('.eqg')) for (const x of $$(`.eqg input[data-el="${CSS.escape(el.dataset.el)}"]`)) if (x !== el) x.parentElement.classList.add('hl');
  const d = el.dataset, h = d.h !== undefined ? d.h : d.k !== undefined ? d.k : d.kp !== undefined || d.hp !== undefined ? el.value : '';
  if (h) for (const x of $$(`#grid input[data-h="${CSS.escape(h)}"]`)) x.parentElement.classList.add('hl');
}
document.addEventListener('input', e => { const d = e.target.dataset; if (P && (d.kp !== undefined || d.hp !== undefined)) highlight(e.target); });
document.addEventListener('keydown', e => {
  const el = e.target;
  if (el.dataset && el.dataset.pos !== undefined && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); return; }
  if (P && el.id === 'kwIn' && e.key === 'Enter') { e.preventDefault(); check(); return; }
  if (P && el.tagName === 'INPUT' && el.closest('.ft,#grid') && arrowMove(el, e.key)) { e.preventDefault(); return; }
  if (!P || el.tagName !== 'INPUT' || !el.closest('#grid')) return;
  const list = gridInputs(), i = list.indexOf(el);
  if (e.key === 'Backspace' && !el.value && i > 0) { e.preventDefault(); list[i - 1].focus(); }
  else if (e.key === 'Enter') { e.preventDefault(); check(); }
});
document.addEventListener('focusin', e => {
  const el = e.target; if (!P || el.tagName !== 'INPUT') return;
  if (el.closest('#grid')) lastFocus = el;
  highlight(el);
  if (el.select && el.maxLength && el.maxLength <= 3) el.select();
});
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-pos],a[data-go]'); if (!b) return;
  if (b.dataset.tab) { const same = b.getAttribute('aria-selected') === 'true'; showTab(b.dataset.tab); if (!same) window.scrollTo({ top: 0 }); return; }
  if (false && b.dataset.div) { if (ST.div === b.dataset.div) return; persist(); P = null; ST.div = b.dataset.div; if (!typesFor(ST.div).some(t => t.id === ST.cur)) ST.cur = 'aristo'; openType(ST.cur); return; }
  if (b.dataset.l) { if (ST.opts.level === b.dataset.l) return; ST.opts.level = b.dataset.l; fresh(ST.cur); render(); persist(); return; }
  if (b.dataset.go) { e.preventDefault(); showTab('practice'); openType(b.dataset.go); window.scrollTo({ top: 0 }); return; }
  if (!P) return;
  if (b.dataset.kp && lastFocus && P.mode === 'fm' && document.body.contains(lastFocus)) {
    let v = lastFocus.value; v = b.dataset.kp === 'back' ? v.slice(0, -1) : (v.length < 3 ? v + b.dataset.kp : v);
    lastFocus.value = v; lastFocus.dispatchEvent(new Event('input', { bubbles: true }));
    if (v.length < 3 || b.dataset.kp === 'back') lastFocus.focus({ preventScroll: true }); return;
  }
  if (b.dataset.si !== undefined) { const s = P.syms[+b.dataset.si]; U.ab[s] = U.ab[s] === 'A' ? 'B' : U.ab[s] === 'B' ? undefined : 'A'; const t = b.querySelector('b'); t.textContent = U.ab[s] || '?'; t.className = U.ab[s] || ''; afterChange(); persistSoon(); return; }
  if (b.dataset.cn) { CT.n = +b.dataset.cn; CT.arr = null; CT.sel = -1; renderCol(); persistSoon(); return; }
  if (b.dataset.pos !== undefined) { const p = +b.dataset.pos; if (CT.sel < 0) CT.sel = p; else if (CT.sel === p) CT.sel = -1; else { [CT.arr[CT.sel], CT.arr[p]] = [CT.arr[p], CT.arr[CT.sel]]; CT.sel = -1; } renderCol(); persistSoon(); return; }
  if (b.dataset.cm) {
    if (b.dataset.cm === 'copy') { const s = CT.rowsStr; P.cells.forEach((c, i) => { U.vals[i] = s[i] || ''; }); for (const x of $$('#grid input')) x.value = U.vals[+x.dataset.i] || ''; setMsg('Rows copied into the answer boxes.'); persistSoon(); return; }
    const d = +b.dataset.cm; if (CT.sel < 0) { setMsg('Tap a column first, then move it.'); return; }
    const q = CT.sel + d; if (q < 0 || q >= CT.arr.length) return; [CT.arr[CT.sel], CT.arr[q]] = [CT.arr[q], CT.arr[CT.sel]]; CT.sel = q; renderCol(); persistSoon(); return;
  }
  if (b.dataset.act === 'rc' && !R.done) { R.rc = true; R.hints++; ST.combo = 0; hudCombo(); $('#pGiv').innerHTML = givHTML(); renderTool(); restore(); afterChange(); persist(); return; }
});
$('#cipherSel').onchange = e => openType(e.target.value);
$('#optDiff').onchange = e => { ST.opts.diff = e.target.value; fresh(ST.cur); render(); persist(); };
$('#optLen').onchange = e => { ST.opts.len = e.target.value; fresh(ST.cur); render(); persist(); };
$('#optAlpha').onchange = e => { ST.opts.alpha = e.target.value; fresh(ST.cur); render(); persist(); };
document.addEventListener('change', e => { if (e.target.id === 'pkShow') { ST.opts.portaKey = e.target.checked; afterChange(); persist(); } });
$('#optAuto').onchange = e => {
  const on = e.target.checked;
  if (P && (P.mode === 'sub' || P.mode === 'fm')) {
    if (on) { for (const c of P.cells) { const v = U.vals[c.i]; if (v && !U.map[c.k]) U.map[c.k] = v; } }
    else { for (const c of P.cells) U.vals[c.i] = (P.ijTok && U.ij && U.ij[c.i] && U.map[c.k] === 'I') ? U.ij[c.i] : (U.map[c.k] || ''); }
  }
  if (P && P.type === 'crypta') {
    const lines = P.lines;
    if (on) { lines.forEach((w, r) => [...w].forEach((l, c) => { const v = U.s['e' + r + '_' + c]; if (v && !U.s['d' + l]) U.s['d' + l] = v; })); }
    else { lines.forEach((w, r) => [...w].forEach((l, c) => { U.s['e' + r + '_' + c] = U.s['d' + l] || ''; })); }
  }
  ST.opts.autofill = on; render(); persist();
};
new ResizeObserver(() => { const t = $('#tool'); document.body.style.setProperty('--dock', (t.style.display === 'none' ? 0 : t.offsetHeight + 8) + 'px'); }).observe($('#tool'));
function setDock(o) { const t = $('#tool'); t.classList.toggle('open', o); document.body.classList.toggle('dopen', o && !$('#v-practice').hidden); $('#dbar').setAttribute('aria-expanded', o); $('#dArrow').textContent = o ? 'Hide ▼' : 'Show ▲'; }
setDock(ST.dock != null ? ST.dock : innerWidth > 1000);
function applyDockH() { const b = $('#tbody'); if (ST.dockH) { b.style.height = ST.dockH + 'px'; b.style.maxHeight = 'none'; } }
applyDockH();
(() => {
  let y0 = 0, h0 = 0, drag = false, down = false, src = null;
  const isOpen = () => $('#tool').classList.contains('open');
  const toggle = () => { const o = !isOpen(); ST.dock = o; setDock(o); store.set('cbp.v3', ST); };
  const start = (y, el) => { down = true; drag = false; y0 = y; src = el; h0 = isOpen() ? $('#tbody').offsetHeight : 0; };
  const move = (y, e) => {
    if (!down) return; const dy = y0 - y;
    if (!drag && Math.abs(dy) < 5) return;
    drag = true; if (e && e.cancelable) e.preventDefault();
    if (!isOpen()) { setDock(true); ST.dock = true; }
    ST.dockH = Math.round(Math.max(80, Math.min(innerHeight - 140, h0 + dy))); applyDockH();
  };
  const end = () => { if (!down) return; down = false; if (drag) { store.set('cbp.v3', ST); setTimeout(() => { drag = false; }, 0); return; } if (src === $('#dgrip')) return; toggle(); };
  for (const el of [$('#dgrip'), $('#dbar')]) {
    el.addEventListener('mousedown', e => { if (e.button !== 0) return; e.preventDefault(); start(e.clientY, el); });
    el.addEventListener('touchstart', e => { start(e.touches[0].clientY, el); }, { passive: true });
  }
  addEventListener('mousemove', e => move(e.clientY, e));
  addEventListener('mouseup', end);
  addEventListener('touchmove', e => { if (down) move(e.touches[0].clientY, e); }, { passive: false });
  addEventListener('touchend', end); addEventListener('touchcancel', () => { down = false; });
  $('#dbar').addEventListener('click', e => { e.preventDefault(); if (e.detail === 0) toggle(); });
  $('#dgrip').addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault();
    if (!isOpen()) { setDock(true); ST.dock = true; }
    ST.dockH = Math.max(80, Math.min(innerHeight - 140, $('#tbody').offsetHeight + (e.key === 'ArrowUp' ? 30 : -30))); applyDockH(); store.set('cbp.v3', ST);
  });
})();

/* ---------------- Check, hint, reset, solve ---------------- */
function setMsg(t, cls) { const m = $('#msg'); m.textContent = t; m.className = 'msg' + (cls ? ' ' + cls : ''); }
function grade() {
  if (P.kwAnswer) { const v = U.s.kw || '', k = P.kw, kd = [...new Set(k)].join(''); return { errs: v === k || v === kd ? 0 : 1, total: 1, kw: true }; }
  if (P.mode === 'fm') { const d = fmUser().replace(/ /g, ''), A = P.answer; let e = Math.abs(d.length - A.length); for (let i = 0; i < Math.min(d.length, A.length); i++) if (d[i] !== A[i]) e++; return { errs: e, total: A.length }; }
  const eq = CB.EQ[P.eq]; let e = 0;
  for (const c of P.cells) { let u = P.mode === 'sub' && !subCells() ? (U.map[c.k] || '') : (U.vals[c.i] || ''); if (P.ijTok && u === 'I' && U.ij && U.ij[c.i]) u = U.ij[c.i]; if (!eq(u, c.a)) e++; }
  return { errs: e, total: P.cells.length };
}
function check() {
  if (!P || R.done) return;
  const g = grade();
  if (g.errs <= (g.kw ? 0 : P.tol)) {
    R.el = R.el + (Date.now() - R.tS); R.done = true; R.solved = true;
    if (R.hints === 0) { ST.combo++; ST.best = Math.max(ST.best, ST.combo); } else ST.combo = 0;
    hudCombo(); renderDone(); tick(); setMsg(''); persist(); $('#solved').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
  }
  const st = $('#sheet'); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
  setMsg(g.kw ? (U.s.kw ? 'That isn\'t the keyword yet. Rebuild the alphabet strip and look again.' : 'Enter the keyword in the box above to check.') : P.tol === 0 ? 'Not yet: this one must be exact.' : g.errs > g.total / 2 ? 'Not cracked yet. Keep going.' : 'Close. More than ' + P.tol + ' letters are still off.', 'no');
}
function hint() {
  if (!P || R.done) return;
  const eq = CB.EQ[P.eq];
  if (subCells()) {
    const keys = [...new Set(P.cells.filter(c => P.mode === 'fm' ? U.vals[c.i] !== c.trip : !eq(U.vals[c.i] || '', c.a)).map(c => c.k))];
    if (!keys.length) { setMsg(P.kwAnswer ? 'The plaintext is done. The keyword is up to you.' : 'Nothing left to reveal. Try Check.'); return; }
    const k = keys[Math.floor(Math.random() * keys.length)];
    for (const c of P.cells) if (c.k === k) { const v = P.mode === 'fm' ? c.trip : c.a; U.vals[c.i] = v; const el = $(`#grid input[data-i="${c.i}"]`); el.value = v; el.classList.add('rv'); }
  } else if (P.mode === 'sub' || P.mode === 'fm') {
    const keys = [...new Set(P.cells.map(c => c.k))].filter(k => P.mode === 'fm' ? U.map[k] !== P.sol[k] : P.ijTok ? P.cells.some(c => c.k === k && ((U.ij[c.i] && U.map[k] === 'I') ? U.ij[c.i] : (U.map[k] || '')) !== c.a) : !eq(U.map[k] || '', P.sol[k]));
    if (!keys.length) { if (P.kwAnswer) setMsg('The plaintext is done. The keyword is up to you.'); else setMsg('Nothing left to reveal. Try Check.'); return; }
    const k = keys[Math.floor(Math.random() * keys.length)]; setKey(k, P.sol[k], null);
    if (P.ijTok && P.sol[k] === 'I') { for (const c of P.cells) if (c.k === k) U.ij[c.i] = c.a; restore(); }
    for (const x of $$(`input[data-k="${CSS.escape(k)}"]`)) x.classList.add('rv');
  } else {
    const wrong = P.cells.filter(c => !eq(U.vals[c.i] || '', c.a)); if (!wrong.length) { setMsg('Nothing left to reveal. Try Check.'); return; }
    const c = wrong[Math.floor(Math.random() * wrong.length)]; U.vals[c.i] = c.a; const el = $(`#grid input[data-i="${c.i}"]`); el.value = c.a; el.classList.add('rv');
  }
  R.hints++; ST.combo = 0; hudCombo(); afterChange(); persist(); setMsg('One revealed. Hints end your combo.');
}
function resetPuzzle() {
  if (!P) return;
  U = emptyU(); R = { el: 0, tS: Date.now(), done: false, hints: 0, solved: false, revealed: false, rc: false }; CT = null;
  if (P.type === 'porta' && P.level !== 'state') U.s.pk = P.keyword;
  render(); persist(); setMsg('Cleared. Same puzzle, fresh start.');
}
function solveAll() {
  if (!P || R.done) return;
  if (ST.set.confirm && !$('#bSolve').dataset.armed) { $('#bSolve').dataset.armed = '1'; $('#bSolve').textContent = 'Sure?'; setTimeout(() => { delete $('#bSolve').dataset.armed; $('#bSolve').textContent = 'Solve'; }, 2500); return; }
  delete $('#bSolve').dataset.armed; $('#bSolve').textContent = 'Solve';
  if (subCells()) { for (const c of P.cells) setKey(c.k, P.sol[c.k], null); P.cells.forEach(c => U.vals[c.i] = P.mode === 'fm' ? c.trip : c.a); for (const x of $$('#grid input')) { x.value = U.vals[+x.dataset.i]; x.classList.add('rv'); } }
  else if (P.mode === 'sub' || P.mode === 'fm') { for (const c of P.cells) setKey(c.k, P.sol[c.k], null); if (P.ijTok) { for (const c of P.cells) if (c.a === 'I' || c.a === 'J') U.ij[c.i] = c.a; restore(); } for (const x of $$('#grid input')) x.classList.add('rv'); }
  else { P.cells.forEach(c => U.vals[c.i] = c.a); for (const x of $$('#grid input')) { x.value = U.vals[+x.dataset.i]; x.classList.add('rv'); } }
  if (P.type === 'bacon') { for (const s of P.syms) U.ab[s] = P.symA.includes(s) ? 'A' : 'B'; restore(); }
  if (P.type === 'crypta') { for (const l of P.letters) if (P.given[l] === undefined) U.s['d' + l] = String(P.csol[l]); P.lines.forEach((w, r) => [...w].forEach((l, c) => { U.s['e' + r + '_' + c] = String(P.csol[l]); })); restore(); }
  if (P.kwAnswer) { U.s.kw = P.kw; restore(); }
  R.el = R.el + (Date.now() - R.tS); R.done = true; R.revealed = true; ST.combo = 0;
  hudCombo(); afterChange(); renderDone(); tick(); persist();
}
$('#bCheck').onclick = check; $('#bHint').onclick = hint; $('#bReset').onclick = resetPuzzle; $('#bSolve').onclick = solveAll;
$('#bNew').onclick = () => { fresh(ST.cur); render(); persist(); };

/* ---------------- Settings ---------------- */
function accentIcon(hue) {
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 180; const x = cv.getContext('2d');
    const col = `hsl(${hue} 80% 55%)`; x.fillStyle = '#0f1013'; x.fillRect(0, 0, 180, 180);
    x.strokeStyle = col; x.lineWidth = 9; x.strokeRect(26, 26, 128, 128);
    x.lineWidth = 9; const ln = (y, a, b) => { x.beginPath(); x.moveTo(26 + 128 * a, 26 + 128 * y); x.lineTo(26 + 128 * b, 26 + 128 * y); x.stroke(); };
    ln(.34, .2, .36); ln(.34, .46, .8); ln(.5, .2, .5); ln(.5, .6, .8); ln(.66, .2, .62);
    const url = cv.toDataURL('image/png');
    for (const rel of ['apple-touch-icon', 'icon']) { let l = document.querySelector(`link[rel="${rel}"]`); if (!l) { l = document.createElement('link'); l.rel = rel; document.head.appendChild(l); } l.href = url; }
  } catch (e) { }
}
function applySettings() {
  const st = ST.set;
  document.documentElement.dataset.theme = st.theme;
  const h = +st.hue, light = st.theme === 'light', rs = document.documentElement.style;
  rs.setProperty('--gold', light ? `hsl(${h} 100% 27%)` : `hsl(${h} 80% 55%)`);
  rs.setProperty('--goldd', light ? `hsl(${h} 90% 91%)` : `hsl(${h} 55% 14%)`);
  const hr = $('#hueRange'); if (hr && document.activeElement !== hr) hr.value = h;
  clearTimeout(window.__iconT); window.__iconT = setTimeout(() => accentIcon(h), 300);
  document.documentElement.style.setProperty('--scale', st.scale);
  document.body.classList.toggle('notimer', !st.timer);
  $('.combo').style.display = st.combo ? '' : 'none';
  document.body.classList.toggle('optsHidden', !st.opts);
  $('#optToggle').textContent = st.opts ? 'Hide options ▴' : 'Options ▾';
  $('#optToggle').setAttribute('aria-expanded', st.opts);
  for (const b of $$('[data-set]')) { const [k, v] = b.dataset.set.split(':'); b.setAttribute('aria-pressed', String(st[k]) === v); }
  for (const c of $$('[data-chk]')) c.checked = !!st[c.dataset.chk];
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-set],#setBtn,#setClose,#optToggle,#resetAll,#hueReset'); if (!b) return;
  if (b.id === 'setBtn') { $('#setPanel').hidden = !$('#setPanel').hidden; return; }
  if (b.id === 'setClose') { $('#setPanel').hidden = true; return; }
  if (b.id === 'optToggle') { ST.set.opts = !ST.set.opts; applySettings(); store.set('cbp.v3', ST); return; }
  if (b.id === 'hueReset') { ST.set.hue = 45; applySettings(); store.set('cbp.v3', ST); return; }
  if (b.id === 'resetAll') {
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Tap again to erase everything'; setTimeout(() => { delete b.dataset.armed; b.textContent = 'Erase all saved puzzles'; }, 3000); return; }
    ST.pz = {}; ST.combo = 0; ST.best = 0; P = null; store.set('cbp.v3', ST); hudCombo(); openType(ST.cur); b.textContent = 'Erased'; delete b.dataset.armed; return;
  }
  const [k, v] = b.dataset.set.split(':'); ST.set[k] = k === 'scale' ? +v : v; applySettings(); store.set('cbp.v3', ST);
});
document.addEventListener('change', e => { const c = e.target; if (c.dataset && c.dataset.chk) { ST.set[c.dataset.chk] = c.checked; applySettings(); store.set('cbp.v3', ST); if (c.dataset.chk === 'freqAbove' && P) { render(); } } });
document.addEventListener('input', e => { if (e.target.id === 'hueRange') { ST.set.hue = +e.target.value; applySettings(); store.set('cbp.v3', ST); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#setPanel').hidden = true; });
applySettings();

/* ---------------- Tabs & boot ---------------- */
function showTab(id) {
  for (const b of $$('[data-tab]')) b.setAttribute('aria-selected', b.dataset.tab === id);
  $('#v-practice').hidden = id !== 'practice'; $('#v-manual').hidden = id !== 'manual'; $('#v-generate').hidden = id !== 'generate';
  document.body.classList.toggle('stickbar', id !== 'practice');
  if (window.cbGenShow) window.cbGenShow(id === 'generate');
  $('#tool').style.display = id === 'practice' ? '' : 'none';
  document.body.classList.toggle('dopen', id === 'practice' && $('#tool').classList.contains('open'));
  if (id === 'manual' && window.renderManual) { window.renderManual(); bankNote(); }
}
// The top bar sticks in the Manual and Generate tabs; the section list and jump links need its current height.
if (window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--barh', $('.bar').offsetHeight + 'px')).observe($('.bar'));
hudCombo(); openType(typesFor(ST.div).some(t => t.id === ST.cur) ? ST.cur : 'aristo'); loadOnline();
}
