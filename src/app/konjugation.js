// Verbformen für die Seite „Wortlisten“ und die Übung „Verbformen“:
// vier Zeitformen, sechs Personen.
// Regelmäßige Formen werden gebildet (work → worked, stop → stopped, study → studied).
// Unregelmäßige Verben bringen ihre Formen in der Grammatik-Angabe der Liste mit,
// z. B. „went, gone“ (Simple Past, Partizip). Ganz eigene Verben stehen in UNREGELMAESSIG.
// Phrasal Verbs wie „to give up“: nur „give“ wird gebeugt, „up“ bleibt hinten dran.

export const PERSONEN = ["I", "you", "he/she/it", "we", "you (pl.)", "they"];

const ZEITEN = [
  { schluessel: "present", name: "Simple Present", hinweis: "Gegenwart, Gewohnheit: every day, often" },
  { schluessel: "past", name: "Simple Past", hinweis: "abgeschlossen: yesterday, last year" },
  { schluessel: "perfect", name: "Present Perfect", hinweis: "bis jetzt: already, ever, just" },
  { schluessel: "future", name: "will-Future", hinweis: "Zukunft, spontan: tomorrow, I think …" },
];

// Ganz eigene Verben: alle Formen (Simple Present und Past je Person)
const UNREGELMAESSIG = {
  be: {
    present: ["am", "are", "is", "are", "are", "are"],
    past: ["was", "were", "was", "were", "were", "were"],
    partizip: "been",
  },
  have: { present: ["have", "have", "has", "have", "have", "have"], past: "had", partizip: "had" },
  do: { present: ["do", "do", "does", "do", "do", "do"], past: "did", partizip: "done" },
  go: { present: ["go", "go", "goes", "go", "go", "go"], past: "went", partizip: "gone" },
};

// Modalverben: kein „to“, kein -s, keine eigene Perfekt- oder Zukunftsform
const MODALVERBEN = {
  can: { past: "could", perfekt: "have been able to", zukunft: "will be able to", notiz: "Modalverb: kein -s bei he/she/it. Perfekt und Zukunft mit „be able to“." },
  must: { past: "had to", perfekt: "have had to", zukunft: "will have to", notiz: "Modalverb: In der Vergangenheit und Zukunft nimmt man „have to“." },
  may: { past: "might", perfekt: "have been allowed to", zukunft: "will be allowed to", notiz: "Modalverb: Erlaubnis. Perfekt und Zukunft mit „be allowed to“." },
  should: { past: "should have …", perfekt: "should have …", zukunft: "should", notiz: "Modalverb: hat nur diese eine Form. Vergangenheit: should have + Partizip." },
};

// Zweisilbige Verben, bei denen sich der Endkonsonant verdoppelt
// (betont am Ende, oder britisch auf -l: travel → travelled)
const VERDOPPELN = new Set([
  "admit", "commit", "control", "occur", "prefer", "refer", "regret", "permit", "forbid", "transfer",
  "travel", "cancel", "label", "model", "quarrel", "signal", "equip", "patrol", "compel", "propel", "level", "unplug",
]);

const vokalgruppen = (wort) => (wort.match(/[aeiou]+|y(?![aeiou])/g) ?? []).length;

// -s bei he/she/it: works, watches, goes, studies
export function dritterPerson(verb) {
  if (/[^aeiou]y$/.test(verb)) return verb.slice(0, -1) + "ies";
  if (/(s|x|z|ch|sh|o)$/.test(verb)) return verb + "es";
  return verb + "s";
}

// Regelmäßiges Simple Past: worked, liked, studied, stopped
export function mitEd(verb) {
  if (verb.endsWith("e")) return verb + "d";
  if (/[^aeiou]y$/.test(verb)) return verb.slice(0, -1) + "ied";
  const einsilbigKurz = vokalgruppen(verb) === 1 && /[^aeiou][aeiou][^aeiouwxy]$/.test(verb);
  if (einsilbigKurz || VERDOPPELN.has(verb)) return verb + verb.at(-1) + "ed";
  return verb + "ed";
}

// Kurzformen: I have gone → I've gone, he will go → he'll go, I am → I'm
export function kurzform(pronomen, form) {
  const regeln = [
    [/^have /, "'ve "], [/^has /, "'s "], [/^will /, "'ll "], [/^am$/, "'m"], [/^is$/, "'s"], [/^are$/, "'re"],
  ];
  for (const [muster, ersatz] of regeln) {
    if (muster.test(form)) return pronomen + form.replace(muster, ersatz);
  }
  return `${pronomen} ${form}`;
}

// „went, gone“ → { past: ["went"], partizip: ["gone"] }; „learned/learnt, learned/learnt“ → zwei Möglichkeiten
function ausGrammatik(grammatik) {
  const treffer = grammatik.match(/^([a-z/']+), ([a-z/']+)$/);
  if (!treffer) return null;
  return { past: treffer[1].split("/"), partizip: treffer[2].split("/") };
}

const zusammen = (liste) => liste.join(" / ");

export function konjugiere(verb, grammatik = "") {
  const [kopf, ...rest] = verb.replace(/^to /, "").split(" ");
  const hinten = rest.length ? ` ${rest.join(" ")}` : "";
  const mit = (formen) => formen.map((form) => zusammen(form.split(" / ").map((teil) => teil + hinten)));

  const modal = MODALVERBEN[kopf];
  if (modal) {
    return {
      notiz: modal.notiz,
      zeiten: ZEITEN.map(({ schluessel, name, hinweis }) => {
        const form = { present: kopf, past: modal.past, perfect: modal.perfekt, future: modal.zukunft }[schluessel];
        const formen = PERSONEN.map((_, i) => (schluessel === "perfect" && i === 2 ? form.replace(/^have /, "has ") : form));
        return { name, hinweis, formen: mit(formen) };
      }),
    };
  }

  const eigen = UNREGELMAESSIG[kopf];
  const angabe = ausGrammatik(grammatik);
  const past = eigen ? [...new Set([eigen.past].flat())] : angabe?.past ?? [mitEd(kopf)];
  const partizip = eigen ? [eigen.partizip] : angabe?.partizip ?? [mitEd(kopf)];

  const formen = {
    present: eigen?.present ?? PERSONEN.map((_, i) => (i === 2 ? dritterPerson(kopf) : kopf)),
    past: Array.isArray(eigen?.past) ? eigen.past : PERSONEN.map(() => zusammen(past)),
    perfect: PERSONEN.map((_, i) => zusammen(partizip.map((p) => `${i === 2 ? "has" : "have"} ${p}`))),
    future: PERSONEN.map(() => `will ${kopf}`),
  };

  const notizen = [];
  if (eigen || angabe) notizen.push(`Unregelmäßig: ${kopf} – ${zusammen(past)} – ${zusammen(partizip)}.`);
  if (!eigen && (past.length > 1 || partizip.length > 1)) notizen.push("Beide Formen sind richtig: die erste ist eher britisch, die zweite eher amerikanisch.");
  return {
    notiz: notizen.join(" "),
    zeiten: ZEITEN.map(({ schluessel, name, hinweis }) => ({ name, hinweis, formen: mit(formen[schluessel]) })),
  };
}
