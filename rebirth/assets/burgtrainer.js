/* Burgtrainer für Rebirth Schottland (Sokrates).
   Markup: <div class="burgtrainer"></div>, dazu ../assets/rebirth.css.
   Ein Burgfeld mit bis zu 6 Nachbarfeldern. Die bisherigen Plättchen werden in
   zufälliger Reihenfolge nach der Regel gelegt, dann legt eine Farbe ein neues.
   Frage: Wem gehört die Burg danach? Regeln: Anleitung Schottland, S. 4.
   Lesart: Bei Gleichstand vergleicht die legende Farbe ihre Anlagen mit den
   Farben, mit denen sie gleichauf liegt. Nichts wird gespeichert. */
(function () {
  var SPIELER = [
    { name: "Blau", cls: "hex-blau", farbe: "#3a86c0", text: "#fff" },
    { name: "Pink", cls: "hex-pink", farbe: "#c9507a", text: "#fff" },
    { name: "Beige", cls: "hex-beige", farbe: "#d8c4a0", text: "#3b3326" }
  ];
  var HEX = "0,-28 24.2,-14 24.2,14 0,28 -24.2,14 -24.2,-14";
  var MITTE = [90, 75];
  var NACHBARN = [[48.5, 0], [24.25, 42], [-24.25, 42], [-48.5, 0], [-24.25, -42], [24.25, -42]];

  function zufall(n) { return Math.floor(Math.random() * n); }
  function mischen(a) { for (var i = a.length - 1; i > 0; i--) { var j = zufall(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function zaehlen(liegend) {
    var z = {};
    liegend.forEach(function (p) {
      z[p.wer] = z[p.wer] || { alle: 0, anlagen: 0 };
      z[p.wer].alle++;
      if (p.art === "A") z[p.wer].anlagen++;
    });
    return z;
  }

  // Ein Plättchen wird gelegt: neuer Besitzer der Burg nach S. 4.
  function legen(besitzer, liegend, neu) {
    var nachher = liegend.concat([neu]);
    if (besitzer === null) return { besitzer: neu.wer, grund: "erstes" };
    if (besitzer === neu.wer) return { besitzer: besitzer, grund: "eigene" };
    var z = zaehlen(nachher), ich = z[neu.wer];
    var andere = Object.keys(z).map(Number).filter(function (p) { return p !== neu.wer; });
    var maxAndere = Math.max.apply(null, andere.map(function (p) { return z[p].alle; }));
    if (ich.alle > maxAndere) return { besitzer: neu.wer, grund: "mehrheit" };
    if (ich.alle < maxAndere) return { besitzer: besitzer, grund: "weniger" };
    var gleich = andere.filter(function (p) { return z[p].alle === ich.alle; });
    var maxAnlagen = Math.max.apply(null, gleich.map(function (p) { return z[p].anlagen; }));
    if (ich.anlagen > maxAnlagen) return { besitzer: neu.wer, grund: "anlagen" };
    return { besitzer: besitzer, grund: "verliert" };
  }

  function neueAufgabe(n) {
    var vorher = 1 + zufall(4);
    var felder = mischen([0, 1, 2, 3, 4, 5]).slice(0, vorher + 1);
    var liegend = [], besitzer = null;
    for (var i = 0; i < vorher; i++) {
      var p = { feld: felder[i], wer: zufall(n), art: Math.random() < 0.6 ? "A" : "S" };
      besitzer = legen(besitzer, liegend, p).besitzer;
      liegend.push(p);
    }
    // Die neue Farbe ist meist eine andere als die Besitzerin, sonst wäre die Frage trivial.
    var wer = zufall(n);
    if (wer === besitzer && Math.random() < 0.8) wer = (wer + 1 + zufall(n - 1)) % n;
    var neu = { feld: felder[vorher], wer: wer, art: Math.random() < 0.6 ? "A" : "S" };
    return { n: n, liegend: liegend, besitzer: besitzer, neu: neu, ergebnis: legen(besitzer, liegend, neu) };
  }

  function erklaerung(a) {
    var name = function (p) { return SPIELER[p].name; };
    var z = zaehlen(a.liegend.concat([a.neu])), e = a.ergebnis, w = name(a.neu.wer);
    var stand = "An der Burg: " + Object.keys(z).map(Number).sort().map(function (p) {
      return name(p) + " " + z[p].alle + " (davon " + z[p].anlagen + (z[p].anlagen === 1 ? " Anlage)" : " Anlagen)");
    }).join(", ") + ". ";
    if (e.grund === "eigene") return stand + "Die Burg gehört schon " + w + ", sie bleibt bei " + w + ".";
    if (e.grund === "mehrheit") return stand + w + " hat jetzt die meisten Plättchen an der Burg und übernimmt sie.";
    if (e.grund === "weniger") return stand + w + " hat nicht die meisten Plättchen an der Burg. Die Burg bleibt bei " + name(a.besitzer) + ".";
    if (e.grund === "anlagen") return stand + "Gleichstand bei den Plättchen. " + w + " hat mehr Anlagen und gewinnt ihn: " + w + " übernimmt die Burg.";
    return stand + "Gleichstand bei den Plättchen, und " + w + " hat nicht mehr Anlagen. " + w + " verliert den Gleichstand, die Burg bleibt bei " + name(a.besitzer) + ".";
  }

  function svg(a) {
    var s = '<svg viewBox="0 0 180 150" role="img" aria-label="' + beschreibung(a) + '">';
    s += '<polygon points="' + HEX + '" transform="translate(' + MITTE[0] + ' ' + MITTE[1] + ')" class="hex-burg"/>';
    s += '<text x="' + MITTE[0] + '" y="' + (MITTE[1] - 7) + '" class="hex-text" font-size="11" fill="currentColor">Burg</text>';
    s += '<circle cx="' + MITTE[0] + '" cy="' + (MITTE[1] + 9) + '" r="7" fill="' + SPIELER[a.besitzer].farbe + '"/>';
    a.liegend.concat([a.neu]).forEach(function (p) {
      var o = NACHBARN[p.feld], x = MITTE[0] + o[0], y = MITTE[1] + o[1], sp = SPIELER[p.wer];
      s += '<polygon points="' + HEX + '" transform="translate(' + x + ' ' + y + ')" class="' + sp.cls + (p === a.neu ? " hex-neu" : "") + '"/>';
      s += '<text x="' + x + '" y="' + y + '" class="hex-text" fill="' + sp.text + '">' + p.art + '</text>';
    });
    return s + "</svg>";
  }

  function beschreibung(a) {
    return "Burg von " + SPIELER[a.besitzer].name + ". Daneben: " + a.liegend.map(function (p) {
      return SPIELER[p.wer].name + " " + (p.art === "A" ? "Anlage" : "Siedlung");
    }).join(", ") + ". Neu: " + SPIELER[a.neu.wer].name + " " + (a.neu.art === "A" ? "Anlage" : "Siedlung");
  }

  document.querySelectorAll(".burgtrainer").forEach(function (box) {
    var anzahl = 2, aufgabe, richtig = 0, gesamt = 0, geprueft = false;
    box.classList.add("trainer");
    box.innerHTML =
      '<div class="optionen"><label><input type="radio" name="bt-n" value="2" checked> zu zweit</label>' +
      '<label><input type="radio" name="bt-n" value="3"> zu dritt</label></div>' +
      '<div class="bild"></div><p class="lage"></p><div class="knoepfe antworten"></div>' +
      '<p class="rueckmeldung" aria-live="polite"></p><p class="erklaerung" hidden></p>' +
      '<div class="knoepfe"><button type="button" class="weiter">Neue Aufgabe</button></div><p class="stand"></p>';
    var q = function (sel) { return box.querySelector(sel); };

    function zeige() {
      aufgabe = neueAufgabe(anzahl);
      geprueft = false;
      q(".bild").innerHTML = svg(aufgabe);
      q(".lage").textContent = "Die Burg gehört " + SPIELER[aufgabe.besitzer].name + " (Punkt in der Mitte). " +
        SPIELER[aufgabe.neu.wer].name + " legt das gestrichelte Plättchen. A = Anlage, S = Siedlung. Wem gehört die Burg danach?";
      var html = "";
      for (var p = 0; p < anzahl; p++) {
        html += '<button type="button" data-spieler="' + p + '"><span class="punkt" style="background:' + SPIELER[p].farbe + '"></span> ' + SPIELER[p].name + '</button>';
      }
      q(".antworten").innerHTML = html;
      q(".rueckmeldung").textContent = "";
      q(".erklaerung").hidden = true;
    }

    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-spieler]");
      if (!b) return;
      var ok = Number(b.dataset.spieler) === aufgabe.ergebnis.besitzer;
      if (!geprueft) { gesamt++; if (ok) richtig++; geprueft = true; }
      q(".rueckmeldung").textContent = ok ? "Richtig." : "Nicht ganz.";
      q(".rueckmeldung").className = "rueckmeldung " + (ok ? "richtig" : "falsch");
      q(".erklaerung").textContent = erklaerung(aufgabe);
      q(".erklaerung").hidden = false;
      q(".stand").textContent = "Beim ersten Versuch richtig: " + richtig + " von " + gesamt + ".";
    });
    box.querySelectorAll('input[name="bt-n"]').forEach(function (r) {
      r.addEventListener("change", function () { anzahl = Number(r.value); zeige(); });
    });
    q(".weiter").addEventListener("click", zeige);
    zeige();
  });
})();
