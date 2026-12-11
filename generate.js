/* Codebusters Practice — printable test generator */
(function () {
'use strict';
const CB = window.CB, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const fmt2 = n => n === 100 ? '00' : String(n).padStart(2, '0');

const TYPES = CB.TYPES.map(t => ({ id: t.id, name: t.name })).concat([{ id: 'custom', name: 'Custom (write your own)' }]);
const TNAME = Object.fromEntries(TYPES.map(t => [t.id, t.name]));
const PTS = { aristo: 250, timed: 150, patri: 450, xeno: 400, bacon: 250, frac: 400, crypta: 350, porta: 300, columnar: 350, nihilist: 350, checker: 400, homo: 450, atbash: 150, caesar: 150, custom: 200 };
const ALPHAS = { aristo: ['random', 'K1', 'K2', 'K3'], patri: ['random', 'K1', 'K2'], xeno: ['random', 'K1', 'K2'], timed: ['random'] };
const THEMES = [['any', 'Any'], ['inspire', 'Serious & inspirational'], ['silly', 'Silly & funny'], ['science', 'Science & technology'], ['literature', 'Books & literature'], ['proverbs', 'Proverbs & sayings'], ['sports', 'Sports & adventure']];
const PRESETS = {
  regional: [['timed'], ['aristo', 'random'], ['aristo', 'K1'], ['aristo', 'K2'], ['aristo', 'random'], ['aristo', 'K3'], ['patri', 'random'], ['patri', 'K1'], ['xeno', 'random'], ['bacon'], ['frac'], ['crypta'], ['porta'], ['columnar'], ['nihilist'], ['checker'], ['homo']],
  state: [['timed'], ['aristo', 'random'], ['aristo', 'K1'], ['aristo', 'K2'], ['aristo', 'K3'], ['aristo', 'random'], ['patri', 'random'], ['patri', 'K2'], ['patri', 'random'], ['xeno', 'K1'], ['xeno', 'random'], ['bacon'], ['frac'], ['frac'], ['crypta'], ['porta'], ['columnar'], ['nihilist'], ['checker'], ['homo'], ['homo']],
  quick: [['timed'], ['aristo', 'random'], ['aristo', 'K2'], ['patri', 'random'], ['nihilist'], ['porta']],
  intro: [['timed'], ['atbash'], ['caesar'], ['aristo', 'random'], ['aristo', 'K1'], ['bacon'], ['porta'], ['columnar']],
};
const newQ = (type, alpha) => ({ id: Math.random().toString(36).slice(2, 9), type, pts: PTS[type], alpha: alpha || 'random', open: false, text: '', author: '', kw: '', key2: '', extra: '', askKw: false, showKw: false, qtext: '', body: '', ans: '' });

let G = Object.assign({
  title: 'Science Olympiad — Codebusters Practice', short: 'Codebusters Practice', level: 'regional', diff: 'hard', theme: 'any', len: 'any',
  cover: true, school: 'alternate', key: true,
  ref: { tabula: true, numbers: true, bacon: true, freq: true, morse: true, porta: false },
  qs: PRESETS.regional.map(([t, a]) => newQ(t, a)),
}, store.get('cbp.gen') || {});
G.ref = Object.assign({ tabula: true, numbers: true, bacon: true, freq: true, morse: true, porta: false }, G.ref || {});
const save = () => store.set('cbp.gen', G);
let LAST = null;

/* ---------------- Editor ---------------- */
function optHTML(list, v) { return list.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join(''); }
function qRow(q, i) {
  const al = ALPHAS[q.type];
  const keyed = al && q.alpha !== 'random';
  const usesKw = keyed || ['frac', 'porta', 'nihilist', 'checker', 'homo'].includes(q.type);
  const kwLabel = { nihilist: 'Polybius keyword', checker: 'Polybius keyword', homo: 'Keyword (4 different letters)', porta: 'Keyword', frac: 'Keyword' }[q.type] || 'Keyword';
  const more = q.type === 'custom'
    ? `<label class="gfull">Question text<textarea data-q="qtext" rows="2" placeholder="e.g. Decode this message, which was encoded with ...">${esc(q.qtext)}</textarea></label>
       <label class="gfull">Text to print (ciphertext, puzzle, anything)<textarea data-q="body" rows="3" class="mono">${esc(q.body)}</textarea></label>
       <label class="gfull">Answer for the key<input data-q="ans" value="${esc(q.ans)}"></label>`
    : `${q.type === 'crypta' ? '<p class="gnote gfull">Cryptarithms always use a real-word sum from the bank.</p>' : `<label class="gfull">Your own plaintext (leave blank for a random quote)<textarea data-q="text" rows="2" placeholder="${q.type === 'xeno' ? 'Escribe una frase en español…' : 'Type a quote or message to encode'}">${esc(q.text)}</textarea></label>
       <label>Author<input data-q="author" value="${esc(q.author)}" placeholder="Who said it"></label>`}
       ${usesKw ? `<label>${kwLabel}<input data-q="kw" value="${esc(q.kw)}" placeholder="Random" class="mono"></label>` : ''}
       ${q.type === 'nihilist' ? `<label>Key<input data-q="key2" value="${esc(q.key2)}" placeholder="Random" class="mono"></label>` : ''}
       <label class="gfull">Extra text for the question<input data-q="extra" value="${esc(q.extra)}" placeholder="e.g. It begins with the word THE."></label>
       ${keyed ? `<label class="gchk"><input type="checkbox" data-q="showKw"${q.showKw ? ' checked' : ''}> Give the keyword in the question</label><label class="gchk"><input type="checkbox" data-q="askKw"${q.askKw ? ' checked' : ''}> Ask students for the keyword</label>` : ''}`;
  return `<div class="gq" data-id="${q.id}">
    <div class="gqh"><span class="gn">${q.type === 'timed' ? 'T' : i}</span>
      <select data-q="type" aria-label="Cipher">${optHTML(TYPES.map(t => [t.id, t.name]), q.type)}</select>
      ${al ? `<select data-q="alpha" aria-label="Alphabet">${optHTML(al.map(a => [a, a === 'random' ? 'Random' : a]), q.alpha)}</select>` : ''}
      <label class="gpts"><input type="number" data-q="pts" value="${q.pts}" min="0" step="25" aria-label="Points"> pts</label>
      <span class="gsp"></span>
      <button class="gib" data-act="more" aria-expanded="${q.open}" title="Customize">${q.open ? 'Less' : 'Customize'}</button>
      <button class="gib" data-act="up" title="Move up" aria-label="Move up">↑</button>
      <button class="gib" data-act="down" title="Move down" aria-label="Move down">↓</button>
      <button class="gib" data-act="dup" title="Duplicate" aria-label="Duplicate">⧉</button>
      <button class="gib" data-act="del" title="Remove" aria-label="Remove">✕</button>
    </div>
    ${q.open ? `<div class="gmore">${more}</div>` : ''}
  </div>`;
}
function renderEditor() {
  let n = 0;
  $('#gList').innerHTML = G.qs.map(q => qRow(q, q.type === 'timed' ? 0 : ++n)).join('') || '<p class="gnote">No questions yet. Add one or pick a preset.</p>';
  const tot = G.qs.reduce((s, q) => s + (+q.pts || 0), 0);
  $('#gTotal').textContent = G.qs.length + ' question' + (G.qs.length === 1 ? '' : 's') + ' · ' + tot.toLocaleString() + ' points';
}
function renderSettings() {
  $('#gTitle').value = G.title; $('#gShort').value = G.short;
  $('#gLevel').value = G.level; $('#gDiff').value = G.diff; $('#gLen').value = G.len;
  $('#gTheme').innerHTML = optHTML(THEMES, G.theme);
  $('#gSchool').value = G.school;
  $('#gCover').checked = G.cover; $('#gKey').checked = G.key;
  for (const c of $$('[data-ref]')) c.checked = !!G.ref[c.dataset.ref];
  $('#gAddType').innerHTML = optHTML(TYPES.map(t => [t.id, t.name]), 'aristo');
}
function init() {
  renderSettings(); renderEditor();
  const v = $('#v-generate');
  v.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'gTitle') G.title = t.value; else if (t.id === 'gShort') G.short = t.value;
    const row = t.closest('.gq');
    if (row && t.dataset.q) {
      const q = G.qs.find(x => x.id === row.dataset.id); const k = t.dataset.q;
      if (t.type === 'checkbox') q[k] = t.checked;
      else if (k === 'pts') { q.pts = +t.value || 0; const tot = G.qs.reduce((s, x) => s + (+x.pts || 0), 0); $('#gTotal').textContent = G.qs.length + ' questions · ' + tot.toLocaleString() + ' points'; }
      else if (k !== 'type' && k !== 'alpha') q[k] = t.value;
    }
    save();
  });
  v.addEventListener('change', e => {
    const t = e.target, row = t.closest('.gq');
    if (row && (t.dataset.q === 'type' || t.dataset.q === 'alpha')) {
      const q = G.qs.find(x => x.id === row.dataset.id);
      if (t.dataset.q === 'type') { q.type = t.value; q.pts = PTS[q.type]; if (!ALPHAS[q.type] || !ALPHAS[q.type].includes(q.alpha)) q.alpha = 'random'; }
      else q.alpha = t.value;
      renderEditor(); save(); return;
    }
    if (t.id === 'gLevel') G.level = t.value; else if (t.id === 'gDiff') G.diff = t.value; else if (t.id === 'gLen') G.len = t.value;
    else if (t.id === 'gTheme') G.theme = t.value; else if (t.id === 'gSchool') G.school = t.value;
    else if (t.id === 'gCover') G.cover = t.checked; else if (t.id === 'gKey') G.key = t.checked;
    else if (t.dataset.ref) G.ref[t.dataset.ref] = t.checked;
    save();
  });
  v.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const row = b.closest('.gq');
    if (row && b.dataset.act) {
      const i = G.qs.findIndex(x => x.id === row.dataset.id), q = G.qs[i];
      if (b.dataset.act === 'more') q.open = !q.open;
      else if (b.dataset.act === 'up' && i > 0) [G.qs[i - 1], G.qs[i]] = [G.qs[i], G.qs[i - 1]];
      else if (b.dataset.act === 'down' && i < G.qs.length - 1) [G.qs[i + 1], G.qs[i]] = [G.qs[i], G.qs[i + 1]];
      else if (b.dataset.act === 'dup') G.qs.splice(i + 1, 0, Object.assign({}, q, { id: Math.random().toString(36).slice(2, 9) }));
      else if (b.dataset.act === 'del') G.qs.splice(i, 1);
      renderEditor(); save(); return;
    }
    if (b.dataset.preset) {
      if (b.dataset.preset === 'clear') G.qs = [];
      else if (b.dataset.preset === 'random') {
        const n = Math.max(1, Math.min(40, +$('#gRandN').value || 12)); const ids = CB.TYPES.map(t => t.id).filter(t => t !== 'timed');
        G.qs = [newQ('timed')].concat(Array.from({ length: n }, () => { const t = ids[Math.floor(Math.random() * ids.length)]; const al = ALPHAS[t]; return newQ(t, al ? al[Math.floor(Math.random() * al.length)] : 'random'); }));
      } else G.qs = PRESETS[b.dataset.preset].map(([t, a]) => newQ(t, a));
      renderEditor(); save(); return;
    }
    if (b.id === 'gAdd') { const t = $('#gAddType').value; G.qs.push(newQ(t, ALPHAS[t] ? ALPHAS[t][0] : 'random')); renderEditor(); save(); return; }
    if (b.id === 'gGo') { build(); return; }
    if (b.id === 'gPrint' || b.id === 'gPrint2') { if (LAST) printTest(); return; }
  });
}

/* ---------------- Question content ---------------- */
const cw = s => `<b class="tcw">${esc(s)}</b>`;
const cline = lines => lines.map(l => `<div class="tct">${esc(l)}</div>`).join('');
function wrapWords(words, max) {
  const out = []; let cur = '';
  for (const w of words) { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  if (cur) out.push(cur); return out;
}
function cipherText(P) { return P.words.map(w => w.map(c => c.p || c.c).join('')); }
function freqTable(P, alpha, kind) {
  const cnt = {}; for (const c of P.cells) cnt[c.k || c.c] = (cnt[c.k || c.c] || 0) + 1;
  const L = [...alpha];
  const hdr = `<tr><th class="tl${kind ? ' tk' : ''}">${kind || ''}</th>${L.map(l => `<th>${l}</th>`).join('')}</tr>`;
  const fr = `<tr><th class="tl">Frequency</th>${L.map(l => `<td class="tf">${cnt[l] || ''}</td>`).join('')}</tr>`;
  const rp = `<tr><th class="tl">Replacement</th>${L.map(() => '<td></td>').join('')}</tr>`;
  return `<table class="tft">${kind === 'K2' ? rp + hdr + fr : hdr + fr + rp}</table>`;
}
function boxes(groups, opts = {}) {
  return `<div class="tbx">${groups.map(g => `<table class="tbg${opts.wide ? ' w' + opts.wide : ''}"><tr>${g.map(t => `<td class="tt">${esc(t)}</td>`).join('')}</tr><tr>${g.map(() => '<td class="tb"></td>').join('')}</tr></table>`).join('')}</div>`;
}
function polyGrid(blankHead) {
  const h = i => blankHead ? '' : i;
  let s = `<table class="tpg"><tr><th></th>${[1, 2, 3, 4, 5].map(i => `<th>${h(i)}</th>`).join('')}</tr>`;
  for (let r = 1; r <= 5; r++) s += `<tr><th>${h(r)}</th>${'<td></td>'.repeat(5)}</tr>`;
  return s + '</table>';
}
const kwWord = q => q.kw ? CB.lettersOf(CB.norm(q.kw), CB.AZ) : '';
function infoSentences(P, skip = []) {
  const out = [];
  for (const [k, v] of P.info || []) {
    if (['Answer', 'Clock', 'Note'].includes(k) || skip.includes(k)) continue;
    if (k === 'Crib') out.push(v.replace(/\b([A-Z]{2,})\b/g, m => cw(m)));
    else if (k === 'Key length') out.push(esc(v));
    else if (k === 'Given') out.push('You are told that ' + esc(v));
    else if (k === 'Polybius keyword') out.push('The Polybius keyword is ' + cw(v) + '.');
    else if (k === 'Key') out.push('The key is ' + cw(v) + '.');
    else if (k === 'Keyword') out.push('The keyword is ' + cw(v) + '.');
    else out.push(esc(v));
  }
  return out.join(' ');
}
function by(P) { return P.quote && P.quote.a && !/^(Unknown|Refranes|Cryptarithm)$/.test(P.quote.a) ? ' which is a quote by ' + esc(P.quote.a) : ''; }

function questionBody(q, P) {
  const t = q.type, extra = q.extra ? ' ' + esc(q.extra) : '';
  let lead = '', body = '', key = '';
  const keyed = P.alphaKind && P.alphaKind !== 'random';
  const alphaTxt = keyed ? ` encoded with a ${P.alphaKind} alphabet${q.showKw ? ' with a keyword of ' + cw(P.kw) : ''}` : '';
  const askKw = keyed && q.askKw ? ` What was the keyword used to encode it?` : '';
  const kwLine = keyed && q.askKw ? `<div class="tkwl">Keyword: <span></span></div>` : '';
  if (t === 'aristo' || t === 'timed' || t === 'atbash' || t === 'caesar') {
    if (t === 'timed') lead = `Solve this quote${by(P)}. When you have solved it, raise your hand so that the time can be recorded and the solution checked.${extra}`;
    else if (t === 'aristo') lead = `Solve this Aristocrat${by(P)}${alphaTxt}.${askKw}${extra}`;
    else lead = `Decode this quote${by(P)} which has been encoded with the ${t === 'atbash' ? 'Atbash' : 'Caesar'} cipher.${extra}`;
    body = cline(wrapWords(cipherText(P), 52)) + kwLine + freqTable(P, CB.AZ, keyed ? P.alphaKind : '');
  } else if (t === 'patri') {
    const L = P.cells.map(c => c.c).join(''); const g = L.match(/.{1,5}/g);
    lead = `Solve this Patristocrat${by(P)}${alphaTxt}.${askKw}${extra}`;
    body = cline(wrapWords(g, 54)) + kwLine + freqTable(P, CB.AZ, keyed ? P.alphaKind : '');
  } else if (t === 'xeno') {
    lead = `Solve this Xenocrypt which is a quote in Spanish${P.quote && !/^(Refr|Unknown)/.test(P.quote.a) ? ' by ' + esc(P.quote.a) : ''}${keyed ? ` and has been encoded with a ${P.alphaKind} alphabet using an English keyword${q.showKw ? ' of ' + cw(P.kw) : ''}` : ''}.${askKw}${extra}`;
    body = cline(wrapWords(cipherText(P), 52)) + kwLine + freqTable(P, CB.ES, keyed ? P.alphaKind : '');
  } else if (t === 'bacon') {
    const letters = P.variant === 'letters';
    lead = `The following ${letters ? 'strange letters encode' : 'symbols encode'} a phrase${by(P)} using a Baconian alphabet. ${infoSentences(P)}${extra}`;
    if (letters) { const s = P.cells.map(c => c.g.join('')).join(''); body = cline(s.match(/.{1,55}/g)); }
    else body = cline(wrapWords(P.cells.map(c => c.g.join('')), 50));
  } else if (t === 'frac') {
    lead = `Solve this quote${by(P)} which has been encoded using the Fractionated Morse cipher. ${infoSentences(P)}${extra}`;
    const sym = ch => ch === '.' ? '●' : ch === '-' ? '–' : '×';
    const rows = []; for (let i = 0; i < P.cells.length; i += 15) rows.push(P.cells.slice(i, i + 15));
    body = rows.map(r => `<table class="tfm"><tr><th>Cipher</th>${r.map(c => `<td colspan="3" class="tt">${esc(c.c)}</td>`).join('')}</tr><tr><th>Morse</th>${r.map(() => '<td class="m"></td><td class="m"></td><td class="m"></td>').join('')}</tr><tr class="pl"><th>Plain</th>${r.map(() => '<td></td><td></td><td></td>').join('')}</tr></table>`).join('') +
      `<table class="tfk"><tr><th>Replacement</th>${CB.TRIP.map(() => '<td class="rp"></td>').join('')}</tr>${[0, 1, 2].map(k => `<tr><th></th>${CB.TRIP.map(x => `<td>${sym(x[k])}</td>`).join('')}</tr>`).join('')}</table>`;
  } else if (t === 'crypta') {
    lead = `Solve this cryptarithm in base 10. Each letter stands for a different digit, and no number starts with 0. Then use your digits to decode the phrase below.${extra}`;
    const w = Math.max(...P.lines.map(l => l.length));
    const pad = s => ' '.repeat(w - s.length) + s.split('').join(' ');
    body = `<div class="teq"><div>  ${esc(pad(P.lines[0]))}</div><div class="u">${P.op === '+' ? '+' : '−'} ${esc(pad(P.lines[1]))}</div><div>  ${esc(pad(P.lines[2]))}</div></div>` +
      `<table class="tft tdg"><tr><th class="tl">Digit</th>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<th>${d}</th>`).join('')}</tr><tr><th class="tl">Letter</th>${'<td></td>'.repeat(10)}</tr></table>` +
      boxes(P.words.map(wd => wd.map(c => c.c)));
  } else if (t === 'porta') {
    lead = `Decode this quote${by(P)} which has been encoded with the Porta cipher. ${infoSentences(P)}${extra}`;
    body = boxes(P.words.map(wd => wd.map(c => c.c)));
  } else if (t === 'columnar') {
    lead = `Solve this quote${by(P)} which has been encoded with the Complete Columnar cipher. ${infoSentences(P)}${extra}`;
    body = cline(wrapWords(P.cipher.match(/.{1,5}/g), 54)) + boxes(P.words.map(wd => wd.map(() => ' ')));
  } else if (t === 'nihilist') {
    lead = `Decode this quote${by(P)} which has been encoded with the Nihilist Substitution cipher. ${infoSentences(P)}${extra}`;
    body = boxes(P.words.map(wd => wd.map(c => c.c)), { wide: 2 }) + `<div class="tside"><div><b>Polybius square</b>${polyGrid(false)}</div></div>`;
  } else if (t === 'checker') {
    lead = `Decode this quote${by(P)} which has been encoded with the Checkerboard cipher. ${infoSentences(P)}${extra}`;
    body = boxes(P.words.map(wd => wd.map(c => c.c)), { wide: 2 }) + `<div class="tside"><div><b>Checkerboard</b>${polyGrid(true)}</div></div>`;
  } else if (t === 'homo') {
    lead = `Decode this quote${by(P)} which has been encoded with the Homophonic cipher. ${infoSentences(P)}${extra}`;
    body = boxes(P.words.map(wd => wd.map(c => c.c)), { wide: 2 }) +
      `<table class="tft thp"><tr>${[...CB.P25].map(l => `<th>${l === 'I' ? 'I/J' : l}</th>`).join('')}</tr>${[0, 1, 2, 3].map(() => `<tr>${'<td></td>'.repeat(25)}</tr>`).join('')}</table>`;
  }
  return { lead, body };
}
function answerOf(q, P) {
  if (q.type === 'custom') return esc(q.ans || '');
  let s = P.quote ? esc(P.quote.t) : '';
  const bits = [];
  if (P.quote && P.quote.a && !/^(Unknown|Cryptarithm)$/.test(P.quote.a)) bits.push('— ' + esc(P.quote.a));
  if (P.type === 'crypta') { s = esc(P.quote.t); bits.unshift('Digits 0–9: ' + cw(P.letters.slice().sort((a, b) => P.csol[a] - P.csol[b]).join(''))); }
  if (P.kw && ['aristo', 'patri', 'xeno', 'timed'].includes(P.type) && P.alphaKind && P.alphaKind !== 'random') bits.push('Keyword ' + cw(P.kw) + ' (' + P.alphaKind + ')');
  if (P.type === 'porta') bits.push('Key ' + cw(P.keyword));
  if (P.type === 'nihilist') bits.push('Polybius keyword ' + cw(P.polyKW) + ', key ' + cw(P.key));
  if (P.type === 'checker') bits.push('Polybius keyword ' + cw(P.polyKW) + ', rows ' + cw(P.rowW) + ', columns ' + cw(P.colW));
  if (P.type === 'homo') bits.push('Keyword ' + cw(P.hkw));
  if (P.type === 'caesar') bits.push('Shift ' + P.shift);
  if (P.type === 'columnar') bits.push(P.n + ' columns');
  if (P.type === 'bacon') bits.push('A = ' + esc((P.symA || []).join(' ')));
  if (P.type === 'frac') bits.push('Alphabet keyword ' + cw(P.kw));
  return s + (bits.length ? `<div class="tak">${bits.join(' · ')}</div>` : '');
}

/* ---------------- Reference pages ---------------- */
function refPages() {
  const AZ = CB.AZ, pages = [];
  let a = '<p class="tref-h">The following tables might be useful during the event.</p>';
  if (G.ref.tabula) {
    a += `<table class="trt"><tr><th></th>${[...AZ].map(l => `<th>${l}</th>`).join('')}</tr>${[...AZ].map((r, i) => `<tr><th>${r}</th>${[...AZ].map((_, j) => `<td>${AZ[(i + j) % 26]}</td>`).join('')}</tr>`).join('')}</table>`;
  }
  if (G.ref.numbers) {
    a += `<table class="trs"><tr>${[...AZ].map(l => `<th>${l}</th>`).join('')}</tr><tr>${[...AZ].map((_, i) => `<td>${i}</td>`).join('')}</tr></table>`;
    a += `<table class="trs"><tr>${[...AZ].map(l => `<th>${l}</th>`).join('')}</tr><tr>${[...AZ].reverse().map(l => `<td>${l}</td>`).join('')}</tr></table>`;
    const inv = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25], iv = x => { for (let y = 1; y < 26; y++) if (x * y % 26 === 1) return y; };
    a += `<table class="trs trn"><tr>${inv.map(x => `<td>${x}</td>`).join('')}</tr><tr>${inv.map(x => `<td>${iv(x)}</td>`).join('')}</tr></table>`;
  }
  if (G.ref.bacon) {
    const L = [...CB.BAC], cols = [L.slice(0, 6), L.slice(6, 12), L.slice(12, 18), L.slice(18, 24)];
    const lab = l => l === 'I' ? 'I/J' : l === 'U' ? 'U/V' : l;
    a += `<div class="tbac">${cols.map(c => `<table>${c.map(l => `<tr><th>${CB.baconCode(l)}</th><td>${lab(l)}</td></tr>`).join('')}</table>`).join('')}</div>`;
  }
  if (G.ref.porta) {
    a += `<table class="trs trp"><tr><th>Key</th>${[...'ABCDEFGHIJKLM'].map(l => `<th>${l}</th>`).join('')}</tr>${[...Array(13).keys()].map(k => `<tr><th>${AZ[2 * k]}${AZ[2 * k + 1]}</th>${[...'ABCDEFGHIJKLM'].map((l, i) => `<td>${AZ[13 + (i + k) % 13]}</td>`).join('')}</tr>`).join('')}</table>`;
  }
  if (G.ref.tabula || G.ref.numbers || G.ref.bacon || G.ref.porta) pages.push(a);
  let b = '';
  if (G.ref.freq) {
    const EN = [['E', 12.51], ['T', 9.25], ['A', 8.04], ['O', 7.60], ['I', 7.26], ['N', 7.09], ['S', 6.54], ['R', 6.12], ['H', 5.49], ['L', 4.14], ['D', 3.99], ['C', 3.06], ['U', 2.71], ['M', 2.53], ['F', 2.30], ['P', 2.00], ['G', 1.96], ['W', 1.92], ['Y', 1.73], ['B', 1.54], ['V', 0.99], ['K', 0.67], ['X', 0.19], ['J', 0.16], ['Q', 0.11], ['Z', 0.09]];
    const ESF = [['E', 14.08], ['A', 12.16], ['O', 9.20], ['S', 7.20], ['N', 6.83], ['R', 6.41], ['I', 5.98], ['L', 5.24], ['D', 4.67], ['T', 4.60], ['U', 4.69], ['C', 3.87], ['M', 3.08], ['P', 2.89], ['B', 1.49], ['H', 1.18], ['Q', 1.11], ['Y', 1.09], ['V', 1.05], ['G', 1.00], ['F', 0.69], ['J', 0.52], ['Z', 0.47], ['Ñ', 0.17], ['X', 0.14], ['K', 0.11], ['W', 0.04]];
    const cols = (arr, per) => { const c = []; for (let i = 0; i < arr.length; i += per) c.push(arr.slice(i, i + per)); return `<div class="tfq">${c.map(col => `<div>${col.map(([l, p]) => `<div>${l} - ${p.toFixed(2).padStart(6, ' ')}%</div>`).join('')}</div>`).join('')}</div>`; };
    b += `<h2 class="th2">Frequency Table of English letters:</h2>${cols(EN, 6)}<h2 class="th2">Frequency Table of Spanish letters:</h2>${cols(ESF, 6)}`;
    b += `<p class="tsmall">For the purposes of cryptograms it is customary to treat n and ñ as distinct letters, but a and á are the same letter. Likewise for e and é, and i and í. In other words, all the accent marks get amputated when working with cryptograms. Also, while some older Spanish dictionaries consider ch, ll, and rr, to be their own letters—this has fallen out of modern usage. Accordingly, “burro” is considered as five letters: “b-u-r-r-o” and not as four letters “b-u-rr-o.”</p>`;
  }
  if (G.ref.morse) {
    const M = CB.MORSE, d = s => s.replace(/\./g, '●').replace(/-/g, '–');
    const DIG = { 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
    const grp = [['A', 'B', 'C', 'D', 'E'], ['F', 'G', 'H', 'I', 'J'], ['K', 'L', 'M', 'N', 'O'], ['P', 'Q', 'R', 'S', 'T'], ['U', 'V', 'W', 'X', 'Y', 'Z']];
    b += `<h2 class="th2">Morse Code:</h2><div class="tmc">${grp.map(g => `<table>${g.map(l => `<tr><td class="c">${l}</td><td>${d(M[l])}</td></tr>`).join('')}</table>`).join('')}</div>`;
    b += `<div class="tmc">${[[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]].map(g => `<table>${g.map(n => `<tr><td class="c">${n}</td><td>${d(DIG[n])}</td></tr>`).join('')}</table>`).join('')}</div>`;
    const inv = [['.', 'E'], ['..', 'I'], ['...', 'S'], ['....', 'H'], ['-...', 'B'], ['-----', '0'], ['.....', '5']];
    const cols2 = [
      [['.', 'E'], ['..', 'I'], ['...', 'S'], ['....', 'H'], ['-...', 'B'], ['-----', '0'], ['.....', '5']],
      [['-', 'T'], ['.-', 'A'], ['..-', 'U'], ['...-', 'V'], ['-..-', 'X'], ['.----', '1'], ['-....', '6']],
      [['-.', 'N'], ['.-.', 'R'], ['..-.', 'F'], ['-.-.', 'C'], ['..---', '2'], ['--...', '7']],
      [['--', 'M'], ['.--', 'W'], ['.-..', 'L'], ['-.--', 'Y'], ['...--', '3'], ['---..', '8']],
      [['-..', 'D'], ['.--.', 'P'], ['--..', 'Z'], ['....-', '4'], ['----.', '9']],
      [['-.-', 'K'], ['.---', 'J'], ['--.-', 'Q']], [['--.', 'G']], [['---', 'O']]];
    void inv;
    b += `<div class="tmc tmi">${cols2.map(c => `<table>${c.map(([m, l]) => `<tr><td class="r">${d(m)}</td><td class="c">${l}</td></tr>`).join('')}</table>`).join('')}</div>`;
  }
  if (b) pages.push(b);
  return pages;
}

/* ---------------- Assembly & pagination ---------------- */
function coverPage(items) {
  const rows = items.map(it => `<tr><td>${it.label}</td><td>${it.q.pts}</td><td></td><td></td><td></td></tr>`).join('');
  return `<h1 class="th1">${esc(G.title)}</h1>
  <div class="tcov">Names of participants: (Please print neatly)</div>
  <div class="tline"></div><div class="tline"></div><div class="tline"></div>
  <div class="tcov tsch">School Name: <span class="tline2"></span></div>
  <p class="tcov"><b>Team Number:</b> ____________________</p>
  <p class="tcov"><b>Warning:</b> Do not open this packet until given permission to do so.</p>
  ${refPagesExist() ? '<p class="tcov"><b>Note:</b> There are useful notes after this page.</p>' : ''}
  <p class="tcov"><b>Scoring:</b><br>${items.some(it => it.q.type === 'timed') ? 'Time to solve first problem: ______________________________ (use to calculate Bonus below)' : ''}</p>
  <table class="tsc" style="--rh:${Math.max(11, Math.min(18, Math.floor(470 / (items.length + 3))))}px"><tr><th>Question</th><th>Value</th><th>Incorrect letters</th><th>Deduction</th><th>Score</th></tr>${rows}
  ${items.some(it => it.q.type === 'timed') ? '<tr class="tbon"><th>Bonus</th><td></td><td colspan="2"></td><td></td></tr>' : ''}
  <tr class="tbon"><th>Final Score</th><td colspan="4"></td></tr></table>`;
}
const refPagesExist = () => Object.values(G.ref).some(Boolean);
function build() {
  const btn = $('#gGo'); btn.disabled = true; btn.textContent = 'Generating…';
  const go = () => { try { buildNow(); } finally { btn.disabled = false; btn.textContent = 'Generate test'; } };
  const fr = document.fonts && document.fonts.ready; setTimeout(() => fr ? fr.then(go, go) : go(), 20);
}
function buildNow() {
  if (!G.qs.length) { $('#gMsg').textContent = 'Add at least one question first.'; return; }
  $('#gMsg').textContent = '';
  let n = 0; const items = [];
  for (const q of G.qs) {
    const label = q.type === 'timed' ? 'Timed' : String(++n);
    let P = null;
    if (q.type !== 'custom') {
      const seed = (Math.random() * 4294967296) >>> 0;
      P = CB.generate(q.type, seed, { level: G.level, len: G.len, alpha: q.alpha, diff: G.diff, theme: G.theme, div: 'C', custom: { text: q.text, author: q.author, kw: q.kw, key2: q.key2 } });
    }
    items.push({ q, P, label });
  }
  LAST = items;
  // question blocks
  const blocks = items.map(it => {
    const { q, P, label } = it;
    let lead, body;
    if (q.type === 'custom') { lead = esc(q.qtext || 'Solve this.'); body = cline((q.body || '').split('\n').flatMap(l => wrapWords(l.split(/\s+/).filter(Boolean), 54))); }
    else ({ lead, body } = questionBody(q, P));
    const head = q.type === 'timed' ? `Timed Question <b>[${q.pts} points]</b> ${lead}` : `${label}) <b>[${q.pts} points]</b> ${lead}`;
    return `<div class="tq" data-label="${q.type === 'timed' ? 'Timed Question' : label + ')'}"><div class="tqh">${head}</div>${body}</div>`;
  });
  const pa = $('#printArea');
  pa.style.display = '';
  pa.innerHTML = '<div class="tscale"><div class="tprev"></div></div>';
  const prev = pa.querySelector('.tprev');
  const mk = h => { const d = document.createElement('div'); d.innerHTML = h.trim(); return [...d.children]; };
  // flows: [{kind, nodes, own}]  own = start on a fresh page
  const flows = [];
  if (G.cover) flows.push({ kind: 'cover', nodes: [wrapFlow(coverPage(items))], own: true });
  for (const r of refPages()) flows.push({ kind: 'ref', nodes: [wrapFlow(r)], own: true });
  blocks.forEach((b, i) => flows.push({ kind: 'q', nodes: mk(b), own: items[i].q.type === 'timed', alone: items[i].q.type === 'timed' }));
  if (G.key) {
    const kb = items.map(({ q, P, label }) => `<div class="tka"><b>${q.type === 'timed' ? 'Timed' : label + ')'}</b> <span class="tkt">${esc(q.type === 'custom' ? 'Custom' : P.name)}${P && P.alphaKind && P.alphaKind !== 'random' ? ' (' + P.alphaKind + ')' : ''}</span><div>${answerOf(q, P)}</div></div>`);
    flows.push({ kind: 'key', nodes: mk('<h2 class="th2">Answer Key</h2>' + kb.join('')), own: true });
  }
  let qp = 0, paper = null, kindNow = null, forceNew = false;
  const pages = [];
  const newPage = kind => {
    const sec = document.createElement('section'); sec.className = 'tpage';
    let head = '';
    if (kind === 'q' || kind === 'key') {
      qp++;
      const sch = G.school === 'every' || (G.school === 'alternate' && qp % 2 === 0);
      head = `<div class="thd"><span></span><span>${esc(G.short)}${kind === 'key' ? ' — Answer Key' : ''}</span><span>${sch && kind === 'q' ? 'School:__________' : ''}</span></div>`;
    }
    sec.innerHTML = `<div class="tpaper">${head}</div><div class="tft-pg"></div>`;
    prev.appendChild(sec); pages.push(sec); kindNow = kind;
    paper = sec.firstElementChild; paper._n = paper.children.length; return paper;
  };
  const fits = p => p.scrollHeight <= p.clientHeight + 1;
  const contentCount = p => p.children.length - p._n;
  // move the last piece of `node` into `cont`; returns false if nothing more can move
  function takeLast(node, cont) {
    const minKeep = node.classList.contains('tq') ? 2 : 1;
    const kids = [...node.children];
    const at = () => cont.children[cont._h || 0] || null;
    if (kids.length > minKeep) { cont.insertBefore(kids[kids.length - 1], at()); return true; }
    const last = kids[kids.length - 1];
    if (last && last.children.length > 1 && /\b(tbx|tflow|tmc|tfq|tbac)\b/.test(last.className) === false && last.tagName !== 'TABLE') return false;
    if (last && last.tagName === 'TABLE' && last.rows.length > 3 && !last.classList.contains('tfm')) {
      let t = at(); if (!t || t._split !== last) { t = last.cloneNode(false); t._split = last; t.appendChild(document.createElement('tbody')); cont.insertBefore(t, at()); const hr = last.rows[0].cloneNode(true); t.tBodies[0].appendChild(hr); }
      const r = last.rows[last.rows.length - 1]; t.tBodies[0].insertBefore(r, t.rows[1] || null); return true;
    }
    if (last && last.children.length > 1) {
      let t = at(); if (!t || t._split !== last) { t = last.cloneNode(false); t._split = last; cont.insertBefore(t, at()); }
      t.insertBefore(last.lastElementChild, t.firstChild); return true;
    }
    return false;
  }
  function place(node, kind, own) {
    if (!paper || own || kind !== kindNow || forceNew) { newPage(kind); forceNew = false; }
    paper.appendChild(node);
    if (fits(paper)) return;
    if (contentCount(paper) > 1) { node.remove(); newPage(kind); paper.appendChild(node); if (fits(paper)) return; }
    // too tall for an empty page: split it
    const cont = node.cloneNode(false); cont._h = 0;
    if (node.classList.contains('tq')) { const h = document.createElement('div'); h.className = 'tqh'; h.innerHTML = `<i>${esc(node.dataset.label)} (continued)</i>`; cont.appendChild(h); cont._h = 1; }
    let guard = 0;
    while (!fits(paper) && guard++ < 400) if (!takeLast(node, cont)) break;
    if (cont.children.length > (cont._h || 0)) place(cont, kind, true);
  }
  for (const f of flows) {
    f.nodes.forEach((n, i) => {
      if (f.kind !== 'q' && n.classList.contains('tflow')) { place(n, f.kind, f.own && i === 0); return; }
      place(n, f.kind, f.own && i === 0);
    });
    if (f.alone) forceNew = true;
  }
  const N = pages.length;
  pages.forEach((sec, i) => { sec.querySelector('.tft-pg').textContent = `Page ${i + 1} of ${N}`; });
  $('#gPrev').hidden = false; $('#gPrint').disabled = false;
  $('#gInfo').textContent = N + ' pages · ' + items.length + ' questions';
  fitPreview(); pa.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function wrapFlow(h) { const d = document.createElement('div'); d.className = 'tflow'; d.innerHTML = h; return d; }
function fitPreview() {
  const pa = $('#printArea'); if (!pa) return; const sc = pa.querySelector('.tscale'), pv = pa.querySelector('.tprev'); if (!sc) return;
  const z = Math.min(1, Math.max(0.2, (pa.clientWidth - 8) / 816));
  pv.style.transform = z < 1 ? `scale(${z})` : ''; sc.style.width = (816 * z) + 'px'; sc.style.height = (pv.scrollHeight * z) + 'px';
}
addEventListener('resize', fitPreview);
function printTest() {
  try { window.print(); }
  catch (e) { $('#gMsg').textContent = 'Printing is blocked here. Open the site in its own browser tab to print or save as PDF.'; }
}
window.cbGenShow = on => { const pa = $('#printArea'); if (pa) pa.style.display = on ? '' : 'none'; if (on) fitPreview(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
