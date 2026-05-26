# Parify 2.0 — Design Decisions Supplement

> **Doel:** verzameling van UI- en implementatie-niveau beslissingen die uit de Mark-meeting en de post-discovery reviews zijn gekomen, en die niet in het Productconcept (strategisch) thuishoren maar wel canoniek vastgelegd moeten zijn.
> **Companion:** `2026-05-06-productconcept-v1.6.2-changeset.md` (strategisch) + `2026-05-06-am-dashboard-user-stories.md` + `2026-05-06-inlener-dashboard-user-stories.md`.
> **Auteur:** Rik Heijmen + Claude, 2026-05-06.
> **Status:** levend document — bij nieuwe ontwerpkeuzes hier als nieuwe sectie toevoegen.

---

## Hoe te lezen

Per beslissing:
- **Beslissing:** wat is afgesproken, één regel.
- **Rationale:** waarom.
- **Impact:** waar landt dit in stories / code / GDoc.
- **Bron:** wie / wanneer (Mark-meeting / Rik review-2026-05-06 / etc).

---

## 1. UI-detail-beslissingen uit Mark-meeting

### 1.1 Functie-koppeling — kolommen "treden" en "suggestie" verbergen

**Beslissing.** In de UI van Smart Form #1 pagina 4 (Functie-toewijzing) zijn alleen "Functie" en "Schaal" zichtbaar. Kolommen "treden" en "suggestie (met confidence-score)" worden niet meer getoond.

**Rationale.** Confidence-score in de UI suggereert AI-onzekerheid en haalt de aandacht weg van de menselijke beoordeling. AM moet beslissen of de match correct is; dat hoeft niet als percentages-vraag-stuk te worden gepresenteerd.

**Impact.**
- AM-046 (`/docs/2026-05-06-am-dashboard-user-stories.md`)
- Onderliggende mapping-pipeline (deterministisch + AI-classificatie + HITL-bucket per Productconcept Appendix 1+2) blijft draaien voor data-kwaliteit. Alleen UI verbergt de tussenstaten.

**Bron.** Mark-meeting, doorgegeven via Rik 2026-05-06.

---

### 1.2 AVP-naam — vaste conventie, niet aanpasbaar door klant

**Beslissing.** AVP-naam volgt vaste conventie: `<Klantnaam> - AVP - <date-create> - v.X`. Niet aanpasbaar door de klant.

**Open punt.** Of de AM dit veld wel mag aanpassen — workshop W12 in AM-doc.

**Rationale.** Voorkomt naamgeving-drift over klanten heen, vereenvoudigt zoek- en filter-functies, sluit aan op huidige Parify-conventie.

**Impact.**
- AM-040 (Smart Form #1 pagina 1)
- Onderliggend datamodel: `avr.name` wordt automatisch gegenereerd, niet als invoer-veld in de klant-UI.

**Bron.** Mark-meeting.

---

### 1.3 "Geldig tot" — default einde kalenderjaar

**Beslissing.** Het veld "Geldig tot" op AVP pagina 1 default naar de laatste dag van het lopende kalenderjaar. Met inline-uitleg waarom. Aanpasbaar.

**Rationale.** AVPs lopen typisch per kalenderjaar; dit is de meest voorkomende keuze. Default vermindert klikwerk; uitleg voorkomt verwarring bij uitzonderingen (bv. langer dan een jaar geldig).

**Impact.**
- AM-040 (Smart Form #1 pagina 1)

**Bron.** Mark-meeting.

---

### 1.4 Salaristabel-historie — alleen huidige + toekomstige periodes tonen

**Beslissing.** Salaristabellen tonen alleen huidige en toekomstige periodes. Historische periodes verbergen.

**Open punt.** Toggle "Toon historische periodes" — wel of niet beschikbaar maken? Workshop W16 in AM-doc.

**Rationale.** Klanten en AMs zijn primair geïnteresseerd in actuele beloning. Historische periodes leiden af in het Smart Form-werkproces.

**Impact.**
- AM-042 (Smart Form #1 pagina 3)
- Datamodel: salary-table rijen krijgen `validFrom` / `validUntil`; UI filtert default `validUntil >= now`.

**Bron.** Mark-meeting.

---

### 1.5 JSON/PDF-download exclusiviteit

**Beslissing.** AVP-export als SETU 2.0 JSON of als leesbare PDF is alleen beschikbaar in de TecqGroep-omgeving (`/app/*` voor AM, admin-paneel voor HR-Admin). Niet in het klant-portaal.

**Rationale.** Klant heeft een leesbaar AVP-rapport in het portaal; behoeft geen ruwe data-exports. JSON-export is voor B2B-uitwisseling tussen AM, payroll-providers en software-vendors. PDF-export is voor AM-dossier en eventuele toezicht-vragen.

**Impact.**
- AM-099 (`/docs/2026-05-06-am-dashboard-user-stories.md`)
- Inlener-doc workshop W4 wordt resolved (klant geen download-rechten).
- Dit komt ook terug in de v1.6.2-changeset als Decided #21.

**Bron.** Mark-meeting + Productconcept v1.6.1 §5 stap 2b (al benoemd).

---

### 1.6 Pensioen-keuze — geen voorgeselecteerde regelingen

**Beslissing.** Bij de pensioen-check in Gather & Analyze worden geen voorgeselecteerde fondsen (ABP / PFZW / PMT / etc.) meer getoond. De AM kiest tussen:
- Pensioenreglement uploaden
- Handmatig invoeren
- Bevestigen "geen pensioen" (met checkbox)

**Rationale.** Voorgeselecteerde lijst suggereert dat de klant in een van die fondsen moet zitten, en kan tot verkeerde matches leiden. Open invoer met expliciete keuze is veiliger.

**Impact.**
- AM-038 (Gather & Analyze pensioen-stap)

**Bron.** Mark-meeting.

---

### 1.7 CAO-herkenning — uitleg-laag toevoegen

**Beslissing.** Bij de CAO-herkenning vraagt het systeem expliciete bevestiging en legt uit waarom (versie-verificatie, bron-attributie). Erkennen dat de CAO al geüpload kan zijn.

**Rationale.** Auto-detectie van CAO uit SUGB of klant-input is niet altijd betrouwbaar. AM moet bewust bevestigen, en weten waarom de bevestiging gevraagd wordt.

**Impact.**
- AM-037 (Gather & Analyze CAO-stap)

**Bron.** Mark-meeting.

---

### 1.8 SUGB-versie-detectie — alleen waarschuwing + twee opties

**Beslissing.** Bij upload van SUGB-formulier door AM (namens klant): waarschuwing wanneer een oude versie is geüpload. Twee opties:
1. Upload nieuwere versie
2. Doorgaan via Parify

**Geen optie om vanuit hier een nieuw SUGB-formulier in te vullen.**

**Rationale.** Sluit aan op de USP-shift "klant hoeft geen SUGB in te vullen". Het systeem mag dat dus ook niet aanbieden als pad. AM kan upgraden of skippen, niet zelf SUGB-formulier opbouwen.

**Impact.**
- AM-036 (Gather & Analyze SUGB-stap)
- v1.6.2-changeset §5 (SUGB-narrative shift)

**Bron.** Mark-meeting.

---

### 1.9 M-AVP-versionering — oudere versies "gehide"

**Beslissing.** Wanneer een M-AVP een nieuwe versie krijgt, krijgt deze een nieuw versienummer en wordt de oude versie standaard verborgen onder een toggle "Toon oudere versies".

**Rationale.** Voorkomt dat de Medewerker-pagina een lange historie-lijst wordt; default-zicht is "huidig", oudere versies altijd opvraagbaar.

**Impact.**
- AM-067 (M-AVP-thema)
- Onderliggend versionering-model uit Productconcept §3.5 blijft ongewijzigd.

**Bron.** Rik review 2026-05-06.

---

### 1.10 Tone in AM-omgeving — informeel "je/jouw"

**Beslissing.** De AM-omgeving (`/app/*`) gebruikt dezelfde informele toon als het klant-portaal. "Je / jouw", geen "u / uw".

**Rationale.** Consistentie over het hele platform. Maakt collegiaal en aansluitend bij klant-toon (waardoor mental switch klein blijft als AM in namens-klant-modus zit).

**Impact.**
- AM-108

**Bron.** Rik review 2026-05-06 (W11 resolution).

---

## 2. Workflow-beslissingen

### 2.1 TAP — alleen TM of HR-Admin kan aanmaken

**Beslissing.** TAP (Toelichting Plaatsing) wordt alleen aangemaakt door Team Manager of HR-Admin op verzoek van de AM. AM kan TAP niet zelf aanmaken, wel verzoeken en wel zien zodra gegenereerd.

**Open punten.**
- Hoe ziet de verzoek-flow er precies uit (notificatie + SLA + auto-aanmaak)? Workshop W4.
- Wie ziet TAP-aanvragen in een queue?

**Rationale.** TAP is een formeel toelichtings-document; wij willen een controle-laag boven de AM-actie. Past bij verantwoordelijkheidsmodel uit Productconcept §2.

**Impact.**
- AM-022 (Medewerker Overzicht)
- AM-080 (Plaatsingsbevestiging-thema)
- v1.6.2-changeset Decided #20.

**Bron.** Rik review 2026-05-06 (W4 resolution).

---

### 2.2 Conflict tussen CAO en handboek — modal-keuze met regel

**Beslissing.** Bij conflict tussen CAO en personeelshandboek (bv. CAO 8% vakantiebijslag vs. handboek 8.33%): de UI toont beide waarden in een keuze-modal. Bindende regel:
- **CAO is bindend.** Standaardkeuze.
- **Handboek mag alleen positief afwijken** — in werknemers-voordeel. Negatieve afwijking is juridisch niet toegestaan.

De keuze wordt vastgelegd in de audit-trail.

**Rationale.** Handboek kan nooit ongunstiger zijn dan CAO; dat is wettelijk verboden. Door de modal expliciet te maken voorkomen we silent-defaults waar CAO ongemerkt door handboek-keuze wordt overruled.

**Impact.**
- AM-045 (Smart Form #1)

**Bron.** Rik review 2026-05-06 (DC-AM-2 resolution).

---

### 2.3 Editing-overdracht in namens-klant-modus — forceren uitstap

**Beslissing.** Wanneer de Team Manager een dossier overneemt terwijl de AM in `flowMode === 'assistent'` op `/portal/*` zit, wordt de AM uit de portal-view geforceerd en teruggebracht naar `/app/dashboard`, met notificatie "Dossier is overgenomen door [TM-naam]".

**Rationale.** Geen gelijktijdige edits — single editor per dossier (per ROLES-AND-RIGHTS §6.1). De namens-klant-banner moet niet blijven hangen wanneer de AM geen edit-rechten meer heeft. Forceer-uitstap is helder.

**Impact.**
- AM-doc design principle (Sectie 2 nieuw bullet)

**Bron.** Rik review 2026-05-06 (DC-AM-3 resolution).

---

### 2.4 Audit-trail PDF-export — simpele download

**Beslissing.** Per dossier kan de AM de tijdlijn als simpele PDF exporteren. Voor escalatie of toezicht-vragen.

**Rationale.** Toezichthouders (WAADI / SUWI) willen leesbare bewijsspoor. PDF is universeel; JSON-export is voor B2B-data-uitwisseling, niet voor toezicht.

**Impact.**
- AM-093a (Theme M Audit & dossier-tijdlijn)

**Bron.** Rik review 2026-05-06 (DC-AM-6 resolution).

---

### 2.5 HR-Admin HITL Unknown Bucket — admin-paneel + email

**Beslissing.** De HITL Unknown Bucket (Productconcept Appendix 1 stap D) wordt zichtbaar voor HR-Admin in een admin-paneel. HR-Admin krijgt een email-notificatie wanneer er nieuwe items in de bucket landen.

**Open punt.** UI-vorm van het admin-paneel — workshop W17 in AM-doc.

**Rationale.** Onbekende-bucket-items zijn lage-confidence AI-classificaties die menselijke validatie vereisen. HR-Admin is daarvoor het juiste niveau (heeft systeem-overzicht; AM heeft het te druk in de operatie).

**Impact.**
- Workshop W17 in AM-doc
- Productconcept Appendix 1 stap D blijft ongewijzigd qua principe; alleen UI-spec moet uitgewerkt worden.

**Bron.** Rik review 2026-05-06 (DC-AM-5 resolution).

---

## 3. Notification-policy update

### 3.1 Geen automatische klant-mails (notification-policy update)

**Beslissing.** De klant ontvangt **alleen transactionele system-mails**:
- Magic-link (login-mail)
- Password-reset (indien ooit toegevoegd)
- Account-bevestiging (initiële uitnodiging vanuit AM)

**Geen automatische mails meer voor:**
- Reminder na onafgemaakte (M-)AVP (was T+1 dag)
- Reminder na onbeantwoorde tekenverzoek (was T+7 dagen)
- Reminder na onbeantwoord document-verzoek (was T+7 dagen)

**In plaats daarvan:** alle reminder-events worden gerouteerd naar de AM, die per geval beslist of er een handmatige reminder uitgaat. De AM kan op elk moment "Stuur reminder nu" klikken om een handmatige reminder te versturen.

**Rationale.** Compliance-risico's en signalering-druk laag houden. AM blijft consistent in de regie. Voorkomt dat klanten Parify ervaren als spam-bron.

**Impact.**
- AM-051, AM-052, AM-097 (AM-doc)
- US-009, DC2, DC3 layer 3 (inlener-doc)
- v1.6.2-changeset §7 (Notification Engine update)
- v1.6.2-changeset Decided #21.

**Bron.** Rik review 2026-05-06 (notification-policy update — herziening van eerdere afspraken).

---

## 4. Status-vocabulaire

### 4.1 Klant-status-pillen als UI-truth

**Beslissing.** In zowel klant- als AM-UI worden vijf status-pillen gebruikt als zichtbare waarheid:
- **Bezig** — werk in uitvoering
- **Getekend** — formeel ondertekend
- **Akkoord via bron** — klant gaf akkoord per email / telefoon / etc., geen formele tekening
- **Stilzwijgend akkoord** — TM-override verleend zonder klant-respons
- **Gearchiveerd** — niet meer actief

Onderliggend leeft een rijker dev-enum + `acceptanceMethod` (`klant-tekening` / `mail-reply` / `andere-bron` / `tm-override`) — dat zit in een tooltip / detail-paneel voor de AM, niet in de hoofd-pill.

**Rationale.** Eén vocabulaire over de hele tafel; AM behoudt diagnostische diepte zonder dat het de hoofd-UI vervuilt. Klanten en AMs spreken dezelfde taal.

**Impact.**
- AM-doc §3.1 (statussen-tabel)
- Inlener-doc §2 statuses
- v1.6.2-changeset Decided #19.

**Bron.** Rik review 2026-05-06 + B5 namens-klant-post-completion-spec.

---

## 5. Open vragen (workshop-flagged)

Punten die in dit doc als "open" zijn gemarkeerd en in workshops moeten landen:

| # | Onderwerp | Workshop |
|---|---|---|
| W4 | TAP-procesflow (notificatie + SLA + auto-aanmaak) | TBD |
| W6 | Versioning + Diff-engine + cascade-statussen — architect-sessie met Imar | TBD |
| W12 | AVP-naam-aanpasbaarheid door AM | TBD |
| W13 | "Voltooid"-status — bewust verwijderd uit klant-vocabulaire? | TBD |
| W15 | Inlener-medewerker-document-flow detail (type-classificatie, AM-notificatie-vorm, privacy-impact) | TBD |
| W16 | Salaristabel-historie toggle "Toon historie" | TBD |
| W17 | HR-Admin HITL Unknown Bucket UI | TBD |

---

## 6. Wijzigingsproces voor dit doc

Wanneer een nieuwe ontwerpkeuze landt:

1. Voeg toe als nieuwe sectie onder de juiste hoofdcategorie (UI / Workflow / Notification / Status / Open).
2. Vul **Beslissing**, **Rationale**, **Impact** (welke stories of code-locatie) en **Bron** (datum + persoon).
3. Update zo nodig de companion-docs (AM-stories, inlener-stories, v1.6.x-changeset).
4. Markeer in Open vragen-tabel of er een workshop nodig is.

Niet alles hoort in dit doc — strategie hoort in Productconcept; deze supplement-spec is voor UI/workflow/process-niveau.

---

*Supplement v1.0 — 2026-05-06.*
