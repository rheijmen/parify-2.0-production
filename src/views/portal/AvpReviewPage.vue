<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMockDataStore } from '@/stores/mock-data'
import { useUiStore } from '@/stores/ui'
import PDetailSection from '@/components/detail/PDetailSection.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PButton from '@/components/ui/PButton.vue'
import PTextarea from '@/components/forms/PTextarea.vue'
import PFormField from '@/components/forms/PFormField.vue'
import type { SalaryComponent } from '@/types'
import {
  ArrowLeft, FileText, CalendarClock,
  Coins, ListChecks, CheckCircle2, XCircle,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const store = useMockDataStore()
const ui = useUiStore()

const avpId = computed(() => route.params.id as string)
const avp = computed(() => store.avpById(avpId.value))
const customer = computed(() => avp.value ? store.customerById(avp.value.customerId) : null)

// Resolve component names
const avpComponents = computed<SalaryComponent[]>(() => {
  if (!avp.value) return []
  return avp.value.components
    .map((cId: string) => store.componentById(cId))
    .filter((c): c is SalaryComponent => c !== undefined)
})

const basistariefComponents = computed(() => avpComponents.value.filter(c => c.category === 'basistarief'))
const declaratieComponents = computed(() => avpComponents.value.filter(c => c.category === 'declaratie'))
const separateComponents = computed(() => avpComponents.value.filter(c => c.category === 'separate-facturatie'))
const overigComponents = computed(() => avpComponents.value.filter(c => c.category === 'overig-notk'))

const comment = ref('')
const showConfirmation = ref(false)
const signed = ref(false)

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'danger' | 'info'; label: string; icon?: 'check' | 'send' | 'clock' }> = {
  'concept': { variant: 'info', label: 'Concept', icon: 'clock' },
  'uitvraag-verstuurd': { variant: 'warning', label: 'Ter beoordeling', icon: 'send' },
  'in-behandeling': { variant: 'warning', label: 'In behandeling', icon: 'clock' },
  'getekend': { variant: 'success', label: 'Getekend', icon: 'check' },
  'verlopen': { variant: 'danger', label: 'Verlopen' },
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })
}

function handleSign() {
  showConfirmation.value = true
}

function confirmSign() {
  if (avp.value) {
    store.updateAvpStatus(avp.value.id, 'getekend')
  }
  signed.value = true
  showConfirmation.value = false
  ui.showToast('AVP succesvol ondertekend!', 'success')
}

function handleReject() {
  if (avp.value) {
    store.updateAvpStatus(avp.value.id, 'concept')
  }
  ui.showToast('AVP is afgewezen. Je accountmanager wordt op de hoogte gesteld.', 'warning')
  router.push('/portal/inbox')
}
</script>

<template>
  <div v-if="avp" class="space-y-6">
    <!-- Back + Header -->
    <div>
      <PButton
        variant="ghost"
        size="standard"
        class="!h-8 !px-2 !text-sm mb-4 text-gray-500"
        @click="router.push('/portal/inbox')"
      >
        <ArrowLeft :size="16" />
        Terug naar inbox
      </PButton>

      <div class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-12 h-12 rounded-lg bg-primary-light flex items-center justify-center flex-shrink-0">
              <FileText :size="24" class="text-primary" />
            </div>
            <div>
              <h1 class="text-xl font-bold text-gray-900">
                Arbeidsvoorwaardenpakket v{{ avp.version }}
              </h1>
              <p class="text-gray-500 mt-0.5">{{ avp.customerName }} - {{ avp.caoName }}</p>
              <div class="flex items-center gap-3 mt-2 text-xs text-gray-400">
                <span class="flex items-center gap-1">
                  <CalendarClock :size="12" />
                  Geldig t/m {{ formatDate(avp.expiresAt) }}
                </span>
              </div>
            </div>
          </div>
          <PBadge
            :variant="signed ? 'success' : (statusConfig[avp.status]?.variant ?? 'info')"
            :label="signed ? 'Ondertekend' : (statusConfig[avp.status]?.label ?? avp.status)"
            :icon="signed ? 'check' : statusConfig[avp.status]?.icon"
          />
        </div>
      </div>
    </div>

    <!-- Success state -->
    <div v-if="signed" class="bg-success-light border border-green-200 rounded-lg p-8 text-center">
      <CheckCircle2 :size="48" class="mx-auto text-success" />
      <h2 class="text-lg font-semibold text-gray-900 mt-4">AVP succesvol ondertekend</h2>
      <p class="text-gray-500 mt-2 max-w-md mx-auto">
        Het arbeidsvoorwaardenpakket is ondertekend en bevestigd. Je accountmanager ontvangt hiervan een bevestiging.
      </p>
      <PButton class="mt-6" @click="router.push('/portal/dashboard')">
        Terug naar dashboard
      </PButton>
    </div>

    <!-- Confirmation dialog -->
    <div v-else-if="showConfirmation" class="bg-white rounded-lg border border-gray-200 p-8 text-center">
      <div class="w-16 h-16 rounded-full bg-primary-light flex items-center justify-center mx-auto">
        <FileText :size="32" class="text-primary" />
      </div>
      <h2 class="text-lg font-semibold text-gray-900 mt-4">AVP ondertekenen?</h2>
      <p class="text-gray-500 mt-2 max-w-md mx-auto">
        Je staat op het punt het arbeidsvoorwaardenpakket v{{ avp.version }} voor {{ avp.customerName }} digitaal te ondertekenen.
        Deze actie is definitief.
      </p>
      <div class="flex items-center justify-center gap-3 mt-6">
        <PButton variant="secondary" @click="showConfirmation = false">Annuleren</PButton>
        <PButton @click="confirmSign">Ja, ondertekenen</PButton>
      </div>
    </div>

    <!-- Review content -->
    <template v-else>
      <!-- Bedrijfsgegevens -->
      <PDetailSection title="Bedrijfsgegevens">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">Bedrijfsnaam</p>
            <p class="text-sm text-gray-900 mt-1">{{ avp.customerName }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">Contactpersoon</p>
            <p class="text-sm text-gray-900 mt-1">{{ customer?.contactPerson ?? '-' }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">E-mail</p>
            <p class="text-sm text-gray-900 mt-1">{{ customer?.email ?? '-' }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">Telefoon</p>
            <p class="text-sm text-gray-900 mt-1">{{ customer?.phone ?? '-' }}</p>
          </div>
        </div>
      </PDetailSection>

      <!-- CAO informatie -->
      <PDetailSection title="CAO informatie">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">CAO</p>
            <p class="text-sm text-gray-900 mt-1">{{ avp.caoName }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">Versie</p>
            <p class="text-sm text-gray-900 mt-1">v{{ avp.version }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">Aangemaakt op</p>
            <p class="text-sm text-gray-900 mt-1">{{ formatDate(avp.createdAt) }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">Geldig tot</p>
            <p class="text-sm text-gray-900 mt-1">{{ formatDate(avp.expiresAt) }}</p>
          </div>
        </div>
      </PDetailSection>

      <!-- Salariscomponenten -->
      <PDetailSection title="Salariscomponenten">
        <!-- Basistarief -->
        <div v-if="basistariefComponents.length" class="mb-6">
          <h4 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
            <Coins :size="14" />
            Basistarief componenten
          </h4>
          <div class="space-y-2">
            <div
              v-for="comp in basistariefComponents"
              :key="comp!.id"
              class="flex items-start justify-between py-2 border-b border-gray-50 last:border-0"
            >
              <div>
                <p class="text-sm font-medium text-gray-900">{{ comp!.name }}</p>
                <p class="text-xs text-gray-500">{{ comp!.description }}</p>
              </div>
              <PBadge v-if="comp!.mandatory" variant="info" label="Verplicht" />
            </div>
          </div>
        </div>

        <!-- Declaratie -->
        <div v-if="declaratieComponents.length" class="mb-6">
          <h4 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
            <ListChecks :size="14" />
            Declaratiecomponenten
          </h4>
          <div class="space-y-2">
            <div
              v-for="comp in declaratieComponents"
              :key="comp!.id"
              class="flex items-start justify-between py-2 border-b border-gray-50 last:border-0"
            >
              <div>
                <p class="text-sm font-medium text-gray-900">{{ comp!.name }}</p>
                <p class="text-xs text-gray-500">{{ comp!.description }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Separate facturatie -->
        <div v-if="separateComponents.length" class="mb-6">
          <h4 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Separate facturatie</h4>
          <div class="space-y-2">
            <div
              v-for="comp in separateComponents"
              :key="comp!.id"
              class="py-2 border-b border-gray-50 last:border-0"
            >
              <p class="text-sm font-medium text-gray-900">{{ comp!.name }}</p>
              <p class="text-xs text-gray-500">{{ comp!.description }}</p>
            </div>
          </div>
        </div>

        <!-- Overig -->
        <div v-if="overigComponents.length">
          <h4 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Overige componenten</h4>
          <div class="space-y-2">
            <div
              v-for="comp in overigComponents"
              :key="comp!.id"
              class="py-2 border-b border-gray-50 last:border-0"
            >
              <p class="text-sm font-medium text-gray-900">{{ comp!.name }}</p>
              <p class="text-xs text-gray-500">{{ comp!.description }}</p>
            </div>
          </div>
        </div>

        <div v-if="avpComponents.length === 0" class="text-sm text-gray-400 py-4 text-center">
          Er zijn nog geen componenten toegevoegd aan dit AVP.
        </div>
      </PDetailSection>

      <!-- Aanvullende voorwaarden -->
      <PDetailSection title="Aanvullende voorwaarden">
        <div class="space-y-3 text-sm text-gray-700">
          <p>De arbeidsvoorwaarden zijn conform de geldende CAO <strong>{{ avp.caoName }}</strong> en de inlenersbeloning zoals vastgesteld door de ABU/NBBU.</p>
          <p>Alle genoemde componenten zijn inclusief de wettelijk verplichte opslagen voor vakantiegeld, pensioen en sociale lasten, tenzij anders vermeld.</p>
          <p>Dit AVP is geldig voor de duur van <strong>2 jaar</strong>, ingaand op {{ formatDate(avp.createdAt) }} en eindigend op {{ formatDate(avp.expiresAt) }}.</p>
        </div>
      </PDetailSection>

      <!-- Opmerkingen -->
      <PDetailSection title="Opmerkingen">
        <PFormField label="Heb je opmerkingen of vragen bij dit AVP?" help-text="Je opmerkingen worden doorgestuurd naar je accountmanager.">
          <PTextarea
            v-model="comment"
            placeholder="Typ hier je opmerkingen..."
            :rows="4"
          />
        </PFormField>
      </PDetailSection>

      <!-- Action bar -->
      <div class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p class="text-sm text-gray-500">
            Door te ondertekenen ga je akkoord met de bovenstaande arbeidsvoorwaarden.
          </p>
          <div class="flex items-center gap-3">
            <PButton variant="danger" @click="handleReject">
              <XCircle :size="16" />
              Afwijzen
            </PButton>
            <PButton @click="handleSign">
              <CheckCircle2 :size="16" />
              Ondertekenen
            </PButton>
          </div>
        </div>
      </div>
    </template>
  </div>

  <!-- Not found -->
  <div v-else class="bg-white rounded-lg border border-gray-200 p-12 text-center">
    <FileText :size="48" class="mx-auto text-gray-300" />
    <h2 class="text-lg font-semibold text-gray-900 mt-4">AVP niet gevonden</h2>
    <p class="text-gray-500 mt-2">Het gevraagde arbeidsvoorwaardenpakket kon niet worden gevonden.</p>
    <PButton variant="secondary" class="mt-4" @click="router.push('/portal/inbox')">
      Terug naar inbox
    </PButton>
  </div>
</template>
