<script setup lang="ts">
/**
 * PNamensKlantConfirmModal — bevestigings-screen vóór de AM de klant-omgeving instapt.
 *
 * Flow:
 *  1. AM klikt in DashboardPage op "Ik vul namens klant in"
 *  2. PDocsCheckModal → klant heeft documenten? → OK → deze modal opent
 *  3. Tekst: "Je verlaat nu TecqGroep en gaat het AVP invullen namens [klant]."
 *  4. Button "Start invullen" → router stuurt door naar /portal/smart-form/p1
 *     en zet flowMode='assistent' in de store
 *
 * Stijl: PModal-chassis (witte achtergrond, header/body/footer) met Clean Smart Form typografie.
 */
import { ref } from 'vue'
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'

defineProps<{
  open: boolean
  customerName: string
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const isLoading = ref(false)

function onConfirm() {
  isLoading.value = true
  emit('confirm')
}

function onCancel() {
  emit('cancel')
}
</script>

<template>
  <PModal
    title="Bereid je voor"
    :open="open"
    @close="onCancel"
  >
    <template #body>
      <div class="space-y-4">
        <p class="text-base text-gray-900">
          Je verlaat nu TecqGroep en gaat het AVP invullen namens
          <strong>{{ customerName }}</strong
          >.
        </p>
        <p class="text-sm text-gray-600">
          De oranje balk bovenaan helpt je eraan herinneren dat je namens
          deze klant werkt. Tekenverzoeken zullen automatisch naar hun
          contactpersoon worden verstuurd, met jij als afzender.
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex gap-3 justify-end">
        <PButton
          variant="secondary"
          @click="onCancel"
        >
          Annuleren
        </PButton>
        <PButton
          :loading="isLoading"
          @click="onConfirm"
        >
          Start invullen
        </PButton>
      </div>
    </template>
  </PModal>
</template>
