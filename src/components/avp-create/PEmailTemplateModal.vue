<script setup lang="ts">
/**
 * PEmailTemplateModal — derde stap van de assistent-route ('Ik moet
 * opvragen'-pad).
 *
 * Vervolg op PDocsCheckModal. Toont een bewerkbare email-preview met
 * de standaard-tekst die Parry samenstelt voor het opvragen van CAO,
 * personeelshandboek en salaristabellen. AM kan tekst aanpassen en
 * 'Verzoek verzenden' klikken — voor de demo wordt geen echte mail
 * verstuurd, maar het AVP wordt aangemaakt als
 * `concept-wacht-op-docs` en de actie wordt gelogd (vervolg-commit).
 *
 * Variabelen worden bij open al ingevuld in de body zodat preview
 * altijd menselijke tekst toont in plaats van placeholders. Pas de
 * AM via de UI tekst aan, dan wint die uiteraard.
 */
import { ref, watch } from 'vue'
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'
import { Send } from 'lucide-vue-next'

const props = defineProps<{
  open: boolean
  customerName: string
  customerContactName: string
  customerContactEmail: string
  amName: string
  amTenantLabel: string
}>()

const emit = defineEmits<{
  close: []
  send: [payload: { subject: string; body: string }]
}>()

function buildDefaultBody(): string {
  return `Beste ${props.customerContactName},

We zijn bezig met het opstellen van het Arbeidsvoorwaardenprofiel \
(AVP) voor ${props.customerName}. Dit is verplicht in het kader van \
de Wet Gelijkwaardig Belonen.

Om dit accuraat te doen, hebben we een aantal documenten van jullie \
nodig:

• CAO van toepassing
• Personeelshandboek / arbeidsvoorwaardenregeling
• Salaristabellen en/of toeslag-overzichten
• Standaard Uitvraag Gelijkwaardig Belonen (SUGB-formulier) — als \
jullie dit al hebben
• Optioneel: pensioenregeling, leasebeleid, thuiswerk

Hoe meer documentatie, hoe sneller en accurater het AVP. Stuur ze \
naar mij door te antwoorden op deze mail.

Met vriendelijke groet,
${props.amName}
${props.amTenantLabel}`
}

const subject = ref('')
const body = ref('')

// Reset velden naar de default elke keer dat de modal opent — zo
// vervuilt een vorige sessie de preview niet.
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      subject.value = `Documenten nodig voor AVP ${props.customerName}`
      body.value = buildDefaultBody()
    }
  },
)

function onSend() {
  emit('send', { subject: subject.value, body: body.value })
}
</script>

<template>
  <PModal
    :open="open"
    title="Stuur Arbeidsvoorwaarden uitvraag"
    max-width="xl"
    @close="emit('close')"
  >
    <div class="space-y-4">
      <!-- Adressen-blok -->
      <div class="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm space-y-1.5">
        <div class="flex gap-2">
          <span class="text-gray-500 w-32 shrink-0">Klant:</span>
          <span class="font-medium text-gray-900">{{ customerName }}</span>
        </div>
        <div class="flex gap-2">
          <span class="text-gray-500 w-32 shrink-0">Contactpersoon:</span>
          <span class="text-gray-700">
            {{ customerContactName }} — {{ customerContactEmail }}
          </span>
        </div>
        <div class="flex gap-2">
          <span class="text-gray-500 w-32 shrink-0">Afzender:</span>
          <span class="text-gray-700">
            {{ amName }} — {{ amTenantLabel }}
          </span>
        </div>
      </div>

      <!-- Onderwerp -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">
          Onderwerp
        </label>
        <input
          v-model="subject"
          type="text"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
      </div>

      <!-- Body -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">
          E-mail bericht (bewerkbaar)
        </label>
        <textarea
          v-model="body"
          rows="14"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
      </div>

      <!-- Voetnoot -->
      <p class="text-xs text-gray-500 leading-relaxed">
        Zodra je verzendt ontvangt de klant deze mail. Het AVP komt als
        concept met status <em>wacht-op-docs</em> in je dashboard;
        je krijgt notificatie zodra de klant reageert of na een aantal
        dagen geen reactie.
      </p>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <PButton variant="ghost" @click="emit('close')">Annuleren</PButton>
        <PButton variant="primary" @click="onSend">
          <Send :size="14" class="mr-1" /> Verzoek verzenden
        </PButton>
      </div>
    </template>
  </PModal>
</template>
