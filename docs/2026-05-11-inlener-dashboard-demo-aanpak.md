# Parify 2.0 - Inlener dashboard demo-aanpak

**Datum:** 2026-05-11  
**Bronnen:** `2026-05-06-inlener-dashboard-user-stories.md`, `2026-05-07-inlener-dashboard-user-stories.md`, `2026-05-11-parify-product-context-handover.md`, annotaties op de AM/Karim storyboard-demo  
**Doel:** een aparte demo-richting voor de inlener-omgeving, gebaseerd op wat we leerden uit het AM-dashboard en Karim springboard.

## 1. Kernidee

Het inlener-dashboard moet niet voelen als een traditioneel klantportaal, HR-portaal of orderoverzicht. Het moet voelen als een rustige werkomgeving die alleen verschijnt wanneer Parify iets van de inlener nodig heeft.

De inlener gebruikt Parify weinig. Daarom moet het dashboard niet proberen om rijk, permanent of analytisch te zijn. Het moet bij elk bezoek in een paar seconden antwoord geven op drie vragen:

1. Moet ik nu iets doen?
2. Waar vind ik mijn lopende AVP's, M-AVP's en medewerkers?
3. Wat is al vastgelegd, getekend of doorgegeven?

De les uit de Karim/AM-demo is dat de beste demo niet alleen losse schermen toont, maar momenten in de tijd. Voor de inlener moeten we dezelfde logica gebruiken: de primaire knoppen zijn geen decoratieve procespillen, maar een navigator door procesmomenten. Wanneer je op zo'n moment klikt, verandert de context onder de knoppen: actieblok, activiteiten, documenten, medewerkercontext en eventuele notificaties.

## 2. Ontwerpstelling

**Richting:** een minimalistisch inlener-springboard met een brede actielaag, beperkte notificaties, en compacte ingangen naar de belangrijkste contexten.

De inlener ziet geen interne operatie van TecqGroep. Geen AM-werkvoorraad, geen plaatsingsbevestigingsproces als orderadministratie, geen audit-overload, geen documentexport-cockpit. Wel ziet de inlener precies welke input of bevestiging nodig is om gelijkwaardige beloning te kunnen vastleggen.

Dit dashboard is dus niet:

- een orderportaal;
- een plaatsingsoverzicht;
- een document-uploadcentrum;
- een compliance-analyse-dashboard;
- een inbox met automatische herinneringen.

Dit dashboard is wel:

- een compacte lijst met open werk;
- een herstartpunt voor onderbroken AVP/M-AVP smart-forms;
- een statusbeeld van arbeidsvoorwaardenprofielen en medewerkers;
- een route naar medewerker-specifieke context;
- een plek waar wijzigingen en ondertekeningen netjes, feitelijk en zonder druk verschijnen.

## 3. Demo-principe: "Open werk eerst"

Het eerste viewport moet bijna volledig gaan over wat de inlener nu kan doen. Niet over KPI's, aantallen of uitleg.

Voorgestelde eerste schermlaag:

- Header met klantnaam links: `ABC Metaal`
- Globale zoekbalk rechtsboven: kleiner en rechts uitgelijnd
- Klein `EN` label met tooltip: `Engels niet beschikbaar`
- Linkernavigatie:
  - Dashboard
  - Arbeidsvoorwaardenprofiel
  - Medewerkers
  - Dossiercentrum
  - Help & Contact
  - Gebruikersbeheer
- Hoofdblok: `Nu gevraagd`
- Zijblok: `Signalen`
- Onderliggende tegels: `Arbeidsvoorwaardenprofiel`, `Medewerkers`, `Dossiercentrum`, `Gebruikersbeheer`

Geen hero, geen welkomsverhaal, geen procesposter. De intro over Parify hoort in de Start-AVP-flow, niet op het dashboard.

## 4. Basisscherm: dashboard

### 4.1 Dashboard-copy

Titel:

`Dashboard`

Subregel:

`Open werk, status en snelle ingangen voor ABC Metaal.`

Deze regel is bewust droog. Geen "welkom", geen "goed bezig", geen "risico". De inlener is hier om iets af te handelen.

### 4.2 Hoofdblok: Nu gevraagd

Breed blok, ongeveer 65-70% van de contentbreedte.

Het blok toont maximaal 4 items. Alles daarboven wordt samengevat met `Toon alle open items`.

Voorbeelditems:

| Wanneer | Wat | Context | Actie |
|---|---|---|---|
| Nu | M-AVP Karim staat klaar | Elektromonteur, 38u/week | Openen |
| Vandaag | AVP Metaal 2026 is nog bezig | Opgeslagen 11-05-'26, sectie 3 van 5 | Hervatten |
| 24-04-'26 | Anouk M-AVP ter ondertekening | Toegewezen door Susanna | Tekenen |
| 12-04-'26 | Minor wijziging in reiskostenregeling | 4 medewerkers geraakt | Bekijk wijziging |

Belangrijk: een item zegt altijd waarom het zichtbaar is. Niet met lange uitleg, maar met een feitelijke contextregel.

### 4.3 Zijblok: Signalen

Klein, rustig blok. Geen dominante waarschuwingen.

Voorbeeld:

- `2 open ondertekeningen`
- `1 AVP in Bezig`
- `5 medewerkers met getekende M-AVP`
- `Geen systeemmail verstuurd`

De laatste regel is interessant voor de demo: het laat subtiel zien dat de inlener niet wordt bestookt met reminder-mails. Maar het moet niet permanent als feature-uitleg bovenaan staan. Eventueel alleen als tooltip of kleine regel in het signalenblok:

`Herinneringen lopen via je accountmanager.`

### 4.4 Springboard-tegels

Vier compacte tegels onder de actielaag.

| Tegel | Hoofdtekst | Subtekst | Actie |
|---|---|---|---|
| Arbeidsvoorwaardenprofiel | `AVP Metaal 2026` | `Bezig - sectie 3 van 5` | Openen |
| Medewerkers | `12 medewerkers` | `3 vragen open` | Bekijken |
| Dossiercentrum | `Laatste documenten` | `AVP, M-AVP, Componentenwijzers` | Openen |
| Gebruikersbeheer | `5 gebruikers` | `1 uitnodiging open` | Beheren |

Voor een Gebruiker zonder beheerdersrechten wordt de laatste tegel vervangen door `Help & Contact`.

## 5. Dashboard-states als demo-navigator

Net als bij Karim moet het dashboard in de demo door tijd kunnen bewegen. Niet met veel schermen, maar met één scherm waarvan de context verandert.

Voorgestelde demo-buttons boven het dashboard:

1. `Nieuw`
2. `AVP bezig`
3. `M-AVP gevraagd`
4. `Wijziging`
5. `Op orde`

Deze buttons zijn voor de demo. In de echte app kunnen dit filters of states zijn, maar in de storyboard-demo mogen ze zichtbaar zijn als tijdnavigator.

### 5.1 State 1: Nieuw

**Moment:** de inlener is net uitgenodigd.

Hoofdactie:

`Start Arbeidsvoorwaardenprofiel`

Body:

`Vul de basis voor gelijkwaardige beloning bij ABC Metaal. Je kunt tussentijds stoppen en later verdergaan.`

Nu gevraagd:

| Wanneer | Wat | Context | Actie |
|---|---|---|---|
| Nu | Start AVP Metaal 2026 | Basis voor toekomstige M-AVP's | Starten |

Signalen:

- `Nog geen medewerkers in Parify`
- `Geen open ondertekeningen`
- `Magic-link actief`

Tegels:

- Arbeidsvoorwaardenprofiel: `Nog niet gestart`
- Medewerkers: `Nog geen actieve dossiers`
- Dossiercentrum: `Nog geen documenten`
- Help & Contact: `Contact: Rik van TecqGroep`

Demo-les:

De inlener ziet geen leeg dashboard met uitleg. Een leeg dashboard heeft altijd één heldere startactie.

### 5.2 State 2: AVP bezig

**Moment:** de inlener is begonnen met de AVP maar heeft hem niet afgerond.

Hoofdactie:

`Hervat AVP`

Body:

`Opgeslagen 11-05-'26 om 16:42. Je gaat verder bij sectie 3 van 5.`

Nu gevraagd:

| Wanneer | Wat | Context | Actie |
|---|---|---|---|
| Nu | AVP Metaal 2026 is nog bezig | Sectie 3 van 5 - Beloning | Hervatten |
| 10-05-'26 | Loonschalen toegevoegd | Document verwerkt in de smart-form | Bekijk |

Signalen:

- `1 AVP in Bezig`
- `AM ziet dat deze nog openstaat`
- `Geen automatische reminder-mail`

Tegels:

- Arbeidsvoorwaardenprofiel: `Bezig`
- Medewerkers: `Nog niet beschikbaar`
- Dossiercentrum: `2 uploads in AVP`
- Help & Contact: `Veelgestelde vragen`

Demo-les:

De "resume" ervaring is belangrijker dan het procesoverzicht. De gebruiker hoeft niet te zoeken waar ze gebleven was.

### 5.3 State 3: M-AVP gevraagd

**Moment:** de AVP is bruikbaar, en voor Karim is een medewerker-specifieke uitvraag nodig.

Hoofdactie:

`Vul M-AVP Karim in`

Body:

`Controleer de voorgestelde arbeidsvoorwaarden voor Karim. Dit duurt meestal 3 tot 5 minuten.`

Nu gevraagd:

| Wanneer | Wat | Context | Actie |
|---|---|---|---|
| Nu | M-AVP Karim staat klaar | Elektromonteur - 38u/week | Openen |
| Nu | Ondertekening kan worden gedelegeerd | Als iemand anders bevoegd is | Delegeren |
| 24-04-'26 | Anouk M-AVP staat nog open | Toegewezen door Susanna | Openen |

Signalen:

- `2 M-AVP's open`
- `1 gedelegeerde ondertekening`
- `3 medewerkers zichtbaar`

Tegels:

- Arbeidsvoorwaardenprofiel: `AVP Metaal 2026 - Getekend`
- Medewerkers: `3 medewerkers`
- Dossiercentrum: `7 documenten`
- Help & Contact: `Rik - Accountmanager`

Demo-les:

M-AVP is routine, dus de UI moet lichter zijn dan de AVP-intake. Eén duidelijke actie, context daaronder.

### 5.4 State 4: Wijziging

**Moment:** er is een wijziging in het AVP of een arbeidsvoorwaardelijke bron. De inlener moet een minor wijziging erkennen of een major wijziging opnieuw tekenen.

Hoofdactie bij Minor:

`Bekijk wijziging`

Body:

`Reiskostenregeling aangepast. Vier medewerkers zijn geraakt. Controleer de wijziging en bevestig dat je deze hebt gezien.`

Hoofdactie bij Major:

`Controleer en teken opnieuw`

Body:

`CAO Metaal 2026 is gewijzigd. Controleer de verschillen voordat Parify nieuwe M-AVP's hierop baseert.`

Nu gevraagd:

| Wanneer | Wat | Context | Actie |
|---|---|---|---|
| Nu | Reiskostenregeling gewijzigd | Minor - 4 medewerkers geraakt | Bekijk diff |
| Vandaag | AVP Metaal 2026 blijft geldig voor bestaande M-AVP's | Contract op moment van tekenen | Details |

Signalen:

- `1 wijziging te bekijken`
- `Bestaande M-AVP's blijven actief`
- `Geen export nodig`

Demo-les:

Wijzigingen moeten niet als paniek voelen. Feitelijk tonen wat verandert, wie geraakt wordt, en welke actie nodig is.

### 5.5 State 5: Op orde

**Moment:** er is niets open.

Hoofdactie:

Geen primaire actie.

Body:

`Er staat niets open voor ABC Metaal.`

Nu gevraagd:

Een rustige empty state:

`Geen open AVP's, M-AVP's of wijzigingen.`

Signalen:

- `5 medewerkers met getekende M-AVP`
- `Laatste activiteit: Karim M-AVP getekend op 28-01-'26`
- `Nieuwe vragen verschijnen hier`

Tegels:

- Arbeidsvoorwaardenprofiel: `AVP Metaal 2026 - Getekend`
- Medewerkers: `5 medewerkers`
- Dossiercentrum: `12 documenten`
- Help & Contact: `Contact en uitleg`

Demo-les:

Een lege staat moet vertrouwen geven, geen marketing. "Op orde" is genoeg.

## 6. AVP springboard

Naast het dashboard verdient de demo een aparte AVP-pagina. Niet als complete smart-form, maar als springboard rond de AVP-status.

### 6.1 AVP lifecycle-buttons

Voor demo:

1. `Start`
2. `Bezig`
3. `Controleren`
4. `Getekend`
5. `Wijziging`

Net als bij Karim: klikken verandert de context eronder.

### 6.2 AVP pagina-opbouw

Top:

- `AVP Metaal 2026`
- Status subtiel rechts: `Bezig`, `Getekend`, `Akkoord via bron`, `Stilzwijgend akkoord`, of `Gearchiveerd`
- Eén primaire actie

Midden:

- `Activiteiten`
- compacte lijst: wanneer, wat, actie

Onder:

- `Gebruikte bronnen`
- `Gekoppelde M-AVP's`
- `Dossiercentrum`

### 6.3 AVP state: Bezig

Actiepanel:

`Hervat AVP`

`Opgeslagen 11-05-'26 om 16:42. Je gaat verder bij sectie 3 van 5.`

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| 11-05-'26 | Sectie 2 afgerond door Tonnie | Hervatten |
| 10-05-'26 | Loonschalen toegevoegd aan AVP | Bekijk bron |
| 10-05-'26 | AVP gestart vanuit uitnodiging | Open |

### 6.4 AVP state: Controleren

Actiepanel:

`Controleer AVP`

`Alle verplichte onderdelen zijn ingevuld. Controleer de samenvatting voordat je tekent.`

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| 12-05-'26 | Samenvatting klaar voor controle | Controleren |
| 12-05-'26 | Alle verplichte vragen ingevuld | Bekijk |
| 10-05-'26 | Loonschalen toegevoegd | Bekijk bron |

### 6.5 AVP state: Getekend

Actiepanel:

`AVP is getekend`

`Nieuwe M-AVP's kunnen op deze AVP worden gebaseerd.`

Geen primaire blauwe actie als er niets te doen is. Eventueel secundair: `Bekijk AVP`.

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| 13-05-'26 | AVP Metaal 2026 getekend door Tonnie | Bekijk AVP |
| 12-05-'26 | Controle afgerond | Bekijk |
| 10-05-'26 | AVP gestart | Open |

### 6.6 AVP state: Stilzwijgend akkoord

Deze state is spannend en moet feitelijk blijven.

Actiepanel:

`AVP verwerkt als stilzwijgend akkoord`

`Je kunt dit alsnog formeel tekenen.`

Primaire actie:

`Teken AVP`

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| 20-05-'26 | AVP verwerkt onder stilzwijgend akkoord | Teken AVP |
| 15-05-'26 | Reactietermijn verlopen | Bekijk |
| 10-05-'26 | AVP ter controle aangeboden | Open |

Demo-les:

Dit laat de juridische nuance zien zonder de inlener te beschuldigen. Geen "te laat", geen waarschuwingstaal.

## 7. M-AVP / medewerker springboard voor inlener

De AM/Karim pagina is intern. De inlener-versie moet kleiner, privacyvriendelijker en minder plaatsingsgericht zijn.

### 7.1 Medewerkergegevens

Toon alleen:

- Voornaam: `Karim`
- Geboortedatum: `12-07-1989`
- Functie/rol: `Elektromonteur`
- Uren/week: `38u/week`
- Gekoppeld AVP: `AVP Metaal 2026`

Niet tonen:

- achternaam;
- volledige plaatsingsdetails;
- commercieel akkoord;
- plaatsingsbevestiging;
- ordernummer;
- tariefinformatie;
- interne AM-statussen.

### 7.2 M-AVP lifecycle-buttons

Voor demo:

1. `Ontvangen`
2. `Invullen`
3. `Tekenen`
4. `Getekend`
5. `TAP`

Ook hier: klikken verandert de pagina-context.

### 7.3 State 1: Ontvangen

Actiepanel:

`M-AVP Karim staat klaar`

`Controleer de voorgestelde arbeidsvoorwaarden voor Karim.`

Primaire actie:

`Open M-AVP`

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| Vandaag | M-AVP Karim aangeboden door TecqGroep | Open M-AVP |
| Vandaag | AVP Metaal 2026 gekoppeld | Bekijk AVP |

Contextkaart:

`Deze M-AVP gebruikt AVP Metaal 2026 als basis.`

### 7.4 State 2: Invullen

Actiepanel:

`M-AVP Karim is bezig`

`Opgeslagen 11-05-'26 om 14:18. Je gaat verder bij de beloningsvragen.`

Primaire actie:

`Hervatten`

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| 11-05-'26 | Functie en uren gecontroleerd | Hervatten |
| 11-05-'26 | M-AVP geopend door Tonnie | Open |

### 7.5 State 3: Tekenen

Actiepanel:

`M-AVP Karim klaar voor ondertekening`

`Controleer de samenvatting en teken wanneer de gegevens kloppen.`

Primaire actie:

`Tekenen`

Secundair:

`Delegeren`

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| Vandaag | M-AVP samenvatting klaar | Tekenen |
| Vandaag | Alle verplichte gegevens ingevuld | Bekijk |

Delegeren moet alleen verschijnen wanneer het iets anders doet dan tekenen. Geen dubbele knoppen.

### 7.6 State 4: Getekend

Actiepanel:

`M-AVP Karim is getekend`

`TecqGroep kan de Componentenwijzer verwerken.`

Primaire actie:

Geen primaire actie, tenzij er een volgende inlenerhandeling is.

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| 28-01-'26 | M-AVP Karim getekend door Tonnie | Bekijk M-AVP |
| 28-01-'26 | Componentenwijzer beschikbaar | Bekijk document |
| 25-01-'26 | M-AVP aangeboden | Open |

### 7.7 State 5: TAP

De inlener kan TAP aanvragen, maar de medewerker werkt niet in Parify.

Actiepanel:

`TAP voor Karim`

`Vraag een Toelichting Arbeidsvoorwaardenprofiel aan wanneer je deze nodig hebt voor interne afstemming.`

Primaire actie:

`TAP aanvragen`

Activiteiten:

| Wanneer | Wat is er gebeurd? | Wat nu? |
|---|---|---|
| 05-02-'26 | TAP beschikbaar gemaakt door TecqGroep | Bekijk TAP |
| 01-02-'26 | Plaatsing actief verwerkt aan TecqGroep-zijde | Details |
| 28-01-'26 | M-AVP getekend | Bekijk M-AVP |

Demo-les:

TAP is een documentvraag, geen medewerkerportaal.

## 8. Medewerkersoverzicht

Het medewerkersoverzicht is belangrijk, maar moet niet doorslaan naar een plaatsingenlijst.

### 8.1 Eerste ontwerp

Titel:

`Medewerkers`

Subregel:

`Voornaam, geboortedatum en status van medewerker-specifieke uitvragen.`

Filters:

- zoekveld;
- status;
- functie;
- start/einddatum als dit later nodig blijkt;
- AVP.

Tabel:

| Medewerker | Geboortedatum | Functie | M-AVP | TAP | Actie |
|---|---:|---|---|---|---|
| Karim | 12-07-1989 | Elektromonteur | Getekend | Beschikbaar | Open |
| Anouk | 03-04-1994 | Operator | Bezig | Nog niet | Open |
| Bram | 21-09-1981 | Monteur | Ontvangen | Nog niet | Open |
| Nolian | 18-02-2001 | Logistiek | Wacht op tekening | Nog niet | Open |

Geen kolom `Plaatsing actief` in de demo-first variant, tenzij we hem extreem subtiel maken. De user stories noemen placement active/inactive, maar de parking lot waarschuwt terecht dat klantportaal niet als plaatsingsportaal moet voelen. Voor de demo zou ik kiezen voor `M-AVP-status` als primaire kolom en plaatsingsinformatie hooguit in detailcontext verstoppen.

### 8.2 Klikgedrag

Klik op `Medewerkers` in de nav opent dit overzicht.

Klik op `Karim` opent de medewerker-springboardpagina.

Als de gebruiker vanuit het dashboard op een M-AVP actie klikt, opent dezelfde medewerkerpagina direct in de relevante state.

Voorbeeld:

- Dashboard `Open M-AVP Karim` -> Medewerker Karim, state `Ontvangen`
- Dashboard `Tekenen Anouk` -> Medewerker Anouk, state `Tekenen`
- Dashboard `Bekijk TAP Karim` -> Medewerker Karim, state `TAP`

## 9. Dossiercentrum voor inlener

Het inlener-dossiercentrum moet eenvoudiger zijn dan het AM-dossiercentrum.

### 9.1 Wat tonen

Tonen:

- AVP's;
- M-AVP's;
- Componentenwijzers;
- TAP;
- documenten die de inlener via smart-form heeft aangeleverd;
- medewerker-documenten die na AM-verwerking zichtbaar mogen zijn.

Niet tonen:

- plaatsingsbevestiging als aparte klantportal-sectie;
- opdrachtbevestiging;
- interne audit;
- oudere versies standaard zichtbaar;
- exports als primaire actie.

### 9.2 Tabelstructuur

Kolommen:

| Document | Betreft | Datum | Actie |
|---|---|---:|---|
| AVP Metaal 2026 | ABC Metaal | 13-05-'26 | Open |
| M-AVP Karim | Karim | 28-01-'26 | Open |
| Componentenwijzer Karim | Karim | 30-01-'26 | Open |
| TAP Karim | Karim | 05-02-'26 | Open |

Geen status/type/versie in de compacte view. Oudere versies via `Toon oudere versies`.

### 9.3 Zoekgedrag

Globale zoekbalk moet documenten, AVP's, M-AVP's en medewerkers vinden.

Voor demo:

Zoeken op `Karim` toont:

- Medewerker Karim
- M-AVP Karim
- Componentenwijzer Karim
- TAP Karim

Zoeken op `reiskosten` toont:

- AVP Metaal 2026, sectie Reiskosten
- Wijziging reiskostenregeling
- Geraakte medewerkers

## 10. Document doorgeven aan AM

De user stories zeggen dat de inlener per medewerker een document kan doorgeven aan de AM. De parking lot signaleert een spanning: geen ad-hoc upload-knop in klantportaal, maar mogelijk wel documentmomenten met AI-detectie en klantbevestiging.

Voor de demo stel ik een veilige middenweg voor:

Knop op medewerkerpagina:

`Document doorgeven`

Niet:

`Upload document`

Flow:

1. Selecteer type: `Contract`, `Beoordelingsrapport`, `Salarisaanpassing`, `Schriftelijke afspraak`, `Anders`
2. Voeg bestand toe.
3. Voeg korte toelichting toe.
4. Bevestiging: `Doorgestuurd naar je accountmanager.`

Na indienen:

Activity row:

`Beoordelingsrapport doorgestuurd naar TecqGroep`

Status:

`Wacht op verwerking door TecqGroep`

Geen belofte over timing. Geen automatische "verwerkt" claim. Geen AI-moment in klantdemo tenzij W14 besluit dat de klant zelf momenten mag bevestigen.

Optionele demo-variant voor later:

Na AM-verwerking kan er een signaal verschijnen:

`In het beoordelingsrapport staat een opvolgmoment voor 1 juni 2026.`

Actie:

`Bekijk moment`

Dit past bij de AM/Karim-demo, maar in de inlener-demo moet het duidelijk blijven dat de AM gatekeeper is.

## 11. Gebruikersbeheer

Alleen zichtbaar als echte beheerfunctionaliteit voor Beheerder.

Dashboardtegel:

`Gebruikersbeheer`

`5 gebruikers - 1 uitnodiging open`

Pagina:

| Naam | Rol | Status | Actie |
|---|---|---|---|
| Tonnie | Beheerder | Actief | Beheren |
| Susanna | Gebruiker | Actief | Beheren |
| Mark | Gebruiker | Uitnodiging verstuurd | Herstuur |

Acties:

- `Gebruiker uitnodigen`
- `Werk overnemen`
- `Rol wijzigen`
- `Verwijderen`

Take-over state:

`Susanna heeft nog 1 open M-AVP. Neem dit werk over voordat je de gebruiker verwijdert.`

Primaire actie:

`Werk overnemen`

Demo-les:

Gebruikersbeheer is niet de hoofdshow, maar het is wel een krachtige beheerder-case. In een demo kan dit één scene zijn, geen volledige beheerapp.

## 12. Help & Contact

Help is een vangnet, geen marketingpagina.

Pagina-opbouw:

- `Je contactpersonen`
- `Veelgestelde vragen`
- `Systemen buiten Parify`
- `Waar vind ik wat?`

Voorbeeld:

Contactpersonen:

| Naam | Rol | Contact |
|---|---|---|
| Rik | Accountmanager TecqGroep | rik@tecqgroep.nl |
| HR Servicedesk | TecqGroep | hr@tecqgroep.nl |

Buiten Parify:

- Urenregistratie: `NedFlex`
- Payroll: `TecqGroep salarisportaal`
- Contracten: `via je bestaande HR-proces`

Deze pagina helpt expliciet om Parify niet te laten lijken op het portaal waar alles gebeurt.

## 13. Notifications en badges

Inlener ontvangt geen procesreminder-mails. Het dashboard toont in-product signalen en badges.

Badges:

- Linkernav `Dashboard` badge: totaal open werk
- `Arbeidsvoorwaardenprofiel` badge: open AVP actie
- `Medewerkers` badge: open M-AVP acties
- `Gebruikersbeheer` badge: open uitnodiging of take-over

Geen badge op Dossiercentrum tenzij er echt een nieuw document is dat relevant is om te bekijken.

Badgecopy:

- `2`
- niet `Urgent`
- niet `Achterstallig`
- niet rood als "gevaar"; rood alleen als compacte aandachtkleur in de nav, volgens toegankelijk contrast.

## 14. Microcopy-regels

Gebruik:

- `Openen`
- `Hervatten`
- `Tekenen`
- `Delegeren`
- `Bekijk wijziging`
- `Bevestig gezien`
- `Document doorgeven`
- `TAP aanvragen`

Vermijd:

- `Start upload`
- `Beheer compliance`
- `Los risico op`
- `Deadline gemist`
- `Plaatsing actief`
- `Order`
- `Opdrachtbevestiging`
- `Upload bewijs`

Statuscopy:

- `Bezig`
- `Getekend`
- `Akkoord via bron`
- `Stilzwijgend akkoord`
- `Gearchiveerd`

Geen creatieve statuswoorden. Geen belerende toon.

## 15. Visual design-richting

Houd het vlak, compact en werkgericht.

Aanbevolen:

- veel witruimte tussen groepen;
- dunne scheidingslijnen;
- lichte tinten voor status;
- één primaire blauwe actie per blok;
- weinig iconen;
- maximaal twee fontweights;
- compacte kaarten met radius maximaal 8px;
- search prominent maar niet oversized;
- action rows met vaste kolommen zodat de pagina scanbaar blijft.

Vermijd:

- grote hero's;
- grote proceskaarten die de pagina domineren;
- nested cards;
- marketingachtige panels;
- vrolijke mascotte-voorgrond;
- veel gekleurde pills;
- drie of meer concurrerende knoppen in één row.

## 16. Concrete storyboard-scenes

Voor een HTML/v0-demo zou ik deze scenes maken.

### Scene 1 - Wat Parify wel en niet is voor de inlener

Drie compacte kaarten:

1. `Basis vastleggen`
   `AVP beschrijft de arbeidsvoorwaardenbasis.`
2. `Medewerker-specifiek bevestigen`
   `M-AVP vertaalt die basis naar Karim, Anouk of Bram.`
3. `Documenten terugvinden`
   `Getekende stukken en toelichtingen blijven vindbaar.`

Daarnaast een rustige uitsluiting:

`Geen orderportaal. Geen plaatsingsadministratie. Geen automatische reminder-mails.`

### Scene 2 - Dashboard als springboard

Toon het dashboard met state-buttons:

`Nieuw`, `AVP bezig`, `M-AVP gevraagd`, `Wijziging`, `Op orde`

Elke klik wijzigt:

- actiepanel;
- `Nu gevraagd`;
- `Signalen`;
- springboard-tegels.

### Scene 3 - AVP detail als tijdlijn

State-buttons:

`Start`, `Bezig`, `Controleren`, `Getekend`, `Stilzwijgend`

Elke klik wijzigt:

- AVP status;
- primaire actie;
- activiteitenlijst;
- gekoppelde documenten.

### Scene 4 - Medewerkersoverzicht

Compact overzicht met filters en medewerkers.

Klik op `Karim` opent de medewerker-springboard in Scene 5.

### Scene 5 - Karim inlener-springboard

State-buttons:

`Ontvangen`, `Invullen`, `Tekenen`, `Getekend`, `TAP`

Elke klik wijzigt:

- actiepanel;
- activiteiten;
- documenten;
- statuschips.

### Scene 6 - Wijziging met impact

Toon een before/after diff:

- `Reiskosten woon-werk`
- Oud: `€0,19/km`
- Nieuw: `€0,23/km`
- Geraakt: `Karim`, `Anouk`, `Bram`, `Nolian`

Acties:

- Minor: `Bevestig gezien`
- Major: `Controleer en teken`

### Scene 7 - Document doorgeven

Kleine flow:

1. type kiezen;
2. bestand gekozen;
3. toelichting;
4. bevestiging.

Na bevestiging terug naar Karim met activiteit:

`Beoordelingsrapport doorgestuurd naar TecqGroep`

### Scene 8 - Gebruikersbeheer

Alleen beheerder-context:

- open uitnodiging;
- werk overnemen;
- gebruiker verwijderen.

## 17. Voorbeelddata voor demo

Klant:

- `ABC Metaal`

Gebruikers:

- `Tonnie` - Beheerder
- `Susanna` - Gebruiker
- `Mark` - Gebruiker, uitnodiging open

Medewerkers:

- `Karim` - 12-07-1989 - Elektromonteur - M-AVP getekend - TAP beschikbaar
- `Anouk` - 03-04-1994 - Operator - M-AVP open - TAP nog niet
- `Bram` - 21-09-1981 - Monteur - M-AVP ontvangen - TAP nog niet
- `Nolian` - 18-02-2001 - Logistiek - wacht op tekening - TAP nog niet

Documenten:

- `AVP Metaal 2026`
- `M-AVP Karim`
- `Componentenwijzer Karim`
- `TAP Karim`
- `Loonschalen Metaal 2026`
- `Beoordelingsrapport Karim Q1`

Wijziging:

- `Reiskostenregeling`
- oud: `€0,19/km`
- nieuw: `€0,23/km`
- geraakt: `4 medewerkers`

## 18. Demo-interacties

Minimaal nodig:

- dashboard-state buttons veranderen de inhoud;
- nav `Medewerkers` opent overzicht;
- medewerker row opent detail;
- lifecycle-buttons op detail wijzigen state;
- `Document doorgeven` opent eenvoudige inline flow of modal;
- `Zoeken` filtert of toont search results;
- knoppen zonder echte bestemming tonen korte demo-toast.

Toastcopy:

- `Demo: opent de AVP smart-form.`
- `Demo: opent de M-AVP samenvatting.`
- `Demo: vraagt een TAP aan bij TecqGroep.`
- `Demo: toont de onderliggende documentweergave.`

Toasts zijn tijdelijk, maar nuttig om te voorkomen dat knoppen dood voelen.

## 19. Belangrijkste productkeuzes

1. Het dashboard begint met open werk, niet met uitleg.
2. In-product badges vervangen reminder-mails.
3. Medewerkerpagina toont alleen privacy-minimale gegevens.
4. Geen plaatsings- of opdrachtbevestigingssectie in de klantportal-demo.
5. Documenten worden doorgegeven aan AM, niet vrij geüpload als dossierbeheer.
6. Wijzigingen worden feitelijk getoond met impact, zonder alarmtaal.
7. AVP en M-AVP states zijn tijdnavigatie in de demo.
8. Dossiercentrum toont alleen compacte actuele documenten; oudere versies zitten achter een toggle.
9. Help & Contact maakt expliciet waar Parify ophoudt en andere systemen beginnen.
10. Beheerder-functionaliteit blijft een aparte compacte scene.

## 20. Open punten voor later

Deze hoeven de demo niet te blokkeren.

- W14: blijft `Document doorgeven` de definitieve klantflow, of komt er klant-side upload met AI-momentbevestiging?
- W2: krijgt de inlener audit trail visibility, of alleen document trail op aanvraag?
- W5: exacte thresholds voor re-ratification en major/minor wijzigingen.
- Juridische check op `Stilzwijgend akkoord` en upgrade naar `Getekend`.
- Definitieve beslissing of `Plaatsing actief/inactief` zichtbaar is in medewerkersoverzicht, of alleen intern blijft.

## 21. Mijn aanbevolen demo-volgorde

Begin niet met alle features. Begin met het gevoel.

1. Toon het dashboard in `M-AVP gevraagd` state.
2. Klik op `Nieuw` en `AVP bezig` om te laten zien dat het dashboard door de tijd kan bewegen.
3. Klik op `M-AVP Karim` en toon de medewerker-springboard.
4. Klik door `Ontvangen -> Invullen -> Tekenen -> Getekend`.
5. Ga terug naar dashboard en klik `Wijziging`.
6. Toon de impact-diff.
7. Eindig op `Op orde`.

Deze volgorde vertelt het verhaal: Parify vraagt weinig, maar op het juiste moment precies genoeg.

## 22. Eerste v0/HTML build-scope

Als we hiervan een demo bouwen, zou ik de eerste versie beperken tot:

- Scene 2 dashboard springboard;
- Scene 4 medewerkersoverzicht;
- Scene 5 Karim medewerker-springboard;
- Scene 6 wijziging met impact;
- globale zoekbalk met demo-resultaten.

Niet bouwen in eerste versie:

- volledige AVP smart-form;
- volledige gebruikersbeheer-flow;
- echte upload;
- echte documentviewer;
- audit trail;
- exports.

Dat houdt de demo scherp. Het laat precies zien hoe de inlener door Parify beweegt zonder dat we een heel portaal hoeven te faken.

