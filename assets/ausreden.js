/* Ausreden-Trainer (Sokrates). Markup:
   <div class="ausreden" data-wer="Leiterin Finanzen">
     <p class="rede">Erster Satz. | Zweiter Satz nach einer Denkpause.</p>
     <div class="muster" hidden>Mögliche Antwort …</div>
   </div>
   Der Text erscheint Wort für Wort, „|“ ist eine Denkpause der sprechenden Person.
   „Antworten“ vor dem Ende gilt als unterbrochen, auch in einer Denkpause. Wer nach
   dem Ende einen Atemzug (ATEMZUG) wartet, liegt richtig. Der Atemzug ist länger als
   jede Denkpause, wer ihn einhält, unterbricht also nie. Nichts wird gespeichert. */
(function () {
  var WORT = 270, DENKPAUSE = 1100, ATEMZUG = 1200;

  document.querySelectorAll(".ausreden").forEach(function (box) {
    var rede = box.querySelector(".rede");
    var muster = box.querySelector(".muster");
    var teile = rede.textContent.trim().split(/\s+/);
    var uhr = null, pos = 0, ende = 0, laeuft = false;

    function neu(tag, klasse, text) {
      var e = document.createElement(tag);
      if (klasse) e.className = klasse;
      if (text) e.textContent = text;
      return e;
    }

    var wer = neu("p", "wer", box.dataset.wer || "Dein Gegenüber");
    var start = neu("button", "", "Zuhören");
    var antwort = neu("button", "", "Antworten");
    start.type = antwort.type = "button";
    antwort.disabled = true;
    var meldung = neu("p", "rueckmeldung");
    meldung.setAttribute("aria-live", "polite");
    rede.textContent = "…";
    box.insertBefore(wer, rede);
    [start, antwort, meldung].forEach(function (e) { box.insertBefore(e, muster); });

    function text(bis) {
      return teile.slice(0, bis).filter(function (t) { return t !== "|"; }).join(" ");
    }

    function weiter() {
      if (pos >= teile.length) { ende = performance.now(); return; }
      var pause = teile[pos] === "|";
      pos++;
      rede.textContent = text(pos);
      if (pos >= teile.length) { ende = performance.now(); return; }
      uhr = setTimeout(weiter, pause ? DENKPAUSE - WORT : WORT);
    }

    start.addEventListener("click", function () {
      clearTimeout(uhr);
      pos = 0; ende = 0; laeuft = true;
      rede.textContent = "";
      meldung.textContent = "";
      meldung.className = "rueckmeldung";
      if (muster) muster.hidden = true;
      start.textContent = "Noch einmal";
      antwort.disabled = false;
      antwort.focus();
      weiter();
    });

    antwort.addEventListener("click", function () {
      if (!laeuft) return;
      laeuft = false;
      clearTimeout(uhr);
      antwort.disabled = true;
      if (!ende) {
        var rest = teile.slice(pos).filter(function (t) { return t !== "|"; }).join(" ");
        meldung.className = "rueckmeldung falsch";
        meldung.textContent = "Ins Wort gefallen. Das hättest du verpasst: „" + rest + "“";
        return;
      }
      var gewartet = performance.now() - ende;
      var sekunden = (gewartet / 1000).toFixed(1).replace(".", ",");
      if (gewartet < ATEMZUG) {
        meldung.className = "rueckmeldung falsch";
        meldung.textContent = "Ausgeredet, aber nur " + sekunden + " Sekunden Abstand. Es hätte auch eine Denkpause sein können. Nimm dir einen Atemzug.";
        return;
      }
      meldung.className = "rueckmeldung richtig";
      meldung.textContent = "Gut, " + sekunden + " Sekunden Abstand. Sag jetzt laut, wie du antwortest, und vergleich dann.";
      if (muster) muster.hidden = false;
    });
  });
})();
