<script setup lang="ts">
import { ScrollText, FileSignature, UserCheck, ArrowLeftRight, ShieldCheck, Settings } from 'lucide-vue-next'
import PPageHeader from '@/components/ui/PPageHeader.vue'
import PDataTable from '@/components/tables/PDataTable.vue'
import PTag from '@/components/ui/PTag.vue'

/**
 * Audit-trail (placeholder voor demo).
 *
 * Volgens Roles & Rights §14 legt Parify zelf vast:
 *   - Elke create/edit/sign/send/reopen actie
 *   - Editing-overdracht events (overgenomen, teruggegeven)
 *   - "Namens klant"-markeringen
 *   - Override-aanvragen en goedkeuringen
 *   - HR-acties
 *   - AssignmentHistory: elke wisseling van assignedAM
 *   - Action snapshots: uitvoerende user op moment van actie (immutable)
 *
 * Toegang: hr-admin, director, owner.
 *
 * Refactored: gebruikt nu PPageHeader, PDataTable (sortable) en
 * neutrale PTag voor categorieën — geen status-kleuren meer voor
 * iets dat geen status is.
 */

interface AuditEntry {
  id: string
  category: 'dossier' | 'overdracht' | 'override' | 'hr' | 'assignment'
  icon: typeof FileSignature
  actor: string
  actorRole: string
  action: string
  target: string
  timestamp: string
  evidenceRef?: string
}

const entries: AuditEntry[] = [
  {
    id: 'a-001',
    category: 'override',
    icon: ShieldCheck,
    actor: 'Marieke Jansen',
    actorRole: 'Teammanager',
    action: 'Override goedgekeurd — "namens klant"',
    target: 'M-AVP m-avp-021 — A.B.S. Cylinders B.V.',
    timestamp: '28-04-2026 14:32',
    evidenceRef: '3 e-mailreferenties + dossier-notes',
  },
  {
    id: 'a-002',
    category: 'overdracht',
    icon: ArrowLeftRight,
    actor: 'Marieke Jansen',
    actorRole: 'Teammanager',
    action: 'Editing-overdracht teruggegeven aan AM',
    target: 'Dossier avp-001 — Leading Installatiemonteur',
    timestamp: '28-04-2026 11:15',
  },
  {
    id: 'a-003',
    category: 'dossier',
    icon: FileSignature,
    actor: 'Susanna Linker',
    actorRole: 'Klantcontactpersoon',
    action: 'AVP ondertekend',
    target: 'AVP avp-014 v1.0 — A.B.S. Cylinders B.V.',
    timestamp: '28-04-2026 09:48',
  },
  {
    id: 'a-004',
    category: 'assignment',
    icon: UserCheck,
    actor: 'Dennis Kuipers',
    actorRole: 'Beheerder',
    action: 'Klant toegewezen aan andere AM',
    target: 'Strukton Civiel B.V. — Lloyd Ovinge → Eric Ligter',
    timestamp: '27-04-2026 16:20',
    evidenceRef: 'Reden: herverdeling werkdruk',
  },
  {
    id: 'a-005',
    category: 'override',
    icon: ShieldCheck,
    actor: 'Rik Heijmen',
    actorRole: 'Accountmanager',
    action: 'Override aangevraagd — klant tekent niet',
    target: 'M-AVP m-avp-019 — Spermo B.V.',
    timestamp: '27-04-2026 13:05',
    evidenceRef: 'Notes-veld + 2 documenten',
  },
  {
    id: 'a-006',
    category: 'hr',
    icon: Settings,
    actor: 'Dennis Kuipers',
    actorRole: 'Beheerder',
    action: 'Gebruiker aangemaakt',
    target: 'Lloyd Ovinge — Accountmanager Tecforce',
    timestamp: '26-04-2026 10:00',
  },
]

const categoryLabel: Record<AuditEntry['category'], string> = {
  dossier: 'Dossier',
  overdracht: 'Overdracht',
  override: 'Override',
  hr: 'HR',
  assignment: 'Toewijzing',
}

const tableRows = entries.map(e => ({
  id: e.id,
  timestamp: e.timestamp,
  category: e.category,
  categoryLabel: categoryLabel[e.category],
  icon: e.icon,
  actor: e.actor,
  actorRole: e.actorRole,
  action: e.action,
  target: e.target,
  evidenceRef: e.evidenceRef,
}))

const columns = [
  { key: 'timestamp', label: 'Tijdstip', sortable: true },
  { key: 'category', label: 'Categorie', sortable: true },
  { key: 'actor', label: 'Actor', sortable: true },
  { key: 'action', label: 'Actie' },
  { key: 'target', label: 'Object' },
  { key: 'evidenceRef', label: 'Bewijs' },
] as const
</script>

<template>
  <div>
    <PPageHeader
      title="Audit trail"
      subtitle="Volledige logging van dossier-, override-, overdracht- en HR-acties"
    >
      <template #actions>
        <div class="flex items-center gap-2 px-3 py-1.5 rounded-md bg-gray-50 border border-gray-200">
          <ScrollText :size="14" class="text-gray-500" />
          <span class="text-xs text-gray-600">Holding-niveau · Read-only</span>
        </div>
      </template>
    </PPageHeader>

    <PDataTable :columns="columns" :rows="tableRows">
      <template #cell-timestamp="{ row }">
        <span class="text-sm text-gray-600 whitespace-nowrap">{{ row.timestamp }}</span>
      </template>
      <template #cell-category="{ row }">
        <PTag :label="row.categoryLabel" :icon="row.icon" />
      </template>
      <template #cell-actor="{ row }">
        <div>
          <span class="text-sm font-medium text-gray-900">{{ row.actor }}</span>
          <p class="text-xs text-gray-400 mt-0.5">{{ row.actorRole }}</p>
        </div>
      </template>
      <template #cell-action="{ row }">
        <span class="text-sm text-gray-700">{{ row.action }}</span>
      </template>
      <template #cell-target="{ row }">
        <span class="text-sm text-gray-600">{{ row.target }}</span>
      </template>
      <template #cell-evidenceRef="{ row }">
        <span v-if="row.evidenceRef" class="text-xs text-gray-500">{{ row.evidenceRef }}</span>
        <span v-else class="text-xs text-gray-300">—</span>
      </template>
    </PDataTable>

    <p class="mt-3 text-xs text-gray-500">
      {{ entries.length }} events &middot; immutable action snapshots
    </p>
  </div>
</template>
