# Inlener Demo Scenario's - Customer Environment

**Datum:** 2026-05-26  
**Doel:** concrete demo-states voor de inlener/klantomgeving.  
**Gebruik:** v0 gebruikt deze scenario's voor de floating demo bar. De statusmatrix blijft de onderliggende logica.

## 1. Waarom Scenario's

De statusmatrix beschrijft welke statussen en regels mogelijk zijn. De demo moet die regels zichtbaar maken via concrete toestanden.

Daarom werken we met scenario's:

- dezelfde navigatie;
- dezelfde pagina's;
- andere state/data per scenario;
- demo-bar wisselt tussen toestanden;
- elke state blijft consistent met de productregels.

Dit voorkomt dat v0 losse pagina's maakt zonder productlogica.

## 2. Scenario Compleetheid

Deze set is de eerste volledige klant/inlener-demo:

1. `AVP request open`
2. `AVP ready for signing`
3. `Signer action`
4. `AVP signed`
5. `M-AVPs open`
6. `Karim M-AVP signed`
7. `Karim start placement`
8. `Karim placement active`
9. `Karim end placement`
10. `Document under review`
11. `All clear`

Deze set toont:

- AVP als verplichte eerste stap;
- tekenverzoek naar Tonnie;
- verschil tussen Susanna en Tonnie;
- M-AVP's pas na AVP;
- M-AVP en plaatsing als aparte concepten;
- Karim als doorlopende voorbeeldpersoon;
- klantupload/in behandeling;
- Dossiercentrum en zoeken als vindlaag;
- rustige eindstate zonder open acties.

Nog later uitwerken:

- klant-admin gebruikersbeheer-flow;
- AVP rapportmodal;
- M-AVP rapportmodal;
- documentmodal;
- minor/patch kennisgeving;
- major wijziging opnieuw ondertekenen;
- Help & Contact.

## 3. Vaste Regels Voor Alle Scenario's

### Klant Mag Zien

- AVP;
- M-AVP;
- CV;
- klant-eigen uploads;
- plaatsingenoverzicht;
- afgesloten plaatsingen;
- items met status `In behandeling`.

### Klant Mag Niet Zien

- Componentenwijzer / CW;
- TAP;
- plaatsingsbewijs;
- plaatsingsbevestiging;
- major/minor/patch;
- TM-fiat;
- akkoord via bron;
- stilzwijgend akkoord.

### Zoekfunctie

Zoeken is role-aware. Resultaten die de klant niet mag zien worden niet getoond.

Zoekmodal scopes:

- `Alles`
- `AVP`
- `M-AVP`
- `Plaatsingen`
- `Documenten`

Zoekresultaat toont altijd genoeg context om verwarring te voorkomen:

- naam;
- geboortedatum bij personen;
- type;
- status;
- gekoppeld object.

Voorbeeld:

`Karim (12-07-'89)`  
`Plaatsing actief - Elektromonteur - 38u/week`

### Dossiercentrum

Dossiercentrum is geen dashboard en geen actielijst. Het is de formele vindplek voor documenten en aangeleverde meldingen.

Kolommen:

- `Document`
- `Type`
- `Gekoppeld aan`
- `Datum`
- `Status`
- `Actie`

Types:

- `AVP`
- `M-AVP`
- `CV`
- `Upload`

Klantvriendelijke statussen:

- `Getekend`
- `Niet getekend`
- `Beschikbaar`
- `In behandeling`
- `Gearchiveerd`

Actie:

- `Bekijken`

Geen downloadactie voor AVP/M-AVP in de klantomgeving.

### Klant Inbox - Itemcatalogus

De klant-inbox is de primaire plek voor:

- open acties;
- tekenverzoeken;
- statusmeldingen die nog relevant zijn;
- kennisgevingen die de klant moet kunnen openen;
- aangeleverde documenten/meldingen die in behandeling zijn.

De inbox is geen auditlog en geen volledige activiteitenlijst.

#### AVP Items

| Inbox item | Voor wie | Status | Actie | Opmerking |
| --- | --- | --- | --- | --- |
| AVP invullen | Susanna / Bart | Open actie | Open AVP | Eerste verplichte stap |
| Ga verder met AVP | Susanna / Bart | Open actie | Open AVP | Als AVP al gestart maar niet afgerond is |
| AVP wacht op ondertekening door Tonnie van Dijk | Susanna / Bart | Status | Bekijk AVP | Geen tekenactie voor niet-tekenbevoegde gebruiker |
| AVP ondertekenen | Tonnie / tekenbevoegde | Open actie | Ondertekenen | Alleen bij tekenbevoegdheid |
| AVP getekend | Susanna / Bart / Tonnie | Kennisgeving | Bekijk AVP | Kan kort zichtbaar zijn, hoeft niet permanent |
| Nieuwe AVP-versie bekijken | Susanna / Bart | Open actie of kennisgeving | Bekijk AVP | Klant ziet niet `major/minor/patch` |
| AVP-wijziging verwerkt | Susanna / Bart | Kennisgeving | Bekijk AVP | Voor minor/patch-achtige wijzigingen zonder klanttekening |

#### M-AVP Items

| Inbox item | Voor wie | Status | Actie | Opmerking |
| --- | --- | --- | --- | --- |
| M-AVP Karim staat klaar | Susanna / Bart | Open actie | Open M-AVP | Pas mogelijk na getekend/verwerkt AVP |
| M-AVP Anouk nog niet geopend | Susanna / Bart | Open actie | Open M-AVP | Klantvriendelijke variant van `niet geopend` |
| M-AVP Karim wacht op ondertekening | Susanna / Bart | Status | Bekijk M-AVP | Als ondertekening bij tekenbevoegde ligt |
| M-AVP Karim ondertekenen | Tekenbevoegde | Open actie | Ondertekenen | Alleen bij tekenbevoegdheid |
| M-AVP Karim getekend | Susanna / Bart / tekenbevoegde | Kennisgeving | Bekijk M-AVP | Kan verdwijnen zodra gelezen |
| Nieuwe M-AVP-versie bekijken | Susanna / Bart | Open actie of kennisgeving | Open M-AVP | Klant ziet niet `major/minor/patch` |

#### Plaatsing Items

| Inbox item | Voor wie | Status | Actie | Opmerking |
| --- | --- | --- | --- | --- |
| Karim start plaatsing | Susanna / Bart | Kennisgeving | Bekijk plaatsing | Geen plaatsingsbevestiging tonen |
| Karim plaatsing actief | Susanna / Bart | Kennisgeving | Bekijk plaatsing | Hoeft niet permanent in inbox |
| Karim einde plaatsing | Susanna / Bart | Kennisgeving | Bekijk plaatsing | Geen uitdienstterminologie |

Plaatsing-items zijn meestal kennisgevingen, geen klantacties.

#### Aanleveren / Document Items

| Inbox item | Voor wie | Status | Actie | Opmerking |
| --- | --- | --- | --- | --- |
| Personeelshandboek aangeleverd | Susanna / Bart | In behandeling | Bekijk melding | Staat ook in Dossiercentrum |
| Document in behandeling bij TecqGroep | Susanna / Bart | In behandeling | Bekijk melding | Geen interne route tonen |
| Aanvulling gevraagd door TecqGroep | Susanna / Bart | Open actie | Aanleveren | Alleen gebruiken als TecqGroep expliciet iets terugvraagt |
| Document verwerkt | Susanna / Bart | Kennisgeving | Bekijk document | Kan verdwijnen zodra gelezen |

#### Account / Gebruikersbeheer Items

| Inbox item | Voor wie | Status | Actie | Opmerking |
| --- | --- | --- | --- | --- |
| Uitnodiging gebruiker verlopen | Bart | Open actie | Gebruikersbeheer | Alleen klant-admin |
| Gebruiker toegevoegd | Bart | Kennisgeving | Gebruikersbeheer | Kan verdwijnen zodra gelezen |
| Rolwijziging geblokkeerd | Bart | Fout/guardrail | Bekijk profiel | Alleen bij laatste klant-admin-regel |

Deze items zijn ondersteunend; accountbeheer mag de inbox niet domineren.

#### Empty State

Als er geen open items zijn:

`Geen open acties. Je kunt documenten bekijken of iets aanleveren aan TecqGroep.`

#### Niet In De Klant-Inbox

Nooit tonen:

- Componentenwijzer;
- TAP;
- plaatsingsbevestiging;
- plaatsingsbewijs;
- major/minor/patch;
- TM-fiat;
- akkoord via bron;
- stilzwijgend akkoord;
- interne impact-preview;
- auditlogregels.

### Document Openen

Elke `Bekijken`-actie opent een grote documentmodal.

Voor v0:

- modal neemt groot deel van scherm in;
- documentviewer met eigen scrollbalk;
- titel = documentnaam;
- sluitknop rechtsboven;
- optionele zoomcontrole;
- geen downloadactie bij AVP/M-AVP voor klant;
- geen CW/TAP/plaatsingsbevestiging zichtbaar.

Dit geldt voor:

- AVP;
- M-AVP;
- CV;
- klant-eigen uploads;
- aangeleverde documenten met status `In behandeling`.

### Accountblok En Mijn Profiel

Het accountblok is zichtbaar in de linker navigatie of onderaan de sidebar.

Het toont minimaal:

- naam gebruiker;
- e-mailadres;
- rol.

Voorbeeld Susanna:

- `Susanna Linker`
- `s.linker@abcmetaal.nl`
- `Klant-gebruiker`

Voorbeeld Bart:

- `Bart de Vries`
- `b.devries@abcmetaal.nl`
- `Klant-admin`

Klik op het accountblok opent modal `Mijn profiel`.

Modal `Mijn profiel`:

| Veld | Actie |
| --- | --- |
| Naam | Wijzig |
| E-mailadres | Wijzig |
| Rol | Wijzig |
| Uitloggen | Uitloggen |

Regels:

- Susanna kan eigen naam, e-mailadres en rol wijzigen waar toegestaan.
- Bart kan eigen naam, e-mailadres en rol wijzigen waar toegestaan.
- Klant-admin kan via `Gebruikersbeheer` ook andere gebruikers beheren.
- Laatste actieve klant-admin kan zichzelf niet degraderen of deactiveren.
- Geen aparte `Verzoek indienen` flow voor accountwijzigingen.

De accountmodal moet eenvoudig blijven. Geen uitlegpagina, geen governance-tabel.

#### Accountmodal - Susanna Linker

Titel:

`Mijn profiel`

Inhoud:

| Veld | Waarde | Actie |
| --- | --- | --- |
| Naam | Susanna Linker | Wijzig |
| E-mailadres | s.linker@abcmetaal.nl | Wijzig |
| Rol | Klant-gebruiker | Wijzig |

Onder de velden:

- `Uitloggen`

Niet tonen:

- Gebruikersbeheer;
- governance-uitleg;
- verzoek indienen;
- bedrijfswijziging;
- rolmatrix.

#### Accountmodal - Bart de Vries

Titel:

`Mijn profiel`

Inhoud:

| Veld | Waarde | Actie |
| --- | --- | --- |
| Naam | Bart de Vries | Wijzig |
| E-mailadres | b.devries@abcmetaal.nl | Wijzig |
| Rol | Klant-admin | Wijzig |

Onder de velden:

- `Gebruikersbeheer`
- `Uitloggen`

Guardrail:

- Als Bart de laatste actieve klant-admin is, mag de rol niet worden gewijzigd naar klant-gebruiker.
- Toon dan korte foutmelding: `Er moet minimaal 1 klant-admin actief blijven.`

#### Wijzig Acties

Klik op `Wijzig` opent inline edit of kleine submodal.

Minimale variant voor demo:

- naam wijzigen: tekstveld + `Opslaan` + `Annuleren`;
- e-mailadres wijzigen: tekstveld + `Opslaan` + `Annuleren`;
- rol wijzigen: select `Klant-gebruiker` / `Klant-admin` + `Opslaan` + `Annuleren`.

Geen aparte aanvraagflow. De klant kan dit zelf wijzigen binnen de guardrail.

## 4. Scenario 1 - AVP Request Open

**Demo value:** AVP is de verplichte eerste stap. M-AVP's zijn nog niet mogelijk.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker / Customer user |
| Scenario label | AVP request open |
| Inbox | Actie: `AVP invullen` |
| AVP | `Niet getekend`, actie `Open AVP` |
| M-AVP | Empty state: `M-AVP's zijn beschikbaar zodra het AVP is getekend.` |
| Plaatsingen | Geen nieuwe plaatsingen vanuit deze flow |
| Medewerkerdetail | Niet primair beschikbaar |
| Dossiercentrum | Eventuele klantuploads/bronnen, geen M-AVP documenten |
| Zoeken | Vindt klant, AVP-uitvraag en uploads; geen M-AVP of plaatsingsresultaten |
| Account | Susanna Linker als `Klant-gebruiker`; profielmodal beschikbaar |

Niet tonen:

- M-AVP actielijst;
- Componentenwijzer;
- plaatsingsbevestiging;
- interne termen.

## 5. Scenario 2 - AVP Ready For Signing

**Demo value:** Susanna ziet dat het AVP klaar is, maar wacht op Tonnie.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker / Customer user |
| Scenario label | AVP ready for signing |
| Inbox | Status: `AVP wacht op ondertekening door Tonnie van Dijk` |
| AVP | `Niet getekend`, actie `Bekijk AVP` |
| M-AVP | Nog niet beschikbaar |
| Plaatsingen | Geen nieuwe plaatsingen vanuit deze flow |
| Medewerkerdetail | Niet primair beschikbaar |
| Dossiercentrum | `ABC Metaal B.V. - AVP - v2.0`, status `Niet getekend` |
| Zoeken | Vindt AVP v2.0 als `Niet getekend`; geen M-AVP-resultaten |
| Account | Susanna Linker als `Klant-gebruiker`; geen tekenbevoegdheid in deze state |

Susanna kan de status zien, maar tekent niet als zij niet tekenbevoegd is.

## 6. Scenario 3 - Signer Action

**Demo value:** Tonnie ziet het tekenverzoek en kan ondertekenen.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Tonnie van Dijk / Signing authority capability |
| Scenario label | Signer action |
| Inbox | Actie: `AVP ondertekenen` |
| AVP | `Niet getekend`, actie `Ondertekenen` |
| M-AVP | Nog niet beschikbaar |
| Plaatsingen | Niet primair |
| Medewerkerdetail | Niet primair |
| Dossiercentrum | `ABC Metaal B.V. - AVP - v2.0`, status `Niet getekend` |
| Zoeken | Vindt AVP v2.0 en klantcontext; geen interne objecten |
| Account | Tonnie van Dijk met tekenbevoegdheid-capability; profielmodal beschikbaar |

Tonnie is geen aparte productrol maar een tekenbevoegde capability. Voor de demo mag hij als scenario-user gekozen worden om de tekenflow zichtbaar te maken.

## 7. Scenario 4 - AVP Signed

**Demo value:** de klantbrede basis is actief; M-AVP's kunnen nu ontstaan.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker of Bart de Vries |
| Scenario label | AVP signed |
| Inbox | Geen AVP-actie meer |
| AVP | Huidige AVP `v2.0`, status `Getekend en actief`, archief `v1.0` |
| M-AVP | M-AVP's kunnen nu worden verstuurd |
| Plaatsingen | Nog geen nieuwe plaatsingsactie vanuit dit scenario |
| Medewerkerdetail | Niet primair |
| Dossiercentrum | AVP v2.0 `Getekend`, AVP v1.0 `Gearchiveerd` |
| Zoeken | Vindt AVP v2.0 en archiefresultaten als archief aan staat |
| Account | Susanna of Bart afhankelijk van gekozen rol; Bart ziet ook `Gebruikersbeheer` |

Niet tonen:

- `Ondertekenaar aanwijzen`;
- `Overzicht AVP's`;
- activiteiten/logboek op de AVP-pagina.

## 8. Scenario 5 - M-AVPs Open

**Demo value:** M-AVP's zijn nu open, maar gescheiden van plaatsingen.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker |
| Scenario label | M-AVPs open |
| Inbox | Acties voor open M-AVP's |
| AVP | AVP v2.0 `Getekend en actief` |
| M-AVP | Overzicht met Karim, Anouk, Bram, Nolian, Yasmine |
| Plaatsingen | Apart overzicht, niet leidend op deze pagina |
| Medewerkerdetail | Karim kan geopend worden vanuit M-AVP of zoekresultaat |
| Dossiercentrum | M-AVP Karim v1.1 `Niet getekend`, CV Karim `Beschikbaar`, AVP v2.0 `Getekend` |
| Zoeken | Zoeken op `Karim` toont Karim, M-AVP Karim en CV Karim |
| Account | Susanna als `Klant-gebruiker`; profielmodal beschikbaar |

M-AVP overzicht:

| Medewerker | M-AVP | Actie |
| --- | --- | --- |
| Karim (12-07-'89) | v1.1 `Niet getekend` | Open M-AVP |
| Anouk (03-04-'94) | v1.1 `Niet geopend` | Open M-AVP |
| Bram (21-09-'81) | v1.0 `Getekend` | Bekijk M-AVP |
| Nolian (18-02-'01) | v1.0 `Getekend` | Bekijk M-AVP |
| Yasmine (05-11-'97) | v1.0 `Niet geopend` | Open M-AVP |

Regel:

- Geen dominante plaatsingkolom op de M-AVP-pagina.
- Plaatsingcontext mag alleen kort en ondersteunend zijn.

## 9. Scenario 6 - Karim M-AVP Signed

**Demo value:** Karim heeft nu een definitieve M-AVP-basis; start plaatsing kan volgen.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker |
| Scenario label | Karim M-AVP signed |
| Inbox | Geen Karim M-AVP-actie meer |
| AVP | AVP v2.0 `Getekend en actief` |
| M-AVP | Karim v1.1 `Getekend`, actie `Bekijk M-AVP` |
| Plaatsingen | Karim nog niet actief; mogelijk `Start plaatsing` zodra intern verwerkt |
| Medewerkerdetail | Karim toont M-AVP `Getekend`, plaatsing nog niet actief |
| Dossiercentrum | M-AVP Karim v1.1 `Getekend`, CV Karim `Beschikbaar` |
| Zoeken | Karim-resultaat toont `M-AVP getekend`; nog geen actieve plaatsing als dat niet gestart is |
| Account | Susanna als `Klant-gebruiker`; profielmodal beschikbaar |

Klant ziet geen Componentenwijzer, ook al ontstaat die intern automatisch na M-AVP.

## 10. Scenario 7 - Karim Start Placement

**Demo value:** Karim staat klaar voor start plaatsing, zonder plaatsingsbevestiging aan klant te tonen.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker |
| Scenario label | Karim start placement |
| Inbox | Geen verplichte klantactie |
| AVP | AVP v2.0 `Getekend en actief` |
| M-AVP | Karim v1.1 `Getekend` |
| Plaatsingen | Karim (12-07-'89) status `Start plaatsing` |
| Medewerkerdetail | Plaatsing: `Start plaatsing`; M-AVP: `Getekend`; documenten: M-AVP + CV |
| Dossiercentrum | M-AVP Karim en CV Karim zichtbaar; geen plaatsingsbevestiging |
| Zoeken | Karim-resultaat toont `Start plaatsing` |
| Account | Susanna als `Klant-gebruiker`; profielmodal beschikbaar |

Niet tonen:

- plaatsingsbevestiging;
- plaatsingsbewijs;
- CW;
- TAP.

## 11. Scenario 8 - Karim Placement Active

**Demo value:** Karim is actief geplaatst. De klant ziet status/context, niet de interne closing-the-loop documenten.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker |
| Scenario label | Karim placement active |
| Inbox | Geen verplichte Karim-actie |
| AVP | AVP v2.0 `Getekend en actief` |
| M-AVP | Karim v1.1 `Getekend`, actie `Bekijk M-AVP` |
| Plaatsingen | Karim status `Plaatsing actief` |
| Medewerkerdetail | Karim: functie, geboortedatum, uren, M-AVP, CV, plaatsing actief |
| Dossiercentrum | M-AVP Karim `Getekend`, CV Karim `Beschikbaar` |
| Zoeken | Karim-resultaat toont `Plaatsing actief - Elektromonteur - 38u/week` |
| Account | Susanna als `Klant-gebruiker`; profielmodal beschikbaar |

Regel:

- Een actieve plaatsing moet gebaseerd zijn op een definitieve M-AVP.
- Klant hoeft niet te zien welke interne plaatsingsbevestiging dit heeft gesloten.

## 12. Scenario 9 - Karim End Placement

**Demo value:** einde plaatsing is zichtbaar voor klant, zonder uitdienstterminologie.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker of Bart de Vries |
| Scenario label | Karim end placement |
| Inbox | Geen verplichte klantactie |
| AVP | AVP v2.0 `Getekend en actief` |
| M-AVP | Karim v1.1 `Getekend`, blijft bekijkbaar |
| Plaatsingen | Karim status `Einde plaatsing` |
| Medewerkerdetail | Karim toont einde plaatsing en historische context |
| Dossiercentrum | M-AVP Karim en CV Karim zichtbaar; eventueel archief via `Toon archief` |
| Zoeken | Karim-resultaat toont `Einde plaatsing`; archiefresultaten alleen als relevant |
| Account | Susanna of Bart afhankelijk van gekozen rol; profielmodal beschikbaar |

Niet gebruiken:

- uitdienst;
- uit dienst;
- uitdiensttreding.

## 13. Scenario 10 - Document Under Review

**Demo value:** klant levert iets aan zonder zelf formele wijzigingsclassificatie te bepalen.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker |
| Scenario label | Document under review |
| Inbox | Status: `Personeelshandboek aangeleverd` |
| Aanleveren | Laatste aanlevering: nieuw personeelshandboek |
| Dossiercentrum | `Personeelshandboek ABC Metaal`, type `Upload`, status `In behandeling` |
| Zoeken | Zoeken op `personeelshandboek` toont upload met status `In behandeling` |
| Interne route | Klant -> AM intake -> HR duiding indien relevant -> AM opvolging |
| Account | Susanna als `Klant-gebruiker`; profielmodal beschikbaar |

Klant ziet niet:

- AM intake;
- HR duiding;
- major/minor/patch;
- interne impact-preview.

## 14. Scenario 11 - All Clear

**Demo value:** rustige eindstate zonder open acties.

| Onderdeel | State |
| --- | --- |
| Environment | Customer environment |
| Role | Susanna Linker of Bart de Vries |
| Scenario label | All clear |
| Inbox | Empty state: `Geen open acties.` |
| AVP | AVP v2.0 `Getekend en actief` |
| M-AVP | Geen open M-AVP acties |
| Plaatsingen | Overzicht beschikbaar |
| Medewerkerdetail | Context beschikbaar, geen actie nodig |
| Dossiercentrum | Alleen beschikbare/getekende documenten en archief |
| Zoeken | Alle klantzichtbare context vindbaar |
| Account | Bart als `Klant-admin` kan ook `Gebruikersbeheer` openen; Susanna ziet dat niet |

Voorbeeld empty state:

`Geen open acties. Je kunt documenten bekijken of iets aanleveren aan TecqGroep.`

## 15. Demo Bar Values

Gebruik deze Customer scenario values in de floating demo bar:

| Value | Label |
| --- | --- |
| `avp-request-open` | `AVP request open` |
| `avp-ready-for-signing` | `AVP ready for signing` |
| `signer-action` | `Signer action` |
| `avp-signed` | `AVP signed` |
| `mavps-open` | `M-AVPs open` |
| `karim-mavp-signed` | `Karim M-AVP signed` |
| `karim-start-placement` | `Karim start placement` |
| `karim-placement-active` | `Karim placement active` |
| `karim-end-placement` | `Karim end placement` |
| `document-under-review` | `Document under review` |
| `all-clear` | `All clear` |

## 16. Open Daarna

Na deze klant/inlener scenario-set:

1. rapportmodals specificeren;
2. documentmodal specificeren;
3. klant-admin gebruikersbeheer-flow specificeren;
4. Help & Contact aanscherpen;
5. daarna pas TG AM, TG HR-admin, TG TM en TG Directie states uitwerken.
