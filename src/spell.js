/* ---------------------------------------------------------------
   Spelling check for learners' own words.

   Uses Bangor University's Welsh spelling word list (hunspell-cy,
   LGPL; see public/NOTICE-geiriau-sillafu.txt), the same list as
   the Odliadur app. It is loaded only when needed.

   The check only warns. The list has no mutated forms and misses
   some dialect words, so a learner can always add a word anyway.
--------------------------------------------------------------- */

let wordsPromise = null;
let wordSet = null;
let wordArr = null;

export function loadSpellList() {
  if (!wordsPromise) {
    wordsPromise = fetch("/geiriau-sillafu.json")
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((list) => {
        wordArr = list;
        wordSet = new Set(list);
        return true;
      })
      .catch((e) => {
        console.warn("Spelling list unavailable", e);
        wordsPromise = null; // allow a retry later
        return false;
      });
  }
  return wordsPromise;
}

export const spellReady = () => wordSet !== null;

const lower = (s) => s.toLocaleLowerCase("cy");

// Possible unmutated forms of a word (soft, nasal and aspirate
// mutations, and the h- added before vowels).
export function radicals(w) {
  const out = new Set([w]);
  const add = (prefixFrom, prefixTo) => {
    if (w.startsWith(prefixFrom)) out.add(prefixTo + w.slice(prefixFrom.length));
  };
  // nasal
  add("ngh", "c"); add("mh", "p"); add("nh", "t");
  add("ng", "g"); add("m", "b"); add("n", "d");
  // aspirate
  add("ch", "c"); add("ph", "p"); add("th", "t");
  // soft
  add("g", "c"); add("b", "p"); add("d", "t");
  add("f", "b"); add("f", "m"); add("dd", "d");
  add("l", "ll"); add("r", "rh");
  // soft mutation of g- drops it: "ardd" ← "gardd"
  if (/^[aeiouwyâêîôûŵŷ]/.test(w)) out.add("g" + w);
  // h- before a vowel: "ei henw" ← "enw"
  if (/^h[aeiouwyâêîôûŵŷ]/.test(w)) out.add(w.slice(1));
  return [...out];
}

function known(token) {
  return radicals(token).some((r) => wordSet.has(r));
}

// Split a Welsh entry into the words to check.
function tokens(text) {
  return lower(text)
    .replace(/[’‘]/g, "'")
    .split(/[\s\-–—\/.,;:!?()"“”…]+/)
    .flatMap((t) => t.split("'"))
    .map((t) => t.replace(/[^a-zà-ÿŵŷ]/g, ""))
    .filter((t) => t.length > 1 && !/^\d+$/.test(t));
}

// Edit distance where swapping two neighbouring letters counts as one
// mistake ("cadiar" → "cadair"), as it does for a learner typing.
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows = [];
  for (let i = 0; i <= a.length; i++) {
    rows.push(new Array(b.length + 1).fill(0));
    rows[i][0] = i;
  }
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let best = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, rows[i - 2][j - 2] + 1);
      rows[i][j] = v;
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
  }
  return rows[a.length][b.length];
}

function suggest(token) {
  const max = token.length <= 4 ? 1 : 2;
  const found = [];
  for (const w of wordArr) {
    if (Math.abs(w.length - token.length) > max) continue;
    const d = lev(token, w, max);
    if (d <= max) found.push([d, w[0] === token[0] ? 0 : 1, w]);
  }
  found.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2].length - y[2].length);
  return found.slice(0, 3).map((f) => f[2]);
}

// Returns [] when every word is known (or the list isn't loaded),
// otherwise [{ word, suggestions: [...] }].
export function checkWelsh(text) {
  if (!wordSet) return [];
  const seen = new Set();
  const unknown = [];
  for (const t of tokens(text)) {
    if (seen.has(t)) continue;
    seen.add(t);
    if (!known(t)) unknown.push({ word: t, suggestions: suggest(t) });
  }
  return unknown;
}
