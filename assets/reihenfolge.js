/* Reihenfolge-Trainer (Sokrates). Markup:
   <div class="reihenfolge" data-aufgabe="Klick die Phasen in der richtigen Reihenfolge.">
     <ol>
       <li data-hinweis="Was danach kommt, ist optional">Erster Schritt</li> …   (richtige Reihenfolge)
     </ol>
   </div>
   Die Schritte erscheinen gemischt als Knöpfe. Ein Klick auf den richtigen nächsten
   Schritt hängt ihn an die Liste an; ein falscher Klick zählt als Fehler und zeigt
   kurz, welcher Platz gerade gesucht ist (data-hinweis, falls vorhanden).
   „Neu mischen“ startet von vorn. Nichts wird gespeichert. */
(function () {
  function mischen(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  document.querySelectorAll(".reihenfolge").forEach(function (box) {
    var quelle = box.querySelector("ol");
    var schritte = Array.prototype.map.call(quelle.children, function (li, i) {
      return { nr: i, html: li.innerHTML, hinweis: li.dataset.hinweis || "" };
    });
    quelle.hidden = true;

    var aufgabe = document.createElement("p");
    aufgabe.className = "aufgabe";
    aufgabe.textContent = box.dataset.aufgabe || "Klick die Schritte in der richtigen Reihenfolge.";
    var ziel = document.createElement("ol");
    ziel.className = "gelegt";
    var vorrat = document.createElement("div");
    vorrat.className = "vorrat";
    var meldung = document.createElement("p");
    meldung.className = "rueckmeldung";
    meldung.setAttribute("aria-live", "polite");
    var neu = document.createElement("button");
    neu.type = "button";
    neu.className = "neu";
    neu.textContent = "Neu mischen";
    box.append(aufgabe, ziel, vorrat, meldung, neu);

    var naechster, fehler;

    function start() {
      naechster = 0; fehler = 0;
      ziel.innerHTML = ""; vorrat.innerHTML = "";
      meldung.textContent = ""; meldung.className = "rueckmeldung";
      mischen(schritte.slice()).forEach(function (s) {
        var b = document.createElement("button");
        b.type = "button";
        b.innerHTML = s.html;
        b.addEventListener("click", function () { klick(s, b); });
        vorrat.appendChild(b);
      });
    }

    function klick(s, b) {
      if (s.nr === naechster) {
        var li = document.createElement("li");
        li.innerHTML = s.html;
        ziel.appendChild(li);
        b.remove();
        naechster++;
        if (naechster === schritte.length) {
          meldung.textContent = fehler === 0
            ? "Fehlerfrei. Morgen noch einmal, ohne nachzusehen."
            : "Fertig, mit " + fehler + (fehler === 1 ? " Fehler" : " Fehlern") + ". Neu mischen und gleich noch einmal.";
          meldung.className = "rueckmeldung " + (fehler === 0 ? "richtig" : "falsch");
        } else {
          meldung.textContent = ""; meldung.className = "rueckmeldung";
        }
      } else {
        fehler++;
        var h = schritte[naechster].hinweis;
        meldung.textContent = "Nicht an Platz " + (naechster + 1) + "." + (h ? " Tipp: " + h : "");
        meldung.className = "rueckmeldung falsch";
        b.classList.remove("wackeln"); void b.offsetWidth; b.classList.add("wackeln");
      }
    }

    neu.addEventListener("click", start);
    start();
  });
})();
