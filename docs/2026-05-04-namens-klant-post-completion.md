# Namens-klant — Post-completion flow

> **Status:** Design-spec, niet geïmplementeerd.
> **Datum:** 2026-05-04 (rev. 2 — avond, na sessie "3 routes → 2")
> **Vervolg op:** [`2026-05-03-am-assistent-route-design.md`](./2026-05-03-am-assistent-route-design.md)
> **Raakt:** [`ROLES-AND-RIGHTS.md` §9](../../ROLES-AND-RIGHTS.md), `AvpStatus`-enum (`src/stores/smart-form.ts`).

## 1. Aanleiding & scope

De spec van 2026-05-03 beschreef de tekenflow als drie hierarchisch
gepresenteerde routes (a → b → c) op een **finish-screen** ná de
laatste Smart Form-pagina. In de demo-iteratie van 2026-05-04 is die
opzet op twee fundamentele punten herzien:

1. **Niet drie routes maar twee.** "Klant tekent in Parify" en
   "akkoord per andere bron" zijn allebei klant-akkoord — alleen de
   bewijsvorm verschilt. Ze worden gebundeld onder één route met
   meerdere bewijsmodaliteiten. TM-override blijft de tweede route.
2. **De eerste mail naar de klant gaat automatisch.** Het AVP is
   ingevuld op basis van bronnen en wacht alleen nog op klant-
   akkoord. Het rapport wordt direct na de laatste Smart Form-stap
   verstuurd — geen extra knop, geen extra modal. De AM blijft op
   elk moment de actor en kan iedere route opnieuw initiëren.

**Reden van het samenvoegen.** Voor de **AM in het dossier** is het
verschil tussen "klant heeft in systeem getekend" en "klant heeft per
mail akkoord gegeven" een **bewijs-attribuut**, geen aparte route. Het
gevolg is hetzelfde: het AVP is goedgekeurd door de klant. Drie cards
naast elkaar suggereerden inhoudelijk verschillende uitkomsten en dat
veroorzaakte verwarring.

**Reden van de automatische mail.** De namens-klant-modus bedient een
"niet-zo-eager-om-mee-te-werken"-klant. Hem extra drempels opwerpen —
inloggen, magic-link openen, navigeren — werkt averechts. We sturen
één mail met (a) een knop naar de beveiligde tekenpagina én (b) een
PS-blok dat een kort *"akkoord"*-antwoord óók geldt als
goedkeuring. Dat is een bewuste step-down in moment-compliancy:
formele tekening blijft het hoogste, maar mail-reply komt direct
daarna en is voor deze klantgroep haalbaarder.

Deze spec dekt:

- Wat er **automatisch** gebeurt direct na de laatste Smart Form-stap.
- Het **mail-template** dat naar de klant gaat, met PS-blok voor
  light-akkoord en tracking voor open-detectie.
- De **status-tegel** op het AM-dashboard die wachtende dossiers
  zichtbaar maakt zodra de AM weer in TecqGroep is.
- Het **dossier-detail-scherm** met twee routes: "Akkoord vastleggen"
  en "TM-override aanvragen".
- De **modals** (akkoord vastleggen met drie tabs; TM-override).
- De **statussen**, **bewijs-attributen** en **audit-events** door
  de tijd.

Out of scope (al gedekt elders of toekomstige spec):
- Klant-magic-link-tekenflow (zit in spec 2026-04-09).
- Notification-engine-implementatie (spec 2026-05-03 notification-engine).
- Diff-engine-criteria voor V1.0 → V1.1 (aparte spec `diff-engine.md`).
- Mail-reply auto-detectie via mailbox-integratie (buiten scope).

## 2. Statussen — één bron van waarheid

`AvpStatus` (in `src/stores/smart-form.ts`) is leidend. Deze spec
heeft twee gevolgen voor de enum: één hernoeming en één samenvoeging.

**Gewijzigd t.o.v. de huidige enum:**

| Was | Wordt | Reden |
|---|---|---|
| `wacht-op-tekenkeuze` | `ter-goedkeuring-bij-klant` | Verzonden naar klant, wacht op zijn actie. Volgt patroon `wacht-op-{actor}` / `ter-{toestand}`; sluit aan bij bestaande `ter-kennisgeving-aangenomen`. |
| `wacht-op-tm-goedkeuring` | `wacht-op-tm-override` | "Override" benoemt de aard van het verzoek concreter dan "goedkeuring"; voorkomt verwarring met de generieke goedkeuring die de klant zelf moet geven. |
| `geaccordeerd-via-bron` | (vervalt) | Wordt geattribueerd via `acceptanceMethod` op één gemeenschappelijke `geaccordeerd-door-klant`-status. |
| (nieuw) | `geaccordeerd-door-klant` | Generieke akkoord-status met sub-attribuut `acceptanceMethod`: `klant-tekening` \| `mail-reply` \| `andere-bron`. |
| (gehandhaafd) | `geaccordeerd-via-tm-override` | Eindstatus na TM-goedkeuring; `acceptanceMethod = 'tm-override'`. |
| (gehandhaafd) | `assistent-in-progress` | AM is bezig met Smart Form. |

**Bewijs als attribuut, niet als status.** Op de AVP-record komen
twee nieuwe velden:

```ts
acceptanceMethod?:
  | 'klant-tekening'      // Magic-link-tekening in Parify zelf.
  | 'mail-reply'          // Klant antwoordde op de mail met "akkoord".
  | 'andere-bron'         // Telefoonnotitie / mail elders / fax / etc.
  | 'tm-override'         // TM accordeerde namens de klant.
acceptanceProof?: {
  capturedAt: ISODate
  capturedBy: UserId        // AM of TM, afhankelijk van methode
  reference?: string        // mail-onderwerp / link / korte beschrijving
  attachmentIds?: string[]  // optionele uploads (screenshots, PDFs)
}
```

Dit grain staat audit-zwaarte van WAADI/SUWI-toezicht toe (zie ook
spec 2026-05-03 sectie F en `ROLES-AND-RIGHTS.md` §9.4) zonder de
status-enum onnodig op te blazen.

## 3. Direct na de laatste Smart Form-stap

### 3.1 Wat de AM ziet

Op P15-`[Bevestig]` ziet de AM één korte bevestiging — geen kaarten,
geen keuzes. Conform `DESIGN-SYSTEM.md` §11.5 (restraint).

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

### 3.2 Wat er onder de motorkap gebeurt

Bij P15-`[Bevestig]` met `flowMode === 'assistent'`:

1. `smartFormStore.avpStatus = 'ter-goedkeuring-bij-klant'`.
2. `smartFormStore.flowMode` blijft `'assistent'` zolang de AM nog op
   /portal/* is — de banner blijft zichtbaar tot hij op `Terug naar
   TecqGroep` klikt.
3. `mockDataStore.updateAvpStatus(avpId, 'ter-goedkeuring-bij-klant')`.
4. **Mail wordt opgesteld en automatisch verzonden** naar de
   contactpersoon van de klant. Zie §4.
5. Audit-events worden vastgelegd (zie §10):
   - `avp-namens-klant-voltooid` met `{ at, by, sourceDocs, pages }`.
   - `goedkeuring-mail-verzonden` met `{ at, to, messageId, trackingToken }`.
6. Een **dashboard-notificatie** voor dezelfde AM:
   *"AVP voor ABC Metaal staat ter goedkeuring bij Susanna Linker."*
7. De `[Terug naar TecqGroep]`-knop roept `enterKlantRoute()` aan en
   pusht naar `/app/dashboard`.

**Belangrijk principe.** Hoewel de mail automatisch uitgaat, blijft
de AM op elk moment de actor: hij kan vanuit het dossier-detail
direct de override-route initiëren, een tweede mail sturen, of
"akkoord per andere bron" vastleggen — zonder wachttijd. Geen
14-dagen-lock zoals eerder voorgesteld.

## 4. De automatische mail naar de klant

### 4.1 Inhoud en toon

De mail is geformuleerd voor een lauwe klant. Geen jargon. Twee paden
(magic-link én mail-reply) op gelijkwaardige toon, met de magic-link
als duidelijke voorkeur.

```
Onderwerp: AVP ABC Metaal — graag jouw akkoord

Beste Susanna,

We hebben het AVP voor ABC Metaal samengesteld op basis van de
documentatie die jullie eerder aanleverden:
  • CAO Metaal & Techniek 2026
  • Personeelshandboek-ABC-Metaal.pdf

Graag jouw akkoord. Het rapport ligt klaar — twee kliks via deze
beveiligde link:

         [Open AVP-rapport en teken voor akkoord]

Heb je vragen of opmerkingen? Beantwoord deze mail of bel me direct
even — dan lopen we het samen door.

Met vriendelijke groet,
Sander de Vries — TecqGroep

P.S. Geen tijd om in te loggen? Stuur deze mail terug met "akkoord"
in de body — dan leggen wij dat als jouw goedkeuring vast.
```

**Regels:**
- Onderwerp bevat klantnaam en is actief geformuleerd.
- Body bevestigt op welke bronnen het AVP gebaseerd is — geeft de
  klant houvast om snel te scannen.
- Eén primary-CTA-knop, geen secundaire knoppen in de body.
- PS-blok is bewust onder de signature: **niet de gewenste route**
  (magic-link is dat), maar wel een legitiem alternatief.
- Tekst is door AM bewerkbaar voordat de demo-versie verstuurt — in
  productie kan dit een tenant-template worden met overrideable
  velden.

### 4.2 Tracking

In de mail zitten twee onafhankelijke signalen die de AM helpen
beslissen wanneer hij escaleert:

| Signaal | Mechanisme | Betekenis voor AM |
|---|---|---|
| `email_opened` | Tracking-pixel (1×1 PNG) op uniek-token-URL | Klant heeft mail in elk geval gezien |
| `magic_link_opened` | Klik op de magic-link met uniek token | Klant heeft de tekenpagina daadwerkelijk geopend |

Beide events landen op de **dossier-tijdlijn** (zie §6.2). De combinatie
"mail geopend, link niet geopend, geen reply na X dagen" is een sterk
signaal dat de klant het bewust wegklikt — wat de motivatie voor
"akkoord vastleggen via andere bron" of TM-override versterkt.

**Wat we niet doen:** auto-escaleren op basis van deze signalen.
Tracking is informatie voor de AM, geen trigger voor systeem-acties.

### 4.3 Reminder

Na 7 dagen zonder enige klant-actie verstuurt het systeem **één**
herinneringsmail (zelfde body, andere intro: *"Een vriendelijke
herinnering aan onderstaande aanvraag."*). Daarna geen verdere
auto-mails — de AM bepaalt zelf wanneer hij escaleert.

De 7 dagen is **configureerbaar per tenant** door TM/HR Admin via
`/app/instellingen` (zie spec 2026-05-03 §D). De AM kan bovendien op
elk moment in het dossier-detail op `[Stuur reminder nu]` klikken
zonder te wachten op de timer, en de auto-reminder weer uitzetten.

### 4.4 Wat de klant op de tekenpagina ziet — en wat niet

De magic-link opent een **schoon, leesbaar AVP-rapport**. Geen
Smart Form, geen invulvelden, geen Parry — alleen het rapport plus
één primaire actie (`[Akkoord — teken]`) en de signature van de AM.

**Wat de klant uitdrukkelijk niet ziet:**

- **De bron-trail per regel.** Onder elke AVP-waarde staat in het
  AM-dossier de herkomst (bv. *"uit CAO Metaal & Techniek 2026,
  art. 12.3"*). In het klant-rapport wordt deze laag **weggelaten**.
  Reden: voor een lauwe klant is bron-attributie ruis die de drempel
  om te tekenen verhoogt; een AVP-rapport hoort als één leesbaar
  geheel te ogen, niet als auditrapport.
- Versie-historie van het AVP.
- Audit-events of dossier-tijdlijn.
- Tweede actieknop *"Niet akkoord — opmerkingen"*. Als de klant
  vragen heeft, leest hij dat in de mail (§4.1) en neemt contact
  op buiten Parify — geen aparte applicatie-flow nodig.

**Wat de klant wél ziet:**

- AVP-samenvatting per onderwerp (loon, toeslagen, ATV, pensioen,
  reiskosten, etc.) als kale leesbare tekst.
- Welke bedrijfsbronnen zijn gebruikt (top-of-page, één regel:
  *"Samengesteld op basis van CAO-Metaal-2026 + jullie
  Personeelshandboek."*) — hoog-over, niet per regel.
- Naam en handtekening van de AM die het rapport heeft samengesteld.
- Eén knop: `[Akkoord — teken]`.

**De bron-trail blijft uitsluitend AM-zicht** in het dossier-detail
(zie §6.1, het "Bron"-blok bovenaan, en §6.2 voor de tijdlijn). Wil
de klant na het zien van het rapport detail over een specifieke
regel, dan vraagt hij dat **telefonisch of per mail bij de AM** op
— net zoals de afspraak in route 1 (klant vult zelf) buiten Parify
om wordt afgehandeld.

> **Audit-impact.** Doordat de bron-trail aan AM-zijde volledig en
> aan klant-zijde afwezig is, voldoet de WAADI-redelijkheid: wij
> kunnen op elk moment laten zien op welke bronnen het AVP rust,
> de klant heeft een leesbaar rapport gezien voordat hij tekende,
> en de tijdlijn legt vast dat de klant het rapport heeft geopend
> en geaccordeerd. Bron-trail-onthouding aan klant-zijde is een
> UX-keuze, niet een audit-keuze; het bewijs blijft volledig.

## 5. AM-dashboard — "Wacht op klant-goedkeuring"-tegel

Het AM-dashboard krijgt een prominente blok-tegel direct onder de
welkomst-header. Verschijnt alleen als de AM ≥ 1 dossier in deze
status heeft.

```
┌─ Wacht op klant-goedkeuring ────────────────────────────────────┐
│                                                                  │
│  2 AVPs die je namens een klant hebt ingevuld wachten op        │
│  akkoord van de klant.                                           │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ ABC Metaal B.V.                  verstuurd 28 apr 2026   │  │
│  │ Susanna Linker     mail geopend 28 apr  ─  6 dagen wacht │  │
│  │                                       [Open dossier →]   │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Bouwbedrijf Janssen              verstuurd 02 mei 2026   │  │
│  │ Henk Janssen        mail nog niet geopend  ─  1 dag      │  │
│  │                                       [Open dossier →]   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  [Bekijk alle wachtende dossiers]                               │
└──────────────────────────────────────────────────────────────────┘
```

**Visuele regels** (per `DESIGN-SYSTEM.md` §6 + §11.5):
- Witte achtergrond, fijne 1px outline, geen kleur-fill.
- Eyebrow "Wacht op klant-goedkeuring" als sectiekop, geen icoon.
- "X dagen wacht" als platte tekst; geen badges, geen kleur.
- "mail geopend"-regel als platte subtitle wanneer tracking dat heeft
  gemeld; "mail nog niet geopend" anders. Wordt **niet** gebruikt om
  acties op te baseren — alleen informatief.
- Eén primary-action per surface (`Bekijk alle wachtende dossiers`),
  per item alleen een ghost-link.

**Sortering.** Oudste eerst — wat het langst wacht ondervindt het
meeste risico op verval.

**Lege staat.** Bij 0 dossiers wordt de tegel **niet getoond**. Geen
"geen dossiers"-placeholder.

## 6. AM-dossier-detail — twee routes

Klikt de AM op `[Open dossier →]`, dan opent het dossier-detail
(`/app/klantbeheer/:customerId#avp-:avpId`). Bovenaan staat een
context-blok dat de twee acties aanbiedt — alleen zichtbaar als
`avp.status === 'ter-goedkeuring-bij-klant'`.

### 6.1 Twee routes-blok

```
┌─ AVP voor ABC Metaal B.V. ─────────────────────────────────────────┐
│                                                                      │
│  Status: ● Ter goedkeuring bij klant                                │
│  Verzonden: 28 apr 2026 14:23 — naar Susanna Linker                 │
│  Bron:   2 documenten ontvangen 25 apr 2026                         │
│            • CAO-Metaal-2026.pdf                                    │
│            • Personeelshandboek-ABC-Metaal.pdf                      │
│                                                                      │
│  ─────────────────────────────────────────────────────────────      │
│                                                                      │
│  Hoe staat het ervoor?                                               │
│                                                                      │
│  Susanna heeft de mail 6 dagen geleden geopend en de tekenpagina    │
│  niet bezocht. Geen reactie ontvangen.                              │
│                                                                      │
│  Volgende stap                                                       │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 1. Akkoord vastleggen                                        │  │
│  │    Voor wanneer Susanna heeft getekend, per mail heeft       │  │
│  │    bevestigd, of telefonisch akkoord heeft gegeven.          │  │
│  │                              [Akkoord vastleggen →]          │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  Of, als de klant via geen weg reageert:                            │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 2. TM-override aanvragen                                     │  │
│  │    Vereist goedkeuring van je Team Manager. Onderbouwing     │  │
│  │    van eerdere pogingen wordt automatisch opgehaald.         │  │
│  │                              [TM-override aanvragen →]       │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  Daarnaast kun je:                                                   │
│  • [Stuur reminder nu]   • [Bewerk en herverstuur AVP]              │
└──────────────────────────────────────────────────────────────────────┘
```

**Hierarchische cues** (zoals afgesproken in spec 2026-05-03):
- Optie 1 zit in een omkaderd blok met een dunne primary-rand. Optie
  2 is neutraal met fijne grijze rand.
- Tekstpredikaten signaleren escalatie: *"Of, als de klant via geen
  weg reageert..."*.
- Geen iconen op de keuzeblokken. Geen kleurkaarten naast elkaar.
  Conform §11.5 van het design-system.
- Twee secundaire ghost-links onder ("Stuur reminder nu", "Bewerk en
  herverstuur AVP") voor zijwegen die niet direct tot een eindstatus
  leiden.

### 6.2 Tijdlijn-paneel (audit-trail UI)

Onder het routes-blok komt een tijdlijn met alle dossier-events.
Dit is de **moment-compliancy-UI**: op elk moment kan de AM aantonen
wat het systeem heeft gedaan, wanneer, en met welke uitkomst.

```
┌─ Tijdlijn ──────────────────────────────────────────────────────────┐
│                                                                      │
│  ●  04 mei 14:23   Mail geopend door Susanna Linker                 │
│  │
│  ●  04 mei 09:01   Reminder verstuurd                               │
│  │                  (auto, 7-dagen-trigger)                         │
│  │
│  ○  28 apr 14:23   Mail verzonden naar s.linker@abcmetaal.nl        │
│  │                  Onderwerp: "AVP ABC Metaal — graag jouw akkoord"│
│  │
│  ○  28 apr 14:22   AVP voltooid namens klant                        │
│  │                  Bronnen: CAO-Metaal-2026.pdf,                   │
│  │                          Personeelshandboek-ABC-Metaal.pdf       │
│  │
│  ○  25 apr 11:04   Documenten ontvangen via mail                    │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

**Visueel:** witte achtergrond, hairline-outline, één-kolom-tijdlijn
zonder kleur-bullets — open cirkel voor systeem-events, gevulde
cirkel voor klant-acties (de relevante events). Conform §11.5.

Op elk later moment kan de AM in het dossier-detail terug om te zien
wát er gebeurd is en op welke basis hij of het systeem een
beslissing heeft genomen — exact wat WAADI/SUWI vereist bij audit.

## 7. Modal — "Akkoord vastleggen" (route 1)

Klik op `[Akkoord vastleggen →]` opent `PModal` (size: `xl`) met
**drie tabs**.

```
┌─ Akkoord van Susanna Linker vastleggen ────────────────────────┐
│                                                                  │
│  Hoe heeft Susanna akkoord gegeven?                             │
│                                                                  │
│  ┌─[ Klant heeft getekend ]─[ Per mail ]──[ Andere bron ]────┐ │
│  │                                                           │ │
│  │  [ tab-content varies — see 7.1 / 7.2 / 7.3 ]            │ │
│  │                                                           │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│           [Annuleren]                  [Akkoord vastleggen →]   │
└──────────────────────────────────────────────────────────────────┘
```

**Tab-volgorde — vast.** Conform de hierarchie van bewijs-zwaarte:

1. **Klant heeft getekend** (formele tekening — auto-detected)
2. **Per mail** (mail-reply als bewijs)
3. **Andere bron** (telefoon, document, overleg)

De AM klikt op de tab die hoort bij zijn werkelijke situatie. Bij
verzending wordt het juiste `acceptanceMethod`-attribuut + bewijs
weggeschreven. Status → `geaccordeerd-door-klant`.

### 7.1 Tab "Klant heeft getekend"

Deze tab is read-only. Wordt alleen actief als het systeem
geregistreerd heeft dat de klant via magic-link heeft getekend
(`magic_link_opened` + signature-event in audit). De tab toont de
data die het systeem heeft, met een knop *"Bevestigen"*.

```
┌── Klant heeft getekend ────────────────────────────────────────┐
│                                                                  │
│  ✓ Susanna Linker heeft op 04 mei 2026 14:48 getekend via      │
│    de beveiligde link.                                          │
│                                                                  │
│  Geen verdere invoer nodig — klik op "Akkoord vastleggen" om   │
│  het dossier af te sluiten.                                     │
│                                                                  │
│  IP: 84.241.x.x      Tijdzone: Europe/Amsterdam                 │
│  Browser: Safari iPad                                            │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

**Effect:** `acceptanceMethod = 'klant-tekening'`, `acceptanceProof`
overgenomen uit het signature-event.

**Wanneer disabled.** Als er geen signature-event in de audit-trail
zit, wordt deze tab grijs weergegeven met tooltip: *"Susanna heeft
nog niet getekend. Gebruik 'Per mail' of 'Andere bron'."*

### 7.2 Tab "Per mail"

Voor de step-down: klant heeft per mail een akkoord-antwoord
gestuurd (op de oorspronkelijke mail of op de reminder).

```
┌── Per mail ────────────────────────────────────────────────────┐
│                                                                  │
│  Datum mail-akkoord *           [04-05-2026]                    │
│  Onderwerp / referentie *       [Re: AVP ABC Metaal — graag... ]│
│  Korte tekst van klant *                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ "Helemaal akkoord, dank je. — Susanna"                  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Bewijs (sterk aanbevolen)                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Sleep .eml of screenshot hiernaartoe                   │   │
│  │  of [Bestand kiezen]                                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ⓘ Vindbare e-mailthread in je inbox volstaat ook              │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

**Verplicht:** datum, onderwerp, korte-tekst.
**Optioneel:** bewijs-upload.

**Effect:** `acceptanceMethod = 'mail-reply'`, `acceptanceProof = {
date, subject, excerpt, attachmentIds }`.

### 7.3 Tab "Andere bron"

Voor alles wat niet op tab 1 of 2 valt: telefoon, fax, document
buiten Parify, fysiek overleg.

```
┌── Andere bron ─────────────────────────────────────────────────┐
│                                                                  │
│  Type bron *                                                    │
│  ○ Telefoonnotitie                                              │
│  ● Getekend document buiten Parify                              │
│  ○ Persoonlijk overleg                                          │
│  ○ Anders                                                        │
│                                                                  │
│  Datum akkoord *               [04-05-2026]                     │
│  Wie heeft akkoord gegeven *   [Susanna Linker         ]        │
│  Onderwerp / referentie *      [Telefonisch akkoord    ]        │
│                                                                  │
│  Bewijs (sterk aanbevolen)                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Sleep document of foto hiernaartoe                     │   │
│  │  of [Bestand kiezen]                                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Eigen notitie                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Klant bevestigde telefonisch akkoord op alle pagina's.  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

**Verplicht:** type, datum, wie, onderwerp.
**Optioneel:** bewijs-upload, eigen notitie.

**Effect:** `acceptanceMethod = 'andere-bron'`, `acceptanceProof =
{ type, date, who, reference, attachmentIds, note }`.

### 7.4 Lichtgewicht-beleid (per `ROLES-AND-RIGHTS.md` §9.2)

Parify vereist niet dat AMs elke email uploaden. Een vindbare
e-mailthread in de inbox is acceptabel bewijs voor tab 7.2. De
"Bewijs"-zone is daarom geen verplicht veld — wel met sterke nudge
via een tooltip-icon dat uitlegt waarom (audit-trail bij escalatie,
bewijs richting toezichthouder).

### 7.5 Effect bij `[Akkoord vastleggen]` (alle tabs)

Op het moment van submit:

- `avp.status` → `geaccordeerd-door-klant`.
- `avp.acceptanceMethod` en `avp.acceptanceProof` ingevuld op basis
  van actieve tab.
- AVP wordt opgeslagen als V1.0.
- Audit-event `klant-akkoord-vastgelegd` met de ingevulde metadata
  als payload (zie §10).
- Eventuele bewijs-uploads gaan naar het dossier-documenten-blok.
- M-AVP-flow kan starten zoals normaal.
- Het twee-routes-blok in dossier verdwijnt; vervangen door:
  *"Geaccordeerd door Susanna Linker via mail op 04 mei 2026."*

## 8. Modal — "TM-override aanvragen" (route 2)

Klik op `[TM-override aanvragen →]` opent een onderbouwings-modal
(size: `xl`).

```
┌─ TM-override aanvragen ────────────────────────────────────────┐
│                                                                  │
│  Dit is een uitzonderingsroute. Je vraagt je Team Manager      │
│  om akkoord namens de klant te verlenen wanneer de klant niet  │
│  reageert ondanks pogingen.                                     │
│                                                                  │
│  Wat is er gebeurd? *                                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Mail verstuurd 28 apr — geopend door Susanna 28 apr     │   │
│  │ 14:23, geen kliks op tekenlink. Reminder 4 mei — geen   │   │
│  │ reactie. Telefonisch tweemaal voicemail ingesproken     │   │
│  │ 4 en 5 mei. Op basis van de aangeleverde documenten     │   │
│  │ (CAO-Metaal + personeelshandboek) is de AVP             │   │
│  │ inhoudelijk dekkend. Voortgang van M-AVPs vereist       │   │
│  │ formele afronding.                                      │   │
│  └─────────────────────────────────────────────────────────┘   │
│  Min. 50 tekens — maakt onderbouwing leesbaar voor TM           │
│                                                                  │
│  Bewijs van inspanning   (auto-ingevuld uit dossier-tijdlijn)  │
│  ✓ Mail verzonden        28 apr 2026                            │
│  ✓ Mail geopend          28 apr 2026                            │
│  ✓ Reminder verzonden    04 mei 2026                            │
│  ☐ Telefoonpogingen      (vrijwillig — vermeld in onderbouwing) │
│  ☐ Bewijsdocument        (vrijwillig — uploaden hieronder)      │
│                                                                  │
│  Door te versturen ga je akkoord met:                           │
│  • Het verzoek wordt vastgelegd in de audit-trail               │
│  • Je Team Manager ontvangt een notificatie en e-mail           │
│  • Het dossier blijft geblokkeerd tot de TM beslist             │
│                                                                  │
│           [Annuleren]   [Verstuur naar Team Manager →]          │
└──────────────────────────────────────────────────────��───���───────┘
```

**Validatie.** Onderbouwing minimaal 50 tekens. De auto-checkboxes
worden gevuld op basis van bestaande events in de tijdlijn — zo ziet
de TM in één oogopslag wat er ondernomen is, zonder dat de AM dat
handmatig moet typen.

**Effect bij `[Verstuur]`:**
- `avp.status` → `wacht-op-tm-override`.
- Audit-event `tm-override-aangevraagd` met `payload: { reason,
  evidenceFlags, autoEvidenceLinks }`.
- Een **override-request** wordt aangemaakt in
  `mockDataStore.overrideRequests` (al bestaand) en verschijnt in
  `OverrideApprovalsPage` (al gebouwd).
- AM-dossier toont nu een banner *"Wacht op goedkeuring van Tonnie
  Lansink (Team Manager) — aangevraagd 4 mei 2026."*

## 9. TM-zicht — `/app/override-approvals`

Bestaande pagina, ongewijzigd qua route en mechanisme. Inhoudelijke
update: het overzicht moet de **dossier-tijdlijn-snippet** plus
onderbouwing tonen, zodat de TM beslist op basis van zowel objectief
bewijs (uit tracking) als subjectieve motivatie (uit AM).

```
┌─ Goedkeuring AVP voor ABC Metaal B.V. ─────────────────────────┐
│                                                                  │
│  Aangevraagd door: Sander de Vries                              │
│  Op:               4 mei 2026 14:23                             │
│                                                                  │
│  Onderbouwing van AM:                                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Mail verstuurd 28 apr — geopend door Susanna 28 apr...  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Bewijs uit dossier-tijdlijn:                                   │
│  ✓ Mail verzonden        28 apr 2026                            │
│  ✓ Mail geopend          28 apr 2026 — door klant               │
│  ✓ Reminder verzonden    04 mei 2026                            │
│  • Magic-link niet geopend                                      │
│                                                                  │
│  AVP-inhoud:                                                    │
│  [Bekijk AVP-rapport in nieuw tabblad →]                        │
│                                                                  │
│  Bron-documenten:                                               │
│  • CAO-Metaal-2026.pdf                                          │
│  • Personeelshandboek-ABC-Metaal.pdf                            │
│                                                                  │
│  ┌─ Optioneel: feedback aan AM ────────────────────────────┐   │
│  │ [Tekstveld — verplicht bij afkeuren]                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│        [Afkeuren ↩]               [Goedkeuren — namens klant ✓] │
└──────────────────────────────────────────────────────────────────┘
```

**Bij goedkeuring:**
- `avp.status` → `geaccordeerd-via-tm-override`.
- `avp.acceptanceMethod = 'tm-override'`, `acceptanceProof = {
  approvedBy: TM-id, approvedAt, reason }`.
- Audit-event `tm-override-goedgekeurd`.
- Notificatie naar AM: *"Goedkeuring AVP ABC Metaal verleend door
  Tonnie Lansink op 5 mei 2026."*
- M-AVP-flow kan starten met disclaimer "namens klant geaccordeerd".

**Bij afkeuring:**
- Status-rollback naar `ter-goedkeuring-bij-klant`.
- Audit-event `tm-override-afgewezen` met TM-feedback.
- Notificatie naar AM met de feedback-tekst — AM kan opnieuw
  bewijs verzamelen, een mail-reminder sturen, of "Akkoord
  vastleggen" via andere bron kiezen.

## 10. Status-flow — visueel overzicht

```mermaid
stateDiagram-v2
    [*] --> assistent_in_progress : AM start namens-klant
    assistent_in_progress --> ter_goedkeuring_bij_klant : P15 confirm\n(mail uit)
    ter_goedkeuring_bij_klant --> geaccordeerd_door_klant : route 1\n(klant-tekening / mail-reply / andere-bron)
    ter_goedkeuring_bij_klant --> wacht_op_tm_override : route 2
    wacht_op_tm_override --> geaccordeerd_via_tm_override : TM keurt goed
    wacht_op_tm_override --> ter_goedkeuring_bij_klant : TM keurt af
    geaccordeerd_door_klant --> [*]
    geaccordeerd_via_tm_override --> [*]
```

Twee eindstatussen, beide geldige uitkomsten. Het verschil zit in
het `acceptanceMethod`-attribuut en het bijbehorende audit-spoor —
niet in een aparte status.

## 11. Audit-events — concreet

Aan `ActivityLogEntry.type` (in `src/stores/smart-form.ts`) toe te
voegen of aan te passen — deels bestaan ze al, deels nieuw. De
gewijzigde namen volgen de nieuwe terminologie.

| Event-type | Bestaand? | Wanneer |
|---|---|---|
| `concept-created` | bestaand | Wizard-modal: AM klikt "Start" |
| `avp-namens-klant-voltooid` | **nieuw** | P15 confirm in assistent-modus |
| `goedkeuring-mail-verzonden` | **nieuw** | Auto-mail uit op P15-confirm of bij `[Stuur reminder nu]` |
| `mail-geopend` | **nieuw** | Tracking-pixel hit |
| `magic-link-geopend` | **nieuw** | Klik op magic-link met uniek token |
| `klant-akkoord-vastgelegd` | **nieuw** | Modal §7 verzonden — payload bevat `acceptanceMethod` + proof |
| `tm-override-aangevraagd` | bestaand (was `assistent-tm-override-aangevraagd`) | Modal §8 verzonden |
| `tm-override-goedgekeurd` | bestaand (was `assistent-tm-override-aangenomen`) | TM klikt "Goedkeuren" |
| `tm-override-afgewezen` | **nieuw** | TM klikt "Afkeuren" met feedback |

**Vervallen / ge-renamed.**

| Was | Wordt | Reden |
|---|---|---|
| `assistent-akkoord-via-bron` | `klant-akkoord-vastgelegd` | Eén event voor alle drie de bewijsmodaliteiten; modaliteit in payload. |
| `tekenverzoek-verstuurd` | `goedkeuring-mail-verzonden` | "Tekenverzoek" suggereert formele tekening; we vragen in de eerste mail om akkoord (waarvan tekening de voorkeursvorm is). |

## 12. Wat de developer moet weten

1. **Status-transitie toevoegen.** Bij P15-confirm in
   `flowMode === 'assistent'`: zet `avpStatus` op
   `ter-goedkeuring-bij-klant` én roep een nieuwe `sendApprovalMail()`-
   actie aan op de smart-form-store. Klant-modus gaat naar
   `concept-pending-send` zoals nu.
2. **Status-rename.** `wacht-op-tekenkeuze` → `ter-goedkeuring-bij-klant`,
   `wacht-op-tm-goedkeuring` → `wacht-op-tm-override`. Beide hernoemingen
   moeten ook in mock-data, status-labels en eventuele toasts/teksten
   doorgevoerd worden.
3. **Status-merge.** `geaccordeerd-via-bron` (bestaand) komt te vervallen.
   In plaats daarvan komt `geaccordeerd-door-klant` met
   `acceptanceMethod`-attribuut. Bestaande gebruik van `geaccordeerd-via-bron`
   in mocks moet worden gemigreerd naar `geaccordeerd-door-klant` +
   `acceptanceMethod: 'andere-bron'`.
4. **Dashboard-tegel is dossier-overzicht.** Filter op
   `mockDataStore.avps` waar `status === 'ter-goedkeuring-bij-klant'`
   én `assignedAm === currentUser.id`.
5. **Twee modals zijn verschillend van size.** Modal §7 ("Akkoord
   vastleggen") is `xl` met drie tabs. Modal §8 ("TM-override") is `xl`
   met onderbouwingsveld + auto-checkboxes.
6. **Geen automatische email-verzending in de demo.** De auto-mail
   na P15-confirm is een toast + audit-event + tracking-stub. Geen
   echte SMTP. De "geopend" en "magic-link-geopend" events worden in
   de demo via DevJumpPanel gesimuleerd.
7. **`OverrideApprovalsPage` bestaat al.** TM-zicht wordt
   inhoudelijk uitgebreid met de tijdlijn-snippet uit het dossier.
   Mock-data en route bestaan al.
8. **Dossier-detail-page bestaat nog niet** als losse view — voor de
   demo opent de "Open dossier"-link op
   `/app/klantbeheer/:customerId#avp-:avpId` met een anchor naar
   het AVP-blok dat we toevoegen aan de bestaande klant-detail-pagina.
   Aparte route is over-engineering voor deze fase.
9. **Tijdlijn-paneel** is nieuw, maar moet visueel volledig binnen
   §11.5 van het design-system blijven — geen kleurcodering, geen
   icons, alleen typografische cues (open/gevulde cirkel, eyebrow,
   kleine subtitle).

## 13. Wat NIET in deze spec zit

- **Versie-upgrade na TM-override → klant tekent later alsnog.**
  Diagram C in spec 2026-05-03 dekt dit (V1.0 namens-klant → V1.1 getekend
  na klant-actie via magic-link met disclaimer). Implementatie volgt
  zodra magic-link-flow voor route 1 uitgewerkt is.
- **Reminder-engine.** De 7-dagen-trigger is een UI-tekst hier; de
  engine zelf zit in de notification-engine-spec.
- **Tenant-instelling voor reminder-window.** Reference naar
  `/app/instellingen` is voldoende; UI-detail is een aparte spec.
- **HR Admin als backstop voor TM.** `ROLES-AND-RIGHTS.md` §9.3
  noemt dit; voor de demo accepteren we alleen TM als approver.
- **Mailbox-integratie voor automatische detectie van mail-reply.**
  Een Outlook/Gmail-koppeling die detecteert dat de klant op de mail
  heeft geantwoord met "akkoord" en daarmee tab §7.2 vooraf invult,
  valt buiten scope. AM legt mail-reply-akkoord handmatig vast.
- **App-functionaliteit voor "Niet akkoord — opmerkingen".** *Bewust
  geen feature.* Een aparte knop op de tekenpagina, een status
  `wacht-op-amendement-door-am`, en een tijdslijn-event hiervoor zijn
  in de avond-revisie van 2026-05-04 geschrapt als overengineering
  voor de doelgroep van deze route. De mail (§4.1) instrueert de
  klant om bij vragen of opmerkingen contact op te nemen — het
  vervolg-gesprek loopt buiten Parify om. Als de input van de klant
  inhoudelijk leidt tot wijziging, dan opent de AM het bestaande
  AVP, doet de wijziging, en herstart de namens-klant-flow vanaf P15
  (nieuwe mail uit, nieuwe `ter-goedkeuring-bij-klant`-status).
- **Bron-trail in het klant-rapport.** *Bewust weggelaten.* Zie §4.4.
  Bron-trail blijft uitsluitend AM-zicht in het dossier; de klant
  ziet een leesbaar rapport zonder per-regel-attributie en kan
  details bij de AM opvragen.

## 14. Open vragen

> **Status.** De drie open vragen uit de eerdere versie van dit
> document (termijnen, niet-akkoord-met-opmerkingen, bron-trail) zijn
> beantwoord in de avond-sessie van 2026-05-04. Zie §4.3 (termijnen),
> §13 (niet-akkoord), en §4.4 (bron-trail). Hieronder staan alleen
> nog vragen die niet zijn gesloten.

1. **Tegel-zichtbaarheid.** Toont de "Wacht op klant-goedkeuring"-
   tegel ook dossiers die door **andere AMs** in dezelfde tenant zijn
   aangemaakt (collega-overdracht), of strict alleen eigen dossiers?
   Voorstel: alleen eigen dossiers, met een "Bekijk alle"-link voor
   teamoverzicht. Beslissing nodig voor implementatie.
2. **Reminder-tegel-locatie.** Hoort de "wacht 7 dagen"-reminder-
   prompt in dezelfde "Wacht op klant-goedkeuring"-blok, of in een
   aparte "Acties vereist"-blok? Voorstel: aparte blok met andere
   eyebrow, omdat de actie anders is (reminder sturen vs. route
   kiezen).
3. **Bewijs-upload bij Modal §7 (alle tabs).** Optioneel of toch
   verplicht? Voorstel: optioneel maar met sterke nudge — een gele
   info-tekst *"Zonder bewijs is je AVP-trail kwetsbaar bij
   escalatie"* als de AM de modal verstuurt zonder upload. Niet
   blokkerend.
