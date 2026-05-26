<script setup lang="ts">
/**
 * KlantDetailPage — relatie-springboard voor één klant.
 *
 * Demo-pagina (ABC Metaal). Eén entry-point voor de AM met KPI's,
 * medewerker-tabel (waarvan Karim klikbaar is en doorlinkt naar de
 * Medewerker-springboard), activiteit, notities/contactpersonen en
 * AVP. Statisch — alleen Karim's link is functioneel; de rest geeft
 * een demo-toast met uitleg.
 */
import { ref } from 'vue'
import { ChevronLeft } from 'lucide-vue-next'
import { useUiStore } from '@/stores/ui'
import PUnderlineTabs from '@/components/ui/PUnderlineTabs.vue'

const ui = useUiStore()

const activityTab = ref('recent')
const activityTabs = [
  { key: 'recent', label: 'Recent', count: 4 },
  { key: 'aankomend', label: 'Aankomend', count: 2 },
]

interface KpiCard {
  label: string
  value: string
}
const kpis: KpiCard[] = [
  { label: 'Actieve plaatsingen', value: '12' },
  { label: 'AVP geldig', value: '1' },
  { label: 'Wacht op actie', value: '2' },
  { label: 'Laatste contact', value: '6 mei 2026' },
]

interface MedewerkerRow {
  id: string
  voornaam: string
  geboortedatum: string
  functie: string
  status: string
  statusVariant: 'bezig' | 'wacht' | 'actief'
  /** alleen Karim heeft een werkende link */
  detailRoute?: string
}
const medewerkers: MedewerkerRow[] = [
  {
    id: 'anouk',
    voornaam: 'Anouk',
    geboortedatum: '3-2-1995',
    functie: 'monteur',
    status: 'M-AVP bezig',
    statusVariant: 'bezig',
  },
  {
    id: 'bram',
    voornaam: 'Bram',
    geboortedatum: '22-11-1982',
    functie: 'lasser',
    status: 'Wacht plaatsing',
    statusVariant: 'wacht',
  },
  {
    id: 'karim',
    voornaam: 'Karim',
    geboortedatum: '12-7-1989',
    functie: 'elektricien',
    status: 'Actief',
    statusVariant: 'actief',
    detailRoute: '/app/medewerkers/karim',
  },
  {
    id: 'sanne',
    voornaam: 'Sanne',
    geboortedatum: '8-5-1990',
    functie: 'constructeur',
    status: 'Actief',
    statusVariant: 'actief',
  },
]

const recentActivity = [
  { date: '6 mei', text: 'Mail geopend door Tonnie' },
  { date: '4 mei', text: 'Reminder verstuurd voor M-AVP Anouk' },
  { date: '28 apr', text: 'M-AVP Bram afgerond namens klant' },
  { date: '10 mrt', text: 'AVP getekend door Tonnie' },
]
const upcomingActivity = [
  { date: '13 mei', text: 'Volg M-AVP Anouk op als er geen reactie is' },
  { date: '20 mei', text: 'Bel Susanna voor evaluatie Q2 plaatsingen' },
]

const contactpersonen = [
  {
    naam: 'Susanna Linker',
    functie: 'HR Manager · klantcontactpersoon',
    email: 's.linker@abcmetaal.nl',
  },
  {
    naam: 'Tonnie van Dijk',
    functie: 'Eigenaar · tekenbevoegd',
    email: 'tonnie@abcmetaal.nl',
  },
]

function demoToast(message: string) {
  ui.showToast(`Demo: ${message}`, 'info')
}

function statusPillClass(variant: MedewerkerRow['statusVariant']): string {
  switch (variant) {
    case 'actief':
      return 'bg-success-light text-success border-success/20'
    case 'bezig':
      return 'bg-info-light text-info border-info/20'
    case 'wacht':
    default:
      return 'bg-warning-light text-warning border-warning/20'
  }
}

function onMedewerkerClick(row: MedewerkerRow) {
  if (!row.detailRoute) {
    demoToast(`hier zou de springboard van ${row.voornaam} openen.`)
  }
  // RouterLink handelt de navigatie zelf wanneer detailRoute is gezet.
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-6 py-8 space-y-6">
    <!-- Crumb -->
    <div class="flex items-center gap-2 text-sm">
      <RouterLink
        to="/app/klantbeheer"
        class="inline-flex items-center gap-1 text-primary hover:underline font-medium"
      >
        <ChevronLeft :size="16" />
        Klanten
      </RouterLink>
      <span class="text-gray-400">/</span>
      <span class="text-gray-900 font-medium">ABC Metaal</span>
    </div>

    <!-- Header -->
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-gray-500">
          Klant overzicht
        </p>
        <h1 class="text-3xl font-bold text-gray-900 leading-tight mt-1">
          ABC Metaal
        </h1>
        <p class="text-sm text-gray-600 mt-1">
          KvK 12345678 · Amsterdam · label Maintec · accountmanager Rik Heijmen
          ·
          <button
            type="button"
            class="text-primary hover:underline font-medium cursor-pointer"
            @click="demoToast('hier zou een formulier openen om de klantgegevens aan te passen.')"
          >
            Pas aan
          </button>
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          @click="demoToast('hier zou een nieuwe AVP-uitvraag worden gestart voor ABC Metaal.')"
        >
          Nieuwe AVP
        </button>
        <button
          type="button"
          class="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          @click="demoToast('hier zou een notitie-formulier opengaan.')"
        >
          Notitie
        </button>
        <button
          type="button"
          class="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          @click="demoToast('hier zou een mail-template aan ABC Metaal openen.')"
        >
          Mail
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

    <!-- Medewerkers -->
    <section>
      <div class="flex items-center justify-between mb-2">
        <h2 class="text-lg font-bold text-gray-900">Medewerkers</h2>
        <button
          type="button"
          class="text-sm text-primary hover:underline font-medium cursor-pointer"
          @click="demoToast('hier zou de volledige medewerkers-lijst voor ABC Metaal openen (12 stuks).')"
        >
          Bekijk alle (12)
        </button>
      </div>

      <div class="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div
          v-for="(row, idx) in medewerkers"
          :key="row.id"
          :class="[
            'grid grid-cols-[1.2fr_0.7fr_0.9fr_0.8fr_auto] items-center gap-4 px-4 py-3',
            idx < medewerkers.length - 1 ? 'border-b border-gray-100' : '',
          ]"
        >
          <span class="font-bold text-gray-900">{{ row.voornaam }}</span>
          <span class="text-sm text-gray-500">{{ row.geboortedatum }}</span>
          <span class="text-sm text-gray-500">{{ row.functie }}</span>
          <span
            :class="[
              'inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-bold whitespace-nowrap w-fit',
              statusPillClass(row.statusVariant),
            ]"
          >
            {{ row.status }}
          </span>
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
            @click="onMedewerkerClick(row)"
          >
            Open
          </button>
        </div>
      </div>
    </section>

    <!-- Activiteit -->
    <section class="bg-white border border-gray-200 rounded-lg p-5">
      <h2 class="text-lg font-bold text-gray-900 mb-3">Activiteit</h2>
      <PUnderlineTabs v-model="activityTab" :tabs="activityTabs" />

      <ul v-if="activityTab === 'recent'" class="mt-4 divide-y divide-gray-100">
        <li
          v-for="(item, idx) in recentActivity"
          :key="idx"
          class="grid grid-cols-[80px_1fr] gap-3 py-2.5 text-sm"
        >
          <span class="text-gray-500">{{ item.date }}</span>
          <span class="text-gray-900">{{ item.text }}</span>
        </li>
      </ul>

      <ul v-else class="mt-4 space-y-2">
        <li
          v-for="(item, idx) in upcomingActivity"
          :key="idx"
          class="grid grid-cols-[80px_1fr_auto] gap-3 items-center px-3 py-2 rounded-lg bg-info-light border border-info/20"
        >
          <span class="text-xs font-bold text-info">{{ item.date }}</span>
          <span class="text-sm font-medium text-gray-900">{{ item.text }}</span>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-900 text-white text-xs font-bold">
            Notificatie
          </span>
        </li>
      </ul>

      <p class="mt-4 text-sm">
        <button
          type="button"
          class="text-primary hover:underline font-medium cursor-pointer"
          @click="demoToast('hier zou de volledige tijdlijn opengaan.')"
        >
          Volledige tijdlijn
        </button>
      </p>
    </section>

    <!-- Notities + contactpersonen -->
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div>
        <div class="flex items-center justify-between mb-2">
          <h2 class="text-lg font-bold text-gray-900">Notities</h2>
          <button
            type="button"
            class="text-sm text-primary hover:underline font-medium cursor-pointer"
            @click="demoToast('hier zou een notitie-formulier opengaan.')"
          >
            Toevoegen
          </button>
        </div>
        <article class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p class="text-sm text-gray-900 leading-relaxed">
            Klant antwoordt traag op email — bel rechtstreeks (Tonnie heeft
            voicemail vol, Susanna is bereikbaar tussen 10-12u).
          </p>
          <footer class="text-xs text-gray-500 mt-2">Rik · 4 mei 2026</footer>
        </article>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <h2 class="text-lg font-bold text-gray-900">
            Contactpersonen · {{ contactpersonen.length }}
          </h2>
          <button
            type="button"
            class="text-sm text-primary hover:underline font-medium cursor-pointer"
            @click="demoToast('hier zou de Contactpersonen-beheerpagina openen.')"
          >
            Beheer
          </button>
        </div>
        <div class="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100">
          <div
            v-for="cp in contactpersonen"
            :key="cp.email"
            class="px-4 py-3"
          >
            <p class="font-bold text-gray-900">{{ cp.naam }}</p>
            <p class="text-sm text-gray-500">{{ cp.functie }}</p>
            <button
              type="button"
              class="text-sm text-primary hover:underline font-medium cursor-pointer mt-1"
              @click="demoToast(`hier zou een mail aan ${cp.email} worden voorbereid.`)"
            >
              {{ cp.email }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- AVP -->
    <section>
      <h2 class="text-lg font-bold text-gray-900 mb-2">AVP</h2>
      <article class="bg-white border border-gray-200 rounded-lg p-5">
        <div class="flex items-start justify-between gap-4 mb-3">
          <div>
            <h3 class="font-bold text-gray-900">
              AVP — ABC Metaal — 2026 · v1.0
            </h3>
            <p class="text-sm text-gray-500 mt-1">
              Getekend door Tonnie van Dijk · 10-3-2026 · geldig tot 31-12-2026
            </p>
          </div>
          <span class="inline-flex items-center px-3 py-1 rounded-full bg-gray-900 text-white text-xs font-bold">
            Getekend
          </span>
        </div>
        <div class="flex flex-wrap gap-4 text-sm">
          <button
            type="button"
            class="text-primary hover:underline font-medium cursor-pointer"
            @click="demoToast('hier zou de AVP openen in de viewer.')"
          >
            Bekijk AVP
          </button>
          <button
            type="button"
            class="text-primary hover:underline font-medium cursor-pointer"
            @click="demoToast('hier zou een versie-overzicht openen (3 versies).')"
          >
            Versies (3)
          </button>
          <button
            type="button"
            class="text-primary hover:underline font-medium cursor-pointer"
            @click="demoToast('hier zou een JSON-download starten.')"
          >
            Download JSON
          </button>
          <button
            type="button"
            class="text-primary hover:underline font-medium cursor-pointer"
            @click="demoToast('hier zou een PDF-download starten.')"
          >
            Download PDF
          </button>
        </div>
      </article>
    </section>
  </div>
</template>
