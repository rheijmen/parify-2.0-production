# Smart Document Engine — Design Spec

> **Versie:** 2.0 (de v1-spec van 2026-04-09 is in mei 2026 opgeruimd; deze v2 is de canonieke spec)
> **Datum:** 2026-04-10
> **Auteur:** Rik Heijmen + Claude
> **Scope:** Twee upload-flows: (A) binnen AVP uitvraag wizard, (B) losse context-bewuste upload
> **Buiten scope:** Smart Form inhoudelijke vragen (Spec 2B), echte AI-integratie

---

## Context

De Smart Document Engine is het slimste onderdeel van Parify. Het is niet zomaar een upload-tool — het is een intake-punt dat documenten begrijpt, context herkent, en de klant begeleidt naar de juiste plek.

De engine werkt op 4 intelligentieniveaus:
1. **Wat is het?** — Documenttype herkenning (CAO, salaristabel, SUGB, pensioenregeling, etc.)
2. **Waar hoort het bij?** — Lopende AVP uitvraag? Getekend AVP? Medewerkerdossier?
3. **Wat zijn de gevolgen?** — Vervangt dit een bestaand document? Zijn er schalen/functies die overschreven worden?
4. **Hoe erg is het?** — Minor (automatisch, melding) vs Major (hertoetsing nodig, actie klant)

In de demo simuleren we dit met mock analyse. De UX is volledig uitgewerkt.

---

## Twee flows

### Flow A: Upload binnen AVP uitvraag wizard

De klant start een arbeidsvoorwaarden uitvraag (via email-link, dashboard, of sidebar). Dit is een stapsgewijze wizard — schoon, minimaal, één ding per scherm. De document upload en validatie zijn stappen in deze wizard.

### Flow B: Losse upload (sidebar "Document uploaden")

De klant uploadt een document buiten de AVP-wizard om. De engine is context-bewust: het detecteert lopende/getekende AVPs en medewerkerdossiers, en begeleidt de klant met suggesties.

---

## Flow A: AVP Uitvraag Wizard

Een fullscreen wizard met stap-indicator bovenaan ("Stap X van Y: titel") en navigatie onderaan ("← Vorige" links, "Volgende →" rechts).

### Stap 1: Introductie (modal)

Een modal met 3 slides die de klant voorbereidt. Elke slide heeft tekst en een "Volgende"/"Vorige" navigatie.

**Slide 1/3:**
> Om tot gelijke beloning te komen, maken wij op basis van jouw arbeidsvoorwaardendocumentatie een eerste overzicht van de arbeidsvoorwaarden. Zo vereenvoudigen wij de uitvraag.

**Slide 2/3:**
> Je controleert het arbeidsvoorwaardenoverzicht van jouw organisatie en vult dit waar nodig aan, zodat een compleet beeld van het arbeidsvoorwaardenprofiel ontstaat.

**Slide 3/3:**
> Zorg ervoor dat je alle arbeidsvoorwaardendocumentatie van jouw organisatie bij de hand hebt. Zoals bijvoorbeeld een CAO, pensioenregeling, personeelshandboek of salarishuis.

Na de modal: wizard start.

### Stap 2: Gegevens bevestigen

Pre-filled formulier:
- E-mailadres (PInput, pre-filled uit contactpersoon)
- Voornaam (PInput, pre-filled)
- Achternaam (PInput, pre-filled)

Titel: "Bevestig je gegevens"
Subtitel: "Controleer en bevestig hieronder je gegevens. Je kunt eventuele correcties aanbrengen voordat je verder gaat."

### Stap 3: Documenten uploaden

Titel: "Arbeidsvoorwaarden documentatie uploaden"
Subtitel: "Upload hier een ingevuld gelijkwaardig belonen formulier en alle arbeidsvoorwaarden documentatie van jouw organisatie, zodat we jouw informatie volledig conform regelgeving kunnen overnemen in de plaatsing."

**Upload zone:**
- PFileUpload component
- Ondersteunde formaten tekst: "PDF, DOCX, XLS, TXT, JPG, PNG bestanden tot 25MB per stuk"

**Geüploade bestanden (N):**
- Lijst onder de upload zone
- Per bestand: document-icoon + bestandsnaam + grootte + PButton "Verwijder" (secondary, echte knop — geen x)
- Bestanden zijn verwijderbaar

### Stap 4: Documenten controleren en valideren

Titel: "Documenten controleren en valideren"
Subtitel: "Controleer de hieronder geüploade arbeidsvoorwaarden documentatie. Selecteer het documenttype en voer een vervaldatum in (indien van toepassing)."

**Tabel:**
| Kolom | Inhoud |
|-------|--------|
| Document | Groen vinkje + bestandsnaam (truncated) + grootte |
| Type | PSelect dropdown (auto-detected, aanpasbaar door klant) |
| Vervaldatum | PInput/PDatePicker (auto-detected indien mogelijk, anders leeg) |
| Acties | PButton "Bevestigd" (primary/success) — togglet bevestigingsstatus |

Onder de tabel:
- PButton "Bevestig alles" (primary) — bevestigt alle documenten in één klik
- Teller rechts: "N of N documenten gevalideerd"

"Volgende →" is pas actief als alle documenten bevestigd zijn.

### Stap 5: AI analyseert de documenten

Gecentreerd scherm, geen sidebar-context nodig. Dit is een wachtscherm met voortgang.

**Layout (verticaal gecentreerd):**
- Titel: "AI analyseert de documenten..." (text-xl font-bold)
- Spinner animatie (cirkel)
- Status tekst: "Beleidscomponenten extraheren..." (verandert per fase)
- Voortgangsbalk (primary kleur, 0%→100%)
- Percentage: "54% Compleet"

**Checklist-stappen (onder de balk):**
Elke stap krijgt een status-icoon:
1. ✅ Inhoud ophalen en valideren (groen vinkje, groene achtergrond)
2. ✅ Arbeidsvoorwaarden elementen identificeren (groen vinkje, groene achtergrond)
3. 🔄 Analyse arbeidsvoorwaarden (spinner, neutrale achtergrond)
4. ○ Bevindingen worden verwerkt in smart form (grijs, wachtend)

**Na voltooiing (100%):**
- Alle stappen groen
- PButton "Ga door naar smart form" (primary) wordt actief — navigeert naar Smart Form (Spec 2B)

**Mock timing:**
- Stap 1: 0-25% (2 seconden)
- Stap 2: 25-50% (2 seconden)
- Stap 3: 50-85% (3 seconden)
- Stap 4: 85-100% (2 seconden)
- Totaal: ~9 seconden simulatie

### Wizard navigatie

- Stap-indicator bovenaan: "Stap X van Y: [titel]" + voortgangsbalk (primary kleur, vult tot percentage van stappen)
- Onderaan links: PButton "← Vorige" (secondary)
- Onderaan rechts: PButton "Volgende →" (primary)
- Bij stap 5 (analyse): geen navigatie — wachtscherm
- Na analyse: alleen "Ga door naar smart form"

---

## Flow B: Losse Upload (Context-bewust)

Bereikbaar via sidebar "Document uploaden". De pagina is context-bewust — het weet wat er in het systeem speelt.

### Context-detectie

Bij het laden van de pagina checkt de engine de dossier-status:

**Context 1 — Lopende AVP uitvraag (concept/in behandeling):**
Banner bovenaan de pagina:
- "U heeft een lopende arbeidsvoorwaarden uitvraag met N ontbrekende documenten."
- PButton "Ga naar uitvraag" (primary) — navigeert naar de AVP wizard
- PButton "Toch hier uploaden" (ghost) — verbergt de banner

**Context 2 — Geen lopende uitvraag:**
Geen banner, directe upload.

### Upload + Triage

**Upload zone:** Zelfde PFileUpload als in Flow A.

**Na upload — AI analyse + suggestie:**
Per document toont de engine een suggestiekaart:

```
[document-icoon] Salaristabel_2027.xlsx
Type: Salaristabel (dropdown aanpasbaar)

💡 Suggestie: Deze salaristabel verschilt van de huidige versie
   in uw getekend AVP (v1.2). Dit kan gevolgen hebben voor de
   arbeidsvoorwaarden van 3 medewerkers.

   [Start hertoetsing AVP]  [Alleen opslaan in dossier]
```

**Suggestie-typen:**

| Situatie | Suggestie |
|----------|-----------|
| Document past bij lopende AVP uitvraag | "Toevoegen aan lopende uitvraag?" + link |
| Document vervangt bestaand in getekend AVP | "Dit kan gevolgen hebben voor uw AVP. Start hertoetsing?" — impact indicator (Minor/Major) |
| Document is medewerker-specifiek | "Dit lijkt een persoonlijk document. Koppelen aan [medewerker]?" + dropdown |
| Document is nieuw type, geen match | "Opslaan in dossiercentrum als [type]?" + type dropdown |
| SUGB formulier gedetecteerd | "Wilt u een nieuwe arbeidsvoorwaarden uitvraag starten?" + link naar wizard |
| Document is oudere versie dan aanwezig | "Let op: er is al een nieuwere versie aanwezig ([bestandsnaam]). Toch opslaan?" |

**Per suggestie biedt de engine opties:**
- Primaire actie (PButton primary): de aanbevolen route
- Secundaire actie (PButton secondary): alternatief
- Altijd mogelijk: "Alleen opslaan in dossiercentrum" (PButton ghost)

### Impact-classificatie (bij getekend AVP)

Wanneer een document gevolgen heeft voor een getekend AVP:

**Minor** (automatisch verwerkbaar):
- Tekst: "Automatische aanpassing — geen actie vereist"
- PBadge "Minor" (info)
- Voorbeeld: correctie in een bedrag, tekstuele aanpassing

**Major** (hertoetsing nodig):
- Tekst: "Hertoetsing nodig — uw arbeidsvoorwaardenprofiel moet worden bijgewerkt"
- PBadge "Major" (warning)
- PButton "Start hertoetsing" → navigeert naar AVP wizard met bestaande data + nieuw document
- Voorbeeld: nieuw salarishuis, gewijzigde functieprofielen, nieuwe CAO

---

## Documenttypen en categorieën

(Ongewijzigd ten opzichte van v1 — zie eerdere spec voor complete lijst)

### Categorieën
| Categorie | Voorbeelden |
|-----------|-------------|
| Bron-document | SUGB formulier, CAO, personeelshandboek |
| Structuur-document | Salaristabel, functiehuis |
| Regeling | Pensioen, lease, thuiswerk, mobiliteit, bonus, aandelenplan, etc. |
| Individueel | Evaluatie, leasecontract, arbeidsovereenkomst |
| Onbekend | Gebruiker kiest |

### Bestandsformaten
PDF, gescande PDF (OCR), JSON, XLS/XLSX, DOCX, TXT, RTF, JPG, PNG, TIFF, CSV, ODS

---

## Technische integratie

### Hergebruik van bestaande code
- **Types** (domain.ts): AnalyzedDocument, DossierConcept, DetectedInfo, DocumentCategory, AnalysisStatus — blijven
- **Mock analyse** (document-analysis.ts): analyzeFileName() — blijft, wordt uitgebreid met context-suggesties
- **Pinia store** (document-engine.ts): blijft, wordt uitgebreid met dossier-status checks
- **PAnalysisProgress**: kan hergebruikt worden voor de Flow B analyse

### Wat verandert
- **UploadPage.vue**: compleet herschrijven naar Flow B (context-bewuste upload)
- **PDocumentCard.vue**: vereenvoudigen of verwijderen — wordt een tabelrij in Flow A, een suggestiekaart in Flow B
- **Nieuw**: AVP wizard pagina in portal (Flow A) — `/portal/avp/new` of als onderdeel van bestaande AvpOverviewPage

### Nieuwe componenten
- **PIntroModal.vue**: 3-slide introductie modal
- **PDocumentValidationTable.vue**: tabel met document, type dropdown, vervaldatum, bevestig-knop
- **PAnalysisScreen.vue**: gecentreerd wachtscherm met spinner, voortgangsbalk, checklist
- **PUploadSuggestion.vue**: suggestiekaart voor Flow B (document + type + suggestie + acties)

### Routes
```
/portal/avp/uitvraag         → AVP uitvraag wizard (Flow A) — nieuw
/portal/upload               → Losse upload (Flow B) — herschrijven
```

---

## Mock flow

### Flow A — AVP wizard
- Introductie modal: statische slides
- Gegevens: pre-filled uit mockClientContacts[0]
- Upload: bestanden worden in store opgeslagen
- Validatie: analyzeFileName() bepaalt type + vervaldatum
- Analyse: 9 seconden getimede animatie met 4 checklist-stappen
- "Ga door naar smart form" navigeert naar bestaande AVP wizard (tijdelijk)

### Flow B — Losse upload
- Context-banner: check of er een concept/in-behandeling AVP is in mock data
- Na upload: analyzeFileName() + dossier-status check bepaalt suggestie
- Suggesties zijn vooraf gemapped op bestandsnaam-patronen:
  - *salaris* + getekend AVP aanwezig → "Gevolgen voor AVP, start hertoetsing?"
  - *evaluatie*/*lease* → "Persoonlijk document, koppel aan medewerker"
  - *sugb* → "Nieuwe uitvraag starten?"
  - anders → "Opslaan in dossiercentrum"

---

## Design System Compliance

- Wizard: fullscreen pagina's, stap-indicator bovenaan (primary kleur progressiebalk)
- Navigatie: PButton "← Vorige" (secondary) links, PButton "Volgende →" (primary) rechts
- Tabel: PDataTable patroon (gray-50 header, border, hover states)
- Knoppen: ALLES PButton — "Verwijder" is een echte PButton secondary, geen x-icoon
- Badges: PBadge voor type-labels en impact-classificatie
- Dropdowns: PSelect voor documenttype
- Geen emoji's, geen custom kleuren, geen fluff-secties
- Analyse scherm: gecentreerd, clean, alleen spinner + balk + checklist

---

## Verificatie

### Flow A (AVP wizard)
1. Start AVP uitvraag → introductie modal met 3 slides
2. Gegevens bevestigen → pre-filled, wijzigbaar
3. Documenten uploaden → upload zone + lijst met "Verwijder" knoppen
4. Documenten valideren → tabel met type dropdown + vervaldatum + "Bevestigd" per rij + "Bevestig alles"
5. AI analyse → spinner + voortgangsbalk + checklist → "Ga door naar smart form"

### Flow B (losse upload)
6. Upload pagina toont context-banner als er lopende AVP is
7. Upload document → suggestiekaart verschijnt met juiste type + actie-opties
8. Salaristabel upload bij getekend AVP → "Gevolgen voor AVP" met impact-badge
9. Evaluatieverslag → "Koppel aan medewerker" suggestie
10. SUGB upload → "Start nieuwe uitvraag" suggestie
11. Alle componenten volgen design system
