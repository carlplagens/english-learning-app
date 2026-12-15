// Wortschatz nach Thema und Niveau.
// Aufbau: woerter[thema][niveau] = Liste von Wörtern
// Englisch ist britisch (bill, queue, loo); amerikanische Varianten stehen hinter „/“
// und zählen im Test ebenfalls als richtig. Verben stehen mit „to“ (to order).

const w = (englisch, deutsch, beispiel, beispiel_deutsch) => ({
  englisch,
  deutsch,
  beispiel,
  beispiel_deutsch,
});

export const NIVEAUS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const woerter = {
  Restaurant: {
    A1: [
      w("bill", "die Rechnung", "Can we have the bill, please?", "Können wir bitte die Rechnung haben?"),
      w("waiter", "der Kellner", "The waiter brings the menu.", "Der Kellner bringt die Speisekarte."),
      w("table", "der Tisch", "A table for two, please.", "Einen Tisch für zwei, bitte."),
    ],
    A2: [
      w("to book", "reservieren", "I'd like to book a table for tonight.", "Ich möchte für heute Abend einen Tisch reservieren."),
      w("starter", "die Vorspeise", "Let's share a starter.", "Lass uns eine Vorspeise teilen."),
      w("tip", "das Trinkgeld", "In Britain a tip of ten per cent is normal.", "In Großbritannien sind zehn Prozent Trinkgeld normal."),
    ],
    B1: [
      w("to recommend", "empfehlen", "What would you recommend?", "Was würden Sie empfehlen?"),
      w("allergy", "die Allergie", "I have a nut allergy.", "Ich habe eine Nussallergie."),
      w("medium rare", "halb durch (Fleisch)", "I'd like my steak medium rare, please.", "Ich hätte mein Steak gern halb durch, bitte."),
    ],
    B2: [
      w("to complain", "sich beschweren", "The soup was cold, but being British, we didn't complain.", "Die Suppe war kalt, aber als Briten haben wir uns nicht beschwert."),
      w("to treat someone", "jemanden einladen", "Put your wallet away, I'm treating you.", "Steck deinen Geldbeutel weg, ich lade dich ein."),
      w("to split the bill", "die Rechnung teilen", "Shall we split the bill?", "Sollen wir die Rechnung teilen?"),
    ],
    C1: [
      w("palate", "der Gaumen", "This wine is too dry for my palate.", "Dieser Wein ist zu trocken für meinen Gaumen."),
      w("mouth-watering", "köstlich, appetitanregend", "The smell from the kitchen was mouth-watering.", "Der Geruch aus der Küche war appetitanregend."),
      w("to leave room for", "Platz lassen für", "Don't eat all the bread, leave room for pudding!", "Iss nicht das ganze Brot, lass Platz für den Nachtisch!"),
    ],
    C2: [
      w("to wolf down", "hinunterschlingen", "He wolfed down his fish and chips in two minutes.", "Er hat seinen Fisch mit Pommes in zwei Minuten hinuntergeschlungen."),
      w("to be stuffed", "pappsatt sein", "No pudding for me, thanks, I'm stuffed.", "Für mich keinen Nachtisch, danke, ich bin pappsatt."),
      w("to go Dutch", "getrennt zahlen", "On our first date we went Dutch.", "Bei unserem ersten Date haben wir getrennt bezahlt."),
    ],
  },

  Schule: {
    A1: [
      w("teacher", "der Lehrer / die Lehrerin", "Our teacher speaks very slowly.", "Unser Lehrer spricht sehr langsam."),
      w("exercise book", "das Heft", "Write the words in your exercise book.", "Schreib die Wörter in dein Heft."),
      w("lesson", "die Unterrichtsstunde", "The English lesson starts at nine.", "Die Englischstunde beginnt um neun."),
    ],
    A2: [
      w("homework", "die Hausaufgaben", "The dog ate my homework. Honestly!", "Der Hund hat meine Hausaufgaben gefressen. Ehrlich!"),
      w("exam", "die Prüfung", "I have a maths exam tomorrow.", "Ich habe morgen eine Matheprüfung."),
      w("break", "die Pause", "We play football during the break.", "In der Pause spielen wir Fußball."),
    ],
    B1: [
      w("mark", "die Note", "She got the best mark in the class.", "Sie hat die beste Note der Klasse bekommen."),
      w("to revise", "lernen, wiederholen (für eine Prüfung)", "I need to revise for my exams this weekend.", "Ich muss dieses Wochenende für meine Prüfungen lernen."),
      w("to fail", "durchfallen", "Don't worry, nobody fails this test.", "Keine Sorge, bei diesem Test fällt niemand durch."),
    ],
    B2: [
      w("to cheat", "schummeln", "He was caught cheating in the exam.", "Er wurde beim Schummeln in der Prüfung erwischt."),
      w("head teacher", "der Schulleiter / die Schulleiterin", "Go to the head teacher's office, please.", "Geh bitte ins Büro der Schulleiterin."),
      w("detention", "das Nachsitzen", "Talking in class got me a detention.", "Weil ich im Unterricht geredet habe, musste ich nachsitzen."),
    ],
    C1: [
      w("curriculum", "der Lehrplan", "Coding is now part of the curriculum.", "Programmieren steht jetzt auf dem Lehrplan."),
      w("tuition fees", "die Studiengebühren", "Tuition fees in England are very high.", "Die Studiengebühren in England sind sehr hoch."),
      w("to play truant", "die Schule schwänzen", "He played truant to go to a concert.", "Er hat die Schule geschwänzt, um zu einem Konzert zu gehen."),
    ],
    C2: [
      w("to cram", "pauken, büffeln", "She crammed all night and fell asleep in the exam.", "Sie hat die ganze Nacht gebüffelt und ist in der Prüfung eingeschlafen."),
      w("swot", "der Streber (ugs.)", "Don't be such a swot, come to the pub!", "Sei nicht so ein Streber, komm mit in den Pub!"),
      w("to learn by rote", "stur auswendig lernen", "We learned the poems by rote.", "Wir haben die Gedichte stur auswendig gelernt."),
    ],
  },

  Arbeit: {
    A1: [
      w("office", "das Büro", "I work in an office in London.", "Ich arbeite in einem Büro in London."),
      w("boss", "der Chef / die Chefin", "My boss drinks ten cups of tea a day.", "Meine Chefin trinkt zehn Tassen Tee am Tag."),
      w("job", "die Arbeit, der Job", "I love my new job.", "Ich liebe meinen neuen Job."),
    ],
    A2: [
      w("meeting", "die Besprechung", "The meeting starts at ten.", "Die Besprechung beginnt um zehn."),
      w("colleague", "der Kollege / die Kollegin", "My colleagues are very friendly.", "Meine Kollegen sind sehr freundlich."),
      w("to earn", "verdienen", "How much do nurses earn?", "Wie viel verdienen Krankenpfleger?"),
    ],
    B1: [
      w("job interview", "das Vorstellungsgespräch", "I've got a job interview on Monday.", "Ich habe am Montag ein Vorstellungsgespräch."),
      w("salary", "das Gehalt", "The salary is good, but the hours are long.", "Das Gehalt ist gut, aber die Arbeitszeiten sind lang."),
      w("to apply for", "sich bewerben um", "I'm applying for a job in Manchester.", "Ich bewerbe mich um eine Stelle in Manchester."),
    ],
    B2: [
      w("deadline", "die Frist, der Abgabetermin", "We have to meet the deadline by Friday.", "Wir müssen die Frist bis Freitag einhalten."),
      w("promotion", "die Beförderung", "She got a promotion after only one year.", "Sie wurde schon nach einem Jahr befördert."),
      w("to be sacked", "gefeuert werden", "He was sacked for sleeping at his desk.", "Er wurde gefeuert, weil er am Schreibtisch geschlafen hat."),
    ],
    C1: [
      w("work-life balance", "die Work-Life-Balance", "A four-day week would improve my work-life balance.", "Eine Vier-Tage-Woche würde meine Work-Life-Balance verbessern."),
      w("to delegate", "delegieren", "A good manager knows how to delegate.", "Eine gute Chefin weiß, wie man delegiert."),
      w("redundancy", "die betriebsbedingte Kündigung", "Fifty workers face redundancy.", "Fünfzig Beschäftigten droht die Kündigung."),
    ],
    C2: [
      w("to cut corners", "pfuschen, Abkürzungen nehmen", "If we cut corners now, we'll pay for it later.", "Wenn wir jetzt pfuschen, zahlen wir später dafür."),
      w("to pull a sickie", "blaumachen (ugs.)", "He pulled a sickie to watch the cricket.", "Er hat blaugemacht, um Cricket zu schauen."),
      w("to get the sack", "rausgeschmissen werden (ugs.)", "If you keep coming in late, you'll get the sack.", "Wenn du weiter zu spät kommst, fliegst du raus."),
    ],
  },

  Freizeit: {
    A1: [
      w("cinema", "das Kino", "Let's go to the cinema tonight.", "Lass uns heute Abend ins Kino gehen."),
      w("to read", "lesen", "I read a book every week.", "Ich lese jede Woche ein Buch."),
      w("park", "der Park", "We have a picnic in the park.", "Wir machen ein Picknick im Park."),
    ],
    A2: [
      w("hobby", "das Hobby", "My hobby is collecting teapots.", "Mein Hobby ist Teekannen sammeln."),
      w("to go for a walk", "spazieren gehen", "We go for a walk every Sunday, even in the rain.", "Wir gehen jeden Sonntag spazieren, sogar im Regen."),
      w("weekend", "das Wochenende", "What are you doing at the weekend?", "Was machst du am Wochenende?"),
    ],
    B1: [
      w("to hang out", "abhängen, Zeit verbringen", "We usually hang out at the café.", "Wir hängen meistens im Café ab."),
      w("pub quiz", "das Kneipenquiz", "Our team came last in the pub quiz again.", "Unser Team ist beim Kneipenquiz schon wieder Letzter geworden."),
      w("to take up", "anfangen (ein Hobby)", "I've taken up yoga.", "Ich habe mit Yoga angefangen."),
    ],
    B2: [
      w("to unwind", "abschalten, sich entspannen", "After work I unwind with a cup of tea.", "Nach der Arbeit schalte ich mit einer Tasse Tee ab."),
      w("pastime", "der Zeitvertreib", "Gardening is a very British pastime.", "Gärtnern ist ein sehr britischer Zeitvertreib."),
      w("to binge-watch", "am Stück schauen (Serien)", "We binge-watched the whole series in one weekend.", "Wir haben die ganze Serie an einem Wochenende durchgeschaut."),
    ],
    C1: [
      w("couch potato", "der Stubenhocker, die Couch-Potato", "Since he got Netflix he's become a real couch potato.", "Seit er Netflix hat, ist er ein richtiger Stubenhocker geworden."),
      w("to recharge one's batteries", "die Batterien aufladen", "I need a week by the sea to recharge my batteries.", "Ich brauche eine Woche am Meer, um meine Batterien aufzuladen."),
      w("leisurely", "gemächlich", "We took a leisurely stroll along the river.", "Wir machten einen gemächlichen Spaziergang am Fluss."),
    ],
    C2: [
      w("to paint the town red", "einen draufmachen", "It's Friday, let's paint the town red!", "Es ist Freitag, lass uns einen draufmachen!"),
      w("to while away", "sich die Zeit vertreiben", "We whiled away the afternoon playing cards.", "Wir haben uns den Nachmittag mit Kartenspielen vertrieben."),
      w("to be at a loose end", "nichts mit sich anzufangen wissen", "Call me if you're at a loose end on Sunday.", "Ruf mich an, wenn du am Sonntag nichts vorhast."),
    ],
  },

  "Auf dem Klo": {
    A1: [
      w("toilet", "die Toilette", "Excuse me, where is the toilet?", "Entschuldigung, wo ist die Toilette?"),
      w("toilet paper", "das Toilettenpapier", "There's no toilet paper. Help!", "Es gibt kein Toilettenpapier. Hilfe!"),
      w("to wash", "waschen", "Wash your hands, please.", "Wasch dir bitte die Hände."),
    ],
    A2: [
      w("loo", "das Klo (ugs.)", "I need the loo. Where's the nearest one?", "Ich muss aufs Klo. Wo ist das nächste?"),
      w("soap", "die Seife", "There's no soap in the gents.", "In der Herrentoilette gibt es keine Seife."),
      w("to flush", "spülen", "Don't forget to flush!", "Vergiss nicht zu spülen!"),
    ],
    B1: [
      w("engaged", "besetzt", "The loo is engaged. Again.", "Das Klo ist besetzt. Schon wieder."),
      w("to queue", "Schlange stehen", "Even for the toilet, the British queue politely.", "Sogar fürs Klo stehen die Briten höflich Schlange."),
      w("ladies and gents", "Damen- und Herrentoilette", "The ladies is upstairs, the gents is downstairs.", "Die Damentoilette ist oben, die Herrentoilette unten."),
    ],
    B2: [
      w("blocked", "verstopft", "The toilet is blocked, call a plumber!", "Die Toilette ist verstopft, ruf einen Klempner!"),
      w("to spend a penny", "mal kurz verschwinden (veraltet, scherzhaft)", "Excuse me, I need to spend a penny.", "Entschuldigung, ich muss mal kurz verschwinden."),
      w("out of order", "außer Betrieb", "The hand dryer is out of order, as usual.", "Der Händetrockner ist außer Betrieb, wie immer."),
    ],
    C1: [
      w("to answer the call of nature", "dem Ruf der Natur folgen (scherzhaft)", "He disappeared into the bushes to answer the call of nature.", "Er verschwand im Gebüsch, um dem Ruf der Natur zu folgen."),
      w("loo roll", "die Klopapierrolle", "During the lockdown everyone panic-bought loo roll.", "Im Lockdown haben alle panisch Klopapier gekauft."),
      w("plunger", "der Pömpel, die Saugglocke", "Quick, where's the plunger?", "Schnell, wo ist der Pömpel?"),
    ],
    C2: [
      w("to be caught short", "dringend aufs Klo müssen (ohne eins in der Nähe)", "I got caught short on the motorway.", "Auf der Autobahn musste ich plötzlich ganz dringend."),
      w("throne", "der Thron (scherzhaft: das Klo)", "Dad has been on the throne for half an hour.", "Papa sitzt schon seit einer halben Stunde auf dem Thron."),
      w("to powder one's nose", "sich frisch machen (verhüllend)", "Excuse me, I'm just going to powder my nose.", "Entschuldigt mich, ich mache mich kurz frisch."),
    ],
  },

  Einkaufen: {
    A1: [
      w("shop", "der Laden", "The shop opens at nine.", "Der Laden öffnet um neun."),
      w("cheap", "billig", "This umbrella is cheap. It's British weather, you need three.", "Dieser Regenschirm ist billig. Bei britischem Wetter braucht man drei."),
      w("How much is it?", "Wie viel kostet das?", "Excuse me, how much is it?", "Entschuldigung, wie viel kostet das?"),
    ],
    A2: [
      w("receipt", "der Kassenbon, die Quittung", "Do you want the receipt in the bag?", "Möchten Sie den Kassenbon in der Tüte?"),
      w("changing room", "die Umkleidekabine", "The changing rooms are on the left.", "Die Umkleidekabinen sind links."),
      w("to try on", "anprobieren", "Can I try on these trousers?", "Kann ich diese Hose anprobieren?"),
    ],
    B1: [
      w("sale", "der Schlussverkauf", "Everything is half price in the sale.", "Im Schlussverkauf ist alles zum halben Preis."),
      w("refund", "die Rückerstattung", "Can I get a refund for these shoes?", "Kann ich das Geld für diese Schuhe zurückbekommen?"),
      w("to fit", "passen (Größe)", "The jumper doesn't fit, it's too small.", "Der Pulli passt nicht, er ist zu klein."),
    ],
    B2: [
      w("bargain", "das Schnäppchen", "Only five pounds? What a bargain!", "Nur fünf Pfund? Was für ein Schnäppchen!"),
      w("to haggle", "feilschen", "In British shops, nobody haggles.", "In britischen Läden feilscht niemand."),
      w("rip-off", "der Wucher, die Abzocke", "Ten pounds for a sandwich? That's a rip-off!", "Zehn Pfund für ein Sandwich? Das ist Abzocke!"),
    ],
    C1: [
      w("impulse buy", "der Spontankauf", "The inflatable flamingo was an impulse buy.", "Der aufblasbare Flamingo war ein Spontankauf."),
      w("to splash out", "sich etwas gönnen, viel Geld ausgeben", "We splashed out on a new sofa.", "Wir haben uns ein neues Sofa gegönnt."),
      w("retail therapy", "Frustshoppen", "Bad day? Time for some retail therapy.", "Schlechter Tag? Zeit fürs Frustshoppen."),
    ],
    C2: [
      w("to cost an arm and a leg", "ein Vermögen kosten", "That handbag cost an arm and a leg.", "Diese Handtasche hat ein Vermögen gekostet."),
      w("to shop around", "Preise vergleichen", "It's worth shopping around before you buy a laptop.", "Es lohnt sich, vor dem Laptopkauf Preise zu vergleichen."),
      w("daylight robbery", "Halsabschneiderei", "Eight pounds for a pint? That's daylight robbery!", "Acht Pfund für ein Pint? Das ist ja Halsabschneiderei!"),
    ],
  },
};

export const THEMEN = Object.keys(woerter);
