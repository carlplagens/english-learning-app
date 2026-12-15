// Prüft die Wortlisten der Lernkarten: jedes Thema hat Wörter für jedes Niveau,
// jedes Wort hat alle Felder, und innerhalb eines Themas gibt es keine Doppelten.
import { test } from "node:test";
import assert from "node:assert/strict";
import { THEMEN, NIVEAUS, alleWoerter } from "../src/app/lernen/konto.js";

test("jedes Thema hat Wörter für jedes Niveau", () => {
  for (const thema of THEMEN) {
    for (const niveau of NIVEAUS) {
      assert.ok(alleWoerter(niveau, thema).length >= 3, `${thema} ${niveau}: zu wenige Wörter`);
    }
  }
});

test("jedes Wort hat Englisch, Deutsch, Beispielsatz und Übersetzung", () => {
  for (const thema of THEMEN) {
    for (const niveau of NIVEAUS) {
      for (const wort of alleWoerter(niveau, thema)) {
        for (const feld of ["englisch", "deutsch", "beispiel", "beispiel_deutsch"]) {
          assert.ok(typeof wort[feld] === "string" && wort[feld].trim(), `${thema} ${niveau} „${wort.englisch}“: ${feld} fehlt`);
        }
      }
    }
  }
});

test("keine doppelten Wörter innerhalb eines Themas", () => {
  for (const thema of THEMEN) {
    const gesehen = new Set();
    for (const niveau of NIVEAUS) {
      for (const { englisch } of alleWoerter(niveau, thema)) {
        assert.ok(!gesehen.has(englisch), `${thema}: „${englisch}“ doppelt`);
        gesehen.add(englisch);
      }
    }
  }
});
