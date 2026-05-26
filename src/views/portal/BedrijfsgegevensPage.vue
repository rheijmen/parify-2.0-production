<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMockDataStore } from '@/stores/mock-data'
import PButton from '@/components/ui/PButton.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PTextarea from '@/components/forms/PTextarea.vue'

const store = useMockDataStore()
const customer = computed(() => store.customers[0])

const bedrijfsnaam = ref('')
const adres = ref('Industrieweg 12, 3542 AD Utrecht')
const kvk = ref('30234567')
const factuurgegevens = ref('Facturatie via e-mail\nfacturen@abshydro.com')

// Initialize once customer is available
function initForm() {
  if (customer.value) {
    bedrijfsnaam.value = customer.value.name
  }
}
initForm()

function opslaan() {
  // In a real app this would submit to the API
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Bedrijfsgegevens</h1>
      <p class="text-sm text-gray-500 mt-1">Jouw bedrijfsinformatie</p>
    </div>

    <!-- Form card -->
    <div class="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
      <PFormField label="Bedrijfsnaam" :required="true">
        <PInput v-model="bedrijfsnaam" placeholder="Bedrijfsnaam" />
      </PFormField>

      <PFormField label="Adres">
        <PInput v-model="adres" placeholder="Straat, postcode en plaats" />
      </PFormField>

      <PFormField label="KvK-nummer">
        <PInput v-model="kvk" placeholder="KvK-nummer" />
      </PFormField>

      <PFormField label="Factuurgegevens">
        <PTextarea v-model="factuurgegevens" :rows="3" placeholder="Factuurinformatie" />
      </PFormField>

      <!-- Read-only CAO info -->
      <div class="space-y-1.5">
        <label class="block text-sm font-medium text-gray-700">CAO-informatie</label>
        <p class="text-sm text-gray-500">{{ customer?.caoName ?? '—' }}</p>
      </div>

      <div class="pt-2">
        <PButton variant="primary" @click="opslaan">Opslaan</PButton>
      </div>
    </div>
  </div>
</template>
