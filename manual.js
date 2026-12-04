/* Codebusters Practice — Manual (beginner friendly, worked examples computed live) */
(function () {
const CB = window.CB, AZ = CB.AZ;
let built = false;
const ex = s => `<div class="ex">${s}</div>`;
const sp = s => [...s].join(' ');
const row = (label, s) => (label).padEnd(8, ' ') + sp(s);
const rot = (str, s) => str.slice(s) + str.slice(0, s);
const K = CB.keyed('SCIENCE', AZ);
function shiftFor(kind) { for (const s of [23, 22, 21, 24, 20, 25, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]) { let ok = true; for (let i = 0; i < 26; i++) { const p = kind === 'K2' ? AZ[i] : K[i], c = kind === 'K1' ? AZ[(i + s) % 26] : K[(i + s) % 26]; if (p === c) { ok = false; break; } } if (ok) return s; } return 3; }
const s1 = shiftFor('K1'), s2 = shiftFor('K2');
const k2map = {}; for (let i = 0; i < 26; i++) k2map[AZ[i]] = rot(K, s2)[i];
const enc = (t, m) => [...t].map(c => m[c] || c).join('');
function k3chains(shift) {
  const m = {}; for (let i = 0; i < 26; i++) m[K[i]] = K[(i + shift) % 26];
  const seen = new Set(), chains = [];
  for (const start of K) { if (seen.has(start)) continue; const ch = []; let x = start; while (!seen.has(x)) { seen.add(x); ch.push(x); x = m[x]; } chains.push(ch.join('')); }
  return { m, chains };
}
const k3 = k3chains(2);
function patternTable() {
  const rows = (window.CB_PATTERNS || []).map(([n, p, ws]) => [n, p, ws.filter(w => w.length === n)]).filter(r => r[2].length);
  return `<table class="pt"><tr><th>Letters</th><th>Pattern</th><th>Words</th></tr>${rows.map(([n, p, ws]) => `<tr><td>${n}</td><td class="p">${p}</td><td class="w">${ws.join(' · ')}</td></tr>`).join('')}</table>`;
}
/* worked examples */
const bH = CB.baconCode('H'), bI = CB.baconCode('I');
const fmK = CB.keyed('MORSE', AZ), fmMorse = '....x..', fmPad = fmMorse + 'xx', fmTrips = fmPad.match(/.{3}/g), fmLetters = fmTrips.map(t => fmK[CB.TRIP.indexOf(t)]);
const pKey = 'KEY', pPlain = 'HELLO', pCipher = [...pPlain].map((c, i) => CB.portaEnc(c, pKey[i % 3])).join('');
const cPlain = 'MEETATDAWN' + 'XX', cRows = cPlain.match(/.{3}/g), cOrder = [1, 0, 2], cCipher = cOrder.map(c => cRows.map(r => r[c]).join('')).join('');
const nSq = CB.sq25('SCIENCE'), nP = 'HI', nKey = 'CAT', nNums = [...nP].map((c, i) => [CB.coord(nSq, c), CB.coord(nSq, nKey[i]), CB.coord(nSq, c) + CB.coord(nSq, nKey[i])]);
const sqText = (S, rl, cl) => '    ' + sp(cl) + '\n' + [0, 1, 2, 3, 4].map(r => rl[r] + '   ' + sp(S.slice(r * 5, r * 5 + 5))).join('\n');
const chkPair = ch => { const i = nSq.indexOf(ch); return 'BLACK'[(i / 5) | 0] + 'TOWER'[i % 5]; };
const hNums = (ch, kw) => [0, 1, 2, 3].map(b => { const n = 25 * b + 1 + ((CB.P25.indexOf(ch) - CB.P25.indexOf(kw[b])) % 25 + 25) % 25; return n === 100 ? '00' : String(n).padStart(2, '0'); });

const SECTIONS = [
['aristo', 'Aristocrat', () => `
<p><b>In one sentence:</b> every letter is swapped for a different letter, the same way every time, and the spaces and punctuation stay put.</p>
<h3>How it's made</h3>
<p>The maker writes a swap list called an <i>alphabet</i>. If the list says M → H, then every M in the message becomes H. No letter is ever swapped for itself. There are four kinds of swap list:</p>
<ul>
<li><b>Random:</b> the letters are just shuffled. There's nothing extra to find.</li>
<li><b>K1, K2 and K3:</b> the list is built from a <i>keyword</i>. Write the keyword, skipping repeated letters, then the rest of the alphabet in order. SCIENCE becomes <span class="mono">${K}</span>.</li>
</ul>
<p>What changes between K1, K2 and K3 is which row gets the keyword:</p>
<h4>K2: the cipher row has the keyword (most common)</h4>
${ex(row('Plain', AZ) + '\n' + row('Cipher', rot(K, s2)))}
<p>To encrypt, find each letter in the Plain row and write the letter under it. MEET ME AT NOON becomes <span class="mono">${enc('MEET ME AT NOON', k2map)}</span>.</p>
<h4>K1: the plain row has the keyword</h4>
${ex(row('Plain', K) + '\n' + row('Cipher', rot(AZ, s1)))}
<h4>K3: both rows have the keyword, slid apart</h4>
${ex(row('Plain', K) + '\n' + row('Cipher', rot(K, 2)))}
<h3>How to solve it, step by step</h3>
<ol>
<li><b>Start with one-letter words.</b> They are almost always A or I.</li>
<li><b>Use apostrophes.</b> One letter after an apostrophe is S, T or D ('S, 'T, 'D). Two letters after are RE, VE or LL ('RE, 'VE, 'LL). If it's 'T, the letter just before the apostrophe is almost always N (DON'T, CAN'T). A doubled letter after an apostrophe is always LL.</li>
<li><b>Find THE.</b> The most common three-letter word is almost always THE. The next most common is usually AND.</li>
<li><b>Look right after commas.</b> A short word after a comma is usually a joining word: AND, BUT, FOR, YET, SO, OR, NOR. Three letters? Try AND, BUT or FOR first.</li>
<li><b>Do the two-letter words.</b> Try OF, TO, IN, IT, IS, BE, AS, AT, SO, WE, HE, BY, OR, ON.</li>
<li><b>Count letters.</b> The most common cipher letters are probably E, T, A, O, I, N (remember it as ETAOIN).</li>
<li><b>Use word shapes.</b> A word like X-Y-Z-X has the same letter at both ends. THAT fits A--A. See the pattern table below.</li>
<li><b>Fill and check.</b> Each guess fills that letter everywhere. If a word turns into nonsense, take the guess back.</li>
</ol>
<h3>More solving tips</h3>
<ul>
<li>The first word of a quote is often THE, IT, IF, WE, IN, A, I, THERE or HE WHO.</li>
<li>THE follows a pattern: common letter, less common letter, common letter.</li>
<li>H likes to follow C, S, T, P and W: CH, SH, TH, PH, WH.</li>
<li>Q is almost always followed by U. X often comes after E (EX-).</li>
<li>Doubled letters inside words are usually LL, EE, SS, OO, TT, FF. Never AA or II in normal words.</li>
<li>Long words often start with RE-, UN-, IN-, DIS-, PRE- and end with -ING, -TION, -ED, -LY, -ER, -EST, -MENT, -NESS, -ABLE, -FUL, -LESS.</li>
<li>Quotes love opposites: ALWAYS/NEVER, MORE/LESS, BEST/WORST, EVERYTHING/NOTHING. If you solve one half, guess the other.</li>
<li>Think about who said it. A scientist's quote might have WORLD, NATURE or KNOWLEDGE in it.</li>
<li>Cross off plaintext letters as you use them. Each one can only be used once.</li>
<li>No letter stands for itself, so cipher G can't be G.</li>
</ul>
<h3>Finding the keyword (K1, K2, K3)</h3>
<p>On this site, a K1, K2 or K3 Aristocrat is only marked right when you type in the keyword. Solve the message first, then rebuild the swap list. The workspace builds the strips for you as you fill in letters.</p>
<h4>K2 (keyword in the cipher row)</h4>
<ol><li>Look at the <i>Cipher (K2/K3)</i> strip: plain A–Z on top, your cipher letters underneath.</li><li>Find a stretch of letters in normal order, like T U V W or V W X Y Z. That's the leftover alphabet that comes after the keyword.</li><li>The keyword is just before that stretch. Read backward until the letters stop making sense. (The strip wraps around: the end connects back to the start.)</li><li>Fill any gaps with a real word: KEN _ _ _ _ Y is KENTUCKY, _ _ I G M _ is ENIGMA.</li></ol>
<h4>K1 (keyword in the plain row)</h4>
<p>Same idea, but use the <i>Plain (K1)</i> strip: cipher A–Z on top, your plain letters underneath. Look for the in-order stretch and read the keyword just before it.</p>
<h4>K3 (keyword in both rows): follow the chain</h4>
<p>Both rows are the same keyword alphabet, just slid apart. So if you follow the letters from one to the next, you walk through the keyword alphabet:</p>
<ol><li>Pick any plain letter, like S. Find what it turns into (S → ${k3.m.S}).</li><li>Now look up <i>that</i> letter as a plain letter: ${k3.m.S} → ${k3.m[k3.m.S]}. Keep going: you get a chain.</li><li>If the chain looks like the alphabet in order (…T U V W…), the rows were slid by 1, and the chain <i>is</i> the keyword alphabet. Read the keyword off the front.</li><li>If the chain skips letters (…T V X Z…), the rows were slid by more. Slid by 2, you get two chains. Weave them together, one letter from each in turn.</li></ol>
<p>With SCIENCE slid by 2, the chains are:</p>
${ex(k3.chains.map((c, i) => 'Chain ' + (i + 1) + ': ' + sp(c)).join('\n') + '\nWoven:   ' + sp(k3.chains.length === 2 ? [...k3.chains[0]].map((c, i) => c + (k3.chains[1][i] || '')).join('') : k3.chains[0]))}
<p>Woven together they spell SCIEN…, so the keyword is SCIENCE. For bigger slides, write the chain into every 3rd, 4th or 5th blank of a 26-blank row until the end reads …V W X Y Z.</p>
<p>Answers without repeated letters are accepted too (SCIEN for SCIENCE).</p>
<h3>Word patterns</h3>
<p>Write a word's <i>shape</i>: a dash for a letter that appears once, and A, B, C for letters that repeat. LITTLE is <span class="mono">A-BBA-</span>: L at the start and end, TT in the middle. When a cipher word has the same shape, try these words.</p>
${patternTable()}
<h4>More patterns worth knowing</h4>
<table class="pt"><tr><th>Group</th><th>Words</th></tr>
<tr><td>Tell-tale shapes</td><td class="w">A--A-- ALWAYS · -E-E- NEVER · -EO--E PEOPLE · -E--EE- BETWEEN · E-E-- EVERY · E-E- EVEN, EVER</td></tr>
<tr><td>Two letters</td><td class="w">OF TO IN IT IS BE AS AT SO WE HE BY OR ON DO IF ME MY UP AN GO NO US AM</td></tr>
<tr><td>Three letters</td><td class="w">THE AND FOR ARE BUT NOT YOU ALL ANY CAN HAD HER WAS ONE OUR OUT DAY GET HAS HIM HIS HOW MAN NEW NOW OLD SEE TWO WAY WHO</td></tr>
<tr><td>Four letters</td><td class="w">THAT WITH HAVE THIS WILL YOUR FROM THEY KNOW WANT BEEN GOOD MUCH SOME TIME VERY WHEN COME HERE JUST LIKE LONG MAKE MANY MORE ONLY OVER SUCH TAKE THAN THEM WELL WERE</td></tr>
<tr><td>Five letters</td><td class="w">ABOUT WHERE WHICH THEIR THERE EVERY WOULD AFTER OTHER BEING FIRST GREAT THESE SINCE UNDER WHILE</td></tr>
<tr><td>After a comma</td><td class="w">AND · BUT · FOR · YET · SO · OR · NOR · WHICH · WHEN · BECAUSE</td></tr>
<tr><td>After an apostrophe</td><td class="w">'S 'T 'D 'M · 'RE 'VE 'LL · DON'T CAN'T WON'T IT'S I'M I'LL YOU'RE THEY'VE</td></tr>
<tr><td>Doubled letters</td><td class="w">ALL ADD BEE EGG TOO SEE · BALL BEEN BOOK CALL FEEL FOOD HILL KEEP ROOM SEEN TELL WELL</td></tr>
<tr><td>Letter pairs</td><td class="w">TH HE IN ER AN RE ON AT EN ND TI ES OR TE OF ED IS IT AL AR ST TO NT · CH SH PH WH · CK</td></tr>
<tr><td>Three-letter chunks</td><td class="w">THE AND ING ENT ION HER FOR THA NTH INT ERE TIO TER EST ERS</td></tr>
</table>`],
['timed', 'Timed Aristocrat', () => `
<p><b>In one sentence:</b> question one of every test, an Aristocrat you race the clock on.</p>
<h3>How the bonus works</h3>
<p>The clock stops when your answer has two or fewer mistakes, or at 10 minutes. Your bonus is <b>2 × (600 − seconds)</b>. Solving in 4 minutes (240 seconds) earns 2 × 360 = 720 bonus points.</p>
<h3>How to go fast</h3>
<ol><li>One-letter words, then THE, then AND.</li><li>Use every T and H you place to find THAT, THIS, WITH, WHICH, THERE.</li><li>Fill words after commas and apostrophes next.</li><li>Check as soon as it reads like English. Two wrong letters still count, so don't polish.</li></ol>
<h3>Shortcuts</h3><ul><li>Skip counting letters on the timed question; short words are faster.</li><li>Practice until the first five moves are automatic.</li></ul>`],
['patri', 'Patristocrat', () => `
<p><b>In one sentence:</b> an Aristocrat with all the spaces and punctuation removed, written in groups of five.</p>
<h3>How it's made</h3>
<p>Encrypt exactly like an Aristocrat, then squash the letters together and cut them into fives: MEET ME AT NOON → <span class="mono">${enc('MEETM EATNO ON', k2map)}</span>. The groups of five mean nothing; they're only there to make it easier to read.</p>
<h3>How to solve it, step by step</h3>
<ol><li><b>Count every letter.</b> The most common is probably E. The next few are likely T, A, O, I, N.</li><li><b>Find THE.</b> Look for a three-letter chunk that repeats a lot. It's almost always THE.</li><li><b>Find other common chunks:</b> AND, ING, ION, TION, ENT, ER, HE, IN.</li><li><b>Mark word breaks</b> once you're sure of them. Then it reads like an Aristocrat.</li></ol>
<h3>Shortcuts</h3><ul><li>Q is followed by U. A letter that only ever comes before the same other letter may be Q.</li><li>Vowels spread out. A letter that sits next to almost every other letter is probably a vowel.</li><li>Rare letters (J, K, Q, X, Z) appear 0 to 2 times. Leave them for last.</li><li>K1/K2 Patristocrats on this site ask for the keyword, like keyed Aristocrats.</li></ul>`],
['xeno', 'Xenocrypt', () => `
<p><b>In one sentence:</b> an Aristocrat in Spanish.</p>
<h3>How it's made</h3>
<p>Just like an Aristocrat, but the alphabet has 27 letters: Ñ sits between N and O. Accents are dropped (É becomes E), but Ñ stays its own letter. Keyed alphabets use an English keyword.</p>
<h3>How to solve it, step by step</h3>
<ol><li><b>One-letter words:</b> Y, A, O, E, U. Y ("and") is the most common.</li><li><b>Common short words:</b> DE, LA, EL, EN, QUE, LOS, LAS, SE, DEL, UN, UNA, POR, CON, NO, SU, ES, AL, PARA.</li><li><b>Common letters:</b> E and A lead, then O, S, N, R, I, L, D.</li><li><b>QUE is everywhere,</b> and Q is always followed by U.</li></ol>
<h3>Shortcuts</h3><ul><li>Spanish words usually end in a vowel, S or N.</li><li>Common endings: -CION, -MENTE, -ADO, -IDO, -AR, -ER, -IR, -OS, -AS, -ES.</li><li>K and W almost never show up. A cipher letter that never appears may be one of them.</li><li>Ñ appears in words like AÑO, NIÑO, SUEÑO, ESPAÑA.</li></ul>`],
['bacon', 'Baconian', () => `
<p><b>In one sentence:</b> each letter is written as five symbols from two groups (call them A and B).</p>
<h3>How it's made</h3>
<p>Every letter has a five-letter code made of A's and B's. It's like counting in binary: A = AAAAA, B = AAAAB, C = AAABA, and so on. I and J share a code, and so do U and V, so there are 24 codes. H I becomes:</p>
${ex('H = ' + bH + '\nI = ' + bI + '\nDisguised: ' + [...bH + bI].map(x => x === 'A' ? '●' : '○').join(''))}
<p>Then each A and B is hidden. Here every A is a filled shape and every B is an empty one. Tests may use two sets of letters, black and red card suits, up and down arrows, and so on.</p>
<h3>How to solve it, step by step</h3>
<ol><li>Split the symbols into two families. Tap each symbol in the workspace to mark it A or B.</li><li>Read each group of five against the table.</li><li>If it's nonsense, swap your A's and B's and try again.</li><li>Use the crib: write its codes out and match them to the first groups.</li></ol>
<h3>Shortcuts</h3><ul><li>No code starts with BB (the biggest code, Z, is BABBB). If you see BB at the start of a group, your A's and B's are swapped.</li><li>Letters near the start of the alphabet have lots of A's; E is AABAA.</li><li>With letter groups, each letter is always on the same side. Once you know one letter is A, it's A everywhere.</li></ul>`],
['frac', 'Fractionated Morse', () => `
<p><b>In one sentence:</b> the message is turned into Morse code, cut into chunks of three, and each chunk becomes a letter.</p>
<h3>How it's made</h3>
<ol><li>Write the message in Morse. Put x between letters and xx between words.</li><li>Add x's at the end until the length divides by 3, then cut into chunks of three.</li><li>There are 26 possible chunks (every mix of • – x except xxx). Write a keyword alphabet under them in this fixed order: •••, ••–, ••x, •–•, •––, •–x, … and swap.</li></ol>
${ex('HI          → ' + fmMorse + '\nPadded      → ' + fmPad + '\nChunks      → ' + fmTrips.join('  ') + '\nKeyword MORSE alphabet: ' + fmK + '\nCipher      → ' + fmLetters.join(' '))}
<h3>How to solve it, step by step</h3>
<ol><li>Write the crib in Morse with the x's between its letters (and xx around it if it's a whole word).</li><li>Slide it along the ciphertext chunks. It can start at the 1st, 2nd or 3rd symbol of a chunk.</li><li>Where it lines up without a clash, fill those chunks in.</li><li>Watch the live decode under the puzzle and fix words that look wrong.</li></ol>
<h3>Shortcuts</h3><ul><li>The keyword alphabet runs A–Z after the keyword. Once a few chunks are placed, the gaps between them fill in alphabetical order.</li><li>xxx never appears.</li><li>E is • and T is –, so THE is – x •••• x •. Look for it.</li></ul>`],
['crypta', 'Cryptarithm', () => `
<p><b>In one sentence:</b> a math problem where each letter stands for a different digit, followed by a number code that spells the answer.</p>
<h3>How it's made</h3>
<p>Pick words that make a true sum when you swap in digits, like SEND + MORE = MONEY. No number starts with 0. Then write the answer phrase as digits.</p>
<h3>Worked example: SEND + MORE = MONEY</h3>
<ol><li>MONEY has one more digit than the others, so its first letter came from a carry: <b>M = 1</b>.</li><li>S + M (+ a carry) makes a two-digit number starting with 1, so S is 8 or 9 and O is 0 or 1. M is already 1, so <b>O = 0</b>, and then <b>S = 9</b>.</li><li>E + O = N, but O is 0, so there must be a carry: N = E + 1.</li><li>Work the remaining columns the same way: E = 5, N = 6, D = 7, R = 8, Y = 2.</li></ol>
<h3>How to solve any one</h3>
<ol><li>Find the first letter of a longer answer: it's 1.</li><li>Work column by column from the right. Write down every carry.</li><li>If a column reads X + Y = X, then Y is 0 (no carry coming in) or 9 (carry coming in).</li><li>Fill the letter → digit table, then decode the numbers under the equation.</li></ol>
<h3>Shortcuts</h3><ul><li>Use the given digits first; they were added because the puzzle needs them.</li><li>When stuck, try each possible value for one letter and see which one survives.</li><li>The answer must be exact.</li></ul>`],
['porta', 'Porta', () => `
<p><b>In one sentence:</b> a keyword repeated over the message picks which row of a swap table to use for each letter.</p>
<h3>How it's made</h3>
<p>Write the keyword over the message again and again. Each key letter picks a row of the Porta table: AB, CD, EF, … YZ (A and B use the same row). In that row, each letter A–M swaps with the letter under it.</p>
${ex('Key    ' + sp('KEYKE') + '\nPlain  ' + sp(pPlain) + '\nCipher ' + sp(pCipher))}
<p>The table works both ways, so decoding is the exact same step as encoding.</p>
<h3>How to solve it, step by step</h3>
<ol><li><b>Key given:</b> write the key over the ciphertext, then swap each letter using its row in the workspace table.</li><li><b>Crib given:</b> line the crib up with the start of the ciphertext. Each plain/cipher pair tells you which row (key letter pair) was used.</li><li>Find where the key starts repeating. That's its length. Then decode the rest.</li></ol>
<h3>Shortcuts</h3><ul><li>A–M always turns into N–Z, and N–Z always turns into A–M. That cuts every guess in half.</li><li>Rows come in pairs, so you only learn the key as AB, CD… A real word picks the right letter.</li></ul>`],
['columnar', 'Complete Columnar', () => `
<p><b>In one sentence:</b> the letters stay the same but get scrambled by writing them in rows and reading them in columns.</p>
<h3>How it's made</h3>
<ol><li>Write the message in rows under a keyword, one letter per column. Fill the last row with X's.</li><li>Number the columns by the alphabet order of the keyword letters.</li><li>Read each column top to bottom, in number order.</li></ol>
${ex('Key   C A T\nOrder 2 1 3\n      ' + cRows.map(r => sp(r)).join('\n      ') + '\nRead column 1, then 2, then 3:\n' + cCipher)}
<h3>How to solve it, step by step</h3>
<ol><li>The number of columns must divide the ciphertext length evenly. List the choices.</li><li>Cut the ciphertext into that many equal pieces. Each piece is one column.</li><li>Rearrange the columns until the crib reads across a row. The workspace lets you swap columns and read the rows.</li><li>Read all the rows to get the message (ignore the X's at the end).</li></ol>
<h3>Shortcuts</h3><ul><li>Letters next to each other in the crib are in columns next to each other, in the same row. Each pair tells you which column comes next.</li><li>Common pairs like TH, HE, IN, ER and QU help place the last few columns.</li><li>The X padding is at the end of the last row, so columns ending in X go last.</li></ul>`],
['nihilist', 'Nihilist', () => `
<p><b>In one sentence:</b> letters become two-digit numbers from a square, then a key's numbers are added on.</p>
<h3>How it's made</h3>
<ol><li>Build a 5×5 square: keyword first (no repeats), then the rest of the alphabet. I and J share a box.</li><li>Each letter becomes its row number then column number.</li><li>Do the same for the key, repeat it under the message, and add.</li></ol>
${ex('Keyword SCIENCE:\n' + sqText(nSq, '12345', '12345') + '\n\nPlain  ' + nNums.map((n, i) => nP[i] + '=' + n[0]).join('  ') + '\nKey    ' + nNums.map((n, i) => nKey[i] + '=' + n[1]).join('  ') + '\nCipher ' + nNums.map(n => '  ' + n[2]).join('   '))}
<h3>How to solve it, step by step</h3>
<ol><li>Build the square by hand in the workspace.</li><li>Write the key's numbers under the ciphertext, repeating them.</li><li>Subtract to get each plaintext number, then look it up in the square.</li><li><b>Crib only:</b> subtract the crib's numbers from the ciphertext to get key numbers. When they start repeating, you've found the key length.</li></ol>
<h3>Shortcuts</h3><ul><li>Every square number uses digits 1–5, so every cipher number is between 22 and 110.</li><li>If a cipher number doesn't end in 0, subtract the tens and ones digits separately.</li><li>If it ends in 0, both ones digits were 5.</li><li>A number in the 20s means both rows were 1. 100 or more means both rows were 5.</li></ul>`],
['checker', 'Checkerboard', () => `
<p><b>In one sentence:</b> each letter is written as two letters: its row label and its column label in a 5×5 square.</p>
<h3>How it's made</h3>
<p>Build a keyword square (I/J share a box). Label the rows with one 5-letter word and the columns with another. Each letter becomes row label + column label.</p>
${ex('Rows BLACK, columns TOWER, keyword SCIENCE:\n' + sqText(nSq, 'BLACK', 'TOWER') + '\n\nH → ' + chkPair('H') + '    I → ' + chkPair('I'))}
<h3>How to solve it, step by step</h3>
<ol><li>The first letters of the pairs are the five row labels. The second letters are the five column labels.</li><li>Unscramble each set of five into a word. Write them on the square in the workspace.</li><li>If you know the square's keyword, fill the square in, then decode each pair.</li><li>No keyword? The most common pair is probably E. Use the crib to place more letters.</li></ol>
<h3>Shortcuts</h3><ul><li>The bottom of a keyword square is mostly alphabet order, often ending … V W X Y Z. Pairs that never show up belong down there.</li><li>Once a few boxes are known, alphabet order fills the boxes between them.</li><li>Typing a letter under one pair fills every matching pair.</li></ul>`],
['homo', 'Homophonic', () => `
<p><b>In one sentence:</b> each letter can be written as any of four different numbers, which hides how common it is.</p>
<h3>How it's made</h3>
<p>Pick a 4-letter keyword with no repeats. The numbers 01–100 (100 is written 00) are split into four groups of 25 called bands. Each band counts through the alphabet (I and J together), starting at one keyword letter. With keyword BLUE:</p>
${ex('Band 01–25 starts at B: 01=B 02=C 03=D …\nBand 26–50 starts at L: 26=L 27=M 28=N …\nBand 51–75 starts at U: 51=U 52=V 53=W …\nBand 76–00 starts at E: 76=E 77=F 78=G …\n\nSo C can be written as ' + hNums('C', 'BLUE').join(', '))}
<h3>How to solve it, step by step</h3>
<ol><li>Sort the numbers into the four bands.</li><li>Inside one band, the gap between two numbers equals the gap between their letters.</li><li>The crib tells you some letters. Each one fixes its band's start letter: count back from the letter by its place in the band.</li><li>Type the start letter into the band table and the whole band fills in.</li></ol>
<h3>Shortcuts</h3><ul><li>The vowels sit at fixed gaps in the 25-letter alphabet: A=0, E=4, I=8, O=13, U=19. Numbers in one band with the same gaps are often vowels.</li><li>E is common in every band, so each band's most common number is a good guess for E.</li><li>The four start letters spell a real word. Knowing two letters often gives you the other two.</li></ul>`],
['atbash', 'Atbash (Div B)', () => `
<p><b>In one sentence:</b> the alphabet is flipped, so A becomes Z, B becomes Y, C becomes X, and so on.</p>
<h3>How it's made</h3>
${ex(row('Plain', AZ) + '\n' + row('Cipher', [...AZ].reverse().join('')))}
<p>There's no key. MEET ME AT NOON becomes <span class="mono">${enc('MEET ME AT NOON', Object.fromEntries([...AZ].map((c, i) => [c, AZ[25 - i]])))}</span>. Encoding and decoding are the same step.</p>
<h3>How to solve it</h3>
<ol><li>Write A–M on one line and Z–N under it. Every letter pairs with the one above or below it.</li><li>Swap each cipher letter for its partner.</li></ol>
<h3>Shortcuts</h3><ul><li>Each pair adds up to 25 if you number A=0 … Z=25 (H=7 pairs with S=18).</li><li>Memorize a few pairs: A–Z, E–V, T–G, O–L, H–S, N–M. Those cover most of any message.</li><li>Spot it fast: lots of Z, X, V, G and R in the ciphertext usually means Atbash.</li></ul>`],
['caesar', 'Caesar (Div B)', () => `
<p><b>In one sentence:</b> every letter is moved the same number of places down the alphabet.</p>
<h3>How it's made</h3>
<p>Pick a shift, like 3. A becomes D, B becomes E, … X wraps around to A.</p>
${ex(row('Plain', AZ) + '\n' + row('Cipher', rot(AZ, 3)))}
<h3>How to solve it</h3>
<ol><li>Guess one letter: the most common cipher letter is probably E, or a one-letter word is A or I.</li><li>Count how far it moved. If cipher H stands for E, the shift is 3.</li><li>Move every letter back by that amount.</li></ol>
<h3>Shortcuts</h3><ul><li>One correct letter gives you the whole message, because every letter moves the same amount.</li><li>Check a three-letter word: if it should be THE, all three letters must give the same shift.</li><li>A shift of 13 (ROT13) is its own reverse.</li><li>Not sure? Write out a few shifts of the first word until one makes sense.</li></ul>`],
];
window.renderManual = function () {
  if (built) return; built = true;
  document.getElementById('mnav').innerHTML = SECTIONS.map(([id, name]) => `<a href="#m-${id}" data-mjump="${id}">${name}</a>`).join('');
  document.getElementById('mbody').innerHTML = `<h2>Manual</h2><p class="lead">Every Codebusters cipher, explained from scratch: how it's made, how to break it step by step, and shortcuts for the clock.</p><div class="msec" style="padding-top:0;border:0"><h3 style="margin-top:0">Division B vs. Division C</h3><ul><li>Division B adds <b>Atbash</b> and <b>Caesar</b> at Regionals.</li><li>Division B Aristocrats use only Random or K1 alphabets, and there's no keyword question.</li><li>Division B gets fewer Xenocrypts (0–1 at Regionals, 1–2 at State) than Division C (0–2 at Regionals, 2–3 at State).</li><li>Everything else (Patristocrat, Baconian, Fractionated Morse, Cryptarithm, Porta, Columnar, Nihilist, Checkerboard, Homophonic) works the same way, so the guides below cover both.</li></ul></div>` +
    SECTIONS.map(([id, name, f]) => `<section class="msec" id="m-${id}"><h2>${name}</h2>${f()}<button class="btn" data-go="${id}">Practice ${name}</button></section>`).join('') +
    `<p class="note" style="margin-top:20px">Sources: keyword recovery adapted from <a href="https://websites.nku.edu/~christensen/section%204%20keyword%20ciphers.pdf">Christensen, Keyword Ciphers (NKU)</a>; solving tips drawn from the <a href="https://cryptograms.puzzlebaron.com/tutorial.php">Puzzle Baron cryptogram tutorial</a>. Cipher rules follow the 2026–27 Science Olympiad Codebusters rules.</p><p class="note" id="bankNote"></p>`;
  document.getElementById('mnav').addEventListener('click', e => { const a = e.target.closest('[data-mjump]'); if (!a) return; e.preventDefault(); document.getElementById('m-' + a.dataset.mjump).scrollIntoView({ behavior: 'smooth' }); });
};
})();
