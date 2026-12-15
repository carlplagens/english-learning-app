// Plural der Nomen für die Seite „Wortlisten“.
// Bei zusammengesetzten Nomen bekommt das letzte Wort den Plural (bus stop → bus stops),
// bei „… of …“ und „…-in-law“ das erste (cup of tea → cups of tea, mother-in-law → mothers-in-law).
// Die Grammatik-Angabe der Liste kann helfen: „unzählbar“, „nur Plural“, „Pl. children“
// oder „Sg. chip“ (steht schon im Plural).

// Unregelmäßige Plurale: Plural und Erklärung
const UNREGELMAESSIG = {
  man: ["men", "Unregelmäßig: a → e"],
  woman: ["women", "Unregelmäßig: a → e (gesprochen „wimin“!)"],
  child: ["children", "Unregelmäßig: + ren"],
  person: ["people", "Unregelmäßig: ganz neues Wort („persons“ nur in Amtssprache)"],
  foot: ["feet", "Unregelmäßig: oo → ee"],
  tooth: ["teeth", "Unregelmäßig: oo → ee"],
  goose: ["geese", "Unregelmäßig: oo → ee"],
  mouse: ["mice", "Unregelmäßig: ouse → ice (bei der Computermaus auch „mouses“)"],
  ox: ["oxen", "Unregelmäßig: + en"],
  cactus: ["cacti", "Lateinisch: us → i (auch „cactuses“)"],
  sheep: ["sheep", "Bleibt gleich"],
  fish: ["fish", "Bleibt meist gleich („fishes“ nur bei verschiedenen Arten)"],
  deer: ["deer", "Bleibt gleich"],
  series: ["series", "Bleibt gleich"],
  species: ["species", "Bleibt gleich"],
  aircraft: ["aircraft", "Bleibt gleich"],
  crisis: ["crises", "Griechisch: is → es"],
  analysis: ["analyses", "Griechisch: is → es"],
  phenomenon: ["phenomena", "Griechisch: on → a"],
  criterion: ["criteria", "Griechisch: on → a"],
  quiz: ["quizzes", "Endet auf -z: z verdoppelt, dann + es"],
};

// -f / -fe → -ves
const MIT_VES = new Set(["knife", "wife", "life", "leaf", "loaf", "half", "shelf", "wolf", "thief", "calf", "scarf", "self", "elf"]);
// -o → -oes
const MIT_OES = new Set(["potato", "tomato", "hero", "echo", "veto", "mosquito", "volcano", "torpedo"]);

// Plural eines einzelnen Wortes und die Regel dazu
function pluralWort(wort) {
  if (UNREGELMAESSIG[wort]) return UNREGELMAESSIG[wort];
  if (MIT_VES.has(wort)) {
    return [wort.replace(/fe?$/, "ves"), "Endet auf -f/-fe: wird zu -ves"];
  }
  if (MIT_OES.has(wort)) return [wort + "es", "Endet auf -o: hier + es (wie potatoes, tomatoes)"];
  if (/[^aeiou]y$/.test(wort)) return [wort.slice(0, -1) + "ies", "Konsonant + y: y wird zu ies"];
  if (/(s|x|z|ch|sh)$/.test(wort)) return [wort + "es", "Endet auf Zischlaut (-s, -x, -ch, -sh): + es"];
  if (wort.endsWith("o")) return [wort + "s", "Endet auf -o: meist nur + s"];
  return [wort + "s", "Regelmäßig: + s"];
}

export function plural(nomen, grammatik = "") {
  const zeilen = [["Singular", nomen]];

  if (grammatik.startsWith("nur Plural")) {
    return { notiz: "Gibt es nur im Plural (wie Hose = trousers). Das Verb steht im Plural: My trousers are …", zeilen: [["Plural", nomen]] };
  }
  const singular = grammatik.match(/^Sg\. (.+)$/);
  if (singular) {
    return { notiz: "Steht in der Liste schon im Plural.", zeilen: [["Singular", singular[1]], ["Plural", nomen]] };
  }
  if (grammatik.startsWith("unzählbar")) {
    return { notiz: "Unzählbar: kein Plural, kein „a“. Man sagt z. B. „some …“ oder „a piece of …“.", zeilen };
  }

  let pluralForm, regel;
  const angegeben = grammatik.match(/^Pl\. (.+)$/);
  if (angegeben) {
    pluralForm = angegeben[1];
    regel = "Unregelmäßig (siehe Liste)";
  } else {
    // Welches Wort bekommt den Plural?
    const woerter = nomen.split(" ");
    const ofStelle = woerter.indexOf("of");
    let stelle = ofStelle > 0 ? ofStelle - 1 : woerter.length - 1;
    let wort = woerter[stelle];
    let anhang = "";
    const inLaw = wort.match(/^([a-z]+)(-in-law)$/);
    if (inLaw) [, wort, anhang] = inLaw;
    const [p, r] = pluralWort(wort.toLowerCase());
    // Großschreibung am Anfang behalten (z. B. Eigennamen)
    const neu = wort[0] === wort[0].toUpperCase() ? p[0].toUpperCase() + p.slice(1) : p;
    woerter[stelle] = neu + anhang;
    pluralForm = woerter.join(" ");
    regel = r;
    if (woerter.length > 1) regel += ofStelle > 0 || inLaw ? ". Bei „… of …“ bekommt das erste Nomen den Plural" : ". Nur das letzte Wort bekommt den Plural";
  }
  zeilen.push(["Plural", pluralForm], ["Regel", regel]);
  return { notiz: "", zeilen };
}
