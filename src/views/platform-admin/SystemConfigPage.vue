<script setup lang="ts">
import { ref } from 'vue'
import PBadge from '@/components/ui/PBadge.vue'
import { Server, Zap, Bell, FileSpreadsheet, Bot, Code } from 'lucide-vue-next'

const featureFlags = ref([
  {
    key: 'document-ai',
    label: 'Document AI',
    description: 'Automatische extractie van arbeidsvoorwaarden uit geüploade documenten met AI.',
    icon: Bot,
    enabled: true,
  },
  {
    key: 'auto-notifications',
    label: 'Automatische notificaties',
    description: 'Automatisch versturen van herinneringen, CAO-wijzigingen en verouderingswaarschuwingen.',
    icon: Bell,
    enabled: true,
  },
  {
    key: 'excel-export',
    label: 'Excel export',
    description: 'Exporteer AVP- en M-AVP-gegevens naar Excel-bestanden voor rapportage.',
    icon: FileSpreadsheet,
    enabled: false,
  },
])
</script>

<template>
  <div>
    <!-- Header -->
    <div class="mb-6">
      <h2 class="text-lg font-semibold text-gray-900">Systeemconfiguratie</h2>
      <p class="text-sm text-gray-500 mt-0.5">Globale systeeminstellingen en feature flags</p>
    </div>

    <div class="space-y-6">
      <!-- SETU Versie -->
      <div class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="flex items-start gap-4">
          <div class="w-10 h-10 rounded-lg bg-primary-extralight flex items-center justify-center shrink-0">
            <Code :size="20" class="text-primary" />
          </div>
          <div class="flex-1">
            <div class="flex items-center gap-3">
              <h3 class="text-sm font-semibold text-gray-900">SETU Versie</h3>
              <PBadge variant="success" label="v2.0" />
            </div>
            <p class="text-sm text-gray-500 mt-1">
              Dit platform gebruikt de SETU Standaard versie 2.0 voor het uitwisselen van arbeidsvoorwaarden.
              De SETU standaard definieert de structuur en codering van 45 salariscomponenten in vier categorieen.
            </p>
            <div class="mt-3 flex items-center gap-4 text-xs text-gray-400">
              <span>Basistarief: 15 componenten</span>
              <span>Declaratie: 10 componenten</span>
              <span>Sep. Facturatie: 8 componenten</span>
              <span>Overig NOTK: 12 componenten</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Feature Flags -->
      <div class="bg-white rounded-lg border border-gray-200">
        <div class="px-6 py-4 border-b border-gray-100">
          <div class="flex items-center gap-2">
            <Zap :size="18" class="text-primary" />
            <h3 class="text-sm font-semibold text-gray-900">Feature Flags</h3>
          </div>
          <p class="text-xs text-gray-500 mt-1">Schakel platformfuncties in of uit voor alle tenants.</p>
        </div>
        <div class="divide-y divide-gray-100">
          <div
            v-for="flag in featureFlags"
            :key="flag.key"
            class="px-6 py-4 flex items-center justify-between"
          >
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                <component :is="flag.icon" :size="18" class="text-gray-500" />
              </div>
              <div>
                <h4 class="text-sm font-medium text-gray-900">{{ flag.label }}</h4>
                <p class="text-xs text-gray-500 mt-0.5">{{ flag.description }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <span :class="['text-xs font-medium', flag.enabled ? 'text-success' : 'text-gray-400']">
                {{ flag.enabled ? 'Aan' : 'Uit' }}
              </span>
              <button
                :class="[
                  'relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/30',
                  flag.enabled ? 'bg-primary' : 'bg-gray-300',
                ]"
                @click="flag.enabled = !flag.enabled"
              >
                <span
                  :class="[
                    'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out',
                    flag.enabled ? 'translate-x-5' : 'translate-x-0',
                  ]"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Systeeminformatie -->
      <div class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="flex items-center gap-2 mb-4">
          <Server :size="18" class="text-primary" />
          <h3 class="text-sm font-semibold text-gray-900">Systeeminformatie</h3>
        </div>
        <div class="grid grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Applicatie versie</p>
            <p class="text-sm text-gray-900 mt-0.5 font-medium">Parify v2.0.0</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Build datum</p>
            <p class="text-sm text-gray-900 mt-0.5 font-medium">9 april 2026</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Database</p>
            <p class="text-sm text-gray-900 mt-0.5 font-medium">PostgreSQL 16.2 (demo: in-memory mock)</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Framework</p>
            <p class="text-sm text-gray-900 mt-0.5 font-medium">Vue 3.5 + TypeScript + Tailwind CSS</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Node versie</p>
            <p class="text-sm text-gray-900 mt-0.5 font-medium">v22.x LTS</p>
          </div>
          <div>
            <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Omgeving</p>
            <p class="text-sm text-gray-900 mt-0.5 font-medium">Demo / Prototype</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
