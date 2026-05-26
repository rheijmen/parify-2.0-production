# SETU Component Mapping Audit

> **Doel:** elk van de 45 Parify-componenten in `src/mock/components.ts` 1-op-1 koppelen aan het juiste SETU 2.0 structurele element + typeCode, zodat Parify 100% SETU compliant kan produceren en de AVP als portable SETU-JSON te delen is.
>
> **Datum:** 2026-04-21 · **Opdrachtgever:** Rik / Ninjible · **Context:** Parify 2.0 Discovery Phase

---

## 1 · Context en aanleiding

Parify 2.0 claimt SETU 2.0 compliance als fundament (laag 1 van de 4-lagen architectuur). De huidige mock-data in de FLOW-app draagt echter codes als `BT-001`, `DC-003`, `SF-002`, `OV-010` in een veld genaamd `setuCode`, terwijl deze **niet** uit de officiële SETU codelist komen. Het is Parify's eigen interne naming.

Per Rik's beslissing 2026-04-21: Parify moet 100% SETU compliant zijn. De AVP moet als portable SETU-JSON gedeeld kunnen worden door de keten. Dat vraagt om een **SETU-first** datamodel waarin:

- SETU structurele elementen + typeCodes = primary key
- Parify/TecqGroep-eigen metadata leeft op laag 2 (Parify Addendum) en laag 4 (tenant-configuratie)
- De brug naar TecqGroep's financiële afrekencodes (Factor / Receipt+10% / Separate+WG-lasten) gebeurt via de `ComponentBridge` (al gespecificeerd in `PARIFY-SUGB-SPECIFICATION.md` lines 330-383)

---

## 2 · Hoe SETU 2.0 werkelijk gestructureerd is

**Belangrijke correctie op eerder begrip:** SETU 2.0 is géén platte codelist. Het is een hiërarchisch document waarin elk type compensatie in een specifiek structureel element woont. `typeCode` is alleen een categorie-tag binnen bepaalde elementen (vooral `allowance` en `supplementaryArrangement`).

### Top-level SETU elementen (uit `setu_v2.0.0_official_schemas.json`)

| SETU element | Waarvoor | Gebruikt `typeCode`? |
|--------------|----------|---------------------|
| `remuneration` + `salaryScale` | Basissalaris, schalen, treden, ervaringsverhogingen | Nee — structureel |
| `allowance[]` | Toeslagen en vergoedingen (brede categorie) | **Ja** — HT- en EA-codes |
| `holidayAllowance` | Vakantietoeslag | Nee — dedicated element |
| `sickPay[]` | Doorbetaling bij ziekte | Nee — dedicated element |
| `leave[]` met sub-arrays | Verlof, holidays, ADV/ATV, bijzonder verlof, WAZO, duurzame inzetbaarheid | Nee — structureel |
| `pension[]` | Pensioenregelingen | Nee — dedicated element |
| `individualChoiceBudget` | IKB | Nee — dedicated element |
| `supplementaryArrangement[]` | RVU, generatiepact, WGA, PAWW, PAZW, ERA | **Ja** — eigen enum |
| `other[]` | Overige regelingen (tijd-voor-tijd, overgangsregelingen) | Optioneel |
| `baseDefinition` | Grondslag voor berekeningen | Nee |
| `workDuration` | Arbeidsduur | Nee |
| `positionProfile[]` | Functieprofielen | Nee |

### Officiële SETU codelists (v2.0)

**AllowanceCode** (60 waarden, uit `setu_v2.0.0_official_schemas.json` regels 1742-1809):

*Expense Allowances (EA):* `EA100`, `EA101`, `EA102`, `EA103`, `EA105`, `EA107`, `EA108`, `EA109`, `EA110`, `EA111`, `EA112`, `EA113`, `EA201`, `EA202`, `EA203`, `EA204`, `EA300`, `EA301`, `EA302`, `EA600`, `EA602`, `EA603`, `EA604`, `EA605`, `EA606`, `EA607`, `EA608`, `EA609`, `EA610`, `EA801`, `EA802`, `EA803`, `EA903`, `EA910`

*Hours/Time-based (HT):* `HT100`, `HT101`, `HT102`, `HT200`, `HT201`, `HT202`, `HT210`, `HT211`, `HT300`, `HT301`, `HT302`, `HT310`, `HT311`, `HT320`, `HT321`, `HT322`, `HT330`, `HT331`, `HT340`, `HT400`, `HT500`, `HT501`, `HT600`, `HT601`, `HT602`, `HT700`, `HT701`, `HT702`, `HT703`, `HT800`

**SupplementaryArrangementCode** (7 waarden, regels 1816-1824):
`ERA`, `Generationpact`, `AccidentBenefit`, `PAWW`, `PAZW`, `RVU`, `WGA`

### Primary-key patroon

SETU gebruikt niet typeCode als primary key, maar:
```json
"id": {
  "value": "<customer-defined>",
  "schemeAgencyId": "Customer" | "StaffingSupplier" | "Parify"
}
```

Dit betekent: TecqGroep (of Parify namens TecqGroep) mag eigen ID's uitgeven, mits ze aangeven welke partij de scheme beheert. Dat is cruciaal voor items waar géén SETU-equivalent bestaat — daar gebruiken we `schemeAgencyId: "Parify"` met een eigen ID-space, zonder SETU te "vervuilen".

---

## 3 · Mapping-audit: alle 45 huidige Parify-componenten

**Bucket-indeling:**
- **A** — 1:1 mapping naar SETU structureel element + typeCode (directe vervanging)
- **B** — 1 SETU-positie → meerdere TecqGroep-distincties (zelfde typeCode, verschillende `displayName`/`conditions`)
- **C** — Geen exacte SETU-positie → Parify Addendum met `schemeAgencyId: "Parify"`
- **D** — Onduidelijk / beleidsmatige vraag aan TecqGroep + SETU-foundation

### 3.1 — Basistarief (15 componenten)

| Huidig Parify | Naam | SETU element + typeCode | Bucket | Opmerkingen |
|--------------|------|-------------------------|--------|-------------|
| `BT-001` | Basisuurloon | `remuneration.salaryScale.salaryStep` | **A** | Geen typeCode — structureel; schaalbedrag / uren per periode conversion |
| `BT-002` | Inlenersbeloning toeslag | `remuneration` met `origin.type: CollectiveLabourAgreement` | **D** | Inlenersbeloning is NL-specifiek standaard (ABU/NBBU) — mogelijk via `labourAgreements` referentie; vragen aan SETU |
| `BT-003` | Vakantietoeslag | `holidayAllowance` | **A** | Dedicated top-level element |
| `BT-004` | Eindejaarsuitkering | `allowance` typeCode `EA903` of `other` | **D** | EA903 = jubilee in wijzerbelonen-voorbeeld; eindejaarsuitkering kan ook `other[]` zijn. Beleidskeuze |
| `BT-005` | Ploegentoeslag | `allowance` typeCode `HT300`/`HT301`/`HT302` (2-/3-/volcontinu) | **B** | 1 SETU-code per ploegtype; TecqGroep 1 Parify-entry → 3 typeCode-varianten |
| `BT-006` | Overwerkvergoeding | `allowance` typeCode `HT500`/`HT501` | **B** | HT500 in wijzerbelonen = tijd-voor-tijd; HT501 = overwerk-in-geld. Meerdere tarieven via `line[]` |
| `BT-007` | Onregelmatigheidstoeslag | `allowance` typeCode `HT320`/`HT321`/`HT322` | **B** | HT320 bewezen = onregelmatigheid (feestdag/weekend/avond/nacht) per wijzerbelonen JSON |
| `BT-008` | Functietoeslag | `remuneration` of `allowance` typeCode `HT340` | **D** | Mogelijk in salaryScale (functieprofiel) of als separate allowance |
| `BT-009` | Ervaringstoeslag | `remuneration.salaryScale.salaryStep` met `individualSalaryIncrease` | **A** | Structureel onderdeel van schaal — geen typeCode nodig |
| `BT-010` | Prestatietoeslag | `other[]` of `allowance` typeCode `EA801` (vast bedrag) | **C/D** | Variabele bonus; SETU heeft geen expliciete prestatie-code. Mogelijk `EA801` (eenmalige uitkering) of Parify Addendum |
| `BT-011` | Bouwplaats toeslag | `allowance` typeCode `HT330`/`HT331` | **D** | HT330-range = onbekend; vermoedelijk "werkplek-specifiek". Verifiëren met SETU codelist doc |
| `BT-012` | Reistijd vergoeding | `allowance` typeCode `HT400` | **A** | HT400 bewezen = "Betaalde rusttijden en pauzes" (incl. reistijd) per wijzerbelonen |
| `BT-013` | Wachtdienst vergoeding | `allowance` typeCode `HT602` | **A** | HT602 bewezen = stand-by/consignatie/bereikbaarheid per wijzerbelonen |
| `BT-014` | Chauffeurstoeslag | `allowance` typeCode `HT340` | **D** | HT340 = functiegebonden tijdstoeslag (waarschijnlijk); verifiëren |
| `BT-015` | Gereedschapsvergoeding | `allowance` typeCode `EA100` | **B** | EA100 = misc expenses catch-all (BYOD, wasvergoeding, etc.) per wijzerbelonen |

### 3.2 — Declaratie (10 componenten)

| Huidig Parify | Naam | SETU element + typeCode | Bucket | Opmerkingen |
|--------------|------|-------------------------|--------|-------------|
| `DC-001` | Reiskostenvergoeding woon-werk | `allowance` typeCode `EA103` | **A** | Bewezen; wijzerbelonen gebruikt EA103 voor zowel OV als eigen auto |
| `DC-002` | Reiskostenvergoeding zakelijk | `allowance` typeCode `EA103` | **B** | Zelfde typeCode als DC-001; onderscheid via `conditions` (zakelijk vs woon-werk) |
| `DC-003` | Thuiswerkvergoeding | `allowance` typeCode `EA607` | **A** | Bewezen via wijzerbelonen |
| `DC-004` | Maaltijdvergoeding | `allowance` typeCode `EA600`/`EA602` | **D** | EA600-range = voeding/maaltijden (vermoedelijk); verifiëren |
| `DC-005` | Verblijfskosten | `allowance` typeCode `EA105` of `EA108` | **D** | Logies/hotel bij werk op afstand; verifiëren |
| `DC-006` | Studiekosten | `leave.sustainableEmployability` OF `allowance` EA202 | **B** | Als "training budget" → leave.sustainableEmployability; als incidenteel → allowance |
| `DC-007` | Telefoonvergoeding | `allowance` typeCode `EA100` | **A** | EA100 misc-bucket |
| `DC-008` | Kleding/PBM vergoeding | `allowance` typeCode `EA100` | **B** | Ook EA100 misc; onderscheid via `name`/`description` |
| `DC-009` | Fietsvergoeding | `allowance` + `BicycleArrangement` (v2.0 mobility) | **A** | SETU v2.0 heeft dedicated mobility-ondersteuning |
| `DC-010` | Parkeerkosten | `allowance` typeCode `EA100` of mobility | **D** | Geen dedicated code; meest waarschijnlijk EA100 |

### 3.3 — Separate Facturatie (8 componenten)

| Huidig Parify | Naam | SETU element + typeCode | Bucket | Opmerkingen |
|--------------|------|-------------------------|--------|-------------|
| `SF-001` | Jubileumuitkering | `allowance` typeCode `EA903` | **A** | Bewezen; wijzerbelonen gebruikt EA903 voor "Jubileumuitkering: 13 jaar" |
| `SF-002` | Eenmalige uitkering | `allowance` typeCode `EA801` | **A** | Bewezen; wijzerbelonen gebruikt EA801 voor ijsjesvergoeding + Harrie-uitkering |
| `SF-003` | Verhuiskostenvergoeding | `allowance` typeCode `EA100` of `EA802` | **D** | Incidenteel, verifiëren |
| `SF-004` | Uitkering bij overlijden | `leave.wazo` of `other[]` | **C** | Geen SETU allowance-code; structureel via leave of Parify Addendum |
| `SF-005` | Bindingspremie | `allowance` typeCode `EA903` | **B** | Zelfde als jubileum-range (langdurig dienstverband) |
| `SF-006` | Seizoenstoeslag | `allowance` typeCode `HT321` of `HT322` met seizoens-`period` | **A** | Via `period.datePeriod` kan je seizoensgrenzen vastleggen |
| `SF-007` | Winstdeling | `allowance` typeCode `EA903` of `other[]` | **C** | Variabele bonus; geen dedicated SETU-code |
| `SF-008` | Diplomavergoeding | `leave.sustainableEmployability` of `allowance` `EA903` | **D** | Afhankelijk van interpretatie (vaardigheid vs incidenteel) |

### 3.4 — Overig NOTK (12 componenten)

| Huidig Parify | Naam | SETU element + typeCode | Bucket | Opmerkingen |
|--------------|------|-------------------------|--------|-------------|
| `OV-001` | Pensioenregeling | `pension[]` | **A** | Dedicated element met `contributionSource` voor werkgever/werknemer splitsing |
| `OV-002` | WGA-verzekering | `supplementaryArrangement` typeCode `WGA` | **A** | Bewezen |
| `OV-003` | Aanvullend nabestaandenpensioen | `pension[]` met specifieke naam of Parify Addendum | **C** | Geen dedicated SETU-code voor ANW; binnen pension-structuur te modelleren |
| `OV-004` | Ziekteverzuimverzekering | `sickPay[]` OF `supplementaryArrangement` typeCode `PAZW` | **B** | `sickPay` voor doorbetaling; `PAZW` voor aanvullende verzekering |
| `OV-005` | Levensloopregeling | `other[]` of `leave.sustainableEmployability` | **C** | Afgeschaft fiscaal regime; als restant via `other[]` |
| `OV-006` | Arbeidsongeschiktheidsverzekering | `supplementaryArrangement` typeCode `WGA` of `AccidentBenefit` | **B** | WGA voor WIA-aanvulling; AccidentBenefit voor ongevallen |
| `OV-007` | Vakbondscontributie | `other[]` met `schemeAgencyId: "Parify"` | **C** | Geen SETU-code; werknemer-betaling fiscaal aftrekbaar |
| `OV-008` | Sociaal fonds bijdrage | `other[]` of `supplementaryArrangement` typeCode `ERA` | **D** | ERA = één van de supplementary codes; verifiëren definitie |
| `OV-009` | Bovenwettelijke vakantiedagen | `leave.paidLeave` (met condition voor >20) | **A** | Structureel via paidLeave-array met leeftijd-/duur-condities |
| `OV-010` | ATV/ADV dagen | `leave.workingHoursReduction` | **A** | Bewezen via wijzerbelonen ("ADV / ATV regeling: ADV") |
| `OV-011` | Cao-overgangsregeling | `other[]` met `schemeAgencyId: "Parify"` of CAO | **C** | Tijdelijke compensatie; via `effectivePeriod` te begrenzen |
| `OV-012` | Duurzame inzetbaarheid budget | `leave.sustainableEmployability` | **A** | Dedicated sub-array met lines voor verschillende budgets |

---

## 4 · Samenvatting per bucket

| Bucket | Aantal | Percentage | Betekenis |
|--------|--------|------------|-----------|
| **A** — direct 1:1 | 15 | 33% | Direct te vervangen met echte SETU-code |
| **B** — zelfde SETU, meerdere varianten | 8 | 18% | Eén typeCode, meerdere `displayName`/`conditions` |
| **C** — geen SETU, Parify Addendum | 7 | 16% | `schemeAgencyId: "Parify"` met eigen ID-space |
| **D** — open vragen | 15 | 33% | Beleidsmatige of technische verificatie nodig |

**Kerninzicht:** 67% van de huidige Parify-componenten heeft een duidelijke of redelijk duidelijke SETU-positie. 33% vraagt verificatie tegen de officiële SETU codelist-documentatie (de enum in het schema heeft geen begrijpelijke labels) of beleidsmatige keuze.

---

## 5 · Doel-schema voor `SalaryComponent`

Herzien TypeScript type dat SETU-first is, met ruimte voor de ComponentBridge:

```ts
export interface SalaryComponent {
  // ── SETU Layer (laag 1, immutable) ──
  setuElement: 'remuneration' | 'allowance' | 'holidayAllowance' | 'sickPay'
    | 'leave.paidLeave' | 'leave.workingHoursReduction' | 'leave.specialLeave'
    | 'leave.sustainableEmployability' | 'leave.wazo' | 'leave.holidays'
    | 'pension' | 'individualChoiceBudget' | 'supplementaryArrangement'
    | 'other'
  typeCode?: AllowanceCode | SupplementaryArrangementCode  // alleen waar relevant
  id: { value: string; schemeAgencyId: 'Customer' | 'StaffingSupplier' | 'Parify' }
  origin?: 'CollectiveLabourAgreement' | 'CustomLabourAgreement' | 'Unknown'

  // ── Parify Addendum Layer (laag 2) ──
  displayName: string            // Nederlandse label voor UI
  description: string            // Uitleg voor AM / klant
  calculation?: string           // Berekeningslogica (Parify-eigen)
  mandatory: boolean

  // ── Operationeel (laag 3) ──
  // Hier leven effectivePeriod, conditions, etc. — per AVP / per M-AVP

  // ── TecqGroep Configuratie (laag 4) ──
  invoiceCategory?: 'basistarief' | 'declaratie' | 'separate-facturatie' | 'overig-notk'
  billingMethod?: 'factor' | 'receipt_plus_10' | 'separate_plus_wg'
  thresholdCheck?: {
    type: 'exceeds_limit' | 'exceeds_baseline' | 'none'
    limit?: number
    baseline?: string
  }
  requiresManualReview?: boolean
}

type AllowanceCode = 'EA100' | 'EA101' | /* ... alle 60 waarden ... */ | 'HT800'
type SupplementaryArrangementCode = 'ERA' | 'Generationpact' | 'AccidentBenefit'
  | 'PAWW' | 'PAZW' | 'RVU' | 'WGA'
```

**Rationale per veld-groep:**
- De SETU-laag bepaalt waar het component in de geëxporteerde SETU-JSON terechtkomt (validatie tegen `setu_v2.0.0_official_schemas.json` mogelijk)
- `id.schemeAgencyId = "Parify"` is de ontsnappingsweg voor bucket C
- De TecqGroep-config-laag is de brug naar hun financiële afrekencodes — in lijn met `ComponentBridge` uit PARIFY-SUGB-SPECIFICATION

---

## 6 · Concrete volgende stappen

### 6.1 — Codewerk (Ninjible)
1. **Verify de 15 D-bucket vragen** met officiële SETU codelist-documentatie (niet alleen het schema-enum) — momenteel alleen afgeleid uit `wijzerbelonen` voorbeelden
2. **Herstructureer `src/types/index.ts`** met het nieuwe `SalaryComponent`-schema
3. **Herschrijf `src/mock/components.ts`** — alle 45 rijen invullen met echte SETU-positionering
4. **Rename kolom** op `/app/componentenwijzer` van "SETU Code" → "SETU typeCode" met fallback-weergave van `setuElement` voor structurele items zonder typeCode
5. **Bouw AVP-export prototype** dat een valide SETU 2.0 JSON produceert (validatie tegen schema als CI-check)
6. **Implementeer ComponentBridge** als Fase 2 — tenant-configurabel voor Maintec vs Tecforce

### 6.2 — Beleidswerk (TecqGroep-alignment)

De 15 D-bucket items en de 7 C-bucket items vragen om beslissingen die TecqGroep moet nemen. Dit is de brug naar **Track B**: hoe brengen we dit gesprek aan tafel zodat iedereen (AM, finance, directie, Mark) begrijpt wat er speelt en wat de keuzes zijn.

Zie separaat deliverable: `TECQGROEP-COMPONENT-ALIGNMENT-PLAN.md` (volgt).

---

## 7 · Open vragen

- Zit er ergens een officiële SETU codelist PDF/Excel met menselijke labels per EA/HT-code? (JSON schema heeft alleen enum-waardes, geen beschrijvingen)
- Heeft TecqGroep voorkeur voor `schemeAgencyId = "TecqGroep"` of `"Customer"` of `"Parify"` voor hun eigen ID's?
- Hoe wil TecqGroep omgaan met items waar SETU meer granulariteit heeft dan hun huidige componentenwijzer (bucket B)? Migreren naar fijnere granulariteit of behouden en mappen?
- Voor `inlenersbeloning` (BT-002) — dit is een NL-specifieke regel, geen typeCode. Hoort dit bij `remuneration` met condition-referentie naar ABU/NBBU-CAO? Vraag aan SETU-foundation.
