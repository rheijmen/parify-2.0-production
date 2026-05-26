# TecqGroep Alignment Deck — SETU Compliance & Componentenwijzer

> **Format:** slide-ready content (elke `##` = 1 slide). Convert naar Keynote/PowerPoint/Google Slides.
> **Publiek:** TecqGroep Financiële/Billing team (primair) + optioneel AM + Mark
> **Doel:** gezamenlijk begrip over wat Parify 100% SETU-compliant gaat doen, waar de gaps zijn, welke keuzes we samen moeten maken
> **Lengte:** ~23 slides · **Tijd:** 45-60 min met discussie
> **Datum schrijven:** 2026-04-21 · **Voorstel-sessie:** week van 2026-04-28

---

## Slide 1 — Titel

**Parify 2.0: van TecqGroep-intern naar keten-klaar**

*SETU 2.0 compliance als fundament voor schaalbare gelijkwaardige beloning*

Presentator: [Rik / René / Mark] · Datum: [week van 28 april]

*Speaker notes:* Open met het grotere verhaal. Parify moet meer zijn dan een intern TecqGroep-hulpmiddel — het wordt een keten-asset die over bureaus heen werkt. Daarvoor moeten we vandaag een paar keuzes maken.

---

## Slide 2 — Waarom nu?

- **1 juli 2026:** uitzendbranche moet aantoonbaar gelijkwaardig belonen (nieuwe CAO)
- **Parify 2.0 = de oplossing** voor TecqGroep (AVP / M-AVP / Componentenwijzer)
- **Maar:** we mikken op véél meer dan "klaar op 1 juli" — we mikken op **keten-adoptie**
- Daarvoor moeten we 100% SETU 2.0 compliant zijn. Vandaag zitten we daar niet.

*Speaker notes:* De deadline is hard. Maar als we alleen voor onszelf bouwen, missen we de grotere kans. Dit gesprek gaat over hoe we het goed doen zodat het óók voor andere bureaus en inleners werkt.

---

## Slide 3 — Wat is SETU?

**SETU** = **S**tichting **E**lektronische **T**ransacties **U**itzendbranche

- **Standaard datamodel** voor alle loon- en arbeidsvoorwaarden-gegevens in NL uitzendbranche
- **v2.0** (2026): 581 elementen, vervangt v1.0 SUGB-formulier
- **REST API / JSON-bestand** format voor uitwisseling tussen bureaus, inleners, software
- **Wie gebruikt het?** Alle grote pay-roll/staffing-software + wijzerbelonen.nl (officieel platform)

> **Key point:** als jouw data in SETU-formaat is, kun je het delen met álle andere SETU-consumers zonder opnieuw formulieren in te vullen

*Speaker notes:* Veel mensen kennen SETU als "dat standaardformulier". Maar v2.0 is een volwaardig datamodel. Daar zit onze kans.

---

## Slide 4 — Wat doet Parify vandaag?

**3 modules:**

1. **AVP-uitvraag** — klant beantwoordt vragen over arbeidsvoorwaarden → Parify bouwt het profiel
2. **M-AVP** — per medewerker: Parify resolvt het AVP (leeftijd, functie, dienstjaren) naar concrete waarden
3. **Componentenwijzer** — 45 salariscomponenten (basistarief, declaratie, separate facturatie, overig) met bijbehorende afrekenlogica

Alles in een Vue-app, demo-ready. Layer-1 data (SETU) is deels gemodelleerd, layer-2 (TecqGroep-specifiek) ook.

*Speaker notes:* Geef kort overzicht. Het product werkt, de demo draait. Maar onder de motorkap klopt iets niet helemaal.

---

## Slide 5 — De ontdekking

Op de pagina `/app/componentenwijzer` zie je 45 rijen met een kolom **"SETU Code"**:

| SETU Code | Naam |
|-----------|------|
| BT-001 | Basisuurloon |
| BT-005 | Ploegentoeslag |
| DC-001 | Reiskostenvergoeding |
| SF-001 | Jubileumuitkering |
| OV-001 | Pensioenregeling |

**Probleem:** deze codes zijn **niet** echt SETU. Ze zijn door ons bedacht. De échte SETU-codes zien er heel anders uit.

*Speaker notes:* Dit is waarschijnlijk een wake-up moment voor het team. "Oh, die codes die we gebruikten — die kloppen dus niet met de standaard." Dat is niet erg, maar wel iets om samen op te lossen.

---

## Slide 6 — Hoe ziet écht SETU eruit?

Een voorbeeld uit de officiële codelist (v2.0):

| SETU echt | Wat het is |
|-----------|-----------|
| `HT320` | Onregelmatigheidstoeslag (feestdag, weekend, avond, nacht) |
| `HT500` | Overwerk — tijd-voor-tijd |
| `HT602` | Stand-by / consignatie / bereikbaarheid |
| `EA103` | Reiskostenvergoeding (woon-werk én zakelijk) |
| `EA607` | Thuiswerkvergoeding |
| `EA903` | Jubileumuitkering / variabele uitkering |

En daarnaast **structurele elementen** zonder typeCode:
- `remuneration.salaryScale` → basissalaris
- `pension` → pensioenregeling
- `leave.workingHoursReduction` → ATV/ADV
- `holidayAllowance` → vakantietoeslag

*Speaker notes:* SETU is dus géén platte codelist — sommige items zitten in een typeCode-categorie (`allowance`), andere hebben een eigen structurele plek. Dit is belangrijk voor hoe we onze data migreren.

---

## Slide 7 — Waarom is dit belangrijk voor jullie (billing/finance)?

**Drie redenen:**

1. **Compliance claim** — wij willen "100% SETU-compliant" zeggen en dat waarmaken. Dat begint bij echte SETU-codes in onze data.
2. **Portable AVP** — een klant die zijn AVP als SETU-JSON krijgt, kan dat delen met z'n salarisadministrateur, andere inleners, verificatietools. Gemak voor klant = adoptie = meer volume = meer werk voor jullie.
3. **Afrekencodes** — de brug tussen SETU (wat krijgt iemand) en jullie financiële modellen (hoe factureren we dat) moet **expliciet** gebouwd worden. Dat geeft ons de kans om de huidige pijn rond componentvertaling in één keer goed op te lossen.

*Speaker notes:* Focus hier op "dit is óók voor jullie goed". Minder handmatig mappen, expliciete regels, minder discussie per casus.

---

## Slide 8 — Het echte werk: 4-lagen model

```
┌──────────────────────────────────────────────────────────┐
│ 4. Configuratie (tenant-specifiek)                        │
│    Maintec anders dan Tecforce; factor/receipt+10/sep+WG  │
├──────────────────────────────────────────────────────────┤
│ 3. Operationeel (per AVP/M-AVP)                           │
│    Actuele waarden, conditions, effectivePeriod           │
├──────────────────────────────────────────────────────────┤
│ 2. Parify Addendum (extensies)                            │
│    Parify-eigen metadata, wel-NL-niet-SETU items          │
├──────────────────────────────────────────────────────────┤
│ 1. SETU 2.0 (standaard)                                   │
│    typeCode, structurele elementen, validatie-schema      │
└──────────────────────────────────────────────────────────┘
```

**Regel:** elk component hoort in precies één SETU-positie (laag 1). De rest — displayname, berekening, factuurmethode — leeft op hogere lagen.

*Speaker notes:* Dit is het ontwerp-principe. Door de scheiding hard te maken kunnen we de SETU-output valideren tegen het schema, terwijl jullie bedrijfslogica apart ingericht blijft.

---

## Slide 9 — Audit resultaat: 4 buckets

We hebben onze 45 componenten doorgelopen. Resultaat:

| Bucket | Aantal | % | Betekenis |
|--------|--------|---|-----------|
| **A** Direct 1:1 | 15 | 33% | Duidelijke SETU-code beschikbaar |
| **B** Zelfde SETU, meerdere varianten | 8 | 18% | Eén typeCode, onderscheid via conditions |
| **C** Parify Addendum | 7 | 16% | Geen SETU-equivalent — eigen namespace |
| **D** Open vragen | 15 | 33% | Beleidskeuze of codelist-verificatie nodig |

**Twee derde is technisch oplosbaar. Een derde vraagt om jullie input.**

*Speaker notes:* Dit is de kernboodschap van de audit. We hebben het meeste helder, maar de D-bucket is waar we jullie expertise nodig hebben.

---

## Slide 10 — Bucket A voorbeeld: ATV/ADV

**Huidig:** `OV-010` (Parify-internal) "ATV/ADV dagen"

**SETU-positie:** `leave.workingHoursReduction`

**Export voorbeeld:**
```json
{
  "leave": [{
    "name": "ADV/ATV regeling",
    "workingHoursReduction": [{
      "amount": { "value": 88, "unitCode": "Hour" },
      "interval": { "value": 1, "unitCode": "Year" }
    }]
  }]
}
```

**Wat dit betekent:** geen typeCode nodig, structurele plek is duidelijk. Direct te migreren.

*Speaker notes:* Zo ziet een makkelijke casus eruit. 15 van onze 45 componenten zijn zo.

---

## Slide 11 — Bucket B voorbeeld: Ploegentoeslag

**Huidig:** één `BT-005` "Ploegentoeslag"

**SETU:** drie varianten beschikbaar binnen dezelfde categorie:
- `HT300` — 2-ploegendienst
- `HT301` — 3-ploegendienst
- `HT302` — volcontinu (4-5 ploegen)

**Keuze voor ons:**
- Optie A: één Parify-entry met 3 mogelijke typeCodes, selecteer bij M-AVP resolve
- Optie B: splits in drie Parify-entries, elk met eigen typeCode

**Impact op jullie:** bepaalt of factureren per ploegtype uniek wordt of aggregeert

*Speaker notes:* Dit is waar de granulariteits-discussie komt. Hoe fijn willen we scheiden? Dit raakt direct jullie boekhouding.

---

## Slide 12 — Bucket C voorbeeld: Vakbondscontributie

**Huidig:** `OV-007` "Vakbondscontributie"

**SETU:** geen dedicated code. Werknemer-betaling, fiscaal aftrekbaar — buiten SETU-scope.

**Onze oplossing:** Parify Addendum met eigen namespace:
```json
{
  "other": [{
    "id": {
      "value": "PARIFY-UNION-FEE",
      "schemeAgencyId": "Parify"
    },
    "name": "Vakbondscontributie"
  }]
}
```

**Key:** `schemeAgencyId: "Parify"` maakt duidelijk dat dit géén SETU-standaard-code is, maar een Parify-extensie. Valide SETU-document, maar eerlijk over de oorsprong.

*Speaker notes:* Items die echt niet in SETU passen krijgen een eigen plek. We maken geen nepcodes.

---

## Slide 13 — Bucket D: hier hebben we jullie nodig

**15 open vragen waar financiële/beleidsexpertise telt.** Selectie van de grootste:

1. **Inlenersbeloning-toeslag (BT-002)** — NL-specifiek concept. Hoort dit bij `remuneration` via CAO-referentie, of apart?
2. **Onregelmatigheidstoeslag granulariteit (BT-007)** — SETU heeft HT320/321/322. Willen we drie aparte of één algemene?
3. **Eindejaarsuitkering (BT-004)** — via `EA903` (bonus) of `other[]` (regeling)?
4. **Prestatietoeslag / Winstdeling (BT-010, SF-007)** — variabele bonussen hebben geen eigen SETU-code
5. **Bouwplaats-toeslag (BT-011)** — welke SETU HT-code dekt deze exact?
6. **Verblijfskosten (DC-005)** — `EA105` of `EA108`?
7. **Studiekosten (DC-006)** — `allowance` (incidenteel) of `leave.sustainableEmployability` (budget)?
8. **Uitkering bij overlijden (SF-004)** — structureel via `leave.wazo` of Parify Addendum?
9. **Sociaal fonds bijdrage (OV-008)** — `supplementaryArrangement.ERA` of `other[]`?
10. **Diplomavergoeding (SF-008)** — bonus of training-budget?

*Speaker notes:* Per item: welke granulariteit gebruiken jullie nu in je afrekening? Matcht dat met SETU? Moeten we ons aanpassen of hebben we een geldige reden om af te wijken? Dit is een gespreksslide — neem de tijd.

---

## Slide 14 — Hot issue: de ComponentBridge

Wanneer een M-AVP klaar is, moet die vertaald naar factureerbare componenten voor jullie systemen. Dat noemen we de **ComponentBridge**.

```
SETU data (M-AVP)  →  ComponentBridge  →  Afrekencode + methode
HT500 (overwerk)   →  OVERTIME_ALLOWANCE →  Factor 1.35x
EA607 (thuiswerk)  →  HOME_OFFICE_GT_€2.40 →  Factor boven limiet
EA103 (reis)        →  TRAVEL_LT_€0.23/km  →  Receipt+10% binnen limiet
```

**Drie factureer-methoden** (zoals jullie die nu al kennen):
- **Factor** — vast percentage/factor op uurtarief
- **Receipt + 10%** — declaratie + opslag
- **Separate + WG-lasten + 2%** — eenmalig, apart gefactureerd

*Speaker notes:* Dit is een concept dat al in onze spec staat maar nog niet in code zit. Hier komt jullie expertise het hardst binnen.

---

## Slide 15 — Threshold-logica

Voor sommige SETU-items hangt de factuurmethode af van een grens:

| SETU-item | Grens | Onder grens | Boven grens |
|-----------|-------|-------------|-------------|
| Vakantietoeslag | 8% wettelijk | — | Factor (alleen surplus) |
| Vakantie-uren | 200u | — | Factor (NBBU-methode) |
| Pensioen WG | StiPP 15.9% | — | Factor (surplus) |
| Thuiswerk | €2.40/dag | Receipt+10% | Factor |
| Reiskosten | €0.23/km | Receipt+10% | Factor |

**Vraag aan jullie:** kloppen deze drempels nog? Kennen jullie items waar een **andere** drempelregel geldt die ontbreekt?

*Speaker notes:* Dit is CRUCIALE input. Als drempels in 2027 veranderen (fiscaal), moet het systeem dat aankunnen zonder code-wijziging.

---

## Slide 16 — Pros/cons: 3 aanpakken

**Optie 1: SETU-first (aanbevolen)**
- ✅ 100% compliant, portable AVP-output, keten-klaar
- ✅ Validatie tegen SETU-schema automatiseerbaar
- ⚠️ Herstructurering van mock data (eenmalige kost)
- ⚠️ D-bucket vragen moeten beantwoord

**Optie 2: Hybride (SETU + Parify-internal naast elkaar)**
- ✅ Minder disruptief voor bestaande code
- ❌ Dubbele mapping-tabel voor altijd te onderhouden
- ❌ "100% compliant" claim is discutabel
- ❌ Portable AVP-export wordt complexer

**Optie 3: Parify-internal only (status quo)**
- ✅ Niets veranderen vandaag
- ❌ Geen SETU-interop, dus geen keten-asset
- ❌ Mist de adoptie-kans bij inleners/intermediairs
- ❌ Langetermijn-pijn groter dan kortetermijn-winst

*Speaker notes:* Mijn advies is helder (optie 1). Maar het is een gezamenlijk besluit.

---

## Slide 17 — Wat jullie hopelijk herkennen

**De huidige pijn rond componentvertaling:**

- Mapping-discussies per klant ("is dit een toeslag of een declaratie?")
- Verschillen tussen Maintec en Tecforce in codering
- Handmatige controle op drempels (8% vakantie, 15.9% pensioen)
- "Wat betekent die component uit de SUGB?" — terugvragen aan AM
- Incidentele componenten die niet in de standaard-lijst passen

**Deze hele lijst wordt expliciet en configureerbaar** in de nieuwe architectuur. Niet meer elke keer opnieuw verzinnen.

*Speaker notes:* Dit is empathie-slide. Als ze knikken bij alle punten, zijn we goed bezig. Als ze andere pijn noemen, VANG DIE AANTEKENINGEN OP — dat voedt de architectuur.

---

## Slide 18 — Maintec vs Tecforce

**Uit de briefing:** beide bureaus mogen eigen componentstructuren hebben.

**Vragen voor jullie:**
1. Waar lopen Maintec en Tecforce nu uiteen qua componenten / afrekencodes?
2. Zijn die verschillen inhoudelijk (ander type werk) of historisch (ander systeem)?
3. Moet Parify die verschillen honoreren of kunnen we nu harmoniseren?

**Architectuur-consequentie:** de SETU-laag is identiek, de ComponentBridge-configuratie is per bureau.

*Speaker notes:* Dit kan een gevoelig gesprek zijn. Wees bereid om te luisteren; dit is waar bureau-autonomie vs consolidatie speelt.

---

## Slide 19 — De tijdlijn

```
Week 0 (nu):          Deze alignment-sessie
Week 1-2:             D-bucket vragen beantwoorden met jullie
                      Officiële SETU codelist-doc verifiëren
Week 3-4:             Mock data herstructureren naar SETU-first
                      AVP-export prototype + schema-validatie
Week 5-6:             ComponentBridge implementeren per bureau
                      Eerste end-to-end test met echte klant-case
Week 7-8:             Validatie, training AM + jullie, rollout
```

**Hard deadline:** 1 juli 2026 (wetgeving). We hebben ~10 weken. Haalbaar.

*Speaker notes:* Realistisch maar strak. De D-bucket vragen zijn de grootste potentiële vertraging — daarom vandaag starten.

---

## Slide 20 — Wat vragen we van jullie

**Deze sessie:**
1. Bevestig/corrigeer onze bucket-indeling voor jullie 45 componenten
2. Beantwoord de 15 D-bucket vragen (slide 13) — we maken notities
3. Noem jullie pijnpunten die we nog niet kennen

**Volgende 2 weken:**
1. Één of twee werksessies van 90 min voor de bucket B/D-items die discussie vragen
2. Expert-review van de ComponentBridge mapping-tabel
3. Toegang tot jullie huidige afrekenspec of billing-export (indien nodig)

**Wat jullie krijgen:**
1. Expliciete, getraceerde mapping van elke component
2. 100% SETU-conforme AVP-export voor elke klant
3. Minder mapping-discussies per klantcasus in de toekomst

*Speaker notes:* Sluit af met duidelijke commitment-vraag. Niet vaag.

---

## Slide 21 — Vervolgstappen vandaag

1. **Besluit:** gaan we voor SETU-first (optie 1)? ✅ / ❌
2. **Toewijzing:** wie is per thema het aanspreekpunt?
   - Afrekencodes + drempels → [naam]
   - Maintec-specifieke mapping → [naam]
   - Tecforce-specifieke mapping → [naam]
3. **Planning:** twee werksessies inplannen (week 1-2)
4. **Deliverable-datum:** eerste iteratie SETU-first mock data beschikbaar [datum]

*Speaker notes:* Schrijf dit live in. Laat de sessie niet eindigen zonder namen.

---

## Slide 22 — Vragen?

Vul hieronder aan met vragen die tijdens de sessie komen en die we nog niet hebben beantwoord:

- …
- …
- …

*Speaker notes:* Deze slide dient als parkeerplaats. Niet elke vraag hoeft meteen een antwoord — markeer voor follow-up.

---

## Slide 23 — Bijlage: volledige audit

Voor wie dieper wil duiken:

- **Volledige mapping-tabel** (alle 45 componenten, met SETU-positie, typeCode, bucket, opmerkingen): zie `SETU-COMPONENT-MAPPING-AUDIT.md`
- **SETU 2.0 officiële schemas:** `setu_v2.0.0_official_schemas.json` (in parify2.0-SETU repo)
- **Pay Equity structuur-referentie:** `pay-equity-structure.md` (alle 17 SETU elementen uitgelegd)
- **Voorbeeld SETU-AVP:** `webformulier wijzerbelonen 31-03-2026 09_34.json` (van wijzerbelonen.nl)
- **Parify ComponentBridge spec:** `PARIFY-SUGB-SPECIFICATION.md` regel 330-383

*Speaker notes:* Deze slide wordt waarschijnlijk niet getoond tenzij gevraagd; is navigatie-hulp voor later.

---

## Appendix (niet als slide) — Speaker preparation checklist

**Vóór de sessie:**
- [ ] Print of heb open: de 45-rij-audittabel (uit audit-doc)
- [ ] Check of iemand toegang heeft tot Maintec én Tecforce componentstructuur (of uitgenodigd is)
- [ ] Warming-up met Mark: wat is zíjn agenda in deze sessie?
- [ ] Technische check: kan het billing-team live inloggen op `/app/componentenwijzer` om mee te kijken?

**Tijdens de sessie:**
- [ ] Op slide 13 en 20: live aantekeningen, niet naar de volgende slide voor commitment duidelijk is
- [ ] Op slide 18: wees voorbereid op emotie rond Maintec vs Tecforce autonomie
- [ ] Tijd-management: als slide 13 (D-bucket) overloopt, schuif 14-16 naar follow-up

**Na de sessie (binnen 48u):**
- [ ] Notulen + beslissingen delen met alle aanwezigen + Mark
- [ ] D-bucket antwoorden verwerken in de audit-tabel
- [ ] Vervolgsessies inplannen
- [ ] Update `parify_setu_compliance_goal.md` memory met afgestemde beslissingen
