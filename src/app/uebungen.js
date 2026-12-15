// Seite „Übungen“: eine Runde mit allen Wörtern zu Thema und Niveau.
// Übungsarten: Auswahl (4 Antworten), Schreiben (Deutsch → Englisch), Lückensatz,
// Hören (Wort hören, auf Englisch schreiben) und Verbformen (Zeiten bilden).
// Antworten prüft dieselbe Lernlogik wie der Vokabeltest; die Ergebnisse landen
// in den Leitner-Boxen des Lernkontos (außer bei der Konjugation).
import { bewerte, erwarteteAntwort } from "./lernen/lernlogik.js";
import * as lernkonto from "./lernen/lernkonto.js";
import { vorlesen } from "./sprache.js";
import {
  NIVEAU_SPRUECHE, LOB, TROST, themaMitEmoji, zufall, mischen, element, knopfMit, baueChips,
  gemerkt, merke, fehlerText, zeigeMeldung,
} from "./gemeinsam.js";

const ARTEN = [
  ["mix", "🎲 Mischung", "von allem etwas"],
  ["auswahl", "☑️ Auswahl", "4 Antworten"],
  ["schreiben", "✍️ Schreiben", "Deutsch → Englisch"],
  ["luecke", "🕳️ Lückensatz", "Wort im Satz ergänzen"],
  ["hoeren", "🎧 Hören", "hören und schreiben"],
  ["konjugation", "🔁 Verbformen", "Zeiten bilden"],
];
const FRAGEN_KONJUGATION = 10;
// Welche Zeitformen je Niveau abgefragt werden (Reihenfolge wie in konjugation.js)
const ZEITEN_JE_NIVEAU = { A1: 1, A2: 2, B1: 3 }; // ab B2: alle vier

const $ = (id) => document.getElementById(id);
const formular = $("formular");
const knopf = $("knopf");
const meldung = $("meldung");
const aufgabe = $("aufgabe");

const ohneArtikel = (text) => text.replace(/^(the|a|an|to) /i, "");
const regexSicher = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// --- Auswahl: Niveau, Thema, Übungsart als Chips (Radio-Buttons) ---
// Niveau kommt aus dem Lernkonto, Thema und Übungsart aus dem letzten Besuch.
baueChips($("arten"), "art", ARTEN, gemerkt("cheerio-uebungsart") ?? undefined);
baueChips($("niveaus"), "niveau", lernkonto.NIVEAUS.map((n) => [n, n, NIVEAU_SPRUECHE[n] ?? ""]), lernkonto.profil().niveau);
baueChips($("themen"), "thema", lernkonto.THEMEN.map((t) => [t, themaMitEmoji(t), ""]), gemerkt("cheerio-thema") ?? undefined);
$("themen").addEventListener("change", (event) => merke("cheerio-thema", event.target.value));
$("arten").addEventListener("change", (event) => merke("cheerio-uebungsart", event.target.value));

// --- Eine Runde ---
let runde = null; // { einstellungen, alle, fragen, index, richtig, falsche }

async function starteRunde(event) {
  event?.preventDefault();
  const daten = new FormData(formular);
  const einstellungen = { niveau: daten.get("niveau"), thema: daten.get("thema"), art: daten.get("art") };

  knopf.disabled = true;
  try {
    const woerter = einstellungen.art === "konjugation"
      ? await ladeVerben(einstellungen)
      : lernkonto.alleWoerter(einstellungen.niveau, einstellungen.thema);
    if (woerter.length === 0) throw new Error("Zu diesem Thema und Niveau gibt es noch keine Wörter.");
    zeigeMeldung(meldung, "");
    await beginne(einstellungen, woerter, woerter);
  } catch (fehler) {
    zeigeMeldung(meldung, fehlerText(fehler), { art: "fehler" });
  } finally {
    knopf.disabled = false;
  }
}

// Verben aus der Wortliste; erst beim ersten Mal laden (die Datei ist groß)
async function ladeVerben({ thema }) {
  const { listen } = await import("./wortlisten-daten.js");
  const verben = listen
    .find((liste) => liste.titel === "Verben")
    .woerter.filter(([englisch]) => /^to [a-z]+( [a-z]+)?$/.test(englisch)) // „to eat“, „to give up“
    .map(([englisch, deutsch, grammatik = "", themaUndNiveau = ""]) => ({ englisch, deutsch, grammatik, thema: themaUndNiveau.split(" ")[0] }));
  // Gibt es genug Verben zum gewählten Thema, nur diese; sonst alle
  const zumThema = verben.filter((verb) => verb.thema === thema);
  return mischen(zumThema.length >= 5 ? zumThema : verben).slice(0, FRAGEN_KONJUGATION);
}

// woerter: die abgefragt werden; alle: für falsche Antwortmöglichkeiten
async function beginne(einstellungen, woerter, alle) {
  const konjugation = einstellungen.art === "konjugation" ? await import("./konjugation.js") : null;
  const fragen = mischen(woerter).map((wort) => baueFrage(wort, einstellungen, alle, konjugation));
  runde = { einstellungen, alle, fragen, index: 0, richtig: 0, falsche: [] };
  zeigeFrage();
  aufgabe.scrollIntoView({ block: "start", behavior: "smooth" });
}

// Wort aus dem Beispielsatz heraussuchen (ohne Artikel): „La cuenta, por favor.“ → „cuenta“
function findeLuecke(wort) {
  const kern = ohneArtikel(wort.englisch);
  const treffer = wort.beispiel?.match(new RegExp(`(?<![\\p{L}])${regexSicher(kern)}(?![\\p{L}])`, "iu"));
  return treffer ? { loesung: treffer[0], start: treffer.index } : null;
}

function baueFrage(wort, { art, niveau }, alle, konjugation) {
  if (art === "konjugation") {
    const zeiten = konjugation.konjugiere(wort.englisch, wort.grammatik).zeiten.slice(0, ZEITEN_JE_NIVEAU[niveau] ?? 4);
    const zeit = zufall(zeiten);
    const person = Math.floor(Math.random() * konjugation.PERSONEN.length);
    return { art, wort, zeit, person: konjugation.PERSONEN[person], loesung: zeit.formen[person], kurz: konjugation.kurzform };
  }
  if (art === "mix") art = zufall(["auswahl", "schreiben", "luecke"]);
  if (art === "luecke") {
    const luecke = findeLuecke(wort);
    if (luecke) return { art, wort, ...luecke };
    art = "schreiben"; // Wort steht nicht wörtlich im Satz (z. B. „rico“ → „rica“)
  }
  if (art === "auswahl") {
    const andere = mischen(alle.filter((w) => w.deutsch !== wort.deutsch)).slice(0, 3);
    return { art, wort, optionen: mischen([wort.deutsch, ...andere.map((w) => w.deutsch)]) };
  }
  return { art, wort }; // schreiben, hoeren
}

function aktualisiereFortschritt() {
  const { fragen, index, richtig } = runde;
  $("fortschritt").hidden = false;
  $("balken-fuellung").style.width = `${(index / fragen.length) * 100}%`;
  $("fortschritt-text").textContent =
    index < fragen.length ? `Frage ${index + 1} von ${fragen.length} · ${richtig} richtig` : `Fertig: ${richtig} von ${fragen.length} richtig`;
}

function zeigeFrage() {
  const frage = runde.fragen[runde.index];
  aktualisiereFortschritt();
  aufgabe.hidden = false;
  aufgabe.replaceChildren();

  const { art, wort } = frage;
  if (art === "auswahl") {
    aufgabe.append(element("p", "Was heißt das auf Deutsch?", "frage-hinweis"), element("p", wort.englisch, "frage-wort"));
    const optionen = element("div", "", "optionen");
    for (const option of frage.optionen) {
      const b = knopfMit(option, "", "option");
      b.addEventListener("click", () => pruefe(option, b));
      optionen.append(b);
    }
    aufgabe.append(optionen);
    optionen.querySelector("button").focus();
    return;
  }

  // Alle anderen: Eingabefeld, Enter prüft
  const form = element("form", "", "eingabe");
  const feld = element("input");
  feld.type = "text";
  feld.autocomplete = "off";
  feld.spellcheck = false;
  feld.lang = "en";
  feld.setAttribute("autocapitalize", "off");
  feld.setAttribute("aria-label", "Deine Antwort auf Englisch");
  const pruefKnopf = element("button", "Prüfen", "los klein");
  pruefKnopf.type = "submit";
  form.append(feld, pruefKnopf);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (feld.value.trim()) pruefe(feld.value, feld);
  });

  if (art === "schreiben") {
    aufgabe.append(element("p", "Wie heißt das auf Englisch?", "frage-hinweis"), element("p", wort.deutsch, "frage-wort"));
    feld.placeholder = "z. B. the house";
  } else if (art === "hoeren") {
    const abspielen = knopfMit("🔊 Nochmal hören", "", "los klein zweit");
    const sprich = () => vorlesen(wort.englisch, { knopf: abspielen, beiFehler: (text) => zeigeMeldung(meldung, text, { art: "fehler" }) });
    abspielen.addEventListener("click", () => {
      sprich();
      feld.focus();
    });
    const zeile = element("p", "", "frage-wort");
    zeile.append(abspielen);
    aufgabe.append(element("p", "Hör zu und schreib das Wort auf Englisch:", "frage-hinweis"), zeile);
    feld.placeholder = "was hast du gehört?";
    sprich();
  } else if (art === "konjugation") {
    aufgabe.append(
      element("p", `Bilde die Form: ${frage.zeit.name} (${frage.zeit.hinweis})`, "frage-hinweis"),
      element("p", `${frage.person} · ${wort.englisch}`, "frage-wort"),
      element("p", `${wort.englisch} = ${wort.deutsch}`, "frage-uebersetzung"),
    );
    feld.placeholder = "Verbform, z. B. went";
  } else {
    // Lückensatz: Satz mit Lücke, deutscher Satz als Hilfe
    const satz = element("p", "", "frage-satz");
    satz.append(
      wort.beispiel.slice(0, frage.start),
      element("span", "_____", "luecke"),
      wort.beispiel.slice(frage.start + frage.loesung.length),
    );
    aufgabe.append(element("p", "Welches Wort fehlt?", "frage-hinweis"), satz, element("p", wort.beispiel_deutsch, "frage-uebersetzung"));
    feld.placeholder = "fehlendes Wort";
  }
  aufgabe.append(form, element("p", "Groß- und Kleinschreibung ist egal. „the“ und „to“ am Anfang auch. Rechtschreibung nicht. 🧐", "frage-tipp"));
  feld.focus();
}

// Was ist die richtige Antwort (als Text) und was ist alles erlaubt?
function loesungVon(frage) {
  const { art, wort } = frage;
  if (art === "auswahl") return { text: wort.deutsch, erlaubt: [wort.deutsch] };
  if (art === "luecke") return { text: frage.loesung, erlaubt: [frage.loesung] };
  // Verbformen: mit oder ohne Pronomen („went“ oder „I went“), Kurzformen auch („she's gone“)
  if (art === "konjugation") return { text: frage.loesung, erlaubt: verbformErlaubt(frage) };
  return { text: wort.englisch, erlaubt: erwarteteAntwort("schreiben", wort) }; // schreiben, hoeren
}

// Erlaubte Verbformen: „went“, „I went“, bei he/she/it auch „he went“ usw.,
// dazu Kurzformen wie „he's gone“ oder „I'll go“
// „learned / learnt“: beide Formen sind richtig
function verbformErlaubt({ person, loesung, kurz }) {
  const pronomen = person.replace(" (pl.)", "").split("/");
  const formen = loesung.split(" / ");
  const mitPronomen = formen.flatMap((form) => pronomen.flatMap((p) => [`${p} ${form}`, kurz(p, form)]));
  return [...new Set([...formen, ...mitPronomen])];
}

// Antwort prüfen; ziel ist der geklickte Knopf bzw. das Eingabefeld
function pruefe(antwort, ziel) {
  const frage = runde.fragen[runde.index];
  const { art, wort } = frage;
  const loesung = loesungVon(frage);

  // Gleiche Bewertung wie im Vokabeltest: Akzente vergessen = richtig mit Hinweis, nur Artikel fehlt = fast
  const { ergebnis, hinweis } = art === "auswahl"
    ? { ergebnis: antwort === loesung.text ? "richtig" : "falsch", hinweis: null }
    : bewerte(loesung.erlaubt, antwort);
  const richtig = ergebnis === "richtig";
  if (richtig) runde.richtig++;
  else runde.falsche.push(wort);
  speichereErgebnis(frage, ergebnis);

  // Eingaben sperren und markieren
  for (const el of aufgabe.querySelectorAll("button, input")) el.disabled = true;
  if (art === "auswahl") {
    for (const b of aufgabe.querySelectorAll(".option")) {
      if (b.textContent === loesung.text) b.classList.add("richtig");
    }
    if (!richtig) ziel.classList.add("falsch");
  } else {
    ziel.classList.add(ergebnis);
  }

  // Rückmeldung
  const klasse = { richtig: "gut", fast: "mittel", falsch: "schlecht" }[ergebnis];
  const rueck = element("div", "", `rueckmeldung ${klasse}`);
  rueck.append(element("strong", richtig ? zufall(LOB) : zufall(TROST)));
  if (hinweis) rueck.append(element("p", hinweis));
  else if (!richtig) rueck.append(element("p", `Richtig wäre: ${loesung.text}`));
  rueck.append(element("p", [`${wort.englisch} = ${wort.deutsch}`, wort.beispiel].filter(Boolean).join(" · "), "rueck-beispiel"));

  const weiter = knopfMit(runde.index + 1 < runde.fragen.length ? "Weiter →" : "Ergebnis zeigen →", "", "los klein");
  weiter.addEventListener("click", naechsteFrage);
  rueck.append(weiter);
  aufgabe.append(rueck);
  weiter.focus();
}

// Ergebnis in die Leitner-Boxen übernehmen (nicht bei Konjugation).
// Klappt es nicht, geht die Übung trotzdem weiter.
function speichereErgebnis(frage, ergebnis) {
  if (frage.art === "konjugation") return;
  const { niveau, thema } = runde.einstellungen;
  try {
    lernkonto.uebungErgebnis({ niveau, thema, englisch: frage.wort.englisch, ergebnis, art: frage.art });
  } catch (fehler) {
    zeigeMeldung(meldung, fehlerText(fehler), { art: "fehler" });
  }
}

function naechsteFrage() {
  runde.index++;
  if (runde.index < runde.fragen.length) zeigeFrage();
  else zeigeErgebnis();
}

function zeigeErgebnis() {
  const { fragen, richtig, falsche, einstellungen, alle } = runde;
  aktualisiereFortschritt();
  aufgabe.replaceChildren();

  const anteil = richtig / fragen.length;
  const spruch =
    anteil === 1 ? "Absolutely brilliant! Alles richtig. Du bist offiziell ein bisschen britisch. 🎉"
    : anteil >= 0.7 ? "Jolly good! Fast alles gewusst. ☕"
    : anteil >= 0.4 ? "Keep calm and carry on! Noch eine Runde, dann sitzt es. 🫖"
    : "Never mind. Jeder fängt mal an. Probier die Karten-Seite zum Lernen. 💂";

  aufgabe.append(element("p", `${richtig} von ${fragen.length} richtig`, "frage-wort"), element("p", spruch, "frage-hinweis"));
  if (einstellungen.art !== "konjugation") {
    aufgabe.append(element("p", "📦 Die Ergebnisse sind in deinen Lernboxen gespeichert.", "frage-tipp"));
  }

  if (falsche.length) {
    aufgabe.append(element("h2", "Diese Wörter üben wir noch:", "ergebnis-titel"));
    const liste = element("ul", "", "falsche-liste");
    for (const wort of falsche) {
      const li = element("li");
      li.append(element("strong", wort.englisch), ` = ${wort.deutsch}`);
      liste.append(li);
    }
    aufgabe.append(liste);
  }

  const knoepfe = element("div", "", "ergebnis-knoepfe");
  const nochmal = knopfMit("↻ Neue Runde", "", "los klein");
  // Konjugation: neue Verben ziehen; sonst dieselben Wörter neu gemischt
  nochmal.addEventListener("click", () => (einstellungen.art === "konjugation" ? starteRunde() : beginne(einstellungen, alle, alle)));
  knoepfe.append(nochmal);
  if (falsche.length) {
    const nurFalsche = knopfMit(`Nur die ${falsche.length} falschen üben`, "", "los klein zweit");
    nurFalsche.addEventListener("click", () => beginne(einstellungen, falsche, alle));
    knoepfe.append(nurFalsche);
  }
  aufgabe.append(knoepfe);
  nochmal.focus();
}

formular.addEventListener("submit", starteRunde);
