<script setup lang="ts">
import { ref } from 'vue'
import { FileText, Check } from 'lucide-vue-next'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PTag from '@/components/ui/PTag.vue'
import PInput from '@/components/forms/PInput.vue'
import PSelect from '@/components/forms/PSelect.vue'
import PTextarea from '@/components/forms/PTextarea.vue'
import PCheckbox from '@/components/forms/PCheckbox.vue'
import PFormField from '@/components/forms/PFormField.vue'
import PStepMessage from '@/components/ui/PStepMessage.vue'
import PDataTable, { type Column } from '@/components/tables/PDataTable.vue'

// Form state
const inputValue = ref('')
const selectValue = ref('')
const textareaValue = ref('')
const checkboxValue = ref(false)

const selectOptions = [
  { value: 'elektromonteur', label: 'Elektromonteur' },
  { value: 'operator', label: 'Operator' },
  { value: 'monteur', label: 'Monteur' },
]

// Table demo data - volgens KRITIEK FORMAT: NAAM (DD-MM-'YY) + Functie
const tableColumns: Column[] = [
  { key: 'medewerker', label: 'Medewerker', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'uren', label: 'Uren/week', sortable: true },
]

const tableRows = [
  { id: 1, medewerker: 'Karim', birthDate: '12-07-\'89', function: 'Elektromonteur', status: 'actief', uren: '38' },
  { id: 2, medewerker: 'Anouk', birthDate: '03-11-\'92', function: 'Operator', status: 'wacht-op-bevestiging', uren: '32' },
  { id: 3, medewerker: 'Bram', birthDate: '28-02-\'85', function: 'Monteur', status: 'concept', uren: '40' },
]

const statusMap: Record<string, { variant: 'success' | 'warning' | 'neutral'; label: string }> = {
  actief: { variant: 'success', label: 'Actief' },
  'wacht-op-bevestiging': { variant: 'warning', label: 'Wacht op bevestiging' },
  concept: { variant: 'neutral', label: 'Concept' },
}
</script>

<template>
  <div class="space-y-12 pb-16">
    <PPageHeader 
      title="Design System" 
      description="Overzicht van alle Parify UI componenten en hun varianten."
    />

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Medewerker Display Format
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Medewerker Display Format
      </h2>
      <p class="text-sm text-gray-600">
        Medewerkers worden ALTIJD weergegeven in dit format: <strong>NAAM (DD-MM-'YY)</strong> met functie eronder.
      </p>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Voorbeeld 1 -->
        <div class="bg-white border border-gray-200 rounded-lg p-4">
          <p class="text-sm font-semibold text-gray-900">Karim (12-07-'89)</p>
          <p class="text-xs text-gray-500">Elektromonteur</p>
        </div>
        
        <!-- Voorbeeld 2 -->
        <div class="bg-white border border-gray-200 rounded-lg p-4">
          <p class="text-sm font-semibold text-gray-900">Anouk (03-11-'92)</p>
          <p class="text-xs text-gray-500">Operator</p>
        </div>
        
        <!-- Voorbeeld 3 -->
        <div class="bg-white border border-gray-200 rounded-lg p-4">
          <p class="text-sm font-semibold text-gray-900">Bram (28-02-'85)</p>
          <p class="text-xs text-gray-500">Monteur</p>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Buttons
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Buttons
      </h2>
      <p class="text-sm text-gray-600">
        Varianten: <code>primary</code>, <code>secondary</code>, <code>ghost</code>, <code>danger</code>, <code>link</code>. 
        Sizes: <code>sm</code>, <code>standard</code>, <code>lg</code>.
      </p>
      
      <div class="flex flex-wrap items-center gap-3">
        <PButton variant="primary">Primary</PButton>
        <PButton variant="secondary">Secondary</PButton>
        <PButton variant="ghost">Ghost</PButton>
        <PButton variant="danger">Danger</PButton>
        <PButton variant="link">Link</PButton>
      </div>
      
      <div class="flex flex-wrap items-center gap-3">
        <PButton variant="primary" size="sm">Small</PButton>
        <PButton variant="primary" size="standard">Standard</PButton>
        <PButton variant="primary" size="lg">Large</PButton>
      </div>
      
      <div class="flex flex-wrap items-center gap-3">
        <PButton variant="primary" disabled>Disabled Primary</PButton>
        <PButton variant="secondary" disabled>Disabled Secondary</PButton>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Badges (Status)
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Badges (Status)
      </h2>
      <p class="text-sm text-gray-600">
        <code>PBadge</code> voor statussen met tonaliteit (succes/warning/danger/info/neutral).
      </p>
      
      <div class="flex flex-wrap items-center gap-3">
        <PBadge variant="success" label="Getekend" icon="check" />
        <PBadge variant="warning" label="Wacht op actie" />
        <PBadge variant="danger" label="Verlopen" icon="inactive" />
        <PBadge variant="info" label="In behandeling" icon="clock" />
        <PBadge variant="neutral" label="Concept" />
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Tags (Categorie)
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Tags (Categorie)
      </h2>
      <p class="text-sm text-gray-600">
        <code>PTag</code> voor neutrale categorielabels (geen tonaliteit).
      </p>
      
      <div class="flex flex-wrap items-center gap-3">
        <PTag label="CAO" />
        <PTag label="SUGB" />
        <PTag label="Pensioen" />
        <PTag label="Override" :icon="Check" />
        <PTag label="Document" :icon="FileText" />
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Form Inputs
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Form Inputs
      </h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PFormField label="Tekstveld" hint="Standaard input">
          <PInput v-model="inputValue" placeholder="Typ hier..." />
        </PFormField>
        
        <PFormField label="Dropdown" hint="Met zoekfunctie">
          <PSelect v-model="selectValue" :options="selectOptions" placeholder="Selecteer functie..." />
        </PFormField>
        
        <PFormField label="Disabled input">
          <PInput v-model="inputValue" placeholder="Niet aanpasbaar" disabled />
        </PFormField>
        
        <PFormField label="Read-only input">
          <PInput v-model="inputValue" placeholder="Alleen lezen" readonly />
        </PFormField>
        
        <PFormField label="Error state" error="Dit veld is verplicht">
          <PInput v-model="inputValue" placeholder="Fout" error />
        </PFormField>
        
        <PFormField label="Blocking state">
          <PInput v-model="inputValue" placeholder="Blokkerend" blocking />
        </PFormField>
      </div>
      
      <div class="grid grid-cols-1 gap-6">
        <PFormField label="Textarea">
          <PTextarea v-model="textareaValue" placeholder="Typ een langere tekst..." />
        </PFormField>
        
        <PCheckbox v-model="checkboxValue" label="Ik ga akkoord met de voorwaarden" />
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Step Messages
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Step Messages
      </h2>
      <p class="text-sm text-gray-600">
        <code>PStepMessage</code> met Parry mascotte. Tones: info, warning, danger, success, neutral.
      </p>
      
      <div class="space-y-4">
        <PStepMessage 
          tone="info" 
          title="Informatie bericht"
          description="Dit is een informatief bericht om de gebruiker te helpen."
          :dismissable="false"
        />
        
        <PStepMessage 
          tone="warning" 
          title="Let op"
          description="Er zijn nog velden die je aandacht nodig hebben."
          :dismissable="false"
        />
        
        <PStepMessage 
          tone="danger" 
          title="Actie vereist"
          description="Je kunt niet doorgaan totdat dit is opgelost."
          :items="['Veld A is niet ingevuld', 'Document B ontbreekt']"
          :dismissable="false"
        />
        
        <PStepMessage 
          tone="success" 
          title="Klaar!"
          description="Alle velden zijn correct ingevuld."
          :dismissable="false"
        />
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Data Table
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Data Table
      </h2>
      <p class="text-sm text-gray-600">
        <code>PDataTable</code> met sorteerbare kolommen. Let op medewerker format: NAAM (DD-MM-'YY) + Functie.
      </p>
      
      <PDataTable :columns="tableColumns" :rows="tableRows">
        <template #cell-medewerker="{ row }">
          <div>
            <p class="font-medium text-gray-900">{{ row.medewerker }} ({{ row.birthDate }})</p>
            <p class="text-xs text-gray-500">{{ row.function }}</p>
          </div>
        </template>
        <template #cell-status="{ row }">
          <PBadge 
            :variant="statusMap[row.status].variant" 
            :label="statusMap[row.status].label" 
          />
        </template>
        <template #cell-uren="{ row }">
          {{ row.uren }} uur/week
        </template>
        <template #actions>
          <PButton variant="link" size="sm">Bekijken</PButton>
        </template>
      </PDataTable>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Kleuren
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Kleuren
      </h2>
      
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-primary"></div>
          <p class="text-xs text-gray-600">Primary</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-primary-dark"></div>
          <p class="text-xs text-gray-600">Primary Dark</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-success"></div>
          <p class="text-xs text-gray-600">Success</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-warning"></div>
          <p class="text-xs text-gray-600">Warning</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-danger"></div>
          <p class="text-xs text-gray-600">Danger</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-info"></div>
          <p class="text-xs text-gray-600">Info</p>
        </div>
      </div>
      
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-gray-50 border"></div>
          <p class="text-xs text-gray-600">Gray 50</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-gray-100"></div>
          <p class="text-xs text-gray-600">Gray 100</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-gray-200"></div>
          <p class="text-xs text-gray-600">Gray 200</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-gray-400"></div>
          <p class="text-xs text-gray-600">Gray 400</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-gray-600"></div>
          <p class="text-xs text-gray-600">Gray 600</p>
        </div>
        <div class="space-y-2">
          <div class="h-16 rounded-lg bg-gray-900"></div>
          <p class="text-xs text-gray-600">Gray 900</p>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════
         SECTIE: Typografie
         ═══════════════════════════════════════════════════════════════════ -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
        Typografie
      </h2>
      
      <div class="space-y-3 bg-white border border-gray-200 rounded-lg p-6">
        <p class="text-2xl font-bold text-gray-900">Heading XL (text-2xl font-bold)</p>
        <p class="text-xl font-semibold text-gray-900">Heading L (text-xl font-semibold)</p>
        <p class="text-lg font-semibold text-gray-900">Heading M (text-lg font-semibold)</p>
        <p class="text-base font-medium text-gray-900">Heading S (text-base font-medium)</p>
        <p class="text-sm text-gray-900">Body (text-sm)</p>
        <p class="text-sm text-gray-600">Body muted (text-sm text-gray-600)</p>
        <p class="text-xs text-gray-500">Caption (text-xs text-gray-500)</p>
        <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Label (text-xs uppercase tracking-wider)</p>
      </div>
    </section>
  </div>
</template>
