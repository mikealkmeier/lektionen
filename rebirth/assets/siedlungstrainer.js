/* Siedlungstrainer für Rebirth Schottland (Sokrates).
   Markup: <div class="siedlungstrainer"></div>, dazu ../assets/rebirth.css.
   Erzeugt zufällige mittlere (2 Felder) und große (3 Felder) Siedlungen und
   fragt die Punkte ab. Regeln: Anleitung Schottland, Frosted Games, S. 3.
   Uhrzeigersinn: Blau → Pink → Beige → Blau. Nichts wird gespeichert. */
(function () {
  var SPIELER = [
    { name: "Blau", cls: "hex-blau", farbe: "#3a86c0", text: "#fff" },
    { name: "Pink", cls: "hex-pink", farbe: "#c9507a", text: "#fff" },
    { name: "Beige", cls: "hex-beige", farbe: "#d8c4a0", text: "#3b3326" }
  ];
  var HEX = "0,-28 24.2,-14 24.2,14 0,28 -24.2,14 -24.2,-14";
  var POS = { 2: [[46, 40], [94.5, 40]], 3: [[46, 40], [94.5, 40], [70.25, 82]] };

  function zufall(n) { return Math.floor(Math.random() * n); }
  function symbole() { return Math.random() < 0.15 ? 4 : 1 + zufall(3); }

  function neueAufgabe(anzahlSpieler) {
    var groesse = Math.random() < 0.4 ? 2 : 3;
    var felder = [];
    for (var i = 0; i < groesse; i++) felder.push({ wer: zufall(anzahlSpieler), symbole: symbole() });
    return { groesse: groesse, felder: felder, n: anzahlSpieler };
  }

  function werten(a) {
    var letzter = a.felder[a.felder.length - 1].wer;
    var summe = {};
    a.felder.forEach(function (f) { summe[f.wer] = (summe[f.wer] || 0) + f.symbole; });
    var beteiligt = Object.keys(summe).map(Number);
    var punkte = {};
    if (beteiligt.length === 1) {
      punkte[beteiligt[0]] = a.groesse === 2 ? 8 : 13;
      return { punkte: punkte, summe: summe, rang: beteiligt, letzter: letzter, allein: true };
    }
    // Gleichstand: wer abgeschlossen hat, verliert; sonst gewinnt, wer im Uhrzeigersinn näher danach sitzt.
    function abstand(p) { return p === letzter ? 99 : (p - letzter + a.n) % a.n; }
    beteiligt.sort(function (x, y) { return (summe[y] - summe[x]) || (abstand(x) - abstand(y)); });
    var preise = a.groesse === 2 ? [5, 3] : [8, 5, 0];
    beteiligt.forEach(function (p, i) { punkte[p] = preise[i]; });
    return { punkte: punkte, summe: summe, rang: beteiligt, letzter: letzter, allein: false };
  }

  function erklaerung(a, w) {
    var name = function (p) { return SPIELER[p].name; };
    if (w.allein) {
      return "Alle Felder gehören " + name(w.rang[0]) + ": " +
        (a.groesse === 2 ? "5 + 3 = 8" : "8 + 5 = 13") + " Punkte.";
    }
    var teile = ["Symbole: " + w.rang.map(function (p) { return name(p) + " " + w.summe[p]; }).join(", ") + "."];
    for (var i = 0; i < w.rang.length - 1; i++) {
      var x = w.rang[i], y = w.rang[i + 1];
      if (w.summe[x] === w.summe[y]) {
        teile.push(y === w.letzter
          ? "Gleichstand: " + name(y) + " hat abgeschlossen und verliert ihn."
          : "Gleichstand zwischen " + name(x) + " und " + name(y) + ": " + name(x) + " sitzt im Uhrzeigersinn näher hinter " + name(w.letzter) + " und gewinnt ihn.");
      }
    }
    teile.push("Punkte: " + w.rang.map(function (p) { return name(p) + " " + w.punkte[p]; }).join(", ") + ".");
    return teile.join(" ");
  }

  function svg(a) {
    var s = '<svg viewBox="0 0 141 112" role="img" aria-label="' + beschreibung(a) + '">';
    a.felder.forEach(function (f, i) {
      var p = POS[a.groesse][i], sp = SPIELER[f.wer];
      var neu = i === a.felder.length - 1 ? " hex-neu" : "";
      s += '<polygon points="' + HEX + '" transform="translate(' + p[0] + ' ' + p[1] + ')" class="' + sp.cls + neu + '"/>';
      s += '<text x="' + p[0] + '" y="' + p[1] + '" class="hex-text" fill="' + sp.text + '">' + f.symbole + '</text>';
    });
    return s + "</svg>";
  }

  function beschreibung(a) {
    return (a.groesse === 2 ? "Mittlere" : "Große") + " Siedlung: " + a.felder.map(function (f, i) {
      return SPIELER[f.wer].name + " mit " + f.symbole + (f.symbole === 1 ? " Symbol" : " Symbolen") +
        (i === a.felder.length - 1 ? ", zuletzt gelegt" : "");
    }).join("; ");
  }

  document.querySelectorAll(".siedlungstrainer").forEach(function (box) {
    var anzahl = 2, aufgabe, wertung, richtig = 0, gesamt = 0, geprueft = false;
    box.classList.add("trainer");
    box.innerHTML =
      '<div class="optionen"><label><input type="radio" name="st-n" value="2" checked> zu zweit</label>' +
      '<label><input type="radio" name="st-n" value="3"> zu dritt</label></div>' +
      '<div class="bild"></div><p class="lage"></p><div class="eingaben"></div>' +
      '<div class="knoepfe"><button type="button" class="pruefen">Prüfen</button>' +
      '<button type="button" class="weiter">Neue Aufgabe</button></div>' +
      '<p class="rueckmeldung" aria-live="polite"></p><p class="erklaerung" hidden></p><p class="stand"></p>';
    var q = function (sel) { return box.querySelector(sel); };

    function zeige() {
      aufgabe = neueAufgabe(anzahl);
      wertung = werten(aufgabe);
      geprueft = false;
      q(".bild").innerHTML = svg(aufgabe);
      q(".lage").textContent = (aufgabe.groesse === 2 ? "Mittlere Siedlung (2 Felder). " : "Große Siedlung (3 Felder). ") +
        SPIELER[wertung.letzter].name + " legt das gestrichelte Plättchen und schließt ab. Die Zahl ist die Anzahl der Siedlungssymbole. Wie viele Punkte bekommt jede Farbe?";
      var html = "";
      Object.keys(wertung.summe).map(Number).sort().forEach(function (p) {
        html += '<label><span class="punkt" style="background:' + SPIELER[p].farbe + '"></span>' + SPIELER[p].name +
          ' <input type="number" min="0" max="13" inputmode="numeric" data-spieler="' + p + '"></label>';
      });
      q(".eingaben").innerHTML = html;
      q(".rueckmeldung").textContent = "";
      q(".erklaerung").hidden = true;
      var erstes = q(".eingaben input");
      if (erstes) erstes.focus();
    }

    function pruefe() {
      var felder = box.querySelectorAll(".eingaben input");
      var ok = true, leer = false;
      felder.forEach(function (f) {
        if (f.value === "") leer = true;
        if (Number(f.value) !== wertung.punkte[f.dataset.spieler]) ok = false;
      });
      if (leer) { q(".rueckmeldung").textContent = "Trag für jede Farbe eine Zahl ein, auch 0."; q(".rueckmeldung").className = "rueckmeldung"; return; }
      if (!geprueft) { gesamt++; if (ok) richtig++; geprueft = true; }
      q(".rueckmeldung").textContent = ok ? "Richtig." : "Nicht ganz.";
      q(".rueckmeldung").className = "rueckmeldung " + (ok ? "richtig" : "falsch");
      q(".erklaerung").textContent = erklaerung(aufgabe, wertung);
      q(".erklaerung").hidden = false;
      q(".stand").textContent = "Beim ersten Versuch richtig: " + richtig + " von " + gesamt + ".";
    }

    box.querySelectorAll('input[name="st-n"]').forEach(function (r) {
      r.addEventListener("change", function () { anzahl = Number(r.value); zeige(); });
    });
    q(".pruefen").addEventListener("click", pruefe);
    q(".weiter").addEventListener("click", zeige);
    box.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches("input[type=number]")) pruefe(); });
    zeige();
  });
})();
