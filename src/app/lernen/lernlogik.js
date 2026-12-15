// Lernlogik für den Vokabeltest: Antworten bewerten, Leitner-Boxen, Wörter auswählen.
// Keine Abhängigkeit vom Browser: alles hier lässt sich mit node:test prüfen.
//
// Leitner-System (unser Karteikasten mit 6 Fächern):
//   Box 0 bis 5 · richtig → eine Box weiter · falsch → eine Box zurück · Box 5 = gelernt
//   „fast“ (z. B. nur der deutsche Artikel fehlt oder ein Tippfehler) lässt das Wort in seiner Box.
//
// Wiederholungstermine: Jede Box hat einen Abstand in Tagen (ABSTAND_TAGE).
// Ein Wort ist „fällig“, wenn seit dem letzten Üben mindestens so viele Tage
// vergangen sind. Auch gelernte Wörter (Box 5) kommen nach 30 Tagen wieder dran.

export const MIN_BOX = 0;
export const MAX_BOX = 5; // gelernt: kommt erst nach 30 Tagen wieder
export const ABSTAND_TAGE = [0, 1, 2, 4, 7, 30]; // Box 0 sofort, Box 1 nach 1 Tag, …
const TAG_MS = 24 * 60 * 60 * 1000;
const KARTEN_HOECHSTE_BOX = 2; // „Gewusst“ auf der Karte bringt ein Wort höchstens bis Box 2

// Kalendertag in Ortszeit als „2026-12-14“ (für Tagesziel und Serie)
export function tagVon(datum = new Date()) {
  const d = new Date(datum);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Wann ist das Wort wieder dran? Nie geübt: sofort (Datum 0).
export function faelligAm(wort) {
  if (!wort.geuebt) return new Date(0);
  const box = Number.isInteger(wort.box) ? wort.box : MIN_BOX;
  return new Date(new Date(wort.geuebt).getTime() + ABSTAND_TAGE[box] * TAG_MS);
}

export function istFaellig(wort, jetzt = new Date()) {
  return faelligAm(wort) <= jetzt;
}

// Deutsche Artikel: fehlen sie in der Antwort, ist sie „fast“ richtig.
const ARTIKEL = ["der", "die", "das", "ein", "eine"];
// Englische Wörtchen am Anfang, die man weglassen darf: „the bill“ = „bill“, „to book“ = „book“.
// Englische Nomen haben kein Geschlecht – darum ist das kein Fehler, nur eine Kleinigkeit.
const OPTIONAL_ENGLISCH = ["the", "a", "an", "to"];

// --- Text vergleichbar machen ---
// Kleinbuchstaben, Satzzeichen wie ? ! . , ; : weg, doppelte Leerzeichen weg,
// schräger Apostroph (’) wird zum geraden (').
export function normalisiere(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[¿¡?!.,;:"„“”«»]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Akzente entfernen: café → cafe, naïve → naive, über → uber.
export function ohneAkzente(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
}

// Apostroph und Bindestrich sind Kleinigkeiten: „dont“ = „don't“, „ice cream“ = „ice-cream“
const ohneZeichen = (text) => text.replace(/'/g, "").replace(/-/g, " ").replace(/\s+/g, " ").trim();

// „die Rechnung“ → „Rechnung“, „the bill“ → „bill“; sonst bleibt der Text, wie er ist
function ohneErstes(text, woerter) {
  const [erstes, ...rest] = text.split(" ");
  return woerter.includes(erstes) && rest.length > 0 ? rest.join(" ") : text;
}

// Vergleicht EINE erwartete Antwort mit der Eingabe
function vergleiche(erwartet, eingabe) {
  const soll = normalisiere(erwartet);
  const ist = normalisiere(eingabe);
  if (!ist) return { ergebnis: "falsch", hinweis: `Keine Antwort. Richtig ist: ${erwartet}` };
  if (ist === soll) return { ergebnis: "richtig", hinweis: null };

  // Englisch: „the“, „a“ und „to“ am Anfang dürfen fehlen (oder zusätzlich da sein)
  const einfach = (text) => ohneErstes(text, OPTIONAL_ENGLISCH);
  if (einfach(ist) === einfach(soll)) return { ergebnis: "richtig", hinweis: null };

  const kleinkram = (text) => ohneZeichen(ohneAkzente(einfach(text)));
  if (kleinkram(ist) === kleinkram(soll)) {
    return { ergebnis: "richtig", hinweis: `Achte auf die Schreibweise (Apostroph, Bindestrich, Akzent): ${erwartet}` };
  }

  // Nur der deutsche Artikel fehlt: „Rechnung“ statt „die Rechnung“
  const ohneArtikelSoll = ohneErstes(soll, ARTIKEL);
  if (ohneArtikelSoll !== soll && kleinkram(ist) === kleinkram(ohneArtikelSoll)) {
    return { ergebnis: "fast", hinweis: `Fast! Der Artikel fehlt: ${erwartet}` };
  }

  // Ein Buchstabe vertauscht, zu viel oder zu wenig (ab 5 Buchstaben): „fast“
  if (soll.length >= 5 && abstand(kleinkram(ist), kleinkram(soll)) === 1) {
    return { ergebnis: "fast", hinweis: `Fast! Ein Buchstabe stimmt nicht: ${erwartet}` };
  }
  return { ergebnis: "falsch", hinweis: `Richtig ist: ${erwartet}` };
}

// Levenshtein-Abstand: wie viele Buchstaben muss man ändern? (nur kurze Texte)
export function abstand(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  let vorher = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const jetzt = [i];
    for (let j = 1; j <= b.length; j++) {
      jetzt[j] = Math.min(vorher[j] + 1, jetzt[j - 1] + 1, vorher[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    vorher = jetzt;
  }
  return vorher[b.length];
}

const RANG = { richtig: 2, fast: 1, falsch: 0 };

// --- Antwort bewerten ---
// erwartet: ein Text oder eine Liste erlaubter Antworten (z. B. ["voll", "satt"]).
// Ergebnis: { ergebnis: "richtig" | "fast" | "falsch", hinweis: Text oder null }
export function bewerte(erwartet, eingabe) {
  const moeglich = (Array.isArray(erwartet) ? erwartet : [erwartet]).filter((text) => normalisiere(text));
  if (moeglich.length === 0) throw new Error("bewerte: keine erwartete Antwort angegeben");
  // Die beste Bewertung gewinnt; bei Gleichstand die ohne Hinweis
  return moeglich
    .map((text) => vergleiche(text, eingabe))
    .reduce((beste, neu) => {
      if (RANG[neu.ergebnis] !== RANG[beste.ergebnis]) return RANG[neu.ergebnis] > RANG[beste.ergebnis] ? neu : beste;
      return beste.hinweis && !neu.hinweis ? neu : beste;
    });
}

// --- Leitner-Box anpassen ---
// Verändert das Wort (Box, Zähler, letztes Ergebnis, Zeitpunkt) und gibt es zurück.
export function aktualisiereBox(wort, ergebnis, jetzt = new Date()) {
  const box = Number.isInteger(wort.box) ? wort.box : MIN_BOX;
  if (ergebnis === "richtig") {
    wort.box = Math.min(box + 1, MAX_BOX);
    wort.richtig = (wort.richtig ?? 0) + 1;
  } else if (ergebnis === "falsch") {
    wort.box = Math.max(box - 1, MIN_BOX);
    wort.falsch = (wort.falsch ?? 0) + 1;
  } else if (ergebnis === "fast") {
    wort.box = box; // bleibt, wo es ist
  } else {
    throw new Error(`aktualisiereBox: unbekanntes Ergebnis „${ergebnis}“`);
  }
  wort.letztesErgebnis = ergebnis;
  wort.geuebt = jetzt.toISOString();
  return wort;
}

// --- Selbstbewertung auf der Lernkarte („Gewusst“ / „Nochmal“) ---
// Schwächer als eine getippte Antwort: „Gewusst“ hebt ein Wort höchstens bis Box 2,
// alles darüber muss man im Test beweisen. „Nochmal“ geht eine Box zurück.
export function bewerteKarte(wort, bewertung, jetzt = new Date()) {
  const box = Number.isInteger(wort.box) ? wort.box : MIN_BOX;
  if (bewertung === "gewusst") {
    wort.box = box < KARTEN_HOECHSTE_BOX ? box + 1 : box;
    wort.richtig = (wort.richtig ?? 0) + 1;
    wort.letztesErgebnis = "richtig";
  } else if (bewertung === "nochmal") {
    wort.box = Math.max(box - 1, MIN_BOX);
    wort.falsch = (wort.falsch ?? 0) + 1;
    wort.letztesErgebnis = "falsch";
  } else {
    throw new Error(`bewerteKarte: unbekannte Bewertung „${bewertung}“`);
  }
  wort.geuebt = jetzt.toISOString();
  return wort;
}

// --- Wörter für einen Test auswählen ---
// thema: ein Thema oder null für alle Themen.
// Zuerst die fälligen Wörter: 1. zuletzt falsch  2. niedrige Box  3. lange nicht geübt.
// nurFaellig = false: reichen die fälligen nicht, kommen die als Nächstes fälligen
// dazu (aber keine gelernten aus Box 5, die erst in 30 Tagen dran sind).
export function waehleTestwoerter(woerter, thema, anzahl, { nurFaellig = false, jetzt = new Date() } = {}) {
  const zuletztFalsch = (wort) => (wort.letztesErgebnis === "falsch" ? 0 : 1);
  const passend = woerter.filter((wort) => thema === null || wort.thema === thema);
  const faellig = passend
    .filter((wort) => istFaellig(wort, jetzt))
    .toSorted(
      (a, b) =>
        zuletztFalsch(a) - zuletztFalsch(b) ||
        (a.box ?? MIN_BOX) - (b.box ?? MIN_BOX) ||
        (a.geuebt ?? "").localeCompare(b.geuebt ?? ""), // nie geübt ("") kommt zuerst
    );
  if (nurFaellig || faellig.length >= anzahl) return faellig.slice(0, anzahl);
  const bald = passend
    .filter((wort) => !istFaellig(wort, jetzt) && (wort.box ?? MIN_BOX) < MAX_BOX)
    .toSorted((a, b) => faelligAm(a) - faelligAm(b));
  return [...faellig, ...bald].slice(0, anzahl);
}

// --- Fragetypen ---
// Box 0–1: erkennen (Englisch sehen und hören, Deutsch eintippen)
// ab Box 2: schreiben (Deutsch sehen, Englisch eintippen)
export function fragetyp(wort) {
  return (wort.box ?? MIN_BOX) <= 1 ? "erkennen" : "schreiben";
}

// Was der Browser zu sehen bekommt: OHNE Lösung
export function baueFrage(typ, wort) {
  if (typ === "erkennen") {
    return { wortId: wort.id, typ, aufgabe: "Was heißt das auf Deutsch?", wort: wort.englisch, sprache: "es" };
  }
  if (typ === "schreiben") {
    return { wortId: wort.id, typ, aufgabe: "Wie heißt das auf Englisch?", wort: wort.deutsch, sprache: "de" };
  }
  throw new Error(`baueFrage: unbekannter Fragetyp „${typ}“`);
}

// Alle erlaubten Antworten als Liste.
// „voll / satt“ → ["voll / satt", "voll", "satt"]; „die Größe (Kleidung)“ → ["die Größe"]
// Englisch: „colour / color“ → britisch und amerikanisch sind beide richtig
export function erwarteteAntwort(typ, wort) {
  const text = typ === "erkennen" ? wort.deutsch : typ === "schreiben" ? wort.englisch : null;
  if (text === null) throw new Error(`erwarteteAntwort: unbekannter Fragetyp „${typ}“`);
  const ohneKlammern = text.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  // Deutsch: „/“ und „,“ trennen Bedeutungen. Englisch: nur „/“, denn „Excuse me, please“ ist EIN Ausdruck.
  const trenner = typ === "erkennen" ? /\s*[/,]\s*/ : /\s*\/\s*/;
  const teile = ohneKlammern.split(trenner).filter(Boolean);
  return [...new Set([ohneKlammern, ...teile])];
}
