import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { AnalyzedDocument, AnalysisFlowState, CaoMatch, DocumentCategory, DossierConcept, SugbAnalysis } from '@/types/domain'
import { analyzeFileName, analyzeSugbVersion, detectCaoFromSugb, detectPensionUploaded } from '@/mock/document-analysis'

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function nowIso(): string {
  return new Date().toISOString()
}

export const useDocumentEngineStore = defineStore('documentEngine', () => {
  const currentDossier = ref<DossierConcept | null>(null)

  // Computed

  const documents = computed<AnalyzedDocument[]>(() => currentDossier.value?.documents ?? [])

  const classifiedCount = computed<number>(() =>
    documents.value.filter(d => d.analysisStatus === 'classified').length
  )

  const totalCount = computed<number>(() => documents.value.length)

  const allClassified = computed<boolean>(
    () => totalCount.value > 0 && classifiedCount.value === totalCount.value
  )

  const needsClassification = computed<AnalyzedDocument[]>(() =>
    documents.value.filter(d => d.analysisStatus === 'needs-classification')
  )

  const detectedInfoSummary = computed(() =>
    documents.value.flatMap(d =>
      d.detectedInfo.map(info => ({ ...info, documentId: d.id, documentName: d.fileName }))
    )
  )

  // Actions

  function initDossier(customerId: string): void {
    currentDossier.value = {
      id: generateId(),
      customerId,
      status: 'concept',
      documents: [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
  }

  function addDocument(fileName: string): AnalyzedDocument {
    if (!currentDossier.value) {
      throw new Error('No active dossier. Call initDossier first.')
    }

    const analysis = analyzeFileName(fileName)
    const doc: AnalyzedDocument = {
      ...analysis,
      id: generateId(),
      uploadDate: nowIso(),
    }

    currentDossier.value.documents.push(doc)
    currentDossier.value.updatedAt = nowIso()

    return doc
  }

  function removeDocument(docId: string): void {
    if (!currentDossier.value) return
    const index = currentDossier.value.documents.findIndex(d => d.id === docId)
    if (index !== -1) {
      currentDossier.value.documents.splice(index, 1)
      currentDossier.value.updatedAt = nowIso()
    }
  }

  function updateDocument(docId: string, updates: Partial<AnalyzedDocument>): void {
    if (!currentDossier.value) return
    const doc = currentDossier.value.documents.find(d => d.id === docId)
    if (doc) {
      Object.assign(doc, updates)
      currentDossier.value.updatedAt = nowIso()
    }
  }

  function classifyDocument(
    docId: string,
    type: string,
    category: DocumentCategory,
    linkedTo: string
  ): void {
    updateDocument(docId, {
      type,
      category,
      linkedTo,
      analysisStatus: 'classified',
    })
  }

  function setReminder(reminderAt: string): void {
    if (!currentDossier.value) return
    currentDossier.value.reminderAt = reminderAt
    currentDossier.value.updatedAt = nowIso()
  }

  function completeDossier(): void {
    if (!currentDossier.value) return
    currentDossier.value.status = 'compleet'
    currentDossier.value.updatedAt = nowIso()
  }

  function getContextSuggestion(
    doc: AnalyzedDocument,
    hasActiveAvp: boolean,
    hasSignedAvp: boolean
  ): {
    suggestion: string
    primaryAction: { label: string }
    secondaryAction?: { label: string }
    impactLevel?: 'minor' | 'major'
    showEmployeeSelect: boolean
  } {
    // SUGB → start uitvraag
    if (doc.type === 'SUGB Formulier' || doc.category === 'bron' && doc.type.includes('SUGB')) {
      return {
        suggestion: 'Wilt u een nieuwe arbeidsvoorwaarden uitvraag starten?',
        primaryAction: { label: 'Start uitvraag' },
        showEmployeeSelect: false,
      }
    }

    // Bron or structuur + active AVP → add to existing uitvraag
    if ((doc.category === 'bron' || doc.category === 'structuur') && hasActiveAvp) {
      return {
        suggestion: 'Er is een lopende uitvraag. Toevoegen?',
        primaryAction: { label: 'Toevoegen aan uitvraag' },
        showEmployeeSelect: false,
      }
    }

    // Bron or structuur + signed AVP → impact analysis
    if ((doc.category === 'bron' || doc.category === 'structuur') && hasSignedAvp) {
      const impactLevel: 'minor' | 'major' = doc.category === 'structuur' ? 'major' : 'minor'
      return {
        suggestion: 'Dit document kan impact hebben op een getekende AVP. Start een hertoetsing om te controleren.',
        primaryAction: { label: 'Start hertoetsing AVP' },
        impactLevel,
        showEmployeeSelect: false,
      }
    }

    // Individueel → link to employee
    if (doc.category === 'individueel') {
      return {
        suggestion: 'Persoonlijk document. Koppel aan medewerker.',
        primaryAction: { label: 'Opslaan bij medewerker' },
        showEmployeeSelect: true,
      }
    }

    // Default → save to dossier
    return {
      suggestion: 'Opslaan in dossiercentrum.',
      primaryAction: { label: 'Opslaan in dossier' },
      showEmployeeSelect: false,
    }
  }

  // --- Analysis Flow ---

  const analysisFlow = ref<AnalysisFlowState>({
    sugbAnalysis: null,
    selectedCao: null,
    caoConfirmed: false,
    pensionChoice: null,
    selectedPension: null,
    finalConfirmed: false,
  })

  function runDocumentAnalysis(): SugbAnalysis {
    const docs = currentDossier.value?.documents ?? []
    const sugbDoc = docs.find(d =>
      d.type.toLowerCase().includes('sugb') ||
      d.fileName.toLowerCase().includes('sugb') ||
      d.fileName.toLowerCase().includes('uitvraag')
    )

    const version = sugbDoc ? analyzeSugbVersion(sugbDoc.fileName) : 'unknown'
    const detectedCao = sugbDoc ? detectCaoFromSugb(sugbDoc.fileName)?.name ?? null : null
    const hasPension = detectPensionUploaded(docs)
    const missingDocuments: string[] = []
    if (!hasPension) missingDocuments.push('Pensioenregeling')

    const analysis: SugbAnalysis = { version, detectedCao, hasPension, missingDocuments }
    analysisFlow.value.sugbAnalysis = analysis

    if (detectedCao && sugbDoc) {
      analysisFlow.value.selectedCao = detectCaoFromSugb(sugbDoc.fileName)
    }

    return analysis
  }

  function confirmCao(cao: CaoMatch) {
    analysisFlow.value.selectedCao = cao
    analysisFlow.value.caoConfirmed = true
  }

  function setPensionChoice(choice: 'uploaded' | 'selected' | 'none', pensionName?: string) {
    analysisFlow.value.pensionChoice = choice
    analysisFlow.value.selectedPension = pensionName ?? null
  }

  function confirmFinal() {
    analysisFlow.value.finalConfirmed = true
  }

  function resetAnalysisFlow() {
    analysisFlow.value = {
      sugbAnalysis: null,
      selectedCao: null,
      caoConfirmed: false,
      pensionChoice: null,
      selectedPension: null,
      finalConfirmed: false,
    }
  }

  return {
    currentDossier,
    documents,
    classifiedCount,
    totalCount,
    allClassified,
    needsClassification,
    detectedInfoSummary,
    analysisFlow,
    initDossier,
    addDocument,
    removeDocument,
    updateDocument,
    classifyDocument,
    setReminder,
    completeDossier,
    getContextSuggestion,
    runDocumentAnalysis,
    confirmCao,
    setPensionChoice,
    confirmFinal,
    resetAnalysisFlow,
  }
})
