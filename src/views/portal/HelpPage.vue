<script setup lang="ts">
import { ref } from 'vue'
import { Mail, Phone } from 'lucide-vue-next'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PButton from '@/components/ui/PButton.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PInput from '@/components/forms/PInput.vue'
import PTextarea from '@/components/forms/PTextarea.vue'

const supportSubject = ref('')
const supportMessage = ref('')

function verstuur() {
  // In a real app this would send the support request
  supportSubject.value = ''
  supportMessage.value = ''
}

const glossaryTerms = [
  {
    term: 'AVP',
    definition: 'Arbeidsvoorwaardenprofiel — een bedrijfsbreed raamwerk van arbeidsvoorwaarden dat de basis vormt voor gelijke beloning van uitzendkrachten.',
  },
  {
    term: 'M-AVP',
    definition: 'Medewerker-Arbeidsvoorwaardenprofiel — de medewerkerspecifieke toepassing van het AVP, met de exacte looncomponenten en waarden voor een individuele plaatsing.',
  },
  {
    term: 'CAO',
    definition: 'Collectieve Arbeidsovereenkomst — een schriftelijke overeenkomst met afspraken over arbeidsvoorwaarden voor een bepaalde bedrijfstak of onderneming.',
  },
  {
    term: 'Looncomponent',
    definition: 'Een afzonderlijk onderdeel van het loon, zoals het basisuurloon, vakantiegeld, pensioenbijdrage of een toeslag.',
  },
  {
    term: 'SETU',
    definition: 'Stichting Economische Toets Uitzendbranche — de organisatie die standaarden opstelt voor de uitzendbranche, waaronder de SETU-standaard voor factuuruitwisseling.',
  },
  {
    term: 'Componentenwijzer',
    definition: 'Een hulpmiddel binnen Parify waarmee de juiste looncomponenten voor een AVP worden geselecteerd op basis van de toepasselijke CAO.',
  },
  {
    term: 'Inlenersbeloning',
    definition: 'Het principe dat uitzendkrachten recht hebben op dezelfde arbeidsvoorwaarden als vergelijkbare werknemers in dienst bij de inlener.',
  },
]
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Help &amp; Contact</h1>
      <p class="text-sm text-gray-500 mt-1">Antwoorden op de meest gestelde vragen over Parify en het AVP-proces</p>
    </div>

    <!-- AM Contact card -->
    <div class="bg-white rounded-lg border border-gray-200 p-6">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
            <span class="text-sm font-bold text-primary">RH</span>
          </div>
          <div>
            <p class="font-semibold text-gray-900">Rik Heijmen</p>
            <p class="text-xs text-gray-500">Jouw accountmanager</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <PButton variant="secondary">
            <Mail :size="16" />
            E-mail
          </PButton>
          <PButton variant="ghost">
            <Phone :size="16" />
            Bellen
          </PButton>
        </div>
      </div>
    </div>

    <!-- FAQ section -->
    <div class="space-y-2">
      <h2 class="text-lg font-semibold text-gray-900">Veelgestelde vragen</h2>

      <PDetailSection title="Wat is een arbeidsvoorwaardenprofiel (AVP)?" collapsible :default-open="false">
        <div class="text-sm text-gray-700 space-y-2">
          <p>
            Een <strong>Arbeidsvoorwaardenprofiel (AVP)</strong> is een bedrijfsbreed raamwerk dat de arbeidsvoorwaarden vastlegt die van toepassing zijn op uitzendkrachten die bij jouw organisatie worden geplaatst.
          </p>
          <p>
            Het AVP is gebaseerd op de geldende CAO en het principe van inlenersbeloning: uitzendkrachten hebben recht op dezelfde arbeidsvoorwaarden als vergelijkbare werknemers in jouw eigen dienst. Het AVP beschrijft welke looncomponenten — zoals basisuurloon, vakantiegeld, toeslagen en pensioen — van toepassing zijn.
          </p>
          <p>
            Een getekend AVP vormt de basis voor alle individuele M-AVP's van medewerkers die bij je worden geplaatst. Het heeft doorgaans een looptijd van twee jaar en wordt bij wijzigingen in de CAO opnieuw aangemaakt.
          </p>
        </div>
      </PDetailSection>

      <PDetailSection title="Wat is een M-AVP?" collapsible :default-open="false">
        <div class="text-sm text-gray-700 space-y-2">
          <p>
            Een <strong>M-AVP (Medewerker-AVP)</strong> is de medewerkerspecifieke toepassing van het overkoepelende AVP. Het wordt aangemaakt voor elke individuele uitzendkracht die bij jouw organisatie wordt geplaatst.
          </p>
          <p>In het M-AVP staan onder andere:</p>
          <ul class="list-disc ml-5 space-y-1">
            <li>De naam en functie van de medewerker</li>
            <li>De plaatsingsdatum</li>
            <li>Een gedetailleerd overzicht van alle looncomponenten met hun waarden</li>
            <li>Het totale berekende uurtarief</li>
          </ul>
          <p>
            Wanneer een nieuwe medewerker wordt geplaatst, ontvang je een verzoek om het bijbehorende M-AVP te bevestigen. Na bevestiging is de plaatsing actief.
          </p>
        </div>
      </PDetailSection>

      <PDetailSection title="Waarom verandert mijn loon of tarief?" collapsible :default-open="false">
        <div class="text-sm text-gray-700 space-y-2">
          <p>
            Tarieven en looncomponenten kunnen veranderen door:
          </p>
          <ul class="list-disc ml-5 space-y-1">
            <li><strong>CAO-wijzigingen</strong> — periodieke loonsverhogingen of wijzigingen in arbeidsvoorwaarden die voortkomen uit CAO-onderhandelingen</li>
            <li><strong>AVP-updates</strong> — wanneer je AVP wordt herzien, worden de componenten opnieuw berekend</li>
            <li><strong>Wettelijke wijzigingen</strong> — zoals aanpassingen in het minimumloon of pensioenwetgeving</li>
          </ul>
          <p>
            Parify informeert je via de Inbox zodra een wijziging impact heeft op je AVP of M-AVP's. Je ontvangt altijd een overzicht van wat er precies verandert voordat je akkoord gaat.
          </p>
        </div>
      </PDetailSection>

      <PDetailSection title="Hoe onderteken ik een AVP?" collapsible :default-open="false">
        <div class="text-sm text-gray-700 space-y-2">
          <p>
            Wanneer je accountmanager een AVP ter beoordeling aanbiedt, verschijnt er een melding in je <strong>Inbox</strong>. Volg deze stappen:
          </p>
          <ol class="list-decimal ml-5 space-y-1">
            <li>Open de melding in je Inbox</li>
            <li>Bekijk alle secties van het AVP zorgvuldig: bedrijfsgegevens, CAO-informatie en looncomponenten</li>
            <li>Voeg eventueel een opmerking toe als je vragen of opmerkingen hebt</li>
            <li>Klik op <strong>"Ondertekenen"</strong> als je akkoord gaat</li>
            <li>Bevestig je keuze in het bevestigingsvenster</li>
          </ol>
          <p>
            Na ondertekening ontvangt je accountmanager automatisch een bevestiging. Het AVP krijgt de status <strong>"Getekend"</strong>.
          </p>
        </div>
      </PDetailSection>

      <PDetailSection title="Hoe voeg ik een document toe?" collapsible :default-open="false">
        <div class="text-sm text-gray-700 space-y-2">
          <p>
            Je kunt documenten toevoegen via de knop <strong>"Document uploaden"</strong> in het Dossiercentrum, of direct via <strong>Document uploaden</strong> in het menu. Ga als volgt te werk:
          </p>
          <ol class="list-decimal ml-5 space-y-1">
            <li>Navigeer naar het <strong>Dossiercentrum</strong> en klik op "Document uploaden &rarr;"</li>
            <li>Sleep je bestand naar het uploadvenster of klik om het te selecteren</li>
            <li>Het document wordt verwerkt door de Smart Document Engine van Parify</li>
            <li>Parify stelt automatisch het juiste documenttype en de koppeling voor</li>
          </ol>
          <p>
            Ondersteunde formaten: PDF, Word (.docx) en Excel (.xlsx). Maximale bestandsgrootte: 25 MB.
          </p>
        </div>
      </PDetailSection>

      <PDetailSection title="Wat gebeurt er na ondertekening?" collapsible :default-open="false">
        <div class="text-sm text-gray-700 space-y-2">
          <p>Na ondertekening van een AVP verloopt het proces als volgt:</p>
          <ul class="list-disc ml-5 space-y-1">
            <li>Het AVP wordt vastgelegd met de status <strong>"Getekend"</strong> en kan niet meer worden gewijzigd</li>
            <li>Jouw accountmanager ontvangt een bevestiging en kan M-AVP's aanmaken voor nieuwe plaatsingen</li>
            <li>Het getekende AVP is altijd terug te vinden in het Dossiercentrum</li>
            <li>Parify bewaakt de looptijd: je ontvangt tijdig een signaal wanneer het AVP bijna verloopt</li>
            <li>Bij CAO-wijzigingen wordt automatisch een nieuwe versie van het AVP aangemaakt ter beoordeling</li>
          </ul>
          <p>
            Heb je toch vragen na ondertekening? Neem contact op met je accountmanager via de knop hieronder.
          </p>
        </div>
      </PDetailSection>
    </div>

    <!-- Glossarium -->
    <div class="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
      <h2 class="text-lg font-semibold text-gray-900">Begrippenlijst</h2>
      <dl class="space-y-4">
        <div
          v-for="item in glossaryTerms"
          :key="item.term"
          class="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-1 sm:gap-4"
        >
          <dt class="text-sm font-semibold text-gray-800">{{ item.term }}</dt>
          <dd class="text-sm text-gray-600">{{ item.definition }}</dd>
        </div>
      </dl>
    </div>

    <!-- Support form -->
    <div class="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
      <h2 class="text-lg font-semibold text-gray-900">Ondersteuning</h2>
      <p class="text-sm text-gray-500">Staat je vraag er niet tussen? Stuur ons een bericht en je accountmanager neemt contact met je op.</p>
      <div class="space-y-4">
        <PFormField label="Onderwerp">
          <PInput v-model="supportSubject" placeholder="Waar gaat je vraag over?" />
        </PFormField>
        <PFormField label="Bericht">
          <PTextarea v-model="supportMessage" :rows="4" placeholder="Beschrijf je vraag of probleem..." />
        </PFormField>
        <PButton variant="primary" @click="verstuur">Verstuur</PButton>
      </div>
    </div>
  </div>
</template>
