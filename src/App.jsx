import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Layers,
  Keyboard,
  ArrowLeftRight,
  Check,
  Flame,
  RotateCcw,
  Loader2,
  ChevronRight,
  Volume2,
  VolumeX,
  ListPlus,
  Languages,
  Sun,
  Moon,
} from "lucide-react";
import { articleForm } from "./article.js";
import MyWords, { loadOwnWords, saveOwnWords, OWN_PREFIX } from "./MyWords.jsx";
import Bi from "./Bi.jsx";

/* ---------------------------------------------------------------
   Geirfa — word data
   Compiled from the Golwg360 comprehension sessions and the
   Datganiad Personol (Athrofa) exercise.
--------------------------------------------------------------- */
const WORDS = [
  // Nouns
  { cy: "grym", en: "power", type: "noun", g: "m", note: "mewn grym = \"in power\"" },
  { cy: "trefnydd", en: "organiser", type: "noun", g: "m" },
  { cy: "dyletswydd", en: "duty, responsibility", type: "noun", g: "f", note: "pl. dyletswyddau" },
  { cy: "etholaeth", en: "constituency", type: "noun", g: "f", note: "pl. etholaethau" },
  { cy: "nod", en: "aim, goal", type: "noun", g: "m" },
  { cy: "dylanwad", en: "influence", type: "noun", g: "m", note: "pl. dylanwadau" },
  { cy: "cyfartaledd", en: "average", type: "noun", g: "m" },
  { cy: "ystadegyn", en: "a statistic", type: "noun", g: "m", note: "pl. ystadegau" },
  { cy: "dirywiad", en: "a decline, deterioration", type: "noun", g: "m" },
  { cy: "gwariant", en: "spending, expenditure", type: "noun", g: "m" },
  { cy: "cyllideb", en: "budget", type: "noun", g: "f", note: "pl. cyllidebau" },
  { cy: "difrifoldeb", en: "seriousness", type: "noun", g: "m" },
  { cy: "lleiafrif", en: "a minority", type: "noun", g: "m", note: "pl. lleiafrifoedd" },
  { cy: "mwyafrif", en: "a majority", type: "noun", g: "m", note: "pl. mwyafrifau/mwyafrifoedd" },
  { cy: "mudiad", en: "a movement, organisation", type: "noun", g: "m", note: "pl. mudiadau" },
  { cy: "urdd", en: "an order, guild, fellowship", type: "noun", g: "f", note: "pl. urddau" },
  { cy: "cynghrair", en: "a league, alliance", type: "noun", g: "f", note: "cyn (\"before\") + crair (\"relic\")" },
  { cy: "seilwaith", en: "infrastructure", type: "noun", g: "m" },
  { cy: "uwchgynhadledd", en: "a summit, a conference", type: "noun", g: "f", note: "pl. uwchgynadleddau" },
  { cy: "athrofa", en: "academy, college, institute", type: "noun", g: "f", note: "pl. athrofâu" },
  { cy: "archwilydd", en: "auditor", type: "noun", g: "m", note: "pl. archwilwyr" },
  { cy: "cydymffurfiaeth", en: "compliance, conformity", type: "noun", g: "f" },
  { cy: "disgyblaeth", en: "discipline", type: "noun", g: "f", note: "pl. disgyblaethau" },
  { cy: "casgliad", en: "a conclusion, a collection", type: "noun", g: "m", note: "pl. casgliadau" },
  { cy: "tystiolaeth", en: "evidence, testimony", type: "noun", g: "f" },
  { cy: "cydol", en: "the whole, entirety", type: "noun", g: "m", note: "trwy gydol = \"throughout\"" },
  { cy: "gweithrediad", en: "operation, function", type: "noun", g: "m", note: "pl. gweithrediadau" },
  { cy: "gweithdrefn", en: "a procedure", type: "noun", g: "f", note: "pl. gweithdrefnau" },
  { cy: "canfyddiad", en: "perception", type: "noun", g: "m", note: "pl. canfyddiadau" },
  { cy: "ymddiriedaeth", en: "trust, confidence", type: "noun", g: "f" },
  { cy: "ymrwymiad", en: "commitment, undertaking", type: "noun", g: "m" },
  { cy: "amddiffynoldeb", en: "defensiveness", type: "noun" },
  { cy: "cydbwysedd", en: "balance, equilibrium", type: "noun", g: "m" },
  { cy: "mewnwelediad", en: "insight", type: "noun", g: "m" },
  { cy: "budd", en: "benefit", type: "noun", g: "m", note: "pl. buddion" },
  { cy: "rhagwelediad", en: "foresight", type: "noun", g: "m" },
  { cy: "brwdfrydedd", en: "enthusiasm, gusto", type: "noun", g: "m" },
  { cy: "rhanddeiliad", en: "stakeholder", type: "noun", g: "m", note: "pl. rhanddeiliaid" },
  { cy: "swyddogaeth", en: "role, function", type: "noun", g: "f", note: "pl. swyddogaethau" },
  { cy: "mewnrwyd", en: "intranet", type: "noun", g: "f" },
  { cy: "gweithlu", en: "workforce, labour force", type: "noun", g: "m" },
  { cy: "barn", en: "opinion, view", type: "noun", g: "f", note: "pl. barnau" },
  { cy: "mewnbwn", en: "input", type: "noun", g: "m", note: "pl. mewnbynnau" },
  { cy: "allbwn", en: "output", type: "noun", g: "m", note: "pl. allbynnau" },
  { cy: "pwn", en: "a pack, a burden, a load", type: "noun", g: "m", note: "soft mut. bwn" },
  { cy: "egwyddor", en: "principle", type: "noun", g: "f", note: "pl. egwyddorion" },
  { cy: "cydraddoldeb", en: "equality, parity", type: "noun", g: "m" },
  { cy: "amrywiaeth", en: "variety, diversity, range", type: "noun", g: "f", note: "pl. amrywiaethau" },
  { cy: "agwedd", en: "attitude, approach, an aspect", type: "noun", g: "f", note: "pl. agweddau" },
  { cy: "parhad", en: "continuation", type: "noun", g: "m" },
  { cy: "trosiant", en: "turnover (business)", type: "noun", g: "m", note: "pl. trosiannau" },
  { cy: "arolygiaeth", en: "an inspectorate", type: "noun", g: "f", note: "pl. arolygiaethau" },
  { cy: "cynghanedd", en: "strict-metre Welsh poetry", type: "noun", g: "f", note: "pl. cynganeddion" },

  // Verbs / verb-nouns
  { cy: "canfod", en: "to discern, perceive; to work out", type: "verb", note: "NOT \"to find\" — that's darganfod" },
  { cy: "dirywio", en: "to decline, deteriorate", type: "verb" },
  { cy: "argoeli", en: "to portend, forecast, augur", type: "verb" },
  { cy: "blaenoriaethu", en: "to prioritise", type: "verb" },
  { cy: "datganoli", en: "to devolve, decentralise", type: "verb" },
  { cy: "etifeddu", en: "to inherit", type: "verb" },
  { cy: "diystyru", en: "to rule out, discount", type: "verb" },
  { cy: "deillio (o)", en: "to derive, stem, originate (from)", type: "verb" },
  { cy: "penodi", en: "to appoint", type: "verb" },
  { cy: "craffu", en: "to observe closely, scrutinise", type: "verb" },
  { cy: "cyfaddawdu", en: "to compromise", type: "verb" },
  { cy: "amddiffyn", en: "to defend, protect", type: "verb" },
  { cy: "allanoli", en: "to externalise, outsource", type: "verb" },
  { cy: "lleihau", en: "to decrease, lessen, reduce", type: "verb" },
  { cy: "ymgysylltu", en: "to engage (with)", type: "verb" },
  { cy: "ysbrydoli", en: "to inspire", type: "verb" },
  { cy: "mabwysiadu", en: "to adopt", type: "verb" },
  { cy: "trochi", en: "to immerse (Gogledd) / to soil (De)", type: "verb", note: "dialect split!" },
  { cy: "cynnal", en: "to hold, support, sustain; to conduct", type: "verb" },
  { cy: "dadlau", en: "to argue; to debate", type: "verb" },
  { cy: "ymddiried (yn)", en: "to trust, to entrust", type: "verb" },
  { cy: "cynrychioli", en: "to represent", type: "verb" },
  { cy: "gwahaniaethu", en: "to discriminate; to distinguish", type: "verb" },
  { cy: "goruchwylio", en: "to oversee, to supervise", type: "verb" },
  { cy: "cwmpasu", en: "to encompass, circumscribe", type: "verb" },
  { cy: "hwyluso", en: "to facilitate, expedite", type: "verb" },
  { cy: "cofnodi", en: "to record, to minute", type: "verb" },

  // Adjectives
  { cy: "sylweddol", en: "significant, substantial", type: "adj" },
  { cy: "prin", en: "scarce, rare / hardly, barely", type: "adj" },
  { cy: "hael", en: "generous", type: "adj" },
  { cy: "diwethaf", en: "last, previous", type: "adj" },
  { cy: "hirdymor", en: "long-term", type: "adj" },
  { cy: "lleiafrifol", en: "minority (as a descriptor)", type: "adj" },
  { cy: "mwyafrifol", en: "majority (as a descriptor)", type: "adj" },
  { cy: "uniongyrchol", en: "direct", type: "adj" },
  { cy: "cysgodol", en: "sheltered, shady / (political) shadow", type: "adj" },
  { cy: "segur", en: "dormant, idle, inactive", type: "adj" },
  { cy: "diduedd", en: "impartial, unbiased", type: "adj" },
  { cy: "gelyniaethus", en: "hostile, antagonistic", type: "adj" },
  { cy: "cydweithredol", en: "collaborative, cooperative", type: "adj" },
  { cy: "eang", en: "broad, wide, extensive", type: "adj", note: "comp. ehangach" },
  { cy: "gwasgaredig", en: "scattered, dispersed", type: "adj" },
  { cy: "sylfaenol", en: "fundamental; basic", type: "adj" },
  { cy: "hirsefydlog", en: "long-standing", type: "adj" },
  { cy: "gweithredol", en: "executive, operational", type: "adj" },
  { cy: "atebol", en: "accountable, answerable / (Gogledd) able", type: "adj" },
  { cy: "siomedig", en: "disappointed / disappointing", type: "adj" },
  { cy: "annerbyniol", en: "unacceptable", type: "adj" },

  // Prepositions / particles
  { cy: "am", en: "for / to, towards / to want to", type: "prep", note: "three senses!" },
  { cy: "real", en: "\"real\" — only in termau real", type: "adj" },

  // Idioms & fixed phrases
  { cy: "yr hyn", en: "that which, what", type: "idiom" },
  { cy: "mynd rhagddo", en: "to progress, proceed", type: "idiom" },
  { cy: "dod â...yn fyw", en: "to bring something to life", type: "idiom" },
  { cy: "mynd i'r afael â", en: "to get to grips with, tackle", type: "idiom" },
  { cy: "math o", en: "a kind of, sort of", type: "idiom" },
  { cy: "gerbron", en: "before, in front of (a court, parliament)", type: "prep", note: "gerbron y Senedd = before the Senedd" },
  { cy: "o ran", en: "in terms of, regarding", type: "idiom" },
  { cy: "ar lawr gwlad", en: "at grassroots level", type: "idiom" },
  { cy: "ni waeth", en: "it doesn't matter, no matter", type: "idiom" },
  { cy: "gan gynnwys", en: "including", type: "idiom" },
  { cy: "dal ati", en: "to keep at it, persevere", type: "idiom" },
  { cy: "dal barn", en: "to merely hold an opinion", type: "idiom" },
  { cy: "gellid", en: "one could, it could be [done]", type: "idiom" },
  { cy: "ei hun", en: "[possessor]'s own", type: "idiom", note: "e.g. yr Athrofa ei hun" },

  // Despite cluster
  { cy: "er", en: "despite, although (neutral)", type: "idiom" },
  { cy: "serch", en: "despite (literary/journalistic)", type: "idiom" },
  { cy: "serch hynny", en: "despite that, nevertheless", type: "idiom" },
  { cy: "er gwaethaf", en: "despite, in spite of (emphatic)", type: "idiom" },

  // Encourage / promote cluster
  { cy: "annog", en: "to urge, exhort, encourage", type: "verb" },
  { cy: "calonogi", en: "to hearten, encourage", type: "verb" },
  { cy: "cymell", en: "to urge, coax, incite", type: "verb" },
  { cy: "symbylu", en: "to encourage, stimulate", type: "verb" },
  { cy: "cefnogi", en: "to support, encourage, back", type: "verb" },
  { cy: "hybu", en: "to promote, foster", type: "verb" },
  { cy: "ennyn", en: "to kindle, ignite, evoke", type: "verb" },
  { cy: "meithrin", en: "to nurture, cultivate, rear", type: "verb" },
  { cy: "hyrwyddo", en: "to promote, further", type: "verb" },

  // Proper nouns
  { cy: "Yr Iwerydd", en: "the Atlantic", type: "proper" },
  { cy: "Iwerddon", en: "Ireland", type: "proper" },
  { cy: "Gwyddel", en: "an Irishman", type: "noun", g: "m", note: "pl. Gwyddelod" },
  { cy: "Gwyddeles", en: "an Irishwoman", type: "noun", g: "f" },
  { cy: "Y Brifwyl", en: "the National Eisteddfod", type: "proper" },
  { cy: "San Steffan", en: "Westminster", type: "proper" },
  { cy: "Ystad y Goron", en: "the Crown Estate", type: "proper" },

  // Uwch 2 — Uned 8 (Chwaraeon)
  { cy: "gorfoledd", en: "elation, jubilation, rejoicing", type: "noun", g: "m", note: "pl. gorfoleddau" },
  { cy: "cydlynu", en: "to coordinate", type: "verb" },
  { cy: "loncian", en: "to jog", type: "verb" },
  { cy: "rhwyfo", en: "to row (a boat)", type: "verb" },
  { cy: "gorfodol", en: "compulsory, mandatory, obligatory", type: "adj", note: "not gorfoledd (elation)!" },
  { cy: "cyfyngedig", en: "limited", type: "adj" },
  { cy: "rhyfeddol", en: "amazing, wonderful", type: "adj" },
  { cy: "ar draul", en: "at the expense of", type: "idiom" },
  { cy: "llwyddiant ysgubol", en: "a resounding success", type: "idiom" },

  // Golwg360 — Tafarndai Cymunedol (Lois Povey)
  { cy: "darlun", en: "a picture, illustration, portrait", type: "noun", g: "m", note: "pl. darluniau" },
  { cy: "print", en: "a print, printed picture", type: "noun", g: "m", note: "pl. printiau" },
  { cy: "call", en: "sensible, wise, sane, smart", type: "adj" },
  { cy: "fel arall", en: "otherwise", type: "idiom" },
  { cy: "gweithgarwch", en: "activity, diligence, industry", type: "noun", g: "m" },
  { cy: "Ymbweru Bro", en: "Community Empowerment", type: "proper" },
  { cy: "wrth reswm", en: "naturally, of course", type: "idiom" },
  { cy: "cyfranddaliad", en: "a shareholding", type: "noun", g: "m", note: "pl. cyfranddaliadau" },

  // Intensifiers: [word] o [adjective]
  { cy: "ofnadwy", en: "terrible, awful, really, awfully", type: "adj/intensifier" },
  { cy: "uffernol", en: "hellish, infernal, terribly", type: "adj/intensifier" },
  { cy: "aruthrol", en: "immense, tremendous, tremendously", type: "adj/intensifier" },
  { cy: "hynod", en: "remarkable, notable, particularly", type: "adj/intensifier" },
  { cy: "sobor", en: "abysmal, awful, incredibly", type: "adj/intensifier" },
  { cy: "andros", en: "good heavens, incredibly", type: "exclamation/intensifier" },
  { cy: "[adj.] o beth", en: "a [adjective] thing/matter", type: "pattern", note: "e.g. ffantastig o beth, \"a fantastic thing\"" },

  // Golwg360 — Tafarndai Cymunedol (additions)
  { cy: "liwt", en: "a lute (instrument); ar liwt ei hun = freelance", type: "noun", g: "f", note: "pl. liwtiau" },
  { cy: "deuddydd", en: "two days", type: "noun", g: "m" },
  { cy: "ymhen", en: "after (a period); within", type: "prep" },

  // Uwch 2 — Uned 15
  { cy: "cyfansoddi", en: "to compose", type: "verb" },
  { cy: "Archdderwydd", en: "Archdruid", type: "noun", g: "m", note: "pl. Archdderwyddon" },
  { cy: "uniaethu (â)", en: "to identify with", type: "verb" },
  { cy: "detholiad", en: "a selection, an extract", type: "noun", g: "m", note: "pl. detholiadau" },
  { cy: "gwreiddyn", en: "a root", type: "noun", g: "m", note: "pl. gwreiddiau" },
  { cy: "rhywfodd", en: "somehow", type: "adv" },
  { cy: "taeru", en: "to insist, to swear blind", type: "verb", note: "asserts a claim is true; contrast mynnu" },
  { cy: "mynnu", en: "to insist on doing/having; to demand", type: "verb", note: "takes an action; taeru takes a claim" },
  { cy: "rhywsut rywfodd", en: "somehow or other", type: "adv" },
  { cy: "nes", en: "until (an event happens)", type: "prep", note: "nes i'r trên gyrraedd; tan = up to a point in time" },

  // Grammar patterns (present in Geirfa_Bersonol.md, added for parity)
  { cy: "cael + ei/eu + berfenw", en: "the standard Welsh passive", type: "pattern", note: "cael eu colli = being lost" },
  { cy: "i + rhagenw + berfenw", en: "that X did Y / after X did Y", type: "pattern", note: "iddi gael ei dylanwadu; wedi iddo ddod yn Brif Weinidog" },
  { cy: "[ans.] o [ans.]", en: "intensifier: first adjective boosts the second", type: "pattern", note: "allweddol o bwysig = crucially important" },
  { cy: "pa mor [ans.] oedd...", en: "embedded 'how [adjective] was...'", type: "pattern", note: "pa mor uchel oedd safle rhywun" },
  { cy: "y... yn ei [berfenw]", en: "resumptive-pronoun relative clause", type: "pattern", note: "needed when bydd/byddai + yn can't take a + soft mutation" },

  // Uwch 2 — Uned 15 (Y Border Bach) — the gwr-/gwy- cluster
  { cy: "gwraidd", en: "root (as a whole/mass); figurative origin", type: "noun", g: "m", note: "pl. gwreiddiau; gwraidd y broblem. gwreiddyn = one individual root (singulative). Compounds built on gwraidd" },
  { cy: "gwreiddlysiau", en: "root vegetables", type: "noun", note: "gwraidd + llysiau; plural only" },
  { cy: "gwreiddiol", en: "original, initial", type: "adj", note: "from gwraidd — not from gwyrth" },
  { cy: "gwyrth", en: "a miracle", type: "noun", g: "f", note: "pl. gwyrthiau" },
  { cy: "gwyrthiol", en: "miraculous, wondrous", type: "adj", note: "from gwyrth, NOT gwraidd — the four-way trap with gwreiddyn/gwreiddiol/gwreiddlysiau" },
  { cy: "gardd", en: "garden", type: "noun", g: "f", note: "pl. gerddi. Contrast cerdd (poem) — both give y g- after the article" },
  { cy: "cerdd", en: "a poem", type: "noun", g: "f", note: "pl. cerddi. Family: cerddor, cerddoriaeth. NOT cerddwr (a walker)" },

  // Uwch 2 — Uned 15 (Garddio) — transferable words from the unit's geirfa
  { cy: "maetholyn", en: "a nutrient", type: "noun", g: "m", note: "pl. maetholion" },
  { cy: "cymysgedd", en: "a mixture", type: "noun", g: "m", note: "pl. cymysgeddau" },
  { cy: "pla", en: "a pest; a plague", type: "noun", g: "m", note: "pl. plâu; one letter from ffa (beans)" },
  { cy: "chwynnyn", en: "one weed", type: "noun", g: "m", note: "pl. chwyn (collective); chwynnu = to weed" },
  { cy: "nionyn", en: "onion (gogledd)", type: "noun", g: "m", note: "pl. nionod; southern wynwnsyn/wynwns" },
  { cy: "atal", en: "to prevent, to stop, to halt", type: "verb", note: "transitive alone: atal hunanladdiad. Add rhag only for preventing a PERSON from an ACTION: atal rhywun rhag gadael" },
  { cy: "cylchdroi", en: "to rotate", type: "verb", note: "cylchdro = a rotation, a cycle" },
  { cy: "blodeuo", en: "to blossom, to flower", type: "verb", note: "also figurative — a career, a friendship" },
  { cy: "chwynnu", en: "to weed", type: "verb", note: "double n" },
  { cy: "torri'n fân", en: "to chop finely", type: "idiom" },
  { cy: "amgen", en: "alternative", type: "adj", note: "meddyginiaeth amgen, ynni amgen" },
  { cy: "lluosflwydd", en: "perennial", type: "adj" },
  { cy: "golygus", en: "handsome, good-looking", type: "adj" },
  { cy: "cymwynas", en: "a favour, a kindness, a good turn", type: "noun", g: "f", note: "pl. cymwynasau; gwneud cymwynas â rhywun" },
  { cy: "cymwynasgar", en: "helpful, obliging", type: "adj", note: "someone who actually does things for others — warmer and more specific than caredig" },
  { cy: "gafael (yn)", en: "to grip, to hold", type: "verb", note: "takes yn + treiglad meddal; the sustained holding; commoner in the north than cydio" },
  { cy: "cydio (yn)", en: "to grip, to seize; to catch on, take root", type: "verb", note: "mae'r tân wedi cydio. The moment of taking hold; more frequent in writing" },
  { cy: "gafaelgar", en: "gripping, compelling", type: "adj", note: "of a book, film, speech. gafael + -gar" },
  { cy: "cael gafael ar", en: "to get hold of, to obtain", type: "idiom" },
  { cy: "mynd ati", en: "to set about (doing) something", type: "idiom", note: "neutral; bwrw ati = with energy; dal ati = keep at it" },
  { cy: "bwrw ati", en: "to set to, to get stuck in", type: "idiom", note: "takes i + berfenw for the task" },
  { cy: "edrych ymlaen at", en: "to look forward to", type: "idiom", note: "at + berfenw takes a soft mutation: edrych ymlaen at weld" },
  { cy: "yn sgil", en: "in the wake of, as a result of", type: "idiom", note: "formal/news register; needs a genuine causal chain, not mere sequence" },
  { cy: "enw + enw (y genidol)", en: "possessive 'of' — just juxtapose the nouns", type: "pattern", note: "no preposition, no mutation: cost tanwydd, costau byw, dyfodol barddoni. Article on the 2nd noun only: nifer y banciau bwyd. Use o ONLY for partitive 'some of': nifer o bobl" },
  { cy: "llwyth", en: "1) a tribe 2) a load, a burden", type: "noun", g: "m", note: "plural tells them apart: llwythau = tribes, llwythi = loads. Gives llwytho, dadlwytho" },
  { cy: "lledu", en: "to spread (by widening outwards)", type: "verb", note: "from lled/llydan. lledu neges, lledu'r gair. No surface needed — contrast taenu" },
  { cy: "ymledu", en: "to spread of its own accord", type: "verb", note: "no agent: mae'r clefyd yn ymledu" },
  { cy: "taenu", en: "to spread (a substance over a surface)", type: "verb", note: "taenu menyn ar y bara. Figurative: taenu si (spread a rumour). NOT taeru (to insist)" },

  // Golwg360 — "Yr Wyddfa a'r Fenai" (over-tourism opinion piece)
  { cy: "arweiniad", en: "guidance, leadership", type: "noun", g: "m", note: "pl. arweiniadau; NOT arweinydd (a leader); nad oes mwy o arweiniad wedi dod = that no more guidance has come" },
  { cy: "esgus", en: "an excuse, a pretext, a pretence", type: "noun", g: "m", note: "pl. esgusion/esgusodion; esgus mai mater i gynghorau sir yw hyn = the pretence that this is a matter for county councils" },
  { cy: "magl", en: "a snare, a trap", type: "noun", g: "f", note: "pl. maglau; cwympo i'r fagl = to fall into the trap" },
  { cy: "cynnig", en: "proposal, motion; offer", type: "noun", g: "m", note: "pl. cynigion; cynigion ad-drefnu ysgolion = school reorganisation proposals" },
  { cy: "dyfyniad", en: "a quotation, an extract", type: "noun", g: "m", note: "pl. dyfyniadau; natur brys ei dyfyniadau = the urgent nature of her remarks" },
  { cy: "stranc", en: "a strop, a tantrum", type: "noun", g: "f", note: "pl. strancau; cael stranc = to throw a strop" },
  { cy: "bro", en: "a region, a home area/locality", type: "noun", g: "f", note: "pl. bröydd" },
  { cy: "llu", en: "a host, a multitude", type: "noun", g: "m", note: "pl. lluoedd" },
  { cy: "anhrefn", en: "chaos, disorder", type: "noun", g: "f", note: "an- + trefn" },
  { cy: "perchennog", en: "an owner", type: "noun", g: "m", note: "pl. perchenogion" },
  { cy: "cyflog", en: "wage, salary", type: "noun", g: "m", note: "pl. cyflogau — gender unverified, some sources give f too" },
  { cy: "tâl", en: "pay, payment", type: "noun", g: "m" },
  { cy: "enillion", en: "earnings", type: "noun", note: "plural only, from ennill" },
  { cy: "swydd", en: "a job, a post", type: "noun", g: "f", note: "pl. swyddi" },
  { cy: "cyflogaeth", en: "employment", type: "noun", g: "f" },
  { cy: "cyflogwr", en: "an employer", type: "noun", g: "m", note: "pl. cyflogwyr" },
  { cy: "diffeithwch", en: "a wasteland, a desert", type: "noun", g: "m" },
  { cy: "coloni", en: "a colony", type: "noun", g: "m", note: "pl. colonïau" },
  { cy: "cyrchfan", en: "a destination, a resort", type: "noun", g: "f", note: "pl. cyrchfannau; gender unverified. The place, not the tourists" },
  { cy: "tynged", en: "fate, destiny", type: "noun", g: "f" },
  { cy: "gorchwyl", en: "a task, a labour", type: "noun", g: "m", note: "pl. gorchwylion; etymology of -chwyl part unverified" },
  { cy: "heddwch", en: "peace", type: "noun", g: "m" },
  { cy: "prysurdeb", en: "busyness", type: "noun", g: "m", note: "prysur + -deb" },
  { cy: "grwgnach", en: "to grumble", type: "verb" },
  { cy: "myllio", en: "to fume, to lose one's temper", type: "verb", note: "colloquial, strongly Gogledd" },
  { cy: "cyflwyno", en: "to present, to convey", type: "verb", note: "impers. past cyflëwyd" },
  { cy: "cafwyd", en: "there was/were had", type: "verb", note: "impersonal past of cael" },
  { cy: "dylid", en: "one ought to / it should [be done]", type: "verb", note: "impersonal of dylu" },
  { cy: "gwingo", en: "to writhe, to squirm; to strain/buckle", type: "verb" },
  { cy: "ailadrodd", en: "to repeat", type: "verb" },
  { cy: "edliw", en: "to begrudge, to reproach (someone) for", type: "verb" },
  { cy: "britho", en: "to speckle, to dapple, to dot", type: "verb" },
  { cy: "portreadu", en: "to portray", type: "verb", note: "impers. past portreadwyd" },
  { cy: "cydnabod", en: "to recognise, to acknowledge", type: "verb", note: "impers. cydnabyddir" },
  { cy: "troedio", en: "to tread, to walk (on)", type: "verb" },
  { cy: "gwynfanllyd", en: "whingey, given to complaining", type: "adj" },
  { cy: "argoelus", en: "ominous, foreboding", type: "adj", note: "from argoel" },
  { cy: "ffyniannus", en: "thriving, prosperous", type: "adj" },
  { cy: "heddychlon", en: "peaceful", type: "adj" },
  { cy: "methiannus", en: "failing, faulty", type: "adj", note: "from methu" },
  { cy: "anghynaladwy", en: "unsustainable", type: "adj", note: "from cynnal" },
  { cy: "gwirioneddol", en: "genuine, true, real", type: "adj" },
  { cy: "helaeth", en: "extensive, considerable", type: "adj" },
  { cy: "cron", en: "round", type: "adj", note: "feminine form of crwn" },
  { cy: "dethol", en: "select, chosen", type: "adj", note: "as adj, often elite/exclusive connotation; also a verb, to select" },
  { cy: "cyflogedig", en: "employed / an employee", type: "adj" },
  { cy: "hunangyflogedig", en: "self-employed", type: "adj" },
  { cy: "cael cam", en: "to be wronged, treated unfairly", type: "idiom" },
  { cy: "taro ar (rywun)", en: "to occur to (someone)", type: "idiom" },
  { cy: "crafu bywoliaeth", en: "to scrape a living", type: "idiom" },
  { cy: "boed...neu...", en: "be it...or.../whether...or...", type: "idiom", note: "LITERARY ONLY — not spoken. Literary 3rd-pers. imperative of bod" },
  { cy: "naill ai...neu...", en: "either...or...", type: "idiom", note: "the everyday spoken equivalent of boed...neu..." },
  { cy: "gor-", en: "over-/excessive- (prefix)", type: "pattern", note: "verified cognate with English over-" },
  { cy: "holl-", en: "all-/entirely- (prefix)", type: "pattern" },
  { cy: "di-", en: "un-/without- (negating prefix)", type: "pattern" },

  // Cymdeithas Wyddonol Gwynedd — society introduction
  { cy: "di-dor", en: "uninterrupted, without a break", type: "adj", note: "yn ddi-dor = continuously" },
  { cy: "diddanu", en: "to entertain", type: "verb" },
  { cy: "cyflwyniad", en: "a presentation, a talk (also: an introduction)", type: "noun", g: "m", note: "pl. cyflwyniadau" },
  { cy: "yn bennaf", en: "mainly, chiefly", type: "adv" },
  { cy: "ers sawl blwyddyn", en: "for several years", type: "idiom", note: "ers + present tense = English 'have been'" },
  { cy: "ymweliad", en: "a visit", type: "noun", g: "m", note: "pl. ymweliadau" },

  // Golwg — "Cau 'sgolion yn siglo Sir Gâr" (school closures)
  { cy: "siglo", en: "to shake, to rock, to sway", type: "verb", note: "Cau 'sgolion yn siglo Sir Gâr = school closures shake Carmarthenshire" },
  { cy: "pigog", en: "prickly, thorny; sharp, pointed", type: "adj", note: "cwestiwn pigog = a pointed/awkward question" },
  { cy: "amcanestyniad", en: "a projection (estimate of future state)", type: "noun", g: "m", note: "pl. amcanestyniadau; amcanestyniadau ar gyfer y nifer o blant = projections for the number of children" },
  { cy: "dwysedd", en: "density; intensity", type: "noun", g: "m", note: "pl. dwyseddau; y ward gyda'r dwysedd uchaf o siaradwyr Cymraeg = the ward with the highest density of Welsh speakers" },
  { cy: "gwrthgyferbyniad", en: "contrast, opposition, contradiction", type: "noun", g: "m", note: "pl. gwrthgyferbyniadau; gwrthgyferbyniad o'r hyn bydd nifer yn disgwyl = the opposite of what many expect" },
  { cy: "sylwedd", en: "substance, matter; gist, essence", type: "noun", g: "m", note: "pl. sylweddau; mae yna sylwedd i'r ddadl = there is substance to the argument" },
  { cy: "dalgylch", en: "catchment area", type: "noun", g: "m", note: "pl. dalgylchoedd; area served by a school/hospital, or a river's drainage area" },
  { cy: "llymder", en: "austerity, poverty; severity, rigour", type: "noun", g: "m", note: "pl. llymdra; from llym (sharp, harsh). blynyddoedd o lymder = years of austerity" },
  { cy: "etholedig", en: "elected", type: "adj", note: "aelodau etholedig = elected members; from ethol, cf. etholaeth" },
  { cy: "craidd", en: "core, heart, centre", type: "noun", g: "m", note: "yn graidd i = at the core/heart of; pl. creiddiau" },
  { cy: "angenrheidiol", en: "necessary, essential", type: "adj", note: "from angen (need)" },
  { cy: "trafferthu", en: "to bother, to trouble oneself", type: "verb", note: "pam ydyn ni'n trafferthu? = why do we bother?; from trafferth (trouble)" },
  { cy: "ad-drefnu", en: "to reorganise", type: "verb", note: "ad- (re-) + trefnu; cynigion ad-drefnu ysgolion = school reorganisation proposals" },
  { cy: "amlinellu", en: "to outline, to sketch out", type: "verb", note: "wrth amlinellu blaenoriaethau = while outlining priorities" },
  { cy: "peri", en: "to cause, to bring about", type: "verb", note: "peri pen tost = to cause a headache; yn peri dipyn o ben tost iddyn nhw = causing them quite a headache" },
  { cy: "gwadu", en: "to deny, to disown", type: "verb", note: "gwadu cyfrifoldeb = to deny responsibility" },
  { cy: "grymuso", en: "to empower, to strengthen", type: "verb", note: "from grym (power); grymuso cymunedau = to empower communities" },
  { cy: "argyfyngus", en: "critical, in crisis, urgent", type: "adj", note: "from argyfwng (crisis); sefyllfa'r Gymraeg yn argyfyngus = the Welsh language situation is critical" },
  { cy: "rhwystro", en: "to block, hinder, obstruct, prevent", type: "verb", note: "rhwystro'r Cyngor rhag parhau = to stop the Council from continuing" },
  { cy: "dan deimlad", en: "emotional, upset, moved", type: "idiom", note: "literally 'under feeling'; roedd rhieni dan deimlad" },
  { cy: "ar yr amod (bod)", en: "on condition (that), provided (that)", type: "idiom", note: "in the article reads more like 'given that': ar yr amod bod nhw'n ddibynnol ar yr arian" },
  { cy: "mae eisiau ... ar", en: "(someone) needs ...", type: "idiom", note: "mae eisiau llawer mwy o arian ar Lywodraeth Cymru = the Welsh Government needs much more money; same as the more standard mae angen ... ar. eisiau also = want (northern); moyn/mofyn = want (southern)" },
  { cy: "sydd fod i", en: "who/which is supposed to", type: "idiom", note: "llywodraeth leol sydd fod i weithredu polisïau cenedlaethol = local government, which is supposed to implement national policies" },
  { cy: "reit", en: "quite, pretty, rather", type: "adv", note: "reit uchel = pretty/quite high; milder than iawn (very)" },
  { cy: "cael gwared ar", en: "to get rid of", type: "idiom", note: "gwared soft-mutates after ar; cael gwared ar y Senedd = to get rid of the Senedd" },
  { cy: "ife", en: "then?, right? (tag)", type: "idiom", note: "colloquial, esp. southern; Gawn ni wared ar y Senedd ife? = Shall we get rid of the Senedd, then?" },
  { cy: "yn hynny o beth", en: "in that respect, in that regard", type: "idiom", note: "also yn hyn o beth = in this regard" },
  { cy: "y fath", en: "such (a), the like of", type: "idiom", note: "y fath sefyllfa = such a situation; fath = soft-mutated math (kind, type)" },
  { cy: "ar y cyd", en: "jointly, together, collectively", type: "idiom", note: "datganiad ar y cyd = a joint statement" },
  { cy: "moesol", en: "moral, ethical", type: "adj", note: "yn foesol = morally (soft mut. after yn)" },
  { cy: "beirniadol", en: "critical", type: "adj", note: "yn feirniadol (soft mut. after yn); beirniad = a critic" },

  // Golwg — "Glyndŵr ydy bob dim wedi mynd!" (Nov 2026)
  { cy: "cyforiog", en: "teeming, brimming, overflowing", type: "adj", note: "cyforiog o = teeming with; mae Golwg yn gyforiog o Glyndŵr" },
  { cy: "hir ddisgwyliedig", en: "long-awaited", type: "adj", note: "hir + disgwyliedig (expected); drama fawr hir ddisgwyliedig = a big, long-awaited play" },
  { cy: "boi", en: "guy, bloke, chap", type: "noun", g: "m", note: "pl. bois; informal, a grown man — not a young boy (bachgen/hogyn)" },

  // Lingo Newydd Hydref 2026
  { cy: "myned", en: "to go (older, literary form of mynd)", type: "verb", note: "found in the Bible, hymns and proverbs; say mynd. Cf. dyfod → dod" },
];

// Formats the injected build timestamp (see vite.config.js) into a short,
// readable string for the version marker in the footer.
function formatBuildTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " (UK time)";
  } catch (e) {
    return iso;
  }
}

const norm = (s) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOP = new Set([
  "a", "an", "the", "to", "of", "in", "on", "with", "for", "or", "and",
  "someone", "something", "s", "it", "its", "one", "be", "is",
]);

function significantTokens(s) {
  return norm(s)
    .split(" ")
    .filter((t) => t && !STOP.has(t));
}

// Levenshtein edit distance — how many single-character insertions,
// deletions, or substitutions separate two words.
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
    }
  }
  return dp[m][n];
}

// Tolerance scales with word length — short words get no leeway at all
// (too easy to accidentally match a different real word), longer words
// get a little more room for a genuine typo.
function fuzzyTolerance(len) {
  if (len <= 3) return 0;
  if (len <= 7) return 1;
  return 2;
}

function tokenMatches(typedTok, expectedTok, allowFuzzy) {
  if (typedTok === expectedTok) return true;
  if (!allowFuzzy) return false;
  const tol = fuzzyTolerance(expectedTok.length);
  if (tol === 0) return false;
  return levenshtein(typedTok, expectedTok) <= tol;
}

// allowFuzzy should only ever be true when the person is typing an ENGLISH
// answer. Welsh answers stay exact — a single letter (or a missing to bach)
// can be the entire difference between two unrelated Welsh words, or between
// a mutated and unmutated form, so fuzzy tolerance there could silently
// mask exactly the kind of mutation error this app exists to catch.
function isLikelyCorrect(typed, expected, allowFuzzy) {
  const t = norm(typed);
  if (!t) return false;

  // Split the gloss into its real alternative senses — "sheltered, shady /
  // (political) shadow" means THREE separate acceptable answers, not one
  // combined phrase you need to reproduce in full.
  const withoutParens = expected.replace(/\([^)]*\)/g, " ");
  const alternatives = withoutParens
    .split(/[,/;]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const candidates = alternatives.length ? alternatives : [expected];

  const tTokens = significantTokens(typed);

  return candidates.some((alt) => {
    const e = norm(alt);
    if (!e) return false;
    if (t === e) return true;
    const eTok = significantTokens(alt);
    if (eTok.length === 0) return false;
    const hits = eTok.filter((etok) =>
      tTokens.some((ttok) => tokenMatches(ttok, etok, allowFuzzy))
    ).length;
    return hits / eTok.length >= 0.5;
  });
}

const STATUS = { NEW: "new", STRUGGLING: "struggling", MASTERED: "mastered" };
const WEIGHT = { new: 3, struggling: 6, mastered: 1 };

function pickWeighted(items, progress, avoidId) {
  const pool = items.filter((w) => w.id !== avoidId || items.length === 1);
  const weights = pool.map((w) => WEIGHT[progress[w.id] || STATUS.NEW]);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

const STORAGE_KEY = "geirfa-progress-v1";
const POOL_KEY = "geirfa-pool-v1"; // which list to revise: all | site | mine
const VOICE_KEY = "geirfa-voice-v1";
const THEME_KEY = "geirfa-theme-v1"; // "dark" | "light"; unset = follow the device
const ENGLISH_KEY = "geirfa-english-v1"; // show English help: "on" (default) | "off"

// Bangor's speech service has northern and southern female voices but
// no southern male one (checked Dec 2026), so both choices use a female
// voice and the menu offers North or South only.
const VOICES = [
  ["benyw-gogledd-pro", "Llais: Gogledd · North"],
  ["benyw-deheuol-pro", "Llais: De · South"],
];

function loadVoice() {
  try {
    const v = localStorage.getItem(VOICE_KEY);
    return VOICES.some(([id]) => id === v) ? v : VOICES[0][0];
  } catch (e) {
    return VOICES[0][0];
  }
}

const keyOf = (cy) => norm(cy).replace(/\s+/g, "-");

function loadPool() {
  try {
    const v = localStorage.getItem(POOL_KEY);
    return v === "site" || v === "mine" ? v : "all";
  } catch (e) {
    return "all";
  }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

export default function App() {
  const builtIn = useMemo(
    () =>
      WORDS.map((w) => ({
        ...w,
        id: keyOf(w.cy),
      })),
    []
  );
  const builtInKeys = useMemo(() => new Set(builtIn.map((w) => w.id)), [builtIn]);

  // The learner's own words, saved in this browser only.
  const [ownWords, setOwnWordsState] = useState(loadOwnWords);
  const setOwnWords = useCallback((list) => {
    setOwnWordsState(list);
    saveOwnWords(list);
  }, []);
  const ownItems = useMemo(
    () => ownWords.map((w) => ({ ...w, id: OWN_PREFIX + keyOf(w.cy), own: true })),
    [ownWords]
  );

  const [pool, setPoolState] = useState(loadPool);
  const setPool = (v) => {
    setPoolState(v);
    try { localStorage.setItem(POOL_KEY, v); } catch (e) { /* ignore */ }
  };
  const [showMyWords, setShowMyWords] = useState(false);

  const items = useMemo(() => {
    if (pool === "site") return builtIn;
    if (pool === "mine") return ownItems;
    return [...builtIn, ...ownItems];
  }, [pool, builtIn, ownItems]);

  const [progress, setProgress] = useState(loadProgress);
  const [current, setCurrent] = useState(null);
  const [mode, setMode] = useState("flashcard"); // 'flashcard' | 'type'
  const [direction, setDirection] = useState("cy-en"); // 'cy-en' | 'en-cy'
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState(null); // null | 'correct' | 'incorrect'
  const [sessionSeen, setSessionSeen] = useState(0);

  // Welsh pronunciation, via Bangor University's free Techiaith TTS API
  // (api.techiaith.cymru/speak/v3) — a genuine Welsh voice, not a browser
  // system voice (no such thing is currently available on most devices).
  // We use their Piper model in Welsh-only mode ("cy") with the learner's
  // chosen voice (see VOICES), since it's the fastest/most predictable engine for short,
  // isolated words, and Welsh-only mode avoids any risk of a short word
  // being mis-detected as English by the bilingual model.
  const [english, setEnglishState] = useState(() => {
    try { return localStorage.getItem(ENGLISH_KEY) !== "off"; } catch (e) { return true; }
  });
  const toggleEnglish = () => {
    setEnglishState((v) => {
      try { localStorage.setItem(ENGLISH_KEY, v ? "off" : "on"); } catch (e) { /* ignore */ }
      return !v;
    });
  };
  const [theme, setThemeState] = useState(() => {
    try {
      const t = localStorage.getItem(THEME_KEY);
      if (t === "dark" || t === "light") return t;
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    } catch (e) { return "dark"; }
  });
  // Paint the page behind the app too, so no white edges show around it.
  useEffect(() => {
    try { document.body.style.margin = "0"; document.body.style.background = theme === "light" ? "#F4F1EA" : "#23262B"; } catch (e) { /* ignore */ }
  }, [theme]);
  const toggleTheme = () => {
    setThemeState((t) => {
      const n = t === "light" ? "dark" : "light";
      try { localStorage.setItem(THEME_KEY, n); } catch (e) { /* ignore */ }
      return n;
    });
  };
  const [confirmReset, setConfirmReset] = useState(false);
  const [voice, setVoiceState] = useState(loadVoice);
  const setVoice = (v) => {
    setVoiceState(v);
    try { localStorage.setItem(VOICE_KEY, v); } catch (e) { /* ignore */ }
  };
  const [speaking, setSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState(null);
  const audioRef = useRef(null);

  const speakWelsh = useCallback((text) => {
    setSpeechError(null);
    setSpeaking(true);
    const url =
      "https://api.techiaith.cymru/speak/v3/api/piper?text=" +
      encodeURIComponent(text) +
      "&speaker_id=" + encodeURIComponent(voice) + "&model=cy";

    // <audio src> rather than fetch() — fetch() to this domain gets
    // blocked outright ("Failed to fetch", a CORS wall), but <audio>
    // tag loading doesn't need CORS just to play, so it has a real
    // chance of working once Bangor's own service is back up. We lose
    // the ability to read the exact HTTP status this way, so the
    // message stays generic — but it's honest, and short.
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => setSpeaking(false);
    audio.onerror = () => {
      setSpeaking(false);
      setSpeechError("Methu clywed y gair: gwasanaeth i lawr, neu broblem gysylltu · Couldn't play the word: service down or connection problem");
    };
    audio.play().catch((err) => {
      setSpeaking(false);
      setSpeechError("Methu chwarae · Couldn't play (" + (err.name || "gwall") + ")");
    });
  }, [voice]);

  const [attempted, setAttempted] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const inputRef = useRef(null);

  // Pick the first word on mount (localStorage is synchronous, so
  // progress is already available — no async loading gate needed).
  // Also re-pick when the chosen list changes, or the current word is deleted.
  useEffect(() => {
    if (items.length === 0) {
      if (current) setCurrent(null);
      return;
    }
    if (!current || !items.some((w) => w.id === current.id)) {
      setCurrent(pickWeighted(items, progress, null));
      setFlipped(false);
      setTyped("");
      setVerdict(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const saveProgress = useCallback((next) => {
    setProgress(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.error("Couldn't save progress", e);
    }
  }, []);

  const setStatus = (id, status) => {
    const next = { ...progress, [id]: status };
    saveProgress(next);
  };

  const nextWord = useCallback(() => {
    setCurrent((prev) => pickWeighted(items, progress, prev ? prev.id : null));
    setFlipped(false);
    setTyped("");
    setVerdict(null);
    setSessionSeen((n) => n + 1);
    setSpeechError(null);
    setSpeaking(false);
    setTimeout(() => inputRef.current && inputRef.current.focus(), 50);
  }, [items, progress]);

  // Let Return/Enter activate "Nesaf" whenever the answer is already showing —
  // refs avoid stale-closure issues in a window-level listener.
  const modeRef = useRef(mode);
  const flippedRef = useRef(flipped);
  const verdictRef = useRef(verdict);
  const lastCheckAtRef = useRef(0);
  useEffect(() => {
    modeRef.current = mode;
    flippedRef.current = flipped;
    verdictRef.current = verdict;
  }, [mode, flipped, verdict]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key !== "Enter" || e.repeat) return;
      // Small cooldown after a check just fired, so an OS/browser key-repeat
      // (or a fast double-press) can't immediately fire "next" before you've
      // had a chance to actually see the result.
      if (Date.now() - lastCheckAtRef.current < 350) return;
      const answerShown =
        modeRef.current === "flashcard" ? flippedRef.current : verdictRef.current !== null;
      if (answerShown) {
        e.preventDefault();
        nextWord();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nextWord]);

  const counts = useMemo(() => {
    const c = { new: 0, struggling: 0, mastered: 0 };
    items.forEach((w) => {
      const s = progress[w.id] || STATUS.NEW;
      c[s] += 1;
    });
    return c;
  }, [items, progress]);

  const resetAll = () => {
    saveProgress({});
  };

  const listControls = (
    <div className="row wrap gap-2 mb-6">
      <ToggleGroup>
        <ToggleButton active={pool === "all"} onClick={() => setPool("all")}><Bi stack cy="Y cyfan" en="All words" /></ToggleButton>
        <ToggleButton active={pool === "site"} onClick={() => setPool("site")}><Bi stack cy="Rhestr y wefan" en="Site list" /></ToggleButton>
        <ToggleButton active={pool === "mine"} onClick={() => setPool("mine")}><Bi stack cy={`Fy ngeiriau (${ownWords.length})`} en="My words" /></ToggleButton>
      </ToggleGroup>
      <button onClick={() => setShowMyWords((v) => !v)} className="pill-btn mono xs">
        <ListPlus size={13} /> {showMyWords ? <Bi cy="Cuddio fy ngeiriau" en="Hide my words" /> : <Bi cy="Ychwanegu geiriau" en="Add words" />}
      </button>
    </div>
  );

  const myWordsPanel = showMyWords && (
    <MyWords
      ownWords={ownWords}
      setOwnWords={setOwnWords}
      siteWords={WORDS}
      builtInKeys={builtInKeys}
      keyOf={keyOf}
      progress={progress}
      saveProgress={saveProgress}
      onClose={() => setShowMyWords(false)}
    />
  );

  if (items.length === 0) {
    return (
      <Shell english={english} theme={theme}>
        {listControls}
        {myWordsPanel}
        {!showMyWords && (
          <div className="slate-card empty-card">
            <p className="chalk-display empty-title">Dim geiriau yma eto</p>
            <p className="muted">No words here yet. Add your own words, and they'll be saved in this browser for revising.</p>
            <button onClick={() => setShowMyWords(true)} className="check-btn add-btn mt-4">
              <ListPlus size={15} /> Ychwanegu geiriau · Add words
            </button>
          </div>
        )}
      </Shell>
    );
  }

  if (!current) {
    return (
      <Shell english={english} theme={theme}>
        {listControls}
        {myWordsPanel}
        <div className="loading-wrap">
          <Loader2 className="spin" size={28} />
          <p className="mono small muted"><Bi cy="Yn llwytho'r geirfa…" en="Loading…" /></p>
        </div>
      </Shell>
    );
  }

  const prompt = direction === "cy-en" ? current.cy : current.en;
  const answer = direction === "cy-en" ? current.en : current.cy;
  const promptIsWelsh = direction === "cy-en";
  const wordColor =
    current.g === "m" ? "var(--gm)" : current.g === "f" ? "var(--gf)" : undefined;
  const status = progress[current.id] || STATUS.NEW;

  const showAnswer = mode === "flashcard" ? flipped : verdict !== null;

  const handleCheck = () => {
    const ok = isLikelyCorrect(typed, answer, promptIsWelsh);
    setVerdict(ok ? "correct" : "incorrect");
    setAttempted((n) => n + 1);
    if (ok) setCorrectCount((n) => n + 1);
    lastCheckAtRef.current = Date.now();
  };

  const handleOverride = () => {
    setVerdict((v) => {
      const flipped = v === "correct" ? "incorrect" : "correct";
      setCorrectCount((n) => (flipped === "correct" ? n + 1 : Math.max(0, n - 1)));
      return flipped;
    });
  };

  const handleFlip = () => setFlipped((f) => !f);

  const cardStatusClass =
    status === "struggling" ? "card-struggling" : status === "mastered" ? "card-mastered" : "card-new";

  return (
    <Shell english={english} theme={theme}>
      {listControls}
      {myWordsPanel}
      {/* Header controls */}
      <div className="row-between wrap gap-3 mb-6">
        <div className="row gap-3 mono xs muted">
          <StatPill label={<Bi stack cy="Heb farcio" en="Not marked" />} value={counts.new} dotClass="dot-slateblue" />
          <StatPill label={<Bi stack cy="Yn anodd" en="Hard" />} value={counts.struggling} dotClass="dot-gorse" />
          <StatPill label={<Bi stack cy="Meistrolwyd" en="Mastered" />} value={counts.mastered} dotClass="dot-moss" />
        </div>
        <div className="row gap-2">
          <button
            onClick={toggleEnglish}
            className={`pill-btn mono xs english-toggle ${english ? "is-on" : ""}`}
            aria-pressed={english}
            title={english ? "Cuddio'r Saesneg · Hide the English" : "Dangos y Saesneg · Show the English"}
          >
            <Languages size={13} />
            {/* This label always shows its English, so the switch can be found to turn English back on. */}
            <span className="bi bi-stack">
              <span className="bi-cy">{english ? "Saesneg: ymlaen" : "Saesneg: i ffwrdd"}</span>
              <span className="bi-en-always" lang="en">{english ? "English: on" : "English: off (tap to show)"}</span>
            </span>
          </button>
          <button
            onClick={toggleTheme}
            className="pill-btn mono xs theme-btn"
            aria-label={theme === "light" ? "Newid i'r thema dywyll · Switch to dark theme" : "Newid i'r thema olau · Switch to light theme"}
          >
            {theme === "light" ? <Moon size={13} /> : <Sun size={13} />}
            <Bi stack cy={theme === "light" ? "Thema: golau" : "Thema: tywyll"} en={theme === "light" ? "Theme: light" : "Theme: dark"} />
          </button>
          <button
            onClick={() => {
              if (confirmReset) { resetAll(); setConfirmReset(false); }
              else { setConfirmReset(true); setTimeout(() => setConfirmReset(false), 4000); }
            }}
            className={`ghost-btn mono xs ${confirmReset ? "text-gorse" : ""}`}
          >
            <RotateCcw size={13} />
            {confirmReset ? <Bi stack cy="Siŵr? Pwyswch eto" en="Sure? Tap again" /> : <Bi stack cy="Ailosod cynnydd" en="Reset progress" />}
          </button>
        </div>
      </div>

      {attempted > 0 && (
        <div className="accuracy-row mono xs muted mb-6">
          <Bi cy="Cywirdeb y sesiwn" en="Session accuracy" />:{" "}
          <span className="accuracy-value">
            {Math.round((correctCount / attempted) * 100)}%
          </span>{" "}
          ({correctCount}/{attempted})
        </div>
      )}

      {/* Mode / direction toggles */}
      <div className="row wrap gap-2 mb-6">
        <ToggleGroup>
          <ToggleButton
            active={mode === "flashcard"}
            onClick={() => {
              setMode("flashcard");
              setVerdict(null);
              setTyped("");
              setSpeechError(null);
            }}
          >
            <Layers size={14} /> <Bi stack cy="Fflachgardiau" en="Flashcards" />
          </ToggleButton>
          <ToggleButton
            active={mode === "type"}
            onClick={() => {
              setMode("type");
              setFlipped(false);
              setSpeechError(null);
            }}
          >
            <Keyboard size={14} /> <Bi stack cy="Teipio" en="Typing" />
          </ToggleButton>
        </ToggleGroup>

        <button
          onClick={() => {
            setDirection((d) => (d === "cy-en" ? "en-cy" : "cy-en"));
            setFlipped(false);
            setTyped("");
            setVerdict(null);
            setSpeechError(null);
          }}
          className="pill-btn mono xs"
        >
          <ArrowLeftRight size={13} />
          {direction === "cy-en" ? <Bi cy="Cymraeg → Saesneg" en="Welsh → English" /> : <Bi cy="Saesneg → Cymraeg" en="English → Welsh" />}
        </button>

        <label className="voice-pick pill-btn mono xs">
          <Volume2 size={13} />
          <select
            value={voice}
            onChange={(e) => { setVoice(e.target.value); setSpeechError(null); }}
            aria-label="Llais · Voice"
          >
            {VOICES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>

      {/* The card */}
      <div className={`slate-card ${cardStatusClass} ${current.g === "m" ? "card-g-m" : current.g === "f" ? "card-g-f" : ""}`}>
        <div className="row-between mb-6">
          <div className="row gap-2">
            <span className="mono xxs uppercase muted spaced">{current.type || ""}</span>
            {current.g && <GenderBadge g={current.g} />}
            {current.own && <span className="own-badge mono xxs">fy ngair</span>}
          </div>
          {status !== STATUS.NEW && (
            <span
              className={`mono xxs uppercase spaced ${status === "struggling" ? "text-gorse" : "text-moss"}`}
            >
              {status === "struggling" ? <Bi cy="Yn anodd" en="Hard" /> : <Bi cy="Meistrolwyd" en="Mastered" />}
            </span>
          )}
        </div>

        <div className="prompt-area">
          <div className="word-row">
            <p
              className="chalk-display prompt-text"
              style={promptIsWelsh && wordColor ? { color: wordColor } : undefined}
            >
              {prompt}
            </p>
            {promptIsWelsh && (
              <button
                onClick={() => speakWelsh(current.cy)}
                disabled={speaking}
                className={`speak-btn ${speechError ? "speak-btn-error" : ""}`}
                title={speechError ? speechError + " (cliciwch eto · tap again)" : "Gwrando · Listen"}
              >
                {speaking ? (
                  <Loader2 size={20} className="spin" />
                ) : speechError ? (
                  <VolumeX size={20} />
                ) : (
                  <Volume2 size={20} />
                )}
              </button>
            )}
          </div>
          {promptIsWelsh && current.type === "noun" && <ArticleLine item={current} onSpeak={speakWelsh} speaking={speaking} />}

          {showAnswer && (
            <div className="answer-area">
              <div className="word-row">
                <p
                  className="answer-text"
                  style={!promptIsWelsh && wordColor ? { color: wordColor } : undefined}
                >
                  {answer}
                </p>
                {!promptIsWelsh && (
                  <button
                    onClick={() => speakWelsh(current.cy)}
                    disabled={speaking}
                    className={`speak-btn ${speechError ? "speak-btn-error" : ""}`}
                    title={speechError ? speechError + " (cliciwch eto · tap again)" : "Gwrando · Listen"}
                  >
                    {speaking ? (
                      <Loader2 size={18} className="spin" />
                    ) : speechError ? (
                      <VolumeX size={18} />
                    ) : (
                      <Volume2 size={18} />
                    )}
                  </button>
                )}
              </div>
              {!promptIsWelsh && current.type === "noun" && <ArticleLine item={current} onSpeak={speakWelsh} speaking={speaking} />}
              {current.note && <p className="note-text">{current.note}</p>}
            </div>
          )}
        </div>

        {/* Interaction area */}
        {mode === "flashcard" ? (
          !flipped && (
            <button onClick={handleFlip} className="reveal-btn mono small">
              <Bi cy="Dangos yr ateb" en="Show the answer" />
            </button>
          )
        ) : (
          verdict === null && (
            <div className="type-row">
              <input
                ref={inputRef}
                autoFocus
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleCheck();
                  }
                }}
                placeholder={english ? "Teipiwch eich ateb · Type your answer" : "Teipiwch eich ateb…"}
                className="type-input"
              />
              <button type="button" onClick={handleCheck} className="check-btn">
                <Bi stack cy="Gwirio" en="Check" />
              </button>
            </div>
          )
        )}

        {mode === "type" && verdict !== null && (
          <div className={`verdict-row mono small ${verdict === "correct" ? "text-moss" : "text-gorse"}`}>
            {verdict === "correct" ? <Check size={16} /> : <Flame size={16} />}
            {verdict === "correct" ? <Bi cy="Da iawn — cywir!" en="Well done, correct!" /> : <Bi cy="Ddim cweit — dyma'r ateb cywir." en="Not quite: here's the right answer." />}
            <button onClick={handleOverride} className="link-btn muted">
              <Bi cy="newid barn" en="override" />
            </button>
          </div>
        )}
      </div>

      {/* Flag + next controls, once answer is visible */}
      {showAnswer && (
        <div className="row wrap gap-2 controls-row">
          <FlagButton
            active={status === "struggling"}
            variant="gorse"
            onClick={() => setStatus(current.id, STATUS.STRUGGLING)}
          >
            <Flame size={14} /> <Bi stack cy="Yn anodd" en="Hard" />
          </FlagButton>
          <FlagButton
            active={status === "mastered"}
            variant="moss"
            onClick={() => setStatus(current.id, STATUS.MASTERED)}
          >
            <Check size={14} /> <Bi stack cy="Meistrolwyd" en="Mastered" />
          </FlagButton>

          <button onClick={nextWord} className="next-btn">
            <Bi stack cy="Nesaf" en="Next" />
            <ChevronRight size={15} />
          </button>
        </div>
      )}

      <p className="footer-text mono xxs muted">
        {items.length} gair yn y rhestr hon · {sessionSeen} wedi'u gweld y sesiwn yma
        {english && <><br /><span className="bi-en-line">{items.length} words in this list · {sessionSeen} seen this session</span></>}
      </p>
      <p className="footer-text xxs muted">
        Rhan o <a className="home-foot" href="https://cymraegiadur.cymru/">Gymraegiadur</a>: canllaw am ddim i ddysgwyr Cymraeg
        <br /><span className="bi-en-line">Part of <a className="home-foot" href="https://cymraegiadur.cymru/">Cymraegiadur</a>, a free guide for Welsh learners</span>
      </p>
      <p className="footer-text mono xxs muted version-marker">
        Fersiwn · Version: {formatBuildTime(__BUILD_TIME__)} · {__COMMIT_SHA__}
      </p>
    </Shell>
  );
}

function Shell({ children, english = true, theme = "dark" }) {
  return (
    <div className={`geirfa-outer ${english ? "" : "no-en"} ${theme === "light" ? "theme-light" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;700&family=Nunito:wght@500;600;700;800;900&display=swap');

        .geirfa-outer {
          --bg: #23262B; --card1: #34383F; --card2: #2C2F35; --chalk: #F1EDE4; --on-chalk: #171A1E;
          --muted: #9BA3AD; --faint: #5B6169; --gorse: #E3A33E; --green: #6FA287; --sb: #7C93A8;
          --gm: #7FB0E0; --gf: #E896B8; --purple: #C9B2E8; --sb-text: #C9D4DE;
          --ink-rgb: 255,255,255; --shade-rgb: 0,0,0; --gorse-rgb: 227,163,62; --green-rgb: 111,162,135;
          --sb-rgb: 124,147,168; --gm-rgb: 127,176,224; --gf-rgb: 232,150,184; --purple-rgb: 201,178,232;
          --muted-rgb: 155,163,173; --chalk-rgb: 241,237,228;
          color-scheme: dark;
        }
        .geirfa-outer.theme-light {
          --bg: #F4F1EA; --card1: #FFFFFF; --card2: #FBFAF6; --chalk: #1F2429; --on-chalk: #FFFFFF;
          --muted: #5B6470; --faint: #8A919A; --gorse: #A86A12; --green: #2F7A57; --sb: #4A6580;
          --gm: #1F63B0; --gf: #B4287A; --purple: #6B4FA0; --sb-text: #2E4A63;
          --ink-rgb: 31,36,41; --shade-rgb: 60,50,30; --gorse-rgb: 183,121,31; --green-rgb: 47,122,87;
          --sb-rgb: 74,101,128; --gm-rgb: 31,99,176; --gf-rgb: 180,40,122; --purple-rgb: 107,79,160;
          --muted-rgb: 91,100,112; --chalk-rgb: 31,36,41;
          color-scheme: light;
        }
        .geirfa-outer.theme-light .slate-card { box-shadow: 0 1px 2px rgba(60,50,30,0.06), 0 10px 24px -14px rgba(60,50,30,0.25); }
        .slate-card.card-g-m { border-top: 4px solid var(--gm); }
        .slate-card.card-g-f { border-top: 4px solid var(--gf); }
        .article-line { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 4px 0 0; font-size: 17px; color: var(--muted); }
        .article-line b { font-weight: 600; }
        .article-note { font-size: 12px; }
        .speak-btn.speak-btn-sm { width: 28px; height: 28px; }
        .theme-btn { padding: 5px 12px; }

        .geirfa-outer {
          min-height: 100%;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 24px 16px;
          background: var(--bg);
          font-family: 'Nunito', system-ui, sans-serif;
          box-sizing: border-box;
          overflow-x: hidden;
        }
        .geirfa-outer *, .geirfa-outer *::before, .geirfa-outer *::after { box-sizing: border-box; }
        .geirfa-root { width: 100%; max-width: 560px; }

        .chalk-display { font-family: 'Big Shoulders Display', sans-serif; font-weight: 700; letter-spacing: 0.01em; color: var(--chalk); }
        .mono { font-family: 'Nunito', system-ui, sans-serif; font-weight: 700; }
        .small { font-size: 14px; }
        .xs { font-size: 13px; }
        .xxs { font-size: 12.5px; }
        .muted { color: var(--muted); }
        .uppercase { text-transform: uppercase; }
        .spaced { letter-spacing: 0.08em; }
        .text-gorse { color: var(--gorse); }
        .text-moss { color: var(--green); }

        .gender-badge {
          font-family: 'Nunito', system-ui, sans-serif;
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.04em;
          padding: 2px 7px;
          border-radius: 999px;
          border: 1px solid;
        }
        .gender-m { color: var(--gm); border-color: rgba(var(--gm-rgb), 0.45); background: rgba(var(--gm-rgb), 0.12); }
        .gender-f { color: var(--gf); border-color: rgba(var(--gf-rgb), 0.45); background: rgba(var(--gf-rgb), 0.12); }

        .row { display: flex; align-items: center; }
        .row-between { display: flex; align-items: center; justify-content: space-between; }
        .wrap { flex-wrap: wrap; }
        .gap-2 { gap: 8px; }
        .gap-3 { gap: 12px; }
        .mb-6 { margin-bottom: 22px; }

        .geirfa-header { margin-bottom: 22px; }
        .home-link { display: inline-block; font-size: 13px; font-weight: 600; color: var(--muted); text-decoration: none; margin-bottom: 6px; }
        .home-link:hover, .home-foot:hover { text-decoration: underline; }
        .home-foot { color: inherit; }
        .geirfa-header h1 { font-size: 26px; margin: 0; }
        .geirfa-header p { color: var(--muted); font-size: 14px; margin: 4px 0 0; }

        .dot { width: 6px; height: 6px; border-radius: 999px; display: inline-block; margin-right: 6px; }
        .dot-slateblue { background: var(--sb); }
        .dot-gorse { background: var(--gorse); }
        .dot-moss { background: var(--green); }
        .stat-pill { display: flex; align-items: center; }
        .stat-value { color: var(--chalk); }

        .accuracy-row { padding: 2px 0; }
        .accuracy-value { color: var(--chalk); font-weight: 500; }

        .ghost-btn {
          display: flex; align-items: center; gap: 6px;
          background: transparent; border: none; color: var(--muted);
          padding: 6px 8px; border-radius: 8px; cursor: pointer;
          transition: color 0.15s ease;
        }
        .ghost-btn:hover { color: var(--chalk); }

        .pill-btn {
          display: flex; align-items: center; gap: 6px;
          background: transparent; border: 1px solid rgba(var(--ink-rgb), 0.12);
          color: var(--muted); padding: 7px 14px; border-radius: 999px; cursor: pointer;
          transition: all 0.15s ease;
        }
        .pill-btn:hover { color: var(--chalk); border-color: rgba(var(--ink-rgb), 0.3); }

        .toggle-group {
          display: flex; border: 1px solid rgba(var(--ink-rgb), 0.1); border-radius: 999px;
          padding: 3px; background: rgba(var(--shade-rgb), 0.2);
        }
        .toggle-btn {
          display: flex; align-items: center; gap: 6px;
          background: transparent; border: none; color: var(--muted);
          padding: 7px 12px; border-radius: 999px; cursor: pointer; white-space: nowrap;
          font-family: 'Nunito', system-ui, sans-serif; font-size: 12px;
          transition: all 0.15s ease;
        }
        .toggle-btn.active { background: var(--chalk); color: var(--on-chalk); }
        .toggle-btn:not(.active):hover { color: var(--chalk); }

        .slate-card {
          background: linear-gradient(155deg, var(--card1) 0%, var(--card2) 100%);
          box-shadow: inset 0 1px 0 rgba(var(--ink-rgb), 0.04), 0 12px 30px -12px rgba(var(--shade-rgb), 0.55);
          border-radius: 18px;
          padding: clamp(22px, 5vw, 34px) clamp(18px, 4.5vw, 28px);
          margin-bottom: 18px;
          border: 1px solid rgba(var(--ink-rgb), 0.08);
        }
        .card-struggling { border-color: rgba(var(--gorse-rgb), 0.55); box-shadow: inset 0 1px 0 rgba(var(--ink-rgb), 0.04), 0 0 0 3px rgba(var(--gorse-rgb), 0.12), 0 12px 30px -12px rgba(var(--shade-rgb), 0.55); }
        .card-mastered { border-color: rgba(var(--green-rgb), 0.55); box-shadow: inset 0 1px 0 rgba(var(--ink-rgb), 0.04), 0 0 0 3px rgba(var(--green-rgb), 0.12), 0 12px 30px -12px rgba(var(--shade-rgb), 0.55); }

        .prompt-area { min-height: 110px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
        .word-row { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
        .speak-btn {
          display: flex; align-items: center; justify-content: center;
          width: 38px; height: 38px; border-radius: 999px; flex-shrink: 0;
          background: rgba(var(--ink-rgb), 0.06); border: 1px solid rgba(var(--ink-rgb), 0.12);
          color: var(--chalk); cursor: pointer; transition: all 0.15s ease;
        }
        .speak-btn:hover:not(:disabled) { background: rgba(var(--ink-rgb), 0.14); border-color: rgba(var(--ink-rgb), 0.3); }
        .speak-btn:disabled { color: var(--faint); cursor: not-allowed; opacity: 0.6; }
        .speak-btn-error { border-color: rgba(var(--gorse-rgb), 0.5); color: var(--gorse); }
        .speak-btn-error:hover:not(:disabled) { border-color: var(--gorse); background: rgba(var(--gorse-rgb), 0.12); }
        .prompt-text {
          font-family: 'Nunito', system-ui, sans-serif; font-weight: 900; letter-spacing: 0;
          font-size: clamp(26px, 7vw, 36px);
          margin: 0;
          word-break: break-word;
          overflow-wrap: break-word;
          max-width: 100%;
        }
        .answer-area { margin-top: 20px; padding-top: 20px; border-top: 1px solid rgba(var(--ink-rgb), 0.1); width: 100%; }
        .answer-text {
          font-weight: 700;
          font-size: clamp(18px, 4.8vw, 23px);
          color: rgba(var(--chalk-rgb), 0.92);
          margin: 0;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        .note-text { font-size: 13px; color: var(--muted); font-style: italic; margin: 8px 0 0; }

        .reveal-btn {
          margin-top: 30px; width: 100%; border-radius: 12px;
          border: 1px solid rgba(var(--ink-rgb), 0.15); background: transparent;
          color: var(--muted); padding: 13px; cursor: pointer;
          transition: all 0.15s ease;
        }
        .reveal-btn:hover { color: var(--chalk); border-color: rgba(var(--ink-rgb), 0.35); }

        .type-row { margin-top: 30px; display: flex; gap: 8px; }
        .type-input {
          flex: 1; border-radius: 12px; background: rgba(var(--shade-rgb), 0.22);
          border: 1px solid rgba(var(--ink-rgb), 0.15); padding: 13px 16px;
          color: var(--chalk); font-size: 15px; font-family: 'Nunito', system-ui, sans-serif;
          outline: none; transition: border-color 0.15s ease;
        }
        .type-input::placeholder { color: rgba(var(--muted-rgb), 0.6); }
        .type-input:focus { border-color: var(--sb); }
        .check-btn {
          border-radius: 12px; padding: 13px 22px; background: var(--sb);
          color: var(--on-chalk); font-weight: 500; font-size: 14px; border: none; cursor: pointer;
          transition: filter 0.15s ease;
        }
        .check-btn:hover { filter: brightness(1.1); }

        .verdict-row { margin-top: 22px; display: flex; align-items: center; gap: 8px; }
        .link-btn {
          margin-left: auto; background: none; border: none; cursor: pointer;
          text-decoration: underline; text-decoration-style: dotted; text-underline-offset: 4px;
          font-family: 'Nunito', system-ui, sans-serif; font-size: 12px;
        }
        .link-btn:hover { color: var(--chalk); }

        .controls-row { align-items: center; }
        .flag-btn {
          display: flex; align-items: center; gap: 6px;
          border-radius: 999px; padding: 10px 16px; font-size: 12px;
          min-height: 40px;
          font-family: 'Nunito', system-ui, sans-serif; cursor: pointer; background: transparent;
          border: 1px solid; transition: all 0.15s ease;
        }
        .flag-gorse { color: var(--gorse); border-color: rgba(var(--gorse-rgb), 0.4); }
        .flag-gorse:hover { border-color: var(--gorse); }
        .flag-gorse.active { background: rgba(var(--gorse-rgb), 0.15); border-color: var(--gorse); }
        .flag-moss { color: var(--green); border-color: rgba(var(--green-rgb), 0.4); }
        .flag-moss:hover { border-color: var(--green); }
        .flag-moss.active { background: rgba(var(--green-rgb), 0.15); border-color: var(--green); }

        .next-btn {
          margin-left: auto; display: flex; align-items: center; gap: 6px;
          border-radius: 999px; background: var(--chalk); color: var(--on-chalk);
          padding: 11px 22px; min-height: 40px; font-size: 14px; font-weight: 500; border: none; cursor: pointer;
          transition: filter 0.15s ease;
        }
        .next-btn:hover { filter: brightness(0.95); }

        .footer-text { margin-top: 30px; text-align: center; }

        /* Bilingual labels */
        .bi-en { opacity: 0.8; font-size: 0.88em; margin-left: 0.4em; font-family: 'Nunito', system-ui, sans-serif; font-weight: 600; letter-spacing: 0; text-transform: none; }
        .bi-en::before { content: "· "; }
        .bi-stack { display: inline-flex; flex-direction: column; align-items: center; line-height: 1.15; }
        .bi-stack .bi-en { margin-left: 0; font-size: 0.8em; }
        .bi-stack .bi-en::before { content: ""; }
        .gender-badge .bi-en::before { content: ""; }
        .gender-badge .bi-en { margin-left: 0.3em; font-family: inherit; }
        .bi-en-line { opacity: 0.75; }
        .bi-en-always { opacity: 0.8; font-size: 0.8em; font-family: 'Nunito', system-ui, sans-serif; }
        .english-toggle { padding: 5px 12px; }
        .english-toggle.is-on { border-color: rgba(var(--sb-rgb), 0.6); color: var(--sb-text); }
        .english-toggle:not(.is-on) { border-color: rgba(var(--gorse-rgb), 0.6); color: var(--gorse); }
        .bi-cy { white-space: nowrap; }
        .stat-pill { gap: 6px; }
        .stat-pill .bi-stack { align-items: flex-start; }
        .no-en .bi-en { display: none; }
        .flag-btn, .next-btn, .check-btn { line-height: 1.15; }

        .mb-4 { margin-bottom: 14px; }
        .mt-4 { margin-top: 16px; }
        .en { font-family: 'Nunito', system-ui, sans-serif; font-weight: 400; font-size: 0.6em; margin-left: 6px; }
        .own-badge { color: var(--purple); border: 1px solid rgba(var(--purple-rgb), 0.45); background: rgba(var(--purple-rgb), 0.12); padding: 2px 7px; border-radius: 999px; }
        .mywords-title { font-size: 22px; margin: 0; }
        .mywords-form { display: grid; gap: 10px; }
        .field { display: grid; gap: 4px; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .mywords-form select.type-input { appearance: auto; padding: 11px 12px; }
        .add-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .mywords-msg { margin: 12px 0 0; }
        .mywords-backup { margin-top: 16px; }
        .moved-notice { border: 2px solid #c8102e; border-radius: 10px; padding: 12px 14px; margin: 0 0 16px; background: rgba(200,16,46,0.08); }
        .moved-notice p { margin: 6px 0 0; }
        .moved-notice a { color: inherit; font-weight: 600; }
        .pill-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .mywords-privacy { margin: 10px 0 14px; line-height: 1.5; }
        .mywords-list { list-style: none; padding: 0; margin: 0; max-height: 320px; overflow-y: auto; border-top: 1px solid rgba(var(--ink-rgb), 0.08); }
        .mywords-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 0; border-bottom: 1px solid rgba(var(--ink-rgb), 0.06); font-size: 14px; color: var(--chalk); }
        .mywords-cy { font-weight: 600; }
        .empty-card { text-align: center; }
        .voice-pick { position: relative; padding-right: 10px; }
        .voice-pick select { background: transparent; border: none; color: inherit; font: inherit; cursor: pointer; outline: none; max-width: 250px; }
        .voice-pick select option { color: var(--on-chalk); }
        .search-wrap { position: relative; }
        .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
        .search-input { width: 100%; padding-left: 38px; }
        .results { list-style: none; padding: 0; margin: 10px 0 4px; display: grid; gap: 6px; }
        .result { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 12px; border-radius: 12px; background: rgba(var(--shade-rgb), 0.18); border: 1px solid rgba(var(--ink-rgb), 0.07); }
        .result-text { min-width: 0; color: var(--chalk); }
        .result-cy { font-weight: 600; font-size: 16px; }
        .result-en { color: var(--muted); font-size: 13px; margin-top: 2px; overflow-wrap: anywhere; }
        .result-have { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
        .result .sugg-btn { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; flex-shrink: 0; }
        .site-tag { margin-left: 6px; color: var(--green); border: 1px solid rgba(var(--green-rgb), 0.45); border-radius: 999px; padding: 1px 6px; }
        .manual-toggle { margin: 12px 0 10px; display: block; margin-left: 0; text-align: left; color: var(--muted); }
        .more summary { cursor: pointer; padding: 4px 0; }
        .more[open] summary { margin-bottom: 8px; }
        .spell-box { border: 1px solid rgba(var(--gorse-rgb), 0.4); background: rgba(var(--gorse-rgb), 0.07); border-radius: 12px; padding: 10px 12px; }
        .spell-head { margin: 0 0 6px; }
        .spell-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin: 4px 0; color: var(--chalk); font-size: 14px; }
        .spell-word { font-weight: 600; text-decoration: underline wavy rgba(var(--gorse-rgb), 0.8); text-underline-offset: 3px; }
        .sugg-btn { background: rgba(var(--ink-rgb), 0.06); border: 1px solid rgba(var(--ink-rgb), 0.18); color: var(--chalk); border-radius: 999px; padding: 3px 10px; cursor: pointer; }
        .sugg-btn:hover { border-color: rgba(var(--ink-rgb), 0.4); }
        .spell-foot { margin: 8px 0 0; line-height: 1.5; }
        .empty-title { font-size: 24px; margin: 0 0 8px; }
        @media (max-width: 420px) { .field-row { grid-template-columns: 1fr; } }
        .version-marker { margin-top: 6px; opacity: 0.55; }

        .loading-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 96px 0; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        @media (max-width: 480px) {
          .slate-card { padding: clamp(18px, 6vw, 26px) 16px; }
          .geirfa-header h1 { font-size: 22px; }
          .flag-btn, .next-btn { font-size: 12px; padding: 10px 14px; }
        }

        @media (max-width: 380px) {
          .type-row { flex-direction: column; }
          .check-btn { width: 100%; }
          .controls-row { flex-direction: column; align-items: stretch; }
          .next-btn { margin-left: 0; justify-content: center; }
        }

        @media (min-width: 900px) {
          .geirfa-root { max-width: 640px; }
          .geirfa-header h1 { font-size: 30px; }
          .slate-card { padding: 40px 36px; }
        }
      `}</style>
      <div className="geirfa-root">
        <header className="geirfa-header">
          <a className="home-link" href="https://cymraegiadur.cymru/">← Cymraegiadur</a>
          <h1 className="chalk-display">Geirfa</h1>
          <p>Adolygu Geirfa Gymraeg — Revising Welsh Vocabulary</p>
        </header>
        {typeof window !== "undefined" && window.location.hostname.endsWith(".vercel.app") && (
          <div className="moved-notice" role="note">
            <strong>Mae Geirfa wedi symud · Geirfa has moved</strong>
            <p>Y cyfeiriad newydd: <a href="https://geirfa.cymraegiadur.cymru/">geirfa.cymraegiadur.cymru</a></p>
            <p className="en">If you've added your own words: open <em>Fy ngeiriau</em> here, tap <em>Download backup</em>, then load that file at the new address. Your words stay here too until you move them.</p>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// "y gath" line under a noun: shows the soft mutation after the article on feminine
// nouns, and that masculine nouns don't change. Built by rule in article.js.
function ArticleLine({ item, onSpeak, speaking }) {
  const a = articleForm(item.cy, item.g, item.note || "");
  if (!a) return null;
  const col = item.g === "f" ? "var(--gf)" : "var(--gm)";
  const art = a.dropped && a.article === "yr" ? <b style={{ color: col }}>yr</b> : a.article;
  const form = a.changed ? <><b style={{ color: col }}>{a.form.slice(0, a.changed)}</b>{a.form.slice(a.changed)}</> : a.form;
  const phrase = a.article + " " + a.form;
  return (
    <p className="article-line">
      <span lang="cy">{art} {form}</span>
      {item.g === "m" && <span className="article-note"> <Bi cy="(dim treiglad)" en="no mutation" /></span>}
      <button onClick={() => onSpeak(phrase)} disabled={speaking} className="speak-btn speak-btn-sm" title={"Gwrando · Listen: " + phrase} aria-label={"Gwrando · Listen: " + phrase}>
        <Volume2 size={14} />
      </button>
    </p>
  );
}

function GenderBadge({ g }) {
  const isMasc = g === "m";
  return (
    <span className={`gender-badge ${isMasc ? "gender-m" : "gender-f"}`}>
      {isMasc ? "g." : "b."}<span className="bi-en" lang="en">{isMasc ? "masc." : "fem."}</span>
    </span>
  );
}

function StatPill({ label, value, dotClass }) {
  return (
    <span className="stat-pill">
      <span className={`dot ${dotClass}`} />
      {label}
      <span className="stat-value">{value}</span>
    </span>
  );
}

function ToggleGroup({ children }) {
  return <div className="toggle-group">{children}</div>;
}

function ToggleButton({ active, onClick, children }) {
  return (
    <button onClick={onClick} className={`toggle-btn ${active ? "active" : ""}`}>
      {children}
    </button>
  );
}

function FlagButton({ active, variant, onClick, children }) {
  return (
    <button onClick={onClick} className={`flag-btn flag-${variant} ${active ? "active" : ""}`}>
      {children}
    </button>
  );
}
