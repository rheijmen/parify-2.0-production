<script setup lang="ts">
/**
 * @deprecated Sinds 2026-05-04 (avond): TM-override blijft als route
 * 2 bestaan, maar verhuist naar het AM-dossier-detail en wordt
 * hernoemd naar `PTmOverrideModal`. Status wordt `wacht-op-tm-override`
 * (niet meer `wacht-op-tm-goedkeuring`) en de modal krijgt een
 * automatisch-ingevulde checklist op basis van de dossier-tijdlijn
 * (mail verzonden, mail geopend, reminder verzonden) plus een
 * verplicht onderbouwingsveld. Dit losse component wordt niet meer
 * geopend en blijft staan tot de dossier-detail-pagina is gebouwd,
 * waarna het in één cleanup verdwijnt. Canonieke spec:
 * docs/2026-05-04-namens-klant-post-completion.md §8.
 *
 * --- Oorspronkelijke beschrijving (historisch) ---
 * POverrideRequestModal — vervolg op de 'Ter kennisgeving'-card.
 *
 * AM legt vast wat er is geprobeerd (verplichte onderbouwing) en stuurt
 * het verzoek naar de Team Manager. Bij submit muteert de status naar
 * 'wacht-op-tm-goedkeuring' (parent doet dat). Bewijsstukken-upload
 * is voor de demo een placeholder; in productie zou hier een echte
 * file-input komen.
 */
import { ref, watch } from 'vue'
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'

const props = defineProps<{
  open: boolean
  customerName: string
}>()

interface SubmitPayload {
  rationale: string
}

const emit = defineEmits<{
  close: []
  submit: [payload: SubmitPayload]
}>()

const rationale = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) rationale.value = ''
  },
)

function canSubmit(): boolean {
  return rationale.value.trim().length >= 20
}

function onSubmit() {
  if (!canSubmit()) return
  emit('submit', { rationale: rationale.value.trim() })
}
</script>

<template>
  <PModal
    :open="open"
    title="Override aanvragen — ter kennisgeving"
    max-width="lg"
    @close="emit('close')"
  >
    <PStepMessage tone="warning" :dismissable="false" class="mb-4">
      Dit pad vereist goedkeuring van je Team Manager. Het AVP voor
      <strong>{{ customerName }}</strong> wordt geblokkeerd tot er
      een besluit ligt.
    </PStepMessage>

    <div class="space-y-4">
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">
          Onderbouwing
          <span class="text-danger">*</span>
        </label>
        <textarea
          v-model="rationale"
          rows="6"
          placeholder="Bijv. 'Klant per mail benaderd op 15-04, 22-04, 29-04. Telefonisch nagebeld 30-04 (voicemail). Geen reactie. Mail is wel afgeleverd (geen bounces).'"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
        <p class="text-xs text-gray-500 mt-1">
          Wat heb je geprobeerd om de klant te bereiken? Datums,
          mailmomenten en telefoonpogingen helpen de TM bij beoordelen.
        </p>
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">
          Bewijsstukken (optioneel)
        </label>
        <div
          class="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center text-xs text-gray-500"
        >
          Sleep bestanden hierheen — upload-functionaliteit komt later.
        </div>
      </div>

      <div class="rounded-lg bg-info-light/40 border border-info/20 p-3 text-xs text-gray-700 leading-relaxed">
        <p class="font-medium text-info mb-1">Na verzending</p>
        <ul class="list-disc list-inside space-y-0.5">
          <li>Verzoek gaat naar je Team Manager</li>
          <li>AVP wordt geblokkeerd tot goedkeuring</li>
          <li>Bij akkoord: status &lsquo;ter kennisgeving aangenomen&rsquo;</li>
        </ul>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <PButton variant="ghost" @click="emit('close')">Annuleren</PButton>
        <PButton
          variant="primary"
          :disabled="!canSubmit()"
          @click="onSubmit"
        >
          Verzoek versturen
        </PButton>
      </div>
    </template>
  </PModal>
</template>
