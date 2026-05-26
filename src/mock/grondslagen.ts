/**
 * Seed-data voor stap 6 ("Grondslagen") van de Smart Form-flow.
 *
 * Deze stap stelt voor drie grondslag-types vast wélke loon-
 * componenten meetellen:
 *
 *   - Pensioengrondslag (PMT)
 *   - Vakantiegeldgrondslag
 *   - Ziektegeldgrondslag
 *
 * Componenten zijn van twee types:
 *
 *   - **Vaste basis-componenten**: bruto basisloon, vakantiegeld,
 *     eindejaarsuitkering. Deze bestaan altijd, ongeacht wat de
 *     klant op p5 heeft bevestigd. Hun ids beginnen met `base.*`.
 *
 *   - **Variabele componenten**: de toeslagen die op p5 als
 *     `confirmed` of `edited` zijn bestempeld. Hun ids zijn de
 *     allowance-ids (bv. `overwerk`, `ploegendienst`).
 *
 * De `defaultIncluded`-arrays bepalen welke componenten standaard
 * zijn aangevinkt voor een specifieke grondslag. Voor M&T-bedrijven
 * gelden de volgende conventies (afgeleid uit PMT-reglement art. 7
 * en CAO M&T 2026 art. 28):
 *
 *   - Pensioen: bruto + vakantiegeld + structurele ploegen-/
 *     onregelmatigheidstoeslag. Géén overwerk (incidenteel).
 *   - Vakantiegeld: bruto + structurele toeslagen.
 *   - Ziektegeld: bruto + alle structurele toeslagen.
 *
 * Voor componenten die p5 nog niet als allowance kent (omdat er nog
 * geen allowance met die id bevestigd is), filtert de UI ze uit het
 * checkbox-overzicht — de defaults blijven dan eenvoudig staan.
 */

export type GrondslagId = 'pension' | 'vacation' | 'sickness'

export interface BaseComponent {
  id: string
  title: string
  /** True als dit een vaste, niet-uitvinkbare basis is (bruto loon).
   *  Verschijnt in de checkbox-groep maar disabled — informatie pur
   *  sang. */
  alwaysIncluded?: boolean
}

/**
 * Vaste basis-componenten die op iedere grondslag kunnen meewegen,
 * onafhankelijk van wat op p5 is bevestigd. `bruto-basisloon` is
 * `alwaysIncluded` — dat is per definitie de start van iedere
 * grondslag-berekening.
 *
 * Componentenlijst (conform CAO M&T 2026 / PMT-reglement):
 *   - Bruto basisloon [locked]
 *   - Eindejaarsuitkering
 *   - Ploegendienst
 *   - Verschoven diensten
 *   - BHV-vergoeding
 *   - Vakantiegeld (8%)
 *   - Overwerk
 *   - Onregelmatigheidstoeslag
 *   - Consignatie
 *   - Fysieke belasting
 */
export const baseComponents: BaseComponent[] = [
  {
    id: 'base.bruto-basisloon',
    title: 'Bruto basisloon',
    alwaysIncluded: true,
  },
  { id: 'base.eindejaarsuitkering', title: 'Eindejaarsuitkering' },
  { id: 'base.ploegendienst', title: 'Ploegendienst' },
  { id: 'base.verschoven-diensten', title: 'Verschoven diensten' },
  { id: 'base.bhv-vergoeding', title: 'BHV-vergoeding' },
  { id: 'base.vakantiegeld', title: 'Vakantiegeld (8%)' },
  { id: 'base.overwerk', title: 'Overwerk' },
  { id: 'base.onregelmatigheidstoeslag', title: 'Onregelmatigheidstoeslag' },
  { id: 'base.consignatie', title: 'Consignatie' },
  { id: 'base.fysieke-belasting', title: 'Fysieke belasting' },
]

export interface GrondslagSeed {
  id: GrondslagId
  title: string
  /** Korte omschrijving onder de titel. */
  description: string
  /** Component-ids die standaard zijn aangevinkt. Bevat altijd
   *  `base.bruto-basisloon` (anders bestaat de grondslag niet). */
  defaultIncluded: string[]
  /** Origin van de pre-fill — koppelt naar bestaande slide-over. */
  origin: { source: import('@/types/smart-form').SourceId; ref: string }
  /** Optionele hint bij de grondslag — uitleg waarom bepaalde
   *  componenten wel/niet zijn aangevinkt. */
  hint?: string
}

export const grondslagSeeds: GrondslagSeed[] = [
  {
    id: 'pension',
    title: 'Pensioengrondslag',
    description:
      'Bepaalt waarover pensioen wordt opgebouwd bij PMT. Standaard ' +
      'omvat dit het bruto basisloon, vakantiegeld en structurele ' +
      'toeslagen. Incidentele toeslagen zoals overwerk tellen niet mee.',
    defaultIncluded: [
      'base.bruto-basisloon',
      'base.vakantiegeld',
      'base.ploegendienst',
      'base.onregelmatigheidstoeslag',
    ],
    // ref = art. 5: definitie van de pensioengrondslag in het PMT-
    // reglement. (art. 7 is voor het maximum pensioengevend loon —
    // dat staat als apart veld op p13.)
    origin: { source: 'pmt-reglement-2026', ref: 'art. 5' },
    hint:
      'Conform PMT-reglement art. 5 — incidentele toeslagen zoals ' +
      'overwerk vallen buiten de pensioengrondslag.',
  },
  {
    id: 'vacation',
    title: 'Vakantiegeldgrondslag',
    description:
      'Bepaalt waarover de jaarlijkse 8% vakantiegeld wordt berekend. ' +
      'Standaard omvat dit het bruto basisloon plus structurele ' +
      'toeslagen.',
    defaultIncluded: [
      'base.bruto-basisloon',
      'base.ploegendienst',
      'base.onregelmatigheidstoeslag',
    ],
    origin: { source: 'cao-mt-2026', ref: 'art. 28' },
  },
  {
    id: 'sickness',
    title: 'Ziektegeldgrondslag',
    description:
      'Bepaalt waarover loondoorbetaling bij ziekte wordt berekend ' +
      '(eerste 52 weken 100%, daarna 70%). Standaard omvat dit het ' +
      'bruto basisloon en alle structurele toeslagen.',
    defaultIncluded: [
      'base.bruto-basisloon',
      'base.vakantiegeld',
      'base.ploegendienst',
      'base.onregelmatigheidstoeslag',
      'base.consignatie',
    ],
    origin: { source: 'cao-mt-2026', ref: 'art. 50' },
  },
]
