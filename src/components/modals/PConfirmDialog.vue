<script setup lang="ts">
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'

withDefaults(
  defineProps<{
    open: boolean
    title: string
    message: string
    confirmLabel?: string
    cancelLabel?: string
    variant?: 'danger' | 'primary'
  }>(),
  {
    confirmLabel: 'Bevestigen',
    cancelLabel: 'Annuleren',
    variant: 'primary',
  }
)

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <PModal :open="open" :title="title" max-width="sm" @close="emit('cancel')">
    <p class="text-sm text-gray-600">{{ message }}</p>

    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <PButton variant="secondary" @click="emit('cancel')">
          {{ cancelLabel }}
        </PButton>
        <PButton :variant="variant" @click="emit('confirm')">
          {{ confirmLabel }}
        </PButton>
      </div>
    </template>
  </PModal>
</template>
