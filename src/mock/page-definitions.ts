import type { SmartFormField, PageState } from '@/types/smart-form'
import { smartFormFiller, smartFormSigner } from './smart-form-persons'

/**
 * Seed-data voor de 16 Smart Form-pages.
 *
 * Per page geven we een titel + de initiële fields. Die fields hebben
 * elk een status (`prefilled` als bron beschikbaar, `gap` als ze
 * ontbraken in de v1.1 upload, `unset` als de vraag nog gesteld moet
 * worden).
 *
 * De volledige inhoud per page wordt in prompts 01–16 ingevuld; hier
 * staat genoeg om de wizard te kunnen seeden en navigeren.
 */
export interface PageDefinition {
  id: number
  title: string
  fields: SmartFormField[]
}

export const pageDefinitions: PageDefinition[] = [
  {
    // Stap 1 — "Algemeen" — drie secties:
    //
    //   A. Arbeidsvoorwaardenregeling: naam + geldigheid van deze
    //      AVP. Stelt het document zelf vast voordat we de inhoud
    //      gaan invullen.
    //   B. Opdrachtgever: bedrijfsidentificatie + read-only verwijzing
    //      naar de CAO die in G&A stap 5 al is bevestigd.
    //   C. Contactpersoon & ondertekenen: read-only Susanna-card met
    //      een "wijzig in voorbereiding"-link, plus de tekenaar-keuze
    //      (zelf of een collega).
    //
    // Pre-fill voor de bedrijfsvelden komt uit de KvK-extract die in
    // de Gather & Analyze-fase is opgehaald; de origin-chip opent op
    // klik het bestaande slide-over met het uittreksel-snippet.
    id: 1,
    title: 'Algemeen',
    fields: [
      // ── Sectie A — Arbeidsvoorwaardenregeling ──────────────────────
      {
        id: 'p1.avrName',
        pageId: 1,
        status: 'prefilled',
        value: 'ABC Metaal - AVP - 2026-08-01 - v.1',
      },
      {
        id: 'p1.avrValidFrom',
        pageId: 1,
        status: 'prefilled',
        value: '2026-08-01',
      },
      {
        id: 'p1.avrValidUntil',
        pageId: 1,
        status: 'prefilled',
        value: '2026-12-31',
      },

      // ── Sectie B — Opdrachtgever ────────────────────────────────────
      {
        id: 'p1.companyName',
        pageId: 1,
        status: 'prefilled',
        value: 'ABC Metaal B.V.',
        origin: { source: 'kvk-extract', ref: 'bedrijf' },
      },
      {
        id: 'p1.companyKvk',
        pageId: 1,
        status: 'prefilled',
        value: '12345678',
        origin: { source: 'kvk-extract', ref: 'bedrijf' },
      },
      {
        id: 'p1.companyIdType',
        pageId: 1,
        status: 'prefilled',
        value: 'KvK',
      },
      {
        id: 'p1.companySector',
        pageId: 1,
        status: 'prefilled',
        value: 'Metaalverwerking',
        origin: { source: 'kvk-extract', ref: 'bedrijf' },
      },

      // ── Sectie C-1 — Klantcontactpersoon (Susanna, read-only) ──────
      {
        id: 'p1.contactName',
        pageId: 1,
        status: 'prefilled',
        value: smartFormFiller.name,
        origin: { source: 'sugb-v11-upload', ref: '§1.1' },
      },
      {
        id: 'p1.contactEmail',
        pageId: 1,
        status: 'prefilled',
        value: smartFormFiller.email,
        origin: { source: 'sugb-v11-upload', ref: '§1.1' },
      },
      {
        id: 'p1.contactJobTitle',
        pageId: 1,
        status: 'prefilled',
        value: smartFormFiller.jobTitle,
        origin: { source: 'sugb-v11-upload', ref: '§1.1' },
      },
      {
        id: 'p1.contactPhone',
        pageId: 1,
        status: 'prefilled',
        value: smartFormFiller.phone ?? '',
        origin: { source: 'sugb-v11-upload', ref: '§1.1' },
      },

      // ── Sectie C-2 — Tekenaar (Tonnie placeholder) ──────────────────
      {
        id: 'p1.signerName',
        pageId: 1,
        status: 'prefilled',
        value: smartFormSigner.name,
        origin: { source: 'sugb-v11-upload', ref: '§1.1' },
      },
      {
        id: 'p1.signerEmail',
        pageId: 1,
        status: 'prefilled',
        value: smartFormSigner.email,
        origin: { source: 'sugb-v11-upload', ref: '§1.1' },
      },
      {
        id: 'p1.signerJobTitle',
        pageId: 1,
        status: 'prefilled',
        value: smartFormSigner.jobTitle,
        origin: { source: 'sugb-v11-upload', ref: '§1.1' },
      },
    ],
  },
  {
    // Stap 2 — "Functies & dienstverbanden"
    // Arbeidsduur & dienstverband-typen: standaardweekuren,
    // deeltijd-toelaatbaarheid, werkweek-variant en welke contractvormen ABC kent.
    id: 2,
    title: 'Functies & dienstverbanden',
    fields: [
      // ── Sectie A — Arbeidsduur & dienstverband ───────────────────
      {
        id: 'p2.weeklyHours',
        pageId: 2,
        status: 'prefilled',
        value: '38',
        origin: { source: 'cao-mt-2026', ref: 'art. 4' },
      },
      {
        id: 'p2.partTime',
        pageId: 2,
        status: 'prefilled',
        value: 'Ja',
        origin: { source: 'handboek-abc-2025', ref: '§2.2' },
      },
      {
        id: 'p2.workWeekVariant',
        pageId: 2,
        status: 'prefilled',
        value: '5-daags',
        origin: { source: 'handboek-abc-2025', ref: '§2.1' },
      },
      {
        id: 'p2.contractTypes',
        pageId: 2,
        status: 'prefilled',
        value: ['Vast', 'Tijdelijk'],
        origin: { source: 'handboek-abc-2025', ref: '§2.1' },
      },
    ],
  },
  {
    // Stap 3 — "Salaris"
    id: 3,
    title: 'Salaris',
    fields: [
      {
        id: 'p3.rekenmethodiek',
        pageId: 3,
        status: 'unset',
        value: '',
      },
      {
        id: 'p3.periodiekeVerhoging',
        pageId: 3,
        status: 'prefilled',
        value: 'Jaarlijks per 1 januari',
        origin: { source: 'cao-mt-2026', ref: 'art. 31' },
      },
      {
        id: 'p3.caoLoonsverhoging',
        pageId: 3,
        status: 'prefilled',
        value: 'Conform CAO M&T 2026 — +3,2% per 1 jul 2026',
        origin: { source: 'cao-mt-2026', ref: 'art. 32' },
      },
      {
        id: 'p3.beoordelingsverhoging',
        pageId: 3,
        status: 'prefilled',
        value: 'Op basis van jaarlijks beoordelingsgesprek',
        origin: { source: 'handboek-abc-2025', ref: '§3.4' },
      },
    ],
  },
  // Stap 4 — "Functie-toewijzing": koppelt de ABC-functies (uit p2)
  // aan CAO-groepen + starttredes. De mapping-status leeft in
  // `store.functionMapping`, daarom blijft `fields[]` leeg.
  { id: 4, title: 'Functie-toewijzing', fields: [] },
  {
    // Stap 5 — "Roosters"
    // Aparte blokken per roostertype: Dagdienst, Tweeploegendienst,
    // Volcontinudienst, Consignatiedienst. Elk blok heeft eigen
    // Wijzig/Bevestig/Niet-van-toepassing-knoppen.
    id: 5,
    title: 'Roosters',
    fields: [
      {
        id: 'p4.roosterDagdienst',
        pageId: 5,
        status: 'prefilled',
        value: 'Maandag t/m vrijdag, vaste werktijden tussen 06:00 en 18:00',
        origin: { source: 'cao-mt-2026', ref: 'art. 10' },
      },
      {
        id: 'p4.roosterTweeploeg',
        pageId: 5,
        status: 'prefilled',
        value: 'Wisseldienst ochtend/middag of middag/avond, 88 ADV-uren per jaar',
        origin: { source: 'cao-mt-2026', ref: 'art. 11' },
      },
      {
        id: 'p4.roosterVolcontinue',
        pageId: 5,
        status: 'prefilled',
        value: 'Vijfploegensysteem 24/7, 76 ADV-uren per jaar verwerkt in rooster',
        origin: { source: 'cao-mt-2026', ref: 'art. 12' },
      },
      {
        id: 'p4.roosterConsignatie',
        pageId: 5,
        status: 'unset',
        value: '',
        origin: { source: 'cao-mt-2026', ref: 'art. 18' },
      },
      {
        id: 'p4.impactOverwerk',
        pageId: 5,
        status: 'prefilled',
        value: 'ADV-uren, ploegentoeslag, consignatievergoedingen bepaald per roostertype',
        origin: { source: 'cao-mt-2026', ref: 'art. 15 & 18' },
      },
    ],
  },
  {
    // Stap 6 — "Verlof & Vakanties"
    id: 6,
    title: 'Verlof & Vakanties',
    fields: [
      {
        id: 'p6.vakantiedagen',
        pageId: 6,
        status: 'prefilled',
        value: '25',
        origin: { source: 'handboek-abc-2025', ref: '§2.2.1' },
      },
      {
        id: 'p6.leeftijdsExtra',
        pageId: 6,
        status: 'prefilled',
        value: 'Conform CAO art. 51',
        origin: { source: 'cao-mt-2026', ref: 'art. 51' },
      },
      {
        id: 'p6.vervaltermijn',
        pageId: 6,
        status: 'prefilled',
        value: '5 jaar (CAO)',
        origin: { source: 'cao-mt-2026', ref: 'art. 58' },
      },
      {
        id: 'p6.adv',
        pageId: 6,
        status: 'prefilled',
        value: 'Conform CAO art. 18a',
        origin: { source: 'cao-mt-2026', ref: 'art. 18a' },
      },
      {
        id: 'p6.advUitbetaling',
        pageId: 6,
        status: 'prefilled',
        value: 'In tijd',
        origin: { source: 'handboek-abc-2025', ref: '§2.2.2' },
      },
      {
        id: 'p6.collectieveSluiting',
        pageId: 6,
        status: 'prefilled',
        value: 'Ja',
        origin: { source: 'handboek-abc-2025', ref: '§2.2.1' },
      },
    ],
  },
  {
    // Stap 7 — "Toeslagen"
    id: 7,
    title: 'Toeslagen',
    fields: [
      {
        id: 'p7.cumulationRule',
        pageId: 7,
        status: 'prefilled',
        value: '__not-found__',
      },
      {
        id: 'p7.paidBreaks',
        pageId: 7,
        status: 'prefilled',
        value: '__not-found__',
      },
    ],
  },
  // Stap 8 — "Vergoedingen"
  { id: 8, title: 'Vergoedingen', fields: [] },
  // Stap 9 — "Bijzondere uitkeringen"
  { id: 9, title: 'Bijzondere uitkeringen', fields: [] },
  {
    // Stap 10 — "Loondoorbetaling bij ziekte"
    id: 10,
    title: 'Loondoorbetaling bij ziekte',
    fields: [
      {
        id: 'p10.ziektejaar1Pct',
        pageId: 10,
        status: 'prefilled',
        value: '100',
        origin: { source: 'handboek-abc-2025', ref: '§3.3' },
      },
      {
        id: 'p10.ziektejaar2Pct',
        pageId: 10,
        status: 'prefilled',
        value: '70',
        origin: { source: 'cao-mt-2026', ref: 'art. 67' },
      },
      {
        id: 'p10.wachtdagen',
        pageId: 10,
        status: 'prefilled',
        value: '1, vanaf 3e ziekmelding',
        origin: { source: 'cao-mt-2026', ref: 'art. 67' },
      },
      {
        id: 'p10.compensatieWachtdag',
        pageId: 10,
        status: 'unset',
        value: 'Geen compensatie',
      },
    ],
  },
  {
    // Stap 11 — "Individueel keuze budget"
    id: 11,
    title: 'Individueel keuze budget',
    fields: [
      {
        id: 'p11.heeftIkb',
        pageId: 11,
        status: 'prefilled',
        value: 'Nee, niet van toepassing',
      },
      {
        id: 'p11.bedrag',
        pageId: 11,
        status: 'unset',
        value: '',
      },
      {
        id: 'p11.unit',
        pageId: 11,
        status: 'unset',
        value: 'euro',
      },
      {
        id: 'p11.componenten',
        pageId: 11,
        status: 'unset',
        value: '',
      },
      {
        id: 'p11.frequentie',
        pageId: 11,
        status: 'unset',
        value: 'Maandelijks',
      },
    ],
  },
  {
    // Stap 12 — "Pensioen"
    id: 12,
    title: 'Pensioen',
    fields: [
      {
        id: 'p12.werkgeverspremie',
        pageId: 12,
        status: 'prefilled',
        value: '21,55',
        origin: { source: 'pmt-reglement-2026', ref: 'art. 11' },
      },
      {
        id: 'p12.werknemerspremie',
        pageId: 12,
        status: 'prefilled',
        value: '7,15',
        origin: { source: 'pmt-reglement-2026', ref: 'art. 11' },
      },
      {
        id: 'p12.franchise',
        pageId: 12,
        status: 'prefilled',
        value: '17.545',
        origin: { source: 'pmt-reglement-2026', ref: 'art. 8' },
      },
      {
        id: 'p12.maxLoon',
        pageId: 12,
        status: 'prefilled',
        value: '137.800',
        origin: { source: 'pmt-reglement-2026', ref: 'art. 7' },
      },
      {
        id: 'p12.leeftijdsAfhankelijk',
        pageId: 12,
        status: 'prefilled',
        value: 'Nee, vlakke premie',
      },
      {
        id: 'p12.gemPensioendruk',
        pageId: 12,
        status: 'unset',
        value: '',
      },
    ],
  },
  // Stap 13 — "Duurzaam werken en leven"
  { id: 13, title: 'Duurzaam werken en leven', fields: [] },
  // Stap 14 — "Overige regelingen"
  { id: 14, title: 'Overige regelingen', fields: [] },
  // Stap 15 — "Grondslagen"
  { id: 15, title: 'Grondslagen', fields: [] },
]

/**
 * Velden die in de seed `unset` staan, maar conditioneel verborgen
 * zijn zolang een gerelateerd boolean-veld op de "negatieve" default
 * staat. Ze horen niet in de initiële `openItemIds` te zitten —
 * anders toont de wizard-sidebar een teller die wijst op werk dat de
 * gebruiker nooit hoeft te doen.
 *
 * De page-componenten (`SmartFormPage12`, `SmartFormPage13`) voegen
 * deze ids runtime toe aan `openItemIds` zodra de bool naar "Ja"
 * gaat, en halen ze weer weg bij terug-schakelen naar "Nee". Dat
 * houdt de sidebar-badge in sync met wat daadwerkelijk zichtbaar is.
 */
const CONDITIONAL_FIELD_IDS = new Set<string>([
  // p11 — sectie B (alleen relevant als heeftIkb === "Ja")
  'p11.bedrag',
  'p11.unit',
  'p11.componenten',
  'p11.frequentie',
  // p12 — alleen relevant als leeftijdsAfhankelijk === "Ja, leeftijdsafhankelijk"
  'p12.gemPensioendruk',
])

/** Genereer initiële PageState[] op basis van de definities. */
export function buildInitialPages(): PageState[] {
  return pageDefinitions.map((p) => ({
    id: p.id,
    title: p.title,
    status: 'unseen' as const,
    openItemIds: p.fields
      .filter((f) => f.status === 'gap' || f.status === 'unset')
      .filter((f) => !CONDITIONAL_FIELD_IDS.has(f.id))
      .map((f) => f.id),
  }))
}

/** Genereer een vlakke fields-map voor de store. */
export function buildInitialFields(): Record<string, SmartFormField> {
  const out: Record<string, SmartFormField> = {}
  for (const p of pageDefinitions) {
    for (const f of p.fields) {
      out[f.id] = { ...f }
    }
  }
  return out
}
