<script setup lang="ts">
/**
 * KlantbeheerPage — portfolio-overzicht voor de AM.
 *
 * Demo: alleen ABC Metaal heeft een functionele detailpagina; de
 * andere rijen geven een demo-toast die uitlegt wat normaal zou
 * gebeuren.
 */
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

interface KpiCard {
  label: string
  value: string
}
const kpis: KpiCard[] = [
  { label: 'Klanten', value: '12' },
  { label: 'Actieve plaatsingen', value: '48' },
  { label: 'Wacht op actie', value: '7' },
  { label: 'AVP geldig', value: '9' },
]

interface KlantRow {
  id: string
  naam: string
  label: string
  plaatsingen: string
  /** Aantal wachtende acties; 0 = neutrale pill */
  acties: number
  laatsteContact: string
  /** Alleen ABC Metaal heeft een werkende detailroute */
  detailRoute?: string
}
const klanten: KlantRow[] = [
  {
    id: 'abc-metaal',
    naam: 'ABC Metaal',
    label: 'Maintec',
    plaatsingen: '12 actief',
    acties: 2,
    laatsteContact: '6 mei 2026',
    detailRoute: '/app/klanten/abc-metaal',
  },
  {
    id: 'nolian',
    naam: 'Nolian Industrial Chemicals',
    label: 'Tecforce',
    plaatsingen: '6 actief',
    acties: 0,
    laatsteContact: '3 mei 2026',
  },
  {
    id: 'spermo',
    naam: 'Spermo B.V.',
    label: 'Maintec',
    plaatsingen: '4 actief',
    acties: 1,
    laatsteContact: '29 apr 2026',
  },
  {
    id: 'van-dijk',
    naam: 'Van Dijk Constructie',
    label: 'Maintec',
    plaatsingen: '8 actief',
    acties: 4,
    laatsteContact: '24 apr 2026',
  },
]

function demoToast(message: string) {
  ui.showToast(`Demo: ${message}`, 'info')
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-6 py-8 space-y-6">
    <!-- Header -->
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-gray-500">
          Klanten
        </p>
        <h1 class="text-3xl font-bold text-gray-900 leading-tight mt-1">
          Klantbeheer
        </h1>
        <p class="text-sm text-gray-600 mt-1">
          Portfolio-overzicht voor Rik Heijmen
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="px-3 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark cursor-pointer"
          @click="demoToast('hier zou een formulier voor een nieuwe klant openen.')"
        >
          + Nieuwe klant
        </button>
        <button
          type="button"
          class="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          @click="demoToast('hier zou een nieuwe AVP-uitvraag worden gestart.')"
        >
          + Start nieuwe AVP
        </button>
      </div>
    </header>

    <!-- KPI's -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div
        v-for="kpi in kpis"
        :key="kpi.label"
        class="bg-gray-100 border border-gray-200 rounded-lg p-4"
      >
        <p class="text-sm text-gray-500 font-medium">{{ kpi.label }}</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ kpi.value }}</p>
      </div>
    </section>

    <!-- Klanten-tabel -->
    <section class="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <!-- Header rij -->
      <div
        class="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.7fr_0.9fr_auto] gap-4 px-4 py-2.5 bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-500"
      >
        <span>Klant</span>
        <span>Label</span>
        <span>Plaatsingen</span>
        <span>Actie</span>
        <span>Laatste contact</span>
        <span></span>
      </div>

      <div
        v-for="(row, idx) in klanten"
        :key="row.id"
        :class="[
          'grid grid-cols-[1.4fr_0.8fr_0.8fr_0.7fr_0.9fr_auto] items-center gap-4 px-4 py-3',
          idx < klanten.length - 1 ? 'border-b border-gray-100' : '',
        ]"
      >
        <span class="font-bold text-gray-900">{{ row.naam }}</span>
        <span class="text-sm text-gray-700">{{ row.label }}</span>
        <span class="text-sm text-gray-700">{{ row.plaatsingen }}</span>
        <span>
          <span
            :class="[
              'inline-flex items-center justify-center min-w-[1.75rem] px-2 py-0.5 rounded-full text-xs font-bold',
              row.acties > 0
                ? 'bg-warning-light text-warning border border-warning/20'
                : 'bg-gray-100 text-gray-500 border border-gray-200',
            ]"
          >
            {{ row.acties }}
          </span>
        </span>
        <span class="text-sm text-gray-700">{{ row.laatsteContact }}</span>

        <RouterLink
          v-if="row.detailRoute"
          :to="row.detailRoute"
          class="text-sm text-primary hover:underline font-medium"
        >
          Open
        </RouterLink>
        <button
          v-else
          type="button"
          class="text-sm text-primary hover:underline font-medium text-left cursor-pointer"
          @click="demoToast(`hier zou de springboard van ${row.naam} openen.`)"
        >
          Open
        </button>
      </div>
    </section>
  </div>
</template>
