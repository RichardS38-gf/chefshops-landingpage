/* ============================================================
   /api/eintragen — nimmt das Pop-up-Formular entgegen

   Was hier passiert:
   1. Eingaben pruefen (Pflichtfelder, Honigtopf)
   2. Kontakt bei Resend anlegen, oder den vorhandenen holen
   3. Ereignis melden, das die Automation startet
   4. Interne Benachrichtigung an das Team

   Was hier bewusst NICHT passiert: die drei Mails der Sequenz
   stehen nicht im Code. Sie liegen als Vorlagen und Automation
   im Resend-Dashboard, damit die Texte dort geaendert werden
   koennen, ohne dass jemand etwas pushen muss.

   Der Schluessel darf nur hier liegen, niemals im Browser.
   Sonst koennte jeder in eurem Namen Mails verschicken.

   Umgebungsvariablen in Vercel (Settings, Environment Variables):
     RESEND_API_KEY       Schluessel aus dem Resend-Dashboard
     ABSENDER             z. B. Florian von Chefshops
                          <hallo@chefshops.de>
     BENACHRICHTIGUNG_AN  Adressen fuer die interne Meldung,
                          mehrere durch Komma getrennt
     CRM_EINGANG_URL      optional: https://crm.chefshops.de/api/eingang
     CRM_EINGANG_KEY      optional: Schluessel fuer das Chefshops-CRM

   Zusaetzlich (parallel zu Resend) geht jede Eintragung als
   Funnel-Lead ins Chefshops-CRM. Fehlt die Variable oder ist das
   CRM nicht erreichbar, laeuft alles andere unveraendert weiter.
   ============================================================ */

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

/* Resend gibt Fehler im Ergebnis zurueck statt zu werfen,
   deshalb hier einmal zentral auspacken. */
function pruefeAntwort(ergebnis, was) {
  if (ergebnis && ergebnis.error) {
    throw new Error(was + ': ' + JSON.stringify(ergebnis.error));
  }
  return ergebnis ? ergebnis.data : null;
}

/* Die Empfaenger der internen Meldung stehen als eine Variable
   in Vercel, mehrere durch Komma getrennt. So lassen sich
   Adressen dort ergaenzen, ohne den Code zu aendern. */
function empfaenger() {
  return String(process.env.BENACHRICHTIGUNG_AN || '')
    .split(',')
    .map(function (a) { return a.trim(); })
    .filter(Boolean);
}

/* Wortlaut der freiwilligen Checkbox im Formular (index.html).
   Wird bei einer Aenderung dort hier mitgeaendert, damit im CRM
   genau der Text gespeichert ist, dem zugestimmt wurde. */
const TEXT_WERBUNG = 'Freiwillig: Chefshops darf mich per E-Mail und Telefon über Angebote, Aktionen und Neuigkeiten rund um den eigenen Bestellshop informieren. Ich kann das jederzeit widerrufen, z. B. per Mail an hallo@chefshops.de. Mehr in der Datenschutzerklärung.';

/* Eintragung zusaetzlich ans Chefshops-CRM melden. Darf nie den
   Ablauf stoeren: kurze Wartezeit, Fehler landen nur im Log. */
async function anCrm(daten, req) {
  if (!process.env.CRM_EINGANG_URL || !process.env.CRM_EINGANG_KEY) return;
  const ctrl = new AbortController();
  const timer = setTimeout(function () { ctrl.abort(); }, 5000);
  try {
    const r = await fetch(process.env.CRM_EINGANG_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { Authorization: 'Bearer ' + process.env.CRM_EINGANG_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quelle: 'restaurant',
        formular: 'Landingpage Eintragung',
        seite: 'https://restaurant.chefshops.de/',
        ip: String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(),
        user_agent: String(req.headers['user-agent'] || ''),
        vorname: daten.vorname,
        email: daten.email,
        telefon: daten.telefon,
        restaurant: daten.restaurant,
        einwilligungen: [
          { art: 'anfrage', erteilt: true, text: 'Eintragung im Formular auf restaurant.chefshops.de (Vorname, E-Mail, Telefon, Restaurant), um Informationen und die E-Mail-Serie zu erhalten.' },
          { art: 'werbung', erteilt: daten.werbung === true, text: TEXT_WERBUNG }
        ]
      })
    });
    if (!r.ok) console.error('CRM', r.status, await r.text());
  } catch (fehler) {
    console.error('CRM nicht erreichbar:', fehler.message);
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ fehler: 'Nur POST' });
  }

  const { vorname, email, telefon, restaurant, werbung, botcheck } = req.body || {};

  /* Honigtopf: nur Bots fuellen dieses Feld aus. Wir antworten
     freundlich, damit der Bot nichts dazulernt. */
  if (botcheck) return res.status(200).json({ ok: true });

  if (!vorname || !email || !telefon || !restaurant) {
    return res.status(400).json({ fehler: 'Bitte alle Felder ausfüllen.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email))) {
    return res.status(400).json({ fehler: 'Bitte eine gültige E-Mail-Adresse.' });
  }

  const adresse = String(email).trim().toLowerCase();
  const name = String(vorname).trim();
  const laden = String(restaurant).trim();
  const nummer = String(telefon).trim();

  try {
    /* 1. Kontakt anlegen. Seit November 2025 sind Kontakte bei
          Resend global, es braucht also keine Zielgruppe mehr.
          Traegt sich jemand ein zweites Mal ein, schlaegt das
          Anlegen fehl: dann holen wir den vorhandenen Kontakt,
          denn fuer das Ereignis brauchen wir seine ID. */
    let kontaktId = null;

    const angelegt = await resend.contacts.create({
      email: adresse,
      firstName: name,
      unsubscribed: false
    });

    if (angelegt && angelegt.data && angelegt.data.id) {
      kontaktId = angelegt.data.id;
    } else {
      const vorhanden = await resend.contacts.get({ email: adresse });
      kontaktId = vorhanden && vorhanden.data ? vorhanden.data.id : null;
    }

    if (!kontaktId) {
      throw new Error('Keine Kontakt-ID erhalten: ' + JSON.stringify(angelegt));
    }

    /* 2. Ereignis melden. Darauf hoert die Automation und
          verschickt E-Mail 1 sofort, E-Mail 2 nach zwei und
          E-Mail 3 nach vier Tagen. Die Werte im payload stehen
          in den Schritten als event.* zur Verfuegung. */
    pruefeAntwort(
      await resend.events.send({
        event: 'eintragung.landingpage',
        contactId: kontaktId,
        payload: {
          vorname: name,
          restaurant: laden,
          telefon: nummer
        }
      }),
      'Ereignis'
    );

    /* 3. Interne Meldung. Schlaegt sie fehl, ist das kein Grund,
          dem Menschen einen Fehler zu zeigen: seine Eintragung
          ist ja durch. */
    try {
      await resend.emails.send({
        from: process.env.ABSENDER,
        to: empfaenger(),
        subject: 'Neue Eintragung: ' + laden,
        text: [
          'Neue Eintragung über die Landingpage',
          '',
          'Vorname:    ' + name,
          'E-Mail:     ' + adresse,
          'Telefon:    ' + nummer,
          'Restaurant: ' + laden,
          'Werbung ok: ' + (werbung === true ? 'ja' : 'nein'),
          '',
          'Die Sequenz wurde gestartet.'
        ].join('\n')
      });
    } catch (fehler) {
      console.error('Benachrichtigung fehlgeschlagen:', fehler.message);
    }

    /* 4. Zusaetzlich ins Chefshops-CRM (Funnel-Lead). */
    await anCrm({ vorname: name, email: adresse, telefon: nummer, restaurant: laden, werbung: werbung === true }, req);

    return res.status(200).json({ ok: true });

  } catch (fehler) {
    console.error(fehler);
    return res.status(500).json({ fehler: 'Konnte nicht gespeichert werden.' });
  }
}
