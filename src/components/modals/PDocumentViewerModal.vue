<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { X, ZoomIn, ZoomOut, RotateCw } from 'lucide-vue-next'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'

interface Props {
  open: boolean
  documentName: string
  documentType: 'avp' | 'mavp' | 'cv' | 'document' | 'personeelshandboek'
  documentStatus?: string
  statusVariant?: 'success' | 'warning' | 'info' | 'neutral'
  /** If true, download button is hidden (AVP/M-AVP for customers) */
  hideDownload?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hideDownload: false,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

// Zoom state
const zoom = ref(100)
const minZoom = 50
const maxZoom = 200

function zoomIn() {
  if (zoom.value < maxZoom) zoom.value += 25
}

function zoomOut() {
  if (zoom.value > minZoom) zoom.value -= 25
}

function resetZoom() {
  zoom.value = 100
}

function close() {
  emit('update:open', false)
  zoom.value = 100
}

// Close on Escape
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) {
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

// Mock document content based on type
const documentContent = computed(() => {
  switch (props.documentType) {
    case 'avp':
      return {
        title: 'Arbeidsvoorwaardenprofiel',
        subtitle: 'ABC Metaal B.V. - Versie 2.0',
        sections: [
          { heading: '1. Algemene bepalingen', content: 'Dit Arbeidsvoorwaardenprofiel (AVP) is van toepassing op alle medewerkers die via TecqGroep worden geplaatst bij ABC Metaal B.V. Het AVP vormt de basis voor de individuele arbeidsvoorwaarden van iedere geplaatste medewerker.' },
          { heading: '2. Salaris en vergoedingen', content: 'De salarisstructuur is gebaseerd op de CAO voor Uitzendkrachten met aanvullende afspraken specifiek voor ABC Metaal B.V. Maandelijks salaris wordt uiterlijk op de 25e van de maand uitbetaald.' },
          { heading: '3. Werktijden', content: 'De standaard werkweek bedraagt 38 uur, verdeeld over 5 werkdagen. Overwerk wordt vergoed conform de geldende CAO-bepalingen met een toeslag van 125% op weekdagen en 150% in het weekend.' },
          { heading: '4. Vakantie en verlof', content: 'Medewerkers hebben recht op 25 vakantiedagen per jaar bij een fulltime dienstverband. Daarnaast gelden de wettelijke feestdagen en is er recht op bijzonder verlof conform de CAO.' },
          { heading: '5. Pensioen', content: 'Pensioenopbouw vindt plaats via StiPP conform de wettelijke vereisten. De premieverdeling is 1/3 werknemer en 2/3 werkgever.' },
        ],
      }
    case 'mavp':
      return {
        title: 'Medewerker Arbeidsvoorwaardenprofiel',
        subtitle: props.documentName,
        sections: [
          { heading: 'Persoonsgegevens', content: 'Naam: Karim\nGeboortedatum: 12-07-1989\nFunctie: Elektromonteur\nStartdatum: 01-07-2025' },
          { heading: 'Arbeidsvoorwaarden', content: 'Uren per week: 38\nBruto maandsalaris: € 3.450,-\nVakantiegeld: 8%\nEindejaarsuitkering: 2,15%' },
          { heading: 'Vergoedingen', content: 'Reiskostenvergoeding: € 0,23/km (max 50km enkele reis)\nThuiswerkvergoeding: € 2,35/dag\nMaaltijdvergoeding bij overwerk: € 5,00' },
          { heading: 'Specifieke afspraken', content: 'Opleidingsbudget: € 1.500,- per jaar\nTooling allowance: € 50,- per maand\nVeiligheidsschoeisel wordt door werkgever verstrekt' },
        ],
      }
    case 'cv':
      return {
        title: 'Curriculum Vitae',
        subtitle: props.documentName.replace('CV ', ''),
        sections: [
          { heading: 'Werkervaring', content: '2020-2025: Elektromonteur bij Technische Installaties BV\n2017-2020: Junior Elektromonteur bij Bouwbedrijf De Vries\n2015-2017: Leerling Elektricien bij Installatiegroep Noord' },
          { heading: 'Opleiding', content: 'MBO Niveau 4 Elektrotechniek - ROC Noorderpoort (2015)\nVCA Vol certificaat (geldig t/m 2026)\nNEN 3140 certificaat (geldig t/m 2027)' },
          { heading: 'Vaardigheden', content: 'Industriële installaties\nPLC programmeren (Siemens S7)\nStoringsdiagnose\nTekeningen lezen' },
        ],
      }
    default:
      return {
        title: props.documentName,
        subtitle: 'Document',
        sections: [
          { heading: 'Inhoud', content: 'Dit document bevat informatie relevant voor uw dossier bij ABC Metaal B.V. Neem contact op met uw accountmanager voor vragen.' },
        ],
      }
  }
})
</script>

<template>
  <!-- Modal Overlay -->
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6"
      @click.self="close"
    >
      <!-- Modal Container - large, taking most of screen -->
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col">
        
        <!-- Fixed Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div class="flex items-center gap-3">
            <div>
              <h2 class="text-lg font-semibold text-gray-900">{{ documentContent.title }}</h2>
              <p class="text-sm text-gray-500">{{ documentContent.subtitle }}</p>
            </div>
            <PBadge
              v-if="documentStatus"
              :variant="statusVariant || 'neutral'"
              :label="documentStatus"
            />
          </div>
          
          <div class="flex items-center gap-2">
            <!-- Zoom controls -->
            <div class="flex items-center gap-1 bg-gray-100 rounded-lg p-1 mr-2">
              <button
                @click="zoomOut"
                :disabled="zoom <= minZoom"
                class="p-1.5 rounded text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Zoom uit"
              >
                <ZoomOut :size="18" />
              </button>
              <span class="text-sm text-gray-600 w-12 text-center">{{ zoom }}%</span>
              <button
                @click="zoomIn"
                :disabled="zoom >= maxZoom"
                class="p-1.5 rounded text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Zoom in"
              >
                <ZoomIn :size="18" />
              </button>
              <button
                @click="resetZoom"
                class="p-1.5 rounded text-gray-600 hover:bg-gray-200 cursor-pointer"
                title="Reset zoom"
              >
                <RotateCw :size="16" />
              </button>
            </div>
            
            <!-- Close button -->
            <button
              @click="close"
              class="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <X :size="22" />
            </button>
          </div>
        </div>

        <!-- Scrollable Document Area -->
        <div class="flex-1 overflow-auto bg-gray-100 p-8">
          <div class="flex justify-center">
            <!-- Document "Paper" -->
            <div
              class="bg-white shadow-lg rounded-sm transition-transform origin-top"
              :style="{ 
                width: '210mm', 
                minHeight: '297mm',
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top center'
              }"
            >
              <!-- Document Content -->
              <div class="p-12">
                <!-- Header -->
                <div class="border-b-2 border-primary pb-6 mb-8">
                  <div class="flex items-start justify-between">
                    <div>
                      <h1 class="text-2xl font-bold text-gray-900">{{ documentContent.title }}</h1>
                      <p class="text-lg text-gray-600 mt-1">{{ documentContent.subtitle }}</p>
                    </div>
                    <div class="text-right text-sm text-gray-500">
                      <p>ABC Metaal B.V.</p>
                      <p>Industrieweg 42</p>
                      <p>1234 AB Amsterdam</p>
                    </div>
                  </div>
                </div>

                <!-- Sections -->
                <div class="space-y-6">
                  <div
                    v-for="(section, idx) in documentContent.sections"
                    :key="idx"
                    class="text-gray-800"
                  >
                    <h2 class="text-lg font-semibold text-gray-900 mb-2">{{ section.heading }}</h2>
                    <p class="text-sm leading-relaxed whitespace-pre-line">{{ section.content }}</p>
                  </div>
                </div>

                <!-- Footer -->
                <div class="mt-16 pt-6 border-t border-gray-200 text-sm text-gray-500">
                  <div class="flex justify-between">
                    <p>Gegenereerd via Parify</p>
                    <p>{{ new Date().toLocaleDateString('nl-NL') }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Fixed Footer -->
        <div class="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 shrink-0 bg-white rounded-b-xl">
          <PButton variant="secondary" @click="close">Sluiten</PButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
