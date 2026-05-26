/**
 * Bedrijfsgegevens van de demo-klant in de Smart Form-flow.
 *
 * Bron: simulatie van een uploaded handboek/v1.1-AVP. Velden zonder
 * bron zijn in `page-definitions.ts` gemarkeerd als `gap`.
 */
export interface AbcCompany {
  id: string
  name: string
  kvk: string
  sector: string
  vestigingsadres: string
  postcode: string
  plaats: string
  cao: string
  caoVersion: string
  pensioenfonds: string
  vastgesteldOp: string
  ingangsdatum: string
}

export const abcCompany: AbcCompany = {
  id: 'abc-metaal',
  name: 'ABC Metaal B.V.',
  kvk: '12345678',
  sector: 'Metaalverwerking',
  vestigingsadres: 'Industrieweg 12',
  postcode: '5612 AB',
  plaats: 'Eindhoven',
  cao: 'Metaal & Techniek',
  caoVersion: '2026',
  pensioenfonds: 'PMT',
  vastgesteldOp: '2025-09-15',
  ingangsdatum: '2026-01-01',
}
