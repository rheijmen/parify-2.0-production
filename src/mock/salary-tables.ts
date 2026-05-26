/**
 * Salaris-tabellen voor ABC Metaal — 4 typen × 3 periodes = 12 tabellen.
 *
 * De tabellen worden afgeleid van één basis-tabel (`maand-regulier`,
 * periode 2 = huidig). Per type en periode passen we een multiplier
 * toe, zodat we 12 verschillend ogende maar realistische tabellen
 * krijgen zonder de fixture-file onbeheerbaar groot te maken.
 *
 * Periode-staat is afgeleid van `demoDate` (1 aug 2026):
 *   - archief  → tabel was geldig vóór de AVP-startdatum (1 aug 2026)
 *   - huidig   → tabel is geldig op de demo-datum
 *   - toekomst → tabel wordt pas na de AVP-startdatum geldig
 */
import type { SourceId } from '@/types/smart-form'

// ─── Type- en periode-definities ─────────────────────────────────────

export type SalaryTableType =
  | 'maand-regulier'
  | '4weken-regulier'
  | 'maand-bbl'
  | '4weken-bbl'

export type SalaryPeriodKey = 'archief' | 'huidig' | 'toekomst'

export interface SalaryTableTypeDef {
  id: SalaryTableType
  label: string
  shortLabel: string
  /** Verwijzing naar het CAO-artikel in `cao-mt-2026`. */
  ref: string
  /** Multiplier t.o.v. maand-regulier. */
  multiplier: number
  /** "Per maand" / "Per 4 weken" voor de tabel-koplabel. */
  unit: 'maand' | '4 weken'
  /** Alleen bij BBL: kortere uitleg t.b.v. de header-tooltip. */
  description?: string
}

export const SALARY_TABLE_TYPES: SalaryTableTypeDef[] = [
  {
    id: 'maand-regulier',
    label: 'Per maand — regulier',
    shortLabel: 'Maand · regulier',
    ref: 'art. 33a',
    multiplier: 1,
    unit: 'maand',
  },
  {
    id: '4weken-regulier',
    label: 'Per 4 weken — regulier',
    shortLabel: '4 weken · regulier',
    ref: 'art. 33b',
    multiplier: 12 / 13,
    unit: '4 weken',
  },
  {
    id: 'maand-bbl',
    label: 'Per maand — BBL',
    shortLabel: 'Maand · BBL',
    ref: 'art. 33c',
    multiplier: 0.7,
    unit: 'maand',
    description: 'Beroepsbegeleidende leerweg.',
  },
  {
    id: '4weken-bbl',
    label: 'Per 4 weken — BBL',
    shortLabel: '4 weken · BBL',
    ref: 'art. 33d',
    multiplier: 0.7 * (12 / 13),
    unit: '4 weken',
    description: 'Beroepsbegeleidende leerweg.',
  },
]

export interface SalaryPeriodDef {
  id: SalaryPeriodKey
  label: string
  validFrom: string
  validUntil: string
  /** Multiplier t.o.v. de huidige periode (CAO-trend). */
  multiplier: number
}

export const SALARY_TABLE_PERIODS: SalaryPeriodDef[] = [
  {
    id: 'archief',
    label: 'Archief — 1 jan 2026 t/m 31 mrt 2026',
    validFrom: '2026-01-01',
    validUntil: '2026-03-31',
    multiplier: 0.975,
  },
  {
    id: 'huidig',
    label: 'Huidig — 1 apr 2026 t/m 31 dec 2026',
    validFrom: '2026-04-01',
    validUntil: '2026-12-31',
    multiplier: 1,
  },
  {
    id: 'toekomst',
    label: 'Toekomst — 1 jan 2027 t/m 31 dec 2027',
    validFrom: '2027-01-01',
    validUntil: '2027-12-31',
    multiplier: 1.03,
  },
]

// ─── Tabel-rijen ─────────────────────────────────────────────────────

export interface SalaryRow {
  /** Functiegroep, bv. 5..10 (CAO M&T schaal-letters → cijfers). */
  functieGroep: number
  /** Trede / leeftijdstrap. */
  trede: number
  /** Bruto bedrag (in euro's, decimalen afgerond). */
  bedrag: number
}

/** Basisstructuur — alle tabellen delen dezelfde groep/trede-matrix. */
const baseRows: SalaryRow[] = [
  { functieGroep: 5, trede: 1, bedrag: 2685 },
  { functieGroep: 5, trede: 2, bedrag: 2782 },
  { functieGroep: 5, trede: 3, bedrag: 2879 },
  { functieGroep: 6, trede: 1, bedrag: 2914 },
  { functieGroep: 6, trede: 2, bedrag: 3024 },
  { functieGroep: 6, trede: 3, bedrag: 3134 },
  { functieGroep: 7, trede: 1, bedrag: 3168 },
  { functieGroep: 7, trede: 2, bedrag: 3289 },
  { functieGroep: 7, trede: 3, bedrag: 3411 },
  { functieGroep: 8, trede: 1, bedrag: 3445 },
  { functieGroep: 9, trede: 1, bedrag: 3789 },
  { functieGroep: 10, trede: 1, bedrag: 4172 },
]

// ─── Tabel-objecten ──────────────────────────────────────────────────

export interface SalaryTable {
  /** Unieke key, bv. `maand-regulier_huidig`. */
  key: string
  type: SalaryTableType
  period: SalaryPeriodKey
  validFrom: string
  validUntil: string
  /** Bron voor de origin-chip. */
  source: SourceId
  ref: string
  rows: SalaryRow[]
}

/** Combineert type + periode-multiplier en rondt af op €5. */
function buildRows(typeMultiplier: number, periodMultiplier: number): SalaryRow[] {
  const factor = typeMultiplier * periodMultiplier
  return baseRows.map((r) => ({
    ...r,
    bedrag: Math.round((r.bedrag * factor) / 5) * 5,
  }))
}

/** Genereer de 12 tabellen in een vaste volgorde. */
export function buildSalaryTables(): SalaryTable[] {
  const tables: SalaryTable[] = []
  for (const t of SALARY_TABLE_TYPES) {
    for (const p of SALARY_TABLE_PERIODS) {
      tables.push({
        key: salaryTableKey(t.id, p.id),
        type: t.id,
        period: p.id,
        validFrom: p.validFrom,
        validUntil: p.validUntil,
        source: 'cao-mt-2026',
        ref: t.ref,
        rows: buildRows(t.multiplier, p.multiplier),
      })
    }
  }
  return tables
}

export function salaryTableKey(type: SalaryTableType, period: SalaryPeriodKey): string {
  return `${type}_${period}`
}

export function salaryTableTypeDef(type: SalaryTableType): SalaryTableTypeDef {
  return SALARY_TABLE_TYPES.find((t) => t.id === type)!
}

export function salaryTablePeriodDef(period: SalaryPeriodKey): SalaryPeriodDef {
  return SALARY_TABLE_PERIODS.find((p) => p.id === period)!
}

/** Vooraf opgebouwde lijst — single source of truth voor de UI. */
export const salaryTables: SalaryTable[] = buildSalaryTables()

// ─── Snapshot-model voor de tabel-editor ─────────────────────────────
//
// De editor werkt op een volledige *snapshot* van een tabel: naam,
// geldigheid, betalingsperiode (unit), rij-/kolom-definities en alle
// cellen. Dit losse model is nodig omdat de gebruiker rijen/kolommen
// mag toevoegen, hernoemen of verwijderen — iets wat het oude
// `SalaryRow[]`-formaat (met vaste functieGroep/trede-nummers) niet
// schoon kan representeren.

export type SalaryUnit = 'maand' | '4-weken' | 'uur'

export interface SalaryEditorRow {
  id: string
  label: string
}

export interface SalaryEditorCol {
  id: string
  label: string
}

export interface SalaryTableSnapshot {
  name: string
  validFrom: string
  validUntil: string
  unit: SalaryUnit
  rows: SalaryEditorRow[]
  cols: SalaryEditorCol[]
  /** Key: `${rowId}_${colId}` → bedrag of `null` voor lege cel. */
  cells: Record<string, number | null>
}

function unitForType(type: SalaryTableType): SalaryUnit {
  const def = salaryTableTypeDef(type)
  return def.unit === '4 weken' ? '4-weken' : 'maand'
}

/**
 * Bouw een snapshot uit een seed-tabel. Wordt gebruikt als startpunt
 * van de editor: wanneer de gebruiker een CAO-tabel voor het eerst
 * opent, krijgt hij precies wat de seed beschrijft.
 */
export function seedToSnapshot(seed: SalaryTable): SalaryTableSnapshot {
  const def = salaryTableTypeDef(seed.type)

  const groupSet = new Set<number>()
  const tredeSet = new Set<number>()
  for (const r of seed.rows) {
    groupSet.add(r.functieGroep)
    tredeSet.add(r.trede)
  }
  const sortedGroups = Array.from(groupSet).sort((a, b) => a - b)
  const sortedTredes = Array.from(tredeSet).sort((a, b) => a - b)

  const rows: SalaryEditorRow[] = sortedGroups.map((g) => ({
    id: `schaal-${g}`,
    label: `Schaal ${g}`,
  }))
  const cols: SalaryEditorCol[] = sortedTredes.map((t) => ({
    id: `trede-${t}`,
    label: `Trede ${t}`,
  }))

  const cells: Record<string, number | null> = {}
  for (const row of rows) {
    for (const col of cols) {
      cells[`${row.id}_${col.id}`] = null
    }
  }
  for (const r of seed.rows) {
    cells[`schaal-${r.functieGroep}_trede-${r.trede}`] = r.bedrag
  }

  return {
    name: def.shortLabel,
    validFrom: seed.validFrom,
    validUntil: seed.validUntil,
    unit: unitForType(seed.type),
    rows,
    cols,
    cells,
  }
}

/** Lege snapshot voor een nieuwe, klant-toegevoegde tabel.
 *
 *  Start bewust met een 2x2 grid (Schaal 1+2 × Trede 1+2). Een
 *  voor-gevulde structuur leest beter dan één lege cel: de gebruiker
 *  ziet meteen wat een "schaal" en een "trede" is, en kan via de
 *  grijze expand-zones onder/rechts uitbreiden. */
export function emptySnapshot(): SalaryTableSnapshot {
  const baseId = Date.now()
  const rows: SalaryEditorRow[] = [
    { id: `row-${baseId}-1`, label: 'Schaal 1' },
    { id: `row-${baseId}-2`, label: 'Schaal 2' },
  ]
  const cols: SalaryEditorCol[] = [
    { id: `col-${baseId}-1`, label: 'Trede 1' },
    { id: `col-${baseId}-2`, label: 'Trede 2' },
  ]
  const cells: Record<string, number | null> = {}
  for (const row of rows) {
    for (const col of cols) {
      cells[`${row.id}_${col.id}`] = null
    }
  }
  return {
    name: 'Nieuwe salaristabel',
    validFrom: '',
    validUntil: '',
    unit: 'maand',
    rows,
    cols,
    cells,
  }
}

/** Menselijk leesbare label voor de unit (gebruikt in headers). */
export function unitLabel(unit: SalaryUnit): string {
  if (unit === 'maand') return 'Per maand'
  if (unit === '4-weken') return 'Per 4 weken'
  return 'Per uur'
}
