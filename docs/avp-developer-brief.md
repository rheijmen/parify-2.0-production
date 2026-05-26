# AVP — Developer Brief

A handover document for the engineering team that will turn the
Parify v2.0 AVP demo into a production system. It covers:

1. **What we built** — an end-to-end walkthrough of the 16-step Smart
   Form, the AVP report, the signer flow, and the dashboard.
2. **How it works under the hood** — the data model and the key
   architectural choices that should survive the rewrite.
3. **What the AI extraction layer must do** — per page, per field
   group, and per "remuneration component" (toeslagen, vergoedingen,
   bijzondere uitkeringen, verlof, duurzaamheid, overige regelingen),
   plus a reusable prompt template.

The current codebase under `src/` is a click-through prototype with
mocked data. Production will replace the seed-data layer with a real
extraction pipeline against the customer's source documents (CAO,
personeelshandboek, mobiliteits-/vergoedings-beleid, pensioen-
reglement, KvK-extract). The UI and the data shape should largely
remain as-is.

---

## 1. Glossary

| Term | Meaning |
|---|---|
| **AVP** | Arbeidsvoorwaardenprofiel — the signed, machine-readable employment-conditions profile we generate. |
| **SUGB** | The customer's intake form / source upload bundle (v1.1 in our demo). |
| **SETU** | Industry exchange standard. The exported AVP conforms to SETU v2.1.0. |
| **CAO** | Collective Labor Agreement. Legally binding sector-level baseline. In our demo: `CAO Metaal & Techniek 2026-2027`. |
| **Personeelshandboek** | Company-specific HR handbook. Often overrules the CAO upward (e.g. 100% sick pay year 1 instead of CAO minimum 70%). |
| **PMT** | Pensioenfonds Metaal & Techniek — the sector pension fund. |
| **Smart Form** | The 16-step wizard Susanna fills in to produce an AVP. |
| **Type-A** | A field or card for which the AI **found** a value in the source documents. Pre-filled. |
| **Type-B** | A field or card for which the AI **could not find** a value. Pre-conclusion: "not applicable", with an option to override. |

The two personas that drive the UX:

- **Susanna Linker** — HR manager at the customer (ABC Metaal B.V.).
  Fills in the Smart Form and signs nothing herself.
- **Tonnie van Dijk** — eigenaar / algemeen directeur. Receives a
  magic-link email and signs the AVP digitally.

---

## 2. Architecture overview

### 2.1 Data flow

```
Source documents          AI extraction layer        Smart Form store
──────────────────        ───────────────────        ────────────────
KvK extract       ──┐                              ┌── store.fields[]
CAO M&T 2026      ──┤    Per-field prompts         ├── store.functionMapping
Personeelshandbk  ──┼──▶ + per-card prompts   ───▶ ├── store.salaryTables
Mobiel-beleid     ──┤    + structured JSON         ├── store.grondslagen
PMT-reglement     ──┘    output validation         ├── store.allowances
                                                    ├── store.compensations
                                                    ├── store.bonuses
                                                    ├── store.leaves
                                                    ├── store.sustainability
                                                    └── store.additionalSchemes

                                                          │
                                                          ▼
                                                    AVP report (v0.x → v1.0)
                                                          │
                                                          ▼
                                                    Signer flow → SETU JSON
```

**Key principle:** the AI never *answers* the question. It either
**finds** an answer in the documents (with a citation), or it
**doesn't find** anything (in which case the system pre-concludes
"not applicable" and lets Susanna override). Susanna is always in
the loop and signs off on every page.

### 2.2 Field state machine

Every `SmartFormField` lives in one of three states:

- `prefilled` — AI extracted a value with a citation (`origin`).
- `gap` — AI determined the question applies but couldn't find a
  value. Forces the user to act.
- `unset` — Question not yet answered (no AI attempt or genuinely
  blank, e.g. user-only fields like "compensatie wachtdag").

After user interaction, the *page-level* status moves through:

`unseen` → `inProgress` → `confirmed`.

### 2.3 Card state machine (toeslagen, vergoedingen, etc.)

Cards have richer semantics than fields. Each card has:

- An **initial variant** set by the AI: `found` or `not-found`.
- A **resolution status** set by the user: `confirmed` /
  `edited` / `not-applicable`.

The UI renders found cards in section A and not-found cards in
section B. A page is only confirmable when *every* card is
resolved. This is a core invariant — see `store.allAllowancesResolved`,
`allCompensationsResolved`, etc.

### 2.4 Origin chips (citations)

Every prefilled value carries an `origin: { source, ref }`. The UI
renders this as a chip that opens a slide-over showing the document
snippet. **The AI extraction layer must always emit a citation when
it claims a value was found.** No citation → treat as not-found.

Source IDs we use in the demo:

| `source` ID | Document |
|---|---|
| `kvk-extract` | KvK uittreksel |
| `cao-mt-2026` | CAO Metaal & Techniek 2026-2027 |
| `handboek-abc-2025` | Personeelshandboek ABC Metaal 2025 |
| `mobiel-abc-2025` | Mobiel-/BYOD-beleid |
| `pmt-reglement-2026` | PMT pensioenreglement 2026 |
| `sugb-v11-upload` | The SUGB v1.1 intake form itself |

---

## 3. The 16 Smart Form pages

Each page below has the same structure:

- **Purpose** — what the user accomplishes.
- **Source documents** — where the answers live.
- **Fields & cards** — what we collect, with field IDs.
- **AI extraction notes** — how to find the answer, common pitfalls,
  what to emit when nothing is found.

Field IDs follow the `pN.<camelCase>` convention. Card seeds live in
`src/mock/<domain>.ts`.

### Page 1 — Algemeen

**Purpose:** establish *which* AVP we are creating, *for whom*, and
*who will sign it*.

**Source documents:** KvK extract (company identity), SUGB intake
upload (contact + signer), the customer's email response (validity
period of the AVP).

**Fields:**

| ID | Question | Source |
|---|---|---|
| `p1.avrName` | Name of this AVP profile | Customer / SUGB intake |
| `p1.avrValidFrom` | Valid from (date) | Customer / CAO start |
| `p1.avrValidUntil` | Valid until (date) | Customer / CAO end |
| `p1.companyName` | Company name | KvK extract |
| `p1.companyKvk` | KvK number | KvK extract |
| `p1.companyIdType` | Identifier type (KvK, BTW, …) | Constant: `KvK` |
| `p1.companySector` | Sector | KvK SBI codes → sector mapping |
| `p1.contactName/Email/JobTitle/Phone` | The customer admin (read-only, from SUGB) | SUGB intake |
| `p1.signerName/Email/JobTitle` | The intended signer | SUGB intake (often = owner) |

**AI notes:** Company identity is the safest extraction target — KvK
data is structured. Default the AVP validity period to the CAO term
unless the customer stated otherwise. Never auto-detect a signer
from CAO/handbook; always pull from SUGB or ask explicitly.

---

### Page 2 — Functies & dienstverbanden

**Purpose:** baseline working hours, contract types, and the company's
function inventory (which feeds page 4).

**Source documents:** Personeelshandboek (working week, part-time
policy), CAO (default weekly hours), the customer's organogram or HR
data export (function list).

**Fields:**

| ID | Question | Default source |
|---|---|---|
| `p2.weeklyHours` | Standard weekly hours (e.g. 38) | CAO art. 4 |
| `p2.partTime` | Is part-time allowed? | Handboek §2.2 |
| `p2.workWeekVariant` | 5-day / 4-day / other | Handboek §2.1 |
| `p2.contractTypes[]` | Multi-select: Vast, Tijdelijk, Oproep, etc. | Handboek §2.1 |

**Cards:** the function inventory lives in `store.functionMapping`,
not in fields. Each entry is `{ abcFunction, caoGroup, startTrede, confirmed }`.
Page 2 is where functions are added/removed; page 4 is where they're
mapped to CAO function groups.

**AI notes:** the function list almost never lives cleanly in one
document — it's typically derived from a salary export or org chart
the customer provides. If only a CAO is available, emit an empty
function list and force the user to add functions manually. Do not
guess function titles from the CAO function-group descriptions
(they're too generic).

---

### Page 3 — Salaristabellen

**Purpose:** confirm payroll frequency (monthly / 4-weekly / hourly)
and ratify the salary tables that apply.

**Source documents:** CAO appendix (salary tables), personeels-
handboek (frequency policy), customer's own salary export if they
have a deviating company table.

**Fields:**

| ID | Question | Source |
|---|---|---|
| `p3.beloningsfrequenties[]` | Multi-select | Handboek §3.1 |
| `p3.periodiekeVerhoging` | When does the periodic raise occur | CAO art. 31 |
| `p3.caoLoonsverhoging` | The current CAO-level raise | CAO art. 32 |
| `p3.beoordelingsverhoging` | Performance-based raise policy | Handboek §3.4 |

**Cards:** salary tables themselves are stored in `store.salaryTables`
(not a card seed file — they're constructed at runtime). Each table
has a type (CAO / company), a frequency, and a list of `(trede, amount)` rows.

**AI notes:** salary tables are usually attached as PDF pages with
table structures. Use a structured-PDF parser (not OCR-on-pixels) to
preserve trede→amount alignment. If a CAO is present, always emit the
CAO tables; emit company tables only when the handboek explicitly
deviates.

---

### Page 4 — Functie-toewijzing

**Purpose:** map every ABC function from page 2 to a CAO function
group + starting trede, with a confidence percentage.

**Source documents:** CAO functiehandboek (function group descriptions),
the customer's job descriptions if available.

**Data:** lives entirely in `store.functionMapping`. Each row is:

```ts
{
  abcFunction: string,        // from page 2
  caoGroup: string | null,    // e.g. "G — schaal 8"
  startTrede: string | null,  // e.g. "Functiejaren 0"
  confidence: number,         // 0..100, AI-derived
  confirmed: boolean,
}
```

**AI notes:** this is the single most expensive extraction step. The
recommended approach is a two-stage embedding match:

1. Encode each customer function description and each CAO function
   group description.
2. Take the top-3 cosine matches per function.
3. Use an LLM second-pass to pick among the top-3 with reasoning.
4. Emit `confidence = LLM-self-reported confidence × cosine score`.

Functions outside the CAO scope (e.g. "HR Manager", "Eigenaar")
should be mapped to `caoGroup: "Buiten CAO"` with
`startTrede: null`. The UI already handles this case.

---

### Page 5 — Toeslagen (cards)

**Purpose:** ratify the 10 known toeslag categories. See
`src/mock/allowances.ts` for the seed list.

**Source documents:** CAO (most toeslagen), personeelshandboek (some
ABC-specific overrides).

**Cards (10 total):**

| ID | Title | Default source |
|---|---|---|
| `overwerk` | Overwerk | CAO art. 42 |
| `ploegendienst` | Ploegendienst | CAO art. 45 |
| `onregelmatigheid` | Onregelmatigheid + feestdag | CAO art. 43 |
| `verschoven-diensten` | Verschoven diensten | CAO art. 43 |
| `consignatiedienst` | Stand-by / bereikbaarheid | CAO art. 21a |
| `bhv` | BHV-vergoeding | CAO art. 35 |
| `fysieke-belasting` | Fysieke-belasting-toeslag | (usually not-found) |
| `performance` | Performancetoeslag | (usually not-found) |
| `waarneming` | Waarnemingstoeslag | (usually not-found) |
| `anders` | Free-form | n/a |

**Page-level fields:**

- `p5.cumulationRule` — how toeslagen stack
- `p5.paidBreaks` — are breaks paid?

**AI notes:** for each card, search both the CAO and the handboek.
If the handboek deviates from the CAO, prefer the handboek and flag
a *conflict* in the metadata so the UI can show a warning. For
type-B cards, emit `null` `origin` and an empty `summary`.

The `typeCode` field (e.g. `HT500`) is a SETU/SUGB code for export.
Hard-code these in the seed data — the AI doesn't generate them.

---

### Page 6 — Grondslagen

**Purpose:** for each of three grondslag types (pensioen, vakantiegeld,
ziektegeld), determine which salary components count toward the
calculation base.

**Source documents:** PMT pensioenreglement (pensioen), CAO art. 59
(vakantiebijslag), CAO art. 67 + handboek (ziektegeld).

**Data:** lives in `store.grondslagen[id]` where `id ∈ { pension,
vakantiegeld, ziektegeld }`. Each entry has:

- `includedComponentIds: string[]` — which components count
- `peildatum` — reference date
- `peildatumOverridden: boolean`
- `status: 'pending' | 'confirmed' | 'edited' | 'na'`

**AI notes:** the available components are computed dynamically —
they're the union of fixed base components (bruto basisloon, etc.)
and toeslagen confirmed on page 5. For each grondslag, default the
included list per the source rules:

- **Pensioen** — usually basisloon + structurele toeslagen, no
  incidentele. Per PMT art. 8.
- **Vakantiegeld** — basisloon only, per CAO art. 59 unless the
  handboek extends it.
- **Ziektegeld** — basisloon + ploegen, per CAO art. 67.

The "bruto basisloon" component is always included and is rendered
as un-uncheckable in the UI.

---

### Page 7 — Vakantiebijslag

**Purpose:** percentage, payment moment, monthly-payment policy.

**Source documents:** CAO art. 59, personeelshandboek §2.4.1.

**Fields:**

| ID | Question | Source |
|---|---|---|
| `p7.vakantiePercentage` | Percentage (e.g. 8) | CAO art. 59 |
| `p7.uitbetalingsmoment` | Month of payout | Handboek |
| `p7.maandelijksMogelijk` | Monthly-payout allowed? | CAO art. 59 |

**AI notes:** known **conflict pattern**: the CAO mandates 8%, the
handboek may say 8.33%. The CAO is legally binding, so always pick
the CAO value but emit a `conflict: { handbookValue, conflictRef }`
flag so the UI can show a warning. The current demo has this exact
scenario hard-coded.

---

### Page 8 — Vergoedingen (cards)

**Purpose:** ratify net / tax-friendly cost compensations. See
`src/mock/compensations.ts` for the 13-card seed.

**Source documents:** personeelshandboek (most), CAO (work-to-work
travel), mobility/BYOD policy if separate.

**Cards (13 total):** reiskosten eigen vervoer, werk-werk zakelijk,
reistijdvergoeding, aanvullende zorgverzekering, thuiswerkvergoeding,
BYOD telefoon (type-A); plus reiskosten OV, werk-werk OV,
mobiliteitsregeling, lease/poolauto, vaste mobiliteits-vergoeding,
stand-by-vergoeding, overige onkosten (typically type-B).

**Detail fields per card:**

- `amount: number`, `unit: 'per-km'|'per-dag'|'per-maand'|'per-jaar'|'percentage'|'eenmalig'`
- `conditions: string` — free-text caveats
- `proRataParttime: boolean`, `proRataDienstverband: boolean`
- `appliesTo: 'all' | 'specific'`, `appliesToFunctions: string[]`
- `variations[]` — for cases like different per-km rates per vehicle

**AI notes:** vergoedingen detail-fields are particularly hard to
extract because handbooks often mix prose and tables. Prefer a
two-pass approach: extract the prose summary first, then ask the LLM
to structure it into the fields above. **Always pre-fill `defaults`
even when a partial extraction succeeds** — don't make the user
re-type known values.

---

### Page 9 — Bijzondere uitkeringen (cards)

**Purpose:** one-off or conditional payouts. See
`src/mock/bonuses.ts`.

**Cards (4):** jubileumuitkering (typically type-A from handboek),
13e maand / EJU, variabele bonus, eenmalige CAO-uitkering 2026/27
(typically type-B).

**AI notes:** jubileum schemes have *tiered* logic ("12.5 jaar: 50%,
25/40/50 jaar: 100%"). Capture this in the summary verbatim; only
structure into discrete tiers if the handboek uses an obvious table
format. Eenmalige CAO-uitkeringen change every CAO cycle — always
extract from the most recent CAO version.

---

### Page 10 — Loondoorbetaling bij ziekte

**Purpose:** sick pay percentages, wachtdagen, wachtdag compensation.

**Fields:**

| ID | Question | Source |
|---|---|---|
| `p10.ziektejaar1Pct` | Year 1 pay % | Handboek (often 100%) > CAO (70% min) |
| `p10.ziektejaar2Pct` | Year 2 pay % | CAO art. 67 (70%) |
| `p10.wachtdagen` | Number / policy | CAO art. 67 |
| `p10.compensatieWachtdag` | Wachtdag compensation | **Often not in any document** — user must choose |

**AI notes:** the wachtdag compensation is a known blind spot. The
CAO doesn't prescribe it, the handboek often omits it, and Susanna
must decide. Emit `unset` and let the UI surface a tooltip explaining
this is a deliberate user choice.

---

### Page 11 — Verlof

**Purpose:** vacation days, ADV/ATV, collectieve sluiting, plus
bijzonder-verlof and aanvullend-WAZO cards.

**Fields:**

| ID | Question | Source |
|---|---|---|
| `p11.vakantiedagen` | Number of vacation days | Handboek §2.2.1 |
| `p11.leeftijdsExtra` | Age-based extra days | CAO art. 51 |
| `p11.vervaltermijn` | Expiration term | CAO art. 58 |
| `p11.adv` | ADV/ATV days | CAO art. 18a |
| `p11.advUitbetaling` | "In tijd" or "in geld" | Handboek §2.2.2 |
| `p11.collectieveSluiting` | Collective shutdown? | Handboek §2.2.1 |

**Cards (11):** 7 type-A (huwelijk, jubilea, palliatief, overlijden,
rouw, calamiteiten, kortdurend zorg) + 4 type-B WAZO additions
(geboorte, ouderschap, zwangerschap, adoptie). See
`src/mock/leaves.ts`.

**AI notes:** rouwverlof commonly uses an `'overleg'` unit (no fixed
duration). Detail fields are: `daysAmount`, `paymentPct`,
`requiresOverleg`. WAZO additions almost always come back as
not-found because they're handled by the wettelijk minimum unless
the employer explicitly tops them up.

---

### Page 12 — Individueel keuzebudget (IKB)

**Purpose:** does the employer offer an IKB? If yes, what's the
budget, the unit, and the components.

**Fields:**

| ID | Question |
|---|---|
| `p12.heeftIkb` | "Ja" / "Nee, niet van toepassing" |
| `p12.bedrag` | Conditional: amount if "Ja" |
| `p12.unit` | Conditional: euro / percentage / etc. |
| `p12.componenten` | Conditional: list of components in the budget |
| `p12.frequentie` | Conditional: maandelijks / jaarlijks |

**AI notes:** IKB is a SUGB v2.1.0 addition not present in older
documents. Default `heeftIkb` to "Nee, niet van toepassing". The
conditional fields are only added to the page's `openItemIds`
runtime when the user flips the switch — see
`CONDITIONAL_FIELD_IDS` in `src/mock/page-definitions.ts`.

---

### Page 13 — Pensioen

**Purpose:** premies, franchise, max pensionable salary, leeftijds-
afhankelijkheid.

**Source documents:** PMT-reglement (the *primary* source), customer
confirmation, occasionally the personeelshandboek.

**Fields:**

| ID | Question | Source |
|---|---|---|
| `p13.werkgeverspremie` | Employer % | PMT art. 11 |
| `p13.werknemerspremie` | Employee % | PMT art. 11 |
| `p13.franchise` | Franchise (€) | PMT art. 8 |
| `p13.maxLoon` | Max pensionable salary (€) | PMT art. 7 |
| `p13.leeftijdsAfhankelijk` | Flat or age-based premium | Customer confirmation |
| `p13.gemPensioendruk` | Conditional avg. pressure if age-based | Calculated by customer |

**AI notes:** PMT is the "obligated" pension fund for Metaal &
Techniek. If the handboek mentions BPF Bouw, that's a **conflict**
(wrong sector) — flag it. Treat the PMT-reglement as authoritative
for premies and bedragen; the customer can only override after
accepting that the deviation must be reported to PMT.

---

### Page 14 — Duurzaam werken en leven (cards)

**Purpose:** sustainability budgets and policies. See
`src/mock/sustainability.ts`.

Three categories with 10 cards total:

- **Inzetbaarheid** (4) — studiekosten, verplichte scholing,
  ontwikkelbudget, coaching
- **Vitaliteit** (4) — fysiek, mentaal, financieel, vitaliteitsbudget
- **Samenleving** (2) — klimaatbudget, vrijwilligersdagen

Most are type-B in the typical case. Source: handboek §4.4 plus
CAO art. 72a for verplichte scholing.

---

### Page 15 — Overige regelingen (cards)

**Purpose:** social-security top-ups (WGA-Hiaat, WIA-Excedent,
Anw-Hiaat, RVU, generatiepact 80-90-100, etc.) and free-form
"+ Regeling toevoegen". See `src/mock/additional-schemes.ts`.

**Custom data shape:** unlike other domains, additional schemes have
**two premium fields** (employer + employee) rather than one
`amount`. They also support a `coverage` value+unit pair (e.g. "70%
of laatstverdiend loon" or "max € 50,000 per year").

**AI notes:** verzekeringen (WGA-Hiaat, WIA-Excedent, Anw-Hiaat) are
usually mentioned in handboek §2.4.11 with limited detail. Extract
the title and the bron-reference; leave premie/coverage `unset` and
ask the user.

---

### Page 16 — Controle & verzenden

**Purpose:** final review. Renders a step-by-step summary of pages
1–15 with field counts and card statuses. Single primary action:
"Bekijk en verzend AVP" → routes to `/portal/smart-form/report`.

No new fields. This page is purely a confirmation gate that calls
`store.confirmPage(16)` and navigates to the report.

---

## 4. The AVP report and signing flow

After page 16, three pages cooperate to handle the signature:

### 4.1 `/portal/smart-form/report` — `AvpReportPage.vue`

A state-driven document with three states:

- **`concept-pending-send`** — Susanna's "ready to send" view. Shows
  a sticky floating panel with "Verstuur tekenverzoek". Pressing it
  fires `store.sendForSignature()` and shifts to:
- **`awaiting-signature`** — wait state. Floating panel says
  "Wacht op ondertekening" with a link to preview the signer's mock
  inbox. The same page in *signer-view mode* (`store.viewAsSigner = true`)
  is what Tonnie sees after clicking the magic link.
- **`signed`** — success state. Floating panel disappears; the
  signing card transforms into a green confirmation block.

Every state shows: a sticky page-header with version chip, a
voorwoord, a summary-in-numbers grid, the bedrijfs- and contact-info
block, the documentation list, then 14 long-form
`PDetailSection`s (one per relevant Smart Form page), and finally an
**activity log** that starts with "Concept aangemaakt" and appends
events as the flow progresses.

### 4.2 `/portal/inbox` — `SignerInboxPage.vue`

A mock email inbox for Tonnie. Three realistic distractor emails
(insurance, HR vendor, etc.) and one blue magic-link mail from
Parify "namens Susanna Linker". Clicking the magic-link mail calls
`store.enterAsSigner()` and routes to `/portal/smart-form/report` —
which now renders in signer-view mode.

### 4.3 Signing

Inside the report, the signing card asks Tonnie to type his name and
tick a confirmation box. On submit, `store.signAvp(name)` records:

- `signedAt: ISO timestamp`
- `signedBy: { name, email, role }`
- An `'signed'` activity-log entry

Status moves to `signed`, version chip flips from "Concept v0.x" to
"v1.0 — Getekend".

### 4.4 Audit trail

The `activityLog` is append-only and idempotent. Entry types:

- `concept-created` — added on first mount of `AvpReportPage`
- `request-sent` — added by `sendForSignature()`
- `opened-by-customer` — added by `markOpenedByCustomer()`
- `signed` — added by `signAvp(name)`

Each entry has `{ type, at, by }`. Deduplication is enforced
per-type (no duplicate `request-sent` even if the action runs twice).

---

## 5. Dashboard

`PortalDashboardPage.vue` shows a single AVP-state card at the top
that mirrors the three states above:

- **concept-pending-send** — neutral blue card with a progress bar
  ("X of N steps") and a "Verder invullen" CTA.
- **awaiting-signature** — warning-amber wait block with "Open
  rapport" and "Bekijk de inbox van de klant" links.
- **signed** — success-green completion block with "Bekijk AVP".

The inbox below the card hides any duplicate AVP items once the
state has moved past `concept-pending-send`.

---

## 6. AI extraction layer — design contract

This section is the brief for the engineers building the extraction
pipeline.

### 6.1 What the AI must produce

For every field or card, the AI must produce **one of two outcomes**:

```jsonc
// Outcome A — value found
{
  "id": "p7.vakantiePercentage",
  "value": "8",
  "origin": {
    "source": "cao-mt-2026",
    "ref": "art. 59",
    "snippet": "Werknemers ontvangen jaarlijks vakantiebijslag van 8%..."
  },
  "confidence": 0.97
}

// Outcome B — value not found
{
  "id": "p7.vakantiePercentage",
  "value": null,
  "origin": null,
  "confidence": 0
}
```

**Hard rules:**

1. **No citation, no value.** If the AI claims a value, it must
   produce a verbatim snippet from a known document. The UI requires
   `origin` to render the chip.
2. **Never invent units.** "8" and "8%" and "€ 8" are different
   answers; emit the unit from the document, never assume.
3. **Conflicts are first-class.** When two documents disagree (e.g.
   CAO 8% vs. handboek 8.33%), emit both and let the UI flag a
   warning. Don't silently pick one.
4. **Cards default to `not-found`.** If the search comes back empty,
   emit a card with `initialVariant: "not-found"` — *do not* skip
   it. The 14 fixed allowance/compensation/leave categories must
   always appear so Susanna can confirm "not applicable".
5. **Function mapping emits a confidence score.** It's the only
   extraction step that's expected to be uncertain enough to display
   the percentage in the UI.

### 6.2 Document-routing strategy

The pipeline should route each field to the *most authoritative*
source first, with a defined fallback order:

| Field group | Primary source | Secondary | Fallback |
|---|---|---|---|
| Company identity (p1) | KvK extract | SUGB | — |
| Working hours / contracts (p2) | Handboek | CAO | SUGB |
| Salary tables (p3) | CAO | Handboek (own table) | — |
| Function mapping (p4) | CAO functiehandboek | Customer org chart | — |
| Toeslagen (p5) | CAO | Handboek (overrides) | — |
| Grondslagen (p6) | PMT-reglement (pensioen) / CAO | Handboek | — |
| Vakantiebijslag (p7) | CAO | Handboek (flag conflicts) | — |
| Vergoedingen (p8) | Handboek | Mobiel-beleid | CAO |
| Bijz. uitkeringen (p9) | Handboek | CAO eenmalig | — |
| Ziektedoorbetaling (p10) | Handboek | CAO | — |
| Verlof (p11) | Handboek | CAO | — |
| IKB (p12) | Handboek (rare) | — | not-found |
| Pensioen (p13) | PMT-reglement | Handboek (flag conflicts) | — |
| Duurzaamheid (p14) | Handboek §4 | CAO | not-found |
| Overige regelingen (p15) | Handboek §2.4.11 | CAO | not-found |

**Conflict rule:** when handboek and CAO disagree on a field, emit
both. The UI decides the resolution; legally, the higher of the two
wins for the worker but the AI is not the place to make that call.

### 6.3 Reusable prompt template

A single LLM-extraction prompt that the production pipeline can
reuse for every field. Variables in `{{double-braces}}` are filled
in per call.

```
SYSTEM
You are an information-extraction assistant for an employment-conditions
platform. You read Dutch HR documents (CAO's, personeelshandboeken,
beleidsstukken, KvK-extracts, pensioenreglementen) and extract
structured data.

You NEVER guess. You either:
  (A) extract a value with a verbatim citation, or
  (B) explicitly report that the value was not found.

You preserve units exactly as written in the source. You report
conflicts when two documents disagree.

USER
Field to extract:
  ID: {{field_id}}
  Description: {{field_description}}
  Expected unit: {{expected_unit}}            # e.g. "percentage", "euro", "string"
  Expected shape: {{expected_shape}}          # e.g. "single value", "list", "tiered"

Routing priority (try in order, stop at first match):
{{#each routing_priority}}
  {{step}}) source = "{{source_id}}" — {{source_description}}
{{/each}}

Available documents:
{{#each documents}}
  - id: "{{id}}", title: "{{title}}", text length: {{length}}
{{/each}}

Allowed source IDs (for citation): {{allowed_source_ids}}

OUTPUT (return one JSON object, no prose):

If value found:
{
  "id": "{{field_id}}",
  "value": <value with original unit>,
  "origin": {
    "source": "<one of allowed_source_ids>",
    "ref": "<article / section reference exactly as it appears>",
    "snippet": "<verbatim quote, max 240 chars>"
  },
  "confidence": <0..1, your self-assessed confidence>
}

If value not found:
{
  "id": "{{field_id}}",
  "value": null,
  "origin": null,
  "confidence": 0,
  "searched": ["<source_id>", ...]
}

If documents conflict (return BOTH):
{
  "id": "{{field_id}}",
  "value": <preferred per routing priority>,
  "origin": { ... },
  "confidence": <reduced, e.g. 0.6>,
  "conflict": {
    "alternateValue": <other value>,
    "alternateOrigin": { "source": "...", "ref": "...", "snippet": "..." }
  }
}

Rules:
1. NEVER paraphrase the snippet — copy verbatim.
2. NEVER convert units (e.g. don't turn "38 hours/week" into "0.95 FTE").
3. If multiple matches in the same document, prefer the most specific
   article / section.
4. If routing priority says "Handboek > CAO" and both have a value,
   take the handboek but emit the CAO as `conflict.alternateValue`.
5. Confidence rubric:
     1.0  exact match, single source, unambiguous
     0.8  exact match but multiple candidate sentences
     0.6  inferred from surrounding context
     0.3  weakly implied, recommend manual review
     0.0  not found
```

### 6.4 Card-level extraction

For card pages (5, 8, 9, 11, 14, 15), run the prompt above **once
per card seed**. The seed list is fixed (we always show all
categories); the AI's job is only to determine `found` vs
`not-found` and fill the summary + detail fields.

For each card, also run a second pass — "structure the summary into
detail fields" — so the user doesn't have to re-type known values
when they click "Wijzig". See the `defaults` field on
`CompensationSeed` for the target shape.

### 6.5 Validation layer

After extraction, validate before storing:

- Every `prefilled` field has a non-null `origin`.
- Every `origin.source` is in the allowed-list.
- Every `origin.ref` exists in the corresponding document index
  (i.e. the article / section number actually appears).
- Every snippet substring-matches the source text (anti-hallucination).
- Numeric fields parse as numbers.
- Multi-select fields are arrays.

Failures should not silently fall back to "not found" — they should
escalate to a manual-review queue.

---

## 7. What the rewrite team should keep

The mock-data layer is throwaway, but the following design choices
have been hard-won and should survive:

1. **The three field states** (`prefilled` / `gap` / `unset`) and
   the three card variants (`found` / `not-found` / user-resolved).
2. **The origin chip + slide-over pattern.** Citations are the
   product. Don't show extracted values without them.
3. **The "not found ≠ skipped" principle.** Every card category is
   always rendered, even when the AI found nothing.
4. **Conflicts as first-class data.** Always emit both sides of a
   handboek-vs-CAO disagreement.
5. **The activity log.** Append-only, idempotent per type, drives
   audit-trail-grade signing.
6. **The signer flow as a magic-link mock.** In production this
   becomes a real email + token, but the routing
   (`/portal/inbox` → `/portal/smart-form/report` in signer-view)
   should stay so the Susanna-as-demo flow keeps working.
7. **`avpStatus` as a 3-value enum** driving every state-aware
   surface (dashboard card, report panel, signer card).

---

## 8. Open items for production

Things the demo intentionally does not solve:

- Real PDF parsing — we ship pre-baked seed data.
- Real email delivery + magic-link tokens.
- Multi-tenant auth (the demo has hard-coded Susanna).
- Concurrent editing — multiple HR users on the same AVP.
- Versioning of signed AVPs (we currently overwrite v1.0 once
  signed; production needs immutable history per signing event).
- Localization beyond Dutch.
- A real SETU JSON exporter (the AVP report only has a UI snippet
  saying "this becomes JSON"). The schema target is SETU v2.1.0.

These are explicit non-goals of the demo and should be the first
items on the production backlog.
