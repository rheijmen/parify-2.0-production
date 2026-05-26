# Parify Interface Lab - Handoff En Statusmatrix

**Datum:** 2026-05-25  
**Doel:** compacte source of truth voor de functionele demo, v0-briefing en developer-briefing.  
**Status:** werkdocument. Deze matrix is leidend voor mockups, maar kan worden aangescherpt als productbesluiten wijzigen.

## 1. Kernprincipe

Parify 2.0 is geen klassiek HR-portaal. Het is de arbeidsvoorwaardenlaag voor gelijkwaardig belonen bij tijdelijke arbeid.

De interface moet per rol antwoord geven op:

- Wat staat er nu?
- Wat moet ik nu doen?
- Wat mag ik zien?
- Wat mag ik niet zien?
- Welke stap volgt daarna?

Ontwerpregel:

> Duidelijk. Minimaal. Trefzeker.

## 2. Omgevingen En Rollen

### Klant / Inlener Omgeving

| Rol | Ziet | Mag doen |
| --- | --- | --- |
| Klant-gebruiker | Inbox, AVP, M-AVP, Plaatsingen, Dossiercentrum, Help, eigen account | AVP/M-AVP bekijken en tekenen indien tekenbevoegd, document of melding aanleveren, eigen account wijzigen |
| Klant-admin | Alles van klant-gebruiker plus gebruikersbeheer | Gebruikers uitnodigen/wijzigen/deactiveren, rollen wijzigen, eigen account wijzigen |

Harde accountregel:

- Er moet altijd minimaal 1 actieve klant-admin blijven.
- Een klant-admin kan zichzelf niet degraderen of deactiveren als hij/zij de laatste actieve klant-admin is.

### TecqGroep Intern

| Rol | Primaire verantwoordelijkheid |
| --- | --- |
| Accountmanager | Extern klantcontact, opvolging, intake klantuploads, cases begeleiden |
| HR-admin | Arbeidsvoorwaardelijke beoordeling, classificatie bevestigen/wijzigen, CAO-wijzigingen duiden, mapping/grondslagen beheren |
| Teammanager | Fiat/override bij alternatieve routes, akkoord via bron, stilzwijgend akkoord |
| Directie | Read-only overzicht op prestaties, open items, reactietijden en doorlooptijden |

## 3. Niet-Onderhandelbare Productregels

### Klantzichtbaarheid

Klant mag zien:

- AVP
- M-AVP
- CV
- Klant-eigen uploads
- Plaatsingenoverzicht
- Afgesloten plaatsingen

Klant mag niet zien:

- Componentenwijzer / CW
- TAP
- Plaatsingsbewijs / plaatsingsbevestiging
- Interne classificaties zoals major, minor, patch
- Interne routes zoals TM-fiat, akkoord via bron, stilzwijgend akkoord

Klant mag AVP en M-AVP bekijken, maar in de demo niet downloaden.

### Terminologie

Gebruik:

- `start plaatsing`
- `plaatsing actief`
- `einde plaatsing`

Niet gebruiken:

- `indienst`
- `in dienst`
- `uitdienst`
- `uit dienst`
- `uitdiensttreding`

### Logica

- AVP moet definitief/getekend/verwerkt zijn voordat M-AVP's kunnen worden verstuurd.
- Een M-AVP moet definitief/getekend zijn voordat een Componentenwijzer ontstaat.
- Een plaatsing kan alleen actief zijn op basis van een eerdere definitieve M-AVP.
- Als er een nieuwe M-AVP-versie openstaat, kan de plaatsing nog actief zijn op de vorige definitieve M-AVP.
- De klant ziet dan niet dat "plaatsing actief op M-AVP v1.0" als lange status; dit is interne context, geen klantstatus.

## 4. Demo Base Data

### Klant

| Object | Waarde |
| --- | --- |
| Klant | ABC Metaal B.V. |
| Label | Maintec |
| Accountmanager | Rik Heijmen |
| Klant-gebruiker | Susanna Linker, s.linker@abcmetaal.nl |
| Klant-admin | Bart de Vries, b.devries@abcmetaal.nl |
| Tekenbevoegde capability | Tonnie van Dijk, tonnie@abcmetaal.nl |

### Plaatsingen / M-AVP Voorbeelden

| Medewerker | Geboortedatum | Functie | Uren | M-AVP | Plaatsing |
| --- | --- | --- | --- | --- | --- |
| Karim | 12-07-'89 | Elektromonteur | 38u/week | v1.1 niet getekend | actief op eerdere definitieve M-AVP |
| Anouk | 03-04-'94 | Operator | 32u/week | v1.1 niet geopend | actief op eerdere definitieve M-AVP |
| Bram | 21-09-'81 | Monteur | 40u/week | v1.0 getekend | start plaatsing |
| Nolian | 18-02-'01 | Logistiek | 24u/week | v1.0 getekend | start plaatsing |
| Yasmine | 05-11-'97 | Administratief medewerker | 36u/week | niet geopend | wacht op M-AVP |

## 5. Klant / Inlener Schermen

### Inbox

Doel:

- Primaire ingang voor open acties en kennisgevingen.
- Geen tegels die alleen samenvatten zonder actie.

Toont bijvoorbeeld:

- AVP uitvraag afronden
- M-AVP bekijken/ondertekenen
- Major wijziging bekijken of ondertekenen, zonder het woord major te tonen
- Document/melding in behandeling
- Minor/patch kennisgeving als gewone kennisgeving, gemarkeerd als gelezen zodra geopend

### AVP

Klantvriendelijke statussen:

| Status | Klantlabel | Actie |
| --- | --- | --- |
| Nog niet ingevuld / first flow | Niet getekend | Open AVP |
| Wacht op ondertekening | Niet getekend | Bekijk en onderteken |
| Getekend | Getekend en actief | Bekijk |
| Nieuwe versie vereist klantactie | Niet getekend | Bekijk en onderteken |
| Minor/patch verwerkt | Getekend en actief | Bekijk kennisgeving indien relevant |

Pagina-opbouw:

- Titel: `Arbeidsvoorwaardenprofiel`
- Korte beschrijving: klantbreed arbeidsvoorwaardenprofiel van ABC Metaal B.V.
- `Huidige AVP`: v2.0, `Getekend en actief`, actie `Bekijken`
- `Archief`: v1.0, datum jaar eerder, actie `Bekijken`

Niet tonen:

- `Overzicht AVP's`
- `Activiteiten`
- `Ondertekenaar aanwijzen` wanneer AVP al getekend is
- Interne termen

### M-AVP

Doel:

- Overzicht van medewerker-specifieke arbeidsvoorwaardenprofielen.
- Gescheiden van plaatsingen.

Klantvriendelijke statussen:

| Status | Klantlabel | Actie |
| --- | --- | --- |
| Nog niet geopend | Niet geopend | Open M-AVP |
| Open / wacht op handtekening | Niet getekend | Open M-AVP |
| Getekend | Getekend | Bekijk M-AVP |
| Nieuwe versie open | Niet getekend | Open M-AVP |

Belangrijk:

- Geen aparte kolom `Plaatsing` nodig op de M-AVP-pagina, tenzij strikt nodig als context.
- Als er wel context nodig is, hou die kort en niet als statusmachine.
- M-AVP rapport opent in modal.
- Klant mag bekijken, niet downloaden.

### Plaatsingen

Doel:

- Overzicht van actieve en afgesloten plaatsingen.
- Geen M-AVP-ondertekenproces op deze pagina.

Klantvriendelijke statussen:

| Status | Label |
| --- | --- |
| Startdatum bekend, nog niet gestart | Start plaatsing |
| Actief | Plaatsing actief |
| Afgesloten | Einde plaatsing |

Niet tonen:

- Plaatsingsbevestiging
- Plaatsingsbewijs
- CW
- TAP
- Lange status zoals `Plaatsing actief op M-AVP v1.0`

### Medewerkerdetail

Doel:

- Klantcontext rond één persoon/plaatsing.
- Geen intern springboard.

Toont:

- Naam + geboortedatum
- Functie
- Uren
- M-AVP status
- Plaatsingsstatus
- Documenten: M-AVP en CV
- Persoonsgegevens

Niet tonen:

- Componentenwijzer
- TAP
- Plaatsingsbevestiging
- Interne activiteit/logboek als primaire interface

### Aanleveren

Voorkeursnaam:

- `Aanleveren`

Doel:

- Klant levert een document of melding aan TecqGroep.
- Klant hoeft niet te bepalen of iets formeel een wijziging is.

Formulier minimaal:

- Onderwerp
- Type: `Document aanleveren`, `Wijziging melden`, `Anders`
- Gekoppeld aan: klant algemeen of medewerker/plaatsing
- Bestand
- Toelichting
- Actie: `Aanleveren aan TecqGroep`

Na aanleveren:

- Zichtbaar in Dossiercentrum als `In behandeling`
- Route intern: klant -> AM intake -> HR duiding indien arbeidsvoorwaardelijk -> AM opvolging

Niet tonen:

- Uitlegtabel `Wat gebeurt daarna?`
- `Om hulp vragen` op dit scherm; hulp hoort bij Help & Contact

### Dossiercentrum

Klant ziet:

- AVP
- M-AVP
- CV
- Klant-eigen uploads
- In behandeling items
- Archief via `Toon archief`

Klant ziet niet:

- CW
- TAP
- Plaatsingsbevestiging

### Gebruikersbeheer

Alleen klant-admin.

Regels:

- Nieuwe gebruiker uitnodigen
- Rol wijzigen
- Gebruiker deactiveren
- Minimaal 1 actieve klant-admin blijft verplicht

### Accountmenu

Klik op accountblok opent `Mijn profiel`.

Modal:

- rij `Naam` met waarde en `Wijzig`
- rij `E-mailadres` met waarde en `Wijzig`
- rij `Rol` met waarde en `Wijzig`
- `Uitloggen`

Geen aparte `Verzoek indienen`.

Het accountblok is onderdeel van de demo-context en moet zichtbaar maken welke gebruiker/rol actief is. Klant-admin ziet `Gebruikersbeheer`; klant-gebruiker niet.

Susanna Linker:

- naam: Susanna Linker
- e-mail: s.linker@abcmetaal.nl
- rol: Klant-gebruiker
- geen Gebruikersbeheer

Bart de Vries:

- naam: Bart de Vries
- e-mail: b.devries@abcmetaal.nl
- rol: Klant-admin
- wel Gebruikersbeheer
- kan niet naar klant-gebruiker wijzigen als hij de laatste actieve klant-admin is

## 6. Interne Schermen

### AM Inbox

AM is case owner en klantcontact, niet arbeidsvoorwaardelijke eindbeslisser.

Typische items:

- Klantupload beoordelen
- AVP/M-AVP niet geopend
- M-AVP niet getekend
- Plaatsingsbewijs intern nodig
- Klant opvolgen

### Wijziging Intake

Route:

1. Klant uploadt/meldt iets of AM start intake.
2. AM registreert bron/context.
3. Parify toont impact-preview.
4. HR-admin duidt arbeidsvoorwaardelijke impact.
5. HR-admin bevestigt/wijzigt classificatie.
6. AM volgt extern op.

Impact-preview:

- Geraakte klant
- Geraakte AVP
- Geraakte M-AVP's
- Geraakte medewerkers/plaatsingen
- Geen CW als aparte impact; CW volgt automatisch uit M-AVP.

### HR-admin

Verantwoordelijk voor:

- CAO-wijzigingen duiden
- Arbeidsvoorwaardelijke impact beoordelen
- Classificatie bevestigen/wijzigen
- Niet gevonden CW-items opvolgen
- Mapping en grondslagen beheren
- TAP behandelen

### Niet Gevonden

Betekenis:

- Items uit M-AVP/CW die geen mapping hebben.
- Niet-gemapte items zijn niet blokkerend voor de huidige versie.
- Oplossingen gelden voor toekomstige mapping, niet retroactief.

Niet hier tonen:

- Bewust uitgesloten of door klant als niet van toepassing aangegeven items.

### Componentenwijzer

Intern-only.

Regels:

- Ontstaat automatisch na definitieve/getekende M-AVP.
- Klant mag CW niet zien en niet downloaden.
- AM en HR-admin mogen CW openen.
- AM en HR-admin mogen XLS exporteren.
- AM kan wijzigingen opslaan als nieuwe immutable versie.
- Oude CW-versies zijn zichtbaar voor AM.
- CW aangepast is geen status; nieuwe immutable versie is het resultaat.
- CW download is audit/log, geen status.

### TM Inbox

Teammanager behandelt:

- Akkoord via bron
- Stilzwijgend akkoord
- Override/fiat

TM is geen standaard bottleneck voor elke wijziging.

### Directie

Read-only.

Toont:

- Open items
- Reactietijden
- Doorlooptijden
- AM/TM prestaties

## 7. Wijzigingsmachine

### Interne Classificaties

Intern:

- Major
- Minor
- Patch

Klant ziet deze termen niet.

### Routes

| Type | Interne route | Klantzicht |
| --- | --- | --- |
| Major | HR duiding + klantactie / ondertekening | Nieuwe versie bekijken/ondertekenen |
| Minor | HR duiding + mogelijk TM-fiat | Kennisgeving / zichtbaar als aangepast |
| Patch | HR duiding + TM-fiat waar nodig | Kennisgeving / zichtbaar als aangepast |
| Akkoord via bron | TM-fiat | Klant ziet alleen getekend/niet getekend |
| Stilzwijgend akkoord | TM-fiat | Klant ziet alleen getekend/niet getekend |

### Escape / Heropenen

AVP/M-AVP kan worden heropend/gepatcht als escape-route.

Regel:

- Patch altijd via interne goedkeuring waar nodig.
- Klant ziet geen interne escape-taal.

## 8. Automatische Guards

Deze situaties mogen in de demo/data niet voorkomen:

- Geen actieve klant-admin bij uitsturen AVP.
- AVP niet definitief/getekend/verwerkt maar M-AVP versturen.
- M-AVP niet definitief maar CW genereren.
- Gebruiker zonder tekenbevoegdheid wil tekenen.
- Plaatsingsbevestiging ontbreekt bij activatie plaatsing.

Deze situatie mag wel voorkomen:

- Nieuwe M-AVP-versie staat open, terwijl plaatsing actief blijft op vorige definitieve M-AVP.

## 9. v0 Briefing Links

Gebruik deze docs samen:

- `docs/2026-05-26-parify-canon-audit-checklist.md`
- `docs/2026-05-26-parify-deep-reference-statusmatrix.md`
- `docs/2026-05-26-inlener-demo-scenarios.md`
- `docs/2026-05-26-v0-floating-demo-bar.md`
- `docs/2026-05-25-v0-brief-interface-lab.md` als aanwezig
- `docs/2026-05-11-parify-product-context-handover.md`
- `docs/ROLES-AND-RIGHTS.md`

## 10. Open Punt

Deze matrix is nog geen volledige technische statusmachine met IDs, databasevelden en transitions. Voor dev-briefing is nog nodig:

- status-ID's
- allowed transitions
- owner per transition
- visibility per role
- blocking/non-blocking rules
- audit events
