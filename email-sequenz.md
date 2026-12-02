# E-Mail-Sequenz nach der Eintragung

Quelle: Google-Dokument von Steven, Stand 02.12.2026.
Diese Datei ist die Arbeitsfassung fuer die Einrichtung im
E-Mail-Werkzeug. Die Mails werden NICHT von der Website
verschickt, die Website legt nur den Kontakt an.

## Variablen

| Platzhalter im Text | Woher der Wert kommt | Beispielwert |
|---|---|---|
| `[Vorname]` | Formularfeld `vorname` im Pop-up | Richard |
| `[LINK ZUM VIDEO]` | feste Adresse der Videoseite | https://<domain>/video.html |
| `[LINK ZUM TERMIN]` | Videoseite, Sprungmarke zum Kalender | https://<domain>/video.html#termin |
| Signatur | im E-Mail-Werkzeug als Fusszeile hinterlegt | — |

Weitere Felder, die das Formular mitliefert und die spaeter
nuetzlich sind: `email`, `telefon`, `restaurant`.

## E-Mail 1 — sofort nach der Eintragung

**Betreff:** Dein Video ist da 🎬

Hallo [Vorname],

danke für deine Eintragung! Hier ist dein Video:
👉 [LINK ZUM VIDEO]

Du musst es nicht sofort anschauen. Der Link funktioniert auf dem Handy, dem Tablet und am Rechner, also auch in der Pause, nach Feierabend oder auf dem Sofa. Das Video dauert rund 9 Minuten und bleibt für dich freigeschaltet.

Darum geht es: Ich zeige dir, wie du für dein Restaurant einen eigenen Onlineshop mit eigenen Gästen aufbaust, ohne bei jeder Bestellung Provision abzugeben. Lieferando musst du dafür nicht kündigen.

Am besten speicherst du dir diese Mail gleich, dann hast du den Link immer griffbereit.

Viel Spaß beim Anschauen!

Florian
[hier eure Signatur einfügen]

## E-Mail 2 — nach 2 Tagen

**Betreff:** Hast du schon reingeschaut?

Hallo [Vorname],

konntest du dir das Video schon anschauen? Falls nicht, hier ist der Link noch einmal:
👉 [LINK ZUM VIDEO]

Wer es gesehen hat, bucht oft direkt einen Termin. Meistens aus einem dieser Gründe:

- Man will es für den eigenen Laden sehen. Ein Muster-Shop ist das eine, deine Speisekarte und dein Logo im eigenen Shop sind etwas ganz anderes.
- Man will die Rechnung mit den eigenen Zahlen. Was bleibt dir übrig, wenn ein Teil deiner Bestellungen ohne Provision bei dir landet?
- Es kostet nichts. Wir bauen dir deinen Shop-Entwurf und zeigen ihn dir. Gefällt er dir nicht, ist die Sache für dich erledigt.

Wenn du deinen Entwurf sehen willst, kannst du dir hier einen Termin aussuchen:
👉 [LINK ZUM TERMIN]

Florian
[hier eure Signatur einfügen]

## E-Mail 3 — nach 4 Tagen

**Betreff:** 3 Fragen, die wir oft hören

Hallo [Vorname],

seit dem Video kommen bei Wirten fast immer dieselben Fragen. Hier sind meine Antworten:

❓ Muss ich Lieferando kündigen?
Nein. Lieferando läuft ganz normal weiter. Wir nutzen es als Brücke und holen deine Gäste Schritt für Schritt in deinen eigenen Shop.

❓ Ich hatte schon mal eine Agentur. Warum soll es diesmal anders sein?
Weil du bei uns alles siehst, bevor du dich entscheidest. Und alles, was wir bauen, gehört danach dir: Website, Shop und Kundenliste.

❓ Ihr seid neu. Warum sollte ich euch vertrauen?
Das musst du nicht. Deshalb zeigen wir dir deinen fertigen Shop-Entwurf und die Rechnung mit deinen echten Zahlen. Überzeugt dich das nicht, sind wir fertig, ohne Kosten.

Wenn du dir das für dein Restaurant anschauen willst, kannst du hier deinen Termin für den kostenlosen Entwurf buchen:
👉 [LINK ZUM TERMIN]

Hast du eine andere Frage? Antworte einfach auf diese Mail, ich lese jede selbst.

Florian
[hier eure Signatur einfügen]

## Offene Punkte

1. **Welches E-Mail-Werkzeug?** Noch nicht entschieden. Davon
   haengt ab, wie das Formular den Kontakt uebergibt.
2. **Laufzeit des Videos.** In E-Mail 1 stehen rund 9 Minuten,
   im Textdokument der Videoseite 4 bis 6 Minuten. Eine der
   beiden Angaben muss angepasst werden.
3. **Double Opt-in.** Fuer Werbemails nach deutschem Recht
   noetig. Das heisst: nach der Eintragung zuerst eine
   Bestaetigungsmail, und erst nach dem Klick startet die
   Sequenz. E-Mail 1 kaeme dann als Bestaetigungsmail oder
   direkt danach.
4. **Signatur.** Text und Rechtsangaben fehlen noch.
5. **Benachrichtigung bei neuen Eintragungen.** Im Werkzeug als
   Benachrichtigung einstellbar, alternativ parallel eine Mail
   ueber Web3Forms an euch.
