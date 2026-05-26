import type { AnalyzedDocument, DocumentCategory, AnalysisStatus, DetectedInfo, SugbVersion, CaoMatch } from '@/types/domain'

export const knownCaos: string[] = [
  'Metaal & Techniek (2025-2026)',
  'Bouwnijverheid (2025-2026)',
  'Groothandel (2025-2026)',
  'Detailhandel (2025-2026)',
  'Zorg & Welzijn (2025-2026)',
  'Horeca (2025-2026)',
  'Transport & Logistiek (2025-2026)',
  'IT (2025-2026)',
]

export const allDocumentTypes: string[] = [
  'SUGB Formulier',
  'CAO',
  'Personeelshandboek',
  'Salaristabel',
  'Functieprofiel',
  'Pensioenregeling',
  'Leaseregeling',
  'Thuiswerkregeling',
  'Mobiliteitsregeling',
  'Vitaliteitsbudget',
  'Bonusregeling',
  'Aandelenplan',
  'Beloningsbeleid',
  'Commissieregeling',
  'Onderwijsregeling',
  'Evaluatieverslag',
  'Leasecontract',
  'Arbeidsovereenkomst',
  'Plaatsingsbevestiging',
  'Overig',
]

function detectFileFormat(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
  const formatMap: Record<string, string> = {
    pdf: 'PDF',
    xlsx: 'Excel',
    xls: 'Excel',
    docx: 'Word',
    doc: 'Word',
    jpg: 'Afbeelding (OCR)',
    jpeg: 'Afbeelding (OCR)',
    png: 'Afbeelding (OCR)',
    tiff: 'Afbeelding (OCR)',
    tif: 'Afbeelding (OCR)',
    json: 'JSON',
    txt: 'Tekst',
    csv: 'CSV',
    pptx: 'PowerPoint',
    ppt: 'PowerPoint',
  }
  return formatMap[ext] ?? 'Onbekend'
}

function randomFileSize(): string {
  const sizes = ['124 KB', '256 KB', '512 KB', '1.2 MB', '2.4 MB', '845 KB', '378 KB', '1.8 MB']
  return sizes[Math.floor(Math.random() * sizes.length)]
}

interface AnalysisRule {
  pattern: RegExp
  type: string
  category: DocumentCategory
  analysisStatus: AnalysisStatus
  version?: string
  validFrom?: string
  validUntil?: string
  caoReference?: string
  detectedInfo: DetectedInfo[]
  linkedTo?: string
}

const analysisRules: AnalysisRule[] = [
  {
    pattern: /sugb/i,
    type: 'SUGB Formulier',
    category: 'bron',
    analysisStatus: 'classified',
    version: 'v2.0',
    validFrom: '2025-01-01',
    validUntil: '2026-12-31',
    caoReference: 'Metaal & Techniek (2025-2026)',
    detectedInfo: [
      { label: 'CAO verwijzing', value: 'Metaal & Techniek (2025-2026)', source: 'pagina 1' },
      { label: 'Vakantietoeslag', value: '8%', source: 'artikel 3.2' },
      { label: 'Pensioenregeling', value: 'StiPP Basis', source: 'artikel 5.1' },
      { label: 'Ploegentoeslag', value: '15%', source: 'artikel 4.3' },
    ],
    linkedTo: 'Metaal & Techniek (2025-2026)',
  },
  {
    pattern: /salaris|loon|schaal/i,
    type: 'Salaristabel',
    category: 'structuur',
    analysisStatus: 'needs-classification',
    detectedInfo: [
      { label: 'Schalen', value: '12 schalen', source: 'tabel 1' },
      { label: 'Tredes', value: '10 tredes', source: 'tabel 1' },
    ],
    linkedTo: '',
  },
  {
    pattern: /cao/i,
    type: 'CAO',
    category: 'bron',
    analysisStatus: 'classified',
    validFrom: '2025-01-01',
    validUntil: '2026-12-31',
    caoReference: 'Metaal & Techniek (2025-2026)',
    detectedInfo: [
      { label: 'CAO naam', value: 'Metaal & Techniek', source: 'voorblad' },
    ],
    linkedTo: 'Metaal & Techniek (2025-2026)',
  },
  {
    pattern: /pensioen/i,
    type: 'Pensioenregeling',
    category: 'regeling',
    analysisStatus: 'classified',
    validFrom: '2024-01-01',
    validUntil: '2027-01-01',
    detectedInfo: [
      { label: 'Uitvoerder', value: 'StiPP', source: 'pagina 2' },
      { label: 'Regeling', value: 'Basis', source: 'pagina 2' },
      { label: 'Bijdrage', value: '4%', source: 'artikel 2.1' },
    ],
    linkedTo: '',
  },
  {
    pattern: /handboek|personeel/i,
    type: 'Personeelshandboek',
    category: 'bron',
    analysisStatus: 'classified',
    detectedInfo: [
      { label: 'Hoofdstukken', value: '12 hoofdstukken', source: 'inhoudsopgave' },
      { label: 'Bijlagen', value: 'Bijlage A, Bijlage B', source: 'pagina 84' },
    ],
    linkedTo: '',
  },
  {
    pattern: /evaluatie/i,
    type: 'Evaluatieverslag',
    category: 'individueel',
    analysisStatus: 'classified',
    detectedInfo: [],
    linkedTo: '',
  },
  {
    pattern: /lease/i,
    type: 'Leasecontract',
    category: 'individueel',
    analysisStatus: 'classified',
    detectedInfo: [],
    linkedTo: '',
  },
  {
    pattern: /functie/i,
    type: 'Functieprofiel',
    category: 'structuur',
    analysisStatus: 'classified',
    detectedInfo: [],
    linkedTo: '',
  },
  {
    pattern: /thuiswerk/i,
    type: 'Thuiswerkregeling',
    category: 'regeling',
    analysisStatus: 'classified',
    detectedInfo: [],
    linkedTo: '',
  },
  {
    pattern: /bonus/i,
    type: 'Bonusregeling',
    category: 'regeling',
    analysisStatus: 'classified',
    detectedInfo: [],
    linkedTo: '',
  },
  {
    pattern: /mobiliteit/i,
    type: 'Mobiliteitsregeling',
    category: 'regeling',
    analysisStatus: 'classified',
    detectedInfo: [],
    linkedTo: '',
  },
]

export function analyzeFileName(fileName: string): Omit<AnalyzedDocument, 'id' | 'uploadDate'> {
  const fileFormat = detectFileFormat(fileName)
  const fileSize = randomFileSize()

  for (const rule of analysisRules) {
    if (rule.pattern.test(fileName)) {
      return {
        fileName,
        fileSize,
        fileFormat,
        type: rule.type,
        category: rule.category,
        analysisStatus: rule.analysisStatus,
        version: rule.version,
        validFrom: rule.validFrom,
        validUntil: rule.validUntil,
        caoReference: rule.caoReference,
        detectedInfo: rule.detectedInfo,
        linkedTo: rule.linkedTo ?? '',
      }
    }
  }

  // No match — unknown, needs classification
  return {
    fileName,
    fileSize,
    fileFormat,
    type: 'Overig',
    category: 'onbekend',
    analysisStatus: 'needs-classification',
    detectedInfo: [],
    linkedTo: '',
  }
}

// --- Smart Document Analyse Flow ---

export const knownPensions: string[] = [
  'ABP (overheid & onderwijs)',
  'PFZW (zorg & welzijn)',
  'PMT (metaal & techniek)',
  'PME (metaal & elektrotechniek)',
  'Bpf Bouw',
  'StiPP (uitzendbranche basis)',
  'StiPP Plus (uitzendbranche plus)',
]

export function analyzeSugbVersion(fileName: string): SugbVersion {
  const lower = fileName.toLowerCase()
  if (lower.includes('sugb') || lower.includes('standaard-uitvraag') || lower.includes('uitvraag')) {
    if (lower.endsWith('.json')) return 'v2-web'
    return 'v1-pdf'
  }
  return 'unknown'
}

export function detectCaoFromSugb(_fileName: string): CaoMatch | null {
  return {
    id: 'cao-metaal',
    name: 'Metaal & Techniek (2025-2026)',
    validFrom: '2025-01-01',
    validUntil: '2026-12-31',
    source: 'sugb-detected',
  }
}

export function detectPensionUploaded(documents: { type: string }[]): boolean {
  return documents.some(d => d.type.toLowerCase().includes('pensioen'))
}
