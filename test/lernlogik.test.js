// Unit-Tests für die Lernlogik. Starten mit: npm test
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  normalisiere,
  bewerte,
  aktualisiereBox,
  waehleTestwoerter,
  faelligAm,
  istFaellig,
  tagVon,
  bewerteKarte,
  fragetyp,
  baueFrage,
  erwarteteAntwort,
} from "../src/app/lernen/lernlogik.js";

describe("normalisiere", () => {
  test("Kleinbuchstaben, Satzzeichen und doppelte Leerzeichen weg", () => {
    assert.equal(normalisiere("  How   MUCH is it? "), "how much is it");
    assert.equal(normalisiere("Hello!"), "hello");
  });

  test("schräger Apostroph wird zum geraden", () => {
    assert.equal(normalisiere("don’t"), "don't");
  });
});

describe("bewerte", () => {
  test("genau richtig: ohne Hinweis", () => {
    assert.deepEqual(bewerte("bill", "bill"), { ergebnis: "richtig", hinweis: null });
  });

  test("Groß-/Kleinschreibung und Satzzeichen sind egal", () => {
    assert.equal(bewerte("How much is it?", "how much is it").ergebnis, "richtig");
  });

  test("„the“, „a“ und „to“ am Anfang dürfen fehlen oder zusätzlich da sein", () => {
    assert.deepEqual(bewerte("to book", "book"), { ergebnis: "richtig", hinweis: null });
    assert.deepEqual(bewerte("bill", "the bill"), { ergebnis: "richtig", hinweis: null });
    assert.equal(bewerte("waiter", "a waiter").ergebnis, "richtig");
  });

  test("fehlender Apostroph oder Bindestrich: richtig, aber mit Hinweis", () => {
    const { ergebnis, hinweis } = bewerte("chemist's", "chemists");
    assert.equal(ergebnis, "richtig");
    assert.match(hinweis, /Schreibweise/);
    assert.match(hinweis, /chemist's/); // zeigt die richtige Schreibweise
    assert.equal(bewerte("second-hand", "second hand").ergebnis, "richtig");
  });

  test("ein Buchstabe falsch (ab 5 Buchstaben): fast", () => {
    const { ergebnis, hinweis } = bewerte("receipt", "reciept");
    assert.equal(ergebnis, "falsch"); // zwei Buchstaben vertauscht = zwei Änderungen
    assert.equal(bewerte("receipt", "receit").ergebnis, "fast");
    assert.match(bewerte("receipt", "receit").hinweis, /Buchstabe/);
    assert.ok(hinweis);
  });

  test("kurze Wörter: ein Buchstabe falsch ist falsch", () => {
    assert.equal(bewerte("bill", "ball").ergebnis, "falsch");
  });

  test("deutscher Artikel fehlt: fast", () => {
    const { ergebnis, hinweis } = bewerte("die Rechnung", "Rechnung");
    assert.equal(ergebnis, "fast");
    assert.match(hinweis, /Artikel/);
  });

  test("falsches Wort: falsch, mit Lösung im Hinweis", () => {
    const { ergebnis, hinweis } = bewerte("waiter", "cook");
    assert.equal(ergebnis, "falsch");
    assert.match(hinweis, /waiter/);
  });

  test("leere Antwort ist falsch", () => {
    assert.equal(bewerte("table", "   ").ergebnis, "falsch");
  });

  test("mehrere erlaubte Antworten: eine davon reicht (britisch und amerikanisch)", () => {
    assert.equal(bewerte(["voll / satt", "voll", "satt"], "satt").ergebnis, "richtig");
    assert.equal(bewerte(["colour / color", "colour", "color"], "color").ergebnis, "richtig");
  });
});

describe("aktualisiereBox", () => {
  const jetzt = new Date("2026-12-10T10:00:00Z");

  test("richtig: eine Box weiter, Zähler hoch", () => {
    const wort = aktualisiereBox({ box: 2, richtig: 1, falsch: 0 }, "richtig", jetzt);
    assert.equal(wort.box, 3);
    assert.equal(wort.richtig, 2);
    assert.equal(wort.letztesErgebnis, "richtig");
    assert.equal(wort.geuebt, "2026-12-10T10:00:00.000Z");
  });

  test("falsch: eine Box zurück", () => {
    const wort = aktualisiereBox({ box: 3, falsch: 0 }, "falsch", jetzt);
    assert.equal(wort.box, 2);
    assert.equal(wort.falsch, 1);
  });

  test("Grenzen: nie unter Box 0, nie über Box 5", () => {
    assert.equal(aktualisiereBox({ box: 0 }, "falsch", jetzt).box, 0);
    assert.equal(aktualisiereBox({ box: 5 }, "richtig", jetzt).box, 5);
  });

  test("fast: Box bleibt gleich", () => {
    assert.equal(aktualisiereBox({ box: 2 }, "fast", jetzt).box, 2);
  });
});

describe("waehleTestwoerter", () => {
  const jetzt = new Date("2026-12-10T12:00:00Z");
  const woerter = [
    { id: "a", thema: "Schule", box: 0, geuebt: "2026-12-09T10:00:00Z" },
    { id: "b", thema: "Schule", box: 3, letztesErgebnis: "falsch", geuebt: "2026-12-10T09:00:00Z" }, // fällig erst am 14.
    { id: "c", thema: "Schule", box: 5, geuebt: "2026-12-01T10:00:00Z" }, // gelernt, fällig erst am 31.
    { id: "d", thema: "Restaurant", box: 0 },
    { id: "e", thema: "Schule", box: 0, geuebt: "2026-12-01T10:00:00Z" },
    { id: "f", thema: "Schule", box: 1 },
  ];
  const ids = (liste) => liste.map((wort) => wort.id);

  test("erst fällige Wörter (niedrige Box, lange nicht geübt), dann die bald fälligen", () => {
    assert.deepEqual(ids(waehleTestwoerter(woerter, "Schule", 10, { jetzt })), ["e", "a", "f", "b"]);
  });

  test("nurFaellig: nur Wörter, die heute dran sind", () => {
    assert.deepEqual(ids(waehleTestwoerter(woerter, "Schule", 10, { jetzt, nurFaellig: true })), ["e", "a", "f"]);
  });

  test("zuletzt falsch beantwortete fällige Wörter kommen zuerst", () => {
    const spaeter = new Date("2026-12-20T12:00:00Z");
    assert.equal(waehleTestwoerter(woerter, "Schule", 10, { jetzt: spaeter })[0].id, "b");
  });

  test("gelernte Wörter (Box 5) erst nach 30 Tagen, nur das gewählte Thema", () => {
    const auswahl = ids(waehleTestwoerter(woerter, "Schule", 10, { jetzt }));
    assert.ok(!auswahl.includes("c"));
    assert.ok(!auswahl.includes("d"));
    const vielSpaeter = new Date("2027-01-05T12:00:00Z");
    assert.ok(ids(waehleTestwoerter(woerter, "Schule", 10, { jetzt: vielSpaeter })).includes("c"));
  });

  test("thema null: alle Themen", () => {
    assert.ok(ids(waehleTestwoerter(woerter, null, 10, { jetzt })).includes("d"));
  });

  test("höchstens „anzahl“ Wörter, Original bleibt unverändert", () => {
    const vorher = ids(woerter);
    assert.equal(waehleTestwoerter(woerter, "Schule", 2, { jetzt }).length, 2);
    assert.deepEqual(ids(woerter), vorher);
  });

  test("nie geübte Wörter kommen vor geübten in derselben Box", () => {
    const liste = [
      { id: "alt", thema: "X", box: 1, geuebt: "2026-01-01T00:00:00Z" },
      { id: "neu", thema: "X", box: 1 },
    ];
    assert.deepEqual(ids(waehleTestwoerter(liste, "X", 2, { jetzt })), ["neu", "alt"]);
  });
});

describe("Fälligkeit", () => {
  test("Abstand hängt von der Box ab", () => {
    const wort = { box: 3, geuebt: "2026-12-10T08:00:00Z" };
    assert.equal(faelligAm(wort).toISOString(), "2026-12-14T08:00:00.000Z");
    assert.equal(istFaellig(wort, new Date("2026-12-13T08:00:00Z")), false);
    assert.equal(istFaellig(wort, new Date("2026-12-14T08:00:00Z")), true);
  });

  test("nie geübt: sofort fällig", () => {
    assert.equal(istFaellig({ box: 0 }), true);
  });

  test("tagVon liefert JJJJ-MM-TT", () => {
    assert.match(tagVon(new Date()), /^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("bewerteKarte", () => {
  test("„gewusst“ hebt höchstens bis Box 2", () => {
    const wort = { box: 0 };
    bewerteKarte(wort, "gewusst");
    bewerteKarte(wort, "gewusst");
    bewerteKarte(wort, "gewusst");
    assert.equal(wort.box, 2);
    assert.equal(wort.richtig, 3);
    assert.ok(wort.geuebt);
  });

  test("„gewusst“ senkt keine höhere Box", () => {
    const wort = { box: 4 };
    bewerteKarte(wort, "gewusst");
    assert.equal(wort.box, 4);
  });

  test("„nochmal“ geht eine Box zurück und merkt sich den Fehler", () => {
    const wort = { box: 3 };
    bewerteKarte(wort, "nochmal");
    assert.equal(wort.box, 2);
    assert.equal(wort.falsch, 1);
    assert.equal(wort.letztesErgebnis, "falsch");
  });

  test("unbekannte Bewertung wirft", () => {
    assert.throws(() => bewerteKarte({ box: 0 }, "vielleicht"));
  });
});

describe("Fragetypen", () => {
  const wort = { id: "7f3c9a1e", englisch: "table", deutsch: "der Tisch", box: 0 };

  test("Box 0–1: erkennen, ab Box 2: schreiben", () => {
    assert.equal(fragetyp({ box: 0 }), "erkennen");
    assert.equal(fragetyp({ box: 1 }), "erkennen");
    assert.equal(fragetyp({ box: 2 }), "schreiben");
  });

  test("baueFrage verrät die Lösung nicht", () => {
    const frage = baueFrage("erkennen", wort);
    assert.equal(frage.wort, "table");
    assert.ok(!JSON.stringify(frage).includes("Tisch"));
    assert.ok(!JSON.stringify(baueFrage("schreiben", wort)).includes("table"));
  });

  test("erwarteteAntwort: Klammern weg, Varianten mit / und , einzeln erlaubt", () => {
    assert.deepEqual(erwarteteAntwort("erkennen", { deutsch: "die Größe (Kleidung)" }), ["die Größe"]);
    assert.deepEqual(erwarteteAntwort("erkennen", { deutsch: "voll / satt" }), ["voll / satt", "voll", "satt"]);
    assert.deepEqual(erwarteteAntwort("schreiben", wort), ["table"]);
    // Englisch mit Komma bleibt ein Ausdruck: „Cheers“ allein reicht nicht
    assert.deepEqual(erwarteteAntwort("schreiben", { englisch: "Cheers, mate!" }), ["Cheers, mate!"]);
    assert.deepEqual(erwarteteAntwort("schreiben", { englisch: "flat / apartment" }), ["flat / apartment", "flat", "apartment"]);
  });
});
