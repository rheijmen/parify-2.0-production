<script setup lang="ts">
import { useSmartFormStore } from '@/stores/smart-form'
import { useRouter } from 'vue-router'
import PButton from '@/components/ui/PButton.vue'

const store = useSmartFormStore()
const router = useRouter()

function sign() {
  store.signAvp()
  router.push('/portal/signer/confirmation')
}
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <header>
      <h1 class="text-2xl font-bold text-gray-900">AVP ter ondertekening</h1>
      <p class="text-sm text-gray-500 mt-1">
        Lees het rapport door en onderteken digitaal.
      </p>
    </header>

    <div class="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
      <p class="text-sm text-gray-600">
        Volledige inhoud van het AVP-rapport wordt in een latere prompt
        toegevoegd. Voor de foundation hoeft hier alleen de teken-actie te
        werken.
      </p>

      <div class="pt-4 border-t border-gray-200 flex items-center justify-end gap-2">
        <PButton variant="secondary" @click="router.back()">Terug</PButton>
        <PButton variant="primary" @click="sign">Ondertekenen</PButton>
      </div>
    </div>
  </div>
</template>
