<script setup lang="ts">
import { ref } from 'vue'
import PModal from '@/components/modals/PModal.vue'
import PButton from '@/components/ui/PButton.vue'
import PParry from '@/components/ui/PParry.vue'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  complete: []
}>()

const currentSlide = ref(0)

const slides = [
  {
    title: 'Welkom bij Parify',
    text: 'Fijn dat je er bent. We begeleiden je stap voor stap door de arbeidsvoorwaarden uitvraag. Onderweg kom je af en toe een korte instructie of waarschuwing tegen, zodat je altijd precies weet waar je staat.',
  },
  {
    title: 'Arbeidsvoorwaarden uitvraag',
    text: 'Om tot gelijke beloning te komen, maken wij op basis van jouw arbeidsvoorwaardendocumentatie een eerste overzicht van de arbeidsvoorwaarden. Zo vereenvoudigen wij de uitvraag.',
  },
  {
    title: 'Controleren en aanvullen',
    text: 'Je controleert het arbeidsvoorwaardenoverzicht van jouw organisatie en vult dit waar nodig aan, zodat een compleet beeld van het arbeidsvoorwaardenprofiel ontstaat.',
  },
  {
    title: 'Zorg dat je alles bij de hand hebt',
    text: 'Zorg ervoor dat je alle arbeidsvoorwaardendocumentatie van jouw organisatie bij de hand hebt. Zoals bijvoorbeeld een CAO, pensioenregeling, personeelshandboek of salarishuis.',
  },
]

function goBack() {
  if (currentSlide.value > 0) {
    currentSlide.value--
  }
}

function goNext() {
  if (currentSlide.value < slides.length - 1) {
    currentSlide.value++
  } else {
    emit('complete')
  }
}

function handleClose() {
  currentSlide.value = 0
  emit('close')
}
</script>

<template>
  <PModal :open="open" title="Introductie" max-width="md" @close="handleClose">
    <!-- Vaste hoogte voor het hele content-blok zodat de modal niet
         visueel "springt" tussen slides. min-h is ruim genoeg voor
         de hoogste combinatie (slide 0 met Parry XL + langste tekst).
         justify-center centreert de inhoud verticaal, zodat slides
         met minder elementen toch goed ogen op dezelfde positie. -->
    <div class="flex flex-col items-center justify-center text-center py-4 gap-6 min-h-[360px]">
      <!-- Parry only appears on the welcome slide, in zijn animated
           "winks"-variant zodat de allereerste indruk warmer/persoonlijker
           is. Subsequent slides focus on the content and the user, without
           the mascot. -->
      <PParry v-if="currentSlide === 0" variant="winks" size="xl" />

      <!-- Slide counter — only shown on content slides (2-4), not on
           the welcome slide. Content slides are counted 1/3, 2/3, 3/3. -->
      <p
        v-if="currentSlide > 0"
        class="text-xs font-medium text-gray-400 tracking-wider uppercase"
      >
        {{ currentSlide }} / {{ slides.length - 1 }}
      </p>

      <!-- Slide content. min-h is afgestemd op de langste tekst
           (slide 3, 4 regels) zodat title + body op dezelfde plek
           starten ongeacht slide. -->
      <div class="flex flex-col items-center gap-3 min-h-[150px]">
        <h2 class="text-xl font-bold text-gray-900 text-balance">{{ slides[currentSlide].title }}</h2>
        <p class="text-sm text-gray-600 leading-relaxed max-w-sm text-pretty">
          {{ slides[currentSlide].text }}
        </p>
      </div>

      <!-- Dot indicators — also only on content slides. One dot per
           content slide (so 3 dots, not 4). -->
      <div v-if="currentSlide > 0" class="flex items-center gap-2">
        <button
          v-for="index in slides.length - 1"
          :key="index"
          class="rounded-full transition-all"
          :class="[
            index === currentSlide
              ? 'w-6 h-2.5 bg-primary'
              : 'w-2.5 h-2.5 bg-gray-300 hover:bg-gray-400',
          ]"
          @click="currentSlide = index"
        />
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-between">
        <PButton
          v-if="currentSlide > 0"
          variant="secondary"
          @click="goBack"
        >
          Terug
        </PButton>
        <div v-else />

        <PButton variant="primary" @click="goNext">
          {{ currentSlide < slides.length - 1 ? 'Volgende' : 'Starten' }}
        </PButton>
      </div>
    </template>
  </PModal>
</template>
