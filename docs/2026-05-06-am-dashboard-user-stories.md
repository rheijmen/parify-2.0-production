# Parify 2.0 — Account Manager Dashboard

## User stories — v0.3

> **Status:** discovery draft, tweede pass. Verwerkt feedback Rik 2026-05-06 + Mark-meeting-deltas + nieuwe schermconcepten (Klant Overzicht, Medewerker Overzicht, Systematische veranderingen).
> **Audience:** Account Manager (AM) — dagelijkse gebruiker, Parify is zijn primaire werkomgeving.
> **Scope:** alles wat de AM doet in `/app/*` plus de namens-klant-flow waarin hij tijdelijk in `/portal/*` opereert.
> **Out of scope:** Team Manager / HR Admin / Directie / Owner / Platform Admin / System Admin specifieke functies. Wel meegenomen: AM-raakvlakken (override-aanvraag richting TM, hand-over richting Team Manager).
> **Companion doc:** `2026-05-06-inlener-dashboard-user-stories.md` (v0.5+) — klant-zijde van dezelfde flows.

---

## 1. Bronnen & voortschrijdend inzicht

### 1.1 Geraadpleegde bronnen (ongewijzigd t.o.v. v0.1)

| # | Bron | Versie / datum | Karakter |
|---|---|---|---|
| **B1** | Productconcept v1.6.1 (PDF) | 28 april 2026 | Strategische snapshot |
| **B2** | `DEVELOPER-BRIEFING.md` | levend, 2026-05-04 | Implementatie-overzicht |
| **B3** | `ROLES-AND-RIGHTS.md` v0.2.0 | 2026-05-04 | Target rolmodel |
| **B4** | `2026-05-03-am-assistent-route-design.md` | rev. 2026-05-04 avond | Namens-klant flow |
| **B5** | `2026-05-04-namens-klant-post-completion.md` | 2026-05-04 avond | Twee routes ná P15 |
| **B6** | `2026-05-03-notification-engine-audit-events.md` | 2026-05-03 | Audit-events + reminders |
| **B7** | `avp-developer-brief.md` | levend | 16-page Smart Form #1 |
| **B8** | `2026-05-06-inlener-dashboard-user-stories.md` v0.5 | 2026-05-06 | Klant-zijde |
| **B8b** | `2026-04-09-klant-portaal-redesign.md` | 2026-04-09 | Klant Portal redesign-context |
| **B9** | Mark-meeting (Rik 2026-05-06) | mondeling, vastgelegd in dit doc | Discovery deltas v0.2 |
| **B10** | `2026-05-07-mark-input-tiles-and-uploads.md` | 2026-05-07 | Tegelformaat + uploads + proactieve notificaties (v0.3) |

### 1.2 Conflicts & reconciliatie — status

> Format: was conflict bij v0.1, status na review v0.2.

| # | Conflict | Resolutie |
|---|---|---|
| C1 | Aantal rollen | **Resolved.** B3 (10 rollen) is target. |
| C2 | Aantal klantmodi | **Resolved.** Twee functionele routes met escalatie binnen elk. |
| C3 | Notificaties richting klant | **Resolved.** B1 §6 "DELETED" gaat over process-meldingen. Transactionele mails (tekenverzoek + max 1 reminder) blijven. |
| C4 | Akkoord-statussen | **Resolved.** Klant-statussen uit B8 zijn UI-truth; dev-statussen uit B5 zijn interne enum. Mapping in §3. |
| C5 | Document uploaden | **Resolved.** Standalone "Document uploaden" als nav-item out (klant). Uploads binnen Gather & Analyze + binnen Smart Form blijven core voor zowel AM als klant. Plus: aparte aanlever-interface medewerker→AM (zie §3 inlener-medewerker-flow). |
| C6 | Aantal componenten | **Resolved (voor nu).** 45 (B1). |
| C7 | Smart Form structuur | **Resolved.** 5 stappen macro + 16 pagina's binnen Stap 2 (AVP). M-AVP eigen Smart Form, structuur in development. |
| C8 | Notification reminder-windows | **Workshop W1.** B5 simpler dan B6; vraag naar canonieke defaults. |
| C9 | Sidebar AM | **Resolved.** 8 items per B3. |

### 1.3 Nieuwe deltas uit Mark-meeting (B9) — verwerkt in v0.2

| # | Onderwerp | Wat verandert |
|---|---|---|
| **NEW-1** | SUGB-positionering | SUGB is OPTIONEEL. Niet onder "benodigd". Geen optie om nieuw SUGB in Parify in te vullen. Leading narrative: "Je hebt geen SUGB nodig; als je het toch hebt, is het welkom". Stories AM-034, AM-035 herzien. |
| **NEW-2** | CAO-herkenning UX | Erkennen dat CAO al geüpload kan zijn, om bevestiging vragen plus uitleggen waarom. Story AM-036. |
| **NEW-3** | Pensioen-keuze | Geen voorgeselecteerde regelingen. Alleen upload of handmatige invoer. Story AM-037. |
| **NEW-4** | Functie-koppeling UI | Kolommen "treden" en "suggestie" verdwijnen uit UI. Alleen functie + schaal zichtbaar. Onderliggende mapping-pipeline blijft (deterministisch + AI + HITL). Story AM-046 herzien. |
| **NEW-5** | "Geldig tot" default | Default = laatste dag kalenderjaar, met uitleg, aanpasbaar. Story AM-040. |
| **NEW-6** | AVP-naam-conventie | Vaste conventie `<Klantnaam> - AVP - <date-create> - v.X`. Niet aanpasbaar door klant. AM kan wel? **Workshop W12.** Story AM-040. |
| **NEW-7** | Salaristabel-historie | Alleen huidige + toekomstige periodes tonen. Historie verbergen (eventueel toggle). Story AM-042. |
| **NEW-8** | JSON/PDF-download exclusiviteit | Alleen in TecqGroep-omgeving (AM/admin), uit in klant-portaal. Story AM-094. |
| **NEW-9** | M-AVP-versionering | Nieuwe versie M-AVP = nieuw versienummer; oude versies 'gehide' onder "Toon oudere versies". Story AM-067. |
| **NEW-10** | Notification-policy update (Rik 2026-05-06) | Geen automatische reminder-mails naar klant. Klant ontvangt alleen transactionele system-mails (magic-link, password-reset). Alle reminder/process-events worden gerouteerd naar AM, die per geval beslist. Stories AM-051, AM-052, AM-097 herzien. |

### 1.5 Nieuwe deltas uit Mark-input 2026-05-07 (B10) — verwerkt in v0.3

| # | Onderwerp | Wat verandert |
|---|---|---|
| **NEW-11** | AI-analyse op binnengekomen documenten (AM-zijde) | Documenten die via §3.4 doorstuur-flow bij de AM landen, worden door AI geanalyseerd op datumgevoelige momenten. AM bevestigt voorstel of voegt handmatig toe. Bevestigde momenten landen in Notification Engine. Nieuwe stories AM-024a, AM-088a. |
| **NEW-12** | Proactieve notificatie op AVP-/arbeidsvoorwaardenmomenten | AM krijgt ruim van tevoren (default 60 dagen, configureerbaar per moment-type) een notificatie wanneer een datumgevoelig moment uit (M-)AVP of inhoudelijke documentatie nadert. Story AM-088a. |
| **NEW-13** | Tegelformaat procesweergave | Tegels te groot — verkleinen in beide dashboards. Implicatie voor DESIGN-SYSTEM §6 Layout. Niet als user story (design-actie); zie `2026-05-07-mark-input-tiles-and-uploads.md` §1. |

**Policy-conflict ter parkering (Klant Portal-zijde, niet in v0.3):** Mark wil dat de klant óók zelf kan uploaden in de medewerker-omgeving van de klant-portal, met AI-detectie en bevestiging bij de klant. Dat conflicteert met de §3.4 beslissing "géén ad-hoc upload-knop in klant-portal". Geparkeerd in `2026-05-07-klant-portal-parking-lot.md` (KP-PARKED-01) voor **Workshop W14**. Idem KP-PARKED-02 (geen plaatsings-/opdrachtbevestiging in klant-portal).

### 1.4 Werkprincipe

Bij conflict tussen bronnen: meest recente of meest specifieke wint. B9 (Mark-meeting) is recentste en trumpt B7/B2 op detail-niveau. B1 blijft strategisch leidend behalve waar B9 expliciet afwijkt (SUGB-narrative).

---

## 2. Design principles

Aanvulling op v0.1; principes ongewijzigd, plus drie nieuwe.

- **Werkomgeving, geen showcase.** AM zit hier dagelijks. Productiviteit en dichtheid wegen zwaarder dan luchtigheid.
- **Procesconformiteit boven inhoud.** Parify garandeert het proces, niet de uitkomst (B1 §1).
- **De AM is altijd in control.** Geen dwingende auto-escalaties zonder bevestiging (B5 §3.2).
- **Namens-klant is een context, geen modus.** Zelfde Smart Form; alleen entry/exit en oranje banner verschillen (B4).
- **Bron-trail is heilig.** Citation per pre-filled veld; geen citation = niet pre-filled (B7 §6.1).
- **Conflict tussen bronnen wordt nooit stilletjes opgelost.** Beide tonen, AM beslist (B7 §6.2).
- **Geen dossier auto-sluit zonder plaatsingsbevestiging** (B1 §5 stap 5).
- **Effort-based KPIs.** Verzonden / geopend / gereageerd / verlopen (B3 §15 punt 7).
- **Magic-link auth** (B3 §12).
- **(Nieuw) AM brengt context samen, systeem niet.** Klant Overzicht en Medewerker Overzicht zijn aggregatie-pagina's; ze verzamelen wat elders ook bestaat — zodat AM één plek heeft per relatie (B9 / Rik 2026-05-06).
- **(Nieuw) Klant-vocabulaire is UI-truth.** Statussen in de UI gebruiken de vijf klant-namen (Bezig / Akkoord via bron / Stilzwijgend akkoord / Getekend / Gearchiveerd). Dev-statussen leven achter de UI (zie §3).
- **(Nieuw) Systematische veranderingen worden begrepen, niet uitgevoerd.** Bij wetswijziging / CAO-update / index-aanpassing krijgt AM uitleg + suggestie + bulk-tools, geen auto-execute. Geen klantcommunicatie zonder AM-actie.
- **(Nieuw) Geen automatische mails naar klant.** De klant ontvangt alleen transactionele system-mails (magic-link, password-reset). Alle reminder- en process-events worden gerouteerd naar de AM, die per geval beslist wat de klant moet horen. *(Rik 2026-05-06 notification-policy update)*
- **(Nieuw) Editing-overdracht in namens-klant-modus forceert uitstap.** Wanneer TM een dossier overneemt terwijl AM in `flowMode === 'assistent'` zit, wordt de AM uit de portal-view geforceerd terug naar `/app/dashboard`, met notificatie. *(DC-AM-3 resolutie — Rik 2026-05-06)*

---

## 3. Terminology — refactor

### 3.1 Statussen — klant-zicht (UI-truth) + dev-mapping

Klant en AM zien dezelfde vijf status-pillen. AM kan via tooltip / detail-paneel de dev-detail oproepen.

| Klant-status (UI) | Dev-enum + acceptanceMethod | Wanneer |
|---|---|---|
| **Bezig** | `concept-pending-send` (route 1) `assistent-in-progress` (route 2 invullen) `ter-goedkeuring-bij-klant` (route 2 wachten) `concept-wacht-op-docs` | Werk in uitvoering door klant of AM, of wachtend op klant-actie |
| **Getekend** | `signed` (route 1, klant via magic-link) `geaccordeerd-door-klant` + `acceptanceMethod = 'klant-tekening'` | Klant heeft formeel ondertekend |
| **Akkoord via bron** | `geaccordeerd-door-klant` + `acceptanceMethod = 'mail-reply' \| 'andere-bron'` | Klant heeft akkoord per email / telefoon / fax / overleg gegeven; bewijs aan AM-zijde gedocumenteerd |
| **Stilzwijgend akkoord** | `geaccordeerd-via-tm-override` + `acceptanceMethod = 'tm-override'` | TM heeft override verleend zonder klant-respons; klant kan altijd upgraden |
| **Gearchiveerd** | `archived` | Niet meer actief |

> "Voltooid" uit Parify v1 is geschrapt in v0.5 inlener-doc. Vraag staat open — workshop W13 of M-AVP een eigen status nodig heeft tussen ingevuld-en-niet-getekend.

### 3.2 Object-types (ongewijzigd)

- AVP, M-AVP, Componentenwijzer (CW), TAP, Plaatsingsbevestiging, Dossier, Override-aanvraag, Bewijs (`evidenceRefs`)

### 3.3 Twee unified flow modes

- `flowMode === 'klant'`
- `flowMode === 'assistent'`

### 3.4 Inlener-medewerker-document-flow (NIEUW)

Een specifiek interactiepatroon dat in v0.1 ontbrak.

**Probleem:** Inlener heeft incidenteel medewerker-specifieke documenten (contract, beoordelingsrapport, papieren afspraak) die in het AVP-dossier moeten landen, maar wij willen géén ad-hoc upload-knop in de klant-portal (security + dossier-discipline).

**Oplossing:**
1. Inlener vindt op zijn medewerker-pagina een knop "Document doorgeven aan AM"
2. Inlener vult: doc-bestand + type + korte toelichting
3. Systeem stuurt notificatie + email naar AM
4. AM ontvangt link naar klant + medewerker, met de bestand-bijlage
4a. **(Nieuw v0.3, NEW-11)** Systeem voert AI-moment-detectie uit op het document. Indien gevonden: AM ziet voorstel met datum + type-indicatie (bijv. evaluatiedatum, contracteinde, salarisreview). AM bevestigt, past aan, of voegt handmatig moment toe. Bevestigde momenten worden gepusht naar Notification Engine met cascade-taxonomie (B1 §6).
5. AM uploadt het in Parify-dossier (gatekeeper-stap, conform NEW-1 narrative)
6. Inlener ziet na upload het document in zijn medewerker-overzicht

**Begrenzing van type:** alleen arbeidsvoorwaarden- of beloning-gerelateerd. Categorieën: contract, beoordelingsrapport, salarisaanpassing, schriftelijke afspraak, anders (met verplicht toelichting).

---

## 4. Profielen & rechten — AM-perspectief (ongewijzigd)

Zie v0.1 §4. Geen wijzigingen.

---

## 5. User stories

Hernummerde set. Themes A–P, 110 stories. Eerdere AM-XXX-IDs uit v0.1 zijn niet meer geldig — alle verwijzingen volgen het nieuwe schema.

### A. Day-start & overview *(AM-001 – AM-005)*

- **AM-001.** Als AM wil ik via magic-link inloggen op `/app/dashboard`, zodat ik zonder wachtwoord toegang heb. *(B3 §12)*
- **AM-002.** Als AM wil ik op het dashboard zien hoeveel AVPs, M-AVPs en CWs op mijn actie wachten, gegroepeerd per wachtreden, zodat ik direct prioriteer.
- **AM-003.** Als AM wil ik een prominente blok-tegel "Wacht op klant-goedkeuring" zien wanneer ik ≥1 namens-klant AVP heb verstuurd, met klantnaam, contactpersoon, dagen-wachtend, mail-geopend-status. Sortering oudste-eerst. *(B5 §5)*
- **AM-004.** Als AM wil ik een blok "Ter overdracht ontvangen" zien zodra een collega een dossier aan mij heeft overgedragen, zodat ik overgenomen werk onderscheid van eigen werk. *(B3 §6.1)*
- **AM-005.** Als AM wil ik dat tegels met 0 dossiers verdwijnen — geen lege placeholders. *(B5 §5)*

### B. Klantbeheer + Klant Overzicht *(AM-006 – AM-018)*

Per-klant aggregatie-pagina als één bron-van-waarheid voor de relatie.

- **AM-006.** Als AM wil ik een lijst van mijn toegewezen klanten zien (naam, label, aantal actieve AVPs, openstaande acties, laatste contact), zodat ik snel een klant terugvind.
- **AM-007.** Als AM wil ik een nieuwe klant aanmaken (naam, contactpersoon, e-mail, label), zodat een AVP-uitvraag direct kan starten. *(B4 opstart-modal)*
- **AM-008.** Als AM wil ik per klant een **Klant Overzicht-pagina** openen waarop alles wat deze relatie raakt is samengebracht: bedrijfsinfo, contactpersonen, plaatsingen, AVP-statussen, M-AVP-overzicht, CW-statussen, audit trail, uploads, downloads (TAPs / AVP-PDFs / JSON-exports), archief, meldingen voor deze klant en AM-notes. *(B9 — nieuw)*
- **AM-009.** Als AM wil ik vanuit het Klant Overzicht direct snel-acties starten (nieuwe AVP, nieuwe M-AVP, contactpersoon toevoegen, notitie toevoegen, mail sturen) zonder via klantbeheer te navigeren. *(B9)*
- **AM-010.** Als AM wil ik in het Klant Overzicht alle audit-events chronologisch zien, filterbaar op type (AVP / M-AVP / CW / klant-actie / systeem-event / override / overdracht), zodat ik bij escalatie het bewijsspoor snel reconstrueer.
- **AM-011.** Als AM wil ik in het Klant Overzicht meldingen die specifiek deze klant raken filteren van alle andere meldingen, zodat ik per klant een actiebeeld heb.
- **AM-012.** Als AM wil ik per klant nieuwe contactpersonen kunnen toevoegen of bestaande wijzigen, mits scope-rechten dat toestaan. *(Workshop W3)*
- **AM-013.** Als AM wil ik per klant een Notes-veld voor vrije procescontext (gesprekken, gaten, afspraken). *(B3 §9.2)*
- **AM-014.** Als AM wil ik kunnen zien dat een dossier op dit moment in editing-overdracht is (door wie, sinds wanneer), zodat ik weet dat ik alleen kan meelezen. *(B3 §6.1)*
- **AM-015.** Als AM bij verlof kan ik een dossier expliciet aanbieden aan mijn TM voor tijdelijke overname. *(Workshop W2)*
- **AM-016.** Als AM wil ik in het Klant Overzicht alle uploads kunnen zien die door inleners zijn doorgestuurd via de medewerker-document-flow (zie §3.4), zodat ik kan herleiden wat er ad-hoc binnenkwam. *(B9)*
- **AM-017.** Als AM wil ik bij een klant met meerdere actieve AVPs (verschillende jaren) een tijdlijn zien die toont welke AVP wanneer geldig was/is, zodat ik historische context begrijp.
- **AM-018.** Als AM wil ik per klant zien welke M-AVPs op de huidige AVP-baseline gebouwd zijn versus oudere baselines, zodat ik impact-analyse bij AVP-update sneller kan doen.
- **AM-018a.** Als AM wil ik bij elke binnenkomende doorstuur-upload (§3.4) het door AI gedetecteerde moment-voorstel zien (datum + type-indicatie + uitgelichte tekstpassage uit het document), zodat ik snel kan bevestigen, aanpassen of een ander moment handmatig toevoegen voor de Notification Engine. *(B10 NEW-11)*

### C. Medewerker Overzicht *(AM-019 – AM-025)*

Per-medewerker aggregatie-pagina. Voor de AM is de medewerker-laag vaak relevanter dan de bedrijfslaag — een AVP is jaarlijks-bedrijfsbreed maar M-AVP en plaatsing zijn medewerker-specifiek en regelmatig.

- **AM-019.** Als AM wil ik per medewerker een **Medewerker Overzicht-pagina** openen die persoonsgegevens, plaatsing-historie (alle klanten + periodes), AVP/M-AVP/CW per plaatsing, plaatsingsbewijzen, TAPs, uploads en audit-events samenvoegt — zodat ik medewerker-context in één pagina opbouw. *(B9 — nieuw)*
- **AM-020.** Als AM wil ik op de Medewerker Overzicht-pagina de fase-status zichtbaar zien: M-AVP-fase / Plaatsingsbewijs-vereist / Actief geplaatst / Uitdienst, met visuele voortgangsindicator. *(B9 / B1 §5 stap 5)*
- **AM-021.** Als AM wil ik per medewerker uploads kunnen toevoegen — handmatig door mij óf via de inlener-medewerker-document-flow (§3.4) — met type-classificatie (contract / beoordelingsrapport / salarisaanpassing / afspraak / anders). *(B9)*
- **AM-022.** Als AM wil ik per medewerker een TAP kunnen verzoeken bij TM of HR-Admin (de AM kan zelf geen TAP aanmaken); zodra de TAP is gegenereerd zie ik 'm in het dossier en kan ik 'm delen met klant of medewerker. *(B1 §5 stap 5 + Rik 2026-05-06 W4)*
- **AM-023.** Als AM wil ik bij ontvangst van een document-aanlevering door een inlener (via klant-portal medewerker-pagina, zie `2026-05-06-inlener-dashboard-user-stories.md` US-031) een mail-notificatie krijgen met directe link naar klant + medewerker + bijlage, zodat ik die kan uploaden in Parify. *(B9 / §3.4)*
- **AM-024.** Als AM wil ik per medewerker de plaatsing-historie zien (alle klanten waar deze medewerker geplaatst is geweest, periodes, statussen), zodat ik de loopbaan binnen TecqGroep kan herleiden.
- **AM-025.** Als AM wil ik bij een afronding "Uitdienst" een afronding-stap zien waarin het dossier officieel sluit en een audit-event "uitdienst-bevestigd" wordt vastgelegd, zodat de medewerker-cyclus formeel eindigt. *(B9)*

### D. AVP-uitvraag aanmaken (entry-flow) *(AM-026 – AM-032)*

- **AM-026.** Als AM wil ik vanaf het dashboard "+ Nieuwe AVP-uitvraag" kunnen klikken en in de opstart-modal terechtkomen. *(B4 §A)*
- **AM-027.** Als AM wil ik in stap 1 van de modal een bedrijf zoeken via autocomplete of "+ Bedrijf toevoegen" kiezen.
- **AM-028.** Als AM wil ik in stap 2 kiezen tussen "Klant vult Smart Form" (default) en "Ik vul Smart Form" (namens-klant). *(B4 §A)*
- **AM-029.** Als AM in route "Ik vul" wil ik aangeven of ik documenten al heb of nog moet opvragen, zodat de modal-flow zich daarop aanpast.
- **AM-030.** Als AM wil ik een rich HTML mail-preview zien met placeholders, zodat ik weet wat verstuurd wordt en kan bewerken. *(B2 fase 6)*
- **AM-031.** Als AM in route "Ik vul" wil ik bij start expliciet bevestigen "Je verlaat het TecqGroep dashboard", zodat de view-switch bewust is. *(B4 §A)*
- **AM-032.** Als AM wil ik dat het systeem standaard meewerkende route voorstelt. *(B4 "default = route 1")*

### E. Namens-klant flow — Smart Form invullen *(AM-033 – AM-039)*

Aangepast op B9 / Mark-meeting.

- **AM-033.** Als AM in `flowMode === 'assistent'` wil ik een oranje sticky banner met "[Mijn naam] namens [Klantnaam]" + "Terug naar TecqGroep"-link. *(B4)*
- **AM-034.** Als AM in assistent-modus wil ik de intro- en contactgegevens-stap automatisch overslaan en direct in de upload-fase beginnen. *(B2 fase 6)*
- **AM-035.** Als AM wil ik documenten kunnen uploaden in de Gather-fase (CAO, personeelshandboek, salaristabel, pensioenreglement, KvK, optioneel SUGB). **SUGB is niet meer "benodigd"** — wel welkom als de klant het al heeft. *(B7 §2.1 + B9 NEW-1)*
- **AM-036.** Als AM wil ik bij upload van een SUGB-formulier een waarschuwing krijgen wanneer ik een oude versie heb geüpload namens de klant, met de keuze om een nieuwere versie te uploaden of door te gaan via Parify. **Geen optie om vanuit hier een nieuw SUGB-formulier in te vullen.** *(B9 NEW-1)*
- **AM-037.** Als AM wil ik bij CAO-herkenning erkennen dat de CAO al geüpload kan zijn — het systeem vraagt om bevestiging en legt uit waarom (versie-verificatie). *(B9 NEW-2)*
- **AM-038.** Als AM bij pensioen-check wil ik geen voorgeselecteerde regelingen zien — alleen "upload pensioenreglement" of "voer handmatig in". *(B9 NEW-3)*
- **AM-039.** Als AM wil ik per geüpload document type-dropdown, vervaldatum (waar relevant) en "Bevestig"-knop, zodat ik valideer voordat extractie start. *(B2 fase 3)*

### F. Smart Form #1 — AVP-intake (16 pagina's) *(AM-040 – AM-047)*

- **AM-040.** Als AM op pagina 1 wil ik dat de AVP-naam vast formaat heeft (`<Klantnaam> - AVP - <date-create> - v.X`), niet aanpasbaar door klant; "Geldig tot" default = laatste dag kalenderjaar met uitleg, aanpasbaar. *(B9 NEW-5, NEW-6 — Workshop W12 voor AM-aanpasbaarheid)*
- **AM-041.** Als AM wil ik per veld zien of het `prefilled`, `gap` of `unset` is. *(B7 §2.2)*
- **AM-042.** Als AM op pagina 3 (Salaristabellen) wil ik alleen huidige en toekomstige periodes zien — historie verbergen, eventueel via toggle "Toon historische periodes" oproepbaar. *(B9 NEW-7)*
- **AM-043.** Als AM wil ik op elk pre-filled veld een origin-chip zien die opent in een slide-over met verbatim snippet + art./sectie-referentie. *(B7 §2.4)*
- **AM-044.** Als AM wil ik per kaart kunnen kiezen "confirmed" / "edited" / "not-applicable", waarbij de pagina pas confirmable is als alle kaarten resolved zijn. *(B7 §2.3)*
- **AM-045.** Als AM wil ik bij conflict tussen bronnen (CAO ↔ handboek) beide waardes zien in een keuze-modal, waarbij de **CAO bindend** is en het **handboek alleen positief mag afwijken** (in werknemers-voordeel); de keuze wordt vastgelegd in de audit-trail. *(B7 §6.1 + DC-AM-2 resolutie Rik 2026-05-06)*
- **AM-046.** Als AM op pagina 4 (Functie-toewijzing) wil ik per functie de gekoppelde CAO-schaal zien — alleen wanneer die koppeling duidelijk is uit de bronnen. **Kolommen "treden" en "suggestie" zijn niet zichtbaar in de UI.** Onderliggende mapping-pipeline (deterministisch + AI-classificatie + HITL-bucket) blijft draaien voor data-kwaliteit. *(B9 NEW-4 + B1 Appendix 2)*
- **AM-047.** Als AM wil ik op pagina 16 een step-by-step samenvatting van pagina's 1–15 zien met veld-counts en kaart-statussen, zodat ik valideer voor verzending. *(B7 Page 16)*

### G. Post-completion — twee routes *(AM-048 – AM-058)*

Volledig conform B5. Geen wijzigingen t.o.v. v0.1. Hieronder ingekort.

- **AM-048.** Als AM wil ik na P15 één korte bevestiging zien — geen kaartenkeuze. *(B5 §3.1)*
- **AM-049.** Als AM wil ik dat het systeem automatisch een goedkeurings-mail stuurt bij P15-bevestig. *(B5 §4.1)*
- **AM-050.** Als AM wil ik tracking-events `mail-geopend` en `magic-link-geopend` zien op de dossier-tijdlijn. *(B5 §4.2)*
- **AM-051.** Als AM wil ik 7 dagen na verzending van een goedkeurings-mail naar de klant een interne notificatie ontvangen wanneer er nog geen reactie is, zodat ik kan beslissen of ik handmatig een reminder stuur. **Geen automatische reminder-mail naar de klant.** *(B5 §4.3 herzien — Rik 2026-05-06 notification-policy update)*
- **AM-052.** Als AM wil ik op elk moment "Stuur reminder nu" kunnen klikken om handmatig een reminder-mail naar de klant te sturen.
- **AM-053.** Als AM wil ik in het dossier twee hierarchisch gepresenteerde routes zien: "Akkoord vastleggen" en "TM-override aanvragen". *(B5 §6.1)*
- **AM-054.** Als AM in "Akkoord vastleggen" wil ik in een modal met drie tabs (Klant heeft getekend / Per mail / Andere bron) het bewijs vastleggen. *(B5 §7)*
- **AM-055.** Als AM bij tab "Per mail" wil ik datum, onderwerp, korte tekst van klant invullen + optioneel bewijs uploaden. *(B5 §7.2)*
- **AM-056.** Als AM bij tab "Andere bron" wil ik type-bron, datum, wie, onderwerp invullen + optioneel bewijs + notitie. *(B5 §7.3)*
- **AM-057.** Als AM wil ik na "Akkoord vastleggen" zien dat het twee-routes-blok verdwijnt, vervangen door rustige bevestigingsregel. *(B5 §7.5)*
- **AM-058.** Als AM wil ik op elk moment "Bewerk en herverstuur AVP" kunnen kiezen. *(B5 §6.1)*

### H. TM-override aanvragen *(AM-059 – AM-063)*

Volledig conform B5. Ingekort.

- **AM-059.** Als AM wil ik "TM-override aanvragen" met een modal waarin ik in vrije tekst (min. 50 tekens) onderbouw. *(B5 §8)*
- **AM-060.** Als AM wil ik dat de modal automatisch een checklist invult op basis van de tijdlijn. *(B5 §8)*
- **AM-061.** Als AM wil ik proactief een TM-override kunnen aanvragen — al voor de mail-verzending — bij voorkennis dat klant niet zal reageren. *(B4)*
- **AM-062.** Als AM na verzending wil ik een banner in het dossier zien met TM-naam + datum aangevraagd. *(B5 §8)*
- **AM-063.** Als AM bij afkeuring door TM wil ik feedback ontvangen en kunnen kiezen tussen meer bewijs / nieuwe reminder / route 1 alsnog. *(B5 §9)*

### I. M-AVP-uitvraag *(AM-064 – AM-070)*

> **STATUS: deze flow is reeds in development — zie aparte spec en implementatie.** Onderstaande stories zijn referentieel; verwacht is dat ze bij volgende doc-pass synchroon worden gebracht met wat er feitelijk in code zit.

- **AM-064.** Als AM wil ik vanuit het AVP-dossier of vanuit de Medewerker Overzicht-pagina "M-AVP starten" kunnen klikken voor een specifieke medewerker, met automatische clone & override van een eerder M-AVP voor dezelfde klant. *(B1 §3.5.5)*
- **AM-065.** Als AM wil ik bij M-AVP per component markeren "geen antwoord gegeven" vs. "expliciet niet van toepassing". *(B1 §5 stap 3)*
- **AM-066.** Als AM wil ik per medewerker pay-equity-data invoeren met re-use-suggesties bij matchende condities. *(B8 US-012, DC1)*
- **AM-067.** Als AM bij een M-AVP-update wil ik dat een nieuwe M-AVP-versie wordt aangemaakt met nieuw versienummer; oude versies zijn standaard verborgen onder een toggle "Toon oudere versies". *(B9 NEW-9)*
- **AM-068.** Als AM wil ik na M-AVP-completion direct de Componentenwijzer zien gegenereerd. *(B1 §5 stap 4)*
- **AM-069.** Als AM wil ik elke M-AVP versturen voor handtekening — ook bij voorkennis dat klant niet zal tekenen. *(B3 §9.1)*
- **AM-070.** Als AM wil ik een M-AVP markeren als "namens klant" met identieke twee-routes-flow als bij AVP. *(consistent met G + H)*

### J. Componentenwijzer *(AM-071 – AM-076)*

- **AM-071.** Als AM wil ik na M-AVP-completion een CW zien met 45 looncomponenten gevuld via deterministisch + AI-pipeline. *(B1 §5 stap 4)*
- **AM-072.** Als AM wil ik componenten die in de M-AVP "niet van toepassing" zijn niet in de CW zien. *(B1 §5 stap 4)*
- **AM-073.** Als AM wil ik per component zien uit welke laag de waarde komt (deterministische mapping / AI-classificatie / HITL-bucket). *(B1 Appendix 1+2)*
- **AM-074.** Als AM wil ik de CW exporteren naar Excel als tussen-stap voor klant-reconciliatie. *(B1 §5 stap 4)*
- **AM-075.** Als AM wil ik in de CW met right-click-context componenten naar een ander hoofdstuk verplaatsen, zodat ik niet eindeloos hoef te scrollen in de interface om navigeren. *(B1 §5 stap 4)*
- **AM-076.** Als AM wil ik na CW-validatie de output omzetten naar een commerciële offerte met vastgelegde prijzen. *(B1 §5 stap 4)*

### K. Plaatsingsbevestiging als gatekeeper *(AM-077 – AM-080)*

- **AM-077.** Als AM wil ik na M-AVP+CW completion een prominente "Plaatsingsbevestiging vereist" status zien. *(B1 §5 stap 5)*
- **AM-078.** Als AM wil ik plaatsingsbevestiging-PDFs (SignRequest / Evidos) uploaden, waarna AI-script effective date extraheert en plaatsing op 'active' zet. *(B1 §5 stap 5)*
- **AM-079.** Als AM wil ik dat zonder plaatsingsbevestiging het dossier "open" blijft. *(B1 §5 stap 5)*
- **AM-080.** Als AM wil ik per dossier de TAP zien zodra TM/HR-Admin 'm heeft gegenereerd op mijn verzoek (zie AM-022). *(B1 §5 stap 5 + Rik 2026-05-06 W4)*

### L. Tracking, notificaties & herinneringen *(AM-081 – AM-088)*

Ongewijzigd t.o.v. v0.1. Ingekort.

- **AM-081.** Als AM wil ik in `/app/dashboard` notification-bel zien (klant ziet 'm niet). *(B2 fase 5)*
- **AM-082.** Als AM wil ik notificaties ontvangen voor: (a) klant heeft (M-)AVP niet geopend, X dagen na versturen, (b) reminder-window verstreken, (c) TM heeft override beslist, (d) collega heeft aan mij dossier overgedragen, (e) klant heeft "Hulp nodig" geklikt in zijn portal. *(B6 reminder schedules + B4 §A "Hulp nodig?")*
- **AM-083.** Als AM wil ik vier Notification Engine-categorieën gerespecteerd zien (B1 §6) zonder cascaderend bombardement.
- **AM-084.** Als AM wil ik notification-defaults per tenant zien maar niet zelf aanpassen. *(B5 §4.3 + B3 §3)*
- **AM-085.** Als AM wil ik geen process-meldingen ontvangen, wel handelingsmeldingen. *(B1 §6)*
- **AM-086.** Als AM wil ik bij "Hulp nodig?" van klant een notificatie + Bel-knop. *(B4 §A)*
- **AM-087.** Als AM wil ik bij AVP > 2 jaar onveranderd een aging-check-notificatie. *(B1 §6)*
- **AM-088.** Als AM wil ik bij CAO-indexering of structurele wijziging via CCE zien welke klanten geraakt zijn met indicative delta. *(B1 §3.5.2 / 3.5.3 — zie ook §O)*
- **AM-088a.** Als AM wil ik ruim van tevoren (default 60 dagen, per moment-type configureerbaar door admin) een notificatie ontvangen wanneer een datumgevoelig moment uit (M-)AVP of via §3.4 binnengekomen documentatie nadert, zodat ik tijdig actie kan ondernemen richting klant of medewerker. Notificatie verschijnt in `/app/dashboard` notification-bel en — afhankelijk van type — als handelings-mail naar AM. Geen automatische klant-mail (NEW-10). *(B10 NEW-12)*

### M. Audit & dossier-tijdlijn *(AM-089 – AM-093)*

Ongewijzigd t.o.v. v0.1. Ingekort.

- **AM-089.** Als AM wil ik per dossier een tijdlijn-paneel met alle events. *(B5 §6.2)*
- **AM-090.** Als AM wil ik dat audit-events immutable zijn (append-only). *(B6)*
- **AM-091.** Als AM wil ik bij dossier-overdracht een immutable snapshot van de uitvoerende user. *(B3 R8 + AssignmentHistory)*
- **AM-092.** Als AM wil ik bewijs-uploads per dossier kunnen koppelen aan specifieke audit-events. *(B6)*
- **AM-093.** Als AM wil ik in de tijdlijn filtered views ("alleen klant-acties" / "alleen mijn acties").
- **AM-093a.** Als AM wil ik per dossier de tijdlijn als simpele PDF kunnen exporteren, zodat ik 'm kan delen bij escalatie of toezicht-vraag. *(DC-AM-6 resolutie — Rik 2026-05-06)*

### N. Klant-communicatie *(AM-094 – AM-099)*

- **AM-094.** Als AM wil ik per dossier de email-template previewen en bewerken voor verzending. *(B2 fase 6)*
- **AM-095.** Als AM wil ik tekenverzoek opnieuw versturen met variant-template. *(B5 §4.3)*
- **AM-096.** Als AM wil ik bij "Hulp nodig?" direct telefonisch ondersteunen zonder modus-switch. *(B4 §A)*
- **AM-097.** Als AM wil ik documenten opvragen bij de klant via "stuur me documenten"-template; bij no-response na X dagen ontvang **ik** een interne notificatie zodat ik kan beslissen of ik een handmatige reminder stuur — er gaat geen automatische klant-reminder uit. *(B6 documents.request-sent herzien — Rik 2026-05-06 notification-policy update)*
- **AM-098.** Als AM wil ik handmatig "documenten ontvangen buiten Parify" markeren wanneer klant ze me ad-hoc aanlevert. *(B6 documents.received)*
- **AM-099.** Als AM wil ik AVP-document downloaden als SETU 2.0 JSON of als leesbare PDF — exclusief in `/app/*`, niet in klant-portaal. *(B1 §5 Stap 2b + B9 NEW-8)*

### O. Systematische veranderingen *(AM-100 – AM-106)*

Wetswijzigingen, CAO-updates, indexaties, nieuwe SETU-versies — alles wat over meer dan één klant tegelijk gaat. **Principe: AM begrijpt en kiest, systeem suggereert en helpt.**

- **AM-100.** Als AM wil ik op het dashboard een prominente "Wijzigingen"-sectie zien wanneer een systematische verandering is gedetecteerd, met type (wetswijziging / CAO / indexering / SETU-versie), effective-datum en aantal geraakte klanten. *(B1 §3.5.2 — nieuw)*
- **AM-101.** Als AM wil ik per change-event een leesbare samenvatting krijgen — "wat verandert er", "waarom nu", "wat betekent dit" — geschreven in begrijpelijke taal, zodat ik direct aan klanten kan uitleggen zonder wetteksten te lezen.
- **AM-102.** Als AM wil ik per geraakte klant een actie-suggestie zien: *Geen actie* / *Informeer* / *Herziening per M-AVP* / *Vervanging vereist* — gebaseerd op CCE-classificatie (Major/Minor/Patch) en M-AVP-status, zodat ik niet zelf hoef te bepalen welke klant welke aandacht nodig heeft.
- **AM-103.** Als AM wil ik bulk-acties kunnen uitvoeren over geraakte klanten tegelijk (bijvoorbeeld "Stuur uitlegmail naar alle Informeer-klanten") met expliciete confirmatie-stap en preview, zodat ik niet 50× hetzelfde hoef te doen.
- **AM-104.** Als AM wil ik een Explainer-card per change-event zien met vier secties: "Wat verandert er?" / "Waarom nu?" / "Wat betekent dit voor de klant?" / "Wat moet ik doen?" — zodat ik in 30 seconden klantgesprek-klaar ben.
- **AM-105.** Als AM wil ik audit-events zien van wie wat aan welke klant heeft gecommuniceerd binnen een change-event, zodat dubbele communicatie wordt voorkomen.
- **AM-106.** Als AM wil ik bij Major-changes per geraakte M-AVP de impact-delta zien (welke componenten veranderen, welke statussen springen waarheen), zodat ik per medewerker kan inschatten wat de werkelijke verandering is. *(Cascade-statussen worden in architect-sessie verder uitgewerkt — zie W14)*

**Hoe blijft dit simpel?**
- Eén entry-point per change-event: het dashboard-blok "Wijzigingen". Niet één widget per change.
- Geen verplichte AM-acties — alleen suggesties + tools. AM kiest altijd zelf.
- AI doet het schrijfwerk (samenvatting, klant-vriendelijke uitleg-template); AM doet de actie.
- Bulk-buttons met preview ("Dit gaat naar 23 klanten — bevestigen?"); geen silent broadcast.
- Audit-events vastleggen per AM-actie zodat reconstructie mogelijk is.

### P. Help, instellingen & overig *(AM-107 – AM-110)*

- **AM-107.** Als AM wil ik een Help-sectie met FAQ over namens-klant, override, status-betekenissen, change-events. *(B3 sidebar)*
- **AM-108.** Als AM wil ik tekstuele toon in `/app` informeel ("je/jouw"), zelfde stijl als klant-portaal. *(W11 resolved — Rik 2026-05-06)*
- **AM-109.** Als AM wil ik op `/app/getekend` een archief zien van AVPs en M-AVPs in eindstatus (Getekend / Akkoord via bron / Stilzwijgend akkoord / Gearchiveerd), filterbaar op klant, datum, type, status. *(B3 sidebar — Rik 2026-05-06)*

---

## 6. Workshop decisions

> Alleen openstaande punten. Resolved punten zijn gefold in de stories en design principles.
>
> Resolved-summary: W1 (7 dagen), W2 (TM initieert), W3 (AM mag), W5 (alleen eigen klanten), W7 (HR-Admin), W8 (≥50 tekens genoeg), W9 (komt niet terug), W10 (kan worden overruled), W11 (informeel je/jouw).

- **W4.** TAP-procesflow. AM kan TAP **niet aanmaken**, alleen **verzoeken** bij TM of HR-Admin. Open: hoe ziet de verzoek-flow eruit (notificatie + SLA + auto-aanmaak)? Wie ziet TAP-aanvragen in queue?
- **W6.** Versioning + Diff-engine + cascade-statussen — **architect-sessie met Imar plannen.** Bevat:
  - M-AVP detail-structuur (Smart Form #2)
  - M-AVP-cascade-statussen bij AVP-versie-update (open / geaccordeerd / frozen)
  - Diff-engine criteria voor Major / Minor / Patch
  - Klant-actie-niveau bij Major change
- **W12.** Aanpasbaarheid AVP-naam door AM. Klant kan niet (B9 NEW-6) — AM ook niet, of wel?
- **W13.** "Voltooid" als status — bewust verwijderd uit klant-vocabulaire (B8 v0.5)? Hoe heet "M-AVP ingevuld maar nog niet getekend"?
- **W15.** Inlener-medewerker-document-flow (§3.4). Type-classificatie + AM-notificatie-vorm + privacy-impact.
- **W16.** Salaristabel-historie zichtbaarheid (B9 NEW-7) — alleen verbergen, of toggle "Toon historie"?
- **W17. NIEUW.** HR-Admin HITL Unknown Bucket UI — admin paneel + email-notificatie bij nieuwe items. Layout, flow, doorzet-naar-mapping. *(DC-AM-5 resolutie — workshop nodig)*

---

## 7. Open design challenges

**(NIEUW v0.3 — Workshop W14)** Mark-input 2026-05-07 introduceert een policy-conflict: de klant zou in de medewerker-omgeving van de klant-portal zelf documenten moeten kunnen uploaden, mét AI-moment-detectie en bevestiging bij de klant. Dat staat haaks op de huidige §3.4 design-beslissing dat er géén ad-hoc upload-knop in de klant-portal komt en de AM gatekeeper blijft. Beslechten in **Workshop W14** (Klant Portal user stories). Zie `2026-05-07-klant-portal-parking-lot.md` (KP-PARKED-01, KP-PARKED-02).


> Alleen openstaande challenges. Resolved zijn gefold in stories of routed naar workshops.
>
> Resolved-summary: DC-AM-2 (modal, CAO bindend, handboek positieve afwijking — AM-045), DC-AM-3 (forceren uitstap — design principle), DC-AM-4 (W6 versioning workshop), DC-AM-5 (W17 HR-Admin HITL bucket), DC-AM-6 (simpele PDF — AM-093a).

- **DC-AM-1. Versie-cascade UI.** Hoe presenteert het dashboard cascade-impact bij Major AVP-update? Gedeeltelijk geadresseerd via §O (AM-100 t/m AM-106), maar de detail-UX bij grote impact (50+ klanten geraakt) blijft open.
- **DC-AM-7. Klant Overzicht en Medewerker Overzicht datadichtheid.** Hoe voorkomen we dat deze pagina's "alles dump"-pagina's worden waar de AM verdwaalt? Welke layering / collapsing / tabs / sticky-header? Lo-fi wireframe + gebruikerstest met 1-2 AMs.
- **DC-AM-8. Systematische veranderingen — stale state.** Wat als AM dagen niet inlogt en intussen 5 change-events binnenkomen? Stapelt het dashboard? Bundelen we? Eerste-binnen-wint of meest-impactvol-bovenaan?

---

## 8. Suggested next steps

1. **Workshop op resterende W-punten** (W4, W6, W12, W13, W15, W16, W17). Met name W6 (architect-sessie met Imar).
2. **Lo-fi wireframe Klant Overzicht + Medewerker Overzicht** — datadichtheid valideren (DC-AM-7). Concrete validatie-vragen aan 1–2 AMs:
   - "Waar kijk je als eerste wanneer je Klant Overzicht opent?"
   - "Bij een klant met 30 actieve M-AVPs — hoe zou je die het liefst gepresenteerd zien?"
   - "Audit-tijdlijn als zij-paneel of als aparte tab?"
   - "Welk filter pak je vaker — datum-range of event-type?"
   - "Wat zou je willen verbergen-by-default zodat je niet hoeft te scrollen?"
   Doel: testen of layout de AM helpt of overweldigt; iteratie op basis van observatie.
3. **Lo-fi wireframe Wijzigingen-blok + Explainer-card** (AM-100, AM-104). Validatie of "AI doet schrijfwerk" landt bij AMs.
4. **v0-prompts schrijven per AM-scherm.** *Geparkeerd tot na de TecqGroep-demo-feedback (morgen) — daarna scope finaliseren.* (Rik 2026-05-06)
5. **Productconcept v1.6.2 + supplement-spec** schrijven met de B9 Mark-meeting-deltas (NEW-1 t/m NEW-10) plus de twee nieuwe schermconcepten Klant Overzicht / Medewerker Overzicht.
6. **Reconciliatie inlener-doc ↔ AM-doc** op gedeelde concepten (medewerker-document-flow, statussen, M-AVP-versionering, notification-policy update).

---

*Draft v0.2 — Rik Heijmen + Claude, 2026-05-06.*
