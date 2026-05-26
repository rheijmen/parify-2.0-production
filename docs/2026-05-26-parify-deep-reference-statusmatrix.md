# Parify 2.0 Deep Reference - Statusmatrix, Rollen En Schermlogica

**Datum:** 2026-05-26  
**Doel:** diep referentiedocument voor v0, developers en verdere interface-besluiten.  
**Gebruik:** dit document is de inhoudelijke onderlaag onder de demo-schermen. De compacte handoff blijft handig voor snelle briefing; dit document bewaakt de logica.

Controleer dit document samen met:

- `docs/2026-05-26-parify-canon-audit-checklist.md`

## 0. Waarom Dit Document Bestaat

Parify 2.0 is inhoudelijk complex. Veel schermen lijken simpel, maar achter die schermen zitten afhankelijkheden tussen:

- klant/inlener;
- accountmanager;
- HR-admin;
- teammanager;
- directie;
- AVP;
- M-AVP;
- Componentenwijzer;
- plaatsing;
- documenten;
- wijzigingen;
- notificaties;
- audit.

Als we alleen pagina voor pagina ontwerpen, ontstaan fouten zoals:

- een plaatsing actief tonen zonder definitieve M-AVP-basis;
- klant een Componentenwijzer tonen;
- interne termen aan klant tonen;
- M-AVP en plaatsing te veel door elkaar halen;
- logboek/audit verwarren met dagelijkse interface;
- uitlegtekst tonen waar een gebruiker eigenlijk een duidelijke actie nodig heeft.

Daarom is dit document de referentie voor:

- statusmatrix;
- rolrechten;
- schermarchetypes;
- zichtbaarheid;
- afhankelijkheden;
- dev-briefing;
- v0-briefing.

Ontwerpprincipe:

> Duidelijk. Minimaal. Trefzeker.

## 1. Productgrondslag

Parify is geen traditioneel HR-, order- of personeelsportaal.

Parify is de arbeidsvoorwaardenlaag voor gelijkwaardig belonen bij tijdelijke arbeid. De kern is dat een uitzendkracht zoveel mogelijk gelijkwaardig wordt beloond aan een vergelijkbare vaste medewerker bij de inlener, inclusief relevante voordelen en secundaire arbeidsvoorwaarden.

Parify legt vast:

- welke arbeidsvoorwaarden bij de klant/inlener gelden;
- welke daarvan relevant zijn voor een specifieke tijdelijke medewerker;
- hoe die voorwaarden worden vertaald naar beloningscomponenten;
- welke documenten en besluiten daarbij horen;
- welke bewijslaag achteraf beschikbaar is.

Belangrijke nuance:

- De medewerker werkt nooit in Parify.
- De klant/inlener levert input, bekijkt en ondertekent waar nodig.
- TecqGroep voert regie, beoordeelt arbeidsvoorwaardelijke impact en bewaakt bewijsbaarheid.

## 2. Kernobjecten

### Klant / Inlener

De klant is de organisatie waar de tijdelijke medewerker werkt.

Voorbeeld:

- ABC Metaal B.V.

De klant heeft:

- klantgebruikers;
- klant-admins;
- mogelijke tekenbevoegde personen;
- een klantbreed AVP;
- plaatsingen;
- M-AVP's per medewerker/plaatsing;
- klant-eigen uploads.

### AVP

AVP = Arbeidsvoorwaardenprofiel.

Het AVP is klantbreed. Het beschrijft de arbeidsvoorwaardenbasis van de klant.

Belangrijk:

- Er is altijd maar één actieve AVP-versie.
- Oudere AVP's zijn archief.
- De klant ziet alleen `Niet getekend` of `Getekend`.
- Interne routes zoals akkoord via bron of stilzwijgend akkoord zijn niet klantzichtbaar.

### M-AVP

M-AVP = Medewerker-specifiek arbeidsvoorwaardenprofiel.

De M-AVP vertaalt het klantbrede AVP naar de specifieke situatie van één tijdelijke medewerker.

Inputvariabelen kunnen onder meer zijn:

- voornaam;
- geboortedatum;
- functie;
- relevante werkervaring;
- rooster;
- salaris/uurprijs;
- eventueel leeftijdsafhankelijke regels;
- andere medewerker-specifieke kenmerken.

Uren horen vooral bij de plaatsing/plaatsingsbevestiging, niet als kernbasis van het M-AVP-concept.

### Profiel / Shortcut

Een profiel is geen nieuw formeel object dat de klant onderhoudt.

Het is een mogelijke shortcut:

- Als Parify ziet dat een nieuwe M-AVP lijkt op een eerder patroon, kan Parify voorstellen om een profiel/voorzet te gebruiken.
- Bijvoorbeeld: `Lasser ploegendienst`.
- De klant kan zo sneller een M-AVP doorlopen.

Een profiel is dus:

- een slimme voorzet;
- gebaseerd op overeenkomende inputvariabelen;
- geen aparte statusmachine;
- geen object dat de klant handmatig hoeft te beheren.

### Componentenwijzer

De Componentenwijzer wordt automatisch gegenereerd zodra een M-AVP definitief/getekend is.

De Componentenwijzer:

- is intern-only;
- is een calculatie en mappinglaag;
- vertaalt onderdelen uit de M-AVP naar beloningscomponenten;
- bevat hoofdstukken zoals inzettoeslag, declaratie, separate facturatie en overige vastlegging;
- kan door AM/HR-admin worden geopend;
- kan als XLS worden geëxporteerd;
- kan als nieuwe immutable versie worden opgeslagen als interne bewerking nodig is.

Klant mag Componentenwijzer nooit zien of downloaden.

### Plaatsing

Een plaatsing is de werkrelatie/context waarin een tijdelijke medewerker bij een klant werkt.

Terminologie:

- `start plaatsing`
- `plaatsing actief`
- `einde plaatsing`

Niet gebruiken:

- `indienst`
- `in dienst`
- `uitdienst`
- `uit dienst`
- `uitdiensttreding`

Een plaatsing kan alleen actief zijn op basis van een eerdere definitieve M-AVP.

### Plaatsingsbevestiging / Plaatsingsbewijs

De plaatsingsbevestiging is een extern document en wordt intern geüpload.

Klant ziet dit document niet.

In Parify is het onderdeel van de interne workflow om de plaatsing te sluiten/openen/activeren, maar niet van het klantportaal.

### TAP

TAP = Toelichting Arbeidsvoorwaardenprofiel.

De medewerker raakt Parify alleen via TAP.

TAP is intern zichtbaar/behandelbaar door TecqGroep, niet klantzichtbaar in deze demo.

## 3. Rollen En Verantwoordelijkheden

### Klant-gebruiker

Kan:

- eigen account bekijken/wijzigen;
- AVP bekijken en invullen waar relevant;
- M-AVP bekijken en ondertekenen als tekenbevoegd;
- plaatsingen bekijken;
- medewerkerdetail bekijken;
- klant-eigen documenten/uploadstatus bekijken;
- document of melding aanleveren.

Kan niet:

- gebruikers beheren;
- CW/TAP/plaatsingsbevestiging zien;
- interne classificaties zien.

### Klant-admin

Kan alles van klant-gebruiker plus:

- gebruikers uitnodigen;
- rollen wijzigen;
- gebruikers deactiveren;
- klantgebruikers beheren.

Harde restrictie:

- minimaal 1 actieve klant-admin blijft verplicht.

### Tekenbevoegde

Tekenbevoegdheid is een capability, geen aparte primaire demo-rol.

Kan worden gekoppeld aan:

- klant-gebruiker;
- klant-admin;
- specifieke AVP/M-AVP context.

### Accountmanager

AM is case owner en klantcontact.

De AM:

- volgt klant op;
- verwerkt klantuploads als intake;
- begeleidt AVP/M-AVP routes;
- ziet plaatsingsbewijs intern;
- opent CW en exporteert XLS;
- kan klant/plaatsing context gebruiken;
- zet waar nodig door naar HR-admin.

AM is niet de arbeidsvoorwaardelijke eindbeslisser.

### HR-admin

HR-admin is verantwoordelijk voor arbeidsvoorwaardelijke duiding.

De HR-admin:

- beoordeelt arbeidsvoorwaardelijke impact;
- bevestigt/wijzigt classificatie;
- duidt CAO-wijzigingen;
- beheert mapping en grondslagen;
- behandelt niet gevonden CW-items;
- behandelt TAP;
- kan dossierpakket/auditcontext inzien waar nodig.

### Teammanager

TM behandelt uitzonderingsroutes:

- akkoord via bron;
- stilzwijgend akkoord;
- override/fiat;
- patch/minor waar interne goedkeuring vereist is.

TM is geen standaard bottleneck voor elke wijziging.

### Directie

Directie is read-only.

Ziet:

- open items;
- reactietijden;
- doorlooptijden;
- prestaties AM/TM;
- trends.

## 4. Blok 1 - Klantaccount, Gebruikers En Tekenbevoegdheid

### Statussen

| Status | Betekenis | Klantzicht | Actie |
| --- | --- | --- | --- |
| Klant actief | Klant kan Parify gebruiken | Ja | Geen |
| Klant gearchiveerd | Klant niet meer actief | Alleen waar relevant | Interne actie |
| Klant-admin actief | Minimaal één admin aanwezig | Ja | Beheer mogelijk |
| Laatste klant-admin | Guardrail actief | Ja indien actie geprobeerd | Degraderen/deactiveren blokkeren |
| Klant-gebruiker actief | Gebruiker kan inloggen | Ja | Account gebruiken |
| Gebruiker gedeactiveerd | Gebruiker kan niet meer inloggen | Voor admin zichtbaar | Heractiveren of archief |
| Tekenbevoegdheid gekoppeld | Gebruiker mag tekenen in context | Ja via tekenactie | Ondertekenen |

Niet nodig:

- Klant gepauzeerd. Samenvoegen met gearchiveerd.
- Medewerkergegevens incompleet als formele status op klantniveau.
- Klantgegevens compleet als formele status: formulieren hebben verplichte velden.

### Accountmodal

Klik op accountblok opent `Mijn profiel`.

Toont:

- Naam + `Wijzig`
- E-mailadres + `Wijzig`
- Rol + `Wijzig`
- Uitloggen

Geen aparte verzoek-flow.

## 5. Blok 2 - AVP

### Basisregels

- AVP is de eerste verplichte actie.
- AVP moet uitgestuurd en getekend/verwerkt zijn voordat M-AVP's kunnen worden verstuurd.
- `+ AVP uitvraag` is de start.
- Daarna: AVP verstuurd / open bij klant.
- `AVP ingediend / wacht op beoordeling` is bij eerste indiening geen kernstatus.
- `AVP correctie gevraagd` vermijden. De klant kan zelf aanpassen of er wordt opnieuw een AVP-uitvraag gedaan.
- `AVP eindrapport klaar` = `AVP wacht op ondertekening`.

### Klantlabels

Klant ziet alleen:

- `Niet getekend`
- `Getekend`

Als klant op status klikt:

- eindrapport openen;
- ondertekenen als tekenbevoegd;
- bij wijzigingsbehoefte: nieuwe AVP-uitvraag verzoeken/route starten.

### Interne alternatieve routes

Interne routes bestaan, maar zijn niet klantzichtbaar:

- akkoord via bron;
- stilzwijgend akkoord;
- TM-fiat;
- override.

Teammanager heeft hier rol wanneer geen klant-handtekening komt maar wel akkoord volgens bron/stilzwijgend akkoord.

### Wijzigingen

Bij iedere wijziging is voor klant zichtbaar dat er een aanpassing is geweest.

Maar:

- major kan leiden tot formele ondertekening;
- minor/patch zijn zichtbaar ter kennisgeving;
- klant ziet niet de termen major/minor/patch.

## 6. Blok 3 - M-AVP

### Basisregels

- M-AVP is medewerker-specifiek.
- M-AVP kan pas na definitief/getekend/verwerkt AVP.
- M-AVP heeft vergelijkbare alternatieve routes als AVP:
  - klant ondertekent;
  - akkoord via bron;
  - stilzwijgend akkoord;
  - AM-assisted route;
  - TM-fiat waar nodig.

### Klantlabels

Klant ziet:

- `Niet geopend`
- `Niet getekend`
- `Getekend`

Klant ziet niet:

- akkoord via bron;
- stilzwijgend akkoord;
- patch;
- major/minor;
- interne goedkeuring.

### M-AVP En Plaatsing

M-AVP en plaatsing zijn verschillende objecten.

Wel geldt:

- een actieve plaatsing moet een eerdere definitieve M-AVP-basis hebben;
- een nieuwe open M-AVP-versie kan bestaan naast een actieve plaatsing op vorige M-AVP;
- de M-AVP-pagina hoeft geen plaatsing-statusmachine te worden.

### Profielvoorstel

Parify kan een profiel/shortcut voorstellen als input lijkt op eerdere M-AVP's.

Voorbeeld:

> Karim (12-07-'89) komt overeen met profiel `Lasser ploegendienst`. Wil je deze voorzet gebruiken?

Profiel is:

- shortcut;
- klantvriendelijke versneller;
- geen aparte beheerpagina;
- geen formele status.

## 7. Blok 4 - Componentenwijzer

### Basisregels

- CW ontstaat automatisch na definitieve/getekende M-AVP.
- Klant mag CW niet bekijken of downloaden.
- CW is intern-only.
- AM en HR-admin mogen openen.
- AM en HR-admin mogen XLS exporteren.
- AM ziet oude CW-versies.
- Nieuwe opslag leidt tot immutable nieuwe versie.

### Geen Statussen

Niet gebruiken als status:

- CW aangepast;
- CW controle nodig;
- CW nog niet mogelijk;
- CW XLS gedownload;
- CW verwerkt richting opvolgend systeem.

Wel loggen:

- XLS download;
- versie aangemaakt;
- mapping aangepast;
- export gemaakt.

### Niet Gevonden

Interessant en belangrijk:

- Items die uit M-AVP/CW komen maar geen mapping hebben, komen in `Niet gevonden`.
- HR-admin moet hier iets mee.
- Oplossing geldt voor toekomstige mapping, niet retroactief.

Niet in `Niet gevonden`:

- items die klant bewust heeft afgewezen;
- items die klant als niet van toepassing heeft aangegeven.

Mappinglaag kan complex zijn:

- SETU-gebaseerde indelingen;
- mapping-items;
- calculatieregels;
- grondslagen;
- branchespecifieke regels zoals STIPP/franchise/uitzendbranche-CAO.

Voor dev-briefing: maak dit geen simpel dropdownje. Het is een domeinmodel.

## 8. Blok 5 - Plaatsingen

### Terminologie

Alleen:

- `start plaatsing`
- `plaatsing actief`
- `einde plaatsing`

Nooit:

- indienst;
- uitdienst;
- uit dienst;
- uitdiensttreding.

### Klantzicht

Klant ziet:

- plaatsingenoverzicht;
- actieve plaatsingen;
- afgesloten plaatsingen;
- medewerkerdetail;
- geen plaatsingsbevestiging.

### Interne Regels

- HR-admin en AM kunnen plaatsing beëindigen.
- Plaatsingsbevestiging wordt intern geüpload.
- Herkenning is normaal niet onzeker; het document is gestructureerd.
- Plaatsing is onderdeel van medewerkerdetail/springboard.

## 9. Blok 6 - Documenten En Dossiercentrum

### Klant Mag Zien

- AVP;
- M-AVP;
- CV;
- klant-eigen uploads;
- uploads die klant zelf heeft aangeleverd;
- archief via `Toon archief`;
- items `In behandeling`.

### Klant Mag Niet Zien

- CW;
- TAP;
- plaatsingsbevestiging;
- plaatsingsbewijs;
- interne auditpakketten.

### Download

Klant:

- mag AVP/M-AVP bekijken;
- mag AVP/M-AVP niet downloaden in de demo;
- mag CV bekijken;
- downloadrechten later expliciet bepalen per documenttype.

Intern:

- AM en HR-admin mogen belangrijke workflowdocumenten zien.
- Dossierpakket vooral voor HR-admin / auditcontext.

### Documentviewer / Documentmodal

Algemene regel:

- `Bekijken` of `Open document` opent geen nieuwe pagina, maar een grote modal.
- De modal beslaat een groot deel van het scherm.
- Het document zelf staat centraal in een scrollbaar documentgebied.
- Lange documenten hebben een eigen scrollbalk.
- De modalheader blijft zichtbaar.
- Voeg waar passend zoom toe: kleiner, percentage, groter.
- De modal toont documentnaam, type en status.
- De modal toont alleen acties die voor de rol en het documenttype zijn toegestaan.

Klantomgeving:

- AVP bekijken, maar niet downloaden.
- M-AVP bekijken, maar niet downloaden.
- CV bekijken.
- Klant-eigen uploads bekijken.
- Geen CW.
- Geen TAP.
- Geen plaatsingsbevestiging.
- Geen interne auditmetadata.

Interne omgeving:

- AM/HR-admin kunnen aanvullende acties hebben zoals downloaden/exporteren/delen/archiveren, afhankelijk van documenttype.
- Verwijderen is geen standaardactie.

### Dossierpakket

Nog te definiëren als productobject.

Mogelijke betekenis:

- zip/export met relevante documenten;
- auditlog;
- tijdlijn;
- bewijsstukken.

Niet prominent in dagelijkse UI.

## 10. Blok 7 - Wijzigingsmachine

### Kernroute Klantupload

Een klantupload zoals nieuw personeelshandboek begint niet bij HR.

Route:

1. Klant levert document/melding aan.
2. AM doet intake.
3. HR-admin duidt arbeidsvoorwaardelijke impact indien relevant.
4. HR-admin bevestigt/wijzigt classificatie.
5. AM volgt extern op richting klant.

### Rollen

AM:

- case owner;
- klantcontact;
- bron/context registreren;
- opvolging.

HR-admin:

- arbeidsvoorwaardelijke beoordeling;
- impactanalyse;
- classificatie.

TM:

- fiat/override waar route dat vereist.

### Classificaties

Intern:

- major;
- minor;
- patch.

Klant ziet deze termen niet.

### Impact Preview

Voordat definitief wordt gerouteerd, moet intern zichtbaar zijn:

- geraakte klant;
- geraakte AVP;
- geraakte M-AVP's;
- geraakte medewerkers;
- geraakte plaatsingen;
- aanbevolen route.

CW is geen aparte impact, want CW volgt automatisch uit M-AVP.

### Major

Kan leiden tot klantactie/ondertekening.

Maar er kan altijd een override/alternatieve route bestaan.

### Minor / Patch

Kan zonder klanttekening.

Wel:

- zichtbaar ter kennisgeving;
- intern goedgekeurd waar nodig;
- klant kan na openen als gelezen gelden.

## 11. Blok 8 - Inbox, Notificaties En Acties

### Principe

Inbox klinkt beter dan werkvoorraad.

De inbox toont:

- wat er nu aandacht vraagt;
- wat iemand kan afhandelen;
- wat ter kennisgeving is;
- wat in behandeling is.

### Klant Inbox

Voorbeelden:

- AVP staat klaar;
- M-AVP staat klaar;
- wijziging bekijken;
- aangeleverd document in behandeling;
- kennisgeving geopend/gelezen.

Voor de concrete klant-inbox itemcatalogus, zie:

- `docs/2026-05-26-inlener-demo-scenarios.md`

Belangrijk:

- Klant-inbox toont acties en relevante kennisgevingen.
- Klant-inbox is geen auditlog.
- Klant-inbox toont geen interne workflowstatussen.

### AM Inbox

Voorbeelden:

- Anouk - M-AVP niet geopend sinds 24-4;
- Nolian - AVP-mail geopend, geen reactie sinds 22-4;
- klantupload beoordelen;
- klant opvolgen;
- plaatsingsbewijs intern nodig.

### HR-admin Inbox

Voorbeelden:

- CAO-wijziging duiden;
- klantupload arbeidsvoorwaardelijk beoordelen;
- impact-preview controleren;
- niet gevonden mapping-item behandelen;
- TAP behandelen.

### TM Inbox

Voorbeelden:

- akkoord via bron fiatteren;
- stilzwijgend akkoord fiatteren;
- patch/override goedkeuren.

### Systeemguards

Sommige situaties worden door systeem voorkomen:

- geen actieve klant-admin bij AVP-uitsturen;
- M-AVP versturen zonder definitieve AVP;
- CW genereren zonder definitieve M-AVP;
- tekenen zonder tekenbevoegdheid;
- plaatsing activeren zonder benodigde interne basis.

## 12. Blok 9 - Audit, Bewijs En Logging

Audit is belangrijk, maar niet de dagelijkse interface.

Audit is:

- bewijs achteraf;
- beschikbaar op aanvraag;
- downloadbaar/exporteerbaar waar nodig;
- niet te prominent voor klant.

Loggen:

- accountwijzigingen;
- rolwijzigingen;
- ondertekening;
- akkoord via bron;
- stilzwijgend akkoord;
- document geopend;
- minor/patch gelezen;
- CW export;
- mappingwijziging;
- dossierpakket download;
- plaatsing start/einde.

Niet doen:

- audit als hoofdscherm voor klant;
- logboek verwarren met activiteit/inbox;
- te transparant maken waar praktijk complex is.

## 13. Blok 10 - Schermarchetypes

### Klant / Inlener

Benodigde schermen:

- Inbox
- AVP
- M-AVP
- Plaatsingen
- Medewerkerdetail
- Aanleveren
- Dossiercentrum
- Gebruikersbeheer
- Accountmodal
- Help & Contact
- Zoekmodal

### TecqGroep Intern

Benodigde schermen:

- AM Inbox
- Klanten / klantdetail
- Plaatsingen
- M-AVP's
- Wijziging intake
- Impact-preview
- HR-admin inbox
- CAO-wijziging duiden
- Niet gevonden
- Mapping en grondslagen
- Componentenwijzer overzicht
- Componentenwijzer detail/editor
- TM Inbox
- Audit/afdwinging
- Directie dashboard

### Demo Control

De floating demo bar vervangt springboard/login-scenario-keuze.

Controls:

- Environment
- Role
- Scenario
- Demo explanation
- Refresh

## 14. Dev-Briefing Implicaties

Developers moeten dit niet lezen als alleen UI.

Er zijn onderliggende modellen nodig voor:

- roles;
- capabilities;
- document visibility;
- status transitions;
- immutable versions;
- audit events;
- mapping items;
- classification;
- notifications;
- inbox items;
- customer-readable labels vs internal labels.

Belangrijke scheiding:

- interne status kan rijk zijn;
- klantlabel moet simpel zijn.

Voorbeeld:

Intern:

- M-AVP v1.1 open;
- plaatsing actief op eerdere definitieve M-AVP v1.0;
- klant heeft update nog niet geopend.

Klant:

- M-AVP: `Niet geopend`
- Plaatsing: `Plaatsing actief`

## 15. Open Punten

Nog verder uitwerken:

- technische status-ID's;
- allowed transitions;
- exacte audit event names;
- document downloadrechten per rol/documenttype;
- profielvoorstel-algoritme;
- SETU/mapping datamodel;
- dossierpakket definitie;
- hoe opdrachtbevestiging later zichtbaar/intern blijft;
- exacte search scopes en zoekmodalgedrag.
