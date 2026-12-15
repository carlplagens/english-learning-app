// Sprachausgabe für alle Seiten: liest englischen Text mit einer englischen Stimme vor.
// Benutzt von app.js (Karteikarten) und woerter.js (Wortlisten).

// Das Sprechtempo stellt man auf der Karten-Seite ein; der Browser merkt es sich hier
export const tempoSpeicher = "cheerio-sprechtempo";
export function gemerktesTempo() {
  return Number(localStorage.getItem(tempoSpeicher) ?? "0.85"); // Standard: etwas langsamer als normal
}

// Am liebsten britisch (en-GB), sonst irgendein Englisch
function englischeStimme() {
  const stimmen = speechSynthesis.getVoices().map((s) => ({ s, lang: s.lang.replace("_", "-") }));
  return (stimmen.find(({ lang }) => lang === "en-GB") ?? stimmen.find(({ lang }) => lang.startsWith("en")))?.s ?? null;
}
// Chrome lädt die Stimmen erst nach und nach: einmal anstoßen
if ("speechSynthesis" in window) speechSynthesis.getVoices();

let aktuellerSatz = null; // Verweis behalten, sonst räumt Chrome den Satz manchmal zu früh weg

// knopf (optional): der 🔊-Knopf, er leuchtet, solange gesprochen wird
// beiFehler: Funktion, die eine Fehlermeldung anzeigt
export function vorlesen(text, { knopf, tempo = gemerktesTempo(), beiFehler = console.warn, ohneStimme = false } = {}) {
  if (!("speechSynthesis" in window)) {
    beiFehler("Dein Browser ist leider stumm wie ein Fisch. 🐟");
    return;
  }
  speechSynthesis.cancel(); // was gerade läuft, abbrechen
  speechSynthesis.resume(); // Chrome bleibt sonst manchmal in „Pause“ hängen

  const satz = new SpeechSynthesisUtterance(text);
  satz.lang = "en-GB";
  satz.rate = tempo; // 1 = normal
  const stimme = ohneStimme ? null : englischeStimme();
  if (stimme) satz.voice = stimme;
  aktuellerSatz = satz;

  let gestartet = false;
  satz.onstart = () => {
    gestartet = true;
    knopf?.classList.add("spricht");
  };
  satz.onend = () => knopf?.classList.remove("spricht");
  satz.onerror = (event) => {
    knopf?.classList.remove("spricht");
    if (event.error === "canceled" || event.error === "interrupted") return; // neuer Klick, kein Fehler
    // Online-Stimme (z. B. „Google UK English“) kaputt? Einmal mit der Standardstimme versuchen
    if (stimme && !stimme.localService) return vorlesen(text, { knopf, tempo, beiFehler, ohneStimme: true });
    beiFehler(`Die Sprachausgabe hat nicht geklappt (${event.error}). Bist du online? Manche Stimmen von Chrome brauchen Internet.`);
  };
  // Startet nach 4 Sekunden nichts, Bescheid geben statt still zu bleiben
  setTimeout(() => {
    if (!gestartet && aktuellerSatz === satz) {
      beiFehler("Die Sprachausgabe startet nicht. Lade die Seite neu und versuch es noch einmal.");
    }
  }, 4000);

  speechSynthesis.speak(satz);
}
