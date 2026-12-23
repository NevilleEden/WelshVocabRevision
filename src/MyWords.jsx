import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Download, Upload, X, Search, Check } from "lucide-react";
import { loadSpellList, checkWelsh } from "./spell.js";
import { loadLookup, lookup } from "./lookup.js";
import Bi from "./Bi.jsx";

/* ---------------------------------------------------------------
   A learner's own words.

   Everything is kept in this browser only (localStorage): no
   accounts, nothing sent anywhere. Because a browser keeps saved
   data per web address, the backup file (download / load) is how a
   learner moves their words to another device or browser, or keeps
   them safe if this app ever moves to a new address.
--------------------------------------------------------------- */

export const OWN_KEY = "geirfa-own-words-v1";
export const OWN_PREFIX = "own:";
const MAX_WORDS = 2000;
const MAX_CY = 120;
const MAX_EN = 200;
const MAX_NOTE = 300;

export const TYPES = [
  ["", "—"],
  ["noun", "enw · noun"],
  ["verb", "berf · verb"],
  ["adj", "ansoddair · adjective"],
  ["adv", "adferf · adverb"],
  ["prep", "arddodiad · preposition"],
  ["idiom", "idiom"],
  ["pattern", "patrwm · pattern"],
];

const TYPE_EN = { noun: "noun", verb: "verb", adj: "adj.", adv: "adv.", prep: "prep.", pattern: "pattern", proper: "name" };
const TYPE_SHORT = { noun: "enw", verb: "berf", adj: "ans.", adv: "adf.", prep: "ardd.", idiom: "idiom", pattern: "patrwm", proper: "enw priod" };

const clean = (s, max) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, max);

// Keep only the fields we use, in the shapes we expect, so a damaged
// or edited backup file can't put anything odd into the app.
export function sanitiseWord(w) {
  if (!w || typeof w !== "object") return null;
  const cy = clean(w.cy, MAX_CY);
  const en = clean(w.en, MAX_EN);
  if (!cy || !en) return null;
  const type = TYPES.some(([v]) => v && v === w.type) ? w.type : "";
  const g = w.g === "m" || w.g === "f" ? w.g : "";
  const note = clean(w.note, MAX_NOTE);
  const out = { cy, en };
  if (type) out.type = type;
  if (g) out.g = g;
  if (note) out.note = note;
  return out;
}

export function loadOwnWords() {
  try {
    const raw = localStorage.getItem(OWN_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.map(sanitiseWord).filter(Boolean) : [];
  } catch (e) {
    return [];
  }
}

export function saveOwnWords(list) {
  try {
    localStorage.setItem(OWN_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    console.error("Couldn't save words", e);
    return false;
  }
}

export default function MyWords({ ownWords, setOwnWords, siteWords, builtInKeys, keyOf, progress, saveProgress, onClose }) {
  const empty = { cy: "", en: "", type: "", g: "", note: "" };
  const [draft, setDraft] = useState(empty);
  const [message, setMessage] = useState(null); // { kind: 'ok'|'warn', text }
  const fileRef = useRef(null);
  const cyRef = useRef(null);
  // Spelling check: issues found for the Welsh as last checked. Pressing
  // Add again with the same Welsh adds it anyway.
  const [issues, setIssues] = useState([]);
  const [checkedCy, setCheckedCy] = useState(null);
  const [spellOk, setSpellOk] = useState(null); // null loading, true ready, false unavailable

  // Word search: type English (or Welsh), tap a suggestion to add it.
  const [query, setQuery] = useState("");
  const [lookupOk, setLookupOk] = useState(null);
  const [showManual, setShowManual] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    let live = true;
    loadSpellList().then((ok) => live && setSpellOk(ok));
    loadLookup().then((ok) => live && setLookupOk(ok));
    setTimeout(() => searchRef.current && searchRef.current.focus(), 50);
    return () => { live = false; };
  }, []);

  const results = lookupOk !== null || query ? lookup(query, siteWords) : [];

  const addWord = (raw) => {
    const w = sanitiseWord(raw);
    if (!w) return false;
    const k = keyOf(w.cy);
    if (ownWords.some((x) => keyOf(x.cy) === k)) {
      setMessage({ kind: "warn", text: `Mae “${w.cy}” yn eich rhestr yn barod. · “${w.cy}” is already in your list.` });
      return false;
    }
    if (ownWords.length >= MAX_WORDS) {
      setMessage({ kind: "warn", text: `Uchafswm ${MAX_WORDS} gair. · Limit of ${MAX_WORDS} words.` });
      return false;
    }
    setOwnWords([w, ...ownWords]);
    setMessage({ kind: "ok", text: `Wedi ychwanegu “${w.cy}”. · Added “${w.cy}”.` });
    return true;
  };

  const ownKeys = new Set(ownWords.map((w) => keyOf(w.cy)));

  const update = (field) => (e) => {
    const v = e.target.value;
    setDraft((d) => ({ ...d, [field]: v }));
    if (field === "cy") { setIssues([]); setCheckedCy(null); }
  };

  const applySuggestion = (wrong, right) => {
    const re = new RegExp("(^|[^\\p{L}])" + wrong.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=$|[^\\p{L}])", "iu");
    setDraft((d) => ({ ...d, cy: d.cy.replace(re, (m, pre) => pre + right) }));
    setIssues((list) => list.filter((i) => i.word !== wrong));
    setCheckedCy(null);
  };

  const add = (e) => {
    e.preventDefault();
    const w = sanitiseWord(draft);
    if (!w) {
      setMessage({ kind: "warn", text: "Rhowch y gair Cymraeg a'r ystyr Saesneg. · Add the Welsh word and its English meaning." });
      return;
    }
    const k = keyOf(w.cy);
    if (ownKeys.has(k)) {
      setMessage({ kind: "warn", text: `Mae “${w.cy}” yn eich rhestr yn barod. · “${w.cy}” is already in your list.` });
      return;
    }
    if (checkedCy !== w.cy) {
      const found = checkWelsh(w.cy);
      if (found.length) {
        setIssues(found);
        setCheckedCy(w.cy);
        setMessage(null);
        return;
      }
    }
    if (ownWords.length >= MAX_WORDS) {
      setMessage({ kind: "warn", text: `Uchafswm ${MAX_WORDS} gair. · Limit of ${MAX_WORDS} words.` });
      return;
    }
    const next = [w, ...ownWords];
    setOwnWords(next);
    const alsoBuiltIn = builtInKeys.has(k);
    setMessage({
      kind: "ok",
      text: alsoBuiltIn
        ? `Wedi ychwanegu “${w.cy}”. Mae o yn rhestr y wefan hefyd. · Added. It's in the site's list too.`
        : `Wedi ychwanegu “${w.cy}”. · Added “${w.cy}”.`,
    });
    setDraft(empty);
    setIssues([]);
    setCheckedCy(null);
    setTimeout(() => cyRef.current && cyRef.current.focus(), 30);
  };

  const remove = (w) => {
    const k = keyOf(w.cy);
    setOwnWords(ownWords.filter((x) => keyOf(x.cy) !== k));
    const id = OWN_PREFIX + k;
    if (progress[id]) {
      const next = { ...progress };
      delete next[id];
      saveProgress(next);
    }
    setMessage({ kind: "ok", text: `Wedi dileu “${w.cy}”. · Removed “${w.cy}”.` });
  };

  const download = () => {
    const data = {
      app: "geirfa",
      version: 1,
      saved: new Date().toISOString(),
      words: ownWords,
      // All marks (yours and the site list's), so a new device picks up where you left off.
      progress: progress,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "geirfa-fy-ngeiriau.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ kind: "ok", text: "Wedi lawrlwytho copi wrth gefn. · Backup downloaded." });
  };

  const load = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ kind: "warn", text: "Mae'r ffeil yn rhy fawr. · That file is too big." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || data.app !== "geirfa" || !Array.isArray(data.words)) throw new Error("not geirfa");
        const seen = new Set(ownWords.map((w) => keyOf(w.cy)));
        const added = [];
        data.words.forEach((raw) => {
          const w = sanitiseWord(raw);
          if (!w) return;
          const k = keyOf(w.cy);
          if (seen.has(k)) return;
          seen.add(k);
          added.push(w);
        });
        const merged = [...ownWords, ...added].slice(0, MAX_WORDS);
        setOwnWords(merged);
        // Bring back marks from the file only where this browser has none.
        if (data.progress && typeof data.progress === "object") {
          const next = { ...progress };
          Object.keys(data.progress).forEach((id) => {
            const s = data.progress[id];
            if ((s === "struggling" || s === "mastered") && !next[id]) next[id] = s;
          });
          saveProgress(next);
        }
        setMessage({
          kind: "ok",
          text: `Wedi llwytho ${added.length} gair newydd. · Loaded ${added.length} new word${added.length === 1 ? "" : "s"}.`,
        });
      } catch (err) {
        setMessage({ kind: "warn", text: "Dydy hon ddim yn ffeil Geirfa. · That isn't a Geirfa backup file." });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="mywords slate-card">
      <div className="row-between mb-4">
        <h2 className="chalk-display mywords-title">Fy ngeiriau <span className="muted en">My words</span></h2>
        <button onClick={onClose} className="ghost-btn mono xs" aria-label="Cau · Close">
          <X size={15} /> <Bi cy="Cau" en="Close" />
        </button>
      </div>

      <div className="field">
        <span className="mono xxs muted">Chwilio am air · Find a word (English or Welsh)</span>
        <div className="search-wrap">
          <Search size={15} className="search-icon" />
          <input
            ref={searchRef}
            className="type-input search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.e. chair, cadair"
            autoComplete="off"
            spellCheck="false"
          />
        </div>
      </div>

      {query.trim().length >= 2 && (
        <ul className="results">
          {lookupOk === null && results.length === 0 && <li className="mono xs muted">Yn llwytho… · Loading…</li>}
          {lookupOk !== null && results.length === 0 && (
            <li className="mono xs muted">Dim awgrymiadau. · No suggestions. Try another word, or add it yourself below.</li>
          )}
          {results.map((r) => {
            const have = ownWords.some((x) => keyOf(x.cy) === keyOf(r.cy));
            return (
              <li key={r.cy + "|" + r.type + "|" + r.g + "|" + r.source} className="result">
                <div className="result-text">
                  <span className="result-cy" style={r.g === "m" ? { color: "var(--gm)" } : r.g === "f" ? { color: "var(--gf)" } : undefined}>{r.cy}</span>
                  {(r.type || r.g) && (
                    <span className="mono xxs muted">
                      {" "}{[TYPE_SHORT[r.type] || r.type, r.g === "m" ? "g." : r.g === "f" ? "b." : ""].filter(Boolean).join(" ")}
                      <span className="bi-en" lang="en">{[TYPE_EN[r.type] || r.type, r.g === "m" ? "masc." : r.g === "f" ? "fem." : ""].filter(Boolean).join(", ")}</span>
                    </span>
                  )}
                  {r.source === "site" && <span className="site-tag mono xxs"><Bi cy="rhestr y wefan" en="site list" /></span>}
                  <div className="result-en">{r.en}</div>
                </div>
                {have ? (
                  <span className="mono xs text-moss result-have"><Check size={14} /> <Bi stack cy="Gennych" en="Added" /></span>
                ) : (
                  <button type="button" className="sugg-btn mono xs" onClick={() => addWord({ cy: r.cy, en: r.en, type: r.type, g: r.g, note: r.note })}>
                    <Plus size={13} /> <Bi stack cy="Ychwanegu" en="Add" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <button type="button" className="link-btn manual-toggle muted" onClick={() => {
          if (!showManual && query.trim() && !draft.en && results.length === 0) {
            setDraft((d) => ({ ...d, en: query.trim().slice(0, MAX_EN) }));
          }
          setShowManual((v) => !v);
        }}>
        {showManual ? "Cuddio · Hide" : "Methu dod o hyd iddo? Ychwanegu eich hun · Can't find it? Add it yourself"}
      </button>

      {showManual && (
      <form onSubmit={add} className="mywords-form">
        <label className="field">
          <span className="mono xxs muted">Cymraeg *</span>
          <input ref={cyRef} className="type-input" value={draft.cy} onChange={update("cy")} maxLength={MAX_CY} autoComplete="off" spellCheck="false" lang="cy" />
        </label>
        <label className="field">
          <span className="mono xxs muted">Saesneg · English *</span>
          <input className="type-input" value={draft.en} onChange={update("en")} maxLength={MAX_EN} autoComplete="off" lang="en" />
        </label>
        <details className="more">
        <summary className="mono xxs muted">Mwy o fanylion (dewisol) · More details (optional)</summary>
        <div className="field-row">
          <label className="field">
            <span className="mono xxs muted">Math · Type</span>
            <select className="type-input" value={draft.type} onChange={update("type")}>
              {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="mono xxs muted">Cenedl · Gender</span>
            <select className="type-input" value={draft.g} onChange={update("g")}>
              <option value="">—</option>
              <option value="m">gwrywaidd · masculine</option>
              <option value="f">benywaidd · feminine</option>
            </select>
          </label>
        </div>
        <label className="field">
          <span className="mono xxs muted">Nodyn · Note</span>
          <input className="type-input" value={draft.note} onChange={update("note")} maxLength={MAX_NOTE} autoComplete="off" placeholder="e.e. lluosog, enghraifft · e.g. plural, example" />
        </label>
        </details>
        {issues.length > 0 && (
          <div className="spell-box" role="status">
            <p className="mono xs text-gorse spell-head">
              Ddim yn y rhestr sillafu · Not in the spelling list:
            </p>
            {issues.map((i) => (
              <div key={i.word} className="spell-row">
                <span className="spell-word">{i.word}</span>
                {i.suggestions.length > 0 ? (
                  <span className="mono xxs muted"> → </span>
                ) : (
                  <span className="mono xxs muted"> (dim awgrymiadau · no suggestions)</span>
                )}
                {i.suggestions.map((sg) => (
                  <button type="button" key={sg} className="sugg-btn mono xs" onClick={() => applySuggestion(i.word, sg)}>{sg}</button>
                ))}
              </div>
            ))}
            <p className="mono xxs muted spell-foot">
              Gall gair cywir fod ar goll o'r rhestr, yn enwedig geiriau tafodiaith. Gwiriwch, neu pwyswch Ychwanegu eto i'w gadw.
              <br />A correct word may be missing from the list, especially dialect words. Check it, or press Add again to keep it.
            </p>
          </div>
        )}
        <button type="submit" className="check-btn add-btn">
          <Plus size={15} /> {issues.length > 0 && checkedCy === sanitiseWord(draft)?.cy ? "Ychwanegu beth bynnag · Add anyway" : "Ychwanegu · Add"}
        </button>
      </form>
      )}

      {message && <p className={`mono xs mywords-msg ${message.kind === "ok" ? "text-moss" : "text-gorse"}`} role="status">{message.text}</p>}

      <div className="row wrap gap-2 mywords-backup">
        <button onClick={download} className="pill-btn mono xs" disabled={ownWords.length === 0}>
          <Download size={13} /> Lawrlwytho copi · Download backup
        </button>
        <button onClick={() => fileRef.current && fileRef.current.click()} className="pill-btn mono xs">
          <Upload size={13} /> Llwytho copi · Load backup
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" onChange={load} hidden />
      </div>
      <p className="mono xxs muted mywords-privacy">
        Mae'ch geiriau'n cael eu cadw yn y porwr hwn yn unig. Lawrlwythwch gopi i'w symud i ddyfais arall neu i'w cadw'n ddiogel.
        <br />Your words are saved in this browser only. Download a backup to move them to another device or keep them safe.
        <br />
        {spellOk === false
          ? "Methu llwytho'r rhestr sillafu: dim gwirio am y tro. · Spelling list didn't load: no checking for now."
          : <>Gwirio sillafu gyda geiriadur sillafu Prifysgol Bangor · Spelling check uses Bangor University's spelling dictionary (<a href="/NOTICE-geiriau-sillafu.txt" target="_blank" rel="noopener" className="muted">LGPL</a>).</>}
        <br />Awgrymiadau o Wiktionary · Suggestions adapted from Wiktionary (<a href="/NOTICE-geiriadur-en-cy.txt" target="_blank" rel="noopener" className="muted">CC BY-SA 4.0</a>). Gwiriwch eiriau pwysig yn <a href="https://geiriadur.ac.uk/gpc/gpc.html" target="_blank" rel="noopener" className="muted">GPC</a>.
      </p>

      {ownWords.length > 0 ? (
        <ul className="mywords-list">
          {ownWords.map((w) => (
            <li key={keyOf(w.cy)} className="mywords-item">
              <div>
                <span className="mywords-cy" style={w.g === "m" ? { color: "var(--gm)" } : w.g === "f" ? { color: "var(--gf)" } : undefined}>{w.cy}</span>
                <span className="muted"> — {w.en}</span>
              </div>
              <button onClick={() => remove(w)} className="ghost-btn" aria-label={`Dileu ${w.cy} · Remove`} title="Dileu · Remove">
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mono xs muted">Dim geiriau eto. · No words yet.</p>
      )}
    </div>
  );
}
