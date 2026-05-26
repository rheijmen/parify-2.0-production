/**
 * Karim — fase-aware demo-data voor de Medewerker-springboard.
 *
 * Per (fase × sub-status) een snapshot. Niet elke combinatie hoeft
 * volledig uniek te zijn; sub-statussen die binnen één fase liggen
 * verschillen meestal in pill-tekst en activiteit-tail, niet in de
 * gehele pagina.
 */

import type { FaseId } from '@/lib/medewerker-lifecycle'

// ─── Identiteit ───────────────────────────────────────────────────

export const karim = {
  id: 'karim',
  voornaam: 'Karim',
  geboortedatum: '12-7-1989',
  functie: 'elektricien',
  klant: 'ABC Metaal',
  klantId: 'abc-metaal',
  uren: '38u/week',
} as const

// ─── Snapshot-types ───────────────────────────────────────────────

export type PlacementStatus = 'nog-niet' | 'wacht' | 'verwerkt' | 'actief' | 'afgesloten'

export interface DocStatus {
  type: 'AVP' | 'M-AVP' | 'Componentenwijzer' | 'Plaatsingsbevestiging' | 'TAP'
  versie?: string
  datum?: string
  pillLabel: 'Vastgesteld' | 'Getekend' | 'Gereed' | 'Geüpload' | 'Herkend' | 'Beschikbaar' | 'In voorbereiding' | 'Niet van toepassing'
}

export interface ActivityItem {
  date: string
  text: string
}

export interface DossierGroup {
  /** 'Parify Docs' of 'Uploads' */
  heading: string
  files: string[]
}

export interface PlacementCard {
  status: PlacementStatus
  /** Pill-tekst, sluit aan op `status` */
  pill: string
  /** Aanvullende regel onder de klantnaam */
  meta: string
}

export interface KarimSnapshot {
  /** Tekst onder de naam */
  identityLine: string
  placement: PlacementCard
  docs: DocStatus[]
  upcoming?: { date: string; text: string }
  activity: ActivityItem[]
  dossier: DossierGroup[]
  /** Korte uitleg-regel onder de fase-rij; helpt de demo-spreker */
  summary: string
}

// ─── Helpers ──────────────────────────────────────────────────────

const baseIdentity = '12-7-1989 · elektricien · ABC Metaal · 38u/week'

const dossierEmpty: DossierGroup[] = [
  { heading: 'Parify Docs · 1', files: ['ABC Metaal - AVP - 2026 - V1.0.pdf'] },
  { heading: 'Uploads · 1', files: ['CV - Karim.pdf'] },
]

const dossierFase1: DossierGroup[] = [
  {
    heading: 'Parify Docs · 2',
    files: [
      'ABC Metaal - AVP - 2026 - V1.0.pdf',
      'ABC Metaal - MAVP - Electricien - Karim - 28-01-2026 - V1.1.pdf',
    ],
  },
  { heading: 'Uploads · 1', files: ['CV - Karim.pdf'] },
]

const dossierFase1CW: DossierGroup[] = [
  {
    heading: 'Parify Docs · 3',
    files: [
      'ABC Metaal - AVP - 2026 - V1.0.pdf',
      'ABC Metaal - MAVP - Electricien - Karim - 28-01-2026 - V1.1.pdf',
      'ABC Metaal - CW - Electricien - Karim - 30-01-2026 - V1.0.xlsx',
    ],
  },
  { heading: 'Uploads · 1', files: ['CV - Karim.pdf'] },
]

const dossierFase2: DossierGroup[] = [
  {
    heading: 'Parify Docs · 3',
    files: [
      'ABC Metaal - AVP - 2026 - V1.0.pdf',
      'ABC Metaal - MAVP - Electricien - Karim - 28-01-2026 - V1.1.pdf',
      'ABC Metaal - CW - Electricien - Karim - 30-01-2026 - V1.0.xlsx',
    ],
  },
  {
    heading: 'Uploads · 2',
    files: [
      'CV - Karim.pdf',
      'Plaatsingsbevestiging - Karim - 30-01-2026.pdf',
    ],
  },
]

const dossierFase3Full: DossierGroup[] = [
  {
    heading: 'Parify Docs · 4',
    files: [
      'ABC Metaal - AVP - 2026 - V1.0.pdf',
      'ABC Metaal - MAVP - Electricien - Karim - 28-01-2026 - V1.1.pdf',
      'ABC Metaal - CW - Electricien - Karim - 30-01-2026 - V1.0.xlsx',
      'ABC Metaal - TAP - Electricien - Karim - 05-02-2026 - V1.0.pdf',
    ],
  },
  {
    heading: 'Uploads · 4',
    files: [
      'CV - Karim.pdf',
      'Plaatsingsbevestiging - Karim - 30-01-2026.pdf',
      'Arbeidsovereenkomst - Karim.pdf',
      'Beoordelingsrapport-Q1 - Karim - 12-04-2026.pdf',
    ],
  },
]

// ─── Snapshots per (fase × sub) ───────────────────────────────────

export const karimSnapshots: Record<FaseId, Record<string, KarimSnapshot>> = {
  // ── Fase 0: AVP-basis ────────────────────────────────────────────
  0: {
    'klantbreed': {
      identityLine: baseIdentity,
      summary: 'AVP geldt klantbreed. Voor Karim is er nog geen M-AVP en geen plaatsing.',
      placement: {
        status: 'nog-niet',
        pill: 'Geen plaatsing',
        meta: 'Karim is nog niet via Parify aan ABC Metaal gekoppeld.',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', pillLabel: 'In voorbereiding' },
        { type: 'Componentenwijzer', pillLabel: 'In voorbereiding' },
      ],
      activity: [
        { date: '10 mrt 2026', text: 'AVP getekend door Tonnie van Dijk (klant)' },
      ],
      dossier: dossierEmpty,
    },
    'basis-voor-mavp': {
      identityLine: baseIdentity,
      summary: 'AVP-basis is de bron voor de M-AVP die voor Karim gemaakt gaat worden.',
      placement: {
        status: 'nog-niet',
        pill: 'Geen plaatsing',
        meta: 'M-AVP-uitvraag wordt voorbereid.',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', pillLabel: 'In voorbereiding' },
        { type: 'Componentenwijzer', pillLabel: 'In voorbereiding' },
      ],
      upcoming: { date: '20 jan 2026', text: 'M-AVP voor Karim opstarten' },
      activity: [
        { date: '10 mrt 2026', text: 'AVP getekend door Tonnie van Dijk (klant)' },
      ],
      dossier: dossierEmpty,
    },
  },

  // ── Fase 1: M-AVP + CW vastgesteld ──────────────────────────────
  1: {
    'mavp-getekend': {
      identityLine: baseIdentity,
      summary: 'M-AVP voor Karim is getekend. Componentenwijzer wordt afgerond.',
      placement: {
        status: 'wacht',
        pill: 'Wacht op plaatsing',
        meta: 'Commercieel voorstel loopt buiten Parify.',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'Componentenwijzer', pillLabel: 'In voorbereiding' },
      ],
      activity: [
        { date: '28 jan 2026', text: 'M-AVP getekend door Tonnie (klant-tekening)' },
        { date: '10 mrt 2026', text: 'AVP getekend door Tonnie van Dijk (klant)' },
      ],
      dossier: dossierFase1,
    },
    'cw-gereed': {
      identityLine: baseIdentity,
      summary: 'M-AVP getekend en Componentenwijzer is gereed voor commerciële opvolging.',
      placement: {
        status: 'wacht',
        pill: 'Wacht op plaatsing',
        meta: 'Voorstel + akkoord buiten Parify; daarna upload plaatsingsbevestiging.',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'Componentenwijzer', versie: 'v1.0', datum: '30-1-2026', pillLabel: 'Gereed' },
      ],
      upcoming: { date: '12 feb 2026', text: 'Verwacht: plaatsingsbevestiging' },
      activity: [
        { date: '30 jan 2026', text: 'Componentenwijzer gegenereerd' },
        { date: '28 jan 2026', text: 'M-AVP getekend door Tonnie (klant-tekening)' },
        { date: '10 mrt 2026', text: 'AVP getekend door Tonnie van Dijk (klant)' },
      ],
      dossier: dossierFase1CW,
    },
  },

  // ── Fase 2: Plaatsing verwerkt ──────────────────────────────────
  2: {
    'bevestiging-geupload': {
      identityLine: baseIdentity,
      summary: 'AM heeft de plaatsingsbevestiging geüpload. Parify gaat de startdatum lezen.',
      placement: {
        status: 'verwerkt',
        pill: 'Plaatsing verwerkt',
        meta: 'Bevestiging staat in Parify; herkenning van startdatum loopt.',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'Componentenwijzer', versie: 'v1.0', datum: '30-1-2026', pillLabel: 'Gereed' },
      ],
      upcoming: { date: '1 feb 2026', text: 'Verwachte ingangsdatum plaatsing' },
      activity: [
        { date: '30 jan 2026', text: 'Plaatsingsbevestiging geüpload door Rik' },
        { date: '30 jan 2026', text: 'Componentenwijzer gegenereerd' },
        { date: '28 jan 2026', text: 'M-AVP getekend door Tonnie (klant-tekening)' },
        { date: '10 mrt 2026', text: 'AVP getekend door Tonnie van Dijk (klant)' },
      ],
      dossier: dossierFase2,
    },
    'startdatum-herkend': {
      identityLine: baseIdentity,
      summary: 'Parify heeft 1-2-2026 als ingangsdatum herkend. Plaatsing staat klaar voor activatie.',
      placement: {
        status: 'verwerkt',
        pill: 'Wacht op ingangsdatum',
        meta: 'Startdatum 1-2-2026 herkend · 38u/week · ABC Metaal',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'Componentenwijzer', versie: 'v1.0', datum: '30-1-2026', pillLabel: 'Gereed' },
      ],
      upcoming: { date: '1 feb 2026', text: 'Aankomend: plaatsing wordt actief' },
      activity: [
        { date: '30 jan 2026', text: 'Startdatum 1-2-2026 herkend uit plaatsingsbevestiging' },
        { date: '30 jan 2026', text: 'Plaatsingsbevestiging geüpload door Rik' },
        { date: '30 jan 2026', text: 'Componentenwijzer gegenereerd' },
        { date: '28 jan 2026', text: 'M-AVP getekend door Tonnie (klant-tekening)' },
        { date: '10 mrt 2026', text: 'AVP getekend door Tonnie van Dijk (klant)' },
      ],
      dossier: dossierFase2,
    },
  },

  // ── Fase 3: Actief geplaatst ────────────────────────────────────
  3: {
    'dossier-vindbaar': {
      identityLine: baseIdentity,
      summary: 'Karim is actief geplaatst sinds 1-2-2026. Het volledige dossier is vindbaar.',
      placement: {
        status: 'actief',
        pill: 'Actief',
        meta: '1-2-2026 — heden · 38u/week',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'Componentenwijzer', versie: 'v1.0', datum: '30-1-2026', pillLabel: 'Gereed' },
      ],
      upcoming: { date: '1 jun 2026', text: 'Aankomend: controleer of plaatsing nog actueel is' },
      activity: [
        { date: '12 apr 2026', text: 'Beoordelingsrapport ontvangen via Susanna · geüpload door Rik' },
        { date: '5 feb 2026', text: 'TAP gegenereerd door Marieke (TM) op verzoek Rik' },
        { date: '2 feb 2026', text: 'Arbeidsovereenkomst toegevoegd aan dossier' },
        { date: '1 feb 2026', text: 'Plaatsing actief, plaatsingsbevestiging verwerkt' },
        { date: '28 jan 2026', text: 'M-AVP getekend door Tonnie (klant-tekening)' },
      ],
      dossier: dossierFase3Full,
    },
    'tap-beschikbaar': {
      identityLine: baseIdentity,
      summary: 'TAP is beschikbaar in het dossier; AM kan opnieuw aanvragen via Team Manager.',
      placement: {
        status: 'actief',
        pill: 'Actief',
        meta: '1-2-2026 — heden · 38u/week',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'TAP', versie: 'v1.0', datum: '5-2-2026', pillLabel: 'Beschikbaar' },
      ],
      activity: [
        { date: '12 apr 2026', text: 'Beoordelingsrapport ontvangen via Susanna · geüpload door Rik' },
        { date: '5 feb 2026', text: 'TAP gegenereerd door Marieke (TM) op verzoek Rik' },
        { date: '2 feb 2026', text: 'Arbeidsovereenkomst toegevoegd aan dossier' },
        { date: '1 feb 2026', text: 'Plaatsing actief, plaatsingsbevestiging verwerkt' },
      ],
      dossier: dossierFase3Full,
    },
  },

  // ── Fase 4: Uitdienst / gesloten ────────────────────────────────
  4: {
    'uitdienst-extern': {
      identityLine: baseIdentity,
      summary: 'Uitdienstmelding is in het externe HR-systeem verwerkt; plaatsing nog actief in Parify.',
      placement: {
        status: 'actief',
        pill: 'Uitdienst extern',
        meta: 'Plaatsing nog actief in Parify · uitdienstdatum: 30-9-2026',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'TAP', versie: 'v1.0', datum: '5-2-2026', pillLabel: 'Beschikbaar' },
      ],
      upcoming: { date: '30 sep 2026', text: 'Plaatsing afsluiten in Parify' },
      activity: [
        { date: '15 sep 2026', text: 'Uitdienstmelding ontvangen via Susanna' },
        { date: '12 apr 2026', text: 'Beoordelingsrapport ontvangen via Susanna · geüpload door Rik' },
        { date: '5 feb 2026', text: 'TAP gegenereerd door Marieke (TM) op verzoek Rik' },
        { date: '1 feb 2026', text: 'Plaatsing actief, plaatsingsbevestiging verwerkt' },
      ],
      dossier: dossierFase3Full,
    },
    'plaatsing-uit': {
      identityLine: baseIdentity + ' · uitdienst per 30-9-2026',
      summary: 'Plaatsing is afgesloten in Parify. Dossier blijft beschikbaar voor naslag.',
      placement: {
        status: 'afgesloten',
        pill: 'Plaatsing afgesloten',
        meta: '1-2-2026 — 30-9-2026 · 38u/week',
      },
      docs: [
        { type: 'AVP', versie: 'v1.0', datum: '10-3-2026', pillLabel: 'Getekend' },
        { type: 'M-AVP', versie: 'v1.1', datum: '28-1-2026', pillLabel: 'Getekend' },
        { type: 'TAP', versie: 'v1.0', datum: '5-2-2026', pillLabel: 'Beschikbaar' },
      ],
      activity: [
        { date: '30 sep 2026', text: 'Plaatsing afgesloten in Parify' },
        { date: '15 sep 2026', text: 'Uitdienstmelding ontvangen via Susanna' },
        { date: '12 apr 2026', text: 'Beoordelingsrapport ontvangen via Susanna · geüpload door Rik' },
        { date: '5 feb 2026', text: 'TAP gegenereerd door Marieke (TM) op verzoek Rik' },
        { date: '1 feb 2026', text: 'Plaatsing actief, plaatsingsbevestiging verwerkt' },
      ],
      dossier: dossierFase3Full,
    },
  },
}
