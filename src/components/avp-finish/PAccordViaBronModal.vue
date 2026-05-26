<script setup lang="ts">
/**
 * @deprecated Sinds 2026-05-04 (avond): "akkoord via andere bron" is
 * nog wél een geldige bewijsmodaliteit, maar verhuist naar één tab
 * binnen `PAkkoordVastleggenModal` op het AM-dossier-detail (drie
 * tabs: Klant heeft getekend / Per mail / Andere bron). Status wordt
 * niet meer `geaccordeerd-via-bron` maar `geaccordeerd-door-klant`
 * met `acceptanceMethod: 'andere-bron'`. Dit losse component wordt
 * niet meer geopend en blijft staan tot de dossier-detail-pagina is
 * gebouwd, waarna het in één cleanup verdwijnt. Canonieke spec:
 * docs/2026-05-04-namens-klant-post-completion.md §7.
 *
 * --- Oorspronkelijke beschrijving (historisch) ---
 * PAccordViaBronModal — vervolg op de 'Akkoord via andere bron'-card.
 *
 * AM legt vast wanneer en hoe de klant akkoord heeft gegeven (mail,
 * telefoon, persoonlijk, anders) plus een verplichte toelichting met
 * referentie. Geen TM-goedkeuring nodig — er ÍS akkoord, alleen niet
 * via Parify.
 *
 * Submit emit een payload die de parent (AvpReportPage) gebruikt om
 * de status op 'geaccordeerd-via-bron' te zetten + een entry in de
 * activity-log te plaatsen.
 */
import { ref, watch } from 'vue'
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'

const props = defineProps<{
  open: boolean
  customerName: string
}>()

interface SubmitPayload {
  date: string
  method: string
  note: string
}

const emit = defineEmits<{
  close: []
  submit: [payload: SubmitPayload]
}>()

const date = ref('')
const method = ref('')
const note = ref('')

const methodOptions = [
  { value: 'Mail', label: 'Mail' },
  { value: 'Telefoon', label: 'Telefoon' },
  { value: 'Persoonlijk', label: 'Persoonlijk' },
  { value: 'Anders', label: 'Anders' },
]

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      // Reset velden bij elke open zodat een eerdere sessie geen oude
      // tekst meeneemt. Datum default op vandaag in YYYY-MM-DD.
      date.value = new Date().toISOString().slice(0, 10)
      method.value = 'Mail'
      note.value = ''
    }
  },
)

function canSubmit(): boolean {
  return date.value !== '' && method.value !== '' && note.value.trim() !== ''
}

function onSubmit() {
  if (!canSubmit()) return
  emit('submit', {
    date: date.value,
    method: method.value,
    note: note.value.trim(),
  })
}
</script>

<template>
  <PModal
    :open="open"
    title="Akkoord vastleggen"
    max-width="lg"
    @close="emit('close')"
  >
    <p class="text-sm text-gray-600 mb-4">
      Hoe en wanneer heeft <strong>{{ customerName }}</strong> akkoord
      gegeven?
    </p>

    <div class="space-y-4">
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">
          Datum akkoord
        </label>
        <input
          v-model="date"
          type="date"
          class="w-48 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">
          Hoe ontvangen?
        </label>
        <select
          v-model="method"
          class="w-64 rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        >
          <option
            v-for="opt in methodOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">
          Toelichting
          <span class="text-danger">*</span>
        </label>
        <textarea
          v-model="note"
          rows="5"
          placeholder="Bijv. 'Mailthread van 28-04-2026, akkoord van Susanna in haar antwoord van 30-04. Mail staat in inbox onder 'Re: AVP ABC Metaal — concept ter beoordeling'.'"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
        <p class="text-xs text-gray-500 mt-1">
          Verplicht — referentie naar mailthread, datum gesprek of een
          ander spoor dat het akkoord onderbouwt.
        </p>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <PButton variant="ghost" @click="emit('close')">Annuleren</PButton>
        <PButton variant="primary" :disabled="!canSubmit()" @click="onSubmit">
          Akkoord vastleggen
        </PButton>
      </div>
    </template>
  </PModal>
</template>
