// Tests für die Grammatik der Wortlisten: Verbformen, Plural und Steigerung.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { konjugiere, mitEd, dritterPerson, kurzform } from "../src/app/konjugation.js";
import { plural } from "../src/app/plural.js";
import { steigere, adverb } from "../src/app/steigerung.js";
import { listen } from "../src/app/wortlisten-daten.js";
import { beispielsaetze } from "../src/app/beispielsaetze.js";

const form = (verb, grammatik, zeit, person) => konjugiere(verb, grammatik).zeiten[zeit].formen[person];

describe("Verbformen", () => {
  test("he/she/it bekommt -s, -es oder -ies", () => {
    assert.equal(dritterPerson("work"), "works");
    assert.equal(dritterPerson("watch"), "watches");
    assert.equal(dritterPerson("go"), "goes");
    assert.equal(dritterPerson("study"), "studies");
    assert.equal(dritterPerson("play"), "plays");
  });

  test("Simple Past: -ed, -d, -ied und verdoppelter Konsonant", () => {
    assert.equal(mitEd("work"), "worked");
    assert.equal(mitEd("like"), "liked");
    assert.equal(mitEd("study"), "studied");
    assert.equal(mitEd("stay"), "stayed");
    assert.equal(mitEd("stop"), "stopped");
    assert.equal(mitEd("visit"), "visited");
    assert.equal(mitEd("travel"), "travelled"); // britisch
    assert.equal(mitEd("prefer"), "preferred");
  });

  test("unregelmäßige Verben aus der Grammatik-Angabe", () => {
    assert.equal(form("to eat", "ate, eaten", 1, 0), "ate");
    assert.equal(form("to eat", "ate, eaten", 2, 2), "has eaten");
    assert.equal(form("to learn", "learnt/learned, learnt/learned", 1, 0), "learnt / learned");
  });

  test("be, have, do, go haben eigene Formen", () => {
    assert.deepEqual(konjugiere("to be").zeiten[0].formen, ["am", "are", "is", "are", "are", "are"]);
    assert.equal(form("to be", "", 1, 2), "was");
    assert.equal(form("to have", "", 0, 2), "has");
    assert.equal(form("to go", "", 2, 0), "have gone");
  });

  test("Phrasal Verbs: nur das Verb wird gebeugt", () => {
    assert.equal(form("to give up", "gave, given", 1, 3), "gave up");
    assert.equal(form("to try on", "", 0, 2), "tries on");
    assert.equal(form("to look after", "", 3, 5), "will look after");
  });

  test("Kurzformen", () => {
    assert.equal(kurzform("he", "has gone"), "he's gone");
    assert.equal(kurzform("I", "will go"), "I'll go");
    assert.equal(kurzform("they", "went"), "they went");
  });
});

describe("Plural", () => {
  const pl = (nomen, grammatik) => plural(nomen, grammatik).zeilen.find(([name]) => name === "Plural")?.[1];

  test("Regeln", () => {
    assert.equal(pl("bill"), "bills");
    assert.equal(pl("bus"), "buses");
    assert.equal(pl("baby"), "babies");
    assert.equal(pl("day"), "days");
    assert.equal(pl("knife"), "knives");
    assert.equal(pl("potato"), "potatoes");
    assert.equal(pl("photo"), "photos");
  });

  test("unregelmäßig und zusammengesetzt", () => {
    assert.equal(pl("child"), "children");
    assert.equal(pl("woman"), "women");
    assert.equal(pl("bus stop"), "bus stops");
    assert.equal(pl("cup of tea"), "cups of tea");
    assert.equal(pl("mother-in-law"), "mothers-in-law");
  });

  test("Angaben aus der Liste", () => {
    assert.equal(pl("penny", "Pl. pence"), "pence");
    assert.equal(pl("chips", "Sg. chip"), "chips");
    assert.equal(pl("advice", "unzählbar"), undefined);
    assert.match(plural("advice", "unzählbar").notiz, /Unzählbar/);
  });
});

describe("Steigerung", () => {
  const zeile = (adjektiv, name) => steigere(adjektiv).zeilen.find(([n]) => n === name)?.[1];

  test("kurz: -er / -est, lang: more / most", () => {
    assert.equal(zeile("big", "mehr"), "bigger than");
    assert.equal(zeile("nice", "am meisten"), "the nicest");
    assert.equal(zeile("happy", "mehr"), "happier than");
    assert.equal(zeile("expensive", "mehr"), "more expensive than");
    assert.equal(zeile("tired", "mehr"), "more tired than");
  });

  test("unregelmäßig und nicht steigerbar", () => {
    assert.equal(zeile("good", "am meisten"), "the best");
    assert.equal(zeile("bad", "mehr"), "worse than");
    assert.match(steigere("dead").notiz, /Tot ist tot/);
  });

  test("Adverb", () => {
    assert.equal(adverb("quick"), "quickly");
    assert.equal(adverb("happy"), "happily");
    assert.equal(adverb("terrible"), "terribly");
    assert.equal(adverb("basic"), "basically");
    assert.equal(zeile("good", "Adverb"), "well");
  });
});

describe("Wortlisten", () => {
  test("alle Einträge lassen sich beugen, keine Doppelten pro Liste", () => {
    for (const { titel, woerter } of listen) {
      const gesehen = new Set();
      for (const [englisch, deutsch, grammatik = ""] of woerter) {
        assert.ok(englisch && deutsch, `${titel}: Eintrag ohne Text`);
        assert.ok(!gesehen.has(englisch), `${titel}: „${englisch}“ doppelt`);
        gesehen.add(englisch);
        if (titel === "Verben") konjugiere(englisch, grammatik);
        if (titel === "Nomen") plural(englisch, grammatik);
        if (titel === "Adjektive") steigere(englisch);
      }
    }
  });

  test("Grundwörter (ohne Thema) haben einen Beispielsatz", () => {
    for (const { titel, woerter } of listen) {
      for (const [englisch, , , thema] of woerter) {
        if (thema) continue;
        const satz = beispielsaetze[titel]?.[englisch];
        assert.ok(satz?.[0] && satz?.[1], `${titel}: „${englisch}“ ohne Beispielsatz`);
      }
    }
  });

  test("ungefähr so viele Wörter wie die Spanisch-App (über 2000)", () => {
    assert.ok(listen.reduce((summe, liste) => summe + liste.woerter.length, 0) > 2000);
  });
});
