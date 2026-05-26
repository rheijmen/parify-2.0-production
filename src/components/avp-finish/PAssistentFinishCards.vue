<script setup lang="ts">
/**
 * @deprecated Sinds 2026-05-04 (avond): de drie tekenkeuze-cards zijn
 * vervangen door één automatische mail naar de klant + twee routes
 * ("Akkoord vastleggen" / "TM-override aanvragen") op het AM-dossier-
 * detail in TecqGroep. Dit component wordt niet meer gerenderd
 * (`v-if="false"` in AvpReportPage) maar blijft staan tot de
 * AM-dashboard + dossier-detail-pagina is gebouwd, waarna het in
 * één samenhangende cleanup verdwijnt. Canonieke spec:
 * docs/2026-05-04-namens-klant-post-completion.md
 * (zie ook §13 "Wat NIET in deze spec zit").
 *
 * --- Oorspronkelijke beschrijving (historisch) ---
 * PAssistentFinishCards — drie gelijkwaardige tekenkeuze-cards voor
 * het einde van de assistent-route (zie spec
 * docs/2026-05-03-am-assistent-route-design.md §5).
 *
 * Geen primary-bias: alle drie de cards hebben dezelfde styling en
 * actie-kleur. Onderaan een "Doe ik later"-link die het AVP op
 * status `wacht-op-tekenkeuze` zet zonder verder te springen.
 */
import { Mail, Pencil, AlertTriangle, ArrowRight, Check } from 'lucide-vue-next'

defineProps<{
  customerName: string
}>()

const emit = defineEmits<{
  'choose-customer-signs': []
  'choose-acknowledge-via-bron': []
  'choose-ter-kennisgeving': []
  defer: []
}>()
</script>

<template>
  <section class="bg-white border border-gray-200 rounded-xl p-6 mb-6">
    <header class="mb-5 flex items-start gap-3">
      <div
        class="w-10 h-10 rounded-full bg-success-light text-success flex items-center justify-center shrink-0"
      >
        <Check :size="20" />
      </div>
      <div>
        <h2 class="text-lg font-semibold text-gray-900">
          AVP-uitvraag ingevuld
        </h2>
        <p class="text-sm text-gray-600 mt-0.5">
          Je hebt het AVP voor <strong>{{ customerName }}</strong>
          volledig ingevuld. Wat is het juiste vervolg?
        </p>
      </div>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- Card 1: Klant tekent (standaard pad) -->
      <button
        type="button"
        class="group text-left p-5 rounded-xl border border-gray-200 bg-white hover:border-primary hover:shadow-sm transition-all flex flex-col"
        @click="emit('choose-customer-signs')"
      >
        <div
          class="w-10 h-10 rounded-lg bg-primary-extralight text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors"
        >
          <Mail :size="20" />
        </div>
        <h3 class="text-sm font-semibold text-gray-900 mb-1">
          Klant tekent
        </h3>
        <p class="text-xs text-gray-600 leading-relaxed flex-1">
          Tekenverzoek per mail naar de contactpersoon van
          {{ customerName }}. Standaard pad.
        </p>
        <span
          class="mt-4 text-sm font-medium text-primary inline-flex items-center gap-1"
        >
          Verstuur tekenverzoek <ArrowRight :size="14" />
        </span>
      </button>

      <!-- Card 2: Akkoord via andere bron -->
      <button
        type="button"
        class="group text-left p-5 rounded-xl border border-gray-200 bg-white hover:border-primary hover:shadow-sm transition-all flex flex-col"
        @click="emit('choose-acknowledge-via-bron')"
      >
        <div
          class="w-10 h-10 rounded-lg bg-primary-extralight text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors"
        >
          <Pencil :size="20" />
        </div>
        <h3 class="text-sm font-semibold text-gray-900 mb-1">
          Akkoord via andere bron
        </h3>
        <p class="text-xs text-gray-600 leading-relaxed flex-1">
          Klant heeft via mail, telefoon of persoonlijk akkoord gegeven.
          Datum en bewijs vastleggen.
        </p>
        <span
          class="mt-4 text-sm font-medium text-primary inline-flex items-center gap-1"
        >
          Leg vast <ArrowRight :size="14" />
        </span>
      </button>

      <!-- Card 3: Ter kennisgeving (override via TM) -->
      <button
        type="button"
        class="group text-left p-5 rounded-xl border border-gray-200 bg-white hover:border-warning hover:shadow-sm transition-all flex flex-col"
        @click="emit('choose-ter-kennisgeving')"
      >
        <div
          class="w-10 h-10 rounded-lg bg-warning-light text-warning flex items-center justify-center mb-3 group-hover:bg-warning group-hover:text-white transition-colors"
        >
          <AlertTriangle :size="20" />
        </div>
        <h3 class="text-sm font-semibold text-gray-900 mb-1">
          Ter kennisgeving
        </h3>
        <p class="text-xs text-gray-600 leading-relaxed flex-1">
          Klant reageert niet. Doorgang via Team-Manager-goedkeuring;
          audit-log + onderbouwing vereist.
        </p>
        <span
          class="mt-4 text-sm font-medium text-warning inline-flex items-center gap-1"
        >
          Vraag goedkeuring <ArrowRight :size="14" />
        </span>
      </button>
    </div>

    <div class="mt-4 text-right">
      <button
        type="button"
        class="text-xs text-gray-500 hover:text-gray-700 hover:underline"
        @click="emit('defer')"
      >
        Doe ik later vanuit dashboard
      </button>
    </div>
  </section>
</template>
