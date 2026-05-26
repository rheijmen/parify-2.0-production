<script setup lang="ts">
/**
 * PRekenmethodiekBlock — Smart Form p3 sectie D.
 *
 * Inline widget voor het instellen van de rekenmethodiek bruto uurloon.
 * Toont een readonly display-veld + "Aanpassen"-knop.
 * Klik opent een modal met:
 *   - Gegroepeerde dropdown (incl. scheidingslijn NBBU vs. overig)
 *   - "Anders" → eigen tekstveld
 *   - Annuleren + "Rekenmethodiek vaststellen"
 */
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import PButton from '@/components/ui/PButton.vue'

const props = defineProps<{
  value: string
  status: string
}>()

const emit = defineEmits<{
  update: [value: string]
  confirm: []
}>()

// ─── Opties ────────────────────────────────────────────────────────────

interface MethodiekOptie {
  value: string
  label: string
  sublabel?: string
  dividerBefore?: boolean
  groupHeader?: string
}

const OPTIES: MethodiekOptie[] = [
  {
    value: 'direct',
    label: 'Direct toepasbaar',
  },
  {
    value: '0658_vierweken',
    label: '0,658% × vierwekensalaris',
    sublabel: 'gelijk aan 0,607% × maandloon',
  },
  {
    value: 'vierweken_4_fulltime',
    label: 'Vierwekensalaris / 4 / fulltime uren per week',
  },
  {
    value: '__header_omrekenen',
    label: 'Vierwekensalaris wordt omgerekend vanuit:',
    groupHeader: 'VIERWEKENSALARIS WORDT OMGEREKEND VANUIT:',
    dividerBefore: true,
  },
  {
    value: '0_58_maandloon',
    label: '0,58% × maandloon',
  },
  {
    value: 'maandloon_174',
    label: 'Maandloon / 174',
  },
  {
    value: 'maandloon_162',
    label: 'Maandloon / 162',
  },
  {
    value: 'maandloon_156',
    label: 'Maandloon / 156',
  },
  {
    value: 'maandloon_52_weken',
    label: '(Maandloon × 12 / 52) / fulltime uren per week',
  },
  {
    value: 'overig',
    label: 'Overig',
    dividerBefore: true,
  },
  {
    value: 'anders',
    label: 'Anders (eigen rekenmethodiek)',
  },
  {
    value: 'nbbu',
    label: 'Niet van toepassing (NBBU-standaard wordt toegepast)',
  },
]

// ─── State ─────────────────────────────────────────────────────────────

const modalOpen = ref(false)
const dropdownOpen = ref(false)
const selectedValue = ref(props.value ?? '')
const customText = ref('')

const selectedOptie = computed(() =>
  OPTIES.find((o) => o.value === selectedValue.value && !o.groupHeader),
)

const displayLabel = computed(() => {
  if (!props.value) return 'Er is nog geen rekenmethodiek ingesteld'
  const opt = OPTIES.find((o) => o.value === props.value && !o.groupHeader)
  return opt?.label ?? props.value
})

const isConfirmed = computed(
  () => props.status === 'confirmed' || props.status === 'edited',
)

function openModal() {
  selectedValue.value = props.value ?? ''
  customText.value = ''
  dropdownOpen.value = false
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
  dropdownOpen.value = false
}

function selectOptie(value: string) {
  if (OPTIES.find((o) => o.value === value)?.groupHeader) return
  selectedValue.value = value
  dropdownOpen.value = false
}

function vaststellen() {
  const finalValue =
    selectedValue.value === 'anders' && customText.value.trim()
      ? `Anders: ${customText.value.trim()}`
      : selectedValue.value
  emit('update', finalValue)
  emit('confirm')
  modalOpen.value = false
}

const canVaststellen = computed(() => {
  if (!selectedValue.value) return false
  if (selectedValue.value === 'anders') return customText.value.trim().length > 0
  return true
})
</script>

<template>
  <!-- ── Inline widget ──────────────────────────────────────────────── -->
  <PDetailSection title="Rekenmethodiek bruto uurloon">
    <div class="pt-6">
      <!-- Witte kaart zoals de andere secties -->
      <div class="rounded-xl border border-gray-200 bg-white px-5 pt-5 pb-8 space-y-4">
        <p
          class="text-lg font-semibold mb-6"
          style="color: rgb(17, 34, 39); line-height: 1.56em; letter-spacing: -0.015em;"
        >
          Hoe wordt het salaris omgerekend naar een bruto uurloon?
        </p>

        <!-- Display + Aanpassen knop -->
        <div class="flex items-center gap-3">
          <div
            class="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-gray-50"
            :class="props.value ? 'text-gray-900' : 'text-gray-400'"
          >
            {{ displayLabel }}
          </div>
          <PButton
            :variant="isConfirmed ? 'secondary' : 'primary'"
            size="standard"
            @click="openModal"
          >
            Aanpassen
          </PButton>
        </div>

        <!-- Info banner wanneer nog niet ingesteld -->
        <div
          v-if="!props.value"
          class="rounded-lg bg-primary-extralight/30 border border-primary/20 px-4 py-3"
        >
          <p class="text-sm text-gray-700 leading-relaxed">
            Er is geen CAO-specifieke rekenmethodiek gevonden in de documentatie.
            Selecteer de methode die uw organisatie hanteert. Kies
            &lsquo;Aanpassen.&rsquo;
          </p>
        </div>
      </div>
    </div>
  </PDetailSection>

  <!-- ── Modal ─────────────────────────────────────────────────────── -->
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="modalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @click.self="closeModal"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/40" @click="closeModal" />

        <!-- Panel -->
        <div
          class="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl flex flex-col"
          style="height: 70vh; max-height: 70vh"
        >
          <!-- Header -->
          <div class="bg-primary px-6 py-5">
            <h2 class="text-lg font-bold text-white">Rekenmethodiek instellen</h2>
            <p class="text-sm text-white/80 mt-0.5">
              Selecteer welke rekenmethodiek van toepassing is.
            </p>
            <button
              type="button"
              class="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
              @click="closeModal"
            >
              <X :size="18" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 py-5 space-y-4 flex-1 overflow-y-auto">
            <div>
              <p class="text-sm font-medium text-gray-900 mb-1.5">
                Kies een rekenmethodiek of geef een eigen methodiek op:
                <span class="text-orange-500">*</span>
              </p>

              <!-- Custom dropdown trigger -->
              <div class="relative z-50">
                <button
                  type="button"
                  class="w-full flex items-center justify-between border border-gray-300 rounded-lg px-4 py-3 text-sm bg-white hover:border-primary transition-colors"
                  :class="dropdownOpen ? 'border-primary ring-1 ring-primary' : ''"
                  @click="dropdownOpen = !dropdownOpen"
                >
                  <span :class="selectedOptie ? 'text-gray-900' : 'text-gray-400'">
                    {{ selectedOptie?.label ?? 'Selecteer rekenmethodiek' }}
                  </span>
                  <svg
                    class="w-4 h-4 text-gray-400 transition-transform"
                    :class="dropdownOpen ? 'rotate-180' : ''"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <!-- Dropdown list -->
                <div
                  v-if="dropdownOpen"
                  class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden"
                >
                  <template v-for="opt in OPTIES" :key="opt.value">
                    <!-- Group header -->
                    <div
                      v-if="opt.groupHeader"
                      class="px-4 py-2 border-t border-gray-100 bg-gray-50"
                    >
                      <p class="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                        {{ opt.groupHeader }}
                      </p>
                    </div>
                    <!-- Divider line (non-header) -->
                    <div
                      v-else-if="opt.dividerBefore && !opt.groupHeader"
                      class="border-t border-gray-100"
                    />
                    <!-- Option -->
                    <button
                      v-if="!opt.groupHeader"
                      type="button"
                      class="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors"
                      :class="selectedValue === opt.value ? 'bg-primary/5' : ''"
                      @click="selectOptie(opt.value)"
                    >
                      <p class="text-sm font-medium text-gray-900">{{ opt.label }}</p>
                      <p v-if="opt.sublabel" class="text-xs text-gray-500 mt-0.5">
                        {{ opt.sublabel }}
                      </p>
                    </button>
                  </template>
                </div>
              </div>
            </div>

            <!-- Anders: vrij tekstveld -->
            <div v-if="selectedValue === 'anders'" class="space-y-1.5">
              <label class="text-sm font-medium text-gray-700">
                Omschrijf uw rekenmethodiek
              </label>
              <textarea
                v-model="customText"
                rows="3"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                placeholder="Beschrijf de rekenmethodiek die uw organisatie hanteert..."
              />
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
            <PButton variant="secondary" size="standard" @click="closeModal">
              Annuleren
            </PButton>
            <PButton
              variant="primary"
              size="standard"
              :disabled="!canVaststellen"
              @click="vaststellen"
            >
              Rekenmethodiek vaststellen
            </PButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.15s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
