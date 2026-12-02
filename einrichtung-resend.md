# Einrichtung: Mailversand über Resend

Stand 02.12.2026. Reihenfolge einhalten, Schritt 4 braucht die
Werte aus Schritt 1 bis 3.

Was der Code schon tut: Das Formular schickt die Eintragung an
`/api/eintragen`. Die Funktion legt den Kontakt in der Zielgruppe
an, meldet das Ereignis `eintragung.landingpage` und schickt eine
interne Benachrichtigung. Die drei Mails selbst liegen in Resend,
nicht im Code.

---

## 1. Versanddomain verifizieren

1. Resend öffnen, links auf **Domains**, dann **Add Domain**.
2. `chefshops.de` eintragen. Region auf **eu-west-1** stellen,
   dann liegen die Daten in Europa.
3. Resend zeigt drei bis vier DNS-Einträge an (MX, zwei TXT für
   DKIM und SPF, optional DMARC).
4. Bei **Strato** einloggen: Domains, bei chefshops.de auf
   Verwalten, dann DNS-Einstellungen. Die Einträge dort genau so
   anlegen, wie Resend sie zeigt.
5. Zurück in Resend auf **Verify**. Dauert meist Minuten, kann
   bis zu einer Stunde brauchen.

Erst wenn hier ein grüner Haken steht, geht überhaupt etwas raus.

## 2. Zielgruppe: entfällt

Resend hat die Kontaktverwaltung im November 2025 umgestellt.
Kontakte sind jetzt global, Audiences sind abgeschafft und die
alten Endpunkte mit `audience_id` veraltet. Es ist also nichts
anzulegen und keine ID zu kopieren.

Die frueheren Audiences heissen jetzt **Segments** und dienen nur
noch der internen Sortierung. Fuer den Funnel wird keines
gebraucht.

## 3. API-Schlüssel erstellen

1. Links auf **API Keys**, dann **Create API Key**.
2. Name: `Landingpage Vercel`.
3. Permission: **Full access**. Weniger reicht nicht, weil die
   Funktion Kontakte anlegt, Ereignisse meldet und Mails
   verschickt.
4. Den Schlüssel sofort kopieren, er wird nur einmal angezeigt.
   Beginnt mit `re_`.

Der Schlüssel gehört ausschließlich in Vercel, nie in eine Datei
im Projekt und nie in den Browser.

## 4. Umgebungsvariablen in Vercel

1. Vercel öffnen, Projekt `chefshops-landingpage`, dann
   **Settings**, **Environment Variables**.
2. Drei Einträge anlegen, jeweils für alle Umgebungen
   (Production, Preview, Development):

| Name | Wert |
|---|---|
| `RESEND_API_KEY` | der Schlüssel aus Schritt 3 |
| `ABSENDER` | `Florian von Chefshops <hallo@chefshops.de>` |
| `BENACHRICHTIGUNG_AN` | Adresse, die über neue Eintragungen informiert wird |

3. Danach unter **Deployments** beim obersten Eintrag auf die
   drei Punkte und **Redeploy**. Ohne das kennt die Funktion die
   Variablen nicht.

## 5. Automation mit den drei Mails anlegen

1. Links auf **Automations**, dann **Create Automation**.
2. Name: `Sequenz nach Eintragung`.
3. Als Auslöser **Event** wählen und als Namen exakt
   `eintragung.landingpage` eintragen. Schreibweise muss
   stimmen, sonst passiert nichts.
4. Schritte in dieser Reihenfolge anlegen:

   - **E-Mail 1**, ohne Verzögerung
     Betreff: `Dein Video ist da 🎬`
   - **Delay**: 2 Tage
   - **E-Mail 2**
     Betreff: `Hast du schon reingeschaut?`
   - **Delay**: 2 Tage
   - **E-Mail 3**
     Betreff: `3 Fragen, die wir oft hören`

5. Die Texte stehen in `email-sequenz.md` im Projektordner.
6. Platzhalter ersetzen:

| Im Dokument | In Resend eintragen |
|---|---|
| `[Vorname]` | Variable aus dem Ereignis: `{{vorname}}` |
| `[LINK ZUM VIDEO]` | `https://restaurant.chefshops.de/video.html` |
| `[LINK ZUM TERMIN]` | `https://restaurant.chefshops.de/video.html#termin` |
| `[hier eure Signatur einfügen]` | Signatur mit Firmenangaben |

   Die genaue Schreibweise der Variablen zeigt Resend im Editor
   an, wenn man das Ereignis ausgewählt hat.

7. Automation **aktivieren**.

## 6. Testdurchlauf

1. In Resend die beiden Delays vorübergehend von 2 Tagen auf
   **2 Minuten** stellen.
2. `https://restaurant.chefshops.de` öffnen, Formular mit einer
   echten eigenen Adresse ausfüllen und absenden.
3. Prüfen:
   - Die Videoseite erscheint.
   - E-Mail 1 kommt an.
   - Die interne Benachrichtigung kommt an.
   - Der Kontakt steht unter **Audience**.
   - Nach zwei Minuten kommt E-Mail 2, danach E-Mail 3.
4. In Resend unter **Automations** zeigt der Lauf jeden Schritt
   einzeln. Dort steht auch, woran es hängt, falls etwas fehlt.
5. Danach die Delays **zurück auf 2 Tage** stellen. Nicht
   vergessen.

Kommt nichts an: in Vercel unter **Logs** die Funktion
`/api/eintragen` ansehen. Dort steht die Antwort von Resend im
Klartext.

---

## Offene Entscheidungen

**Double Opt-in.** In dieser Fassung startet die Sequenz sofort
nach dem Absenden. Für Werbemails verlangt das deutsche Recht
eine Bestätigung per Klick. Wenn das gewünscht ist, wird E-Mail 1
zur Bestätigungsmail, und die Mails 2 und 3 laufen erst nach dem
Klick. Das ist eine Änderung an der Funktion und an den Texten,
etwa ein halber Tag Arbeit.

**Videolänge.** In E-Mail 1 stehen rund 9 Minuten, auf der
Videoseite 4 bis 6. Eine der beiden Angaben muss angepasst
werden.

**Abmeldelink.** Resend fügt bei Automations einen Abmeldelink
ein. Prüfen, ob er in den Mails sichtbar ist. Pflicht bei
Werbemails.
