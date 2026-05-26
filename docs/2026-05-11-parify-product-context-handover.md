# Parify 2.0 product context handover

**Datum:** 2026-05-11  
**Doel:** compacte overdracht van de huidige product- en demo-context, zodat een nieuwe Codex/ChatGPT-sessie snel verder kan zonder de volledige chatgeschiedenis.

## 1. Kernbegrip Parify

Parify is geen traditioneel order-, HR- of personeelsportaal. Parify is de arbeidsvoorwaardenlaag voor gelijkwaardig belonen bij tijdelijke arbeid.

De kern is dat een uitzendkracht zoveel mogelijk gelijkwaardig wordt beloond aan een vergelijkbare vaste medewerker bij de inlener, inclusief relevante voordelen en secundaire arbeidsvoorwaarden. Parify helpt om die arbeidsvoorwaarden vast te leggen, te vertalen naar medewerker-specifieke beloningscomponenten, en achteraf bewijsbaar te maken.

De verantwoordelijkheid is gezamenlijk:

- Het uitzendbureau heeft een inspanningsverplichting om relevante arbeidsvoorwaardelijke informatie op te halen, vast te leggen en aantoonbaar te maken.
- De inlener is doorslaggevend voor de kwaliteit van de input, omdat de inlener weet welke voorwaarden gelden voor vergelijkbare vaste medewerkers.
- Parify faciliteert samenwerking en maakt zichtbaar waar input ontbreekt of waar de keten afhankelijk is van de inlener.
- Een minimale inputvorm is de SUGB: Standaard Uitvraag Gelijkwaardig Belonen.

De medewerker werkt niet in Parify. De medewerker raakt Parify alleen indirect via een TAP: Toelichting Arbeidsvoorwaardenprofiel. Een TAP kan op aanvraag worden gegenereerd en verstuurd, met een plek in de interface voor Team Managers en HR-Admins.

## 2. Kernobjecten en flow

De huidige grondflow:

1. Inlenerinput, SUGB en arbeidsvoorwaardendocumenten.
2. AVP op klantniveau.
3. M-AVP voor specifieke medewerker/plaatsing.
4. Componentenwijzer, automatisch gegenereerd op basis van een ingevulde M-AVP.
5. Beloningscomponenten/hoofdstukken als onderdeel van de Componentenwijzer.
6. Plaatsingsbevestiging uploaden om de plaatsing te koppelen en de startdatum te herkennen.
7. Actieve plaatsing, met activiteit, documenten, signalen en bewijs op aanvraag.
8. Uitdienst/sluiten van plaatsing wanneer dit extern of door HR-admin wordt gestart.

Belangrijke nuance:

- **Parify Docs** zijn documenten die in of door Parify zijn gegenereerd, zoals AVP, M-AVP, Componentenwijzer en TAP.
- **Uploads** zijn documenten die van buiten komen en in Parify worden toegevoegd, zoals CV, plaatsingsbevestiging, arbeidsovereenkomst en beoordelingsrapport.
- De plaatsingsbevestiging is een extern document dat de plaatsing terugbrengt in Parify: closing the loop.

## 3. Audit, logboek en bewijs

Audit is belangrijk, maar vooral als bewijs achteraf en wanneer iemand erom vraagt. Het logboek is geen primaire dagelijkse interface.

Ontwerpprincipe:

- Dagelijkse UI toont status, signalen, activiteit en documenten.
- Audit/logboek blijft beschikbaar via bewuste acties, zoals `Volledige tijdlijn`, `Tijdlijn als PDF` of `Download dossierpakket`.
- Niet alles moet maximaal transparant in de UI staan; de praktijk is weerbarstig.
- Bewijs moet wel reconstructeerbaar zijn bij escalatie, controle, discussie of toezicht.

Mogelijke output:

- Downloadbaar dossierpakket, mogelijk als zip.
- Tijdlijn/export als PDF.
- Auditregels achter een expliciete actie, niet voortdurend prominent in beeld.

## 4. Karim springboard als huidige basis

De gezamenlijke basis is de storyboard/mockup:

`file:///Users/macbookpro/Documents/Codex/2026-05-06/files-mentioned-by-the-user-2026/.superpowers/brainstorm/73040-1778080867/content/demo-aanpak-opties.html`

Belangrijk: als in gesprekken wordt verwezen naar "springboard", "eerdere ontwerp" of "Karim", wordt primair deze file bedoeld.

Huidige Karim-richting:

- Medewerkerpagina is intern springboard, geen medewerkerportaal.
- De pagina moet status, relevante activiteit, documenten en volgende logische handeling tonen.
- Fases blijven aanklikbaar, ook achteraf, zodat afgeronde eindstanden zichtbaar blijven.
- De actuele fase `3 - NU Actief` moet altijd duidelijk zichtbaar blijven, ook als je naar een eerdere fase klikt.
- Activiteit is een compacte lijst met datum, gebeurtenis en mogelijke actie.
- Geen `Recent/Aankomend` tabs meer in de Karim-pagina; aankomende notificaties verschijnen in de lijst wanneer relevant.
- Activiteit mag scrollbaar zijn om verticale ruimte te besparen.
- Plaatsing is in Fase 3 compacte context, niet het dominante blok.
- Dossiercentrum blijft in twee delen: Parify Docs en Uploads.
- Statuspills zoals `AVP getekend`, `M-AVP getekend`, `Componentenwijzer gereed`, `Plaatsingsbevestiging verwerkt` moeten als buttons voelen en naar relevante documenten of Dossiercentrum-context leiden.
- Detailpagina's hoeven nog niet gebouwd te worden; demo-toasts zijn voorlopig prima om te tonen dat een knop in de echte app naar een onderliggende pagina/document springt.
- Zwarte annotatieblokken met oranje nummers zijn ongewenst in deze versie.

## 5. Lifecycle voor Karim

De lifecycle is momenteel:

- **Fase 1: M-AVP**
  - Substatussen binnen dezelfde fase: M-AVP aangemaakt/verstuurd en M-AVP getekend.
  - Zodra M-AVP is getekend, ontstaat de Componentenwijzer automatisch.
  - Daarna gaat upload plaatsingsbevestiging open.

- **Fase 2: Plaatsingsbevestiging**
  - Plaatsingsbevestiging wordt handmatig geüpload.
  - Parify herkent startdatum en gegevens zoals uren/week.
  - Bij of na ingangsdatum wordt Fase 3 actief.

- **Fase 3: Nu actief geplaatst**
  - Karim is actief geplaatst bij ABC Metaal.
  - Activiteit/signalen staan bovenaan.
  - Plaatsing en documenten zijn compacte context.
  - Uitdienst kan vanuit deze fase worden gestart.

- **Fase 4: Uitdienst**
  - Label liever `Opstarten` dan `Opstartbaar`.
  - Uitdienst wordt meestal elders geregistreerd door HR-admin.
  - Onderdeel van de uitdiensttreding is het sluiten/uitzetten van de plaatsing in Parify.

## 6. Dashboardrichting

Dashboards moeten taakgericht zijn, maar niet worden omgebouwd tot een zware workflow engine.

Gewenste middenweg: light action/signals layer.

Niet alles wordt een formele taak met eigenaar, SLA en lifecycle. Dashboard en springboards kunnen werken met lichtere signalen:

- status
- recente gebeurtenis
- aankomend moment
- aanbevolen handeling
- notificatie
- bewijs/download op aanvraag

Dashboard is inhoudelijk: wat vraagt vandaag aandacht?

Voorgestelde bakken voor dashboards:

- Nu relevant
- Wacht op ander
- Aankomend
- Recent verwerkt

Maar op contextpagina's zoals Karim moet versnippering worden voorkomen. Daar kan Activiteit zelf de actieve laag zijn.

Per rol:

- AM: klanten, medewerkers, M-AVP, uploads, plaatsingen, opvolging.
- Team Manager: overrides, take-over, teamondersteuning, vastgelopen dossiers, TAP-generatie/versturen.
- HR-Admin: gebruikers, base values, HITL, uitdienst/sluiten plaatsing, systeemoverrides, TAP-generatie/versturen.
- Directie: read-only overzicht, trends, governance, geen actiedruk.

## 7. Navigatie en zoeken

Huidige app-demo-navigatie is niet leidend. Alleen de AVP Smart Form/assistent-route is actueel; de onderliggende dashboard/app-structuur wordt nu opnieuw ontworpen.

Richting:

- Taakgericht, maar zonder aparte hoofdnav `Acties`.
- Dashboard is de startplek voor aandacht/signalen.
- Klanten en Medewerkers zijn context/springboards.
- Dossiercentrum is de centrale plek voor documenten.
- Beheer/Audit afhankelijk van rol.

Zoeken is zeer belangrijk voor Parify 2.0 en moet prominent terugkomen, waarschijnlijk als globale zoekbalk bovenin bij TecqGroep. Dit is nog apart uit te werken. Het zoeken moet goed over documenten en dossiercontext heen kunnen zoeken.

## 8. Parry the Parrot

Parry is geen speelse chatbot op de voorgrond en geen gamification-mascotte. Parry is een rustige coach/signaalgever.

Parry kan:

- uitleggen waarom iets zichtbaar is;
- signaleren dat er een datum of relevant moment in een upload is gevonden;
- geruststellen dat geen actie nodig is;
- helpen bij lichte voortgang of empty states.

Voorbeeld:

> Parry vond in het beoordelingsrapport een opvolgmoment voor 1 juni 2026.

Light gamification mag subtiel:

- "Vandaag op orde"
- "3 van 5 opvolgingen verwerkt"
- positieve feedback na handeling
- geen ranking, scorebord of prestatiedruk

## 9. Belangrijke bestanden en demo's

Storyboards/scratch:

- `file:///Users/macbookpro/Documents/Codex/2026-05-06/files-mentioned-by-the-user-2026/.superpowers/brainstorm/73040-1778080867/content/demo-aanpak-opties.html`
- `file:///Users/macbookpro/Documents/Codex/2026-05-06/files-mentioned-by-the-user-2026/.superpowers/brainstorm/73040-1778080867/content/klant-aanpak-opties.html`
- `file:///Users/macbookpro/Documents/Codex/2026-05-06/files-mentioned-by-the-user-2026/.superpowers/brainstorm/73040-1778080867/content/interactive-demo.html`
- `file:///Users/macbookpro/Documents/Codex/2026-05-06/files-mentioned-by-the-user-2026/.superpowers/brainstorm/73040-1778080867/content/tecqgroep-dashboard-varianten.html`

Repo docs:

- `docs/Parify 2.0 Productconcept v1.6.2 - EN.pdf`
- `docs/2026-05-06-am-dashboard-user-stories.md`
- `docs/2026-05-07-tecqgroep-intern-user-stories.md`
- `docs/2026-05-07-mark-input-tiles-and-uploads.md`
- `docs/2026-05-06-mark-meeting-design-decisions.md`
- `docs/2026-05-03-notification-engine-audit-events.md`
- `docs/ROLES-AND-RIGHTS.md`

Repo code/data touched or relevant:

- `src/views/app/DashboardPage.vue`
- `src/views/app/MedewerkerDetailPage.vue`
- `src/views/app/KlantDetailPage.vue`
- `src/lib/medewerker-lifecycle.ts`
- `src/mock/medewerker-karim.ts`
- `src/mock/scenarios.ts`

## 10. Immediate next steps from current conversation

Continue in `demo-aanpak-opties.html`:

1. Make `Componentenwijzer gereed` use the same demo action/framing as `Componentenwijzer openen`.
2. Add a visible global search bar in the top bar; searching is a major Parify 2.0 capability and needs later deep-dive.
3. Add a `Ga naar dossiercentrum` pill/button at the right side of the Dossiercentrum module.
4. Clarify Dossiercentrum mental model:
   - current placement-related docs first;
   - broader Karim-related/all documents below or available through Dossiercentrum;
   - search across docs should be prominent later.
5. Change `Uitdienst` wording from `Opstartbaar` to `Opstarten`.
6. Make clicking `Uitdienst starten` in Fase 3 switch/open the Fase 4 panel.
7. Keep avoiding black numbered annotation blocks in this storyboard.

## 11. Working assumptions

- The current goal is still concept/storyboard clarity, not final production UI.
- We should not overbuild underlying document pages yet.
- Demo-toasts are acceptable for expected actions that are not implemented.
- Vertical efficiency matters: reduce headers, margins, repeated context, and large blocks where possible.
- Integrating this ground layer one-to-one into the actual Vue app is a later theme.

## 12. Latest decisions before context handover

These are the most recent decisions from the working session and should guide the next implementation pass in `demo-aanpak-opties.html`.

### AM-dashboard direction

- Add a new AM-dashboard scene before the Karim springboard.
- Use variant A: compact operational dashboard with a prominent system-change block and one broad attention list.
- Do **not** use the literal label `Werkvoorraad`; use `Nu doen` as the main section title.
- Dashboard sections:
  - `Nu doen`
  - `Wacht op klant`
  - `Documenten`
  - `Wijzigingen`
  - `Activiteit`
- `Recent verwerkt` should become `Activiteit`.
- `Wijzigingen` should be prominent, not hidden: CAO/indexation/systematic changes are important AM signals.
- Keep the dashboard broad but compact: represent many AM-story clusters as signals/entry points, not full modules.
- Use Rik + existing demo cases: ABC Metaal, Karim, Anouk, Bram, Nolian.
- `Wacht op klant` must include:
  - `Anouk - M-AVP niet geopend (sinds 24-4)`
  - `Nolian - AVP-mail geopend, geen reactie (sinds 22-4)`
- Parry is **not** the AI. Parry is only a helpful guide/helper. Avoid text like `Parry vond...`; use neutral system/information phrasing instead, with Parry only as helper if useful.

### Clean UI rules

- No fluff.
- No duplicate links/actions next to each other.
- No pills with information-for-information's-sake.
- If something looks clickable, it must do something.
- Prefer hover/mouseover explanations over visible explanatory text.
- Each row/card should have one clear primary action. Extra actions only when they are genuinely different.

### Karim springboard changes

- Rename active panel headings consistently:
  - `Activiteit Karim`
  - `Plaatsing Karim`
- Remove redundant detail copy such as:
  - `Plaatsingsbevestiging geüpload. De PDF is handmatig gekoppeld aan Karim en ABC Metaal.`
  - It already appears in activity.
- Remove `Herkenning bekijken`.
- Remove the explanatory `Alle Karim-documenten...` text block.
- Keep `Ga naar dossiercentrum`.
- `Componentenwijzer gereed` should perform the same demo action/framing as `Componentenwijzer openen`: open Componentenwijzer in Parify Docs.
- Avoid duplicate `Componentenwijzer openen` link if the pill already opens it.
- `Uitdienst` label should use `Opstarten`, not `Opstartbaar`.

### Dossiercentrum direction

- Dossiercentrum should become more table-like and detailed.
- It should show statuses and document metadata more clearly.
- Parify Docs = documents generated in/by Parify.
- Uploads = external documents uploaded into Parify.
- In Karim context, first show documents relevant to the current placement.
- Broader Karim documents, archive and search belong in Dossiercentrum.
- Hovering a document row should reveal an `Open` pill at the right side, overlaying/appearing over the row text area if needed.
- Opening a document should happen in a modal.
- Modal actions:
  - `Downloaden`
  - `Delen` (send/share with colleague by email)
  - `Archiveren`
- No delete action. Documents can be archived; archive lives in Dossiercentrum.

### Phase interaction model

- Clicking a phase tile cycles through its substatuses.
- For `1 M-AVP`:
  - first click shows `M-AVP aangemaakt/verstuurd`
  - second click shows `M-AVP getekend`
  - after signed, the next phase/field can become visually available/open.
- For `2 Plaatsingsbevestiging`:
  - first click shows upload status
  - second click shows startdatum recognized
  - then Fase 3 becomes active/available.
- `3 - NU Actief` must remain visually recognizable as the current real phase, even when viewing earlier/later phase details.
- Clicking `Uitdienst starten` in Fase 3 should switch/open Fase 4.

## 13. Prompt for a new session

Use this to continue in a fresh Codex/ChatGPT environment:

> Lees `/Users/macbookpro/DEV/v0-parify-2-0/docs/2026-05-11-parify-product-context-handover.md` volledig. Ga daarna verder in `file:///Users/macbookpro/Documents/Codex/2026-05-06/files-mentioned-by-the-user-2026/.superpowers/brainstorm/73040-1778080867/content/demo-aanpak-opties.html`. Implementeer eerst de AM-dashboard scene vóór Karim volgens sectie 12, en verfijn daarna Scene 2/Karim volgens dezelfde sectie. Houd de UI clean: geen fluff, geen dubbele links, alles wat klikbaar lijkt moet demo-light reageren met toast, phase switch of modal.
