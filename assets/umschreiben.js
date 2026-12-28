/* Umschreib-Trainer (Sokrates). Markup:
   <div class="umschreiben">
     <p class="vorher">Lockerer Ausgangssatz</p>
     <div class="muster" hidden>Musterlösung und Hinweise …</div>
   </div>
   Der Baustein ergänzt Textfeld und Knopf. „Prüfen“ sucht im eigenen Text nach
   Signalwörtern (Slang, Verstärker, Weichmacher, Zögern, Zeichen) und zeigt danach
   die Musterlösung. Zusätzliche Wörter: data-marker="wort1|wort2" am Container.
   Zusätzliche Wertungen (Gruppe Verstärker): data-verstaerker="wort1|wort2".
   Wörter, um die es in der Übung geht (Gruppe Wortwahl): data-regel="wort1|wort2".
   Eigener Text im leeren Feld: data-platzhalter="…".
   Mit data-beleg meldet der Baustein auch, wenn der Text keine Zahl enthält.
   Die Treffer sind Hinweise zum Prüfen, kein Urteil. Nichts wird gespeichert. */
(function () {
  var GRUPPEN = {
    "Slang": ["krass", "mega", "cool", "geil", "easy", "chillig", "chillen", "Bock", "Hammer", "nice", "Kram", "Zeug", "Leute", "Jungs", "hey", "yo", "sorry", "lol", "Sache ist die"],
    "Verstärker": ["super", "total", "voll", "extrem", "absolut", "wahnsinnig", "unglaublich", "mega", "brutal", "riesig", "hammermässig"],
    "Weichmacher": ["irgendwie", "halt", "eigentlich", "quasi", "sozusagen", "ein bisschen", "bisschen", "vielleicht", "eventuell", "ich glaube", "ich denke", "ich würde sagen", "mal", "wohl", "eher", "gewissermassen", "so ein"],
    "Zögern": ["äh", "ähm", "öhm", "hm", "hmm", "naja", "also ja"]
  };

  function escape(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function muster(woerter) {
    return new RegExp("(?<![\\p{L}])(" + woerter.map(escape).join("|") + ")(?![\\p{L}])", "giu");
  }

  var ZAHL = /\d|(?<!\p{L})(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|hundert|tausend|halbiert|verdoppelt|hälfte|doppelt|drittel|viertel)(?!\p{L})/iu;

  function scanne(text, extra, wertungen, regel) {
    var funde = [];
    Object.keys(GRUPPEN).forEach(function (gruppe) {
      var liste = GRUPPEN[gruppe].concat(gruppe === "Slang" ? extra : gruppe === "Verstärker" ? wertungen : []);
      var treffer = text.match(muster(liste));
      if (treffer) funde.push([gruppe, Array.from(new Set(treffer.map(function (t) { return t.toLowerCase(); })))]);
    });
    var wortwahl = regel.length && text.match(muster(regel));
    if (wortwahl) funde.unshift(["Wortwahl", Array.from(new Set(wortwahl.map(function (t) { return t.toLowerCase(); })))]);
    var zeichen = text.match(/:-?\)|;-?\)|:-?D|!{2,}|\p{Extended_Pictographic}/gu);
    if (zeichen) funde.push(["Zeichen", Array.from(new Set(zeichen))]);
    return funde;
  }

  document.querySelectorAll(".umschreiben").forEach(function (box) {
    var extra = (box.dataset.marker || "").split("|").filter(Boolean);
    var wertungen = (box.dataset.verstaerker || "").split("|").filter(Boolean);
    var regel = (box.dataset.regel || "").split("|").filter(Boolean);
    var loesung = box.querySelector(".muster");
    var feld = document.createElement("textarea");
    feld.placeholder = box.dataset.platzhalter || "Deine Fassung für die Geschäftsleitung …";
    feld.setAttribute("aria-label", "Deine Fassung");
    var knopf = document.createElement("button");
    knopf.type = "button";
    knopf.textContent = "Prüfen";
    var scan = document.createElement("p");
    scan.className = "scan";
    scan.setAttribute("aria-live", "polite");
    box.insertBefore(feld, loesung);
    box.insertBefore(knopf, loesung);
    box.insertBefore(scan, loesung);

    knopf.addEventListener("click", function () {
      var text = feld.value.trim();
      if (!text) { scan.className = "scan"; scan.textContent = "Schreib zuerst deine Fassung, dann prüfen."; return; }
      var funde = scanne(text, extra, wertungen, regel);
      var ohneZahl = "beleg" in box.dataset && !ZAHL.test(text);
      scan.innerHTML = "";
      if (!funde.length) {
        scan.className = "scan sauber";
        scan.textContent = "Keine Signalwörter gefunden. Vergleich jetzt mit der Musterlösung.";
      } else {
        scan.className = "scan";
        scan.appendChild(document.createTextNode("Prüfen: "));
        funde.forEach(function (f, i) {
          if (i) scan.appendChild(document.createTextNode(" · "));
          scan.appendChild(document.createTextNode(f[0] + " "));
          var m = document.createElement("mark");
          m.textContent = f[1].join(", ");
          scan.appendChild(m);
        });
      }
      if (ohneZahl) {
        scan.className = "scan";
        scan.appendChild(document.createTextNode(" Keine Zahl gefunden: Woran sieht man es?"));
      }
      if (loesung) loesung.hidden = false;
    });
  });
})();
