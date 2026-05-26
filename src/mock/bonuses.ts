/**
 * Bijzondere uitkeringen — seed-data voor Smart Form stap 9.
 *
 * Domein: alle eenmalige of voorwaardelijke uitkeringen die geen
 * reguliere salariscomponent zijn. Denk aan jubileumuitkeringen,
 * 13e maand / EJU, variabele bonussen en eenmalige CAO-uitkeringen.
 *
 * Bewust gescheiden van `allowances` (terugkerende toeslagen op het
 * loonstrookje) en `compensations` (kosten-vergoedingen): deze
 * uitkeringen hebben hun eigen detail-velden — een ankerdatum
 * (moment van uitkeren), dienstjaren-/leeftijds-voorwaarden, en
 * géén `cumulationRule` of `recurrence` zoals bij toeslagen.
 *
 * Het `typeCode`-veld is een SETU/SUGB-code voor de loonpakket-
 * export, vooraf ingevuld zodat we niet later hoeven te mappen.
 */
import type { SourceId } from '@/types/smart-form'

export type BonusUnit = 'euro' | 'percentage' | 'maandsalaris'
export type BonusAppliesTo = 'all' | 'specific'

export interface BonusSeed {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  sourceDescription?: string
  typeCode: string
  /** Initiële variant: heeft Parify deze uitkering in de documenten gezien? */
  initialVariant: 'found' | 'not-found'
}

/**
 * 4 bijzondere uitkeringen — 1 gevonden (jubileum, ABC-handboek),
 * 3 niet-gevonden in de aangeleverde documenten van ABC Metaal:
 * 13e maand, variabele bonus, en de eenmalige CAO-uitkering 2026/27.
 *
 * UI rendert ze in seed-volgorde, dus type-A staat bovenaan zoals
 * verwacht door het PRegelingCard-pattern.
 */
export const bonusSeeds: BonusSeed[] = [
  // ── Type-A — gevonden in handboek ────────────────────────────────
  {
    id: 'jubileum',
    title: 'Jubileumuitkering',
    summary:
      '12,5 jaar: 50% bruto maandsalaris + 1 verlofdag. ' +
      '25 / 40 / 50 jaar: 100% bruto maandsalaris + 1 verlofdag.',
    origin: { source: 'handboek-abc-2025', ref: '§2.2.9 + §2.4.10' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, secties 2.2.9 en 2.4.10\n\nJubileumuitkeringen worden op volgende momenten uitgekeerd: na 12,5 jaar 50% bruto maandsalaris + 1 verlofdag; na 25, 40 of 50 jaar 100% bruto maandsalaris + 1 verlofdag. Dit ter erkenning van loyaliteit en jarenlange dienst.',
    typeCode: 'EA210',
    initialVariant: 'found',
  },

  // ── Type-B — niet-gevonden in de documenten ──────────────────────
  {
    id: 'eindejaarsuitkering',
    title: '13e maand / eindejaarsuitkering',
    summary: 'Periodieke uitkering, doorgaans in november/december. Voorwaardelijk op volledige dienstjaren en aanwezigheid.',
    origin: null,
    typeCode: 'EA130',
    initialVariant: 'not-found',
  },
  {
    id: 'variabele-bonus',
    title: 'Variabele bonus',
    summary: 'Voorwaardelijk op performance, omzet of bedrijfsresultaat. Kan jaarlijks, maandelijks of eenmalig uitgekeerd worden.',
    origin: null,
    typeCode: 'EA220',
    initialVariant: 'not-found',
  },
  {
    id: 'werkhervattingspremie',
    title: 'Werkhervattingspremie / tweede-spoor-bonus',
    summary: 'Eenmalige uitkering bij terugkeer na ziekteverzuim of lange afwezigheid. Kan ook als incentive voor duurzame inzetbaarheid gelden.',
    origin: null,
    typeCode: 'EA240',
    initialVariant: 'not-found',
  },
]
