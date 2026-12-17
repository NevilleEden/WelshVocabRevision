/* ---------------------------------------------------------------
   Word suggestions for "Fy ngeiriau": type English (or Welsh) and
   pick the Welsh word to add.

   Data: public/geiriadur-en-cy.json, about 10,700 Welsh entries
   adapted from Wiktionary (CC BY-SA 4.0; see
   public/NOTICE-geiriadur-en-cy.txt). Each entry is
   [welsh, part of speech, English gloss]; nouns carry their gender
   (nm / nf). Loaded only when the panel opens.
--------------------------------------------------------------- */
import { radicals } from "./spell.js";

let promise = null;
let entries = null; // [{ cy, pos, gloss, senses: [...] }]
let byWelsh = null; // Map welsh -> [entry]

const lower = (s) => String(s || "").toLocaleLowerCase("cy");

// "to circle, encompass; (of a wheel) to roll"
//   -> [["circle", "to circle"], ["encompass", "encompass"], ["roll", "(of a wheel) to roll"]]
// Each pair is [the sense for matching, the original words for the card].
function sensePairs(gloss) {
  let g = String(gloss || "");
  // A long explanation written as sentences: only its first phrase counts as
  // a meaning ("Curiosity, to be curious. A strong desire to know, learn").
  if (g.length > 60 && /[a-z]\.\s+[A-Z]/.test(g)) g = g.split(/[.;]/)[0];
  // Don't split inside brackets: "leg (of table, chair)" is one sense.
  g = g.replace(/\([^)]*\)/g, (m) => m.replace(/[;,]/g, "\u0001"));
  return g
    .split(/[;,]/)
    .map((raw) => raw.replace(/\u0001/g, ","))
    .map((raw) => [
      lower(raw).replace(/\([^)]*\)/g, " ").trim().replace(/^(to|a|an|the)\s+/, "").replace(/[.!?]+$/, "").trim(),
      raw.trim().replace(/[.]+$/, ""),
    ])
    .filter(([s]) => s);
}
const senses = (gloss) => sensePairs(gloss).map((p) => p[0]);

// Older, literary or rare words rank lower: learners usually want the everyday one.
const RARE = /\b(literary|archaic|obsolete|older|dated|poetic|rare|rarely)\b/i;

export function loadLookup() {
  if (!promise) {
    promise = fetch("/geiriadur-en-cy.json")
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((rows) => {
        // Leave out entries that only point to another word ("aspirated form of ci").
        const pointer = /^(soft|nasal|aspirate|aspirated|h-prothesi[sz]ed|mutated|mixed)[a-z -]*form of\b/i;
        entries = rows.filter(([, , gloss]) => !pointer.test(String(gloss).trim())).map(([cy, pos, gloss]) => {
          const pairs = sensePairs(gloss);
          return { cy, pos, gloss, senses: pairs.map((p) => p[0]), raws: pairs.map((p) => p[1]), rare: RARE.test(gloss) };
        });
        byWelsh = new Map();
        entries.forEach((e) => {
          const k = lower(e.cy);
          if (!byWelsh.has(k)) byWelsh.set(k, []);
          byWelsh.get(k).push(e);
        });
        return true;
      })
      .catch((e) => {
        console.warn("Word suggestions unavailable", e);
        promise = null;
        return false;
      });
  }
  return promise;
}

// Part of speech -> the app's type and gender.
export function typeAndGender(pos) {
  const p = String(pos || "").split("/")[0].trim();
  if (p === "nm") return { type: "noun", g: "m" };
  if (p === "nf") return { type: "noun", g: "f" };
  if (p === "n" || p === "n pl") return { type: "noun", g: "" };
  if (p === "vb") return { type: "verb", g: "" };
  if (p === "adj" || p === "adv" || p === "prep") return { type: p, g: "" };
  return { type: "", g: "" };
}

// A short English meaning for the card: up to three senses, ~90 characters.
export function shortGloss(gloss) {
  const parts = String(gloss).split(/;\s*/);
  let out = parts[0];
  for (let i = 1; i < parts.length && i < 3; i++) {
    if ((out + "; " + parts[i]).length > 90) break;
    out += "; " + parts[i];
  }
  return out.length > 120 ? out.slice(0, 117) + "…" : out;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Search English meanings and Welsh headwords.
 * siteWords: the app's own list ({cy, en, type, g, note}), searched too.
 * Returns up to `limit` results: { cy, en, type, g, note, source: 'site' | 'dict' }.
 */
export function lookup(query, siteWords = [], limit = 8) {
  const q = lower(query).trim().replace(/^(to|a|an|the)\s+/, "");
  if (q.length < 2) return [];
  const wordRe = new RegExp("(^|[^\\p{L}])" + escapeRe(q) + "($|[^\\p{L}])", "u");
  const scored = [];

  // The site's own list, ranked the same way as the dictionary.
  siteWords.forEach((w) => {
    const ss = senses(w.en);
    const rare = RARE.test(w.en + " " + (w.note || "")) ? 0.5 : 0;
    const exact = ss.indexOf(q);
    if (lower(w.cy) === q) scored.push([1.15, { ...w, source: "site" }]);
    else if (exact >= 0) scored.push([1 + exact * 0.1 + ss.length * 0.005 + rare - 0.001, { ...w, source: "site" }]);
    else {
      const i = ss.findIndex((s) => wordRe.test(s));
      if (i >= 0 && ss[i].split(" ").length <= 4) scored.push([3 + i * 0.1 + rare, { ...w, source: "site" }]);
    }
  });

  if (entries) {
    // Welsh typed: match the headword, allowing for mutations.
    radicals(q).forEach((r, ri) => {
      (byWelsh.get(r) || []).forEach((e) => scored.push([1.15 + ri * 0.01, fromEntry(e)]));
    });
    // English typed: exact sense first (earlier senses rank higher), then
    // senses containing the word.
    entries.forEach((e) => {
      const rare = e.rare ? 0.5 : 0;
      const exact = e.senses.indexOf(q);
      if (exact >= 0) {
        // Save just the meaning that was searched for: "chair", not "chair; udder".
        scored.push([1 + exact * 0.1 + e.senses.length * 0.005 + rare, fromEntry(e, e.raws[exact])]);
      } else {
        const i = e.senses.findIndex((s) => wordRe.test(s));
        if (i >= 0 && e.senses[i].split(" ").length <= 4) {
          scored.push([3 + i * 0.1 + e.senses[i].length * 0.002 + rare, fromEntry(e, e.raws[i])]);
        }
      }
    });
  }

  scored.sort((a, b) => a[0] - b[0]);
  const seen = new Set();
  const out = [];
  for (const [, r] of scored) {
    const k = lower(r.cy) + "|" + (r.type || "") + "|" + (r.g || "");
    if (seen.has(k) || seen.has(lower(r.cy) + "|site")) continue;
    seen.add(k);
    if (r.source === "site") seen.add(lower(r.cy) + "|site");
    out.push(r);
    if (out.length >= limit) break;
  }
  return out;
}

function fromEntry(e, meaning) {
  const { type, g } = typeAndGender(e.pos);
  return { cy: e.cy, en: meaning || shortGloss(e.gloss), type, g, source: "dict" };
}
