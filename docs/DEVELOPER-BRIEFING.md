# Parify 2.0 — Developer Briefing

> **Laatste update:** 2026-05-04 (Assisted Route — AM vult AVP namens klant)
> **Dit is een levend document.** Het wordt bijgewerkt bij elke significante beslissing of richtsverandering.

---

## Wat is Parify?

Parify 2.0 is een compliance-engine voor **gelijkwaardige beloning** in de Nederlandse uitzendbranche. Per 1 juli 2026 moeten uitzendbureaus aantonen dat uitzendkrachten gelijkwaardig worden beloond (nieuwe CAO). Parify automatiseert dit proces.

**Kernbelofte:** Procesconformiteit — aantoonbaar het juiste proces gevolgd.

**Niet:** 100% correctheidsgarantie. Parify garandeert het proces, niet de inhoud.

## Wie gebruikt het?

### 6 rollen
| Rol | Wat doet ie | Hoe vaak |
|-----|-------------|----------|
| **Account Manager (AM)** | Dagelijks: AVPs opbouwen, klanten begeleiden, dossiers beheren | Dagelijks |
| **Klant (Inlener)** | Documenten aanleveren, AVP beoordelen/tekenen, M-AVP bevestigen | ~1x/jaar (AVP), per plaatsing (M-AVP) |
| **Manager** | Team-oversight, opvolgingsmonitor | Wekelijks |
| **Admin** | Gebruikersbeheer, systeemconfiguratie | Op verzoek |
| **Directie** | Strategisch overzicht (read-only) | Maandelijks |
| **Platform Admin** | SaaS-niveau tenant-beheer | Op verzoek |

### Twee klantmodi
- **Route A (coöperatief):** Klant logt in, uploadt documenten, doorloopt Smart Form, tekent. AM kan begeleiden.
- **Route B (niet-coöperatief):** AM doet alles namens klant. Klant krijgt tekenverzoek of eindrapport.
- **Switchen is altijd mogelijk.** De mogelijkheid is er; of de klant er gebruik van maakt is aan de klant.

## Architectuur-beslissingen

### Tech stack
- **Frontend:** Vue 3 + TypeScript + Tailwind CSS + Vite
- **State:** Pinia stores
- **Routing:** Vue Router met role-based guards
- **Iconen:** Lucide (lucide-vue-next)
- **Backend:** Kooboo (bestaand platform, 700+ dagelijkse gebruikers). Niet in deze demo.

### Data-model (vier lagen)
| Laag | Naam | Karakter | Wat zit erin |
|------|------|----------|--------------|
| 1 | Parify SETU | Immutable | SETU v2 standaard procesdata |
| 2 | Parify Addendum | Immutable | M-AVP extensies, proceslog |
| 3 | Operationeel | Mutable | Werkdata voor dagelijks gebruik |
| 4 | Configuratie | Mutable, versioned | Systeemgedrag per tenant |

### Tenant-structuur
- **TecqGroep** is de enige tenant (niet SaaS-ready, maar SaaS-voorbereid)
- Twee labels: **Maintec** (#ff8902 oranje) en **Tecforce** (#e63c31 rood)

## Design System — STRIKT

**Referentie:** `/DESIGN-SYSTEM.md` in de project root.

**Niet-onderhandelbare regels:**
- **Alleen design token kleuren.** primary (#1e397c), success, warning, danger, info. Geen custom kleuren.
- **Geen emoji's.** Alleen Lucide iconen.
- **Alle interactieve elementen zijn P-componenten.** PButton, PBadge, PSelect, PInput, etc. Geen plain `<button>` of `<span>` met cursor-pointer.
- **Sidebar is inklapbaar** (PSidebar). 64px collapsed, 256px expanded. Niet plotseling een vaste sidebar.
- **Uniforme secties.** Alle content-blokken gebruiken gray-50 achtergrond. Geen variatie in borders/outlines.
- **Avatar onderaan sidebar** met popover-menu (niet in topbar). Bevat: gegevens, rol, wissel van rol, uitloggen, beheerlinks (als admin).
- **Topbar:** titel is klantnaam (portaal) of "TecqGroep dashboard" (app). Font: text-lg font-semibold. Bevat: zoekbalk + notificatie-bel.

## De vijf-stappen dataflow

```
1. Gather & Analyse    → Documenten verzamelen, Smart Document Engine
2. Smart Form #1 (AVP) → Arbeidsvoorwaardenprofiel opbouwen per klant
3. Smart Form #2 (M-AVP) → Medewerker-specifiek: functie, schaal, trede
4. Componentenwijzer   → 45 salariscomponenten berekenen
5. Output & Docbeheer  → TAP rapport, proceslog, archief
```

## Smart Document Engine — De slimste plek

De engine is niet een simpele file-upload. Het is een **context-bewuste intake-pipeline**.

### Twee flows

**Flow A — Binnen AVP uitvraag wizard:**
Stapsgewijs: introductie modal (3 slides) → gegevens bevestigen → documenten uploaden → documenten valideren (tabel met type dropdown + vervaldatum + bevestig per rij) → AI analyse (spinner + checklist) → door naar Smart Form.

**Flow B — Losse upload (sidebar):**
Context-bewust. De engine weet:
- Is er een lopende AVP uitvraag? → banner + suggestie "Ga naar uitvraag"
- Is er een getekend AVP? → impact-analyse bij nieuw document
- Is het medewerker-specifiek? → "Koppel aan [medewerker]"

### 4 intelligentie-niveaus
1. **Wat is het?** — Type herkenning (CAO, salaristabel, SUGB, etc.)
2. **Waar hoort het bij?** — Lopende uitvraag? Getekend AVP? Medewerkerdossier?
3. **Wat zijn de gevolgen?** — Vervangt dit iets? Zijn er schalen die overschreven worden?
4. **Hoe erg is het?** — Minor (melding) vs Major (hertoetsing nodig)

### Later (echte integratie)
MistralOCR + Claude agent pipeline + business rules + diff engine. Nu: mock met filename-matching.

## Klant Portaal — Structuur

### Sidebar navigatie
- **Overzicht:** Dashboard, Arbeidsvoorwaardenprofiel, Medewerkers
- **Documenten:** Dossiercentrum, Document uploaden
- **Help & Contact:** onderaan
- **Avatar:** helemaal onderaan, popover met beheer-links (als admin)

### Dashboard — Inbox-model
Platte "Inbox" lijst + twee tegels (documenten uploaden, accountmanager). Geen KPI's, geen Smart Form banner, geen aparte meldingen-sectie, geen urgentie-kleuren. Alles wat je moet doen staat in de inbox. FYI-items worden niet aan klanten getoond — de Notification Engine is intern (AM/management).

Inbox-items: M-AVP tekenen, AVP update tekenen. Er kan altijd maar één AVP geldig zijn — geen "AVP uitvraag" als er al een update is. Documenten uploaden is een aparte tegel, geen inbox-item.

### Toon & aanspreekvorm
Het hele klantportaal gebruikt **je/jouw** (informeel). Geen "uw/u" — dat is te formeel voor deze doelgroep.

### Medewerkers
Tabel met zoeken/filteren. Klik → fullscreen **MedewerkerDetailPage** (`/portal/medewerkers/:id`) met header (naam, functie, plaatsingsdatum, M-AVP badge, actieknop) + 2-kolom grid: persoonsgegevens, plaatsingsbevestiging, persoonlijke documenten (links) en M-AVP, gebaseerd op AVP (rechts).

### Topbar in klantportaal
Geen notification bell. `hideNotifications` prop op PTopbar verbergt de bel + dropdown. Klanten krijgen geen AM-interne meldingen.

### Klant-rollen
- **Admin:** alles + contactpersonen/bedrijfsgegevens beheren
- **Tekenbevoegd:** alles behalve beheer
- **Alleen-bekijken:** lezen, geen acties

Minimaal 1 contactpersoon verplicht. Overdrachtsplicht bij vertrek.

## Versioning (AVP)

| Level | Wanneer | Klant-impact |
|-------|---------|-------------|
| **Major** | Structurele wijziging (nieuwe CAO, wetgeving) | Hertoetsing per M-AVP vereist |
| **Minor** | Toevoeging (nieuwe component, uitbreiding) | Bulk-goedkeuring mogelijk |
| **Patch** | Correctie (bedrag, percentage) | Automatisch, geen interactie |

## Wat is er gebouwd (status)

### Fase 1: Volledige demo (2026-04-09)
- 6 rollen met cheat login
- AM views: dashboard, klantbeheer, AVP wizard (5 stappen), M-AVP wizard (4 stappen), componentenwijzer (45 componenten), getekend, documenten
- Manager/Admin/Director/Platform Admin views
- 74 bestanden, 57 Vue componenten

### Fase 2: Klant Portaal Redesign (2026-04-09)
- Dashboard met actiepaneel + meldingen + AM contact
- Arbeidsvoorwaardenprofiel overzicht + archief
- Medewerkers tabel + SlideOver dossier
- Dossiercentrum, contactpersonen (CRUD), bedrijfsgegevens, help
- Avatar onderaan sidebar met popover-menu

### Fase 3: Smart Document Engine v1 → v2 (2026-04-09 → 2026-04-10)
- Types, mock analyse, Pinia store — technische basis (v1)
- v1 UploadPage verwijderd en herschreven naar v2 spec
- **Flow A (AVP uitvraag wizard):** 5-stappen wizard — PIntroModal (3 slides) → gegevens bevestigen → documenten uploaden (PFileUpload + verwijder) → PDocumentValidationTable (type dropdown, vervaldatum, bevestig per rij) → PAnalysisScreen (spinner, voortgangsbalk, 4-staps checklist, ~9 sec simulatie)
- **Flow B (context-bewuste losse upload):** Detecteert lopende AVP (banner + "Ga naar uitvraag"), smart suggesties via PUploadSuggestion (impact Major/Minor badge, medewerker-koppeling, hertoetsing-start)
- Nieuwe componenten: PIntroModal, PDocumentValidationTable, PAnalysisScreen, PUploadSuggestion
- Verwijderd: PDocumentCard (vervangen door PDocumentValidationTable + PUploadSuggestion)
- AvpOverviewPage "Aanpassen" knop gekoppeld aan `/portal/avp/uitvraag`

### Fase 4: Smart Document Analyse Flow (2026-04-11)
- **SUGB versie-detectie:** v1 (PDF) vs v2 (webformulier) met twee opties — extern via wijzerbelonen.nl of doorgaan binnen Parify
- **CAO herkenning:** Automatisch gedetecteerd uit SUGB (Metaal & Techniek), voorgeselecteerd + zoekfunctie, bevestigen laadt actuele gegevens in
- **Pensioen-check:** Ontbrekend document → upload, kies uit bekende (ABP, PFZW, PMT, etc.), of bevestig "geen pensioen" met checkbox
- **Laatste bevestiging:** Modal waarschuwt met klem om alle relevante documenten te uploaden vóór Smart Form
- **Dashboard actiekaart:** "Smart Form uitvraag staat klaar" met directe link naar wizard
- **Wizard uitgebreid:** 5 → 8 stappen (introductie, gegevens, upload, validatie, SUGB-check, CAO, pensioen, Smart Form)
- Nieuwe componenten: PSugbVersionCheck, PCaoConfirmation, PCaoSearch, PPensionCheck, PFinalConfirmationModal
- Referentie: [standaard-uitvraag.wijzerbelonen.nl](https://standaard-uitvraag.wijzerbelonen.nl/) — SETU v2.0 webformulier

### Fase 5: Medewerker Detail Page + Dashboard Inbox (2026-04-12)
- **Medewerker Detail Page:** Fullscreen pagina (`/portal/medewerkers/:id`) vervangt SlideOver. Header met terug-link, naam, functie, plaatsingsdatum, M-AVP badge. 2-kolom grid: persoonsgegevens, plaatsingsbevestiging, documenten (links) + M-AVP, gebaseerd op AVP (rechts). "Start M-AVP uitvraag" knop conditioneel.
- **Dashboard Inbox:** "Inbox" lijst (M-AVP tekenen, AVP tekenen) + twee tegels (documenten uploaden, accountmanager). Geen urgentie-kleuren, geen KPI's, geen Smart Form banner.
- **Wizard UX:** Document suggesties als platte bullet lists (benodigde + optionele). Disabled knoppen tonen hulpmelding bij klik i.p.v. niets doen. "Bevestig alles" disabled na bevestiging.
- **Toon:** Alle "uw/u" → "je/jouw" door het hele klantportaal.
- **Topbar:** Notification bell verborgen in klantportaal via `hideNotifications` prop. AM-interne meldingen niet meer zichtbaar voor klanten.
- **MedewerkersPage:** Navigeert naar detail page i.p.v. SlideOver. SlideOver code verwijderd.
- Nieuwe bestanden: MedewerkerDetailPage.vue
- Gewijzigd: PortalDashboardPage.vue, MedewerkersPage.vue, PTopbar.vue, PortalLayout.vue, client-portal.ts, router/index.ts

### Fase 6: Assisted Route — AM vult AVP namens klant (2026-05-04)

**Achtergrond.** Niet alle klanten zijn coöperatief. Voor "Route B" moet
de Account Manager het AVP volledig zelf kunnen samenstellen, in
naam van de klant, met dezelfde Smart Form-flow die de coöperatieve
klant zou doorlopen. Dit is **één unified flow**, geen tweede
parallelle wizard. De variatie zit in entry-/exit-stappen en in
visuele cues (oranje banner), niet in de vragen zelf.

#### Entry — `+ Nieuwe AVP-uitvraag` op AM-dashboard

Eén modal-wizard `PAvpCreationWizard` (`src/components/avp-create/`)
vervangt de oude losse modals (`PRouteChoiceModal`, `PDocsCheckModal`,
`PNamensKlantConfirmModal`, `PEmailTemplateModal`). Deze oude
componenten zijn nog aanwezig in de codebase maar niet meer
geïmporteerd vanuit `DashboardPage.vue` — kunnen later worden
opgeruimd.

**Wizard-stappen** (alles in één modal, vaste max-w-[830px], stabiele
hoogte `min-h-[440px] max-h-[calc(80vh-140px)]`):

1. **`company`** — Bedrijf zoeken via autocomplete op `mockCustomers`,
   of "+ Bedrijf toevoegen".
2. **`company-create`** — Naam, contactpersoon, e-mail (alleen bij
   nieuw bedrijf; voor 1b "bestaand bedrijf, AM toevoegen aan team"
   is in deze fase een **demo-skip**).
3. **`who-fills`** — "Klant vult Smart Form" of "Ik vul Smart Form".
4. **`have-docs`** (alleen bij Ik vul) — "Ja, ik kan starten" of
   "Nee, ik moet ze opvragen".
5. **`email-preview`** (bij Klant vult, of bij Nee opvragen) — Rich
   HTML Parify-mailtemplate inline gerenderd; placeholders als
   `[%clientContactName%]`, `[%clientCompanyName%]`, `[%url%]`,
   `[%name%]` worden later door de mail-engine vervangen.
6. **`confirm-switch`** (bij Ik vul + Ja) — "Je verlaat het TecqGroep
   dashboard. Je gaat door naar de klantomgeving van [klant]."

#### Store-aansluiting

`src/stores/smart-form.ts` heeft twee acties:

- `enterAssistentRoute(clientCompanyId)` → zet `flowMode = 'assistent'`
  en `clientCompanyId`. **Dit is de enige bron van waarheid** voor
  "AM vult namens klant" — geen query-param, geen ander signaal.
- `enterKlantRoute()` → zet `flowMode = 'klant'`, `clientCompanyId = null`.
  Aangeroepen door de oranje banner ("Terug naar TecqGroep").

#### Routing & guards

De AM (rol `'am'`) moet bij **klant-routes** komen — `/portal/...` —
omdat dit dezelfde Smart Form-pagina's zijn die de coöperatieve klant
gebruikt. We hebben in `src/router/index.ts` `'am'` toegevoegd aan:

- de `/portal` parent-`meta.roles`
- elke `/portal/smart-form/*` route-`meta.roles`

Andere `/portal/*` routes (dashboard, medewerkers, dossier) blijven
afgeschermd voor AM. De router-guard `requireRole` checkt parent +
child meta cumulatief; vandaar dat beide nodig zijn.

#### Layout & visuele cues

**`PortalLayout.vue`** detecteert `flowMode === 'assistent'` en doet:

- `PAssistentBanner` mounten — fixed top-0, oranje (`bg-warning`),
  witte tekst, "Je vult dit AVP in namens [klant]" links + "Terug
  naar TecqGroep"-link rechts.
- Sidebar en topbar (beide `position: fixed`) 36px omlaag schuiven
  via scoped CSS met `:deep()` selectors. Dit was de werkende
  oplossing — eerdere pogingen met `!important`-Tailwind-overrides
  faalden vanwege Vue scoping.
- Topbar-titel = klantnaam (uit `mockCustomers` via `clientCompanyId`).
- Customer-admin sidebar wordt getoond (Dashboard / AVP / Medewerkers /
  Documenten / etc.) — dezelfde als wat een echte klant ziet, want de
  AM **moet** die context zien.

**`AppLayout.vue`** (`/app/...`) kent géén oranje banner-logica meer.
Voorheen stonden er dubbele banner-checks; deze zijn opgeschoond.

**Bestaande `PAssistentBanner.vue`** is volledig herschreven (was
voorheen lichtblauw `sticky top-14` met een "Wissel"-knop; nu
oranje `fixed top-0` met een terug-link).

#### Smart Form — assistent-modus binnen Gather-fase

`SmartFormGatherPage.vue` heeft 8 stappen (intro / contact / upload /
valideren / SUGB / CAO / pensioen / analyse). De AM **slaat stap 0
(intro) en 1 (contactgegevens) over**:

```ts
if (smartForm.flowMode === 'assistent') {
  showIntro.value = false
  markCompleted(0); goToStep(1)
  markCompleted(1); goToStep(2)
}
```

De `useWizard`-guard `canNavigateTo(i)` staat alleen `i <= currentStep + 1`
of een `completedSteps`-jump toe. Daarom navigeren we expliciet
0 → 1 → 2 in plaats van direct naar 2 te springen.

`SmartFormPageRouter.vue` heeft een gather-redirect (zonder
`gatherCompleted` → terug naar `/gather`). Deze is uitgebreid: bij
`flowMode === 'assistent'` markeert hij `completeGather()` ipv te
redirecten, zodat de AM ook deeplinks naar `/p1..p15` kan volgen.

#### Eindscherm

`AvpReportPage.vue` toont in assistent-modus geen tekenkeuze-cards
meer (geen 3 routes "klant tekent / akkoord via bron / TM-override").
In plaats daarvan een vereenvoudigd "AVP-uitvraag voltooid" blok met
"Terug naar TecqGroep"-knop. **De drie tekenroutes worden verplaatst
naar het AM-dossier in TecqGroep**; daar kiest de AM later wat te doen
met het tekenverzoek.

#### Wat is bewust **niet** gedaan

- **Geen query-param `?route=assisted`.** Pinia-store is enige bron
  van waarheid. Bij hard refresh op een `/portal/...` URL valt
  `flowMode` terug op `'klant'` — voor demo onproblematisch. Voor
  productie: overweeg Pinia-persistence (`persist: true`).
- **Geen aparte `/app/avp-assistent/*` routes.** Die bestaan nog
  voor backwards-compat (springboard / devjump), maar de nieuwe
  unified flow gebruikt **alleen** `/portal/smart-form/*` voor zowel
  klant als AM.
- **Geen ROUTE-A vs ROUTE-B Smart Form-content.** De vragen zijn
  identiek. De variatie zit in entry (wizard-modal) en exit
  (eindscherm), niet in de vragen.

#### Kernbestanden

| Bestand | Wat |
|---|---|
| `src/components/avp-create/PAvpCreationWizard.vue` | Unified entry-modal (alle stappen) |
| `src/components/layout/PAssistentBanner.vue` | Oranje fixed-top banner |
| `src/layouts/PortalLayout.vue` | Mount banner + sidebar/topbar offset + customer-sidebar in assistent-modus |
| `src/layouts/AppLayout.vue` | Opgeschoond, geen banner-logica meer |
| `src/router/index.ts` | `'am'` toegevoegd aan `/portal` + `/portal/smart-form/*` meta-roles |
| `src/stores/smart-form.ts` | `enterAssistentRoute` + `enterKlantRoute` |
| `src/views/portal/SmartFormGatherPage.vue` | Intro/contact-stap skip in assistent-modus |
| `src/views/portal/SmartFormPageRouter.vue` | Gather-redirect aware van `flowMode` |
| `src/views/portal/AvpReportPage.vue` | Vereenvoudigd eindscherm in assistent-modus |
| `src/views/app/DashboardPage.vue` | Wizard-trigger + handlers |

#### Wat de developer moet weten

1. **`flowMode` is leidend.** Alle UI-variatie tussen klant en AM
   gebeurt op basis van `smartFormStore.flowMode`. Voeg geen tweede
   signaal toe.
2. **Zet `flowMode` altijd vóór de `router.push`.** Anders ziet de
   `PortalLayout` `flowMode === 'klant'` op het moment van mounten en
   blijft de banner weg.
3. **`PModal` heeft een nieuwe size:** `max-width="xxl"` → `max-w-[830px]`.
4. **Mock-customers** zitten in `src/stores/mock-data.ts → useMockDataStore.customers`.
   Demo-klant is `cust-abc-metaal` (`DEMO_CLIENT_COMPANY_ID` in
   `DashboardPage.vue`).
5. **Mail-template-placeholders.** De email-preview rendert nu inline
   in de wizard (rich HTML, niet plain string). Placeholders blijven
   `[%clientContactName%]` etc. — productie moet die door echte
   waarden vervangen vóór verzenden.
6. **Customer-admin sidebar** in `PortalLayout` is hardcoded
   (5 items, lucide-icons). Als de echte sidebar-structuur in
   `customerAdminSidebar` (auth-store) verandert, moet die hier
   meebewegen of geïmporteerd worden.

### Gepland
- **Spec 2B:** AVP Smart Form (inhoudelijke SUGB-vragen, salaristabel editor, tegenstrijdigheden)
- **Tekenroutes in TecqGroep-dossier:** Drie opties (klant tekent / akkoord via bron / TM-override) UI in AM-omgeving, na voltooien Smart Form via assistent-modus.
- **Bedrijf-1b-flow:** AM toevoegen aan bestaand bedrijfsteam (in `PAvpCreationWizard` nu demo-skipped).
- **Pinia-persistence:** Voor `flowMode` om hard-refresh-resilient te zijn.
- **Fix:** Responsive content verbeteren

## Specs

> Mei 2026: docs zijn opgeschoond — `superpowers/`-submap is opgeheven, alle specs staan nu plat in `docs/`. De `plans/`-submap (Claude-werkbestanden) en de v1-spec van Smart Document Engine zijn verwijderd; de v2-spec is hernoemd naar `2026-04-10-smart-document-engine.md` en is canoniek.

| Document | Status |
|----------|--------|
| `docs/2026-04-09-klant-portaal-redesign.md` | ✅ Geïmplementeerd |
| `docs/2026-04-10-smart-document-engine.md` | ✅ Geïmplementeerd (was v2) |
| `docs/2026-05-03-am-assistent-route-design.md` | 🚧 Deels geïmplementeerd — zie revisie 2026-05-04 (avond) |
| `docs/2026-05-03-notification-engine-audit-events.md` | 📋 Spec, nog niet geïmplementeerd |
| `docs/2026-05-03-salary-table-editor-redesign-design.md` | ✅ Geïmplementeerd |
| `docs/2026-05-04-namens-klant-post-completion.md` | 📋 Canonieke spec voor namens-klant post-P15 flow |
| `docs/archive/TECQGROEP-ALIGNMENT-DECK.md` | 📦 Gearchiveerd — sessie van eind april 2026 |
