// "y gath", "yr ardd", "y ci": the noun after the definite article.
// Feminine singular nouns take a soft mutation after y/yr ('r); masculine nouns don't.
// ll- and rh- resist the mutation after the article. The article is y before a
// consonant and yr before a vowel or h, chosen after any mutation (gardd → yr ardd).
// Returns null when the form shouldn't be shown (no gender, phrase, name, or doubtful).

// Feminine nouns that don't mutate after the article (mostly loanwords).
const NO_MUTATION = new Set(["gêm", "gem"]);

const VOWELS = "aâeêiîoôuûyŷwŵ";

function isVowelStart(w, fromGw) {
  const c = w[0];
  if (c === "h") return true;
  if (c === "w" || c === "ŵ") {
    // gw → w after mutation is consonantal (y wraig, y wlad);
    // otherwise w before a consonant or y is a vowel (yr wythnos, yr wy).
    if (fromGw) return false;
    const n = w[1] || "";
    return !"aâeêiîoôuû".includes(n);
  }
  return VOWELS.includes(c);
}

function softMutate(w) {
  const l = w.toLowerCase();
  if (l.startsWith("ll") || l.startsWith("rh")) return { form: w };
  if (l.startsWith("ch") || l.startsWith("ph") || l.startsWith("th") || l.startsWith("dd") || l.startsWith("ff") || l.startsWith("ng")) return { form: w };
  const c = l[0];
  const rest = w.slice(1);
  switch (c) {
    case "c": return { form: "g" + rest, changed: 1 };
    case "p": return { form: "b" + rest, changed: 1 };
    case "t": return { form: "d" + rest, changed: 1 };
    case "b": return { form: "f" + rest, changed: 1 };
    case "m": return { form: "f" + rest, changed: 1 };
    case "d": return { form: "dd" + rest, changed: 2 };
    case "g": return { form: rest, dropped: true, fromGw: l.startsWith("gw") };
    default: return { form: w };
  }
}

export function articleForm(cy, g, note = "") {
  if (g !== "m" && g !== "f") return null;
  if (!cy || /[\s/().,;…]/.test(cy.trim())) return null; // phrases, alternatives
  if (/^[A-ZÂÊÎÔÛŴŶ]/.test(cy)) return null; // names
  if (/gender unverified|cenedl ansicr/i.test(note)) return null; // doubtful gender
  const word = cy.trim();
  if (g === "m" || NO_MUTATION.has(word.toLowerCase())) {
    return { article: isVowelStart(word.toLowerCase(), false) ? "yr" : "y", form: word, mutated: false, changed: 0 };
  }
  const m = softMutate(word);
  if (!m.form) return null;
  const article = isVowelStart(m.form.toLowerCase(), m.fromGw) ? "yr" : "y";
  return { article, form: m.form, mutated: !!(m.changed || m.dropped), changed: m.changed || 0, dropped: !!m.dropped };
}
