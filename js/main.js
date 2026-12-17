/* ============================================================
   CHEFSHOPS LANDINGPAGE — main.js

   Navigation, Hero-Einflug, Parallaxe, Einblenden beim Scrollen,
   Marker-Strich, hochzaehlende Zahl, FAQ, Pop-up, Formular.

   Kein Framework. Was auf einer Seite fehlt, wird uebersprungen,
   deshalb laeuft dieselbe Datei auf beiden Seiten.
   ============================================================ */

(function () {
  'use strict';

  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. NAVIGATION ---------- */

  var nav = document.getElementById('nav');

  if (nav !== null) {
    var laeuft = false;

    function navPruefen() {
      if (window.scrollY > 80) nav.classList.add('is-scrolled');
      else nav.classList.remove('is-scrolled');
      laeuft = false;
    }

    window.addEventListener('scroll', function () {
      if (!laeuft) { window.requestAnimationFrame(navPruefen); laeuft = true; }
    }, { passive: true });

    navPruefen();
  }

  /* ---------- 2. HERO: EINFLUG UND PARALLAXE ---------- */

  var hero = document.querySelector('.hero');

  if (hero !== null) {
    /* Der Einflug startet erst, wenn die Schriften geladen sind.
       Sonst springt die grosse Headline beim Schriftwechsel. */
    function heroStarten() { hero.classList.add('ist-da'); }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(heroStarten);
      /* Sicherheitsnetz, falls die Schriften haengen. */
      window.setTimeout(heroStarten, 1200);
    } else {
      heroStarten();
    }

    /* Der Hintergrund wandert beim Scrollen langsamer als die
       Seite. Nur solange der Hero sichtbar ist, und nie bei
       reduzierter Bewegung. */
    var heroBild = hero.querySelector('.hero__bild');
    if (heroBild !== null && !ruhig) {
      var parallaxeLaeuft = false;

      function parallaxe() {
        var y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          heroBild.style.transform = 'translateY(' + (y * 0.18) + 'px)';
        }
        parallaxeLaeuft = false;
      }

      window.addEventListener('scroll', function () {
        if (!parallaxeLaeuft) { window.requestAnimationFrame(parallaxe); parallaxeLaeuft = true; }
      }, { passive: true });
    }

    /* Der Scrollhinweis verschwindet nach der ersten Bewegung. */
    var hinweis = hero.querySelector('.hero__scroll');
    if (hinweis !== null) {
      var weg = false;
      window.addEventListener('scroll', function () {
        if (!weg && window.scrollY > 40) { hinweis.style.opacity = '0'; weg = true; }
      }, { passive: true });
    }
  }

  /* ---------- 3. EINBLENDEN, MARKER, ZAHL ---------- */

  function zahlHochzaehlen(el) {
    var ziel = parseInt(el.dataset.zaehler, 10);
    if (isNaN(ziel)) return;

    var dauer = 1300;
    var start = performance.now();

    function schritt(jetzt) {
      var t = Math.min((jetzt - start) / dauer, 1);
      var p = 1 - Math.pow(1 - t, 3);
      var wert = Math.round(ziel * p);
      el.textContent = wert.toLocaleString('de-DE') + ' €';
      if (t < 1) window.requestAnimationFrame(schritt);
    }

    window.requestAnimationFrame(schritt);
  }

  var beobachtet = document.querySelectorAll('.auf, .marker, [data-zaehler]');

  if (beobachtet.length > 0) {
    if (ruhig || !('IntersectionObserver' in window)) {
      /* Ohne Beobachter steht alles sofort da. Die Seite darf nie
         leer bleiben, nur weil eine Animation nicht laeuft. */
      for (var i = 0; i < beobachtet.length; i++) {
        beobachtet[i].classList.add('is-da', 'is-gezogen');
      }
    } else {
      var beobachter = new IntersectionObserver(function (eintraege) {
        for (var j = 0; j < eintraege.length; j++) {
          if (!eintraege[j].isIntersecting) continue;
          var el = eintraege[j].target;

          el.classList.add('is-da');
          if (el.classList.contains('marker')) el.classList.add('is-gezogen');
          if (el.dataset.zaehler !== undefined) zahlHochzaehlen(el);

          beobachter.unobserve(el);
        }
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

      for (var k = 0; k < beobachtet.length; k++) beobachter.observe(beobachtet[k]);
    }
  }

  /* ---------- 4. SCHRITTE: SYMBOLE LEUCHTEN IM WECHSEL ---------- */

  var schrittreihe = document.querySelector('.schrittreihe');

  if (schrittreihe !== null) {
    var schritte = schrittreihe.querySelectorAll('.schritt');

    if (schritte.length > 0) {
      if (ruhig) {
        /* Bei reduzierter Bewegung leuchten alle drei dauerhaft,
           damit die Gestaltung trotzdem aufgeht. */
        for (var sr = 0; sr < schritte.length; sr++) schritte[sr].classList.add('schritt--aktiv');
      } else {
        var dran = 0;
        var takt = null;

        function weiterschalten() {
          for (var s2 = 0; s2 < schritte.length; s2++) {
            schritte[s2].classList.toggle('schritt--aktiv', s2 === dran);
          }
          dran = (dran + 1) % schritte.length;
        }

        function laufStarten() {
          if (takt !== null) return;
          weiterschalten();
          takt = window.setInterval(weiterschalten, 1500);
        }

        function laufStoppen() {
          if (takt === null) return;
          window.clearInterval(takt);
          takt = null;
        }

        /* Die Schleife laeuft nur, solange die Sektion im Bild
           ist. Sonst rechnet der Browser im Hintergrund weiter. */
        if ('IntersectionObserver' in window) {
          var reihenBeobachter = new IntersectionObserver(function (eintraege) {
            if (eintraege[0].isIntersecting) laufStarten();
            else laufStoppen();
          }, { threshold: 0.25 });
          reihenBeobachter.observe(schrittreihe);
        } else {
          laufStarten();
        }
      }
    }
  }

  /* ---------- 5. STELL DIR VOR: ZEILEN UND PHASENWECHSEL ----------
     Die Sektion klebt bildschirmhoch. Aus der Scrollposition in
     der hohen Bahn wird ein Fortschritt von 0 bis 1 errechnet.
     Daraus ergibt sich, wie viele Zeilen abgehakt sind und wann
     auf den Vergleich umgeschaltet wird. */

  var vorstell = document.querySelector('.vorstell');

  if (vorstell !== null && !ruhig && window.innerWidth >= 900) {
    var bahn = vorstell.querySelector('.vorstell__bahn');
    var zeilen = vorstell.querySelectorAll('.vorzeile');
    var vorLaeuft = false;

    function vorstellRechnen() {
      var kasten = bahn.getBoundingClientRect();
      var weg = kasten.height - window.innerHeight;

      if (weg <= 0) { vorLaeuft = false; return; }

      /* 0 am Anfang der Bahn, 1 am Ende. */
      var p = Math.min(Math.max(-kasten.top / weg, 0), 1);

      /* Die ersten 70 Prozent gehoeren den Zeilen, danach der
         Vergleich. Der kleine Vorlauf von .06 sorgt dafuer, dass
         die erste Zeile nicht sofort beim Eintreten steht. */
      var zeilenAnteil = .7;
      var proZeile = (zeilenAnteil - .06) / zeilen.length;

      for (var z = 0; z < zeilen.length; z++) {
        var schwelle = .06 + z * proZeile;
        zeilen[z].classList.toggle('ist-da', p >= schwelle);
      }

      vorstell.classList.toggle('ist-phase2', p >= zeilenAnteil + .04);

      vorLaeuft = false;
    }

    window.addEventListener('scroll', function () {
      if (!vorLaeuft) { window.requestAnimationFrame(vorstellRechnen); vorLaeuft = true; }
    }, { passive: true });

    window.addEventListener('resize', vorstellRechnen, { passive: true });
    vorstellRechnen();
  }

  /* ---------- 6. LEISTUNGEN: PAPIER ODER ECHT ----------
     Der Umschalter oben und die sechste Kachel schalten
     dasselbe: die Sektion bekommt die Klasse ist-echt, das CSS
     tauscht die Kacheln und kehrt die Farben um. */

  var leistung = document.querySelector('.leistung');

  if (leistung !== null) {
    var schalter = leistung.querySelectorAll('[data-seite]');

    function seiteSetzen(seite) {
      leistung.classList.toggle('ist-echt', seite === 'echt');

      var knoepfe = leistung.querySelectorAll('.umschalter__knopf');
      for (var u = 0; u < knoepfe.length; u++) {
        knoepfe[u].classList.toggle('is-aktiv', knoepfe[u].dataset.seite === seite);
      }
    }

    for (var t = 0; t < schalter.length; t++) {
      (function (knopf) {
        knopf.addEventListener('click', function () { seiteSetzen(knopf.dataset.seite); });
      })(schalter[t]);
    }
  }

  /* ---------- 7. ZEITSTRAHL ----------
     Wie auf chefshops.de: der Punkt, der dem Blickpunkt bei
     42 Prozent der Hoehe am naechsten liegt, ist die aktive
     Station. Alles darueber gilt als erreicht, die Fuelllinie
     laeuft bis zum untersten erreichten Punkt. */

  var ablauf = document.querySelector('.ablauf');

  if (ablauf !== null) {
    var stationen = ablauf.querySelectorAll('.station');
    var fuell = ablauf.querySelector('.ablauf__fill');
    var linie = ablauf.querySelector('.ablauf__linie');

    if (ruhig || stationen.length === 0 || fuell === null) {
      ablauf.classList.add('ablauf--static');
    } else {
      var ablaufLaeuft = false;

      function ablaufRechnen() {
        var blick = window.innerHeight * 0.42;
        var mitten = [];

        for (var a = 0; a < stationen.length; a++) {
          var pk = stationen[a].querySelector('.station__punkt').getBoundingClientRect();
          mitten.push(pk.top + pk.height / 2);
        }

        var aktiv = 0;
        var beste = Infinity;
        for (var b = 0; b < mitten.length; b++) {
          var abstand = Math.abs(mitten[b] - blick);
          if (abstand < beste) { beste = abstand; aktiv = b; }
        }

        for (var c = 0; c < stationen.length; c++) {
          stationen[c].classList.toggle('is-lit', mitten[c] <= blick + 10);
          stationen[c].classList.toggle('is-active', c === aktiv && mitten[aktiv] <= blick + 90);
        }

        var lr = linie.getBoundingClientRect();
        var ziel = lr.top;
        for (var d = 0; d < mitten.length; d++) {
          if (mitten[d] <= blick + 10) ziel = Math.max(ziel, mitten[d]);
        }

        fuell.style.height = Math.max(0, Math.min(lr.height, ziel - lr.top)) + 'px';
        /* Der Verlauf haengt an der vollen Linienhoehe, damit das
           Pistaziengruen erst ganz am Ende erscheint. */
        fuell.style.backgroundSize = '100% ' + lr.height + 'px';

        ablaufLaeuft = false;
      }

      window.addEventListener('scroll', function () {
        if (!ablaufLaeuft) { window.requestAnimationFrame(ablaufRechnen); ablaufLaeuft = true; }
      }, { passive: true });

      window.addEventListener('resize', ablaufRechnen, { passive: true });
      ablaufRechnen();
    }
  }

  /* ---------- 8. FAQ ---------- */

  var fragen = document.querySelectorAll('.frage__knopf');
  for (var n = 0; n < fragen.length; n++) {
    (function (knopf) {
      knopf.addEventListener('click', function () {
        var block = knopf.closest('.frage');
        var offen = block.classList.toggle('is-offen');
        knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
      });
    })(fragen[n]);
  }

  /* ---------- 9. POP-UP ---------- */

  var popup = document.getElementById('popup');

  if (popup !== null) {
    var vorherFokus = null;

    function popupAuf(ausloeser) {
      vorherFokus = ausloeser || document.activeElement;
      popup.classList.add('is-offen');
      document.body.classList.add('popup-offen');

      /* Fokus erst nach der Einblendung, sonst springt auf dem
         Telefon die Tastatur in die Animation. */
      window.setTimeout(function () {
        var erstes = popup.querySelector('input:not([type="checkbox"])');
        if (erstes !== null) erstes.focus();
      }, 280);
    }

    function popupZu() {
      popup.classList.remove('is-offen');
      document.body.classList.remove('popup-offen');
      if (vorherFokus !== null) vorherFokus.focus();
    }

    var oeffner = document.querySelectorAll('[data-popup-auf]');
    for (var o = 0; o < oeffner.length; o++) {
      (function (knopf) {
        knopf.addEventListener('click', function () { popupAuf(knopf); });
      })(oeffner[o]);
    }

    var schliesser = document.querySelectorAll('[data-popup-zu]');
    for (var s = 0; s < schliesser.length; s++) schliesser[s].addEventListener('click', popupZu);

    popup.addEventListener('click', function (e) { if (e.target === popup) popupZu(); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && popup.classList.contains('is-offen')) popupZu();
    });

    /* Der Fokus bleibt im Fenster, solange es offen ist. */
    popup.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var ziele = popup.querySelectorAll('button, input, a[href]');
      if (ziele.length === 0) return;
      var erstes = ziele[0];
      var letztes = ziele[ziele.length - 1];
      if (e.shiftKey && document.activeElement === erstes) { e.preventDefault(); letztes.focus(); }
      else if (!e.shiftKey && document.activeElement === letztes) { e.preventDefault(); erstes.focus(); }
    });
  }

  /* ---------- 10. FORMULAR ---------- */

  var form = document.getElementById('eintrag-form');

  if (form !== null) {
    var emailMuster = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function fehler(feldName, text) {
      var ziel = form.querySelector('[data-fehler="' + feldName + '"]');
      if (ziel !== null) ziel.textContent = text || '';
    }

    function pruefe() {
      var sauber = true;
      var pflicht = ['vorname', 'email', 'telefon', 'restaurant'];

      for (var p = 0; p < pflicht.length; p++) {
        var feld = form.elements[pflicht[p]];
        if (feld === undefined) continue;
        var wert = feld.value.trim();

        if (wert === '') {
          fehler(pflicht[p], 'Bitte ausfüllen.');
          sauber = false;
        } else if (pflicht[p] === 'email' && !emailMuster.test(wert)) {
          fehler('email', 'Bitte eine gültige E-Mail-Adresse.');
          sauber = false;
        } else if (pflicht[p] === 'telefon' && wert.replace(/\D/g, '').length < 6) {
          fehler('telefon', 'Bitte eine erreichbare Nummer.');
          sauber = false;
        } else {
          fehler(pflicht[p], '');
        }
      }

      return sauber;
    }

    var eingaben = form.querySelectorAll('input');
    for (var e2 = 0; e2 < eingaben.length; e2++) {
      (function (feld) {
        feld.addEventListener('input', function () { fehler(feld.name, ''); });
      })(eingaben[e2]);
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();

      /* Honigtopf: ein Bot hakt das versteckte Feld an. */
      if (form.elements['botcheck'] && form.elements['botcheck'].checked) return;

      if (!pruefe()) {
        var ersterFehler = form.querySelector('.feld__fehler:not(:empty)');
        if (ersterFehler !== null) {
          var dazu = ersterFehler.parentNode.querySelector('input');
          if (dazu !== null) dazu.focus();
        }
        return;
      }

      var knopf = form.querySelector('button[type="submit"]');
      var knopftext = knopf !== null ? knopf.textContent : '';
      if (knopf !== null) { knopf.disabled = true; knopf.textContent = 'Einen Moment …'; }

      var meldung = form.querySelector('[data-fehler="gesamt"]');
      if (meldung !== null) meldung.textContent = '';

      /* Die Daten gehen an die Serverfunktion. Die legt den
         Kontakt bei Resend an und startet die Sequenz. Der
         Schluessel bleibt dabei auf dem Server. */
      fetch('/api/eintragen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vorname: form.elements['vorname'].value.trim(),
          email: form.elements['email'].value.trim(),
          telefon: form.elements['telefon'].value.trim(),
          restaurant: form.elements['restaurant'].value.trim(),
          werbung: form.elements['werbung'] ? form.elements['werbung'].checked : false,
          botcheck: form.elements['botcheck'] ? form.elements['botcheck'].checked : false
        })
      })
        .then(function (antwort) {
          if (!antwort.ok) throw new Error('Status ' + antwort.status);
          window.location.assign('/video.html');
        })
        .catch(function (f) {
          /* Geht der Versand schief, bleibt das Fenster offen und
             sagt es. Niemand soll glauben, er sei eingetragen,
             wenn er es nicht ist. */
          console.error(f);
          if (knopf !== null) { knopf.disabled = false; knopf.textContent = knopftext; }
          if (meldung !== null) {
            meldung.textContent = 'Das hat gerade nicht geklappt. Bitte versuch es noch einmal oder schreib uns an hallo@chefshops.de.';
          }
        });
    });
  }

})();
