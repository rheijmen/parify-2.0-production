<script setup lang="ts">
import { ref, computed } from 'vue'
import { ShieldCheck, ShieldAlert, Mail, FileText, Check, X, Clock } from 'lucide-vue-next'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PDataTable from '@/components/tables/PDataTable.vue'

/**
 * "Namens klant"-override goedkeuringen (placeholder voor demo).
 *
 * Volgens Roles & Rights §9.3 is dit een blocking, twee-staps workflow:
 *   1. AM vraagt override aan met bewijs (Notes, e-mailrefs, documenten)
 *   2. Team Manager (of HR Admin als backstop) keurt goed/af
 *
 * Toegang: team-manager, hr-admin.
 */

type OverrideStatus = 'pending' | 'approved' | 'rejected'

interface OverrideRequest {
  id: string
  customer: string
  dossier: string
  dossierType: 'AVP' | 'M-AVP'
  requestedBy: string
  requestedByRole: string
  requestedAt: string
  reason: string
  evidence: { kind: 'note' | 'email' | 'document'; label: string }[]
  status: OverrideStatus
}

const requests = ref<OverrideRequest[]>([
  {
    id: 'or-001',
    customer: 'Spermo B.V.',
    dossier: 'M-AVP m-avp-019 — Harm Dijkstra (Draaier)',
    dossierType: 'M-AVP',
    requestedBy: 'Rik Heijmen',
    requestedByRole: 'Accountmanager Maintec',
    requestedAt: '27-04-2026 13:05',
    reason: 'Klant geeft telefonisch akkoord maar weigert digitaal te tekenen. M-AVP twee keer verstuurd zonder reactie binnen termijn.',
    evidence: [
      { kind: 'note', label: 'Dossier-notes (3 gespreksverslagen)' },
      { kind: 'email', label: 'E-mailthread 22-04 t/m 27-04 (5 berichten)' },
      { kind: 'document', label: 'Plaatsingsbevestiging.pdf' },
    ],
    status: 'pending',
  },
  {
    id: 'or-002',
    customer: 'Nolian Industrial Chemicals B.V.',
    dossier: 'AVP avp-007 v1.0',
    dossierType: 'AVP',
    requestedBy: 'Jamie Scheffer',
    requestedByRole: 'Accountmanager Maintec',
    requestedAt: '26-04-2026 09:40',
    reason: 'Tekenbevoegd persoon langdurig afwezig. Inhoudelijk akkoord van Customer Admin per e-mail.',
    evidence: [
      { kind: 'email', label: 'Akkoord-mail Customer Admin (24-04)' },
      { kind: 'note', label: 'Dossier-notes' },
    ],
    status: 'pending',
  },
  {
    id: 'or-003',
    customer: 'Leading Installatiemonteur B.V.',
    dossier: 'M-AVP m-avp-014 — Pieter Achterberg',
    dossierType: 'M-AVP',
    requestedBy: 'Rik Heijmen',
    requestedByRole: 'Accountmanager Maintec',
    requestedAt: '24-04-2026 16:12',
    reason: 'Klant minimaal-meewerken modus; M-AVP verstuurd, geen reactie.',
    evidence: [
      { kind: 'note', label: 'Dossier-notes' },
      { kind: 'document', label: 'Verzendbevestiging.pdf' },
    ],
    status: 'approved',
  },
])

const pending = computed(() => requests.value.filter(r => r.status === 'pending'))

const decidedRows = computed(() =>
  requests.value
    .filter(r => r.status !== 'pending')
    .map(r => ({
      id: r.id,
      customer: r.customer,
      dossier: r.dossier,
      requestedBy: r.requestedBy,
      status: r.status,
    }))
)

const decidedColumns = [
  { key: 'customer', label: 'Klant', sortable: true },
  { key: 'dossier', label: 'Dossier' },
  { key: 'requestedBy', label: 'Aangevraagd door', sortable: true },
  { key: 'status', label: 'Beslissing', sortable: true },
] as const

function approve(id: string) {
  const r = requests.value.find(x => x.id === id)
  if (r) r.status = 'approved'
}

function reject(id: string) {
  const r = requests.value.find(x => x.id === id)
  if (r) r.status = 'rejected'
}

const evidenceIcon = {
  note: FileText,
  email: Mail,
  document: FileText,
}
</script>

<template>
  <div>
    <PPageHeader
      title="Override-goedkeuringen"
      subtitle='"Namens klant"-aanvragen wachten op jouw beslissing — dossier blijft geblokkeerd tot goedkeuring of afwijzing'
    >
      <template #actions>
        <div class="flex items-center gap-2 px-3 py-1.5 rounded-md bg-warning-light border border-warning/20">
          <Clock :size="14" class="text-warning" />
          <span class="text-xs font-medium text-warning">{{ pending.length }} openstaand</span>
        </div>
      </template>
    </PPageHeader>

    <!-- Pending requests -->
    <div v-if="pending.length > 0" class="space-y-3 mb-8">
      <h2 class="text-sm font-semibold text-gray-900 mb-2">Wachten op goedkeuring</h2>
      <div
        v-for="req in pending"
        :key="req.id"
        class="bg-white rounded-lg border border-warning/30 overflow-hidden"
      >
        <div class="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <ShieldAlert :size="16" class="text-warning shrink-0" />
              <h3 class="text-sm font-semibold text-gray-900 truncate">{{ req.customer }}</h3>
              <PBadge variant="warning" :label="req.dossierType" />
            </div>
            <p class="text-xs text-gray-500">{{ req.dossier }}</p>
          </div>
          <div class="text-right shrink-0">
            <p class="text-xs text-gray-500">Aangevraagd door</p>
            <p class="text-sm font-medium text-gray-900">{{ req.requestedBy }}</p>
            <p class="text-xs text-gray-400 mt-0.5">{{ req.requestedAt }}</p>
          </div>
        </div>

        <div class="px-5 py-4">
          <div class="mb-3">
            <p class="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Reden</p>
            <p class="text-sm text-gray-700 leading-relaxed">{{ req.reason }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Bewijs</p>
            <ul class="space-y-1">
              <li
                v-for="(item, idx) in req.evidence"
                :key="idx"
                class="flex items-center gap-2 text-sm text-gray-700"
              >
                <component :is="evidenceIcon[item.kind]" :size="14" class="text-gray-400 shrink-0" />
                <span>{{ item.label }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="px-5 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2">
          <PButton variant="secondary" @click="reject(req.id)">
            <X :size="14" />
            Afwijzen
          </PButton>
          <PButton @click="approve(req.id)">
            <Check :size="14" />
            Goedkeuren
          </PButton>
        </div>
      </div>
    </div>

    <div v-else class="bg-white rounded-lg border border-gray-200 p-8 text-center mb-8">
      <ShieldCheck :size="32" class="text-success mx-auto mb-2" />
      <p class="text-sm font-medium text-gray-900">Geen openstaande aanvragen</p>
      <p class="text-xs text-gray-500 mt-1">Alle "namens klant"-overrides zijn afgehandeld.</p>
    </div>

    <!-- Decided -->
    <div v-if="decidedRows.length > 0">
      <h2 class="text-sm font-semibold text-gray-900 mb-2">Recent afgehandeld</h2>
      <PDataTable :columns="decidedColumns" :rows="decidedRows">
        <template #cell-customer="{ row }">
          <span class="text-sm text-gray-900">{{ row.customer }}</span>
        </template>
        <template #cell-dossier="{ row }">
          <span class="text-sm text-gray-600">{{ row.dossier }}</span>
        </template>
        <template #cell-requestedBy="{ row }">
          <span class="text-sm text-gray-600">{{ row.requestedBy }}</span>
        </template>
        <template #cell-status="{ row }">
          <PBadge
            :variant="row.status === 'approved' ? 'success' : 'danger'"
            :label="row.status === 'approved' ? 'Goedgekeurd' : 'Afgewezen'"
          />
        </template>
      </PDataTable>
    </div>
  </div>
</template>
