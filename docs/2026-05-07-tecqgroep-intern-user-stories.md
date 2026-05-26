# Parify 2.0 — TecqGroep intern (Team Manager / HR-Admin / Directie)

## User stories — v0.2

> **Status:** discovery draft, tweede pass. Verwerkt: KISS-doorloop met Rik 2026-05-07, Owner-met-rust-bril, drie TODO's verplaatst naar aparte docs (SaaS-admin / ATS-integratie / v1→v2 migratie).
> **Audience:** TecqGroep-medewerkers binnen de holding/label-laag — Team Manager (per label), HR-Admin (holding), Directie (holding read-only). Owner = Directie qua functionaliteit; aparte Owner-rol blijft bestaan voor toekomstige Mark-vervanger maar heeft hier geen eigen story-blok meer.
> **Scope:** alles wat deze drie rollen doen in `/app/*` boven en naast de AM-werkomgeving. Inclusief team-aansturing, override-backstop, gebruikersbeheer, base values, plaatsing-status, verzekeringsmonitor, holding-KPIs, AVP-archiveren/verwijderen.
> **Out of scope (apart doc):**
> - **SaaS-laag boven de tenant** — Owner-platformrol, System Admin/Ninjible, Chinese wall, cost/revenue, tenant-administratie.
> - **ATS-integratie haalbaarheidsonderzoek** (Synergy, vendor-agnostic).
> - **v1 → v2 migratiebeleid** (data-inventaris, mapping, cutover).
> - Klant-portal (zie inlener-doc) en AM-dagdagelijkse operatie (zie AM-doc).

---

## 1. Bronnen & voortschrijdend inzicht

### 1.1 Geraadpleegde bronnen

| # | Bron | Versie / datum | Karakter |
|---|---|---|---|
| **B1** | ROLES-AND-RIGHTS.md | v0.2.0, 2026-05-04 | Target rolmodel, rechten-matrix, take-over- en override-flow |
| **B2** | 2026-05-06-am-dashboard-user-stories.md | v0.2, 2026-05-06 | AM-tegenhanger; veel TM/HR-stories sluiten hier op aan |
| **B3** | 2026-05-06-inlener-dashboard-user-stories.md | v0.5+, 2026-05-06 | Klant-zijde |
| **B4** | 2026-05-03-notification-engine-audit-events.md | 2026-05-03 | Audit-events + reminders |
| **B5** | 2026-05-04-namens-klant-post-completion.md | 2026-05-04 | Twee post-completion routes |
| **B6** | Productconcept v1.6 / v1.6.2 | 28 april 2026 + supplements | Strategische snapshot |
| **B7** | DEVELOPER-BRIEFING.md | levend, 2026-05-04 | Implementatie-overzicht |
| **B8** | Mark-meeting (Rik 2026-05-06) | mondeling | Strategy/UX-deltas |
| **B9** | KISS-doorloop chat (Rik 2026-05-07) | mondeling, vastgelegd in dit doc | Resolutie van W17–W28 + DC-INT-1 t/m -5 + AVP-delete-story + Owner-met-rust + tenant-drempels |

### 1.2 Werkprincipe

Bij conflict tussen bronnen: meest recente of meest specifieke wint. ROLES-AND-RIGHTS (B1) is leidend voor rechten-toewijzing. KISS-doorloop (B9) heeft v0.1-stories vereenvoudigd op meerdere punten.

### 1.3 Drie rollen, drie scopes

| Rol | Scope | Karakter | Frequentie |
|---|---|---|---|
| **Team Manager** | Eén label (Maintec **of** Tecforce) | Coachend, escalatie-eerste-lijn, override-keurder, take-over-bevoegd | Dagelijks |
| **HR-Admin** | Holding (beide labels) | Beheerder van mensen, base values, system-overrides, audit; backstop bij override; AVP-delete | Dagelijks-wekelijks |
| **Directie** | Holding (beide labels) | Read-only overzicht, KPIs, rapportage, governance | Wekelijks-maandelijks |

**Owner-rol** blijft als tenant-rol bestaan in B1 §2 (toekomstige Mark-vervanger / volgende-CEO), maar heeft in v0.2 geen eigen story-blok — functioneel 100% gelijk aan Directie. Owner-specifieke punten (Chinese wall, second-key, NL-query) zijn verhuisd naar fase-2 SaaS-admin-doc.

### 1.4 Resolutie-log v0.1 → v0.2

| ID v0.1 | Status v0.2 | Resolutie |
|---|---|---|
| W17 | Resolved | HR-Admin + Sys-Admin (fase-2) als eigenaar, wekelijkse batch, geen doorspeel-naar-AM, auto-apply uitgesteld tot post-launch |
| W18 | Resolved | Eén route — automatische mededeling Customer Admin, geen zacht/hard keuze |
| W19 | Resolved | 4u auto-release (tenant-configureerbaar), notificatie aan AM + TM achteraf |
| W20 | Resolved | Geen automatische trigger; AM-knop "Vraag aan HR-Admin" na 1 dag (configureerbaar), TM-knop "Doorspelen" altijd |
| W21 | Resolved | Direct-zwart + HR-export-knop voor persoonlijke notes/drafts |
| W22 | Resolved | Vlag op Actief, klant ziet vervanging, vervang-AM verplicht boven 3 werkdagen (configureerbaar) |
| W23 | Resolved | 30 dagen termijn (configureerbaar), klanten blijven bij nieuwe AM |
| W24 | Resolved | Suggereren (niet forceren), handmatig altijd mogelijk; haalbaarheidsdoc apart |
| W25 | Resolved | Geen personalisatie in v1 |
| W26 | Verplaatst | OWN-003 → fase-2 SaaS-admin-doc |
| W27 | Geschrapt | NL-query was te ambitieus voor v1 |
| W28 | Resolved | Mogelijk via HR-Admin met dubbele bevestiging; volledige historie mee; notificatie TM-oude + TM-nieuwe + HR-Admin |
| DC-INT-1 | Resolved | Last-write-wins met notificatie aan loser |
| DC-INT-2 | Naar Imar | Architect-sessie performance, geen Rik-input nodig |
| DC-INT-3 | Geschrapt | Geen "vraag-mij-iets"-knop voor Directie; mail/telefoon volstaat |
| DC-INT-4 | Verplaatst | Owner SaaS-laag URL-scheiding → fase-2 SaaS-admin-doc |
| DC-INT-5 | Resolved | Eerstelijn HR-Admin + TM; Owner/Directie zoveel mogelijk met rust |
| OWN-001..005 | Geschrapt | Owner = Directie qua functionaliteit; Owner-specifieke punten naar fase-2 |
| **NIEUW: AVP-archiveren / -verwijderen** | Toegevoegd | AM/TM kan archiveren (Gearchiveerd hergebruiken), HR-Admin/Sys-Admin kan permanent verwijderen |

### 1.5 Drie aparte docs (TODO, buiten scope dit doc)

- **fase-2 SaaS-admin-doc** — Owner-platformrol, Sys-Admin (Ninjible), Chinese wall, cost/revenue, tenants. Na september-go-live.
- **ATS-integratie haalbaarheidsonderzoek** — Synergy/Tigris/vendor-agnostic. Vóór september ruwe contouren.
- **v1 → v2 migratiebeleid** — René (operationeel) + Imar (technisch) + Rik. Vóór september ruwe contouren.

---

## 2. Design principles

### 2.1 Gedeeld met AM-doc (kort herhaald)

Voor de TecqGroep-interne rollen gelden alle AM-design-principes onverkort. Belangrijkste hier expliciet:

- **Werkomgeving, geen showcase.** TM en HR zitten hier dagelijks; dichtheid > luchtigheid.
- **Bron-trail is heilig.** Elke override, elke take-over, elke base-value-wijziging is auditbaar.
- **Geen automatische klant-mails.** Reminder-events worden gerouteerd naar AM (niet TM/HR).
- **Hogere lagen zien altijd alles wat lagere lagen zien.** Geen verborgen archieflaag.
- **Magic-link auth** voor alle rollen.

### 2.2 Nieuw / specifiek voor TM-HR-Directie

- **(TM) Coach, geen controleur.** Het TM-dashboard ondersteunt AMs, bewaakt ze niet. Geen "AM-prestatie-ranking" als default-view.
- **(TM) Take-over is uitzondering.** Standaard bewerkt de AM zijn eigen dossiers. **4u auto-release** valt take-over vanzelf weg — geen vergeten overdrachten.
- **(TM/HR) Override-goedkeuring is blocking by design.** Geen workaround-route. Maar: AM kan na 1 dag zelf "Vraag aan HR-Admin" doen, TM kan altijd "Doorspelen" naar HR-Admin. Geen automatische tijd-trigger.
- **(HR) Base values zijn één bron.** Inclusief alle tijdsdrempels — set-and-forget door Sys-Admin/Ninjible bij eerste setup.
- **(HR) Off-boarding is direct-zwart, persoonlijke data via export.** AM verlaat het bedrijf → toegang stopt. HR exporteert eventuele persoonlijke notes/drafts via export-knop.
- **(Directie / Owner) Read-only is letterlijk read-only.** Aparte UI-affordance: vergrendel-iconen, "schrijfbeschermd"-banner. Geen personalisatie in v1, vaste set KPIs.
- **(Directie / Owner) Effort-based KPIs over outcome-based KPIs.** Verzonden / geopend / gereageerd / verlopen.
- **(All) Cross-rol-zichtbaarheid van overdrachten is symmetrisch.** AM ziet dat TM heeft overgenomen; TM ziet dat AM weer heeft teruggenomen.
- **(B9) Onderlinge comms is first-class fallback.** Niet alles via systeem laten verlopen. Vragen als *"kun jij toelichten wat dit is?"* worden opgelost met mail of belletje. KISS.
- **(B9) "Owner / Directie zoveel mogelijk met rust."** Eerstelijn voor AM- of label-overstijgende zaken = HR-Admin + TM. Owner en Directie krijgen geen actieve notificaties; ze zien wat ze nodig hebben via wekelijkse rapportage en read-only audit.
- **(B9) "Contract op moment van tekenen."** Bij archivering van een AVP blijven gekoppelde M-AVPs actief tot ze zelf afgerond zijn. De AVP was geldig op het moment van tekenen; latere veranderingen veranderen niet het verleden. Major-changes via DIFF-engine zijn een aparte cascade — komt in W6 architect-sessie.
- **(B9) API-vriendelijke / integration-ready opzet.** Parify wordt nu al ontworpen met externe integraties (ATS) in gedachten. Plaatsing-events als first-class data, webhook-receivers, vendor-agnostic koppellaag. Detail-uitwerking per integratie in het haalbaarheidsdoc.
- **(B9) Tenant-configureerbare drempels.** Alle "X dagen / Y uur"-drempels zijn tenant-instellingen, niet hardcoded — bij eerste setup pre-loaded door Sys-Admin/Ninjible.

---

## 3. Terminology — uitbreiding

Verwijs voor de basis-statussen, object-types en flow-modi naar AM-doc §3. Onderstaande zijn aanvullingen specifiek voor de TecqGroep-interne rollen.

### 3.1 Override-queue statussen (TM- en HR-side)

| Status | Wanneer |
|---|---|
| **Aangevraagd** | AM heeft override-aanvraag ingediend |
| **In behandeling** | TM (of HR na doorspelen) heeft de aanvraag geopend |
| **Goedgekeurd** | TM/HR heeft akkoord gegeven; M-AVP gaat verder met status *Stilzwijgend akkoord* (klant-zicht) |
| **Afgewezen** | TM/HR heeft afgekeurd; AM krijgt feedback |
| **Doorgespeeld** | TM heeft aanvraag doorgespeeld naar HR-Admin (vakantie / niet-beschikbaar / te politiek) |
| **AM-escalatie** | AM heeft na 1 dag (configureerbaar) zelf "Vraag aan HR-Admin" gedaan |

### 3.2 Take-over states (dossier-niveau)

| State | Wie bewerkt? | Wie leest mee? | Banner |
|---|---|---|---|
| **AM bewerkt** (default) | AM | TM (RO) | – |
| **TM bewerkt (take-over actief)** | TM | AM (RO) | Oranje banner aan beide kanten + countdown tot auto-release |
| **TM bewerkt (assistent-modus binnen take-over)** | TM in flowMode === 'assistent' | AM (RO) | Oranje banner + namens-klant-banner gestapeld |

**Auto-release na 4 uur** (tenant-configureerbaar). AM en TM krijgen beide in-app notificatie achteraf. Geen vooraankondiging — autosave staat overal aan, dus geen risico op data-verlies.

Take-over kan niet gelijktijdig met assistent-modus van de AM zelf — als AM in assistent zit en TM neemt over, wordt AM uit de portal-view geforceerd terug naar `/app/dashboard`.

**Conflict bij gelijktijdig klikken op Bewerken:** last-write-wins. Loser krijgt notificatie *"Iemand anders heeft net het bewerken overgenomen — je hebt nu alleen-lezen toegang."* AM/TM kan altijd direct terugnemen / weer overnemen.

### 3.3 Gebruikersbeheer-states (HR-Admin)

| State | Betekenis |
|---|---|
| **Actief** | Gebruiker kan inloggen en is toegewezen aan label/team |
| **Actief + tijdelijk niet beschikbaar** | Vlag op Actief — vakantie / korte ziekte. Klant ziet tijdelijke vervanging in portal. Boven 3 werkdagen (configureerbaar) is een vervang-AM verplicht. |
| **Uitgenodigd** | Magic-link verzonden, nog niet eerste keer ingelogd |
| **Off-boarded** | Toegang ingetrokken (direct-zwart). Klanten gaan naar TM als orphan. HR kan persoonlijke notes/drafts exporteren namens vertrekkende AM. Off-boarding ongedaan-maken kan tot 30 dagen (configureerbaar); klanten blijven bij nieuwe AM, HR kan handmatig herverdelen. |

### 3.4 Base values

Centrale waardes die HR-Admin beheert (Sys-Admin levert pre-loaded bij setup):

- **CAO-versies** + salaristabel-templates
- **Pensioen-defaults**
- **Reminder-templates** + e-mail-tone-defaults
- **Notification-Engine-defaults** per tenant
- **Tijdsdrempels** (nieuwe categorie):
  - Take-over auto-release (default 4u)
  - AM-escalatie wachttermijn (default 1 dag)
  - Schorsing waarbij vervang-AM verplicht wordt (default 3 werkdagen)
  - Off-boarding ongedaan-maken-termijn (default 30 dagen)
- **Tenant-branding** + e-mail-templates per label

### 3.5 HITL Unknown Bucket

Componenten die de Componentenwijzer-pipeline (deterministisch + AI) niet kan classificeren landen in de Unknown Bucket. **HR-Admin** is primair eigenaar; **Sys-Admin** is secundair (fase-2 SaaS-admin-doc voor uitwerking). **TM** krijgt geen HITL-rechten. Wekelijkse batch-notificatie default. Doorspelen naar AM bestaat **niet** als systeem-functie — onderlinge comms (mail/belletje) buiten Parify om. Auto-apply boven X% confidence is **uitgesteld** tot post-launch — v1 begint met 100% handmatig, monitoren of 't volume rechtvaardigt.

### 3.6 AVP-lifecycle — archiveren vs verwijderen

| Actie | Wie? | Effect |
|---|---|---|
| **Archiveren** (= Gearchiveerd) | AM (eigen klanten) of TM (eigen team) | Geen nieuwe M-AVPs op deze AVP. Bestaande M-AVPs blijven actief tot zelf afgerond ("contract op moment van tekenen"). Archief blijft zichtbaar voor AM/TM/HR/Directie. |
| **Permanent verwijderen** | HR-Admin of Sys-Admin (fase-2 doc) | AVP-content gaat weg. Audit-event blijft permanent in log: *"AVP X is verwijderd op [datum] door [naam] om reden: [tekst]"*. Verplichte reden + dubbele bevestiging. Niet voor klant-AVG-erase; daarvoor komt later aparte flow. |

---

## 4. Profielen & rechten — TecqGroep-intern perspectief

Volledige matrix in ROLES-AND-RIGHTS §3. Hieronder de samenvatting met de capabilities die elk van deze drie rollen onderscheidt van de AM, plus de uitbreiding met AVP-delete.

### 4.1 Team Manager (label-scope)

Heeft alle AM-rechten op het eigen team **plus**:
- Override-aanvragen goedkeuren / afwijzen / doorspelen naar HR-Admin
- Take-over editing op dossier (single-editor, 4u auto-release)
- Klant herverdelen tussen AMs binnen eigen team (één route, automatische mededeling Customer Admin)
- Plaatsingen handmatig op actief/inactief zetten (binnen team)
- AVP archiveren (binnen team)
- Verzekeringsmonitor inzien
- Team-niveau dashboards en audit trail

Heeft **geen**:
- Cross-label inzicht of acties
- Base values bewerken
- TecqGroep-gebruikers aanmaken/verwijderen
- AVP permanent verwijderen
- HITL-bucket-rechten

### 4.2 HR-Admin (holding-scope)

Heeft alle TM-rechten op beide labels **plus**:
- TecqGroep-gebruikers beheren (aanmaken, off-boarden, rol toewijzen, schorsen)
- Off-boarding-export voor persoonlijke notes/drafts vertrekkende AM
- Base values bewerken (incl. tijdsdrempels)
- System-overrides (logged)
- Override-backstop (na doorspelen door TM, of na AM-escalatie)
- HITL Unknown Bucket beheren (primair eigenaar)
- Plaatsing-status handmatig overrulen
- Tenant-instellingen (notification defaults per tenant)
- AVP permanent verwijderen
- Cross-label klant-wisseling met dubbele bevestiging

### 4.3 Directie (holding-scope, read-only)

Ziet wat HR-Admin ziet, kan niets bewerken. Aparte UI-affordance: vergrendel-iconen, "schrijfbeschermd"-banner. KPI-dashboards en audit trail zijn first-class. **Geen personalisatie in v1** — vaste set KPIs voor iedereen. **Geen actieve notificaties** — alles via wekelijkse rapportage en read-only audit.

### 4.4 Owner

Functioneel 100% gelijk aan Directie in dit doc. Owner-rol blijft als tenant-rol in B1 §2 staan voor toekomstige Mark-vervanger / volgende-CEO. **Owner-specifieke punten** (Chinese wall, second-key, NL-query, governance) zijn verhuisd naar het fase-2 SaaS-admin-doc.

---

## 5. User stories

Drie genummerde blokken per rol. Owner heeft geen eigen blok in v0.2.

---

### 5.A Team Manager

#### A. Day-start & team-overzicht *(TM-001 – TM-005)*

- **TM-001.** Als TM wil ik via magic-link inloggen op `/app/dashboard`, zodat ik zonder wachtwoord toegang heb. *(B1 §12)*
- **TM-002.** Als TM wil ik op het dashboard zien hoeveel AVPs, M-AVPs en CWs in mijn team op actie wachten, gegroepeerd per AM en per wachtreden, zodat ik direct zie wie hulp kan gebruiken. *(B1 §10)*
- **TM-003.** Als TM wil ik een blok "Override-aanvragen openstaand" zien op het dashboard met aantal + oudste-aanvraag-datum, zodat ik AMs niet onnodig laat wachten.
- **TM-004.** Als TM wil ik een blok "Dossiers in editing-overdracht" zien met dossier-naam, AM-naam, sinds wanneer + countdown tot auto-release, zodat ik weet welke take-overs nog actief zijn.
- **TM-005.** Als TM wil ik dat lege blokken (0 items) verdwijnen, zodat het dashboard ademruimte heeft.

#### B. Team-aansturing & klant-toewijzing *(TM-006 – TM-010)*

- **TM-006.** Als TM wil ik een team-overzicht openen met per AM: aantal actieve klanten, openstaande acties, dossiers in *Bezig*, dossiers wachtend op klant, dossiers wachtend op TM, gemiddelde tijd-tot-akkoord. *(B1 §13.1, R6)*
- **TM-007.** Als TM wil ik een klant kunnen herverdelen van de ene AM naar de andere binnen mijn team, met verplichte reden (vrije tekst, min. 20 tekens). De Customer Admin krijgt automatisch een korte mededelings-mail *"Je nieuwe contactpersoon bij TecqGroep is [AM-B]"*. De wisseling wordt gelogd in AssignmentHistory. *(B1 R8 + §6.2 + W18 resolutie)*
- **TM-008.** Als TM wil ik bij elke herverdeling een dossier-snapshot vastgelegd zien — wie deed wat tot dit moment — zodat de nieuwe AM context inzichtelijk heeft. *(B1 §10 action snapshots)*
- **TM-009.** Als TM wil ik AMs binnen mijn team kunnen markeren als "tijdelijk niet beschikbaar" (vakantie, korte ziekte) zodat hun openstaande acties als wachtende-werk-verzamelplaats voor het team verschijnen. Boven 3 werkdagen (tenant-configureerbaar) is een vervang-AM verplicht. *(W22 resolutie)*
- **TM-010.** Als TM wil ik per klant zien wie historisch op het dossier heeft gewerkt (AM-wissels + take-overs), met datums en redenen. *(B1 §10 audit)*

#### C. Editing-overdracht (take-over) *(TM-011 – TM-015)*

- **TM-011.** Als TM wil ik vanuit de team-dossierlijst per dossier twee knoppen zien: **Bekijken** en **Bewerken**. *(B1 §6.1)*
- **TM-012.** Als TM bij klikken op **Bewerken** wil ik een bevestigings-modal — *"Je neemt tijdelijk de bewerkrechten over voor dit dossier. Accountmanager [Naam] kan alleen meelezen."* — zodat take-over nooit per ongeluk gebeurt. *(B1 §6.1)*
- **TM-013.** Als TM tijdens take-over wil ik een oranje sticky banner zien — *"Je bewerkt dit dossier. Accountmanager [Naam] heeft alleen-lezen toegang. Auto-release over [countdown]."* — met **Bewerkrechten teruggeven**-knop. *(B1 §6.1 + W19 resolutie)*
- **TM-014.** Als TM bij **4 uur** (tenant-configureerbaar) zonder activiteit wil ik dat de take-over automatisch terugvalt naar de AM, met in-app notificatie *"Take-over op klant X is automatisch teruggegeven"* aan zowel mij als de AM. *(W19 resolutie — wijzigt B1 §6.1: de "geen system-imposed lock-timeout"-regel vervalt)*
- **TM-015.** Als TM wil ik bij gelijktijdig klikken (AM en ik tegelijk op **Bewerken**) dat last-write-wins geldt en de loser direct een notificatie krijgt *"Iemand anders heeft net het bewerken overgenomen — je hebt nu alleen-lezen toegang"*. *(DC-INT-1 resolutie)*
- **TM-016.** Als TM bij take-over op een dossier waarin de AM in *flowMode === 'assistent'* zit, wil ik dat de AM automatisch terug naar `/app/dashboard` wordt geforceerd met notificatie. *(AM-doc DC-AM-3)*

#### D. Override-goedkeuringen *(TM-017 – TM-021)*

- **TM-017.** Als TM wil ik een dedicated overzicht `/app/override-approvals` openen met alle openstaande override-aanvragen binnen mijn team, sortering oudste-eerst.
- **TM-018.** Als TM wil ik per override-aanvraag in één scherm zien: AM-naam, klantnaam, dossiertype (AVP/M-AVP), aanvraag-tijdstip, AM-onderbouwing, automatisch ingevulde checklist (mail verzonden? klant geopend? reminder verstuurd? geen reactie X dagen?), bewijs-uploads, link naar dossier-tijdlijn. *(B1 §9.3 + AM-doc AM-059, AM-060)*
- **TM-019.** Als TM bij een override-aanvraag wil ik kunnen kiezen: **Goedkeuren** (met optionele notitie), **Afwijzen** (met verplichte feedback ≥ 30 tekens), of **Doorspelen naar HR-Admin** (met optionele toelichting), zodat ik de aanvraag ook kan delegeren als ik vakantie heb of de zaak te politiek vind voor mijn niveau. *(W20 resolutie)*
- **TM-020.** Als TM bij goedkeuring wil ik dat het systeem automatisch de M-AVP-status zet op "Niet ondertekend — doorgang via Teammanager-akkoord namens klant" (klant-zicht: *Stilzwijgend akkoord*) en de Componentenwijzer-pipeline ontgrendelt. *(B1 §9.3)*
- **TM-021.** Als TM wil ik kunnen zien welke override-beslissingen ik historisch heb genomen, met filter op klant, AM, datum, beslissing, zodat ik consistent ben in mijn lijn.

#### E. Permanente herverdeling — AM/TM off-boarding *(TM-022 – TM-024)*

- **TM-022.** Als TM wil ik een notificatie ontvangen wanneer HR-Admin een AM in mijn team off-boardt, met automatische orphan-toewijzing van alle klanten van die AM aan mij. *(B1 §6.2)*
- **TM-023.** Als TM met orphan-klanten wil ik een dedicated "Te verdelen"-blok op het dashboard zien met aantal klanten + uiterste verdeel-datum (configureerbaar), inclusief bulk-toewijs-tool met preview, zodat ik niet één-voor-één hoef te klikken.
- **TM-024.** Als TM zelf op vakantie ga wil ik mijn team aanwijzen aan een collega-TM via HR-Admin (ik kan het zelf niet, alleen aanvragen). *(B1 §6.2)*

#### F. Verzekeringsmonitor *(TM-025 – TM-027)*

- **TM-025.** Als TM wil ik in `/app/verzekeringen` een overzicht zien van alle plaatsingen waar een verzekering of regeling op moet aansluiten (pensioen, ZW, WGA), met status per plaatsing.
- **TM-026.** Als TM wil ik filteren op AM, klant, plaatsing-fase, ontbrekende-data, zodat ik snel naar discrepanties kan navigeren.
- **TM-027.** Als TM wil ik bij een ontbrekende-of-conflicterende-data-alert direct kunnen doorklikken naar het dossier, zodat ik óf de AM aanstuur óf zelf via take-over corrigeer.

#### G. Team-KPIs & rapportage *(TM-028 – TM-031)*

- **TM-028.** Als TM wil ik effort-based KPIs op het dashboard zien — aantal AVPs verzonden, geopend, gereageerd, verlopen — per AM en per team, met week-over-week trend. *(B1 §15 punt 7)*
- **TM-029.** Als TM wil ik een KPI-blok "Override-rate" — aantal override-aanvragen / aantal verzonden M-AVPs — als gezondheidsindicator van de processen.
- **TM-030.** Als TM wil ik een KPI-blok "Tijd-tot-akkoord" met mediaan en p90.
- **TM-031.** Als TM wil ik per maand een geautomatiseerde samenvatting kunnen genereren als simpele PDF, zodat ik 'm intern kan delen of aan HR-Admin sturen voor de holding-rapportage. *(uitbreiding van AM-093a)*

#### H. AVP-lifecycle (archiveren) *(TM-032)*

- **TM-032.** Als TM wil ik een AVP binnen mijn team kunnen archiveren wanneer 'm verouderd is of incorrect — geen nieuwe M-AVPs er op mogelijk, bestaande blijven actief tot ze zelf afgerond zijn. Archivering vereist een korte reden (≥ 20 tekens) en wordt gelogd. *(B9 AVP-delete-story, contract-op-moment-van-tekenen-principe)*

#### I. Team-niveau audit *(TM-033 – TM-034)*

- **TM-033.** Als TM wil ik audit-events filteren op mijn team, type (override, take-over, herverdeling, klant-actie, archivering), AM en periode, zodat ik bij escalatie het bewijsspoor reconstrueer.
- **TM-034.** Als TM wil ik immutable audit-events kunnen exporteren als simpele PDF voor escalatie of gesprek met HR. *(AM-093a-stijl)*

---

### 5.B HR-Admin

#### A. Day-start & holding-overzicht *(HR-001 – HR-003)*

- **HR-001.** Als HR-Admin wil ik via magic-link inloggen op `/app/dashboard`, met een holding-view die beide labels samenvoegt. *(B1 §11)*
- **HR-002.** Als HR-Admin wil ik op het dashboard zien hoeveel openstaande acties er zijn op holding-niveau, gegroepeerd per type (override-backstop, off-boarding, base-value-conflict, HITL-bucket-items, AM-escalaties).
- **HR-003.** Als HR-Admin wil ik kunnen schakelen tussen holding-view en label-view (Maintec / Tecforce) zodat ik per label kan inzoomen zonder een aparte rol te hoeven zijn.

#### B. Gebruikersbeheer (TecqGroep medewerkers) *(HR-004 – HR-011)*

- **HR-004.** Als HR-Admin wil ik in `/app/gebruikersbeheer` alle TecqGroep-gebruikers zien (Owner, Directie, HR-Admin, TM, AM) — niet de klant-gebruikers — met label, rol, status (actief / actief+tijdelijk-niet-beschikbaar / uitgenodigd / off-boarded), laatste login. *(B1 §4)*
- **HR-005.** Als HR-Admin wil ik een nieuwe gebruiker aanmaken met velden: naam, e-mail, label (of holding voor HR/Directie/Owner), rol, team (voor AM). Magic-link wordt automatisch verstuurd. *(B1 §13.1 voorbeelden)*
- **HR-006.** Als HR-Admin wil ik een gebruiker van rol kunnen wisselen (bv. AM → TM bij promotie) met automatische herverdeling van diens klanten. *(B1 §6.2)*
- **HR-007.** Als HR-Admin wil ik een AM **direct-zwart** off-boarden via een geleide flow: (1) markeren als off-boarded, (2) klanten automatisch naar TM als orphan, (3) optioneel een persoonlijke-notes/drafts-export-knop voor de vertrekkende AM, (4) bevestiging dat alle dossiers nieuwe eigenaar hebben. Pas na stap 4 sluit de flow. *(W21 resolutie — KISS)*
- **HR-008.** Als HR-Admin wil ik bij off-boarding voor een vertrekkende AM een **export-knop** hebben die diens persoonlijke notes en drafts (mits niet-klant-gevoelig) als ZIP/PDF aanlevert, zodat de AM zijn eigen werk kan meenemen zonder dat 'ie nog in Parify hoeft. *(W21 resolutie — vervangt de wachttermijn)*
- **HR-009.** Als HR-Admin wil ik een off-boarded AM tot **30 dagen** later (tenant-configureerbaar) kunnen heractiveren wanneer 'ie toch terugkomt. Klanten gaan **niet automatisch** terug — ik kan handmatig herverdelen waar gewenst. *(W23 resolutie)*
- **HR-010.** Als HR-Admin wil ik bij off-boarding van een TM zelf de orphan-AMs handmatig aan een andere TM toewijzen, zodat de team-laag continu blijft. *(B1 §6.2)*
- **HR-011.** Als HR-Admin wil ik bij gebruikers-aanmaak of rol-wissel de exacte set rechten kunnen previewen voordat ik bevestig (welke routes / welke acties / welke scope), zodat ik geen rol verkeerd toeken. *(B1 §3 matrix)*
- **HR-012.** Als HR-Admin wil ik bij elke gebruikersmutatie automatisch een audit-event vastgelegd zien (wie, wanneer, oude/nieuwe waarde, reden). *(B1 §14)*

#### C. Override-backstop *(HR-013 – HR-014)*

- **HR-013.** Als HR-Admin wil ik in `/app/override-approvals` ook overrides zien die naar mij **doorgespeeld** zijn door een TM (W20 — TM-knop "Doorspelen") **of** waar de AM zelf na 1 dag (configureerbaar) "Vraag aan HR-Admin" heeft gedaan. De queue vult zich uitsluitend via deze twee routes — geen automatische tijd-trigger.
- **HR-014.** Als HR-Admin bij een backstop-override wil ik dezelfde modal-flow als de TM, plus expliciete logging van de route ("doorgespeeld door TM [naam]" / "AM-escalatie na X dagen") in het audit-event. *(B1 §14)*

#### D. Base values & instellingen *(HR-015 – HR-021)*

- **HR-015.** Als HR-Admin wil ik in `/app/instellingen` een overzicht zien van alle base values, gegroepeerd op categorie: CAO-versies, salaristabel-templates, pensioen-defaults, reminder-templates, e-mail-tone-defaults, Notification-Engine-defaults, **Tijdsdrempels**, tenant-branding.
- **HR-016.** Als HR-Admin wil ik onder **Tijdsdrempels** specifiek kunnen instellen: take-over auto-release (default 4u), AM-escalatie-wachttermijn (default 1 dag), schorsing waarbij vervang-AM verplicht wordt (default 3 werkdagen), off-boarding ongedaan-maken-termijn (default 30 dagen). *(B9 — set-and-forget door Sys-Admin/Ninjible bij setup, daarna door HR-Admin aanpasbaar)*
- **HR-017.** Als HR-Admin wil ik een base value bewerken met preview-effect: *"Deze wijziging raakt X dossiers / Y AMs / Z klanten — bevestigen?"* voordat ik save. *(prevent silent breakage)*
- **HR-018.** Als HR-Admin wil ik per base value een versie-historie zien (wie heeft wanneer wat gewijzigd) zodat regressies traceerbaar zijn.
- **HR-019.** Als HR-Admin wil ik notification-defaults per tenant bewerken (reminder-window, AM-routing-regels) maar niet per AM. AM kan defaults niet zelf overrulen. *(B1 §3 matrix)*
- **HR-020.** Als HR-Admin wil ik bij CAO-versie-updates een gestandaardiseerde flow doorlopen — uploaden, valideren, koppelen aan klanten, change-event triggeren — zodat het CCE-blok bij AM (zie AM-doc §O) goed gevuld wordt.
- **HR-021.** Als HR-Admin wil ik reminder-templates en e-mail-tone-defaults editen met live-preview en variantie-selector ("standaard / vriendelijk / dringend") zodat AM het type kan kiezen bij verzending.

#### E. HITL Unknown Bucket UI *(HR-022 – HR-025)*

> Workshop W17 was open in v0.1 — KISS-doorloop B9 heeft voorlopige resolutie:
> HR-Admin (primair) + Sys-Admin (secundair, fase-2 doc). Geen TM-rechten. Wekelijkse batch. Doorspeel-naar-AM bestaat niet als systeem-functie — onderlinge comms via mail/belletje. Auto-apply uitgesteld tot post-launch.

- **HR-022.** Als HR-Admin wil ik in `/app/hitl-bucket` een lijst zien van componenten die de mapping-pipeline niet kon classificeren, met klant, M-AVP, component-omschrijving, gedetecteerde context, voorgestelde categorie van de AI (met confidence).
- **HR-023.** Als HR-Admin wil ik per HITL-item kunnen kiezen: *toewijzen aan bestaande mapping* / *nieuwe mapping aanmaken* / *als uitzondering markeren*. (De optie "doorspelen naar AM" bestaat niet — dat regel ik via mailtje of belletje als ik context nodig heb. *B9 resolutie*)
- **HR-024.** Als HR-Admin wil ik een **wekelijkse batch-notificatie** ontvangen met alle nieuwe HITL-items (configureerbaar naar dagelijks of per-item als de volume daar om vraagt).
- **HR-025.** Als HR-Admin wil ik bij een nieuwe-mapping-aanmaak de pipeline-update direct doorzetten zodat toekomstige soortgelijke componenten niet meer in de bucket landen.

#### F. Audit trail (holding) *(HR-026 – HR-028)*

- **HR-026.** Als HR-Admin wil ik in `/app/audit-trail` een holding-breed overzicht openen, filterbaar op label, rol, gebruiker, type-event (incl. archivering en delete), klant, periode.
- **HR-027.** Als HR-Admin wil ik audit-events bulk-exporteren naar CSV of PDF voor compliance-audits of intern-onderzoek.
- **HR-028.** Als HR-Admin wil ik per audit-event de impact-radius zien — welke andere events hangen hiermee samen (bijv. take-over → bewerk-events → override-aanvraag) — als causale keten.

#### G. Plaatsing-status handmatig overrulen *(HR-029 – HR-031)*

- **HR-029.** Als HR-Admin wil ik bij plaatsingen waar de plaatsingsbevestiging onduidelijk is (geen heldere datum, missende handtekening) handmatig de actief/inactief-status kunnen zetten, met verplichte reden en bron-vermelding (e-mail-screenshot, telefoon-notitie, gesprek). *(B1 §7)*
- **HR-030.** Als HR-Admin wil ik bij uit-dienst-melding via out-of-band-route (geen ATS-integratie nog) de medewerker handmatig op uit-dienst kunnen zetten, met cascade naar dossier-archivering. *(B1 §7)*
- **HR-031.** Als HR-Admin wil ik na ATS-integratie (zie haalbaarheidsdoc, TODO) ATS-events als **suggesties** zien die ik bevestig of overrul — niet als forceringen. Handmatig overrulen blijft altijd mogelijk. *(W24 resolutie + ATS-integratie haalbaarheidsdoc)*

#### H. Tenant-instellingen & system-overrides *(HR-032 – HR-034)*

- **HR-032.** Als HR-Admin wil ik per tenant (Maintec / Tecforce) aparte branding, e-mail-templates en notification-defaults kunnen instellen, zodat de twee labels eigen identiteit houden. *(B1 R10)*
- **HR-033.** Als HR-Admin wil ik bij uitzonderlijke gevallen een system-override kunnen uitvoeren (bijv. archief openen, status forceren, dossier ontkoppelen) — altijd met verplichte reden, dubbele bevestiging en audit-event "system-override". *(B1 §3 matrix)*
- **HR-034.** Als HR-Admin wil ik een "system-override"-rapportage zien (welke overrides heb ik wanneer en waarom uitgevoerd), zodat directie inzicht heeft in hoe vaak we op deze knop drukken.

#### I. AVP-lifecycle (permanent verwijderen) *(HR-035 – HR-036)*

- **HR-035.** Als HR-Admin wil ik een gearchiveerde AVP **permanent kunnen verwijderen**, met verplichte reden (≥ 30 tekens) en dubbele bevestiging. De AVP-content gaat weg; het audit-event blijft permanent in de log staan: *"AVP X is verwijderd op [datum] door [naam] om reden: [tekst]"*. *(B9 AVP-delete-story)*
- **HR-036.** Als HR-Admin wil ik bij AVP-permanent-delete een impact-check krijgen: zijn er nog actieve M-AVPs op deze AVP? Zo ja, blokkeer de delete tot die zelf afgerond of gemigreerd zijn (consistent met "contract op moment van tekenen"-principe). *(B9)*

#### J. Cross-label klant-wisseling *(HR-037)*

- **HR-037.** Als HR-Admin wil ik cross-label klant-wisseling (Maintec ↔ Tecforce) kunnen uitvoeren met expliciete waarschuwing dat dit normaal niet voorkomt en met dubbele bevestiging. Volledige dossier-historie gaat mee. Notificatie naar TM-oude + TM-nieuwe + HR-Admin (mezelf). *(W28 resolutie — Owner eruit op grond van Q15 / Owner-met-rust)*

---

### 5.C Directie (en Owner — zelfde stories)

#### A. Holding KPI dashboard *(DIR-001 – DIR-007)*

- **DIR-001.** Als directielid wil ik via magic-link inloggen op een read-only `/app/dashboard` met holding-overzicht en duidelijke "alleen-lezen"-banner, zodat ik nooit per ongeluk iets bewerk.
- **DIR-002.** Als directielid wil ik op het dashboard de top-line zien: aantal actieve klanten, aantal actieve plaatsingen, aantal AVPs in *Bezig*, aantal in *Getekend* binnen het lopende jaar, override-rate (%), per label.
- **DIR-003.** Als directielid wil ik een trend-grafiek zien over de laatste 12 maanden — verzonden / geopend / gereageerd / verlopen — zodat ik de gezondheid van het proces in de tijd kan volgen. *(effort-based, niet outcome-based)*
- **DIR-004.** Als directielid wil ik een vergelijking tussen labels (Maintec vs Tecforce) op dezelfde KPIs, met absoluut én relatief.
- **DIR-005.** Als directielid wil ik een "Time-to-akkoord" KPI met mediaan + p90 + p95, per label en holding, met trend.
- **DIR-006.** Als directielid wil ik een blok "Systematische veranderingen" zien met aantal change-events per kwartaal en hoeveel klanten geraakt zijn.
- **DIR-007.** Als directielid wil ik een blok "Override-rate" zien per label en gemiddelde turnaround-tijd van TM-goedkeuringen, zodat ik zie of de AMs blocking gehinderd worden. *(geen actieve notificatie hierop — alleen rapportage; W15 / Owner-met-rust)*

> **Geen personalisatie in v1.** Vaste set KPI-blokken voor alle directieleden + Owner. *(W25 resolutie)*

#### B. Trend & rapportage *(DIR-008 – DIR-011)*

- **DIR-008.** Als directielid wil ik een wekelijks gegenereerde holding-rapportage als PDF kunnen downloaden, zodat ik 'm in board-stukken kan opnemen.
- **DIR-009.** Als directielid wil ik per kwartaal een rapportage met de zes belangrijkste change-events, hun impact-radius en hoe TecqGroep heeft gereageerd. *(governance-doel)*
- **DIR-010.** Als directielid wil ik een audit-trail-rapportage met aantal overrides, aantal system-overrides door HR-Admin, aantal handmatige plaatsing-correcties — zodat ik signalen krijg over operationele afwijkingen.
- **DIR-011.** Als directielid wil ik over een willekeurige periode rapportages kunnen genereren (custom date-range), zodat ik bij specifieke vragen niet hoef te wachten op de standaard-cyclus.

#### C. Verzekeringsmonitor (read-only) *(DIR-012 – DIR-014)*

- **DIR-012.** Als directielid wil ik in de verzekeringsmonitor het holding-overzicht zien — totale ontbrekende-data-rate, per label, met trend.
- **DIR-013.** Als directielid wil ik per categorie (pensioen, ZW, WGA) zien hoeveel plaatsingen incompleet zijn en wat de gemiddelde tijd-tot-completeren is.
- **DIR-014.** Als directielid wil ik op de verzekeringsmonitor doorklikken naar een specifieke klant of plaatsing — read-only — zodat ik bij anekdotisch onderzoek tot details kan, zonder iets te kunnen wijzigen.

#### D. Audit trail (read-only) *(DIR-015 – DIR-017)*

- **DIR-015.** Als directielid wil ik audit-events op holding-niveau bekijken, gefilterd op type, rol, periode, zonder zelf te kunnen wijzigen.
- **DIR-016.** Als directielid wil ik bij een specifiek dossier de volledige tijdlijn kunnen openen, zonder enige bewerk-mogelijkheid.
- **DIR-017.** Als directielid wil ik audit-export naar PDF / CSV — voor board-rapportage of governance-audit — zonder dat HR-Admin daarvoor specifiek hoeft te draaien.

#### E. Read-only-houding bewaken *(DIR-018 – DIR-019)*

- **DIR-018.** Als directielid wil ik op elke pagina een vergrendel-icoon op alle bewerkbare velden zien plus een "Schrijfbeschermd"-banner bovenaan, zodat de read-only-modus visueel onmiskenbaar is.
- **DIR-019.** Als directielid wil ik bij een klik op een vergrendelde knop een korte uitleg zien — *"Dit veld is alleen bewerkbaar voor HR-Admin / Team Manager. Vraag desgewenst om handmatige wijziging."* — in plaats van een silent failure.

> **Geen actieve notificaties voor Directie / Owner.** Alle holding-niveau audit-events (system-override door HR, cross-label wissel, AVP-permanent-delete, etc.) worden niet actief gepushed naar Directie of Owner — ze zien 't via wekelijkse rapportage (DIR-008) en audit-trail (DIR-015 t/m DIR-017). *(B9 / DC-INT-5 resolutie / Owner-met-rust)*

---

## 6. Workshop decisions — open

Bijna alle W's zijn geresolvd in §1.4. Twee resterende open punten:

- **W6 (uit AM-doc).** Versioning + Diff-engine + cascade-statussen — **architect-sessie met Imar plannen.** Bevat:
  - M-AVP detail-structuur (Smart Form #2)
  - M-AVP-cascade-statussen bij AVP-versie-update (open / geaccordeerd / frozen)
  - Diff-engine criteria voor Major / Minor / Patch
  - Klant-actie-niveau bij Major change
  - **Toevoegen:** "contract op moment van tekenen"-principe — formele uitwerking van wat er gebeurt met M-AVPs op een gearchiveerde AVP.

- **W17-bis (post-launch).** HITL Unknown Bucket auto-apply — pas activeren wanneer volume + confidence-distributie 't rechtvaardigt. Drempel-keuze (>95% / >90% / anders) en review-flow (dagelijks / wekelijks). Niet in v1.

---

## 7. Open design challenges

- **DC-INT-1. Data-volume bij off-boarding-export.** Als een vertrekkende AM 5+ jaar persoonlijke notes heeft staan, wat is dan de export-omvang en -vorm? ZIP met markdown? PDF-bundel? Te bepalen tijdens design-fase HR-008.

> Andere DC's (was DC-INT-1 t/m -5 in v0.1) zijn allemaal geresolvd of verplaatst. Zie §1.4.

---

## 8. Suggested next steps

1. **Drie aparte docs plannen** (zie §1.5):
   - **Fase-2 SaaS-admin-doc** — Owner-platformrol, Sys-Admin (Ninjible), Chinese wall, cost/revenue, tenants. Na september-go-live.
   - **ATS-integratie haalbaarheidsdoc** — Synergy/vendor-agnostic. Vóór september ruwe contouren.
   - **v1 → v2 migratiebeleid** — René (operationeel) + Imar (technisch) + Rik. Vóór september ruwe contouren.

2. **Architect-sessie met Imar** op:
   - W6 versioning + diff-engine + cascade + "contract op moment van tekenen"
   - Holding-view performance (was DC-INT-2)
   - API-vriendelijke / integration-ready opzet (B9 design-principle, hangt samen met ATS-haalbaarheidsdoc)

3. **Lo-fi wireframe HR-Admin gebruikersbeheer + off-boarding-flow** (HR-007, HR-008) — direct-zwart-flow + export-knop. Validatie met Dennis Kuipers (huidige HR-Admin uit B1 §13.1).

4. **Lo-fi wireframe Directie-dashboard** — read-only-affordances, vaste KPI-set, vergrendel-iconen, schrijfbeschermd-banner. Validatie met Mark of een afgevaardigde uit het MT.

5. **Validatie-sessie met huidige Maintec/Tecforce TMs** (Marieke + Peter, B1 §13.1) op TM-blok — vooral take-over (incl. 4u auto-release), override-flow (incl. doorspelen) en herverdeling.

6. **Reconciliatie met AM-doc** op gedeelde concepten: take-over, override-flow (incl. AM "Vraag aan HR-Admin" knop — zit in AM-doc), herverdeling, change-event-cascade, AVP-archiveren-vs-verwijderen. Zes punten waar AM-doc en dit doc consistent moeten blijven.

7. **AM-doc update** met extra story: *"Als AM met een override-aanvraag die ≥ 1 dag (configureerbaar) openstaat wil ik een knop 'Vraag aan HR-Admin' zien, met verplichte korte reden, zodat ik niet eindeloos op een afwezige TM hoef te wachten."* Plus: *"Als AM wil ik een AVP kunnen archiveren wanneer 'm verouderd is — geen nieuwe M-AVPs er op, bestaande blijven actief."* — Rik trekt dit zelf bij.

8. **Tenant-base-values pre-load script** (Sys-Admin/Ninjible) — bij setup van een nieuwe tenant alle Tijdsdrempels en defaults invullen. Set-and-forget.

---

*Draft v0.2 — Rik Heijmen + Claude, 2026-05-07.*
