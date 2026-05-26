/**
 * Mapping tussen ABC Metaal-functies en de Parify-suggesties uit de
 * CAO M&T 2026.
 *
 * Wordt gebruikt op p5 ("Beloning & salaristabellen") om per ABC-
 * functie een suggestie te tonen die de gebruiker kan bevestigen of
 * overschrijven. De lijst sluit aan op de functies in p3.
 */

/** CAO M&T groep-codes — letter is het human-label, cijfer wordt
 *  intern gebruikt als sortable key. `BUITEN-CAO` is een speciale
 *  optie voor functies die niet onder de CAO vallen. */
export const CAO_GROUPS = [
  { value: 'A/2', label: 'A — schaal 2' },
  { value: 'B/3', label: 'B — schaal 3' },
  { value: 'C/4', label: 'C — schaal 4' },
  { value: 'D/5', label: 'D — schaal 5' },
  { value: 'E/6', label: 'E — schaal 6' },
  { value: 'F/7', label: 'F — schaal 7' },
  { value: 'G/8', label: 'G — schaal 8' },
  { value: 'H/9', label: 'H — schaal 9' },
  { value: 'I/10', label: 'I — schaal 10' },
  { value: 'J/11', label: 'J — schaal 11' },
  { value: 'BUITEN-CAO', label: 'Buiten CAO' },
  { value: 'NVT', label: 'Niet van toepassing' },
]

export interface FunctionSuggestion {
  /** Functie zoals die voorkomt in het ABC-handboek (zie p3). */
  abcFunction: string
  /** Standaard-CAO-groep (`G/8`-formaat). */
  caoGroup: string
  /** Standaard-trede (bv. "Functiejaren 0"). */
  startStep: string
  /** Confidence 0..100 — wordt getoond in de "Suggested by Parify"-pill. */
  confidence: number
  /** Korte uitleg voor de tooltip / source-slide-over. */
  rationale: string
}

/**
 * Suggesties voor de 7 ABC-functies. Het patroon volgt de fuzzy-match
 * tussen functietitel en CAO-functiegroep-omschrijving.
 */
export const FUNCTION_MAPPING_SUGGESTIONS: FunctionSuggestion[] = [
  {
    abcFunction: 'Service Monteur',
    caoGroup: 'G/8',
    startStep: 'Functiejaren 0',
    confidence: 82,
    rationale: 'Vakgericht onderhoudswerk met certificering, MBO-3/4.',
  },
  {
    abcFunction: 'Projectleider',
    caoGroup: 'I/10',
    startStep: 'Functiejaren 0',
    confidence: 88,
    rationale: 'Coördinatie van projecten, klantcontact, HBO-niveau.',
  },
  {
    abcFunction: 'Werkvoorbereider',
    caoGroup: 'H/9',
    startStep: 'Functiejaren 0',
    confidence: 91,
    rationale: 'Voorbereiden van productieprocessen, MBO-4/HBO.',
  },
  {
    abcFunction: 'Planner',
    caoGroup: 'G/8',
    startStep: 'Functiejaren 0',
    confidence: 76,
    rationale: 'Werkverdeling en capaciteitsplanning, MBO-4.',
  },
  {
    abcFunction: 'Leidinggevende',
    caoGroup: 'I/10',
    startStep: 'Functiejaren 0',
    confidence: 84,
    rationale: 'Aansturen van team van 5–10 monteurs.',
  },
  {
    abcFunction: 'HR-manager',
    caoGroup: 'BUITEN-CAO',
    startStep: '—',
    confidence: 65,
    rationale: 'Stafmedewerker; meestal buiten CAO of in eigen schaal.',
  },
  {
    abcFunction: 'Eigenaar / Algemeen Directeur',
    caoGroup: 'BUITEN-CAO',
    startStep: '—',
    confidence: 99,
    rationale: 'DGA / Algemeen Directeur — valt nooit onder de CAO.',
  },
]
