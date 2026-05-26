# v0 Brief - Parify Interface Lab

## Doel

Gebruik de lightweight interface lab als functionele bron voor de nieuwe v0-uitwerking van Parify 2.0.

v0 moet niet proberen de HTML-demo pixel-perfect over te nemen. De HTML-demo is bedoeld om functionaliteit, schermverdeling, rollen, zichtbaarheid en statuslogica helder te maken.

De v0-uitwerking moet het bestaande Parify design system blijven volgen.

## Bronnen

Gebruik deze documenten samen:

- `docs/2026-05-26-parify-canon-audit-checklist.md`
- `docs/2026-05-26-parify-deep-reference-statusmatrix.md`
- `docs/2026-05-26-inlener-demo-scenarios.md`
- `docs/2026-05-25-parify-interface-lab-handoff.md`
- `docs/2026-05-26-v0-floating-demo-bar.md`
- `docs/2026-05-11-parify-product-context-handover.md`
- `docs/ROLES-AND-RIGHTS.md`
- `docs/DESIGN-SYSTEM.md`

Functionele HTML-schets:

- `docs/sketches/parify-interface-lab.html`

## Prioriteit

1. Maak eerst de klant/inlener-interface correct.
2. Daarna pas de interne TecqGroep views.
3. Gebruik de floating demo bar voor scenario/rol/omgeving.
4. Verwijder de oude demo springboard/login-scenario-kiezer.

## Niet Onderhandelen

Klant mag nooit zien:

- Componentenwijzer / CW
- TAP
- Plaatsingsbewijs / plaatsingsbevestiging
- Interne classificaties zoals major, minor, patch
- Interne routes zoals TM-fiat, akkoord via bron, stilzwijgend akkoord

Klant mag wel zien:

- AVP
- M-AVP
- CV
- Klant-eigen uploads
- Plaatsingenoverzicht
- Afgesloten plaatsingen

Terminologie:

- Gebruik `start plaatsing`
- Gebruik `plaatsing actief`
- Gebruik `einde plaatsing`
- Gebruik nooit `indienst`, `in dienst`, `uitdienst`, `uit dienst`

## UX-Principe

Elke pagina moet voldoen aan:

> Duidelijk. Minimaal. Trefzeker.

Vermijd:

- Uitleg om de uitleg
- Dubbele links naast elkaar die hetzelfde doen
- Interne proceswoorden op klantpagina's
- Te lange statusteksten
- Tabellen die eigenlijk uitlegdocumentatie zijn
- Activiteiten/logboeken als primaire UI wanneer er geen directe actie is

## Floating Demo Bar

Implementeer de floating demo bar uit:

- `docs/2026-05-26-v0-floating-demo-bar.md`

De bar bevat alleen:

- `Environment`
- `Role`
- `Scenario`
- `Demo explanation`
- `Refresh`

Alle labels in deze demo bar zijn Engels.

## Klant / Inlener Pagina's

### Inbox

De Inbox is de primaire ingang voor open acties en kennisgevingen.

Geen losse dashboardtegels als die geen actie toevoegen.

### AVP

Toon:

- Huidige AVP
- Status `Getekend en actief` of `Niet getekend`
- Actie `Bekijken` of `Open AVP`
- Archief

Niet tonen:

- `Overzicht AVP's`
- `Activiteiten`
- `Ondertekenaar aanwijzen` als het AVP al getekend is

### M-AVP

Toon M-AVP's als medewerker-specifieke arbeidsvoorwaardenprofielen.

Hou dit gescheiden van plaatsingen.

Actie:

- `Open M-AVP`
- `Bekijk M-AVP`

M-AVP opent in modal. Klant mag bekijken, niet downloaden.

### Plaatsingen

Toon plaatsingen als aparte lijst.

Statussen:

- `Start plaatsing`
- `Plaatsing actief`
- `Einde plaatsing`

Geen plaatsingsbevestiging tonen aan klant.

### Medewerkerdetail

Toon:

- Persoonsgegevens
- M-AVP status
- Plaatsingscontext
- Documenten: M-AVP en CV

Niet tonen:

- CW
- TAP
- Plaatsingsbevestiging

### Aanleveren

Gebruik `Aanleveren` als menu-item.

Formulier:

- Onderwerp
- Type
- Gekoppeld aan
- Bestand
- Toelichting
- Button `Aanleveren aan TecqGroep`

Na aanleveren is het item zichtbaar in Dossiercentrum als `In behandeling`.

Geen uitlegblok `Wat gebeurt daarna?`.

### Dossiercentrum

Toon klantzichtbare documenten en uploads.

Tabs kunnen zijn:

- Alle
- Parify Docs
- Uploads

Klant mag bekijken, niet downloaden.

### Document Openen

Elke actie `Bekijken` of `Open document` opent een grote documentmodal.

Modal-eisen:

- neemt een groot deel van de screen real estate in;
- document staat centraal en is scrollbaar;
- modal heeft duidelijke titel met documentnaam;
- sluitknop rechtsboven;
- documentgebied heeft eigen scrollbalk;
- bij lange documenten blijft de modalheader zichtbaar;
- zoomfunctie indien passend: `-`, percentage, `+`;
- geen downloadactie voor klant bij AVP/M-AVP;
- geen interne metadata tonen aan klant;
- acties in modal zijn rol- en documentafhankelijk.

Voor klantomgeving:

- AVP: bekijken, eventueel ondertekenen als tekenbevoegd en status `Niet getekend`;
- M-AVP: bekijken, eventueel ondertekenen als tekenbevoegd en status `Niet getekend`;
- CV: bekijken;
- klantupload: bekijken;
- CW/TAP/plaatsingsbevestiging nooit tonen.

De modal is bedoeld als documentviewer, niet als nieuwe pagina of mini-dashboard.

### Gebruikersbeheer

Alleen klant-admin.

Regel:

- Minimaal 1 actieve klant-admin blijft verplicht.

### Account

Klik op accountblok opent `Mijn profiel`.

Modal:

- rij `Naam` met waarde en knop `Wijzig`
- rij `E-mailadres` met waarde en knop `Wijzig`
- rij `Rol` met waarde en knop `Wijzig`
- onderaan `Uitloggen`

Geen aparte verzoek-flow.

Het accountblok moet in de klantomgeving expliciet zichtbaar blijven, omdat het laat zien welke rol de demo-view gebruikt.

Voorbeelden:

- Susanna Linker, `s.linker@abcmetaal.nl`, `Klant-gebruiker`
- Bart de Vries, `b.devries@abcmetaal.nl`, `Klant-admin`

Alleen klant-admin ziet `Gebruikersbeheer`.

Accountmodal details:

- Susanna Linker ziet alleen haar eigen profielvelden en `Uitloggen`.
- Bart de Vries ziet zijn profielvelden, `Gebruikersbeheer` en `Uitloggen`.
- Als Bart de laatste actieve klant-admin is, mag `Rol wijzigen` naar klant-gebruiker niet doorgaan.
- Foutmelding: `Er moet minimaal 1 klant-admin actief blijven.`

## Interne TecqGroep Views

Gebruik de interne schermen alleen als functionele richting:

- AM Inbox
- Wijziging intake
- HR-admin impact/duiding
- Niet gevonden
- Componentenwijzer overzicht/detail
- TM fiat/override
- Directie overzicht

Interne schermen mogen interne termen tonen. Klantschermen niet.

## Eerste v0 Prompt

Gebruik dit als startprompt:

```txt
Refactor the Parify 2.0 demo so scenario selection is controlled by a floating demo control bar instead of the current login/springboard scenario chooser.

Use docs/2026-05-25-parify-interface-lab-handoff.md as the source of truth for roles, visibility rules, status logic, and page behavior.
Use docs/2026-05-26-parify-deep-reference-statusmatrix.md for the deeper business rules behind the screens.
Use docs/2026-05-26-v0-floating-demo-bar.md for the floating demo bar implementation.

Keep the existing Parify design system. Do not copy the lightweight HTML styling. The HTML sketch is only a functional reference.

Focus first on the Customer environment:
- Inbox
- AVP
- M-AVP
- Plaatsingen
- Medewerkerdetail
- Aanleveren
- Dossiercentrum
- Account
- Gebruikersbeheer for Customer admin only

Use the concrete Customer scenarios from docs/2026-05-26-inlener-demo-scenarios.md. Do not invent generic demo states.

Apply these hard rules:
- Customer never sees CW, TAP, placement confirmation, major/minor/patch, TM fiat, akkoord via bron, or stilzwijgend akkoord.
- Customer can view AVP and M-AVP but cannot download them.
- Use only start plaatsing, plaatsing actief, einde plaatsing.
- Do not use indienst/uitdienst wording.
- Keep pages clear, minimal, and precise.
```
