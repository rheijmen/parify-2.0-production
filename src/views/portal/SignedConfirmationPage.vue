<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle2 } from 'lucide-vue-next'
import { useSmartFormStore } from '@/stores/smart-form'
import PButton from '@/components/ui/PButton.vue'
import { useRouter } from 'vue-router'

const store = useSmartFormStore()
const router = useRouter()

const signedAtLabel = computed(() => {
  if (!store.signedAt) return ''
  return new Date(store.signedAt).toLocaleString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
})

function goHome() {
  router.push('/portal/dashboard')
}
</script>

<template>
  <div class="max-w-2xl mx-auto bg-white border border-gray-200 rounded-lg p-8 text-center space-y-4">
    <div class="mx-auto w-12 h-12 rounded-full bg-success/10 text-success flex items-center justify-center">
      <CheckCircle2 :size="28" />
    </div>
    <h1 class="text-2xl font-bold text-gray-900">AVP ondertekend</h1>
    <p class="text-sm text-gray-600">
      Versie {{ store.avpVersion ?? 'v1.0' }} is succesvol ondertekend
      <span v-if="signedAtLabel">op {{ signedAtLabel }}</span>.
    </p>
    <PButton variant="primary" class="mt-2" @click="goHome">Naar dashboard</PButton>
  </div>
</template>
