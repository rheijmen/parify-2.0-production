# Toeslagen Page (P6) — Refactor Notes

## Overview

The Toeslagen (Allowances) page has been redesigned to use the **PCitaatItem pattern** — a clean, reusable UI for displaying and editing document-extracted content with source attribution tracking.

## Key Changes

### 1. **PCitaatItem Pattern Implementation**

Each allowance now displays:
- **Title**: Allowance name (e.g., "Overwerk", "Ploegendienst")
- **Citaatblok** (Read-only): Full, literal text extracted from the source document (stored in `sourceText` field)
- **Edit Mode**: Quote becomes an inline `<textarea>` when user clicks "Wijzig"
- **Buttons**: [Wijzig/Annuleren] [Bevestig] → always visible
- **Source Attribution**: 
  - Default: `"Gevonden in [source] — [article ref]"` (e.g., "Gevonden in cao-mt-2026 — art. 42")
  - After edit + Bevestig: Changes to `"Bewerkt op [DD-MM] door gebruiker"` 
  - Reactive state: `toeslagEditedBy` tracks edits per allowance

### 2. **Stapelbaar Dropdown (Per-Allowance Stackability)**

A new **"Stapelbaar met andere toeslagen?"** (Stackable with other allowances?) field appears under each citaatblok.

**Purpose**: Capture whether an allowance can be combined with other allowances — a critical legal/HR concern.

**Type System** (`AllowanceStapelbaarheid`):
- `'not-mentioned'` — Default; AI found no mention in source documents
- `'yes'` — Explicitly yes in contract/CAO
- `'no'` — Explicitly no in contract/CAO
- `'conditional'` — Stackable only under certain conditions → reveals conditional text input (e.g., "alleen bij structureel rooster")
- `'other'` — Custom note required (e.g., "alleen in combinatie met overwerktoeslag, niet met ploegtoeslag")

**Demo Data Variation**:
- **Overwerk**: `'yes'` ✅
- **Ploegendienst**: `'no'` ❌
- **Onregelmatigheidstoeslag**: `'conditional'` ("alleen bij structureel rooster")
- **Verschoven diensten**: `'not-mentioned'`
- **Consignatiedienst**: `'not-mentioned'`
- **BHV**: `'other'` ("alleen in combinatie met overwerktoeslag, niet met ploegtoeslag")

**Layout**: Label above dropdown, dropdown width fixed at `w-56`, optional text input appears inline next to dropdown (not below) when conditional/other selected.

### 3. **Removed: "Cumulatie en pauzes" Section**

The old **"Cumulatie en pauzes"** section (two-column layout with "Hoe stapelen toeslagen?" and "Doorbetaalde pauzes?" dropdowns) has been **completely removed**.

**Rationale**:
- **Doorbetaalde pauzes** → Moved to Verlof page (P5) as dedicated PCitaatItem block
- **Hoe stapelen toeslagen?** → Replaced by per-allowance `stapelbaar` dropdown (more granular, accurate)
- Old section was redundant and less flexible

### 4. **Data Structure Updates**

**AllowanceSeed interface** (`src/mock/allowances.ts`):
```ts
interface AllowanceSeed {
  id: string
  title: string
  summary: string
  sourceText?: string                    // NEW: Literal text from document
  stapelbaar?: AllowanceStapelbaarheid    // NEW: Stackability type
  stapelbaarNote?: string                // NEW: Conditional/other note
  origin: { source: SourceId; ref: string } | null
  typeCode: string
  initialVariant: 'found' | 'not-found'
}
```

**AllowanceState interface** (`src/stores/smart-form.ts`):
```ts
interface AllowanceState {
  // ... existing fields ...
  sourceText?: string
  stapelbaar?: AllowanceStapelbaarheid
  stapelbaarNote?: string
}
```

Store initialization now copies `sourceText`, `stapelbaar`, and `stapelbaarNote` from seed to state.

### 5. **Reactive State** (SmartFormPage5.vue script)

```ts
// Citation editing
const toeslagSourceTextEdits = ref<Record<string, string>>({})
const toeslagEditedBy = ref<Record<string, string>>({})

// Stackability (per allowance)
const stapelbaarEdits = ref<Record<string, AllowanceStapelbaarheid>>({})
const stapelbaarNoteEdits = ref<Record<string, string>>({})

// Delete confirmation modal
const showDeleteToeslagModal = ref(false)
const toeslagToDelete = ref<string | null>(null)

// Add allowance modal
const showAddToeslagModal = ref(false)
const newToeslagTitle = ref('')
const newToeslagCitaat = ref('')
```

## Why This Design?

### Citation Text (sourceText)

**Before**: Used brief `summary` field ("Conform CAO-tabel") → vague, non-informative.

**After**: Full `sourceText` directly extracted/copied from source document → transparent, auditable, editable by users.

**Benefit**: Users see exactly what was extracted, can correct/clarify on-the-fly without leaving the form.

### Per-Allowance Stackability

**Before**: Global "Hoe stapelen toeslagen?" dropdown → assumes all allowances follow the same stacking rule (incorrect).

**After**: Each allowance has its own `stapelbaar` setting → accurate legal/HR representation.

**Benefit**: Reflects real-world complexity: some allowances stack, others don't, some conditionally. This granularity is critical for payroll systems.

### Conditional Text Fields

When user selects `'conditional'` or `'other'`, an inline text input appears → captures nuance without creating form bloat.

**Example**: "Feestdagtoeslag stapelbaar? **Voorwaardelijk** — alleen bij structureel rooster" is now expressible and stored.

## Future: Extraction from Doorbetaalde Pauzes to Verlof Page

The "Doorbetaalde pauzes" block was a placeholder on P6. It has now been properly extracted to the Verlof page (P5) as a dedicated PCitaatItem-pattern section, following the same edit-and-source-tracking logic as toeslagen.

## Testing / Demo Notes

- All 6 demo allowances have realistic Dutch text from a fictitious "CAO Metaal & Techniek 2026"
- Stackability varies per allowance (see Demo Data Variation above)
- Editing any citaat text triggers bronvermelding → "Bewerkt op [date] door gebruiker"
- "Toeslag toevoegen" modal at bottom allows users to add custom allowances not found in documents
- Delete icon (Trash2) appears top-right in edit mode → opens confirmation modal

---

**Last Updated**: 2026-05-14  
**Related Pages**: P5 (Verlof), P7 (Grondslagen), P8 (Loonsstructuur)
