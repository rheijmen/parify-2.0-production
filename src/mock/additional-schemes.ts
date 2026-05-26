/**
 * Mock-data voor p15 — "Overige regelingen".
 *
 * Combineert SUGB §13 (Aanvullende regelingen / sociale-zekerheid-
 * verzekeringen) en §14 (Overig). Naast de 9 vooraf-bekende
 * regelingen kan de gebruiker zelf eigen regelingen toevoegen via
 * de "+ Regeling toevoegen"-knop in sectie B; die landen in
 * dezelfde store-shape met een gegenereerde id.
 *
 * Architectuur-keuzes:
 *
 * 1. **Twee premie-velden** (werkgever + werknemer) i.p.v. één
 *    `amount`. Bij verzekeringen en vroeguittreden is de splitsing
 *    inhoudelijk relevant — een Anw-Hiaat is bv. "premie volledig
 *    werknemer", terwijl een WGA-Hiaat vaak 50/50 of 100% werkgever
 *    is. Eén `amount`-veld zou die nuance verliezen.
 *
 * 2. **Coverage als value+unit-paar** (bedrag + eenheid). Een WGA-
 *    Hiaat-uitkering kan zowel "70% van laatstverdiend loon" als
 *    "max € 50.000 per jaar" zijn; we ondersteunen beide vormen.
 *
 * 3. **Gemeenschappelijke `not-found`-tooltip**, identiek aan p5/p8
 *    zodat de tooltip-uitleg consistent is over alle pages heen.
 */

import type { SourceId } from '@/types/smart-form'

/** Eenheid voor zowel premies als coverage-waarden. */
export type AdditionalSchemeUnit = 'euro' | 'percentage'

export const ADDITIONAL_SCHEME_NOT_FOUND_TOOLTIP =
  'We hebben hierover niets gevonden in jullie documenten. Bevestig ' +
  'dat de regeling niet van toepassing is, of klik op "Wijzigen" om ' +
  'hem alsnog vast te leggen.'

export interface AdditionalSchemeSeed {
  id: string
  title: string
  summary: string
  origin: { source: SourceId; ref: string } | null
  sourceDescription?: string
  typeCode: string
  initialVariant: 'found' | 'not-found'
}

export const additionalSchemeSeeds: AdditionalSchemeSeed[] = [
  // ─── Type-A: 7 regelingen met bron ─────────────────────────────
  {
    id: 'wga-hiaat',
    title: 'WGA-Hiaat verzekering',
    summary: 'Aanvullende ziekteverzekering die de klant beschermt tegen inkomstenverlies bij werkloosheid na UWV-uitkering. De verzekering dekt het verschil tussen de WGA-uitkering en 80% van het laatstverdiende loon.',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.11' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.11\n\nWGA-Hiaat verzekering voorziet werknemers van aanvullende inkomstsbescherming. Het dekking het gat tussen UWV-uitkeringen en 80% van het laatstverdiende loon, zodat werknemers financiële zekerheid hebben tijdens werkloosheid na arbeidsongeschiktheid.',
    typeCode: 'EA850',
    initialVariant: 'found',
  },
  {
    id: 'wia-excedent',
    title: 'WIA-Excedent verzekering',
    summary: 'Deze verzekering voorziet in aanvullende dekking voor werknemers die arbeidsongeschikt verklaard zijn. Het biedt bescherming tegen inkomstenverlies door de WIA-regelingen aan te vullen tot een hoger percentage van het laatstverdiende loon.',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.11' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.11\n\nWIA-Excedent verzekering biedt aanvullende dekking bovenop de standaard WIA-regelingen. Dit zorgt ervoor dat arbeidsongeschikt verklaarde werknemers een hoger uitkeringsniveau behouden, tot maximaal hun laatstverdiende salaris.',
    typeCode: 'EA851',
    initialVariant: 'found',
  },
  {
    id: 'anw-hiaat',
    title: 'Anw-Hiaat verzekering (vrijwillig)',
    summary: 'Vrijwillige verzekering waarbij de werknemer in geval van overlijden de nabestaanden een kapitaal- of rentevergoeding ontvangt. De premie wordt volledig door de werknemer betaald.',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.11' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.11\n\nDe Anw-Hiaat verzekering is een vrijwillige aanvulling op de wettelijke nabestaandenverzekering. In geval van overlijden ontvangen nabestaanden een aanvullend kapitaal of rente. Werknemers kunnen zich vrijwillig aanmelden; de premie is volledig voor rekening van de werknemer.',
    typeCode: 'EA852',
    initialVariant: 'found',
  },
  {
    id: 'collectieve-ongevallen',
    title: 'Collectieve ongevallenverzekering',
    summary: 'Groepsverzekering die werknemers beschermt tegen financiële gevolgen van arbeidsongeval of beroepsziekte. Dekt uitkeringen bij blijvend letsel, invaliditeit en overlijden als gevolg van een arbeidsongeval.',
    origin: { source: 'handboek-abc-2025', ref: '§2.4.11' },
    sourceDescription: 'Personeelshandboek ABC Metaal 2025, sectie 2.4.11\n\nDe collectieve ongevallenverzekering dekt werknemers tegen financiële gevolgen van arbeidsongevallen en beroepsziekten. De verzekering voorziet in uitkeringen bij blijvend letsel, invaliditeit en overlijden, aanvullend op wettelijke voorzieningenregelingen.',
    typeCode: 'EA853',
    initialVariant: 'found',
  },
  {
    id: 'overlijdensuitkering',
    title: 'Overlijdensuitkering',
    summary: 'Bij overlijden van een werknemer ontvangen nabestaanden een eenmalige overlijdensuitkering ter ter grootte van één maandsalaris. Dit ter ondersteuning van de financiële zekerheid van de achterblijvende familie.',
    origin: { source: 'cao-mt-2026', ref: 'art. 70' },
    sourceDescription: 'CAO Metaal & Techniek 2026, artikel 70\n\nBij overlijden van een werknemer ontvangen nabestaanden een eenmalige overlijdensuitkering ter grootte van minimaal één maandsalaris (bruto). Dit bedrag dient ter ondersteuning van de financiële positie van de achterblijvende familie.',
    typeCode: 'EA440',
    initialVariant: 'found',
  },
  {
    id: 'rvu',
    title: 'RVU (Regeling Vervroegd Uittreden)',
    summary: 'Werknemers van 62 jaar en ouder kunnen vervroegd uit het arbeidsproces stappen met behoud van inkomsten tot de pensioenleeftijd. De werkgever betaalt een aanvulling op werkloosheidsuitkering om pensioenverlies te beperken.',
    origin: { source: 'cao-mt-2026', ref: 'art. 74b' },
    sourceDescription: 'CAO Metaal & Techniek 2026, artikel 74b\n\nDe Regeling Vervroegd Uittreden (RVU) stelt werknemers van 62 jaar en ouder in staat vervroegd uit te treden. De werkgever betaalt een aanvulling op de UWV-werkloosheidsuitkering zodat werknemers tot AOW-leeftijd minstens 80% van hun laatstverdiende loon behouden.',
    typeCode: 'EA710',
    initialVariant: 'found',
  },
  {
    id: 'generatiepact',
    title: 'Generatiepact 80-90-100',
    summary: 'Dit pact biedt flexibiliteit voor oudere werknemers en jongere medewerkers. Werknemers van 60 jaar kunnen op 80% salaris gaan werken, van 62 jaar op 90%, en vanaf 65 jaar op 100% dienstverband zonder pensioen tot de AOW-leeftijd.',
    origin: { source: 'cao-mt-2026', ref: 'art. 74a' },
    sourceDescription: 'CAO Metaal & Techniek 2026, artikel 74a\n\nHet Generatiepact 80-90-100 biedt flexibiliteit voor oudere werknemers. Werknemers van 60-62 jaar kunnen op 80% gaan werken, van 62-65 jaar op 90%, en vanaf 65 jaar op 100% dienstverband zonder pensioen tot AOW-leeftijd.',
    typeCode: 'EA711',
    initialVariant: 'found',
  },

  // ─── Type-B: 2 regelingen zonder bron ──────────────────────────
  {
    id: 'paww',
    title: 'PAWW (Privaat aanvullend WW)',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'EA854',
    initialVariant: 'not-found',
  },
  {
    id: 'pazw',
    title: 'PAZW (Privaat aanvullend ZW)',
    summary: 'Geen regeling aangetroffen in de aangeleverde documenten.',
    origin: null,
    typeCode: 'EA855',
    initialVariant: 'not-found',
  },
]
