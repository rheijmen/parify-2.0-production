<script setup lang="ts">
import PDetailSection from '@/components/detail/PDetailSection.vue'
import { Mail, BookOpen, Download, Info } from 'lucide-vue-next'

const faqs = [
  {
    question: 'Hoe maak ik een nieuwe AVP aan?',
    answer: 'Ga naar "AVP uitvraag" in het menu en klik op "Nieuwe AVP". Selecteer de klant, kies de juiste CAO en doorloop de wizard. De componentenwijzer helpt u bij het selecteren van de relevante salariscomponenten. Na invulling kunt u de uitvraag versturen naar de klant.',
  },
  {
    question: 'Hoe werkt de componentenwijzer?',
    answer: 'De componentenwijzer toont alle 45 beschikbare SETU-salariscomponenten, gegroepeerd per categorie (basistarief, declaratie, separate facturatie, overig NOTK). Bij het aanmaken van een AVP worden standaard componenten voorgesteld op basis van de geselecteerde CAO. U kunt handmatig componenten toevoegen of verwijderen.',
  },
  {
    question: 'Wat doe ik als een klant niet reageert?',
    answer: 'Het systeem stuurt automatisch herinneringen na 7 dagen. U kunt de status "uitvraag verstuurd" zien in het dashboard. Neem na 14 dagen telefonisch contact op. In het AVP overzicht kunt u ook handmatig een herinnering sturen via de actieknop.',
  },
  {
    question: 'Hoe wijzig ik een getekende AVP?',
    answer: 'Een getekende AVP kan niet direct worden gewijzigd. U dient een nieuwe versie aan te maken via "Nieuwe versie" in het AVP-detail. Dit creëert een kopie die u kunt aanpassen en opnieuw kunt laten ondertekenen door de klant. De vorige versie blijft beschikbaar in de historie.',
  },
]
</script>

<template>
  <div>
    <!-- Header -->
    <div class="mb-6">
      <h2 class="text-lg font-semibold text-gray-900">Help & Ondersteuning</h2>
      <p class="text-sm text-gray-500 mt-0.5">Veelgestelde vragen en snelle links</p>
    </div>

    <!-- Quick links -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
      <div class="bg-white rounded-lg border border-gray-200 p-5 flex items-start gap-4 hover:border-primary/30 transition-colors cursor-pointer">
        <div class="w-10 h-10 rounded-lg bg-primary-extralight flex items-center justify-center shrink-0">
          <Mail :size="20" class="text-primary" />
        </div>
        <div>
          <h4 class="text-sm font-semibold text-gray-900">Contact admin</h4>
          <p class="text-xs text-gray-500 mt-1">Neem contact op met Dennis Kuipers voor account- of systeemproblemen.</p>
          <p class="text-xs text-primary mt-2 font-medium">dennis.kuipers@tecqgroep.nl</p>
        </div>
      </div>

      <div class="bg-white rounded-lg border border-gray-200 p-5 flex items-start gap-4 hover:border-primary/30 transition-colors cursor-pointer">
        <div class="w-10 h-10 rounded-lg bg-primary-extralight flex items-center justify-center shrink-0">
          <BookOpen :size="20" class="text-primary" />
        </div>
        <div>
          <h4 class="text-sm font-semibold text-gray-900">Documentatie</h4>
          <p class="text-xs text-gray-500 mt-1">Bekijk de volledige documentatie over AVP-processen, componenten en CAO-mappings.</p>
          <p class="text-xs text-primary mt-2 font-medium">Bekijk documentatie</p>
        </div>
      </div>

      <div class="bg-white rounded-lg border border-gray-200 p-5 flex items-start gap-4 hover:border-primary/30 transition-colors cursor-pointer">
        <div class="w-10 h-10 rounded-lg bg-primary-extralight flex items-center justify-center shrink-0">
          <Download :size="20" class="text-primary" />
        </div>
        <div>
          <h4 class="text-sm font-semibold text-gray-900">Handleiding downloaden</h4>
          <p class="text-xs text-gray-500 mt-1">Download de PDF-handleiding voor offline gebruik.</p>
          <p class="text-xs text-primary mt-2 font-medium">Parify_Handleiding_v2.0.pdf</p>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div class="mb-8">
      <h3 class="text-sm font-semibold text-gray-900 mb-4">Veelgestelde vragen</h3>
      <div class="space-y-3">
        <PDetailSection
          v-for="(faq, i) in faqs"
          :key="i"
          :title="faq.question"
          collapsible
          :default-open="false"
        >
          <p class="text-sm text-gray-600 leading-relaxed">{{ faq.answer }}</p>
        </PDetailSection>
      </div>
    </div>

    <!-- Version info -->
    <div class="bg-white rounded-lg border border-gray-200 p-5">
      <div class="flex items-start gap-3">
        <div class="w-10 h-10 rounded-lg bg-primary-extralight flex items-center justify-center shrink-0">
          <Info :size="20" class="text-primary" />
        </div>
        <div>
          <h4 class="text-sm font-semibold text-gray-900">Versie-informatie</h4>
          <div class="mt-2 space-y-1">
            <p class="text-xs text-gray-500">Applicatie: <span class="font-medium text-gray-700">Parify v2.0.0</span></p>
            <p class="text-xs text-gray-500">SETU Standaard: <span class="font-medium text-gray-700">v2.0</span></p>
            <p class="text-xs text-gray-500">Laatste update: <span class="font-medium text-gray-700">9 april 2026</span></p>
            <p class="text-xs text-gray-500">Omgeving: <span class="font-medium text-gray-700">Demo / Prototype</span></p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
