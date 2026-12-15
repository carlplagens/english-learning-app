// Steigerung der Adjektive für die Seite „Wortlisten“:
// Komparativ (bigger than / more … than), Superlativ (the biggest / the most …),
// Vergleiche (as … as, less … than) und das passende Adverb (quick → quickly).

// Unregelmäßige Formen; fehlende Teile werden regelmäßig gebildet
const UNREGELMAESSIG = {
  good: { mehr: "better than", superlativ: "the best", adverb: "well" },
  bad: { mehr: "worse than", superlativ: "the worst", adverb: "badly" },
  far: { mehr: "farther / further than", superlativ: "the farthest / the furthest", adverb: "far", notiz: "„further“ heißt auch „weitere“: further information." },
  little: { mehr: "less than", superlativ: "the least", adverb: "a little", notiz: "Bei der Größe sagt man lieber „smaller / the smallest“." },
  old: { notiz: "In der Familie auch „elder / the eldest“: my elder sister (meine ältere Schwester)." },
  fast: { adverb: "fast (nicht „fastly“!)" },
  hard: { adverb: "hard („hardly“ heißt „kaum“!)" },
  late: { adverb: "late („lately“ heißt „in letzter Zeit“)" },
  early: { adverb: "early" },
  high: { adverb: "high („highly“ heißt „sehr, höchst“)" },
  straight: { adverb: "straight" },
  friendly: { adverb: "in a friendly way (kein eigenes Adverb)" },
  lovely: { adverb: "in a lovely way (kein eigenes Adverb)" },
  lonely: { adverb: "in a lonely way (kein eigenes Adverb)" },
  silly: { adverb: "in a silly way (kein eigenes Adverb)" },
  ugly: { adverb: "in an ugly way (kein eigenes Adverb)" },
  lively: { adverb: "in a lively way (kein eigenes Adverb)" },
  public: { adverb: "publicly" },
};

// Schon gesteigert oder nicht steigerbar
const NICHT_STEIGERBAR = {
  better: "Ist schon der Komparativ von „good“: better than, the best.",
  worse: "Ist schon der Komparativ von „bad“: worse than, the worst.",
  first: "Eine Reihenfolge lässt sich nicht steigern.",
  last: "Eine Reihenfolge lässt sich nicht steigern.",
  next: "Eine Reihenfolge lässt sich nicht steigern.",
  same: "„Gleich“ lässt sich nicht steigern.",
  own: "„Eigen“ lässt sich nicht steigern.",
  dead: "Tot ist tot. Da hilft auch kein „deader“.",
  married: "Verheiratet oder nicht: wird nicht gesteigert.",
  pregnant: "Ein bisschen schwanger gibt es nicht: wird nicht gesteigert.",
  perfect: "Perfekt ist perfekt: wird nicht gesteigert.",
  unique: "Einzigartig ist einzigartig: wird nicht gesteigert.",
  vegetarian: "Entweder vegetarisch oder nicht: wird nicht gesteigert.",
  vegan: "Entweder vegan oder nicht: wird nicht gesteigert.",
  wooden: "Aus Holz oder nicht: wird nicht gesteigert.",
  daily: "„Täglich“ lässt sich nicht steigern.",
  weekly: "„Wöchentlich“ lässt sich nicht steigern.",
  free: "Im Sinne von „kostenlos“ wird es nicht gesteigert.",
  impossible: "Unmöglich ist unmöglich: wird nicht gesteigert.",
  British: "Herkunft lässt sich nicht steigern (auch wenn manche es versuchen).",
  English: "Herkunft lässt sich nicht steigern.",
};

// Zweisilbige Adjektive, die -er/-est bekommen (neben denen auf -y)
const ZWEISILBIG_ER = new Set(["clever", "narrow", "quiet", "simple", "gentle", "shallow", "humble", "subtle"]);

// Adjektive ohne übliches Adverb (Farben, Größe, Alter, Zustände)
const KEIN_ADVERB = new Set([
  "red", "blue", "green", "yellow", "black", "white", "brown", "grey", "pink", "orange", "purple", "big", "small",
  "tall", "little", "young", "old", "short", "long", "fat", "thin", "wet", "dry", "hungry", "thirsty", "ill", "sick",
  "tired", "bored", "full", "empty", "cold", "hot", "warm", "cool", "rich", "poor", "new", "cheap", "expensive", "sunny",
  "rainy", "windy", "cloudy", "foggy", "single", "busy", "ready", "sorry", "afraid", "alive", "asleep", "awake",
]);

function silben(wort) {
  const ohneStummesE = wort.replace(/([^l])e$/, "$1").replace(/es$|ed$/, "");
  return (ohneStummesE.match(/[aeiouy]+/g) ?? []).length || 1;
}

// Endung -er/-est anhängen: big → bigg-, nice → nic-, happy → happi-
function stammFuerEr(wort) {
  if (wort.endsWith("e")) return wort.slice(0, -1);
  if (/[^aeiou]y$/.test(wort)) return wort.slice(0, -1) + "i";
  if (silben(wort) === 1 && /[^aeiou][aeiou][^aeiouwxy]$/.test(wort)) return wort + wort.at(-1);
  return wort;
}

// Adverb: quick → quickly, happy → happily, simple → simply, basic → basically
export function adverb(wort) {
  if (/[^aeiou]le$/.test(wort)) return wort.slice(0, -1) + "y";
  if (/[^aeiou]y$/.test(wort)) return wort.slice(0, -1) + "ily";
  if (wort.endsWith("ic")) return wort + "ally";
  if (wort.endsWith("ll")) return wort + "y";
  if (wort.endsWith("ue")) return wort.slice(0, -1) + "ly";
  return wort + "ly";
}

export function steigere(adjektiv) {
  const wort = adjektiv.trim();
  if (NICHT_STEIGERBAR[wort]) return { notiz: NICHT_STEIGERBAR[wort], zeilen: [["Grundform", wort]] };

  const sonder = UNREGELMAESSIG[wort] ?? {};
  const kurz = !wort.includes(" ") && !/(ed|ing|ful|ous|ive|ish)$/.test(wort) &&
    (silben(wort) === 1 || (silben(wort) === 2 && (/[^aeiou]y$/.test(wort) || ZWEISILBIG_ER.has(wort))));
  const mehr = kurz ? `${stammFuerEr(wort)}er than` : `more ${wort} than`;
  const meiste = kurz ? `the ${stammFuerEr(wort)}est` : `the most ${wort}`;
  const regel = sonder.mehr ? "unregelmäßig"
    : kurz && /[^aeiou]y$/.test(wort) ? "endet auf -y: -ier / -iest"
    : kurz ? "kurzes Adjektiv: -er / -est" : "langes Adjektiv: more / most";

  return {
    notiz: sonder.notiz ?? "",
    zeilen: [
      ["Grundform", wort],
      ["mehr", sonder.mehr ?? mehr],
      ["am meisten", sonder.superlativ ?? meiste],
      ["genauso", `as ${wort} as`],
      ["weniger", `less ${wort} than`],
      ["Adverb", sonder.adverb ?? (KEIN_ADVERB.has(wort) ? "– (kein übliches Adverb)" : adverb(wort))],
      ["Regel", regel],
    ],
  };
}
