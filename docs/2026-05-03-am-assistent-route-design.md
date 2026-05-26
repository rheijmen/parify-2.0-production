# "Namens klant"-modus — design

Datum: 2026-05-03 (laatste update: 2026-05-04 avond)
Auteur: brainstorm-sessie Rik + Claude
Trefwoorden: namens-klant, assistent-route, override, ter-goedkeuring, automatische-mail, mail-reply-akkoord, tracking, notification-engine

> **Naam-update 2026-05-04:** wat eerder "Assistent-route" heette is hernoemd naar **"Namens klant"-modus**. Dit dekt de lading beter (de AM handelt expliciet *namens* de klant, niet *naast* hem) en sluit aan op de oranje banner-tekst `[AM-naam] namens klant`.

> ### REVISIE 2026-05-04 (avond) — "3 routes → 2 routes" + automatische mail
>
> Tijdens de avond-sessie van 2026-05-04 zijn twee fundamentele wijzigingen aangebracht op de oorspronkelijke ontwerprichting van dit document. Lees deze samenvatting voordat je verder leest — secties C, D, E, H en J zijn navenant aangepast, maar het Mermaid-diagram B en sommige paragraaftitels noemen nog "stap a/b/c". Dat is **historisch**; canonisch is wat hieronder staat.
>
> **Wijziging 1 — drie tekenroutes worden twee routes met drie bewijsmodaliteiten.** "Klant tekent in Parify" en "akkoord per andere bron" zijn allebei klant-akkoord — alleen de bewijsvorm verschilt. Voor de AM in het dossier is dat één actie ("akkoord vastleggen") met meerdere modaliteiten (`klant-tekening`, `mail-reply`, `andere-bron`), niet drie aparte routes. TM-override blijft route 2.
>
> **Wijziging 2 — de eerste mail naar de klant gaat automatisch.** Op het moment dat de AM op P15 op `[Bevestig]` klikt, wordt het AVP opgeslagen én wordt automatisch een goedkeurings-mail naar de contactpersoon van de klant verstuurd. Het finish-screen toont alleen een korte bevestiging plus `[Terug naar TecqGroep]`. De mail bevat (a) een primaire knop naar de beveiligde tekenpagina én (b) een PS-blok dat een kort *"akkoord"*-antwoord óók geldt als goedkeuring — een bewuste step-down in moment-compliancy voor lauwe klanten.
>
> **Andere gevolgen.**
>
> - Status-namen aangepast: `wacht-op-tekenkeuze` → **`ter-goedkeuring-bij-klant`**; `wacht-op-tm-goedkeuring` → **`wacht-op-tm-override`**; `geaccordeerd-via-bron` vervalt en wordt vervangen door **`geaccordeerd-door-klant`** met sub-attribuut `acceptanceMethod` (`klant-tekening` \| `mail-reply` \| `andere-bron` \| `tm-override`).
> - **Geen 14-dagen-lock** of vergelijkbare gate. De AM is op elk moment de actor en kan iedere route opnieuw initiëren — ook één minuut na finish.
> - **Tracking** in de mail (tracking-pixel + uniek-token-URL) levert de events `mail-geopend` en `magic-link-geopend` op de dossier-tijdlijn. Alleen informatie voor de AM, niet als trigger voor systeem-acties.
> - **Auto-reminder na 7 dagen** is een comfort, geen blocker. AM kan op elk moment in het dossier `[Stuur reminder nu]` klikken zonder de timer af te wachten, en de auto-reminder uitzetten.
> - **AM-dashboard** krijgt een tegel "Wacht op klant-goedkeuring" (was: "Wacht op tekenkeuze").
> - **Geen "klant-niet-akkoord-met-opmerkingen"-feature in de app.** *Bewust weggelaten.* De mail (zie post-completion-spec §4.1) vraagt de klant om bij vragen of opmerkingen contact op te nemen; vervolg loopt buiten Parify om. Een aparte status of tekenpagina-knop zou overengineering zijn voor deze niet-meewerkende-klant-doelgroep.
> - **Bron-trail in klant-rapport: bewust weggelaten.** Bron-trail blijft uitsluitend AM-zicht in het dossier; de klant ziet een leesbaar rapport zonder per-regel-attributie. Zie post-completion-spec §4.4.
>
> **Volledige uitwerking van het post-completion-gedrag** staat in [`2026-05-04-namens-klant-post-completion.md`](./2026-05-04-namens-klant-post-completion.md). Dit document beschrijft de **route- en opstart-mechanica vóór en tijdens** het Smart Form; het post-completion-document beschrijft de **dashboard-tegel, twee routes, modals en TM-zicht** ná P15.

---

## Probleemstelling

In de standaard flow vult de klant zelf het AVP in. Voor minder-coöperatieve klanten — of voor klanten die liever telefonisch/per mail samenwerken — moet de Account Manager (AM) namens hen kunnen invullen. Daarnaast moet er een afgedwongen, auditeerbare override-route bestaan voor het geval er ondanks aandringen geen formele handtekening komt.

**Doel:** maximaal hergebruik van de bestaande Smart Form, met:
- Glasheldere visuele context: de AM weet altijd dat hij/zij namens de klant handelt.
- Minimaal aantal keuzes in de opstart en Gather & Analyze-fase.
- Een aparte, bewust ontworpen tekenflow als escalatieladder (a → b → c) met notificatie-engine die handelingsperspectief geeft.

Verwijzingen:
- [DEVELOPER-BRIEFING.md regel 28-31](../../DEVELOPER-BRIEFING.md#L28-L31) — Twee klantmodi (Route A coöperatief / Route B niet-coöperatief)
- [ROLES-AND-RIGHTS.md sectie 8](../../ROLES-AND-RIGHTS.md) — Drie meewerkmodi
- [ROLES-AND-RIGHTS.md sectie 9](../../ROLES-AND-RIGHTS.md) — "Namens klant" override-workflow

---

## Twee routes (samenvattend)

| # | Naam | Wie vult in | Wie tekent | Aparte UI? |
|---|---|---|---|---|
| **1** | **Klant zelf** *(default — intern: "meewerkende route")* | Klant in `/portal/*`, eventueel met telefonische hulp van AM | Klant via magic-link | Bestaande flow + "Hulp nodig?"-knop |
| **2** | **Namens klant** | AM in `/portal/*` (met oranje banner) | Klant (a) → akkoord per mail (b) → namens klant via TM (c) | Wél aparte UI |

> **Default = route 1 ("Klant zelf").** Dit is intern bekend als de **meewerkende route** en is in de opstart-modal vóórgeselecteerd. De AM kiest alleen bewust voor route 2 wanneer de klant niet zelf wil/kan invullen.

### "Hulp nodig?"-zijstap binnen route 1

Tijdens het invullen kan de klant op elk moment op een **discrete "Hulp nodig?"-knop** klikken in de portal-header. Dat triggert:

1. **Notificatie aan AM** met handelingsperspectief: *"{Klantnaam} vraagt hulp bij AVP {bedrijf}"* + knop `[Bel klant]`.
2. **Klant ziet bevestiging** + telefoonnummer van de AM ("Je AM neemt zo contact op, of bel zelf: 06-...").
3. AM en klant lopen samen telefonisch door het Smart Form. **Klant blijft de bedienaar** — geen view-switch, geen banner, niets technisch nieuws.
4. Klant tekent zelf via magic-link na afloop.

> Geen aparte modus, geen state-flag, geen audit-trail-impact behalve een log-entry *"Klant heeft hulp gevraagd op {tijdstip}"*. Dit dekt het oude "samen invullen"-scenario op de meest UX-vriendelijke manier: hulp is een spontane reactie op een blokkade, geen voorafgaande keuze.

De rest van dit document gaat over **route 2 — Namens klant**.

---

## Stroomdiagrammen (Mermaid — plug-and-play voor Miro)

> **Hoe in Miro:** in Miro klik je op `+` → `Apps` → zoek `Mermaid` → plak één blok hieronder in. Per diagram één blok. Bij wijzigingen in dit spec: opnieuw plakken in Miro.

### Diagram A — Routekeuze vanaf AM-dashboard

```mermaid
flowchart TD
    Start([AM klikt + Nieuwe AVP<br/>in /app/dashboard]) --> Modal{Opstart-modal:<br/>Hoe pakken we dit aan?}
    Modal -->|"Klant vult zelf in<br/>(default — meewerkende route)"| EmailR1[Email-uitvraag modal:<br/>template 'kom invullen'<br/>+ magic-link]
    Modal -->|"Ik vul namens klant in"| DocCheck{Documenten<br/>al ontvangen?}

    EmailR1 --> Verzonden1([Mail verzonden<br/>AVP-status: wacht-op-klant])
    Verzonden1 --> KP[Klant opent magic-link<br/>doorloopt Smart Form in /portal]
    KP --> Hulp{Hulp nodig?<br/>knop in portal}
    Hulp -->|Nee| KS[Klant tekent via magic-link]
    Hulp -->|Ja| Bel[["Notificatie AM: 'Klant vraagt hulp' + Bel-knop"]]
    Bel --> Samen[AM en klant samen<br/>telefonisch door Smart Form]
    Samen --> KS
    KS --> V1K[AVP V1.0<br/>signature: getekend-door-klant]

    DocCheck -->|Ja, ik heb alles| Switch[View-switch:<br/>/app/* → /portal/*<br/>+ oranje banner geactiveerd]
    DocCheck -->|Moet nog opvragen| EmailR2[Email-uitvraag modal:<br/>template 'stuur me documenten']
    EmailR2 --> Wait([Wachten op docs<br/>+ notificatie bij ontvangst])
    Wait --> Switch

    Switch --> P1[Page 1 — context-blok<br/>'AM vult in namens klant<br/>op basis van: doc A, doc B']
    P1 --> SF[Smart Form Pages 2-15<br/>identiek aan klant-flow]
    SF --> EindKeuze[Eindscherm:<br/>Tekenflow-keuze<br/>zie Diagram B]

    classDef default fill:#fff,stroke:#333
    classDef route2 fill:#fff7ed,stroke:#ea580c,stroke-width:2px
    classDef klant fill:#eff6ff,stroke:#2563eb
    classDef notif fill:#fef3c7,stroke:#d97706
    classDef email fill:#f0f9ff,stroke:#0369a1
    class Switch,P1,SF,EindKeuze route2
    class KP,KS,V1K,Samen,Verzonden1 klant
    class Bel notif
    class EmailR1,EmailR2 email
```

### Diagram B — Twee routes ná P15: "Akkoord vastleggen" of "TM-override"

> **Hertekend 2026-05-04 (avond) — wijziging t.o.v. eerdere versie:**
> - **Geen keuze-eindscherm meer.** P15-`[Bevestig]` triggert direct (1) opslaan + (2) auto-mail naar klant + (3) status `ter-goedkeuring-bij-klant`. Het oude `A_choice`-knooppunt is verdwenen.
> - **Drie routes (a/b/c) → twee routes (1/2).** "Klant tekent" en "akkoord per andere bron" zijn samengevoegd tot één route "Akkoord vastleggen" met drie bewijsmodaliteiten (tekening / mail-reply / andere bron) als attribuut, niet als status. TM-override blijft een aparte route.
> - **Nieuwe events:** `mail-geopend`, `magic-link-geopend` (tracking, informatief).
> - **AM is altijd in control.** Geen 7- of 14-dagen-lock. Reminder kan op elk moment, route 1 of 2 kan op elk moment.
>
> De historische ladder a → b → c blijft beschreven in sectie C onderaan met disclaimer.

```mermaid
flowchart TD
    P15([P15: AM klikt Bevestig]) --> Auto[Auto:<br/>1. AVP opslaan<br/>2. Status = ter-goedkeuring-bij-klant<br/>3. Mail naar klant verzonden]
    Auto --> Finish([Bevestigingsscherm:<br/>Terug naar TecqGroep])
    Finish --> Dossier([AM-dashboard<br/>tegel 'Wacht op klant-goedkeuring'])

    Dossier --> Track{Wat doet<br/>de klant?}

    Track -.tracking.-> MailOpen[mail-geopend<br/>event op tijdlijn]
    Track -.tracking.-> LinkOpen[magic-link-geopend<br/>event op tijdlijn]
    MailOpen -.-> Track
    LinkOpen -.-> Track

    Track -->|Tekent in Parify| AutoSig[Tekening geregistreerd<br/>tab 'Klant heeft getekend'<br/>auto-actief]
    Track -->|Antwoordt 'akkoord' per mail| MailReply[AM markeert via tab<br/>'Per mail']
    Track -->|Geeft akkoord telefonisch / overleg| AndereBron[AM markeert via tab<br/>'Andere bron']
    Track -->|Heeft vragen / opmerkingen| BuitenParify[(Buiten Parify:<br/>klant belt of mailt AM,<br/>vervolg face-to-face)]
    Track -->|Reageert via geen weg| GeenReactie[AM kiest:]

    GeenReactie --> Reminder[Stuur reminder nu<br/>of wacht 7 dgn auto]
    GeenReactie --> Override[TM-override aanvragen<br/>met onderbouwing]
    Reminder -.-> Track

    BuitenParify -.optionele bijwerking.-> Auto

    AutoSig --> R1Modal[Modal 'Akkoord vastleggen'<br/>tab Klant heeft getekend]
    MailReply --> R1Modal
    AndereBron --> R1Modal

    R1Modal --> R1Done[Status: geaccordeerd-door-klant<br/>acceptanceMethod = klant-tekening<br/>OF mail-reply OF andere-bron]

    Override --> TMQueue([Aanvraag in TM-dashboard])
    TMQueue --> TMBeslis{TM-beslissing}
    TMBeslis -->|Goedgekeurd| R2Done[Status: geaccordeerd-via-tm-override<br/>acceptanceMethod = tm-override]
    TMBeslis -->|"Afgewezen + feedback"| Notif[["Notificatie AM:<br/>'TM heeft afgekeurd: «feedback»'"]]
    Notif --> Dossier

    R1Done --> ZieDiagramC[zie Diagram C —<br/>versionering & M-AVP-impact]
    R2Done --> ZieDiagramC

    classDef default fill:#fff,stroke:#333
    classDef auto fill:#fef3c7,stroke:#d97706
    classDef trackcls fill:#ede9fe,stroke:#7c3aed,stroke-dasharray: 3 3
    classDef ok fill:#dcfce7,stroke:#16a34a
    classDef warn fill:#fee2e2,stroke:#dc2626
    classDef notif fill:#fef3c7,stroke:#d97706
    class Auto auto
    class MailOpen,LinkOpen trackcls
    class R1Done,R2Done ok
    class Override,TMQueue warn
    class BuitenParify trackcls
    class Notif notif
```

> **Drie ingangen tot route 1 ("Akkoord vastleggen")** lopen samen in dezelfde modal — verschil zit alleen in het tab-default. De tab "Klant heeft getekend" is alleen actief als het systeem een geldige magic-link-signature heeft geregistreerd; in alle andere gevallen kiest de AM zelf "Per mail" of "Andere bron" en levert daar het bewijs aan. Dit voorkomt dat de AM een keuze moet maken tussen drie modals voor wat in essentie dezelfde actie is.
>
> **TM-override kan ook proactief.** Wanneer de AM al voor verzending weet dat de klant niet zal reageren — typisch op basis van eerdere ervaring of een klantgesprek buiten Parify om — kan hij vanuit het dossier direct `[TM-override aanvragen]` klikken zonder eerst de mail-reactie af te wachten. De onderbouwings-modal toont dan een lege checklist (geen mail-events) plus het verplichte motivatieveld waarin de buiten-Parify-context wordt vastgelegd.

### Diagram C — Versionering & M-AVP-impact ná stap c

```mermaid
flowchart TD
    V1C([AVP V1.0 — namens-klant<br/>actief, M-AVPs leunen hierop]) --> KlOpent{Klant opent<br/>magic-link?}

    KlOpent -->|Nee — Scenario C| Blijft[V1.0 namens-klant<br/>blijft actief]
    KlOpent -->|Ja| Disclaimer["Magic-link toont disclaimer: 'reeds namens jou geaccordeerd door TM op «datum»'"]

    Disclaimer --> KlActie{Klant<br/>doet wat?}
    KlActie -->|"'Akkoord zoals het nu is'<br/>Scenario A"| Upgrade[V1.0 blijft<br/>signature-type upgrade<br/>namens-klant → getekend-door-klant]
    KlActie -->|"'Wijzigen'<br/>Scenario B"| Edit[Klant past iets aan<br/>+ tekent]

    Upgrade --> Audit_A["Audit-trail: 'V1.0 oorspronkelijk namens klant, bevestigd op «datum»'"]
    Audit_A --> Geen[M-AVPs:<br/>geen impact]

    Edit --> V11[AVP V1.1<br/>signature: getekend-door-klant]
    V11 --> Diff{Diff-engine:<br/>V1.0 ↔ V1.1}
    Diff -->|Minor change| Suppletie[M-AVPs:<br/>suppletie ter kennisgeving]
    Diff -->|Major change| Review[M-AVPs:<br/>status 'review-nodig'<br/>AM-actie vereist]

    classDef default fill:#fff,stroke:#333
    classDef sa fill:#dcfce7,stroke:#16a34a
    classDef sb fill:#fef3c7,stroke:#d97706
    classDef sc fill:#e0e7ff,stroke:#4f46e5
    class Upgrade,Audit_A,Geen sa
    class V11,Diff,Suppletie,Review sb
    class Blijft sc
```

> Voor Diff-engine-details (criteria voor minor vs. major) zie sectie F en de toekomstige `diff-engine.md` spec.

---


## Architectuur: `/app` versus `/portal`

In de codebase bestaan twee aparte view-trees:

- **`src/views/app/`** + `AppLayout.vue` — AM-werkomgeving. Dashboard, klantbeheer, audit, override-approvals, gebruikersbeheer.
- **`src/views/portal/`** + `PortalLayout.vue` — klantomgeving. **Alle Smart Form pagina's** (Page1..16, Gather, Upload, Sources, Dossiercentrum) wonen hier.

> Een AM in "namens klant"-modus stapt dus **technisch** over van `/app/*` naar `/portal/*`. De **bewuste oversteek** (punt B uit de brainstorm) is precies dat moment: AM kiest de modus in eigen dashboard en ziet de view veranderen. De oranje banner is het visuele anker dat de context vasthoudt.

```
┌─ /app/dashboard (AM-werkomgeving) ─────────────────────┐
│  AM klikt [+ Nieuwe AVP uitvraag]                       │
│         │                                               │
│         ▼                                               │
│  [Modal: Wie vult AVP in?]                             │
│         │                                               │
│         └──── kiest "Namens klant" ────┐               │
└─────────────────────────────────────────┼───────────────┘
                                          │
                ▼ bewuste view-switch + oranje banner
                                          │
┌─ /portal/* (klant-view, maar met AM-context-banner) ──���┐
│  ╔═════════════════���══════════════════════════════════╗│
│  ║ [AM-naam] namens [Klantnaam]   [← terug naar AM]  ║│
│  ╚═════════════════════════════════════════════════���══╝│
│                                                         │
│  Smart Form (Gather → P1..P16 → Eindrapport)           │
│  ...                                                    │
└─────────────────────────────────────────────────────────┘
```

---

## Scope

**In scope:**
- Eén gecombineerde opstart-modal die route-keuze + documenten-status + (indien nodig) email-uitvraag in zo min mogelijk schermen afhandelt.
- Bewuste view-switch van `/app` naar `/portal` met oranje sticky `[AM-naam] namens klant`-banner.
- Banner zichtbaar door **hele Gather & Analyze**-fase én Smart Form (P1..P16) én eindrapport.
- Aparte tekenflow met escalatieladder a (klant tekent) → b (akkoord per mail) → c (namens klant via TM).
- Notification-engine triggers voor reminders (default 7 dagen, per tenant configureerbaar door TM/HR Admin).
- Eerste Smart Form-pagina toont AM-gegevens met "namens klant"-label (in plaats van klantgegevens als invoer).

**Out of scope (deze iteratie):**
- Daadwerkelijke email-verzending — wordt gemockt via toast + audit-event.
- TM-goedkeuring-UI (`/app/override-approvals` bestaat al).
- Daadwerkelijke notificatie-engine implementatie — alleen UI-stubs en mock-events. Volledige engine in [aparte spec](2026-05-03-notification-engine-audit-events.md).
- Tweetaligheid (alle copy NL).

---

## Beslissingen (na brainstorm 2026-05-04)

| Beslispunt | Keuze |
|---|---|
| **Naamgeving** | "Namens klant"-modus (was: "Assistent-route"). |
| **Banner-kleur** | **Oranje** (`--color-warning` of dedicated `--color-namens-klant`). Onderscheid van blauwe info-banners. |
| **Banner-tekst** | `[AM-naam] namens [Klantnaam]` — links. Rechts: knop `← terug naar AM-omgeving`. |
| **Banner zichtbaarheid** | Vanaf G&A-fase t/m eindrapport, sticky onder de header. |
| **View-switch** | Bewuste oversteek `/app` → `/portal`. Geen "stille modus-wissel"; URL verandert. |
| **Aantal opstart-keuzes** | Geconsolideerd in **1 modal met max. 3 stappen** (zie sectie "Opstart-modal"). |
| **Route 2 (samen invullen)** | Geen aparte UI — dit ís de standaard klant-route met AM telefonisch erbij. |
| **Tekenflow** | **Apart eindscherm** met escalatieladder a → b → c, geen "3 gelijkwaardige cards" meer. |
| **Reminder-timing** | Default **7 dagen**, instelbaar per tenant in `/app/instellingen` (alleen TM/HR Admin). |
| **Escalatie-trigger** | Notificatie met handelingsperspectief in AM-dashboard; AM beslist zelf om te escaleren (geen automatische escalatie). |
| **Email als kanaal voor route b** | **Verplicht** — alleen email is auditeerbaar/traceable. Geen WhatsApp/SMS. |

---

## A. Opstart-flow — minimaal aantal keuzes

> **Doel:** AM moet in maximaal **3 klikken** vanaf het dashboard kunnen starten met invullen, of vanaf het dashboard een uitvraag-mail kunnen versturen.

### Geconsolideerde opstart-modal

Eén modal met progressive disclosure. AM ziet alleen wat relevant is op basis van vorige keuze.

```
┌─ Nieuwe AVP voor [Klantnaam] ──────────────────────────────────┐
│                                                                  │
│  Hoe pak je deze AVP aan?                                       │
│                                                                  │
│  ○ Klant vult zelf in (standaard)                               │
│     De klant krijgt een mail en doorloopt het portaal zelf.     │
│                                                                  │
│  ● Ik vul in namens de klant                                    │
│     Voor minder-coöperatieve klanten of alternatieve uitvraag.  │
│                                                                  │
│  ─────────────────────────────────────────────────────────      │
│                                                                  │
│  Heb je de benodigde documenten al?                             │
│                                                                  │
│  ● Ja — ik begin meteen                                         │
│  ○ Nee — stuur een uitvraag-mail naar de klant                  │
│                                                                  │
│                                            [Annuleren] [Start →]│
└──────────────────────────────────────────────────────────────────┘
```

**Gedrag:**
- Beide vragen zijn meteen zichtbaar (één scroll, geen wizard-stappen). Geen aparte modal voor docs-check.
- "Klant vult zelf in" + "Ja, docs heb ik" is een onmogelijke combinatie en wordt visueel afgevangen (de docs-vraag verschijnt alleen bij "namens de klant").
- Bij "Nee — stuur uitvraag-mail" → klik "Start →" → opent **email-uitvraag modal** (zie hieronder), AVP wordt aangemaakt als `concept-wacht-op-docs`.
- Bij "Ja — ik begin meteen" → klik "Start →" → AM gaat direct naar `/portal/upload` met oranje banner; AVP-status `namens-klant-in-progress`.

**Aantal klikken vanaf dashboard tot Smart Form actief:**
1. `[+ Nieuwe AVP voor Klantnaam]`
2. Selecteer "Ik vul in namens de klant" + "Ja, ik begin meteen"
3. `[Start →]`

→ AM landt direct in `/portal/upload`. Drie klikken.

### Email-uitvraag modal (alleen als "Nee — stuur uitvraag")

Wordt **ook gebruikt** door de standaard klant-route (Parify 1.0 had deze al). Dezelfde modal, één bron van waarheid.

```
┌─ Stuur Arbeidsvoorwaarden uitvraag ──────────────────────┐
│ Klant: ABC Metaal B.V.                                    │
│ Contactpersoon: Susanna Linker — s.linker@abcmetaal.nl    │
│ TecqGroep contact: {AM-naam} — {AM-email}                 │
│                                                            │
│ E-mail bericht (bewerkbaar):                              │
│ ┌────────────────────────────────────────����────────────┐  │
│ │ Beste {clientContactName},                          │  │
│ │ ...                                                  │  │
│ │ • CAO van toepassing                                │  │
│ │ • Personeelshandboek / arbeidsvoorwaardenregeling   │  │
│ │ • Salaristabellen / SUGB / etc.                     │  │
│ │ ...                                                  │  │
│ └─────────────────────────────────────────────────────┘  │
│                                                            │
│ ⓘ Na verzending ontvang je notificatie zodra de klant    │
│   reageert, of na 7 dagen geen reactie.                  │
│                                                            │
│             [Annuleren]   [Verzoek verzenden →]           │
└────────────────────────────────────────────────────────────┘
```

**Actie bij verzenden:**
1. Mail verzonden via Parify (gemockt voor demo).
2. Audit-event: `email-uitvraag-verzonden`.
3. Notification-engine: schedule reminder voor AM na 7 dagen.
4. AVP-status: `concept-wacht-op-docs`.
5. AM keert terug naar dashboard, AVP zichtbaar met badge "wacht op documenten — verstuurd op {datum}".

---

## B. Bewuste view-switch + oranje banner

Op het moment dat AM op "Start →" klikt in de opstart-modal én "namens klant" heeft gekozen:

1. **Route-wissel:** browser navigeert van `/app/dashboard` → `/portal/upload` (of `/portal/gather` als docs er al zijn).
2. **Layout-wissel:** `AppLayout.vue` → `PortalLayout.vue` (klantomgeving).
3. **Banner mount:** `PNamensKlantBanner.vue` rendert sticky bovenaan, zichtbaar tot AM klikt op `← terug naar AM-omgeving`.

### Banner-design

```
╔══════════════════════════════════════════════════════════════════════╗
║   [Sander de Vries] namens [ABC Metaal B.V.]      [← terug naar AM]  ║
╚══════════════════════════════════════════════════════════════════════╝
```

**Specs:**
- Achtergrond: Parify oranje (`--color-warning`).
- Tekst: donker, hoog contrast.
- Hoogte: 36px (iets hoger dan reguliere info-banner door context-belang).
- Sticky onder `PortalLayout`-header.
- Zichtbaar van **G&A-fase** (`/portal/upload`, `/portal/dossiercentrum`) t/m **eindrapport** (`/portal/avp-rapport`).
- Knop rechts: terug naar `/app/dashboard`. AVP blijft in `namens-klant-in-progress`.

### Eerste Smart Form-pagina (P1) — wat verandert?

Normaal toont P1 klantgegevens als invoer ("Wat is je bedrijfsnaam?"). In Namens-klant-modus is die info al bekend en moet **AM-context** zichtbaar zijn:

```
┌─ Smart Form — Pagina 1 ────────────────────────────────────────┐
│                                                                  │
│  Bedrijfsgegevens                                               │
│  ─────────────────                                              │
│                                                                  │
│  Bedrijfsnaam:        ABC Metaal B.V.                           │
│  Contactpersoon:      Susanna Linker                            │
│                                                                  │
│  ┌─ Namens-klant context ──────────────────────────────────┐   │
│  │ Je vult dit AVP in als: Sander de Vries (TecqGroep)     │   │
│  │ Op basis van: 2 documenten ontvangen op 28-04-2026      │   │
│  │   • CAO-Metaal-2026.pdf                                 │   │
│  │   • Personeelshandboek-ABC-Metaal.pdf                   │   │
│  └────────────────────────────────────────────────────────���─┘   │
│                                                                  │
│  [...rest van P1...]                                            │
└──────────────────────────────────────────────────────────────────┘
```

Dit informatieblok is alleen zichtbaar in Namens-klant-modus. Het maakt direct duidelijk: (a) wie verantwoordelijk is, (b) op basis van welke bron het AVP wordt opgesteld.

---

## C. Post-completion — automatische mail + twee routes vanuit dossier

> **Volledig uitgewerkt** in [`2026-05-04-namens-klant-post-completion.md`](./2026-05-04-namens-klant-post-completion.md). Hieronder de samenvatting voor continuïteit met dit document.

Dit is **bewust een aparte flow**, los ontworpen van de tekenflow van route 1. Op P15-`[Bevestig]` gebeuren twee dingen tegelijk: (1) het AVP wordt opgeslagen met status `ter-goedkeuring-bij-klant` en (2) een **automatische goedkeurings-mail** wordt verstuurd naar de contactpersoon. Het finish-screen toont alleen een bevestiging.

### Eindscherm na laatste Smart Form-pagina

```
┌─ AVP-uitvraag voltooid ────────────────────────────────────────┐
│                                                                  │
│  Het AVP voor ABC Metaal B.V. is opgeslagen en zojuist          │
│  verzonden naar Susanna Linker (s.linker@abcmetaal.nl) ter      │
│  goedkeuring.                                                    │
│                                                                  │
│  Je vindt het dossier terug in je dashboard. We melden het      │
│  zodra Susanna heeft gereageerd of de mail heeft geopend.       │
│                                                                  │
│                                              [← Terug naar      │
│                                                 TecqGroep]      │
└──────────────────────────────────────────────────────────────────┘
```

Geen kaarten, geen keuzes, geen modal. Eén knop terug. De drie cards uit de eerdere versie zijn **verhuisd** naar het AM-dossier-detail in TecqGroep, en daar samengevoegd tot **twee routes** (zie hieronder).

### De automatische mail

De mail die uitgaat is bewerkbaar voorafgaand aan de demo (in productie wordt dit een tenant-template), en bevat:

- Bronvermelding ("samengesteld op basis van CAO-Metaal-2026 + personeelshandboek").
- **Primaire CTA** — magic-link-knop *"Open AVP-rapport en teken voor akkoord"*.
- **PS-blok** *"Geen tijd om in te loggen? Stuur deze mail terug met 'akkoord' in de body — dan leggen wij dat als jouw goedkeuring vast."* — bewuste step-down in moment-compliancy voor de niet-coöperatieve klantgroep.
- Tracking-pixel en uniek-token-URL voor `mail-geopend` / `magic-link-geopend` events op de dossier-tijdlijn.

### Twee routes in het AM-dossier-detail

Wanneer de AM later het dossier opent (vanuit de dashboard-tegel "Wacht op klant-goedkeuring"), ziet hij — alleen bij status `ter-goedkeuring-bij-klant` — twee acties met visuele hiërarchie:

```
┌─ Volgende stap ─────────────────────────────────────────────────────┐
│                                                                      │
│  ┌─ Aanbevolen ────────────────────────────────────────────────┐   │
│  │ 1. Akkoord vastleggen                                       │   │
│  │    Voor wanneer Susanna heeft getekend, per mail heeft      │   │
│  │    bevestigd, of telefonisch akkoord heeft gegeven.         │   │
│  │                              [Akkoord vastleggen →]         │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  Of, als de klant via geen weg reageert:                            │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 2. TM-override aanvragen                                    │   │
│  │    Vereist goedkeuring van je Team Manager.                 │   │
│  │                              [TM-override aanvragen →]      │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  Daarnaast: [Stuur reminder nu]   [Bewerk en herverstuur AVP]       │
└──────────────────────────────────────────────────────────────────────┘
```

**Hiërarchie:**
- Route 1 staat in een **omkaderd "Aanbevolen"-blok** — dit is het standaardpad.
- Route 2 staat onder "Of, als..." — duidelijk de uitzondering.
- Twee secundaire ghost-links onder voor zijwegen die niet direct tot een eindstatus leiden.

**Route 1 — "Akkoord vastleggen"** opent een modal met **drie tabs** (vaste volgorde): *Klant heeft getekend* (read-only — auto-actief bij signature-event), *Per mail* (datum + onderwerp + tekst-excerpt + optionele upload), *Andere bron* (telefoon / document / overleg). Submit zet `acceptanceMethod` op het juiste type en `avp.status` op `geaccordeerd-door-klant`.

**Route 2 — "TM-override aanvragen"** opent een onderbouwingsmodal met automatisch-ingevulde checklist op basis van de dossier-tijdlijn (mail verzonden, mail geopend, reminder verzonden) plus een verplicht onderbouwingsveld (min. 50 tekens). Submit zet `avp.status` op `wacht-op-tm-override` en stuurt request naar `OverrideApprovalsPage`.

> De volgende secties C.a �� C.b — C.c (hieronder) beschrijven de **historische "drie cards"-uitwerking**. Ze blijven hier voor brainstorm-context maar zijn **niet meer canoniek** — gebruik in plaats daarvan de twee routes uit `2026-05-04-namens-klant-post-completion.md` (sectie 7 voor "Akkoord vastleggen" en sectie 8 voor "TM-override").

### \[Historisch\] Visuele hiërarchie van de oorspronkelijke drie cards
- Optie 1 staat in een **omkaderd "Aanbevolen"-blok** — dit is het standaardpad.
- Optie 2 staat onder "Of, als..." — alternatief, zonder lock.
- Optie 3 staat onder "Alleen bij geen reactie..." — duidelijk de uitzondering, niet gelijkwaardig.

### Stap a — "Klant tekent in Parify"

Klik `[Verstuur tekenverzoek →]` opent **email-akkoord-modal** (zie hieronder). Dit is de gewenste hoofdroute.

```
┌─ Tekenverzoek versturen naar Susanna Linker ───────────────┐
│                                                              │
│  E-mail bericht (bewerkbaar):                               │
│  ┌────────────────────────────────────────────────────────┐│
│  │ Beste Susanna,                                         ││
│  │                                                         ││
│  │ Ik heb het AVP voor ABC Metaal ingevuld op basis van  ││
│  │ de door jullie verstrekte informatie:                  ││
│  │   • CAO-Metaal-2026.pdf                                ││
│  │   • Personeelshandboek-ABC-Metaal.pdf                  ││
│  │                                                         ││
│  │ Een AVP-goedkeuring is ongeveer eenmaal per jaar       ││
│  │ nodig. Je kunt nu goedkeuren — in slechts twee kliks: ││
│  │                                                         ││
│  │ [magic-link naar AVP eindrapport]                      ││
│  │                                                         ││
│  │ Heb je vragen? Bel of antwoord op deze mail.           ││
│  │                                                         ││
│  │ Met vriendelijke groet,                                ││
│  │ Sander de Vries — TecqGroep                            ││
│  └────────────────────────────────────────────────────────┘│
│                                                              │
│  ⓘ Graag een reactie binnen 7 dagen                         │
│                                                              │
│             [Annuleren]   [Verstuur tekenverzoek →]         │
└──────────────────────────────────────────────────────────────┘
```

**Klant tekent:**
- AVP wordt **opgeslagen als V1.0 — getekend door klant**.
- Audit-event: `avp-getekend-door-klant`.
- AM ontvangt notificatie "AVP goedgekeurd door Susanna".

**Klant tekent niet binnen 7 dagen:**
- Notification-engine triggert in AM-dashboard: *"AVP voor ABC Metaal wacht 7 dagen op handtekening. Neem je contact op?"* met knop `[Stuur reminder]` of `[Schakel naar akkoord-per-mail]`.
- **De AM beslist zelf** om door te gaan naar stap b.

### Stap b — "Akkoord per mail"

Twee sub-paden:

**b1. AM start direct met stap b (sloeg stap a over):**
- Klik `[Akkoord per mail vastleggen]` �� opent reminder-mail-modal (zie b3 hieronder), de AM vraagt nu zelf akkoord per mail aan.

**b2. AM komt vanuit reminder bij stap b:**
- AM klikt op de notificatie `[Schakel naar akkoord-per-mail]` → opent reminder-mail-modal.

**b3. Reminder-mail-modal (variant van stap a, met expliciete mail-akkoord-optie):**

```
┌─ Reminder + akkoord per mail vragen ────────────────────────┐
│                                                               │
│  E-mail bericht (bewerkbaar):                                │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ Beste Susanna,                                          ││
│  │                                                          ││
│  │ Ik heb het AVP voor ABC Metaal ingevuld op basis van   ││
│  │ de door jullie verstrekte informatie: ...               ││
│  │                                                          ││
│  │ Je kunt op twee manieren goedkeuren:                    ││
│  │   1. Via deze link in slechts twee kliks:               ││
│  │      [magic-link naar AVP eindrapport]                  ││
│  │   2. Of beantwoord deze mail met "Gezien en akkoord".   ││
│  │                                                          ││
│  │ Heb je vragen? Bel of antwoord op deze mail.            ││
│  │                                                          ││
│  │ Met vriendelijke groet,                                 ││
│  │ Sander de Vries — TecqGroep                             ││
│  └─────────────────────────────────────────────────────────┘│
│                                                               │
│             [Annuleren]   [Verstuur reminder →]              │
└──────────────────────────────────────────────────────────���────┘
```

**Klant antwoordt per mail met akkoord:**
- AM klikt later in dashboard op `[Akkoord per mail vastleggen]` → vult datum + onderwerp in:

```
┌─ Akkoord per mail vastleggen ───────────────────────────┐
│                                                          │
│  Datum akkoord:    [01/05/2026]                         │
│  Onderwerp mail:   [Re: AVP ABC Metaal — concept]       │
│  Van (afzender):   [s.linker@abcmetaal.nl]              │
│                                                          │
│  Bewijsstuk (optioneel):                                │
│  ┌─────────────────────────────────��────────────────────┐│
│  │ [📎 Plak screenshot  hier of klik]                    ││
│  └──────────────────────────────────────────────────────┘│
│  ⓘ Het systeem koppelt deze referentie aan de audit-log │
│    van dit AVP.                                          │
│                                                          │
│             [Annuleren]   [Akkoord vastleggen →]        │
└──────────────────────────────────────────────────────────┘
```

- AVP wordt **opgeslagen als V1.0 — akkoord per mail**.
- Audit-event: `avp-akkoord-per-mail` met referentie.

**Klant reageert nog steeds niet binnen 7 dagen na reminder:**
- Notification-engine triggert: *"AVP voor ABC Metaal wacht op akkoord. Vraag Team manager om goedkeuring AVP."* met knop `[Aanvraag AVP goedkeuring]`.
- AM beslist zelf om door te gaan naar stap c.
- AM kan ook eerder beslissen om Team manager om goedkeuring te vragen - via dashbaord.


### Stap c — "Akkoord namens klant" (Team manager goedkeuring)

Alleen bereikbaar via expliciete actie. AM moet onderbouwen wat er geprobeerd is.

```
┌─ TM-goedkeuring aanvragen — akkoord namens klant ──────────┐
│                                                              │
│  Vraag Team Manager om goedkeuring AVP (uitzondering).       │
│                                                              │
│  Eerdere pogingen hebben geen goedkeuring opgeleverd.        │
│  (automatisch ingevuld op basis van audit-log):             │
│   ✓ Tekenverzoek verzonden 15-04-2026 — geen reactie       │
│   ✓ Reminder verzonden 22-04-2026 — geen reactie           │
│   ✓ Telefonisch nagebeld 29-04-2026 — voicemail            │
│                                                              │
│  Aanvullende onderbouwing (verplicht):                      │
│  ┌────────────────────────────────────────────────────────┐│
│  │ Klant heeft keer geen expliciet akkoord gegeven op AVP ││
│  │ per mail of telefoon. Het AVP is ingevuld op basis van ││
│  │ de in april ontvangen documenten.                      ││
│  └────────────────────────────────────────────────────────┘│
│                                                              │
│  Na verzending:                                             │
│   • Aanvraag gaat naar je Team Manager                      │
│   • AVP wordt geblokkeerd tot goedkeuring                   │
│   • Bij akkoord: AVP V1.0 — akkoord namens klant              │
│                                                              │
│             [Annuleren]   [Verzoek versturen →]             │
└──────────────────────────────────────────────────────────────┘
```

**Bij submit:**
- Audit-event: `tm-goedkeuring-aangevraagd`.
- Notificatie naar TM in `/app/override-approvals`.
- AVP-status: `wacht-op-tm-goedkeuring`.

**TM keurt goed:**
- AVP wordt **opgeslagen als V1.0 — akkoord namens klant**.
- Audit-event: `avp-akkoord-namens-klant` met TM-naam + tijdstip.

**TM keurt af:**
- TM moet **verplicht** een feedback-tekst invullen in de afwijs-modal (min. 10 karakters). Zonder feedback is afwijzen onmogelijk.
- AVP-status terug naar `wacht-op-tekenkeuze`.
- AM krijgt notificatie *"TM heeft akkoord namens klant afgekeurd: '{feedback}'"* met knoppen `[Open AVP]` `[Probeer opnieuw]`.
- Audit-event: `tm-goedkeuring-afgewezen` met TM-feedback in audit-log.

```
┌─ Aanvraag afwijzen — feedback verplicht ────────────────────┐
│                                                               │
│  Aanvraag van Sander voor ABC Metaal afwijzen.               │
│                                                               │
│  Reden voor afwijzing (verplicht):                           │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ Bv. "Onderbouwing onvoldoende — bel ajb Jan bij klant." ││
│  └─────────────────────────────────────────────────────────┘│
│                                                               │
│  ⓘ Sander ontvangt deze tekst als notificatie en in de      │
│    audit-log van dit AVP.                                    │
│                                                               │
│             [Annuleren]   [Aanvraag afwijzen →]              │
└───────────────────────────────────────────────────────────────┘
```

---

## D. Notification-engine — handelingsperspectief

> **Principe:** notificaties hebben **altijd** een knop met de logische volgende actie. Geen "FYI"-meldingen.

### Notificatie-events (Namens-klant flow)

| Event | Trigger | Notificatie-tekst | Actie-knop(pen) |
|---|---|---|---|
| Klant vraagt hulp tijdens invullen | Klant klikt "Hulp nodig?" in portal (route 1) | "Susanna van ABC Metaal vraagt hulp bij het AVP." | `[Bel klant]` `[Open AVP]` |
| Klant reageert niet op uitvraag | 7 dagen na uitvraag-mail | "ABC Metaal heeft 7 dagen niet gereageerd op je documenten-uitvraag." | `[Stuur reminder]` `[Bel klant]` |
| Mail goedkeuring verzonden | Auto na P15-confirm | (geen notificatie — alleen audit-event + tijdlijn) | — |
| Klant heeft mail geopend | Tracking-pixel hit | "Susanna heeft de mail voor ABC Metaal geopend." (informatief) | `[Open dossier]` |
| Klant reageert niet op goedkeuringsmail | 7 dagen na verzending | "Susanna heeft je goedkeuringsmail 7 dagen niet beantwoord." | `[Stuur reminder nu]` `[Akkoord vastleggen]` `[TM-override aanvragen]` |
| Klant antwoordt niet op reminder | 7 dagen na reminder | "Reminder voor ABC Metaal blijft onbeantwoord." | `[TM-override aanvragen]` `[Bel klant]` |
| TM heeft override goedgekeurd | TM-actie | "TM heeft override goedgekeurd voor ABC Metaal." | `[Open AVP]` |
| TM heeft override afgekeurd | TM-actie | "TM heeft override afgekeurd: '{feedback}'." | `[Open AVP]` `[Probeer opnieuw]` |
| Klant heeft alsnog getekend | Klant-actie | "Susanna heeft het AVP getekend." | `[Open AVP]` |
| Klant heeft per mail akkoord gegeven | AM markeert in modal §7.2 | (interne audit-bevestiging — geen notificatie nodig) | — |

### Notificatie-instellingen (configureerbaar per tenant)

In `/app/instellingen` (alleen TM/HR Admin):

```
┌─ Notificatie-instellingen ──────────────────────────────┐
│                                                           │
│  Reminder-timing                                          │
│                                                           │
│   Geen reactie op uitvraag-mail:    [ 7 ] dagen          │
│   Geen reactie op tekenverzoek:     [ 7 ] dagen          ���
│   Geen reactie op reminder:         [ 7 ] dagen          │
��                                                           │
│   ⓘ Lagere waardes kunnen klanten als pushy ervaren;     │
│     hogere waardes vertragen je dossier-doorloop.        │
│                                                           │
│                                              [Opslaan]   │
└───────────────────────────────────────────────────────────┘
```

Defaults: 7 dagen op alle drie. Min: 1 dag. Max: 30 dagen.

### Notificatie-bundeling

Om notificatie-spam te voorkomen bij AMs met veel klanten:

- **Tot en met 3 wachtende AVPs van hetzelfde event-type:** elke AVP krijgt een eigen notificatie-rij.
- **Meer dan 3:** bundelen onder één **expandable** notificatie:

```
┌─ Notificaties (5 nieuw) ────────────────────────────────┐
│                                                           │
│  ▸ 5 AVPs wachten op reminder            [Bekijk lijst] │
│    (klik om uit te klappen)                              │
│                                                           │
│  • Susanna Linker (ABC Metaal) heeft getekend  [Open]   │
│  • TM heeft akkoord goedgekeurd voor XYZ BV    [Open]   │
└───────────────────────────────────────────────────────────┘
```

Klik op `[Bekijk lijst]` of de bundel-rij toont uitklappend de individuele AVPs, elk met eigen actie-knop. Per individuele actie (reminder versturen, TM-aanvraag) wordt die specifieke AVP uit de bundel verwijderd.

---

## E. Statussen (smart-form store / dashboard)

| Status | Wanneer | Volgende acties |
|---|---|---|
| `concept-wacht-op-docs` | Email-uitvraag verzonden, geen docs | AM upload docs → ga verder |
| `namens-klant-in-progress` (intern: `assistent-in-progress`) | AM is in `/portal/*` aan het invullen | Doorgaan met Smart Form |
| `ter-goedkeuring-bij-klant` | P15 bevestigd — auto-mail verstuurd, klant aan zet | AM kan op elk moment route 1 of 2 starten, of reminder sturen |
| `wacht-op-tm-override` | TM-aanvraag ingediend (route 2) | TM keurt goed/af |
| `geaccordeerd-door-klant` | Modal §7 verzonden — `acceptanceMethod` ∈ {`klant-tekening`, `mail-reply`, `andere-bron`} | Componentenwijzer-generatie |
| `geaccordeerd-via-tm-override` | TM keurde goed — `acceptanceMethod = 'tm-override'` | Componentenwijzer-generatie |

**Vervallen statussen (t.o.v. eerdere versie):**

| Was | Wordt | Waar |
|---|---|---|
| `wacht-op-tekenkeuze` | `ter-goedkeuring-bij-klant` | rename — actor expliciet |
| `wacht-op-handtekening` | `ter-goedkeuring-bij-klant` | merge — magic-link is een bewijsmodaliteit, niet een aparte status |
| `wacht-op-akkoord-mail` | `ter-goedkeuring-bij-klant` | merge — idem; "akkoord-per-mail" is bewijsmodaliteit van klant-akkoord |
| `geaccordeerd-via-mail` | `geaccordeerd-door-klant` (`acceptanceMethod = 'mail-reply'`) | merge — bewijsmodaliteit als attribuut |
| `wacht-op-tm-goedkeuring` | `wacht-op-tm-override` | rename — "override" benoemt de aard van het verzoek concreter |
| `geaccordeerd-namens-klant` | `geaccordeerd-via-tm-override` | rename — consistent met `wacht-op-tm-override` |

---

## F. Versionering & M-AVP-impact

> **Achtergrond:** het AVP is de basis voor alle M-AVPs van een klant. Wijzigingen in een AVP-versie kunnen dus doorwerken in M-AVPs via de Diff-engine. De namens-klant flow voegt één extra pad toe: een AVP V1.0 met `signature-type: namens-klant` die later alsnog door de klant kan worden bevestigd.

### Drie scenario's na TM-goedkeuring "namens klant" (stap c)

**Scenario A — Klant tekent later, zonder wijzigingen**
- Klant opent magic-link, leest, klikt akkoord, geen edits.
- AVP blijft **V1.0**, maar `signature-type` upgrade van `namens-klant` → `getekend-door-klant`.
- Audit-trail: *"V1.0 oorspronkelijk getekend namens klant op {datum} door {TM}. Bevestigd door klant op {datum}."*
- **Impact M-AVPs:** geen — inhoud is identiek.

**Scenario B — Klant opent magic-link en wijzigt iets vóór tekenen**
- AVP wordt **V1.1** (`signature-type: getekend-door-klant`).
- Diff-engine vergelijkt V1.0 ↔ V1.1:
  - **Minor change** → suppletie ter kennisgeving naar bestaande M-AVPs.
  - **Major change** → bestaande M-AVPs krijgen status `review-nodig`, AM-actie vereist.
- **Impact M-AVPs:** afhankelijk van Diff-engine-uitkomst (zie Diff-engine spec).

**Scenario C — Klant negeert ook de magic-link**
- AVP V1.0 — namens klant blijft de actieve versie.
- M-AVPs leunen op deze V1.0.

### Magic-link gedrag na stap c

De magic-link **blijft actief** na TM-goedkeuring, maar toont een disclaimer:

```
┌─ AVP voor ABC Metaal ───────────────────────────────────────┐
│                                                               │
│  ⚠ Dit AVP is op 06-05-2026 namens jou geaccordeerd door    │
│    Mark Janssen (Team Manager TecqGroep), omdat we geen     │
│    reactie ontvingen op eerdere verzoeken.                   │
│                                                               │
│  Je kunt dit AVP alsnog bevestigen of wijzigingen            │
│  doorvoeren — bij wijzigingen ontstaat een nieuwe versie.    │
│                                                               │
│  [Bekijk AVP]  [Akkoord zoals het nu is]  [Wijzigen]         │
└───────────────────────────────────────────────────────────────┘
```

### Versionerings-overzicht

| Trigger | Versie | Signature-type | M-AVP-trigger |
|---|---|---|---|
| Klant tekent direct (a) | V1.0 | `getekend-door-klant` | nieuwe baseline |
| Akkoord per mail (b) | V1.0 | `akkoord-per-mail` | nieuwe baseline |
| TM-goedkeuring (c) | V1.0 | `namens-klant` | nieuwe baseline |
| Klant bevestigt c later, geen wijz. (scenario A) | V1.0 | upgrade naar `getekend-door-klant` | geen |
| Klant wijzigt na c (scenario B) | **V1.1** | `getekend-door-klant` | Diff-engine → minor/major |

> **Diff-engine-logica (minor vs major change) wordt in een eigen spec uitgewerkt.** Dit document beschrijft alleen de raakvlakken vanuit de namens-klant flow. Zie `docs/diff-engine.md` (TBD).

---

## G. Dashboard-impact

Per AVP-rij in `/app/dashboard`:
- **Status-badge** (kleur volgt status: amber voor concept/wacht, blauw voor in-progress, groen voor afgerond, rood voor wacht-op-tm).
- **Route-marker** ("Klant zelf" / "Namens klant") als kleine subtitle.
- **Notificatie-pill** als er een handelingsperspectief openstaat (bv. "reminder beschikbaar").
- **Actie-menu**:
  - Open / doorgaan
  - Wissel route (confirm-modal)
  - Status-acties (afhankelijk van status — bv. "Stuur reminder", "Vraag TM-goedkeuring aan")

---

## H. Bestanden die geraakt worden

| File | Wijziging |
|---|---|
| `src/views/app/DashboardPage.vue` | "+ Nieuwe AVP" knop opent `POpstartModal`; status-badges + route-markers + notificatie-pills per rij; nieuwe tegel "Wacht op klant-goedkeuring" |
| **Nieuw:** `src/components/avp-create/POpstartModal.vue` | Geconsolideerde opstart-modal (route + docs in één) |
| **Nieuw:** `src/components/avp-create/PEmailUitvraagModal.vue` | Email-uitvraag-modal (hergebruikt door beide routes) |
| **Nieuw:** `src/components/layout/PNamensKlantBanner.vue` | Sticky oranje banner met "[AM] namens [Klant]" + terug-knop |
| `src/layouts/PortalLayout.vue` | Render `PNamensKlantBanner` als smart-form-store route = `namens-klant` |
| `src/views/portal/SmartFormPage1.vue` | Toon "Namens-klant context"-blok in Namens-klant-modus |
| **Nieuw:** `src/views/portal/SmartFormFinishPage.vue` | Bevestigingsscherm met "AVP verzonden naar klant" + `[Terug naar TecqGroep]`. Triggert auto-mail + status-transitie naar `ter-goedkeuring-bij-klant`. |
| **Nieuw:** `src/components/avp-mail/PGoedkeuringMailTemplate.vue` | Mail-template (NL) met magic-link-CTA + PS-blok mail-reply. Gebruikt door auto-mail én reminder. |
| **Nieuw:** `src/components/avp-dossier/PWachtOpKlantTegel.vue` | Dashboard-tegel "Wacht op klant-goedkeuring" — filtert AVPs op `ter-goedkeuring-bij-klant` met `assignedAm === currentUser.id` |
| **Nieuw:** `src/components/avp-dossier/PTweeRoutesBlok.vue` | Twee-routes-blok in dossier-detail: "Akkoord vastleggen" + "TM-override aanvragen" + ghost-links |
| **Nieuw:** `src/components/avp-dossier/PDossierTijdlijn.vue` | Tijdlijn-paneel met events (mail-verzonden, mail-geopend, magic-link-geopend, klant-akkoord-vastgelegd, etc.) |
| **Nieuw:** `src/components/avp-dossier/PAkkoordVastleggenModal.vue` | Modal met **drie tabs** (Klant heeft getekend / Per mail / Andere bron). Vervangt eerdere `PAkkoordPerMailModal`. |
| **Nieuw:** `src/components/avp-dossier/PTmOverrideModal.vue` | TM-override-aanvraag met automatisch-ingevulde checklist uit dossier-tijdlijn + onderbouwing (min. 50 tekens). Vervangt eerdere `PTmGoedkeuringModal`. |
| `src/views/app/InstellingenPage.vue` | Sectie "Reminder-timing" (alleen zichtbaar voor TM/HR Admin) |
| `src/stores/smart-form.ts` | `route: 'klant' \| 'namens-klant'`; status-enum-update (zie sectie E); nieuwe AVP-velden `acceptanceMethod` + `acceptanceProof`; acties (`setRoute`, `sendApprovalMail`, `sendReminderNow`, `recordKlantAkkoord`, `requestTmOverride`) |
| `src/stores/notifications.ts` (nieuw of bestaand) | Mock notification-engine met event-types uit sectie D (incl. `mail-geopend`, `magic-link-geopend`) |
| `src/mock/abc-company.ts` of `mock/avp-list.ts` | 4-5 demo-AVPs voor verschillende status-paden — incl. één met `acceptanceMethod: 'mail-reply'` en één met `'andere-bron'` voor visuele verificatie |
| `src/components/dev/Devk t de Panel.vue` | Sectie "AM Demo" met sprongen naar: P15-confirm, mail-geopend, magic-link-geopend, klant-tekent, klant-mail-reply, TM-override-aanvraag, TM-override-goedgekeurd, TM-override-afgewezen |

**Componenten die zijn weggevallen** ten opzichte van de eerdere file-lijst (3-routes-uitwerking):

| Was | Vervangen door |
|---|---|
| `PTekenverzoekModal.vue` (mail voor stap a) | Auto-mail in `SmartFormFinishPage.vue` + `PGoedkeuringMailTemplate.vue`; geen aparte modal meer |
| `PReminderMailModal.vue` (stap b reminder-mail) | Hergebruik van `PGoedkeuringMailTemplate.vue` met intro-variant; trigger via `[Stuur reminder nu]`-knop in dossier |
| `PAkkoordPerMailModal.vue` | Geïntegreerd als tab "Per mail" binnen `PAkkoordVastleggenModal.vue` |
| `PTmGoedkeuringModal.vue` | Hernoemd naar `PTmOverrideModal.vue` (consistent met status `wacht-op-tm-override`) |

---

## I. Edge cases & open puntjes

- **AM logt uit tijdens email-modal:** AVP staat als concept opgeslagen voordat modal opent → geen data-verlies.
- **AM wisselt midden in flow van Namens-klant → Klant zelf:** ingevulde data blijft, route-marker wijzigt, klant krijgt magic-link mail. Confirm-modal vereist.
- **Klant tekent terwijl AM al stap b heeft ingezet:** klant-handtekening wint altijd; openstaande mail-modal wordt automatisch gesloten met toast "Klant heeft al getekend".
- **TM is afwezig:** out-of-office-functionaliteit / TM-stand-in is out of scope deze iteratie.
- **AM probeert stap c zonder ooit a of b ingezet te hebben:** TM-modal toont waarschuwing "Geen eerdere pogingen geregistreerd — weet je zeker dat je direct namens-klant wilt aanvragen?"
- **Configureerbare reminder-timing per AVP-niveau:** out of scope — alleen tenant-niveau.
- **Multi-AM samenwerken op één AVP:** out of scope. Bestaande "tijdelijke editing-overdracht"-flow uit ROLES-AND-RIGHTS §6.1 blijft van toepassing.

---

## J. Demo-acceptatie

De demo werkt als reviewer kan:

1. In `/app/dashboard` op `[+ Nieuwe AVP]` klikken → opstart-modal verschijnt met **één** scherm (route + docs gecombineerd).
2. "Namens klant" + "docs heb ik" kiezen → AM landt direct in `/portal/upload` met **oranje banner** zichtbaar.
3. Smart Form doorlopen en zien dat banner sticky meeschuift door alle pagina's incl. G&A.
4. P1 toont "Namens-klant context"-blok met AM-naam en bron-documenten.
5. P15 bevestigen → bevestigingsscherm verschijnt: *"AVP opgeslagen en zojuist verzonden naar [klant]"*. Geen kaart-keuze meer.
6. `[Terug naar TecqGroep]` → terug op AM-dashboard. Tegel "Wacht op klant-goedkeuring" toont het nieuwe dossier met "verstuurd 28 apr".
7. Via Dev Jump panel `mail-geopend`-event triggeren → tegel toont "mail geopend [datum]"; tijdlijn in dossier toont een nieuw event.
8. Dossier openen → twee-routes-blok verschijnt. `[Akkoord vastleggen →]` opent modal met drie tabs.
9. Tab "Per mail" — datum, onderwerp, korte tekst-excerpt invullen → `[Akkoord vastleggen]` → status wordt `geaccordeerd-door-klant` met badge "akkoord per mail" + audit-event.
10. Op een tweede demo-AVP route 2 doorlopen: `[TM-override aanvragen →]` → onderbouwing met auto-checklist → wisselen naar TM-rol → goedkeuren in `/app/override-approvals` → terug naar AM → status `geaccordeerd-via-tm-override` zichtbaar.
11. In `/app/instellingen` reminder-timing aanpassen (zichtbaar als TM/HR Admin) — default 7 dagen, instelbaar per tenant.

---

## Open vragen voor volgende sessie

1. **Banner-tekst bij meerdere klanten in tabbladen:** als AM 2 AVPs naast elkaar open heeft (bv. 2 browser tabs), is per-tab context duidelijk? Mogelijk OK omdat URL anders is, maar testen tijdens demo-review.
2. **Email-template variabelen voor stap b "akkoord vastleggen":** moet onderwerp/afzender via klikbare audit-link openen in mailclient? Of alleen tekstuele vastlegging? *(Voorstel: alleen tekstuele vastlegging — een deep-link valt buiten scope.)*
3. **TM-stand-in / out-of-office:** wat als TM langere tijd niet beschikbaar is en stap-c-aanvragen blijven liggen? Out of scope deze iteratie.
4. **Diff-engine-spec:** moet apart uitgewerkt worden — minor vs. major change criteria, M-AVP-review-flow, audit-trail koppeling.

### Beantwoorde vragen (sessie 2026-05-04, ochtend)

- ✅ **TM wijst af:** verplicht feedback-veld (min. 10 karakters), AVP terug naar AM met TM-feedback in notificatie en audit-log. Zie sectie C.
- ✅ **Notificatie-bundeling:** tot 3 individueel, vanaf 4 expandable bundel. Zie sectie D.
- ✅ **Akkoord-per-mail bewijs:** datum + onderwerp + afzender + optionele screenshot/.eml upload. Zie sectie C stap b. *(Achterhaald — sinds avond-revisie zit dit in modal §7.2 van post-completion-spec, met ietwat ander veld-set: datum, onderwerp, korte tekst-excerpt, optionele upload.)*

### Beantwoorde vragen (sessie 2026-05-04, avond — "3 → 2 routes" + auto-mail)

- ✅ **Aantal routes na finish:** twee — "Akkoord vastleggen" (route 1, drie bewijsmodaliteiten via tabs) en "TM-override aanvragen" (route 2). De eerdere drie cards zijn samengevoegd waar het bewijs-attributen waren.
- ✅ **Mail naar klant:** automatisch verstuurd op P15-confirm. Bevat magic-link-CTA én PS-blok voor mail-reply-akkoord. Geen aparte "Verstuur tekenverzoek"-modal.
- ✅ **Step-down in moment-compliancy:** `klant-tekening` > `mail-reply` > `andere-bron` > `tm-override`. Vastgelegd als `acceptanceMethod`-attribuut op de AVP, niet als aparte status.
- ✅ **AM-controle:** geen 14-dagen-lock. AM kan op elk moment route 1 of 2 starten of `[Stuur reminder nu]` klikken.
- ✅ **Tracking:** mail-geopend en magic-link-geopend events op de dossier-tijdlijn. Informatief, niet auto-trigger.
- ✅ **Klant-niet-akkoord:** *geen feature in de app.* Mail-tekst (§4.1 post-completion-spec) instrueert de klant bij vragen contact op te nemen; vervolg loopt buiten Parify. Eerdere voorgenomen status `wacht-op-amendement-door-am` is geschrapt.
- ✅ **Termijnen:** auto-reminder na **7 dagen**, daarna geen verdere auto-mails. Configureerbaar per tenant door TM/HR Admin via `/app/instellingen`. Geen escalatie-lock — AM kan op elk moment route 1 of 2 initiëren.
- ✅ **Bron-trail in klant-rapport:** *bewust weggelaten.* Bron-trail blijft uitsluitend AM-zicht in het dossier; klant-rapport is een leesbaar geheel zonder per-regel-attributie. Klant kan details bij AM opvragen.
- ✅ **Klant tekent ná stap c:** klant-akkoord wint altijd. Drie scenario's (A geen wijz., B wijz., C negeert) uitgewerkt. Zie sectie F.
